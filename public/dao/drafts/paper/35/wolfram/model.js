/* Paper 35: exact finite-family projection, based on Paper 24/30 motion. */
(function(root){
'use strict';
const PI=Math.PI,TAU=2*PI,{sin,cos}=Math,ETA=611/594;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],axes=[X,Y,Z];
const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]);
const scale=(a,k)=>a.map(x=>x*k);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const rotate=(a,b,t)=>add(scale(a,cos(t)),b,sin(t));
function group(k){const j=k%4,set=k>>2,phi=[0,PI/2,PI/4,3*PI/4][j];
 const turn=([x,y,z])=>set===1?[z,y,-x]:set===2?[x,z,-y]:[x,y,z];
 return {A:turn([0,0,1]),B:turn([-sin(phi),cos(phi),0]),offset:([0,6,3,9][j]+set)/72};}
function family(r,t){const angle=TAU*t;
 if(r<36){const g=group(Math.floor(r/3)),{A,B}=g,N=cross(A,B),theta=angle+TAU*(g.offset+(r%3)/3-1/6),u=scale(A,sin(theta)),v=scale(B,.39*sin(2*theta)),centre=add(u,v);
  const offset=p=>add(scale(A,.21*sin(p)),N,.07*cos(p));
  const root=add(add(u,v,-4/9),offset(2*theta),1/81);
  const blocks=[0,1,2].map(j=>{const p=2*theta+TAU*j/3,base=add(centre,offset(p)),w=scale(B,.21*.39*sin(2*p)),h=scale(N,.025*cos(2*p));
   return j===0?[add(base,w),add(add(base,w,-4),h),add(add(base,w,-5),h,-1),centre]:[add(base,w),...[-2,-3,-4].map((a,k)=>add(add(base,w,a),h,[1,2,-3][k]))];});
  return {centre,root,blocks};}
 const k=Math.floor((r-36)/2)%3,a=axes[k],b=axes[(k+1)%3],c=axes[(k+2)%3];
 const u=r===42?O:scale(rotate(a,b,angle),r%2?-1:1),v=scale(rotate(a,b,2*angle),.19),extra=scale(rotate(b,c,2*angle),.103);
 const blocks=[v,scale(v,-1),extra].map((off,j)=>{const base=add(u,off),w=scale(rotate(a,b,3*(angle+j*PI/2)),.1235),h=scale(rotate(b,c,3*angle),.047);return [add(base,h,1/9),add(base,w),add(base,w,-1),add(base,h,-1)];});
 return {centre:u,root:add(u,extra,-4/27),blocks};}
function state(t){let x=[];for(let r=0;r<43;r++){let f=family(r,t);x[r]=f.root;f.blocks.forEach(([child,...leaves],j)=>{let h=3*r+j;x[43+h]=child;leaves.forEach((p,k)=>x[172+3*h+k]=p);});}return x;}
const weight=i=>i<43?81:i<172?9:1;
const gold=r=>174+9*r;
const isGold=i=>i>=174&&i<498&&(i-174)%9===0;
const home=i=>i<43?i:i<172?Math.floor((i-43)/3):Math.floor((i-172)/9);
const block=i=>i<43||isGold(i)?-1-i:i<172?i-43:Math.floor((i-172)/3);
function v(i,r){if(i===gold(r))return 1;const b=block(i);return b>=3*r&&b<3*r+3?-1/(3*(b===3*r?11:12)):0;}
function positions(baseTick,elapsed,r,tuning){const x=state((baseTick+elapsed)/72);if(r===null)return x;const id=gold(r),a=TAU*elapsed/72;
 return x.map((p,i)=>{const f=Number(home(i)===r)/117,b=Number(i===id),delta=.02*((f-1/5031)*cos(a)+(b-f)*cos(2*a))+(tuning===1?.02/ETA*(cos(3*a)-cos(2*a))*v(i,r):0);return [p[0]+delta,p[1],p[2]];});}
function measure(x,r){const ds=[0,1,2].map(j=>{const b=3*r+j,inds=[43+b,...[172+3*b,173+3*b,174+3*b]].filter(i=>i!==gold(r));let sum=inds.reduce((a,i)=>a+weight(i),0);return inds.reduce((a,i)=>a+weight(i)*x[i][0],0)/sum;});return x[gold(r)][0]-(ds[0]+ds[1]+ds[2])/3;}
function predict(t,tuning){return .02*cos((tuning?3:2)*TAU*t/72);}
function observe(known,r,t,measured){const a=predict(t,0),b=predict(t,1);if(Math.abs(a-b)<1e-10||known[r]!==null)return false;const da=Math.abs(measured-a),db=Math.abs(measured-b);if(Math.min(da,db)>1e-9)return false;known[r]=da<db?0:1;return true;}
function remaining(known){return 2n**BigInt(known.filter(x=>x===null).length);}
const api={ETA,group,family,state,weight,gold,home,block,v,positions,measure,predict,observe,remaining};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.FlowerExperiment=api;
})(typeof globalThis==='object'?globalThis:this);
