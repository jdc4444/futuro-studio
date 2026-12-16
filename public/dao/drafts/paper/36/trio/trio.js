/* Equal unit masses, G=1. See README.md for frame, provenance and bounds. */
(function(root){'use strict';
const PERIOD=6.32591398,STEPS=2400,H=PERIOD/STEPS,MAX_TURNS=128,MAX_INDEX=STEPS*MAX_TURNS;
const W1=1.3512071919596578,W0=-1.7024143839193153;
const C=[W1/2,(W0+W1)/2,(W0+W1)/2,W1/2],D=[W1,W0,W1];
const initial=()=>new Float64Array([-.97000436,.24308753,0,.97000436,-.24308753,0,0,0,0,.466203685,.43236573,0,.466203685,.43236573,0,-.93240737,-.86473146,0]);
function acceleration(r,a){a.fill(0);for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const u=3*i,v=3*j,dx=r[v]-r[u],dy=r[v+1]-r[u+1],dz=r[v+2]-r[u+2],d2=dx*dx+dy*dy+dz*dz;if(!Number.isFinite(d2)||d2<1e-16)throw new RangeError('Near-collision or non-finite gravitational state');const f=1/(d2*Math.sqrt(d2));a[u]+=dx*f;a[u+1]+=dy*f;a[u+2]+=dz*f;a[v]-=dx*f;a[v+1]-=dy*f;a[v+2]-=dz*f;}}
function step(state,h){const a=new Float64Array(9);for(let k=0;k<3;k++){for(let i=0;i<9;i++)state[i]+=C[k]*h*state[9+i];acceleration(state,a);for(let i=0;i<9;i++)state[9+i]+=D[k]*h*a[i]}for(let i=0;i<9;i++)state[i]+=C[3]*h*state[9+i];return state;}
class Orbit{
 constructor(origin){this.positive=[origin.slice()];this.negative=[origin.slice()]}
 node(n){if(Math.abs(n)>MAX_INDEX)throw new RangeError('Requested time exceeds 128 turns from this orbit origin');const side=n<0?this.negative:this.positive,index=Math.abs(n),h=n<0?-H:H;while(side.length<=index)side.push(step(side[side.length-1].slice(),h));return side[index]}
 at(t){if(!Number.isFinite(t))throw new TypeError('Time must be finite');if(Math.abs(t)>MAX_TURNS)throw new RangeError('Requested time exceeds 128 turns from this orbit origin');const q=t*STEPS,n=Math.floor(q),u=q-n,a=this.node(n);if(u<1e-12)return a.slice();const b=this.node(n+1),out=new Float64Array(18),u2=u*u,u3=u2*u;const h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;const d00=6*u2-6*u,d10=3*u2-4*u+1,d01=-d00,d11=3*u2-2*u;for(let i=0;i<9;i++){out[i]=h00*a[i]+h10*H*a[9+i]+h01*b[i]+h11*H*b[9+i];out[9+i]=(d00*a[i]+d10*H*a[9+i]+d01*b[i]+d11*H*b[9+i])/H}return out;}
}
const base=new Orbit(initial());let kicked=[];
function validate(turns,kickTurn,amount){if(!Number.isFinite(turns))throw new TypeError('turns must be finite');if(kickTurn!==null&&!Number.isFinite(kickTurn))throw new TypeError('kickTurn must be null or finite');if(!Number.isFinite(amount))throw new TypeError('amount must be finite')}
function findKick(kickTurn,amount){let index=kicked.findIndex(e=>Object.is(e.kickTurn,kickTurn)&&Object.is(e.amount,amount));if(index>=0){let e=kicked.splice(index,1)[0];kicked.unshift(e);return e.orbit}const origin=base.at(kickTurn);origin[0]+=amount;const orbit=new Orbit(origin);kicked.unshift({kickTurn,amount,orbit});if(kicked.length>2)kicked.pop();return orbit;}
function state(turns,kickTurn=null,amount=.02){validate(turns,kickTurn,amount);const s=kickTurn===null||turns<kickTurn||amount===0?base.at(turns):findKick(kickTurn,amount).at(turns-kickTurn);return {positions:[0,1,2].map(i=>Array.from(s.slice(3*i,3*i+3))),velocities:[0,1,2].map(i=>Array.from(s.slice(9+3*i,12+3*i)))};}
function sample(turns,kickTurn=null,amount=.02){return state(turns,kickTurn,amount).positions;}
function clearCache(){kicked=[];base.positive.splice(1);base.negative.splice(1)}
const api=Object.freeze({sample,state,clearCache,period:PERIOD,stepsPerTurn:STEPS,maxTurnsFromOrigin:MAX_TURNS});root.GravityTrio=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis==='object'?globalThis:this);
