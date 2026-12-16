// A three-body extension of the actual Paper 35 spring graph.
// Time in the equations is angular, 2π radians per outer revolution.
'use strict'
const FlowerLaw=(()=>{
 const C=typeof module==='object'?require('../35/framework.js'):OneClock
 const {W}=C,{sin,cos,PI,sqrt,hypot}=Math,tau=2*PI
 const range=n=>Array.from({length:n},(_,i)=>i)
 const labels=range(559),three=range(3),origin=[0,0,0]
 const mul=(p,s)=>p.map(x=>x*s),add=(p,v,s=1)=>p.map((x,i)=>x+s*v[i])
 const mod=(x,n)=>(x%n+n)%n
 // Determine the cardinality before referencing the 72-tick source.
 function count(planes=4){
   if(!Number.isInteger(planes)||planes<1)throw Error('Positive integer required')
   const marks=[0,1,2,3],directions=marks.slice(1),a=directions.length
   const paths=a*planes,beads=paths*a,N=2*beads
   const slots=planes===4?[0,2,1,3]:range(planes)
   const zeros=Array.from({length:N},()=>[]),tips=Array.from({length:N},()=>[])
   const records=range(beads).map(r=>{
     const g=Math.floor(r/a),axis=Math.floor(g/planes),line=slots[g%planes],runner=r%a
     const offset=axis+a*line,zero=paths-offset-N*runner/a
     for(let side=0;side<2;side++){
       const t=mod(zero+side*beads,N)
       zeros[t].push({r,side})
       if(N%4===0)tips[mod(t+N/4,N)].push({r,side})
     }
     return {g,axis,line,runner,offset,zero}
   })
   return {paths,beads,N,records,zeros,tips}
 }
 const grid=count(),{beads,N}=grid,wx=tau/N,rho=1/3,q=5,G=1,side=sqrt(3)*rho
 // Same zero-event bijection as Codes.lean. A word is a label,
 // never an extra assumption about consecutive events overlapping.
 function readCode(t){
   if(!Number.isInteger(t))throw TypeError('Use an integer event')
   const {r,side}=grid.zeros[mod(t,N)][0]
   const {line:m,axis:a,runner:b}=grid.records[r]
   const y=(m+a+1)%4,z=(y+b+1)%4
   return {r,side,word:[m,y,z]}
 }
 function fromCode([x,y,z],side){
   if(![x,y,z].every(v=>Number.isInteger(v)&&v>=0&&v<4)||x===y||y===z||![0,1].includes(side))throw RangeError('Need three marks, two nonzero steps and a side')
   const a=mod(y-x,4)-1,b=mod(z-y,4)-1
   return mod(12-3*x-a-24*b+36*side,N)
 }
 const weight=labels.map(W.weight),total=weight.reduce((a,b)=>a+b),p=weight.map(w=>w/total)
 const mass=labels.map(i=>labels.reduce((m,j)=>m+(W.block(i)===W.block(j)?weight[j]:0),0))
 // k refers to the one family being tested. The other switches remain in setting 2.
 function h(i,j,k=2,r=0){
   const F=W.home(i)
   return 1+(F===W.home(j)?129:0)+(W.block(i)===W.block(j)?total*(F<36?12:5)/mass[i]:0)
     -(k*k-4)*total*W.v(i,r)*W.v(j,r)/W.ETA
 }
 function sigma(i,k=2,r=0){
   return 1-p[i]+3*(1-weight[i]/117)+(W.home(i)<36?12:5)*(1-weight[i]/mass[i])
         +(k*k-4)*weight[i]*W.v(i,r)**2/W.ETA
 }
 const internal=(i,k,r)=>(q*q-sigma(i,k,r))/p[i]-G/side**3
 function frame(i){
   const f=W.home(i)
   if(f<beads)return W.group(Math.floor(f/3))
   return {A:[1,0,0],B:[0,1,0]}
 }
 function local(i,t,j,derivative=false){
   const {A,B}=frame(i),offset=grid.records[W.home(i)]?.zero||0
   const angle=q*wx*(t-offset)+tau*j/3+(derivative?PI/2:0)
   return mul(add(mul(A,cos(angle)),B,sin(angle)),rho*(derivative?q:1))
 }
 // Internal motion in the moving barycentric frame. All exterior pairs
 // contribute exactly -sigma_i u. Pair gravity acts only in this trio.
 function acceleration(u,i,k,r){
   return u.map((x,a)=>{
     let out=mul(x,-sigma(i,k,r))
     for(let b=0;b<3;b++)if(a!==b){
       const d=add(u[b],x,-1)
       out=add(out,d,p[i]/3*(internal(i,k,r)+G/hypot(...d)**3))
     }
     return out
   })
 }
 // Fourth-order Runge–Kutta, fixed grid and interpolation within the stored history.
 // Moving daughter zero by A leaves relative offsets (+2A,-A,-A)/3.
 function experiment({r=0,k=3,kick=0,amount=.02,steps=3600}={}){
   const id=W.gold(r),dt=tau/steps
   let u=three.map(j=>add(local(id,kick,j),[amount,0,0],j? -1/3:2/3))
   let v=three.map(j=>local(id,kick,j,true))
   const states=[{u,v}]
   function at(t){
     if(t<kick)return three.map(j=>local(id,t,j))
     const z=(t-kick)*steps/N,b=Math.floor(z)
     while(states.length<=b+1){
       const shift=(X,D,h)=>X.map((x,j)=>add(x,D[j],h))
       const stage=(x,w)=>[w,acceleration(x,id,k,r)]
       const advance=([du,dv],h)=>stage(shift(u,du,h),shift(v,dv,h))
       const a=stage(u,v),b=advance(a,dt/2),c=advance(b,dt/2),d=advance(c,dt)
       const step=(z,m)=>[a,b,c,d].reduce((x,e,j)=>shift(x,e[m],dt*([1,2,2,1][j])/6),z)
       u=step(u,0); v=step(v,1); states.push({u,v})
     }
     return states[b].u.map((x,j)=>add(mul(x,1-(z-b)),states[b+1].u[j],z-b))
   }
   return {at,states}
 }
 // Compute a single gold centre without generating 558 unused families.
 function centre(r,t,k=3,probe=0,kick=0,amount=.02){
   const x=W.family(r,t/N).centre
   if(t<kick||!amount)return x
   const a=wx*(t-kick),f=+(r===probe)/117
   x[0]+=amount*((f-1/total)*cos(a)+(+(r===probe)-f)*cos(2*a)
           +(r===probe?(cos(k*a)-cos(2*a))/W.ETA:0))
   return x
 }
 function frameAt(t,k=3,r=0,kick=0,amount=.02){
   const x=W.state(t/N)
   if(!amount||t<kick)return x
   const a=wx*(t-kick)
   return x.map((v,i)=>{
     const f=+(W.home(i)===r)/117
     v[0]+=amount*((f-1/total)*cos(a)+(+(i===W.gold(r))-f)*cos(2*a)
             +W.v(i,r)*(cos(k*a)-cos(2*a))/W.ETA)
     return v
   })
 }
 function constellation(t,k=3,r=0){
   return frameAt(t,k,r).flatMap((x,i)=>three.map(j=>add(x,local(i,t,j))))
 }
 const child=(t,r)=>mod(q*t+(1-q)*grid.records[r].zero,N)
 const api={readCode,fromCode,C,W,tau,range,three,labels,add,mul,mod,count,grid,N,beads,wx,rho,q,G,side,p,mass,h,sigma,internal,local,acceleration,experiment,centre,frameAt,constellation,child}
 return api
})()
if(typeof module==='object')module.exports=FlowerLaw
