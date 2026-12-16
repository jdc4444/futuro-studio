/* A 72-label clock and qubit; phases are fixed by the finite example. */
(function(root){'use strict';
const N=72,TAU=2*Math.PI,phase=t=>TAU*t/N,wrap=t=>((t%N)+N)%N;
function joint(){return Array.from({length:N},(_,t)=>[[1/12,0],[Math.cos(phase(t))/12,-Math.sin(phase(t))/12]]);}
function shiftJoint(state){const c=Math.cos(TAU/N),s=Math.sin(TAU/N);return Array.from({length:N},(_,t)=>{const [a,b]=state[wrap(t-1)];return [a.slice(),[b[0]*c+b[1]*s,b[1]*c-b[0]*s]];});}
function norm(state){return state.flat().reduce((sum,z)=>sum+z[0]*z[0]+z[1]*z[1],0);}
function reduced(state){let a=0,d=0,re=0,im=0;for(const [x,y] of state){a+=x[0]**2+x[1]**2;d+=y[0]**2+y[1]**2;re+=x[0]*y[0]+x[1]*y[1];im+=x[1]*y[0]-x[0]*y[1];}return [[a,[re,im]],[[re,-im],d]];}
function conditional(t){const a=phase(wrap(t)),k=1/Math.sqrt(2);return [[k,0],[k*Math.cos(a),-k*Math.sin(a)]];}
function plus(t){return (1+Math.cos(phase(wrap(t))))/2;}
function probabilities(t,conditioned){const p=conditioned?plus(t):.5;return [p,1-p];}
const api={N,wrap,phase,joint,shiftJoint,norm,reduced,conditional,plus,probabilities};root.ClockQubit=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis==='object'?globalThis:this);
