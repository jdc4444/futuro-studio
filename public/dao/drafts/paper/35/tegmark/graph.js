// A permutation on 72 events. Relabelling conjugates the actual successor map.
(function(root){
 const N=72,mod=x=>(x%N+N)%N;
 const permutation=rename=>Array.from({length:N},(_,i)=>rename?mod(17*i+5):i);
 function graph(split=false,rename=false){
  const p=permutation(rename),inv=Array(N),s=Array(N),base=Array.from({length:N},(_,i)=>(i+1)%N);
  if(split)[base[35],base[71]]=[base[71],base[35]];
  p.forEach((label,i)=>inv[label]=i);
  for(let i=0;i<N;i++)s[p[i]]=p[base[i]];
  return {s,p,inv,start:p[0]};
 }
 function follow(g,steps,start=g.start){let v=start;for(let i=0;i<steps;i++)v=g.s[v];return v}
 function cycle(g,start=g.start){const seen=new Map();let v=start,n=0;while(!seen.has(v)){seen.set(v,n++);v=g.s[v]};return {reach:seen.size,period:n-seen.get(v),first:v}}
 function components(g){let seen=new Set(),cycles=[];for(let i=0;i<N;i++){if(seen.has(i))continue;let v=i,seq=[];while(!seen.has(v)){seen.add(v);seq.push(v);v=g.s[v]}cycles.push(seq)}return cycles}
 const api={N,mod,permutation,graph,follow,cycle,components};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;root.EventGraph=api;
})(typeof globalThis!=='undefined'?globalThis:this);
