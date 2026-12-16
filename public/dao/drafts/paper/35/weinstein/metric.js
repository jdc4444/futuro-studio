'use strict';
// A passive rotation of the basis; all inputs describe a fixed world vector.
const Metric=(()=>{
 const rad=d=>d*Math.PI/180;
 function sample(direction,basis,amount){
  const a=rad(direction),b=rad(basis),c=Math.cos(b),s=Math.sin(b),lambda=1+3*amount;
  const x=Math.cos(a),y=Math.sin(a),v=[c*x+s*y,-s*x+c*y];
  const g=[c*c+lambda*s*s,(lambda-1)*s*c,s*s+lambda*c*c];
  const world=x*x+lambda*y*y,local=g[0]*v[0]*v[0]+2*g[1]*v[0]*v[1]+g[2]*v[1]*v[1];
  return {x,y,v,g,lambda,length:Math.sqrt(world),localLength:Math.sqrt(local),baseLength:Math.hypot(x,y)};
 }
 return {sample};
})();
if(typeof module!=='undefined')module.exports=Metric;
