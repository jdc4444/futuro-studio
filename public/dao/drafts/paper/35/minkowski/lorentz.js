'use strict';
const Lorentz=(()=>{
 function boost(t,x,beta){if(!Number.isFinite(beta)||Math.abs(beta)>=1)throw new RangeError('speed must be subluminal');const g=1/Math.sqrt(1-beta*beta);return {t:g*(t-beta*x),x:g*(x-beta*t)}}
 const interval=(t,x)=>t*t-x*x;
 function classify(t,x){let s=interval(t,x);return Math.abs(s)<1e-12?'lightlike':s>0?'timelike':'spacelike'}
 return {boost,interval,classify};
})();
if(typeof module!=='undefined')module.exports=Lorentz;
