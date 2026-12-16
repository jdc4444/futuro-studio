// A second implementation. Integrate all 21 pair forces in the inertial
// plane. There is no completion by rotation, reflection or end snapping.
'use strict'
const Seven=(()=>{
 const tau=2*Math.PI,M=42.528662974943742,outer=6.8077076233149312,inner=11.375554124671985,T=.92248236417591769
 const D=14
 // Independently solved launches from power_check.py. s+1 is the force exponent.
 const laws=[
   {s:.9999,M:42.591979843329156,T:24*.03841056546607015,outer:6.812356093524716,inner:11.383280011297634},
   {s:1,M,T,outer,inner},
   {s:1.0001,M:42.465526758096644,T:24*.03846294357562744,outer:6.8030692543640585,inner:11.367845059344067}
 ]
 const mod=(x,n)=>(x%n+n)%n
 function initial(kick,{outer,inner}){
   const s=new Float64Array(2*D)
   for(let i=0;i<6;i++){
     const a=(i%3)*tau/3,k=2+2*i,r=i<3?1:1/3,v=i<3?outer:inner
     s[k]=r*Math.cos(a);s[k+1]=r*Math.sin(a)
     s[k+D]=-v*Math.sin(a);s[k+D+1]=v*Math.cos(a)
   }
   s[2]+=kick
   return s
 }
 function derivative(s,y,mass,power){
   y.fill(0)
   for(let i=0;i<D;i++)y[i]=s[i+D]
   for(let i=0;i<7;i++)for(let j=i+1;j<7;j++){
     const x=s[2*j]-s[2*i],z=s[2*j+1]-s[2*i+1],r=x*x+z*z
     const f=power===1?1/(r*Math.sqrt(r)):r**(-1-power/2)
     y[D+2*i]+=mass[j]*f*x;y[D+2*i+1]+=mass[j]*f*z
     y[D+2*j]-=mass[i]*f*x;y[D+2*j+1]-=mass[i]*f*z
   }
 }
 function run(kick=0,n=17280,law=laws[1]){
   const {M,T,s}=law,mass=[M,1,1,1,1,1,1]
   const h=T/n,table=new Float64Array((n+1)*D*2)
   const [a,b,c,d,tmp]=Array.from({length:5},()=>new Float64Array(2*D))
   const state=initial(kick,law)
   function next(v,k,out){
     for(let i=0;i<D*2;i++)tmp[i]=state[i]+v[i]*h*k
     derivative(tmp,out,mass,s)
   }
   for(let step=0;step<=n;step++){
      table.set(state,step*D*2)
      if(step===n)break
      derivative(state,a,mass,s);next(a,.5,b);next(b,.5,c);next(c,1,d)
      for(let i=0;i<2*D;i++)state[i]+=h*(a[i]+2*(b[i]+c[i])+d[i])/6
   }
   function sample(t){
     if(!(t>=0&&t<=24))throw RangeError('Time must be in [0,24]')
     const q=t*n/24,i=Math.min(n-1,Math.floor(q)),s=q-i,u=s*s*(3-2*s),l=i*2*D,r=l+2*D
     const at=k=>table[l+k]*(1-u)+table[r+k]*u+h*s*(1-s)*((1-s)*table[l+D+k]-s*table[r+D+k])
     return Array.from({length:7},(_,j)=>[at(2*j),at(2*j+1),0])
   }
   return {sample,initial:table.slice(0,28),end:state.slice(),kick}
 }
 function word(a,b,m){
   const y=(m+a+1)%4
   return [m,y,(y+b+1)%4]
 }
 function event(k,a){
   k=mod(k,24)
   const b=mod(a+k,3),pass=k%2
   return {a,b,pass,k,word:word(a,b,Math.floor(k/6))}
 }
 function decode([m,y,z],pass){
   const a=mod(y-m,4)-1,b=mod(z-y,4)-1
   if(a<0||b<0||![0,1].includes(pass)||![m,y,z].every(i=>Number.isInteger(i)&&i>=0&&i<4))throw Error('Invalid code')
   return event(6*m+mod(3*pass+2*(a-b),6),a)
 }
 // Two conditional qubits. The x,y expectations are a unit direction.
 function clock(k,a,b){
   const x=tau*(k/24+a/3),y=tau*(5*k/24+b/3)
   return {x,y,correlation:Math.cos(x)*Math.cos(y)+Math.sin(x)*Math.sin(y)}
 }
 // Torque on the outer group about the centre of the symmetric orbit.
 function torque(p){
   let z=0
   for(const [x,y] of p.slice(1,4))for(const [u,v] of p.slice(4,7)){
     const d=(x-u)**2+(y-v)**2
     z+=(x*v-y*u)/(d*Math.sqrt(d))
   }
   return z
 }
 const vector=(p,a,b)=>[p[4+b][0]-p[1+a][0],p[4+b][1]-p[1+a][1],0]
 return {M,T,inner,outer,laws,run,word,event,decode,clock,mod,vector,torque}
})()
if(typeof module==='object')module.exports=Seven
