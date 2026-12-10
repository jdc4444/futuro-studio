// Project geometry kernels and catalog adapters. All frames use the host clock.
// A unit-edge regular tetrahedron with its first vertex at the origin.
// The seed's marked entry face is OAB. The mark orders its two forward branches.
import { getCarryBeat } from './carry-verse.js';
const origin = [0, 0, 0];
const seed = [[1, 0, 0], [.5, Math.sqrt(3)/2, 0], [.5, Math.sqrt(3)/6, Math.sqrt(2/3)]];

function flip(corners, opposite) {
  const a = corners[(opposite+1)%3], b = corners[(opposite+2)%3], c = corners[opposite];
  const next = corners.slice();
  // c projects to (a+b)/3 on the plane through O,a,b.
  next[opposite] = c.map((v,i) => 2*(a[i]+b[i])/3-v);
  return next;
}
function faceTurn(tick,width=3) {
  const period=2**width;
  const word = tick % period, carry = Math.floor(tick / period);
  let corners = seed, incoming = 2, inside = word-3, path = '';
  for (let depth = width-2; depth>0 && inside>0; depth--) {
    // A forward edge, a complete child tour, and that same edge in reverse.
    const branchTicks = 2 ** (depth+1)-2;
    if (inside === branchTicks || inside === 2*branchTicks) break;
    const bit = Number(inside>branchTicks);
    inside -= bit*branchTicks+1;
    incoming = (incoming+1+bit)%3;
    corners = flip(corners,incoming);
    path += bit;
  }
  return {word,carry,center:carry%2,corners:corners.slice(0,Math.min(3,word)),path};
}
const Kernel=(()=>{
 const nodes=Array.from({length:15},(_,i)=>{const key=(i+1).toString(2).slice(1);return {i,key,d:key.length,b:[...key].reduce((v,c)=>v^Number(c),0),p:(i-1)>>1};});
 const initial=()=>({on:nodes.map(n=>n.i===0),bits:nodes.map(n=>n.i===0?0:null),seen:nodes.map(()=>0),g:0});
 const copy=s=>({on:[...s.on],bits:[...s.bits],seen:[...s.seen],g:s.g});
 const events=[],stable=[];let now=.55,live=initial();
 function execute(s,e,u){
   const {kind,i,p,old}=e;
   if(kind==='fork'){
     if(u>=.18)s.g=old;
     const left=s.g;
     if(u>=.49)s.g^=1;
     const right=s.g;
     if(u>=.53){s.bits[2*i+1]=left;s.on[2*i+1]=true;}
     if(u>=.86){s.bits[2*i+2]=right;s.on[2*i+2]=true;}
     if(u>=.90)s.g^=1;
   }else if(kind==='return'){
     if(u>=.06)s.on[i]=false;
     if(u>=.43)s.g=old;
     if(u>=.55)s.g^=1;
     if(u>=.94){s.bits[p]=s.g;s.seen[p]++;}
   }
   return s;
 }
 function event(kind,i,len){
   const p=nodes[i].p,old=live.bits[kind==='return'?p:i];
   const e={kind,i,p,old,t:now,len,before:copy(live)};
   if(!live.on[i]||(kind==='return'&&nodes[i].d<3&&live.seen[i]!==2))throw Error('Early dispatch');
   live=execute(copy(live),e,1);events.push(e);now+=len;return e;
 }
 for(const n of nodes.filter(n=>n.d<3))event('fork',n.i,n.i===0?3.7:n.d===1?2.45:1.83);
 const peak=now+.35;now+=1.05;
 function report(i){
   if(nodes[i].d<3){report(2*i+1);report(2*i+2);}
   if(i)event('return',i,nodes[i].d===3?1.55:1.34);
 }
 report(0);
 const duration=Math.ceil(now+.45);
 function transfers(e,u){
   const messages=[];
   function send(slot,bit,start,end,out){
     if(u<start||u>=end)return;
     const progress=(u-start)/(end-start);
     messages.push({slot,bit,distanceFromGate:out?progress:1-progress});
   }
   if(e.kind==='fork'){
     send(e.i,e.old,0,.18,false);
     send(2*e.i+1,e.old,.24,.53,true);
     send(2*e.i+2,e.old^1,.52,.86,true);
   }else{
     send(e.i,e.before.bits[e.i],.06,.47,false);
     send(e.p,e.old,.12,.43,false);
     send(e.p,e.old^1,.60,.94,true);
   }
   return messages;
 }
 function sample(t){
   const e=events.findLast(e=>e.t<=t);
   if(!e)return {s:initial(),e:null,u:0,messages:[]};
   const u=Math.min(1,(t-e.t)/e.len);return {s:execute(copy(e.before),e,u),e,u,messages:transfers(e,u)};
 }
 function counter(s){return [1,2].map(d=>nodes.filter(n=>n.d===d&&s.bits[n.i]!==null).reduce((b,n)=>b^(s.bits[n.i]^n.b),0));}
 // Sample immediately before each next leaf dispatch, after all ripple carries settle.
 const leaves=events.filter(e=>e.kind==='return'&&nodes[e.i].d===3);
 for(let n=0;n<=8;n++){const s=sample(n===8?duration:leaves[n].t).s;
   const b=counter(s);if(2*b[0]+b[1]!==n%4)throw Error('Incorrect two-place carry');
   stable.push({n,t:n===8?duration:leaves[n].t,read:b});
 }
 const full=sample(peak).s;
 if(!nodes.every(n=>full.on[n.i]&&full.bits[n.i]===n.b))throw Error('Gate did not produce the addressed tree');
 if(events.length!==21||live.g!==0||live.on.filter(Boolean).length!==1||nodes.slice(0,7).some(n=>live.seen[n.i]!==2||live.bits[n.i]!==n.b))throw Error('Seed did not close');
 return {nodes,events,sample,counter,stable,duration,peak,carry:leaves[1].t,returns:leaves[0].t};
})();

/* Sphere Kernel. One occupied site per set binary digit. No flight paths.
   At a carry all trailing ones and the first zero flip on the same tick.
   Negative one is used only by the explicit all-ones boundary inspection. */
const SphereKernel=(()=>{
  const beat=.64;
  function next(n){
    const zeros=~n;
    const firstZero=zeros & -zeros;
    const flipMask=(firstZero<<1n)-1n;
    return n ^ flipMask;
  }
  // Local two-place clock k reads places 2k and 2k+1. Its carry flips
  // the shared place 2k+2; that place belongs to the next clock.
  function local(n,k){return Number((n>>BigInt(2*k))&3n);}
  // The first four places form a regular tetrahedron. Each further
  // base-four address digit offsets that site at one third the scale.
  const V=[[-Math.sqrt(3)/2,-.5,-1/Math.sqrt(8)],[Math.sqrt(3)/2,-.5,-1/Math.sqrt(8)],[0,1,-1/Math.sqrt(8)],[0,0,3/Math.sqrt(8)]];
  function site(place){
    let j=place,scale=1;const xyz=[0,0,0];
    do {
      const v=V[j%4];
      for(let k=0;k<3;k++)xyz[k]+=scale*v[k];
      j=Math.floor(j/4);
      if(j)scale/=3;
    }while(j);
    return {address:place,xyz,radius:.115*scale};
  }
  function sample(n,width=0){
    // Show a finite eight-place window when inspecting the infinite boundary.
    const shown=width|| (n===-1n?8:0);
    const value=shown?BigInt.asUintN(shown,n):n;
    if(value<0n)throw new RangeError('Use a nonnegative count or the all-ones boundary');
    const digits=value.toString(2),points=[];
    for(let j=0;j<digits.length;j++)if(digits[digits.length-1-j]==='1')points.push(site(j));
    return points;
  }
  // Blocks of four addresses are tetrahedra. Each even-start triple
  // also belongs to the existing two-bit clock and its carry place.
  function edges(points){
    const active=new Map(points.map(p=>[p.address,p]));
    const result=[];
    for(const p of points){
      const a=p.address,block=4*Math.floor(a/4);
      const last=Math.max(block+3,2*Math.floor(a/2)+2);
      for(let b=a+1;b<=last;b++){
        const other=active.get(b);
        if(other)result.push([p,other]);
      }
    }
    return result;
  }
  function camera(_time,yaw=0,pitch=0){return {yaw:.29+yaw,pitch:.17+pitch,extent:1.72};}
  function project([x,y,z],cam){
    const a=cam.yaw,b=cam.pitch,h=x*Math.cos(a)+z*Math.sin(a),d=z*Math.cos(a)-x*Math.sin(a);
    return [h,y*Math.cos(b)-d*Math.sin(b),y*Math.sin(b)+d*Math.cos(b)];
  }
  return {beat,next,local,site,sample,edges,camera,project};
})();

const liftFrame=(()=>{const V = [[-Math.sqrt(3)/2,.5,0],[Math.sqrt(3)/2,.5,0],[0,0,Math.sqrt(2)],[0,-1,0]];
const order=[0,1,3,2], parity=[0,1,1,0];
const edges=[[0,1],[1,3],[3,0],[3,2],[2,0],[2,1]];
const root={v:V,b:1,a:0}, levels=[[root]];
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const clamp=t=>Math.max(0,Math.min(1,t));
const E=(t,a,b)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
function divide(c){return c.v.map((corner,i)=>({v:c.v.map(p=>mix(corner,p,.5)),b:root.b^parity[i],a:i}));}
for(let i=0;i<3;i++)levels.push(levels[i].flatMap(divide));
const duration=24;
function frame(t,dx=0,dy=0){
 let lines=[],dots=[];const line=(a,b)=>lines.push([a,b]),dot=(p,f,r)=>{if(r>.01)dots.push([p,f,r])};
 const zoom=E(t,.95,2.55),step=E(t,2.55,4.55),rise=E(t,4.55,6.9),lift=E(t,7.25,10.3);
 const sx=V[0][0]*(1-step),sy=V[0][1]*(1-rise);
 const orbit=E(t,6.55,10.4)*(1-E(t,15.3,17.9)),ang=orbit*.63+dx*orbit,tilt=orbit*.66+dy*orbit;
 function proj(p){const x=p[0]-sx,y=p[1]-sy,z=p[2]-.32*orbit;
 const h=x*Math.cos(ang)+z*Math.sin(ang),d=z*Math.cos(ang)-x*Math.sin(ang);
 return p;}
 function cell(c,steps,size,anchorFill=null,anchorSize=size){
  const ix=order.map(i=>i^c.a),ps=[c.v[ix[0]]],bits=ix.map(i=>c.b^parity[i]);
  dot(ps[0],anchorFill ?? bits[0],anchorSize);
  for(let k=1;k<4;k++){
   const u=steps[k-1];if(u<=0)break;
   const src=ps[k-1],p=mix(src,c.v[ix[k]],u);ps.push(p);
   line(src,p);
   // Grow closing edges from the new corner after it has cleared its source.
   const close=E(u,.35,1);
   for(let j=0;j<k-1;j++)if(close>0)line(p,mix(p,ps[j],close));
   dot(p,bits[k],size*Math.min(1,u*6));
  }
 }
 const ink=1.8;
 if(t<2.55){
  const rr=199*(1-zoom)+7.5*zoom;dot(V[0],Number(t>=.375),rr);
 }else if(t<10.7){cell(root,[step,rise,lift],7.5);}
 else if(t<20.1){
  const pass=Math.min(3,Math.floor((t-10.7)/1.75));
  const u=clamp((t-10.7)/1.75-pass),markSize=7.5*Math.pow(.67,pass);
  for(const c of levels[pass]){
   for(const [a,b] of edges)line(c.v[a],c.v[b]);
   if(pass===3||u===0)c.v.forEach((p,i)=>dot(p,c.b^parity[i],markSize));
   else for(const child of divide(c)){
    const inherited=c.b^parity[child.a],target=child.b^parity[child.a],gate=E(u,0,.18);
    cell(child,[E(u,.18,.45),E(u,.37,.72),E(u,.60,1)],markSize*.67,inherited+(target-inherited)*gate,markSize*(1-.33*gate));
   }
  }
  if(t>=15.95){
   const cap=Math.sqrt(2)*(1-E(t,16.25,18.0)),band=(1-E(t,18,20.1))/3;
   function zclip([a,b]){
    if(a[2]>cap&&b[2]>cap)return [];
    if(a[2]<=cap&&b[2]<=cap)return [[a,b]];
    const p=mix(a,b,(cap-a[2])/(b[2]-a[2]));
    return a[2]<=cap?[[a,p]]:[[p,b]];
   }
   // Distance to each base edge in barycentric coordinates.
   function basecoords(p){const c=(.5-p[1])/1.5;return [(1-c)/2-p[0]/Math.sqrt(3),(1-c)/2+p[0]/Math.sqrt(3),c];}
   function shell([a,b]){if(t<18)return [[a,b]];
    const A=basecoords(a),B=basecoords(b),segs=[];
    for(let k=0;k<3;k++){
     const x=A[k],y=B[k];if(x<=band&&y<=band)return [[a,b]];
     if(x>band&&y>band)continue;
     const q=mix(a,b,(band-x)/(y-x));segs.push(x<=band?[a,q]:[q,b]);
    }return segs;
   }
   lines=lines.flatMap(zclip).flatMap(shell);
   dots=dots.filter(([p])=>p[2]<=cap+1e-10&& (t<18||Math.min(...basecoords(p))<=band+1e-10)).map(([p,f,r])=>[p,f,r*(1-E(t,17.9,20))]);
  }
 }else{
  const round=E(t,20.1,21.8),depth=3+Math.min(5,Math.floor(Math.max(0,t-21.8)/.36));
  const u=E(t,21.8+(depth-3)*.36,21.8+(depth-2)*.36),N=3*(2**depth);
  const base=[V[0],V[1],V[3]];
  function verts(i,n){const s=3*i/n,j=Math.floor(s)%3,alpha=s-Math.floor(s);
   const theta=5*Math.PI/6-2*Math.PI*i/n;
   return mix(mix(base[j],base[(j+1)%3],alpha),[Math.cos(theta),Math.sin(theta),0],round);}
  for(let i=0;i<N;i++){const a=verts(i,N),b=verts((i+1)%N,N);
    const m=mix(mix(a,b,.5),verts(2*i+1,2*N),u);
    line(a,m);line(m,b);}
 }
 const imprint = t<.375 ? 1 : .58+.42*E(t,.375,.625);
 return {imprint,lines:lines.map(([a,b])=>[proj(a),proj(b)]),dots:dots.filter(x=>x[2]>.01).map(([p,f,r])=>[proj(p),f,r]),ink};
}
const phases=[[0,"The Dao"],[.375,"The Dao gives rise to one"],[2.55,"One gives rise to two"],[4.55,"Two give rise to three"],[7.25,"Three gives rise to all things"],[10.7,"Each corner repeats the construction"],[16.25,"Return to the first face"],[20.1,"Read the whole boundary as one open bit"]];

return frame;})();
const Fork=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(x=>s*x);
 const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
 const ease=(u,a,b)=>{const v=Math.max(0,Math.min(1,(u-a)/(b-a)));return v*v*(3-2*v);};
 const parity=[0,1,1,0],corners=parity.map((v,i)=>[2*(i>>1)-1,2*(i&1)-1,2*v-1]);
 const root={c:[0,0,0],h:1,b:0,anchor:[0,0,-1]};
 function vertices(cell){return corners.map(v=>add(cell.c,mul(v,cell.h)));}
 function children(cell){const verts=vertices(cell);return verts.map((p,i)=>({
  c:mix(cell.c,p,.5),h:cell.h/2,b:cell.b^parity[i],anchor:p
 }));}
 const levels=[[root]];for(let i=0;i<3;i++)levels.push(levels.at(-1).flatMap(children));
 const edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],faces=[[0,1,2],[0,3,1],[0,2,3],[1,3,2]];
 function verify(){
  for(const layer of levels)for(const cell of layer){
   const ps=vertices(cell);
   for(const [a,b] of edges)if(Math.abs(Math.hypot(...ps[a].map((v,i)=>v-ps[b][i]))-Math.sqrt(8)*cell.h)>1e-10)throw Error('Unequal edges');
   const ch=children(cell);for(const [a,b] of edges){
    const pa=vertices(ch[a])[b],pb=vertices(ch[b])[a];
    if(pa.some((v,i)=>v!==pb[i])||(ch[a].b^parity[b])!==(ch[b].b^parity[a]))throw Error('Sibling contact');
   }
  }
  return levels.map(x=>x.length).join(',')==='1,4,16,64';
 }
 return {add,mul,mix,ease,parity,root,vertices,children,levels,edges,faces,checked:verify()};
})();
const arborModel=(()=>{/* Binary-address geometry. All edge keys are integer points on a dyadic octahedron. */
const Arbor=(()=>{
 const add=(p,q)=>p.map((x,i)=>x+q[i]), scale=(p,s)=>p.map(x=>x*s);
 const lerp=(p,q,s)=>p.map((x,i)=>x+(q[i]-x)*s);
 const norm=p=>scale(p,1/Math.hypot(...p));
 const ease=(x,a,b)=>{let k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
 const parity=w=>[...w].reduce((p,b)=>p^Number(b),0);
 const hash=w=>{let h=2166136261;for(const ch of w)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>16),0x45d9f3b);return (h>>>0)/4294967296;};
 const V=[],F=[],unique=new Map(),nodes=[],byWord=new Map(),step=32;
 function vertex(p){const key=p.join(',');if(!unique.has(key)){unique.set(key,V.length);V.push({p,unit:norm(p),arr:[],touch:[]});}return unique.get(key);}
 function split(w,a,b,c,n){if(!n){F.push({w,ids:[a,b,c]});return;}
   const m=vertex(lerp(V[b].p,V[c].p,.5));
   split(w+'0',m,a,b,n-1);split(w+'1',m,c,a,n-1);
 }
 for(let i=0;i<8;i++){
   const w=i.toString(2).padStart(3,'0'),sy=w[0]==='0'?1:-1,sx=w[1]==='0'?-1:1,sz=w[2]==='0'?-1:1;
   const a=vertex([0,sy*step,0]),b=vertex([sx*step,0,0]),c=vertex([0,0,sz*step]);
   split(w,a,b,c,5);
 }
 const descendants=new Map();
 for(const f of F){const d=norm(f.ids.reduce((p,i)=>add(p,V[i].unit),[0,0,0]));f.dir=d;
   for(let i=0;i<=f.w.length;i++){const key=f.w.slice(0,i);descendants.set(key,add(descendants.get(key)||[0,0,0],d));}
 }
 const root={w:'',d:0,pos:[0,0,0],bit:0,born:0,turn:0,end:1.88,span:1.88,children:[]};nodes.push(root);byWord.set('',root);
 for(let d=1;d<=8;d++)for(let i=0;i<2**d;i++){
   const w=i.toString(2).padStart(d,'0'),parent=byWord.get(w.slice(0,-1)),bit=parity(w),side=Number(w.at(-1)),s=w[0]==='0'?1:-1;
   const dir=norm(descendants.get(w)),noise=hash(w+'bend')-.5;
   const start=parent.end+(d===1?(side?1.55:0):.04+.62*hash(w+'wait'));
   const travel=d===1?1.55:1.12-.055*d+.48*hash(w+'travel');
   const born=start+travel,turn=d===1?7.3+.59*side:born+.17+.45*hash(w+'rest');
   const span=d===1?1.7:1.18-.055*d+.28*hash(w+'beat');
   const t=(d-1)/7, stretch=s>0?1:1.18;
   const dest=[dir[0]*3.65*stretch,s*(.90+(s>0?1.2:.36)*t+(s>0?1.8:1.32)*Math.abs(dir[1])*t),dir[2]*3.15*stretch];
   let pos=d===1?[s*.10,s*(s>0?.92:.66),s*.12]:lerp(parent.pos,dest,.33+.48*t);
   if(d>1){const swing=.42*(1-t*.7);pos=add(pos,[swing*noise,.60*swing*(hash(w+'y')-.5),swing*(hash(w+'z')-.5)]);}
   const node={w,d,parent,pos,bit,start,born,turn,span,end:turn+span,children:[],idx:nodes.length};
   parent.children.push(node);nodes.push(node);byWord.set(w,node);
 }
 root.idx=0;
 const edges=new Map();
 for(const f of F){
   f.bud=byWord.get(f.w);f.begin=f.bud.end;f.dock=f.begin+4.25+.75*hash(f.w+'land');
   const [a,b,c]=f.ids;
   for(const i of f.ids)V[i].arr.push(f.dock);
   for(const [x,y] of [[a,b],[b,c],[c,a]]){const key=[Math.min(x,y),Math.max(x,y)].join(',');if(!edges.has(key))edges.set(key,[]);edges.get(key).push(f);}
   f.ids.forEach(i=>V[i].touch.push(f));
 }
 const sealed=Math.max(...F.map(f=>f.dock));
 // Each distinct vertex owns its two-state register. Adjacent leaves refer to it by ID.
 for(const [i,v] of V.entries()){v.bit=parity(i.toString(2));v.turn=Math.min(...v.arr)+.13;v.span=.55;}
 // A leaf acknowledges its shared base only when both incident leaves dock.
 for(const f of F){const [b,c]=f.ids.slice(1).sort((x,y)=>x-y);
   f.bud.ackAt=Math.max(...edges.get([b,c].join(',')).map(g=>g.dock));
 }
 // Two child returns make exactly one complete turn at the parent. If simultaneous,
 // the two are latched and served in binary-address order so both flips are legible.
 for(const n of [...nodes].reverse()){
   if(!n.children.length)continue;
   const arrivals=n.children.map(ch=>({ch,t:ch.ackAt+.26+.16*hash(ch.w+'return')}))
     .sort((a,b)=>a.t-b.t||a.ch.w.localeCompare(b.ch.w));
   arrivals[1].t=Math.max(arrivals[1].t,arrivals[0].t+.23);
   n.ackEvents=arrivals.map(e=>e.t);for(const e of arrivals)e.ch.delivered=e.t;
   n.ackAt=arrivals[1].t+.17;
 }
 function nodeState(n,t){
   const base=register(n.bit,t,n.turn,n.span);
   if(!n.ackEvents)return base;
   const [a,b]=n.ackEvents,phase=ease(t,a,a+.15)-ease(t,b,b+.15);
   const ink=base.ink+(1-2*base.ink)*phase;
   return {ink,w:.30*(2*ink-1),b:Number(ink>.5)};
 }
 function register(bit,t,turn,span){
   const half=span/2, u=ease(t,turn,turn+half)-ease(t,turn+half,turn+span);
   const z=bit?1-u:u;return {b:bit^Number(t>=turn+half*.5&&t<turn+half*1.5),w:(2*z-1)*.30,ink:z};
 }
 function rest(bit,t){return register(bit,t,1e9,1);}
 function stagePosition(n,t){
   if(!n.d)return n.pos;
   if(n.d===1){const opening=n.w==='0'?[1.78,0,0]:[.89,1.542,0];return lerp(opening,n.pos,ease(t,6.75,9.2));}
   const radius=Math.hypot(...n.pos),fit=Math.min(1,3.34/radius);
   return scale(n.pos,1+(fit-1)*ease(t,28,sealed));
 }
 function nodePoint(n,t){return [...stagePosition(n,t),nodeState(n,t).w];}
 function vertexPoint(i,t){const v=V[i];return [...scale(v.unit,3.55),register(v.bit,t,v.turn,v.span).w];}
 function fold(t){const hold=root.ackAt+.55,end=hold+8.7;
   if(t<=hold)return t;if(t>=end)return 0;return hold*(1-ease(t,hold,end));}
 const duration=Math.ceil(root.ackAt+9.25);
 function verify(){
   if(![...edges.values()].every(fs=>fs.length===2)||V.length-edges.size+F.length!==2)throw Error('Surface closure');
   let pairedBases=0;for(const fs of edges.values()){const base=f=>f.ids.slice(1).sort((a,b)=>a-b).join();if(base(fs[0])===base(fs[1]))pairedBases++;}
   if(!pairedBases)throw Error('No shared leaf bases');
   for(const n of nodes){if(n.d&&n.start<n.parent.end)throw Error('Early birth');
     if(n.children.length&&(n.children.length!==2||n.children[0].bit!==n.bit||n.children[1].bit!==1-n.bit))throw Error('Parity');
     const states=[0,.5,1].map(s=>register(n.bit,n.turn+n.span*s,n.turn,n.span).b);
     if(states.join()!==[n.bit,n.bit^1,n.bit].join())throw Error('Turn');
   }
   for(const n of nodes){
     if(!n.ackEvents)continue;
     const [a,b]=n.ackEvents;
     if(!(n.children.every(ch=>ch.delivered>=ch.ackAt)&&n.ackAt>b)||nodeState(n,a+.16).b===n.bit||nodeState(n,n.ackAt).b!==n.bit)throw Error('Invalid binary carry');
   }
   for(const v of V){if(Math.abs(Math.hypot(...scale(v.unit,3.55))-3.55)>1e-12)throw Error('Radial placement');}
   return {rootReturn:root.ackAt,faces:F.length,vertices:V.length,edges:edges.size,pairedBases,registers:nodes.length,complete:sealed};
 }
 return {nodes,F,V,edges,root,add,scale,lerp,norm,ease,hash,register,nodeState,rest,nodePoint,vertexPoint,stagePosition,fold,duration,sealed,stats:verify()};
})();

/* Local coordinates keep infinitely indexed levels within floating-point range. */
const Nest=(()=>{
 const period=36,ratio=32,lead=.72,offset=period-.80;
 const mod=(t,p)=>((t%p)+p)%p;
 function frame(t){
   const p=mod(t+offset,period);
   const zoom=Arbor.ease(p,27.65,period);
   const levels=[-1,0,1].map(i=>({
     i, age:p-i*period+lead, scale:ratio**(i-zoom)
   }));
   return {p,zoom,levels};
 }
 function advance(phase,level,delta){
   const raw=phase+delta,carry=Math.floor(raw/period);
   return {phase:raw-period*carry,level:level+BigInt(carry)};
 }
 return {period,ratio,lead,frame,advance};
})();


return {Arbor,Nest};})();
const rotor=(()=>{const root3=Math.sqrt(3);
const seed=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(p=>p.map(x=>x/root3));
const dot=(u,v)=>u.reduce((sum,x,i)=>sum+x*v[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function turn(p,b){
 const a=seed[0],dest=seed[b+1],u=cross(a,dest);
 const c=dot(a,dest),s=Math.hypot(...u),axis=u.map(x=>x/s),perp=cross(axis,p);
 return p.map((x,i)=>c*x+s*perp[i]+(1-c)*dot(axis,p)*axis[i]);
}
function machine(){return {tick:0,nodes:new Map(),path:[]}}
function pulse(m){
 let id=1;const path=[];
 for(;;){
  path.push(id);
  const node=m.nodes.get(id);
  if(!node){
   const p=id<=4?seed[id-1]:turn(m.nodes.get(Math.floor(id/2)).p,id%2);
   m.nodes.set(id,{full:true,p});break;
  }
  node.full=!node.full;
  id=2*id+Number(node.full);
 }
 m.tick++;m.path=path;
}
function seek(m,n){
 if(n<m.tick)m=machine();
 while(m.tick<n)pulse(m);
 return m;
}
return {machine,seek};})();
const writeHist=(()=>{function execute(memory,ticks){
  let address=0;
  const writes=[];
  for(let t=0;t<ticks;t++){
    const pair=memory[address];
    writes.push(pair);
    address=pair;
  }
  const labels=[...new Set(writes)];
  const traces=labels.map(label=>writes.map(pair=>Number(pair===label)));
  const basis=[],points=[];
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  for(const trace of traces){
    const delta=trace.map((v,i)=>v-traces[0][i]);
    let residual=delta.slice();
    for(const axis of basis){
      const along=dot(residual,axis);
      residual=residual.map((v,i)=>v-along*axis[i]);
    }
    const length=Math.sqrt(dot(residual,residual));
    if(length>1e-9) basis.push(residual.map(v=>v/length));
    const p=basis.map(axis=>dot(delta,axis));
    while(p.length<3)p.push(0);
    points.push(p);
  }
  const center=[0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/(points.length||1));
  return {writes,address,labels,traces,points:points.map(p=>p.map((v,i)=>v-center[i])),dimension:basis.length};
}return execute;})();
const mirror=(()=>{const v=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
const period=4096;
function kernel(previous){
 let word=previous?.word??0,carry=previous?.carry??0;
 if(previous){
   for(let bit=1;;bit*=2){
     if(bit===period){carry++;break}
     word^=bit;
     if(word&bit)break;
   }
 }
 const low=word&15;
 let p=[0,0,0];
 for(let b=0;b<4;b++)if(low&(1<<b))for(let j=0;j<3;j++)p[j]+=v[b][j];
 p=p.map(Math.sign);
 for(let shift=10;shift>=4;shift-=2){
   const u=v[(word>>shift)&3],d=(p[0]*u[0]+p[1]*u[1]+p[2]*u[2])/3;
   p=p.map((x,j)=>x-2*d*u[j]);
 }
 return {p:p.map(x=>Math.round(81*x)/81),word,carry};
}
return kernel;})();
const counterVM=(()=>{const doubling = 'TAKE A 2 4\nGIVE B 3\nGIVE B 1\nHALT';
const transfer = 'TAKE A 2 3\nGIVE B 1\nHALT';
function compile(source) {
  const rows=source.trim().split(/\r?\n/);
  return rows.map((line,index)=>{
    const tok=line.trim().toUpperCase().split(/\s+/);
    const [op,r]=tok;
    if(op==='HALT' && tok.length===1) return {op};
    if(!['GIVE','TAKE'].includes(op) || !['A','B'].includes(r) || tok.length!==(op==='GIVE'?3:4))
      throw Error('Check the instruction on line '+(index+1)+'.');
    const targets=tok.slice(2).map(v=>{
      if(!/^[1-9]\d*$/.test(v)||Number(v)>rows.length) throw Error('Line '+(index+1)+' points outside the program.');
      return Number(v)-1;
    });
    return {op,r,go:targets[0],zero:targets[1]};
  });
}
function count(value){
  if(!/^\d+$/.test(value.trim()))throw Error('Each starting count must be a whole number of zero or more.');
  return BigInt(value.trim());
}
function initial(A,B){return {A,B,pc:0,t:0n,note:'Ready'};}
function advance(s,program) {
  const {op,r,go,zero}=program[s.pc];
  if(op==='HALT')return s;
  const empty=op==='TAKE' && s[r]===0n;
  const before=s[r],after=empty?before:op==='GIVE'?before+1n:before-1n;
  const pc=empty?zero:go;
  let note=empty?r+' is empty':(op==='GIVE'?'Gave one to ':'Took one from ')+r;
  if(after/8n>before/8n)note+=' · carry';
  if(after/8n<before/8n)note+=' · borrow';
  note+=program[pc].op==='HALT'?' → halt':' → line '+(pc+1);
  return {...s,[r]:after,pc,t:s.t+1n,note};
}
function describe(i){
  if(i.op==='HALT')return 'Halt';
  if(i.op==='GIVE')return 'Give one to '+i.r+' → '+(i.go+1);
  return 'Take one from '+i.r+' → '+(i.go+1)+'　 /　 empty → '+(i.zero+1);
}
return {compile,initial,advance,doubling};})();
const zero=[0,0,0], dir=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
const mul=(p,s)=>p.map(x=>x*s), add=(p,q)=>p.map((x,i)=>x+q[i]), sub=(p,q)=>p.map((x,i)=>x-q[i]);
const lerp=(p,q,u)=>add(p,mul(sub(q,p),u)), norm=p=>mul(p,1/(Math.hypot(...p)||1));
const inner=(p,q)=>p.reduce((s,x,i)=>s+x*q[i],0);
const cube=Array.from({length:8},(_,i)=>[2,1,0].map(b=>2*((i>>b)&1)-1));
const axes=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const parity=i=>i.toString(2).split('1').length-1;
const clip=x=>Math.max(0,Math.min(1,x));
function vertices(a,vs,full=-1,r=3){vs.forEach((p,i)=>a.dot(p,full===i?r+1.7:r,null,i===full));}
function connect(a,vs,can=()=>true){for(let i=0;i<vs.length;i++)for(let j=0;j<i;j++)if(can(i,j))a.line(vs[i],vs[j]);}
function strip(a,vs){for(let i=1;i<vs.length;i++)a.line(vs[i-1],vs[i]);}
function caption(a,s){if(a.flag('labels'))a.caption(s);}
function tetra(a,n,width=3,c=zero,k=1){
  const s=faceTurn(n,width),points=[c,...s.corners.map(p=>add(c,mul(p,k)))];
  connect(a,points);points.forEach((p,i)=>a.dot(p,i===0?5:3,null,i!==0||!!s.center));return s;
}
function stacks(a,levels){
  let c=zero,k=1,active=[];
  for(let l=levels-1;l>=0;l--){
    const f=8**l,n=Math.floor(a.turn/f),s=faceTurn(n),start=l===0||a.turn>=f;
    if(start && !(l<levels-1 && a.turn>0 && a.turn%(64*f)===0))tetra(a,n,3,c,k);
    active.push(s.word.toString(2).padStart(3,'0'));
    c=add(c,mul(s.corners[0]||seed[0],k));k*=.41;
  }
  caption(a,active.join('  │  '));
}
function sixDirections(a,cut=false,pull=false){
  const n=a.turn,returned=n>=8,shrink=pull&&returned?1-.87*clip(a.t-8):1;
  if(!(cut&&returned)){
    const c=cube.map(p=>mul(p,.65*shrink)),d=axes.map(p=>mul(p,.65*shrink));
    connect(a,c,(i,j)=>parity(i^j)<=2);d.forEach(p=>{a.line(zero,p);a.dot(p,2.6)});
    a.dot(c[n%8],4.5,null,false);
  }
  a.dot(zero,6,null,returned);caption(a,(returned?'1':'0')+' │ '+(n%8).toString(2).padStart(3,'0'));
}
function fourDimensional(a,start=0,diags=true,fullDiag=false){
 const n=Math.min(15,start+a.turn),pts=Array.from({length:n+1},(_,i)=>mul(cube[i%8],i<8?.72:.39));
 connect(a,pts,(i,j)=>{const d=i^j;return parity(d)===1 || (diags && a.flag('faces') && parity(d)===2 && (fullDiag || d<8));});
 vertices(a,pts,n);caption(a,(n>>3)+' │ '+(n%8).toString(2).padStart(3,'0')+(n===8?' · one whole turn':''));
}
function tips(a,manual=false){
 const n=a.turn,bits=[0,1,2].map(i=>(n>>i)&1),sum=bits.reduce((u,v)=>u+v,0);
 const ps=axes.map(p=>mul(p,.7));connect(a,ps,(i,j)=>(i>>1)!==(j>>1));vertices(a,ps);
 const h=manual?Math.min(2,2*a.t/15):Math.max(0,sum-1);
 for(const v of (manual||a.flag('trails')?cube:[[1,1,1]])){
   const tip=mul(v,.7*(1+h)/3);
   if(h)for(let k=0;k<3;k++)a.line(tip,ps[k*2+(v[k]<0?1:0)]);
   a.dot(tip,4.5,null,false);
 }
 if(!manual)a.dot(mul(bits,.7),3.3);caption(a,'h/r = '+Number(h.toFixed(2)));
}
export const cornerSeed=[0,1,2,3].map(j=>{const x=j>>1,y=j&1;return [x,y,(x+y+1)&1].map(v=>2*v-1)});
function cornerChild(vertices,j){
 const base=vertices[j];
 return [base,...[1,2,3].map(k=>add(base,mul(sub(base,vertices[(j+k)%4]),.45)))];
}
function branching(a,scaffold){
 const family=[{born:0,v:cornerSeed}],n=a.turn;
 let births=0;
 for(let t=1;t<=n;t++){
   births=0;const stop=family.length;
   for(let i=0;i<stop;i++){const p=family[i],j=t-p.born;if(j<1||j>3)continue;
     family.push({born:t,v:cornerChild(p.v,j)});births++;
   }
 }
 const seen=new Map();
 for(const cell of family){
   const age=n-cell.born,pts=cell.v.slice(0,scaffold?4:Math.min(4,age+1)).map(p=>mul(p,.3));
   connect(a,pts);
   pts.forEach((p,j)=>{const key=p.map(x=>x.toFixed(7)).join();seen.set(key,{p,active:seen.get(key)?.active||age===j})});
 }
 for(const {p,active} of seen.values())a.dot(p,active?3:1.7,null,active);
 caption(a,births+' newborn · '+family.length+' tetrahedra');
}
// Invert cornerChild(parent, 1). The shared vertex is one object at both scales.
const carryCells=[cornerSeed];
const carryFrames=[];
function ensureCarryScale(place){
 while(carryCells.length<=place){
   const child=carryCells.at(-1),joint=child[0],parent=[];
   parent[1]=joint;
   for(let k=1;k<=3;k++)parent[(1+k)%4]=add(joint,mul(sub(joint,child[k]),1/.45));
   carryCells.push(parent);
 }
 while(carryFrames.length<=place){
   const cells=carryCells.slice(0,carryFrames.length+1).flat();
   const center=[0,1,2].map(i=>(Math.min(...cells.map(p=>p[i]))+Math.max(...cells.map(p=>p[i])))/2);
   const radius=Math.max(...cells.map(p=>Math.hypot(...sub(p,center))));
   carryFrames.push({center,scale:1.20/radius});
 }
}
function ease(t){t=clip(t);return t*t*(3-2*t)}
const pairBits=n=>n.toString(4).split('').map(d=>(+d).toString(2).padStart(2,'0')).join(' ');
export function drawCarryEdges(a,before,after,levels=3,reveal=1,beat=null){
 before=BigInt(before);after=BigInt(after);
 const top=levels-1;
 ensureCarryScale(top);
 const frame=carryFrames[top],old=carryFrames[Math.max(0,top-1)],joint=carryCells[top][1];
 // First zoom about the carry dot itself, then ease the wider frame into view.
 const scale=old.scale*(frame.scale/old.scale)**ease(reveal);
 const anchor=lerp(mul(sub(joint,old.center),old.scale),mul(sub(joint,frame.center),frame.scale),ease((reveal-.56)/.44));
 const view=p=>add(anchor,mul(sub(p,joint),scale));
 const dots=new Map();
 for(let place=0;place<levels;place++){
   const cell=carryCells[place],shift=BigInt(place*2);
   const from=Number((before>>shift)&3n),to=Number((after>>shift)&3n);
   const opening=place===top && reveal<1;
   // Trace the three incident edges out of the joint before closing the far face.
   function stroke(i,j,color,width){
     let amount=1;
     if(opening){
       if(j===1)[i,j]=[j,i];
       amount=i===1?ease(reveal/.65):ease((reveal-.65)/.35);
     }
     if(amount>0)a.line(view(cell[i]),view(lerp(cell[i],cell[j],amount)),color,width);
   }
   for(let i=0;i<4;i++){
     for(let j=0;j<i;j++)stroke(j,i,'rgba(127,127,127,.4)',1);
     if(!opening||i===1||reveal>=.65)dots.set(cell[i],dots.get(cell[i])||i===to);
   }
   if(from!==to)stroke(from,to,'#e4aa71',3.8);
   if(beat){
     if(beat.role==='subject' && place===0){
       a.ring(view(cell[from]),.085+.025*Math.sin(beat.progress*Math.PI),'#e4aa71',2);
     }else if(beat.role==='verb' && from!==to){
       const pulse=lerp(cell[from],cell[to],ease(beat.progress));
       a.dot(view(pulse),5.8,'#e4aa71',true);
       a.ring(view(pulse),.075,'#e4aa71',1.8);
     }else if(beat.role==='object' && (from!==to || (place===0 && beat.to===1))){
       a.ring(view(cell[to]),.095+.03*(1-beat.progress),'#e4aa71',2.2);
     }
   }
 }
 for(const [p,on] of dots)a.dot(view(p),on?5:2.5,null,on);
}
function carryEdges(a){
 const beat=getCarryBeat();
 const n=beat?BigInt(beat.role==='object'?beat.to:beat.from):a.clockValue;
 const previous=beat?BigInt(beat.from):(n>0n?n-1n:0n);
 const depth=(beat && beat.role==='verb' && beat.to===4 ? 4n : n).toString(4).length;
 const firstCarry=depth>previous.toString(4).length;
 const reveal=beat && beat.to===4
   ? (beat.role==='verb' ? .28*beat.progress : beat.part===0 ? .28+.42*beat.progress : .70+.30*beat.progress)
   : (firstCarry && a.flag('camera') && a.flag('interpolate')?clip(a.turnPhase/.70):1);
 drawCarryEdges(a,previous,n,depth,reveal,beat);
 caption(a,pairBits(previous)+' → '+pairBits(n)+(beat?' · '+beat.zh+' ('+beat.en.replace(/\.$/,'')+')':''));
}
function registers(a,A,B){
 for(const [i,n] of [A,B].entries())tetra(a,Number(n%16n),3,[(i-.5)*1.05,-.17,0],.54);
 caption(a,'A = '+A+'   B = '+B);
}
function machineTurn(a){
 const p=counterVM.compile(counterVM.doubling);
 let s=counterVM.initial(3n,0n);for(let i=0;i<a.turn;i++)s=counterVM.advance(s,p);
 registers(a,s.A,s.B);
}
function tiny(a,onlyDots){
 const {s}=Kernel.sample(a.t);
 const pos=n=>{const i=n.i-(2**n.d-1);return [(i+.5)/2**n.d*1.6-.8,.8-.46*n.d,.14*(n.b*2-1)]};
 Kernel.nodes.forEach(n=>{if(!s.on[n.i])return;const p=pos(n);
   if(n.i&&s.on[n.p]&&!onlyDots)a.line(pos(Kernel.nodes[n.p]),p);a.dot(p,3.7,null,!!s.bits[n.i]);
 });
 caption(a,'Gate '+s.g+' · '+Kernel.counter(s).join(''));
}
function lifts(a){
 const frame=liftFrame(a.t);
 frame.lines.forEach(([p,q])=>a.line(mul(p,.69),mul(q,.69)));
 frame.dots.forEach(([p,b,r])=>a.dot(mul(p,.69),Math.min(24,Math.max(1,r*.62)),null,b>=.5));
}
function arbor(a,nested){
 const {Arbor:A,Nest}=arborModel;
 const layers=nested?Nest.frame(a.t).levels:[{age:a.t,scale:1}];
 for(const l of layers){
   if(l.age<0||l.scale<.012||l.scale>1.6)continue;
   const t=nested?Math.min(A.root.ackAt+.01,1.88+1.45*l.age):A.fold(l.age);
   const proj=p=>mul(p.slice(0,3),.24*l.scale);
   const pts=A.nodes.map(n=>proj(A.nodePoint(n,t)));
   for(const n of A.nodes){
     if(n.d && t<n.start)continue;
     const p=n.d?lerp(pts[n.parent.idx],pts[n.idx],A.ease(t,n.start,n.born)):pts[n.idx];
     if(n.d && t<A.root.ackAt)a.line(pts[n.parent.idx],p);
     if(t<A.root.ackAt)a.dot(p,Math.max(1.1,3.8-n.d*.28),null,!!A.nodeState(n,t).b);
   }
   for(const f of A.F){if(t<f.begin)continue;const q=f.ids.map(i=>lerp(pts[f.bud.idx],proj(A.vertexPoint(i,t)),A.ease(t,f.begin,f.dock)));
     a.face(q);connect(a,q);
   }
 }
}
let rotorState=rotor.machine();
function treeFlip(a){rotorState=rotor.seek(rotorState,a.turn);for(const n of rotorState.nodes.values())a.dot(n.p,2.5,null,n.full);if(!a.turn)a.dot(zero,3,null,false);}
function sphereBits(a){
 const pts=SphereKernel.sample(BigInt(a.turn));for(const [p,q] of SphereKernel.edges(pts))a.line(p.xyz,q.xyz);
 pts.forEach(p=>a.dot(p.xyz,2+20*p.radius));if(!pts.length)a.dot(zero,3,null,false);
 caption(a,a.turn.toString(2));
}
function word(a,hist){
 const memory=[1,2,3,0],s=writeHist(memory,a.turn%5);
 if(hist){connect(a,s.points);vertices(a,s.points,s.points.length-1,4);}
 else {const p=dir.map(v=>mul(v,.58));vertices(a,p,s.address);p.forEach((v,i)=>{for(const [k,m] of [2,1].entries())a.dot(add(v,[(k-.5)*.14,.12,0]),2.3,null,!!(memory[i]&m));})}
 caption(a,s.writes.map(n=>n.toString(2).padStart(2,'0')).join('  ')||'Empty word');
}
const refs='archive/dot-kernel/',carry='archive/carry-and-shape/';
export const studies=[];
function scene(id,title,period,source,details,draw,group='Counter studies'){
 studies.push({id,title,group,period,source,details,draw});
}
scene('face-turn','One corner turns',4097,refs+'face-turn/kernel.js','Mark one entry face on a tetrahedron to order two reflected children. A twelve-place count walks the branching solid and carries after 4,096 turns.',a=>tetra(a,a.turn,12));
scene('eight-turns','Eight turns',9,refs+'eight-ticks/Eight ticks.html','Walk eight steps depth-first through one tetrahedron and its two reflected children. Turns four and six enter the children; turn eight empties the register and carries.',a=>tetra(a,a.turn));
scene('nested-eight','One turn becomes one',65,refs+'nested-eight/One turn becomes one.html','One whole turn of eight steps counts as one corner on a child clock anchored at 0.41 scale.',a=>stacks(a,2));
scene('third-turn','One clock, three scales',513,refs+'third-turn/One clock, three scales.html','Three nested clocks read one count divided by 1, 8, and 64. On the 512th turn, all three scales carry together.',a=>stacks(a,3));
scene('sphere-return','The returning sphere',17,refs+'sphere-return/The returning sphere.html','Let the leading one mark where the word begins; the remaining places enumerate every finite word in turn, opening from one magnified point.',a=>{
 if(a.turn<2)a.dot(zero,15,null,!!a.turn);else stacks(a,2);
 caption(a,a.turn?'Word '+(a.turn.toString(2).slice(1)||'∅'):'○ → ●');
});
scene('two-registers','One clock, two counts',11,refs+'two-counts/One clock, two counts.html','Ten TAKE and GIVE instructions pour counts between two tetrahedral registers, doubling A = 3 into B = 6 on one shared clock.',machineTurn);
scene('verse-program','The Way gives rise',17,refs+'verse-machine/The Way gives rise.html','Four compiled GIVE instructions increment register A in a closed loop—one clause of Chapter 42 per step, returning from the fourth to the first.',a=>{tetra(a,a.turn);caption(a,['The Way gives rise to one.','One gives rise to two.','Two gives rise to three.','Three gives rise to all things.'][a.turn%4]);});
scene('carry-center','The carry at the center',9,refs+'tetrahedra-carry-center.html','Eight cube corners split into two parity tetrahedra around six axis tips; on the eighth turn, all places empty into one shared carry at the center.',a=>sixDirections(a));
scene('seven-space-eight-turns','Seven in space, eight in time',11,refs+'seven-in-space-eight-in-time.html','Seven spatial corners fill around zero; on the eighth turn, time supplies the carry and the whole cell pulls back to become one point of the next scale.',a=>sixDirections(a,false,a.flag('camera')));
scene('one-dot-on-carry','One dot on carry',9,refs+'one-dot-on-carry.html','Walk the eight corners and six directions; on the eighth turn, clear the lower figure and leave one full point at zero.',a=>sixDirections(a,true));
scene('four-writes','The shape of four writes',5,carry+'four-writes.html','Store four two-bit pairs—01, 10, 11, 00—and orthonormalize their write histories: four steps stand at equal distance √2, closing a regular tetrahedron.',a=>word(a,true));
scene('one-clock-carry-spheres','One clock, branching tetrahedra',8,carry+'one-clock-carry-spheres.html','At parent phases 1, 2, and 3, a carry births a reflected child tetrahedron at 0.45 scale, revealing its full frame at once.',a=>branching(a,true));
scene('carry-one-corner','One corner per turn',8,carry+'carry-one-corner-per-tick.html','The same reflected children grow one corner per turn; wherever two births meet in space, they share a single point.',a=>branching(a,false));
studies.push({id:'flip-carry-edges',title:'The edge of a carry',group:'Counter studies',period:64,
 startPaused:true,previewTurn:0,turnMs:1250,wordAt:(n,total)=>pairBits(total??n).replaceAll(' ',''),
 source:'Carry One Corner · two-bit addresses on the original tetrahedra',
 details:'Each pair of places names one corner of a tetrahedron. After four turns the low pair returns to 00—a point it shares with corner 01 of the larger parent—and gold traces the carry edge into the next scale.',
 draw:carryEdges});
scene('carry-driven-tips','Flips, carries, and the cube corner',17,carry+'eight-tips-fourth-bit.html','Three independent unit steps project along a face normal from the octahedral core toward a cube corner; trails reflect that tip across all eight faces.',a=>tips(a));
scene('stellation-height','Eight tips and the fourth bit',16,'Thread · eight-tips-fourth-bit.html','Raise eight apices continuously from the face centers of an octahedron to the eight corners of its enclosing cube. Stellation height marks the fourth bit.',a=>tips(a,true));
scene('four-bit-sections','From the double tetrahedron to four bits',9,'Thread · four-bit-sections.html','Begin with the eight corners of one cube already set, then add the fourth place: parity diagonals join two cubes into a sixteen-corner tesseract.',a=>fourDimensional(a,7,true,true));
scene('double-tetrahedron-whole-turn','One whole turn becomes the fourth bit',16,'Thread · double-tetrahedron-whole-turn.html','Add one address per turn across sixteen states. One-bit flips draw thirty-two tesseract edges while two-bit diagonals hold the parity tetrahedra inside each cube.',a=>fourDimensional(a));
scene('word-writes-itself','The word that writes itself',5,'Thread · The word that writes itself.html','Read the two-bit pair stored at the current corner, emit it, and step to the corner it names: four writes walk every corner and return to 00.',a=>word(a,false));
scene('tiny-kernel','The tiny kernel',Kernel.duration+1,'Thread · kernel-study/model.js','Fifteen addressed places pass seven forks and fourteen returns through one shared gate. Laying those places out as a planar tree is a drawing choice.',a=>tiny(a,false));
scene('tiny-kernel-dots','The tiny kernel · Places alone',Kernel.duration+1,'Thread · kernel-study/dots_export.py','The same fifteen places and shared gate drawn without branches—occupied points alone.',a=>tiny(a,true));
scene('dimensional-lift','The tiny kernel · Dimensional lift',24,'Thread · kernel-study/lift/model.js','Point, line, triangle, tetrahedral lift, face subdivision, and returning circle drawn on one continuous clock.',lifts);
scene('sphere-kernel','Sphere kernel',257,'Thread · Sphere Kernel.js','Place a point at the base-four spherical address of every full binary place. Each carry clears trailing ones, lights the next empty place, and redraws the chordal web across 256 turns.',sphereBits);
scene('every-flip-branches','Every flip branches',513,'Thread · Every flip branches.html','Each visited node flips to choose between two children, allocating a new point on the sphere by tetrahedral rotation across 512 turns.',treeFlip);
scene('returning-branch','Returning branch',Math.ceil(arborModel.Arbor.duration),'Thread · binary-arbor/arbor.js','Eight-place addresses dock 256 triangular leaves onto 130 shared sites; two child returns trigger one parent turn. Projecting the welded shell onto a sphere is a geometric choice.',a=>arbor(a,false),'Form studies');
scene('a-turn-apart','A turn apart',36,'Thread · nested-turn/scale.js','When one branching shell closes, it hands off to a parent cell thirty-two times larger—two neighboring scales turning one whole period apart.',a=>arbor(a,true),'Form studies');
/* One triangulated skin throughout. The pinched ring initially has zero radius. */
function buildRicochet(){
 const mix=lerp,smooth=(v,a,b)=>{const u=clip((v-a)/(b-a));return u*u*(3-2*u)};
 const N=8,steps=147;
 let seed=42006;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const length=p=>Math.hypot(...p),norm=p=>mul(p,1/length(p)),dot=(p,q)=>p.reduce((s,v,i)=>s+v*q[i],0);
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const axes=[[-1,1],[1,1],[1,-1],[-1,-1]];
 const rows=[[-2,0],[-1,1],[0,0],[1,1],[1,0]];
 const dom=[[-1.8,0],[-.82,1],[0,1.2],[.84,1],[1.8,0]];
 const points=[],tris=[],ids=new Map(),seams=new Map(),neighbors=[],couplings=[];
 function vertex(weights,controls){
   const blend=params=>[0,1,2].map(axis=>controls.reduce((sum,[j,k],i)=>{
     const [y,r]=params[j];return sum+weights[i]*[axes[k][0]*r,y,axes[k][1]*r][axis]/N;
   },0));
   const p=blend(dom),key=p.map(v=>Math.round(v*1e6)).join(',');
   if(!ids.has(key)){let d=norm(p);ids.set(key,points.length);points.push({d,start:blend(rows),first:999,rough:random()});}
   return ids.get(key);
 }
 function addTriangle(u,v,w){let a=[u,v,w];
   const [p,q,r]=a.map(i=>points[i].d); const u0=sub(q,p),v0=sub(r,p); const cross=[u0[1]*v0[2]-u0[2]*v0[1],u0[2]*v0[0]-u0[0]*v0[2],u0[0]*v0[1]-u0[1]*v0[0]];
   if(dot(cross,p)<0)a=[u,w,v];tris.push(a);
 }
 function patch(control){
   const grid=[];
   for(let i=0;i<=N;i++){grid[i]=[];for(let j=0;j<=N-i;j++)grid[i][j]=vertex([N-i-j,i,j],control);}
   for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){
     addTriangle(grid[i][j],grid[i+1][j],grid[i][j+1]);
     if(i+j<N-1)addTriangle(grid[i+1][j],grid[i+1][j+1],grid[i][j+1]);
   }
   for(let k=0;k<N;k++){
     for(const [a,b] of [[grid[0][k],grid[0][k+1]],[grid[k][0],grid[k+1][0]],[grid[k][N-k],grid[k+1][N-k-1]]])seams.set([Math.min(a,b),Math.max(a,b)].join(),[a,b]);
   }
 }
 for(let k=0;k<4;k++){const m=(k+1)%4;
   patch([[0,0],[1,k],[1,m]]);
   for(let j=1;j<=2;j++){patch([[j,k],[j,m],[j+1,m]]);patch([[j,k],[j+1,m],[j+1,k]]);}
   patch([[3,k],[3,m],[4,0]]);
 }
 const mid=tris.map(f=>norm(f.reduce((s,i)=>add(s,points[i].d),[0,0,0])));
 const map=new Map();
 tris.forEach((tr,i)=>{neighbors[i]=[];couplings[i]=[];for(let k=0;k<3;k++){
   const u=tr[k],v=tr[(k+1)%3],key=[Math.min(u,v),Math.max(u,v)].join(',');
   if(map.has(key)){const j=map.get(key);neighbors[i].push(j);neighbors[j].push(i);couplings[i].push([u,v]);couplings[j].push([u,v]);map.delete(key);}else map.set(key,i);
 }});
 if(map.size||neighbors.some(n=>n.length!==3))throw Error('The skin must be closed.');
 const closest=d=>mid.reduce((best,v,i)=>dot(v,d)>dot(mid[best],d)?i:best,0);
 const clock=new Uint8Array(tris.length),rest=mid.map(()=>4+Math.floor(random()*6)),pattern=mid.map(()=>random());
 const active=[],heat=[],tracks=[],ever=new Uint8Array(tris.length);
 let prevHeat=new Float32Array(tris.length);
 // The first moving seed begins on a face incident to the north pole.
 let walker={id:closest([0,1,0]),prev:-1,life:0};
 let walkers=[walker],collisions=0,bounces=0,branches=0;
 function advanceTo(last){
 for(let tick=active.length;tick<=Math.min(last,steps);tick++){
   const firing=Uint8Array.from(clock,v=>v===1);
   const outgoing=[];
   for(const w of walkers){
     firing[w.id]=1;ever[w.id]=1;
     const choices=neighbors[w.id],forward=w.prev<0?[.8,0,.45]:sub(mid[w.id],mid[w.prev]);
     const viable=choices.filter(j=>j!==w.prev);
     const score=j=>dot(norm(sub(mid[j],mid[w.id])),norm(forward))+(pattern[j]-.5)*.6-(clock[j]>1?.72:0);
     viable.sort((a,b)=>score(b)-score(a));
     let next=viable[0];
     // A refractory pocket reflects the moving seed across the edge it entered.
     if(w.prev>=0&&viable.every(j=>clock[j]>1)&&w.life>2){next=w.prev;w.life=0;bounces++;}
     if(tick<100&&tick%13===4&&w===walker&&walkers.length<6){outgoing.push({id:viable[1],prev:w.id,life:0});branches++;}
     if(w===walker)tracks.push(w.id);
     outgoing.push({id:next,prev:w.id,life:w.life+1,main:w===walker});
   }
   walkers=outgoing.filter(w=>w.main||w.life<32);walker=walkers.find(w=>w.main);
   const nextClock=new Uint8Array(tris.length),newHeat=new Float32Array(tris.length);
   for(let i=0;i<tris.length;i++){
     let votes=neighbors[i].reduce((s,j)=>s+firing[j],0);
     const excitation=firing[i]===1;if(excitation){ever[i]=1;for(const v of tris[i])points[v].first=Math.min(points[v].first,tick);}
     if(votes>=2&&!clock[i])collisions++;
     if(excitation)nextClock[i]=2;
     else if(clock[i]>=2)nextClock[i]=clock[i]<rest[i]?clock[i]+1:0;
     else if(votes&&random()<.40+.48*pattern[i])nextClock[i]=1;
     newHeat[i]=excitation?1:prevHeat[i]*.68;
   }
   active.push(firing);heat.push(newHeat);prevHeat=newHeat;clock.set(nextClock);
 }
 }
 const lobes=[[.79,.15,.57,1.5],[-.4,.85,.33,.8],[-.73,-.20,.65,1.8],[.18,-.82,-.55,1.2],[.45,.61,-.64,1.35],[-.83,.42,-.35,.6]];
 for(const p of points){p.relief=lobes.reduce((s,l)=>s+l[3]*Math.exp(-8*(1-dot(p.d,l))),0);p.twist=.56*Math.sin(3*p.d[1]+1.8*p.d[0]);}
 function frame(t){
   const age=Math.min(steps-.001,Math.max(0,(t-14.4)*5.1)),k=Math.floor(age),u=age-k;
   advanceTo(k+1);
   const quiet=1-smooth(t,38.2,44),open=smooth(t,14.4,24),ball=smooth(t,31,42);
   const vHeat=new Float32Array(points.length),activity=new Float32Array(tris.length);
   for(let i=0;i<tris.length;i++){const h=heat[k][i]*(1-u)+heat[k+1][i]*u;activity[i]=h*quiet;for(const j of tris[i])vHeat[j]+=h/6;}
   const pos=points.map((p,i)=>{
      const arrive=smooth(age,p.first,p.first+13);
      const r=1.38+1.45*p.relief+.20*p.rough+.58*vHeat[i];
      const ang=p.twist*open*(1-ball),c=Math.cos(ang),s=Math.sin(ang);
      const d=[p.d[0]*c+p.d[2]*s,p.d[1],-p.d[0]*s+p.d[2]*c];
      const grown=mix(p.start,mul(d,r),open*(.24+.76*arrive));
      return mix(grown,mul(p.d,3.10),ball);
   });
   const center=i=>mul(tris[i].reduce((s,j)=>add(s,pos[j]),[0,0,0]),1/3);
   function walkerAt(a){const k=Math.floor(a),u=a-k,i=tracks[k],j=tracks[Math.min(steps,k+1)];if(i===j)return center(i);
     const e=couplings[i][neighbors[i].indexOf(j)],cross=mix(pos[e[0]],pos[e[1]],.5);
     return u<.5?mix(center(i),cross,u*2):mix(cross,center(j),u*2-1);
   }
   const head=mix([0,1,0],walkerAt(age),smooth(t,14.4,14.9));
   let trail=[];for(let j=0;j<=12;j++){const a=age-j/6;if(a>=0)trail.push(walkerAt(a));}
   return {pos,activity,head,trail,quiet,age};
 }
 return {tris,seams:[...seams.values()],frame,stats:{cells:tris.length,collisions,bounces,branches,visited:ever.reduce((a,b)=>a+b,0)}};
}

const loader=(()=>{// Bytecode loader and ordinary two-counter execution. No source-language parser here.
function pack(bits) {
  const padded=(bits+'1').padEnd(Math.ceil((bits.length+1)/8)*8,'0'), bytes=[];
  for(let i=0;i<padded.length;i+=8)bytes.push(parseInt(padded.slice(i,i+8),2));
  return Uint8Array.from(bytes);
}
function unpack(bytes) {
  const s=Array.from(bytes,b=>b.toString(2).padStart(8,'0')).join('');
  const end=s.lastIndexOf('1');
  if(end<0||s.length-end>8)throw Error('Invalid image trailer.');
  return s.slice(0,end);
}
function decode(bytes) {
  const bits=unpack(bytes);let i=0;const rows=[];
  function read(k){if(i+k>bits.length)throw Error('Truncated bytecode.');const v=bits.slice(i,i+k);i+=k;return v}
  function target(){
    let n=0,seen=false;
    while(read(1)==='0'){
      const digit=parseInt(read(4),2);
      if(digit>9||(!seen&&digit===0))throw Error('Invalid target digit.');
      n=n*10+digit;seen=true;if(!Number.isSafeInteger(n))throw Error('Address too large.');
    }
    if(!seen)throw Error('Missing target.');return n-1;
  }
  while(i<bits.length){
    const code=read(2);
    if(code==='00'){rows.push({op:'HALT'});continue}
    if(code==='11')throw Error('Unknown opcode.');
    const r=read(1)==='0'?'A':'B',go=target();
    rows.push(code==='01'?{op:'GIVE',r,go}:{op:'TAKE',r,go,zero:target()});
  }
  if(!rows.length)throw Error('Empty program.');
  for(const row of rows)for(const dest of [row.go,row.zero])
    if(dest!==undefined&&dest>=rows.length)throw Error('Jump outside program.');
  return rows;
}
function runDot(program,A,B,limit){
  let pc=0,steps=0;const reg={A,B};
  while(program[pc].op!=='HALT' && steps<limit){
    const {op,r,go,zero}=program[pc];
    if(op==='GIVE'){reg[r]++;pc=go}
    else if(reg[r]===0n)pc=zero;
    else{reg[r]--;pc=go}
    steps++;
  }
  return {...reg,pc,steps,halted:program[pc].op==='HALT'};
}
function translate(image,source){
  const compiler=decode(image);let state=0n;const output=[];
  for(let pos=0;pos<=source.length;pos++){
    const byte=pos===source.length?0:source.charCodeAt(pos);
    if((byte===0&&pos<source.length)||byte>127)throw Error('Source requires ASCII at offset '+pos+'.');
    const r=runDot(compiler,BigInt(byte),state,20000);
    if(!r.halted)throw Error('Compiler exceeded per-character step budget.');
    if(r.A===0n)throw Error('Compiler rejected input at offset '+pos+'.');
    state=r.B;output.push(r.A.toString(2).slice(1));
  }
  const result=pack(output.join(''));decode(result);return result;
}
function equal(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i])}
function rebuild(seed,compilerSource,frontSource,verse){
  const first=translate(seed,compilerSource), second=translate(first,compilerSource);
  if(!equal(seed,first)||!equal(first,second))throw Error('Compiler images differ.');
  const front=translate(second,frontSource), body=translate(front,verse);
  return {first,second,front,body,program:decode(body)};
}
 return {decode,runDot};})();
const longSeed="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";
const compactSeed="ghIiEmQcVCsJEWElloh7IiyisILKmwisI7NYS2E1hPYUWFNiBYg2IViHaU0IthACglRQkUJNDBQw0MVDHQyaIJ5NCUMdENpRwgoaaICiBogqIOiEohaJSKTRE0UFFDo0QhwdNkspbKaynsqMHCnDAiwwYtKSYWGHFhiRYYsWGNFhjxYZEWGTFpwR2IminFhwzjw5IsHEDTlnNpzx4dEWiiJh00AxAYtQKPUDjxBIsQWLRQj1B4RYg1CMQmLEgi1IY8SKLUjj0UQ9SWIWJJSaghpKKEahHwcIA4EAoj6k8IB6EBI9CAseDiNgQHiLoQGhAjQgTHoQgj0IQx6EIo9CEcehCSPQhLHgQmiwcJ8CFEWBCmLAiBFgRBiwIhRYEQ4sCIkWBEWLAiNFgRHiwIkRYESYUYEYIg4EYYsCMUWBGOLAjJFgRliwIzRYEZ4tCE8I0YEaYsCQEWBIGLAkFFgSDiwJCRWNFhIawkPo59CRMuhKCPRnj0JRR6Eo49CUk+hKWXQlNHoSnjoZcCQsJU4EwIy4EwYyYEwox4Ew4xYExIw4ExYwYExok4Ex4kYEyIz4EyYsCcEWBOGLAnFFgTjiwJyRYE5YsCc0WBOeLAnRFgTpiwKARYFAYsCgUWBQOKjUFBdFCbQoPCTQoRCXQoTNoUghQbQpDFoUii0KRxYFBIUkwKSxYFJosCk8WBSiLApTFggAiwQAxYIAosEAcWCASLBALFggGiwQDxYICIsEBMWCCCLBBDFggiiwQRxYIJIsEEsWio0ZosEE0QUYIKYsEIEWCEGLBCFFghDiwQiRYIRYsEI0WCEeLRmkwA==";
function compilePreview(seed){
 let trace=null;
 return a=>{
   if(!trace){
     const program=loader.decode(Uint8Array.from(atob(seed),c=>c.charCodeAt(0))),input='GIVE A 2\nGIVE A 3\nGIVE A 4\nGIVE A 1\n';
     trace=[{symbol:'Start',bits:'',state:0n}];
     for(let i=0;i<=input.length;i++){
       const previous=trace.at(-1),code=input.charCodeAt(i)||0;
       const {A,B,halted}=loader.runDot(program,BigInt(code),previous.state,20000);
       if(!halted||!A)throw Error('The assembler rejected the verse source');
       trace.push({symbol:code===0?'End':code===10?'↵':input[i],state:B,bits:previous.bits+A.toString(2).slice(1)});
     }
   }
   const f=trace[Math.min(trace.length-1,a.turn)],s=f.bits;
   for(let i=0;i<s.length;i++)a.dot([-.85+.10*(i%18),.27-.24*Math.floor(i/18),0],3.8,null,s[i]==='1');
   if(!s.length)a.dot(zero,3,null,false);
   caption(a,'Read '+f.symbol+' · '+s.length+' instruction bits written');
 }
}
scene('compact-assembler','Compact Dot assembler',38,refs+'dot-compact/Compact Dot assembler.html','A 619-byte two-register compiler reads one character per turn and assembles the four-line Chapter 42 GIVE program directly into its live instruction bits.',compilePreview(compactSeed));
scene('dots-compile','The dots compile themselves',38,refs+'dot-self/The dots compile themselves.html','The full self-hosting two-register compiler runs on the shared clock, translating the four-line Chapter 42 source into the instruction dots drawn on screen.',compilePreview(longSeed));
let automaton;
scene('ricochet','Ricochet',45,'Thread · ricochet-study/automaton.js','A moving seed walks a closed triangulated skin, waking neighboring cells, branching on open faces, and reflecting off refractory pockets before the shell rounds to rest.',a=>{
 if(!automaton)automaton=buildRicochet();const m=automaton.frame(a.t),pts=m.pos.map(p=>mul(p,.27));
 for(let i=0;i<automaton.tris.length;i++){
   if(m.activity[i]>.65 || i%8===0)a.face(automaton.tris[i].map(j=>pts[j]));
 }
 for(const [i,j] of automaton.seams)a.line(pts[i],pts[j]);
 a.dot(mul(m.head,.27),4);if(a.flag('trails'))strip(a,m.trail.map(p=>mul(p,.27)));
},'Form studies');
function pyramid(a,mode){
 const u=a.t/40,scope=Math.min(2,Math.floor(u*3));
 if(u<.2){tetra(a,Math.min(3,Math.floor(u*20)));return}
 const rim=[[1,0,0],[0,0,1],[-1,0,0],[0,0,-1]];
 const families=scope===0?[zero]:scope===1?axes:axes.flatMap(v=>axes.map(w=>add(v,mul(w,2))));
 const k=[.78,.42,.22][scope];
 for(const c of families){
   const apices=[[0,1,0],mode==='tip'?[0,1,0]:[0,1-2*clip((u-.29)*9),0]];
   for(const [i,peak] of apices.entries()){
     const p=mul(add(c,peak),k);
     const base=rim.map(v=>mul(add(c,i&&mode==='tip'?lerp(v,add(mul(v,-1),[0,2,0]),clip((u-.29)*9)):v),k));
     strip(a,[...base,base[0]]);base.forEach((v,j)=>{a.line(p,v);a.face([p,v,base[(j+1)%4]])});a.dot(p,2.6);
   }
 }
}
scene('across-square','Across the square',40,'Thread · pyramid-final/render.py','Reflect a square pyramid across its base into an octahedron, then step outward into 6 and 36 offset families as the scale pulls back.',a=>pyramid(a,'base'),'Form studies');
scene('common-vertex','Common vertex',40,'Thread · poly-study/poly.js','Meet two reflected square pyramids tip to tip at one common vertex, then populate 6 and 36 surrounding cells.',a=>pyramid(a,'tip'),'Form studies');
function triCycle(a,solid){
 const tri=[[-.55,-.55,0],[.55,-.55,0],[0,.45,0]],f=clip(a.t/9),p=[...tri,tri[0]];
 function trace(pts,frac){const max=frac*3;for(let i=0;i<3;i++)if(max>i){
    a.dot(pts[i],3.8);a.line(pts[i],lerp(pts[i],pts[(i+1)%3],clip(max-i)));
 }}
 trace(p,clip(f*2));
 if(solid && f>.48){const tip=lerp(tri[1],[0,-.15,.88],clip((f-.48)*3));
    a.dot(tip,3.8);tri.forEach((v,i)=>{a.line(v,tip);a.face([v,tri[(i+1)%3],tip])})}
 if(f>.66){const at=tri[1];for(const j of [0,1]){const base=tri[j],subTri=tri.map(v=>add(base,mul(sub(v,at),.47)));trace(subTri,clip((f-.66)*3));}}
}
scene('three-becomes-one','Three becomes one',10,'Thread · triangle-seam-study/render.py','Draw three sides of an equilateral triangle; from two corners, bud child triangles at 0.47 scale.',a=>triCycle(a,false),'Form studies');
scene('fourth-point','The fourth point',10,'Thread · triangle-solid-study/render.py','When the third side closes the planar triangle, lift a fourth point out of the plane to close a solid tetrahedron.',a=>triCycle(a,true),'Form studies');
scene('opposing-arcs','Opposing arcs',24,'Thread · opposing-arcs-study/render.py','Rotate a tilted thirteen-turn circle twice around its axis: half a turn sends every point along the ribbon to its exact antipode.',a=>{
 if(a.t<7){triCycle(a,true);return}
 const u=clip((a.t-7)/15),tilt=73*Math.PI/180;
 function curve(t){const x=Math.cos(13*t),y=Math.sin(13*t)*Math.cos(tilt);return [x*Math.cos(2*t)-y*Math.sin(2*t),Math.sin(13*t)*Math.sin(tilt),x*Math.sin(2*t)+y*Math.cos(2*t)]}
 if(a.flag('trails')){const steps=Math.ceil(u*468);strip(a,Array.from({length:steps+1},(_,i)=>curve(2*Math.PI*u*i/(steps||1))))}a.dot(curve(2*Math.PI*u),4);
},'Form studies');
function subfaces(tri){
 const [a,b,c]=tri,u=lerp(a,b,.5),v=lerp(b,c,.5),w=lerp(c,a,.5);
 return [[a,u,w],[b,v,u],[c,w,v],[u,v,w]];
}
scene('inverted-faces','Inverted faces',32,'Thread · inward-triangles/render.py','Subdivide each octahedral face twice into 128 triangles, then push every vertex radially outward toward the sphere.',a=>{
 if(a.turn<4){tetra(a,a.turn);return}
 const depth=Math.min(2,Math.floor((a.turn-4)/9)),round=clip((a.t-20)/8);
 const signs=cube.slice(0,Math.min(8,a.turn-3));
 for(const s of signs){let fs=[s.map((v,i)=>[0,1,2].map(j=>j===i?v:0))];for(let i=0;i<depth;i++)fs=fs.flatMap(subfaces);
   for(const f of fs){const vs=f.map(v=>lerp(v,norm(v),round));a.face(vs);strip(a,[...vs,vs[0]])}
 }
},'Form studies');
scene('fourth-corner-fork','The fourth corner',24,'Thread · tetra-fork/model.js','Bud half-scale parity tetrahedra from each corner so touching tips share the same bit; three doublings yield sixty-four tetrahedra.',a=>{
 const level=Math.min(3,Math.floor(a.turn/6));for(const c of Fork.levels[level]){const v=Fork.vertices(c).map(p=>mul(p,.68));connect(a,v);v.forEach((p,i)=>a.dot(p,2.8,null,!!(c.b^Fork.parity[i])))}
},'Form studies');
let mirrorStates=[],orientationCache=[dir.map(norm)];
function mirrorCloud(a,wires){
 const n=a.turn,cap=n===4096?0:n;
 while(mirrorStates.length<=cap)mirrorStates.push(mirror(mirrorStates.at(-1)));
 const now=mirrorStates[cap],stride=Math.max(1,Math.ceil(cap/900));
 if(a.flag('trails'))for(let i=0;i<=cap;i+=stride)a.dot(mul(mirrorStates[i].p,.55),1.8,null,false);
 if(wires){const v=mirrorStates.slice(cap-cap%16,cap+1).map(s=>mul(s.p,.55));connect(a,v,(i,j)=>parity(i^j)===1);}
 a.dot(mul(now.p,.55),4.2);caption(a,now.word.toString(2).padStart(12,'0'));
}
scene('one-rule-one-turn','One rule, one turn',4097,'Thread · One rule, one tick.html','Twelve places per turn: four low bits pick tetrahedral directions while four high pairs pick mirror planes across 4,096 steps.',a=>mirrorCloud(a,true));
scene('clock-sphere','One clock · Sphere of points',4097,'Thread · clock-sphere/orbit.cjs','The same twelve-place mirror count drawn without wires—one bright point writing a sphere of sampled afterimages across 4,096 turns.',a=>mirrorCloud(a,false));
function reflectedWord(n){
 let p=dir[n%4];
 for(let shift=16;shift>=2;shift-=2){const v=dir[(n>>shift)&3];p=sub(p,mul(v,2*inner(p,v)/3));}
 return norm(p);
}
function commonTip(n){
 const i=Math.floor(n/8);
 while(orientationCache.length<=i){
  const j=orientationCache.length,pa=orientationCache[Math.floor((j-1)/4)],axis=pa[(j-1)%4];
  orientationCache.push(pa.map(p=>sub(mul(axis,2*inner(p,axis)),p)));
 }
 return mul(orientationCache[i][n%4],n%8>=4?-1:1);
}
function sphericalHistory(a,common){
 const limit=common?16384:262144,end=common?19:17,t=a.t;
 const bound=t<4?Math.floor(t)+1:Math.min(limit,Math.floor(4*(limit/4)**clip((t-4)/(end-5))));
 if(t>=end){a.dot(zero,6);caption(a,'Carry · 1');return}
 const fn=common?commonTip:reflectedWord,step=Math.max(1,Math.ceil(bound/640));
 if(a.flag('trails'))for(let i=0;i<bound;i+=step)a.dot(fn(i),1.6,null,false);
 const seedCount=Math.min(bound,common?8:4);
 const pts=Array.from({length:seedCount},(_,i)=>fn(i));
 connect(a,pts,(i,j)=>(i>>2)===(j>>2));vertices(a,pts);a.dot(fn(bound-1),3.8);
 caption(a,bound+' writes');
}
scene('mirror-count-sphere','Mirror count · Whole sphere',20,'Thread · mirror_count_render.py','One low pair picks among four seed corners; eight higher pairs reflect across mirror planes through 262,144 writes until the sphere carries back to one point at zero.',a=>sphericalHistory(a,false),'Form studies');
scene('common-tip-inverse','Common tip · Inverse tetrahedra',22,'Thread · common_tip_ball.py','Turn half-way around a parent corner and invert through zero: four child tetrahedra share the four parent tips across 16,384 writes before carrying to the origin.',a=>sphericalHistory(a,true),'Form studies');
function hull(points){
 const unique=new Map(points.map(p=>[p[0].toFixed(8)+','+p[2].toFixed(8),[p[0],0,p[2]]]));
 const sorted=[...unique.values()].sort((a,b)=>a[0]-b[0]||a[2]-b[2]);
 function half(seq){const h=[];for(const p of seq){while(h.length>=2){const a=h.at(-2),b=h.at(-1);
 if((b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0])>1e-11)break;h.pop()}h.push(p)}return h.slice(0,-1)}
 return [...half(sorted),...half([...sorted].reverse())];
}
const orbitLevels=[axes],rims=[];
function projectedHull(a,shared){
 if(shared&&a.turn<4){tetra(a,a.turn);return}
 if(a.turn<8){const p=cube.map(v=>mul(v,.69));connect(a,p,(i,j)=>parity(i^j)<=2);vertices(a,p);connect(a,axes,(i,j)=>(i>>1)!==(j>>1));return}
 const level=Math.min(5,Math.floor((a.turn-8)/2));
 while(orbitLevels.length<=level){
   const prior=orbitLevels.at(-1),uni=new Map();
   for(const p of prior)for(const q of [p,...dir.map(v=>sub(p,mul(v,2*inner(p,v)/3)))])uni.set(q.map(x=>x.toFixed(8)).join(','),q);
   orbitLevels.push([...uni.values()]);
 }
 const pts=orbitLevels[level],rim=rims[level]??=hull(pts);
 if(a.flag('trails'))for(const p of pts)if(p[1]<=0)a.dot(p,1.5,null,false);
 strip(a,[...rim,rim[0]]);vertices(a,rim,-1,2.2);caption(a,rim.length+' sides · equatorial section');
}
scene('outer-cube-inner-octahedron','Outer cube, inner octahedron',21,'Thread · cube_core_slice.py','Two parity tetrahedra in a cube enclose an octahedral core; successive mirror reflections refine its equatorial cut toward a circle.',a=>projectedHull(a,false),'Form studies');
scene('shared-event','Shared event · Tetrahedron to circle',21,'Thread · shared_event_slice.py','Open four tetrahedral corners into the octahedral core and watch its convex equatorial cut grow past thirty-two sides toward the circle.',a=>projectedHull(a,true),'Form studies');
const flipAsk={at:null,turn:-1,ends:null};
function oneFlip(a,ask){
 const ends=[[-.76,0,0],[.76,0,0]];
 if(ask){flipAsk.ends=ends;if(flipAsk.at!==null&&a.turn!==flipAsk.turn)flipAsk.at=null}
 const side=ask&&flipAsk.at!==null?flipAsk.at:a.turn%2;a.line(...ends);
 ends.forEach((p,i)=>a.dot(p,6,null,i===side));a.dot(lerp(ends[side],ends[1-side],a.phase),3);
 caption(a,ask?(side?'right · yes · ●':'left · no · ○'):side?'●':'○');
}
scene('one-crossing-one-flip','One crossing, one flip',8,'Thread · One crossing, one flip.gif','A point crosses between two mirrors: each crossing flips the active end (○ ⇄ ●), so one round trip returns to empty. The line between mirrors is a drawing choice.',a=>oneFlip(a));
scene('first-question-left-or-right','First question · Left or right?',8,'Thread · One crossing, one flip.gif','Left or right? The filled end is the answer, left · no · ○ or right · yes · ●; click the nearer end to answer, and the figure goes back to stepping on the next turn.',a=>oneFlip(a,true));
studies[studies.length-1].onClick=ev=>{
 if(!flipAsk.ends)return false;
 let best=-1,bd=Infinity;
 flipAsk.ends.forEach((p,i)=>{const q=ev.projectPoint(p),d=Math.hypot(q[0]-ev.x,q[1]-ev.y);if(d<bd){bd=d;best=i}});
 if(best<0)return false;
 flipAsk.at=best;flipAsk.turn=ev.turn;return true;
};
