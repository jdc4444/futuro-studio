// Use Paper 10's rounded equal-mass launch and fourth-order Yoshida step.
// Advance all three masses with signed time. There is no periodic table
// lookup, relabelling, or splice from the end of an orbit to its beginning.
'use strict'
const GravityTrio=(()=>{
 const steps=1800,h=T8/steps
 function trajectory([r,v],direction){
   const a=new Float64Array(9),states=[[r.slice(),v.slice()]]
   const dt=direction*h
   return t=>{
     const f=Math.abs(t)*steps,j=Math.floor(f),u=f-j,b=u*u*(3-2*u)
     while(states.length<=j+1){
       step3(r,v,dt,a)
       states.push([r.slice(),v.slice()])
     }
     const [x,w]=states[j],[y,z]=states[j+1]
     const pos=x.map((q,i)=>q*(1-b)+b*y[i]+dt*u*(1-u)*((1-u)*w[i]-u*z[i]))
     const vel=w.map((q,i)=>6*u*(1-u)*(y[i]-x[i])/dt+(1-u)*(1-3*u)*q+u*(3*u-2)*z[i])
     return [pos,vel]
   }
 }
 const past=trajectory(start8(),-1),next=trajectory(start8(),1)
 let branch=null
 function state(t,kick=null,amount=.02){
   if(!Number.isFinite(t)||Math.abs(t)>20||kick!==null&&(!Number.isFinite(kick)||Math.abs(kick)>20)||!Number.isFinite(amount))throw RangeError('Use a finite time within twenty turns')
   if(kick===null||t<kick)return t<0?past(t):next(t)
   if(!branch||branch.kick!==kick||branch.amount!==amount){
     const [x,v]=state(kick);x[0]+=amount
     branch={kick,amount,step:trajectory([x,v],1)}
   }
   return branch.step(t-kick)
 }
 function sample(t,kick=null,amount=.02){
   const [x]=state(t,kick,amount)
   return [0,3,6].map(i=>[x[i],x[i+1],x[i+2]])
 }
 return {state,sample,steps}
})()
if(typeof module==='object')module.exports=GravityTrio
