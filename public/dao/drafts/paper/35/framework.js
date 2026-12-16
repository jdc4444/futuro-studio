// One clock. n is elapsed time. e is the address reached in the chosen graph.
// The original 559-body experiment always runs on elapsed time.
'use strict'
const OneClock=(()=>{
  const node=typeof module!=='undefined'&&module.exports
  const [W,G,M,L,B,Q]=node?[require('./wolfram/model.js'),require('./tegmark/graph.js'),
    require('./weinstein/metric.js'),require('./levin/model.js'),require('./minkowski/lorentz.js'),require('./page-wootters/math.js')]:
    [FlowerExperiment,EventGraph,Metric,LevinModel,Lorentz,ClockQubit]
  const omega=2*Math.PI/72
  const defaults={split:true,rename:false,k:3,scale:.5,angle:30,beta:0,target:0,condition:true}
  const graphCache=new Map()
  function graph(o){
    const key=+o.split*2+(+o.rename)
    if(!graphCache.has(key)){
      const g=G.graph(o.split,o.rename)
      graphCache.set(key,{g,period:G.cycle(g).period,parts:G.components(g)})
    }
    return graphCache.get(key)
  }
  // Norm of the residual for the whole 72-event history under S ⊗ U_k.
  function defect(k,o){
    const {g}=graph(o)
    let sum=0
    for(let t=0;t<72;t++){
      const a=Q.conditional(k*(t+1)), b=Q.conditional(k*g.inv[g.s[g.p[t]]])
      for(let j=0;j<2;j++)for(let i=0;i<2;i++)sum+=(a[j][i]-b[j][i])**2/72
    }
    return Math.sqrt(sum)
  }
  function at(n,o){
    const {g,period,parts}=graph(o),step=Math.floor(n),label=G.follow(g,step)
    const address=g.inv[label],e=address+(n-step)
    const r=M.sample(90,o.angle,o.scale),a=W.predict(n,0),b=W.predict(n,1)
    const z=o.k===2?a:b,z0=W.predict(e,o.k-2)
    const distance=Math.abs(z)*r.localLength, replayDistance=Math.abs(z0)*r.localLength
    const l=L.sample(n,o.target),l0=L.sample(e,o.target)
    const T=n/36,X=1-z/.02,boost=B.boost(T,X,o.beta),s2=B.interval(T,X)
    const p=Q.probabilities(o.k*n,o.condition)[0],p0=Q.probabilities(o.k*e,o.condition)[0]
    return {n,step,e,label,address,period,parts,a,b,z,z0,distance,replayDistance,r,l,l0,T,X,boost,s2,p,p0}
  }
  // Each test compares two visits to a single address. These are universal
  // over event labels for this discrete model, not a finite tolerance proof.
  function read(s,mode){
    return [s.z,s.distance,s.l.correct,s.step%72,s.s2,s.p][mode]
  }
  function test(o,mode){
    const {period}=graph(o)
    for(let n=0;n<period;n++){
      const a=at(n,o),b=at(n+period,o)
      if(Math.abs(read(a,mode)-read(b,mode))>1e-10)return {ok:false,n,left:read(a,mode),right:read(b,mode)}
    }
    return {ok:true}
  }
  return {defaults,at,graph,test,read,defect,omega,W,G,M,L,B,Q}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=OneClock
