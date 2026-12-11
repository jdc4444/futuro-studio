import { ladderBase, ladderBack, ladderOpening, setLetter, corner, mix, ramp, clamp, at, gold, blue, ink, guide } from './glyph-ladder.js';

// Simplified hand diagrams: four-sided palm, single-stroke fingers and tip dots.
export const OPEN=[1,1,1,1,1], ROCK=[0,0,0,0,0], SCISSORS=[0,1,1,0,0];
export const shapes={rock:ROCK,paper:OPEN,scissors:SCISSORS};
const P=(x,y)=>at(x,y), C=(x)=>structuredClone(x);
// Finger order is thumb, index, middle, ring, little.
export function handGeometry(origin,scale,mirror,open) {
 const unit=scale/3.5,rock=open.every(v=>v===0),w=rock?.28:.26,h=rock?.28:.24;
 const tf=p=>P(origin[0]+mirror*unit*p[0],origin[1]+unit*p[1]);
 const spread=[[.33,.49],[.18,.51],[.045,.49],[-.065,.45]];
 if(open[1]&&open[2]&&!open[0]&&!open[3]&&!open[4]){spread[0]=[.34,.49];spread[1]=[.117,.51];}
 const paths=[];
 const thumb=[w,.10],thumbTip=open[0]?[.40,.18]:[.08,.15];paths.push([tf(thumb),tf(thumbTip)]);
 for(let k=0;k<4;k++){
  const index=1+k,base=[w*(3-k)/3,h];
  const end=open[index]?spread[k]:[Math.max(.015,base[0]-.025),h-(rock?.085:.065)];
  paths.push([tf(base),tf(end)]);
 }
 return paths;
}
export const gameData={
 jan:{roles:['rock','scissors','paper'],rounds:[{left:'rock',right:'scissors',winner:'left'},{left:'paper',right:'scissors',winner:'right'},{left:'rock',right:'rock',winner:'draw'}]},
 sans:[{name:'Mushi-ken',roles:['frog','slug','snake'],left:0,right:1,winner:'left'},{name:'Kitsune-ken',roles:['fox','headman','hunter'],left:2,right:0,winner:'left'},{name:'Tora-ken',roles:['mother','warrior','tiger'],left:1,right:2,winner:'left'}],
 hon:[{left:2,right:3,calls:[5,4],result:'left'},{left:1,right:2,calls:[2,4],result:'tie'},{left:2,right:2,calls:[4,4],result:'tie'}],
 cradle:{holders:['left thumb','left little','right little','right thumb'],pickups:['right index on left palm','left index on right palm']},shoushiling:{ruleRecovered:false}
};
const edges=[[0,1],[1,2],[2,0]];
const triJan=[P(-.60,.25),P(.05,.25),P(-.60,.50)];
const triSans=[P(-.72,-.51),P(.70,-.51),P(-.72,.53)];
const handPlaces={left:[-.72,-.48],right:[.72,-.48]};
const MINI=1.44, BIG=3.5;
const countShape=n=>OPEN.map((_,i)=>i<n?1:0);
const hand=(name,origin,scale,mirror,kind,color)=>({name,origin,scale,mirror,shape:typeof kind==='string'?kind:null,fingers:typeof kind==='string'?shapes[kind]:kind,color});
function initial(){return {layout:'base',hands:[],legend:[],arrows:[],labels:[],markers:[],rings:[],dots:[],strings:[],links:[],cap:['The figure opens','One step at a time.','Terms · from zero']};}
function makeBuilder(top){const states=[],s=initial();function step(changes,line,rule,terms){Object.assign(s,C(changes));s.cap=[line,rule,terms||'Terms · one step at a time'];states.push(C(s));}return {top,states,s,step};}
function janStates(){
 const b=makeBuilder(4),s=b.s,step=b.step,roles=gameData.jan.roles;
 step({layout:'jan',rings:[{id:'focus',p:triJan[0],r:.07,c:gold}]},'The triangle makes room','The key sits above the players.','Terms · three throws');
 const keyPlaces=[[-.99,.27],[.14,.27],[-.85,.56]];
 roles.forEach((r,i)=>{if(i)s.legend[i-1].color=ink;s.legend.push(hand('key'+i,keyPlaces[i],r==='rock'?2.5:MINI,1,r,gold));s.rings=[];step({},`Throw ${i+1} of 3 · ${r}`,'Each small hand stands clear of its corner.','Terms · rock, scissors, paper');});
 s.legend.forEach(h=>h.color=ink);
 edges.forEach(([x,y],i)=>{s.arrows.push({id:'edge'+i,from:triJan[x],to:triJan[y],c:gold});if(i)s.arrows[i-1].c=ink;step({},`Beating edge ${i+1} of 3 · ${roles[x]} beats ${roles[y]}`,'The arrow points from winner to loser.','Terms · one edge at a time');});
 gameData.jan.rounds.forEach((r,n)=>{
  for(let k=0;k<3;k++){
   s.arrows.forEach(e=>e.c=ink);s.rings=[];s.links=[];let y=k%2===0?-.58:-.46;
   s.hands=[hand('left',[handPlaces.left[0],y],BIG,1,'rock',ink),hand('right',[handPlaces.right[0],y],BIG,-1,'rock',blue)];
   s.dots=Array.from({length:k+1},(_,i)=>({id:'beat'+i,p:P(-.12+i*.12,-.75),c:i===k?gold:ink}));
   step({},`Round ${n+1} of 3 · beat ${k+1} of 3`,'Both fists dip and rise together.','Terms · one dot per beat');
  }
  const lc=r.winner==='left'?gold:ink,rc=r.winner==='right'?gold:r.winner==='draw'?ink:blue;
  s.hands=[hand('left',handPlaces.left,BIG,1,r.left,lc),hand('right',handPlaces.right,BIG,-1,r.right,rc)];s.dots.forEach(d=>d.c=ink);
  if(r.winner==='draw'){s.links=[{id:'draw',p:P(-.43,-.34),q:P(.43,-.34),c:ink}];s.rings=[{id:'tie',p:P(0,-.34),r:.04,c:gold}];}
  else {let winner=r.winner==='left'?r.left:r.right, loser=r.winner==='left'?r.right:r.left, ix=roles.indexOf(winner);if(roles[(ix+1)%3]!==loser)throw Error('bad Jan edge');s.arrows[ix].c=gold;s.rings=[];}
  step({},`Round ${n+1} of 3 · ${r.left} against ${r.right}`,r.winner==='draw'?'The same throw draws.':`${r.winner} wins this reveal.`,`Terms · ${r.winner==='draw'?'draw':r.winner+' wins'}`);
  if(n<gameData.jan.rounds.length-1){s.hands=[hand('left',handPlaces.left,BIG,1,'rock',gold),hand('right',handPlaces.right,BIG,-1,'rock',blue)];s.rings=[];s.dots=[];s.arrows.forEach(e=>e.c=ink);s.links=[];step({},`Round ${n+1} of 3 · hands close`,'Both hands close into rocks.','Terms · one reveal settles a round');}
 });
 s.rings.push({id:'hold',p:P(0,-.34),r:.075,c:gold});step({},'Round 3 is a draw','Both players show rock.','Terms · the final result stays');return b;
}
function sansStates(){
 const b=makeBuilder(4),s=b.s,step=b.step;step({layout:'sans',rings:[{id:'focus',p:triSans[0],r:.07,c:gold}]},'The triangle grows','Its corners hold the three roles.','Terms · one comparison each');
 gameData.sans.forEach((g,n)=>{
  g.roles.forEach((name,i)=>{s.labels.push({id:'role'+i,p:[P(-.82,-.66),P(.72,-.66),P(-.72,.70)][i],text:name});s.rings=[{id:'focus',p:triSans[i],r:.07,c:gold}];step({},`${g.name} · role ${i+1} of 3 · ${name}`,'Each word names one corner.','Terms · gestures are not recorded');});
  s.markers=[{id:'playerL',p:P(-.35,.03),c:ink}];s.rings=[{id:'focus',p:P(-.35,.03),r:.07,c:gold}];step({},`${g.name} · left marker enters`,'The ink marker is the left player.','Terms · left player');
  s.markers[0].p=triSans[g.left];s.rings=[{id:'focus',p:triSans[g.left],r:.07,c:gold}];step({},`${g.name} · left chooses ${g.roles[g.left]}`,'The ink marker moves to its corner.','Terms · left player');
  s.markers.push({id:'playerR',p:P(.30,.03),c:blue});s.rings=[{id:'focus',p:P(.30,.03),r:.07,c:gold}];step({},`${g.name} · right marker enters`,'The blue marker is the right player.','Terms · right player');
  s.markers[1].p=triSans[g.right];s.rings=[{id:'focus',p:triSans[g.right],r:.07,c:gold}];step({},`${g.name} · right chooses ${g.roles[g.right]}`,'The blue marker moves to its corner.','Terms · right player');
  const win=g.winner==='left'?g.left:g.right,lose=g.winner==='left'?g.right:g.left;s.arrows=[{id:'decision',from:triSans[win],to:triSans[lose],c:gold}];s.rings=[{id:'win',p:triSans[win],r:.10,c:gold}];step({},`${g.name} · ${g.roles[win]} beats ${g.roles[lose]}`,'The arrow and ring mark the winner.',`Terms · ${g.roles[0]} beats ${g.roles[1]}; ${g.roles[1]} beats ${g.roles[2]}; ${g.roles[2]} beats ${g.roles[0]}`);
  if(n===gameData.sans.length-1){s.rings.push({id:'hold',p:triSans[win],r:.15,c:gold});step({},`${g.name} · ${g.roles[win]} wins`,'The final round stays in view.','Terms · the gold arrow shows the result');return;}
  s.markers=[];s.arrows=[];s.rings=[{id:'focus',p:triSans[g.right],r:.08,c:gold}];step({},`${g.name} · markers return`,'The round is over.','Terms · one round');
  for(let i=0;i<3;i++){s.labels=s.labels.filter(l=>l.id!=='role'+i);s.rings=[{id:'lift',p:triSans[i],r:.07,c:gold}];step({},`${g.name} · role ${i+1} lifts`,'The old words leave one at a time.','Terms · the triangle stays');}
  s.rings=[];
 });
 return b;
}
function ladderMarks(top){
 const m=[];let n=0;
 const a={line:(p,q,c,w)=>m.push({id:'ladder'+n++,type:'line',p,q,c,w}),dot:(p,r,c,f)=>m.push({id:'ladder'+n++,type:'dot',p,r,c,f}),ring:(p,r,c,w)=>m.push({id:'ladder'+n++,type:'ring',p,r,c,w}),label:()=>{},caption:()=>{}};
 ladderBase(a,top,0);return m;
}
const ladderCache={1:ladderMarks(1),2:ladderMarks(2),4:ladderMarks(4)};
function transform(p,layout){
 if(layout==='jan') return P(-.60+(p[0]+.63)*(.65/.87),.25+(p[1]+.52)*(.25/.87));
 if(layout==='sans')return P(-.72+(p[0]+.63)*(1.42/.87),-.51+(p[1]+.52)*(1.04/.87));
 return p;
}
const L=(id,p,q,c=ink,w=1)=>({id,type:'line',p,q,c,w});
const D=(id,p,r=2,c=ink)=>({id,type:'dot',p,r,c,f:true});
const R=(id,p,r,c=gold,w=1.2)=>({id,type:'ring',p,r,c,w});
function addHand(out,h){
 const paths=handGeometry(h.origin,h.scale,h.mirror,h.fingers),rock=h.fingers.every(x=>x===0),unit=h.scale/3.5,w=rock?.28:.26,height=rock?.28:.24;
 const tf=p=>P(h.origin[0]+h.mirror*unit*p[0],h.origin[1]+unit*p[1]);
 const palm=[[0,0],[w,0],[w,height],[0,height],[0,0]].map(tf);
 for(let i=1;i<palm.length;i++)out.push(L(`${h.name}-palm${i}`,palm[i-1],palm[i],h.color,1));
 paths.forEach((ps,k)=>{out.push(L(`${h.name}-finger${k}`,ps[0],ps[1],h.color,1));if(h.fingers[k])out.push(D(`${h.name}-tip${k}`,ps[1],2.8,h.color));});
 if(rock)for(let i=1;i<5;i++)out.push(D(`${h.name}-knuckle${i}`,paths[i][0],2.8,h.color));
}
function addArrow(out,a){
 const p=mix(a.from,a.to,.12),q=mix(a.from,a.to,.88),dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
 out.push(L(a.id,p,q,a.c,1.2));
 out.push(L(a.id+'a',q,P(q[0]-.07*ux+.035*uy,q[1]-.07*uy-.035*ux),a.c,1.2));
 out.push(L(a.id+'b',q,P(q[0]-.07*ux-.035*uy,q[1]-.07*uy+.035*ux),a.c,1.2));
}
function scene(state,top){
 const marks=ladderCache[top].map(m=>({...m,p:transform(m.p,state.layout),...(m.q?{q:transform(m.q,state.layout)}:{}),c:state.layout==='base'?m.c:(m.c===gold?ink:m.c)}));
 state.hands.forEach(h=>addHand(marks,h));state.legend.forEach(h=>addHand(marks,h));state.arrows.forEach(a=>addArrow(marks,a));
 state.markers.forEach(m=>marks.push(D(m.id,m.p,4,m.c)));
 state.rings.forEach(r=>marks.push(R(r.id,r.p,r.r,r.c)));
 state.dots.forEach(d=>marks.push(D(d.id,d.p,3,d.c)));
 state.links.forEach(l=>marks.push(L(l.id,l.p,l.q,l.c,1))); 
 return {marks,labels:state.labels};
}
// Depth is added after the flat scene is assembled, so the front view stays the same.
const withZ=(p,z)=>[p[0],p[1],(p[2]||0)+z];
function shiftMark(m,z){m.p=withZ(m.p,z);if(m.q)m.q=withZ(m.q,z);}
function handDepth(m,h,base,foldToward,knuckleDepth){
 shiftMark(m,base);
 const finger=m.id.match(/-finger(\d)$/),knuckle=m.id.match(/-knuckle(\d)$/),rock=h.fingers.every(v=>v===0);
 if(finger&&!h.fingers[Number(finger[1])]){
  if(rock&&Number(finger[1])>0)m.p[2]+=knuckleDepth;
  m.q[2]+=foldToward;
 }
 if(rock&&knuckle)m.p[2]+=knuckleDepth;
 if(rock&&m.id.endsWith('-palm2'))m.q[2]+=knuckleDepth;
 if(rock&&m.id.endsWith('-palm3')){m.p[2]+=knuckleDepth;m.q[2]+=knuckleDepth;}
 if(rock&&m.id.endsWith('-palm4'))m.p[2]+=knuckleDepth;
}
function sceneDepth(state,top,which){
 const sc=scene(state,top),extra=[];
 sc.labels=sc.labels.map(l=>({...l,p:[...l.p]}));
 if(which===0&&state.layout==='jan'){
  for(const m of sc.marks){
   if(m.id.startsWith('ladder')||m.id.startsWith('edge'))shiftMark(m,-.35);
   else if(m.id.startsWith('beat'))shiftMark(m,.2);
   else {const h=[...state.hands,...state.legend].find(v=>m.id.startsWith(v.name+'-'));
    if(h)handDepth(m,h,h.name.startsWith('key')?-.35:0,.07,.06);
    else if(m.type==='ring'&&m.p[1]>=.2)shiftMark(m,-.35);}
  }
 }
 if(which===1&&state.layout==='sans'){
  const game=state.cap[0].startsWith('Tora-ken')?2:state.cap[0].startsWith('Kitsune-ken')?1:0,z=[-.3,0,.3][game];
  sc.marks.forEach(m=>shiftMark(m,z));sc.labels.forEach(l=>{l.p=withZ(l.p,z);});
  // Earlier triangles remain as faint, coincident front-view guides.
  for(let layer=0;layer<game;layer++)for(let edge=0;edge<3;edge++){
   const base=sc.marks.find(m=>m.id==='ladder'+edge);
   extra.push(L(`depth-guide-${layer}-${edge}`,withZ([base.p[0],base.p[1],0],[-.3,0][layer]),withZ([base.q[0],base.q[1],0],[-.3,0][layer]),guide,.9));
  }
  if(game===2&&!state.cap[0].includes('role 1 of 3')&&!state.cap[0].includes('role 2 of 3'))triSans.forEach((p,k)=>extra.push(L(`depth-join-${k}`,withZ(p,-.3),withZ(p,.3),guide,.9)));
 }
 sc.marks.push(...extra);return sc;
}
function drawMark(a,m,amount=1){
 if(amount<=0)return;
 if(m.type==='line')a.line(m.p,mix(m.p,m.q,amount),m.c,m.w);
 else if(m.type==='dot')a.dot(m.p,m.r*amount,m.c,m.f);
 else if(m.type==='ring')a.ring(m.p,m.r*amount,m.c,m.w);
}
function tween(a,from,to,u){
 const A=new Map(from.marks.map(m=>[m.id,m])),B=new Map(to.marks.map(m=>[m.id,m]));
 for(const id of new Set([...A.keys(),...B.keys()])){
  let x=A.get(id),y=B.get(id);
  if(!x){drawMark(a,y,u);continue;}if(!y){drawMark(a,x,1-u);continue;}
  const m={...y,p:mix(x.p,y.p,u)};if(x.q&&y.q)m.q=mix(x.q,y.q,u);if(x.r!=null&&y.r!=null)m.r=x.r+(y.r-x.r)*u;if(x.w!=null&&y.w!=null)m.w=x.w+(y.w-x.w)*u;
  if(x.c===y.c){drawMark(a,m);continue;}
  if(u<.5)drawMark(a,{...m,c:x.c},1-2*u);else drawMark(a,{...m,c:y.c},2*u-1);
 }
 const Atext=new Map(from.labels.map(l=>[l.id,l])),Btext=new Map(to.labels.map(l=>[l.id,l]));
 const removing=[...Atext.keys()].filter(id=>!Btext.has(id));
 for(const id of new Set([...Atext.keys(),...Btext.keys()])){const x=Atext.get(id),y=Btext.get(id);if(x&&y&&x.text===y.text)setLetter(a,y.p,y.text,1);else if(x&&!y)setLetter(a,x.p,x.text,1-clamp(u*removing.length-removing.indexOf(id)));else if(y&&!x)setLetter(a,y.p,y.text,u);else {setLetter(a,x.p,x.text,1-clamp(u*2));setLetter(a,y.p,y.text,clamp(u*2-1));}}
}

// ===================== Hon-ken, cat's cradle and shoushiling: tracked hands in depth =====================
// A hand is drawn the way hand tracking draws it: the wrist, the thumb's chain, four finger chains of three bones,
// and the palm closed across the knuckles. Joints are small dots, bones hairlines, no skin.
// Bone lengths (cm) are those of one motion-captured right hand (the female dancer, frame 75); a tip is added one bone on.
export const HAND_CM={
 knuckle:[[3.4,9.2],[1.1,9.7],[-1.1,9.4],[-3.1,8.5]],            // index, middle, ring, little
 splay:[8,0,-8,-17],                                                // degrees toward the thumb side, straight
 bones:[[4.5,2.7,2.2],[4.9,3.0,2.4],[4.4,3.0,2.3],[3.2,2.1,1.9]],
 cmc:[2.3,1.6,0.3], heel:[-3.0,2.2,0], thumb:[4.2,3.0,2.4],
 thumbOpen:[[50,.15],[42,.1],[36,.05]], thumbFold:[[.2,.55,.8],[-.55,.35,.75],[-.95,0,.3]],
 curl:[80,95,60]
};
const DEG=Math.PI/180, add3=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]], mul3=(v,s)=>[v[0]*s,v[1]*s,v[2]*s];
const unit3=v=>{const l=Math.hypot(...v)||1;return mul3(v,1/l);};
const lerp=(a,b,u)=>a+(b-a)*u;
// h: {wrist, side (+1: thumb toward +x), yaw (turns the palm about the upright), s (stage units per cm), grow, fold[5] thumb first}
// U points to the thumb side, N out of the palm; a curled finger bends toward N.
export function handJoints(h){
 const c=Math.cos(h.yaw||0),sn=Math.sin(h.yaw||0),U=[h.side*c,0,sn],N=[-h.side*sn,0,c],sc=h.s*(h.grow??1);
 const W=v=>add3(h.wrist,add3(add3(mul3(U,v[0]*sc),[0,v[1]*sc,0]),mul3(N,v[2]*sc)));
 const J={wrist:h.wrist,thumb:[],fingers:[]};
 let p=HAND_CM.cmc;J.cmc=W(p);J.heel=W(HAND_CM.heel);
 HAND_CM.thumb.forEach((len,k)=>{const [a0,z]=HAND_CM.thumbOpen[k],a=a0*(h.thumbAngle??1),open=[Math.sin(a*DEG),Math.cos(a*DEG),z],d=unit3(open.map((v,i)=>lerp(v,HAND_CM.thumbFold[k][i],h.fold[0])));p=add3(p,mul3(d,len));J.thumb.push(W(p));});
 for(let f=0;f<4;f++){const k=HAND_CM.knuckle[f],al=(HAND_CM.splay[f]+(h.splayAdd?.[f]??0))*DEG*(1-h.fold[f+1]),d0=[Math.sin(al),Math.cos(al)];
  let q=[k[0],k[1],0],th=0;const pts=[W(q)];
  HAND_CM.bones[f].forEach((len,b)=>{th+=HAND_CM.curl[b]*DEG*h.fold[f+1];q=add3(q,mul3([d0[0]*Math.cos(th),d0[1]*Math.cos(th),Math.sin(th)],len));pts.push(W(q));});
  J.fingers.push(pts);}
 J.tips=[J.thumb[2],...J.fingers.map(f=>f[3])];
 // where a string sits: on the thumb past its middle joint, on a finger just above the knuckle
 const at=h.holdAt||{},sh=h.holdShift||{},shN=h.holdShiftN||{},side=(k,p)=>add3(add3(p,mul3(U,(sh[k]??0))),mul3(N,(shN[k]??0)));
 // a string sits on a finger at a fraction of its first bone; holdShift moves it to the near or far side of that finger
 J.hold={thumb:side('thumb',mix(J.thumb[0],J.thumb[1],at.thumb??.5)),index:side('index',mix(J.fingers[0][0],J.fingers[0][1],at.index??.4)),little:side('little',mix(J.fingers[3][0],J.fingers[3][1],at.little??.4))};
 J.bone={thumb:[J.thumb[0],J.thumb[1]],index:[J.fingers[0][0],J.fingers[0][1]],little:[J.fingers[3][0],J.fingers[3][1]]};
 return J;
}
function handMarks(out,id,h){
 const J=handJoints(h),c=h.c,g=h.grow??1,dc=i=>(h.cols&&h.cols[i])||c;
 if(g<=1e-4)return J;
 const lw=h.w??1,ds=h.ds??1,Lm=(k,p,q,col)=>out.push({id:`${id}-${k}`,type:'line',p,q,c:col,w:lw});
 const Dm=(k,p,r,col)=>out.push({id:`${id}-${k}`,type:'dot',p,r:r*g*ds,c:col,f:true});
 Lm('w-cmc',J.wrist,J.cmc,c);Lm('cmc-k0',J.cmc,J.fingers[0][0],c);Lm('w-heel',J.wrist,J.heel,c);Lm('heel-k3',J.heel,J.fingers[3][0],c);
 for(let f=0;f<3;f++)Lm('kk'+f,J.fingers[f][0],J.fingers[f+1][0],c);
 Dm('wrist',J.wrist,3,c);Dm('cmc',J.cmc,2,c);
 let prev=J.cmc;J.thumb.forEach((p,k)=>{Lm('t'+k,prev,p,dc(0));Dm('tj'+k,p,k===2?2.8:2,dc(0));prev=p;});
 J.fingers.forEach((pts,f)=>{Dm('k'+f,pts[0],2.2,c);for(let b=1;b<4;b++){Lm(`f${f}b${b}`,pts[b-1],pts[b],dc(f+1));Dm(`f${f}j${b}`,pts[b],b===3?2.8:2,dc(f+1));}});
 return J;
}
// A loop of string round a finger: ten strokes about the bone, so the string is seen to go round it.
function wrapMarks(out,id,J,which,c,amount){
 if(amount<=1e-3)return;const [b0,b1]=J.bone[which],at3=J.hold[which],ax=unit3([b1[0]-b0[0],b1[1]-b0[1],b1[2]-b0[2]]);
 let e1=[ax[1],-ax[0],0];e1=Math.hypot(...e1)<.3?[1,0,0]:unit3(e1);
 const e2=[ax[1]*e1[2]-ax[2]*e1[1],ax[2]*e1[0]-ax[0]*e1[2],ax[0]*e1[1]-ax[1]*e1[0]],r=.035*amount;
 const pts=Array.from({length:11},(_,k)=>add3(at3,add3(mul3(e1,r*Math.cos(k*Math.PI/5)),mul3(e2,r*Math.sin(k*Math.PI/5)))));
 for(let k=0;k<10;k++)out.push({id:`${id}-${k}`,type:'line',p:pts[k],q:pts[k+1],c,w:1.2});
}
function blendHands(A,B,u){
 const out={};for(const id of new Set([...Object.keys(A),...Object.keys(B)])){const x=A[id],y=B[id];
  if(x&&y)out[id]={...y,wrist:mix(x.wrist,y.wrist,u),yaw:lerp(x.yaw||0,y.yaw||0,u),s:lerp(x.s,y.s,u),grow:lerp(x.grow??1,y.grow??1,u),fold:x.fold.map((v,i)=>lerp(v,y.fold[i],u)),c:u<.5?x.c:y.c,cols:u<.5?x.cols:y.cols};
  else if(x)out[id]={...x,grow:(x.grow??1)*(1-u)};else out[id]={...y,grow:(y.grow??1)*u};}
 return out;
}
function tweenItems(a,A,B,u){
 const MA=new Map(A.map(m=>[m.id,m])),MB=new Map(B.map(m=>[m.id,m]));
 for(const id of new Set([...MA.keys(),...MB.keys()])){const x=MA.get(id),y=MB.get(id);
  if(!x){drawMark(a,y,u);continue;}if(!y){drawMark(a,x,1-u);continue;}
  const m={...y,p:mix(x.p,y.p,u),c:u<.5?x.c:y.c};if(x.q&&y.q)m.q=mix(x.q,y.q,u);if(x.r!=null&&y.r!=null)m.r=lerp(x.r,y.r,u);if(x.w!=null&&y.w!=null)m.w=lerp(x.w,y.w,u);
  drawMark(a,m);}
}
// Letters change one at a time: each changing letter takes its own slice of the turn.
function tweenLabels(a,A,B,u){
 const MA=new Map(A.map(l=>[l.id,l])),MB=new Map(B.map(l=>[l.id,l])),ids=[...new Set([...MA.keys(),...MB.keys()])];
 const changing=ids.filter(id=>!(MA.get(id)&&MB.get(id)&&MA.get(id).text===MB.get(id).text)),n=changing.length;
 for(const id of ids){const x=MA.get(id),y=MB.get(id);
  if(x&&y&&x.text===y.text){setLetter(a,mix(x.p,y.p,u),y.text,1);continue;}
  const v=clamp(u*n-changing.indexOf(id));
  if(x&&y){setLetter(a,x.p,x.text,1-clamp(v*2));setLetter(a,y.p,y.text,clamp(v*2-1));}
  else if(x)setLetter(a,x.p,x.text,1-v);else setLetter(a,y.p,y.text,v);}
}
// strings: {id, a, b, via, c}: a, b, via are [handId, 'thumb'|'index'|'little'] (where it is held) or a point.
function stringMarks(out,s,J){
 const P=r=>typeof r[0]==='string'?J[r[0]].hold[r[1]]:r,g=s.grow??1;if(g<=1e-4)return;
 const p=P(s.a),q=P(s.b);
 if(s.via){const v=P(s.via);out.push({id:s.id+'-a',type:'line',p,q:mix(p,v,g),c:s.c,w:s.w??1.3},{id:s.id+'-b',type:'line',p:q,q:mix(q,v,g),c:s.c,w:s.w??1.3});}
 else{const m=mix(p,q,.5);out.push({id:s.id,type:'line',p:mix(m,p,g),q:mix(m,q,g),c:s.c,w:s.w??1.3});}
}
const holdsOf=s=>[s.a,s.b,s.via].filter(r=>r&&typeof r[0]==='string').map(r=>r.join('.'));
// The scene between two logical states: hands blend, strings follow the hands, items and letters tween.
function liveScene(A,B,u,opt={}){
 const H=blendHands(A.hands,B.hands,u);if(opt.adjust)opt.adjust(H,u);
 const marks=[],J={};for(const [id,h] of Object.entries(H))J[id]=handMarks(marks,id,h);
 const SA=new Map(A.strings.map(s=>[s.id,s])),SB=new Map(B.strings.map(s=>[s.id,s]));
 for(const id of new Set([...SA.keys(),...SB.keys()])){const x=SA.get(id),y=SB.get(id);
  let s;if(x&&y){s={...y,c:u<.5?x.c:y.c,via:u<(opt.hookAt??.5)?x.via:y.via};}else if(y)s={...y,grow:u};else s={...x,grow:1-u};
  if(!(opt.skipString&&opt.skipString(id)))stringMarks(marks,s,J);}
 // each finger that holds string has its small loop
 const held=st=>new Map(st.strings.flatMap(s=>holdsOf(s).map(k=>[k,s.c])));const hA=held(A),hB=held(B);
 for(const k of new Set([...hA.keys(),...hB.keys()])){const [hid,w]=k.split('.');if(!J[hid])continue;
  const amt=hA.has(k)&&hB.has(k)?1:hA.has(k)?1-u:u,col=u<.5&&hA.has(k)?hA.get(k):(hB.get(k)??hA.get(k));wrapMarks(marks,`wrap-${k}`,J[hid],w,col,amt);}
 return {marks,J,H};
}
function ladderItems(top){
 const it=[{id:'lad-pt',type:'dot',p:[-.63,-.52,0],r:5.2,c:gold,f:true},{id:'lad-ring',type:'ring',p:[-.63,-.52,0],r:.063,c:gold,w:1.35}];
 if(top>=2)it.push({id:'lad-line',type:'line',p:[-.63,-.52,0],q:[-.63,.35,0],c:ink,w:1.35},{id:'lad-end',type:'dot',p:[-.63,.35,0],r:3.45,c:null,f:true});
 return it;
}
function makeFigure(top,build){
 const init={hands:{},items:ladderItems(top),labels:[],strings:[],cap:['','','']},S=structuredClone(init),states=[];
 const step=(line,rule,terms,anim=null)=>{S.cap=[line,rule,terms];states.push({...structuredClone(S),anim});};
 build(S,step);return {top,init,states};
}
// One turn: from state A (end of the last turn) to B (end of this one). opt.custom draws what moves inside the turn.
function drawStep(a,A,B,u,opt={}){
 const sc=liveScene(A,B,u,opt);sc.marks.forEach(m=>drawMark(a,m));
 const keep=m=>!(opt.skipItem&&opt.skipItem(m.id)),keepL=l=>!(opt.skipLabel&&opt.skipLabel(l.id));
 tweenItems(a,A.items.filter(keep),B.items.filter(keep),u);tweenLabels(a,A.labels.filter(keepL),B.labels.filter(keepL),u);
 if(opt.custom)opt.custom(a,A,B,u,sc.J);
}
function playFigure(fig,a,optFor){
 const t=a.turn,p=a.phase,n=fig.states.length;
 if(t<fig.top){ladderBase(a,t,p);const c=ladderOpening[t];a.caption(`${c[0]}\n${c[1]}\nTerms · from zero`);return;}
 const k=t-fig.top;
 if(k===n){if(p<.5)drawStep(a,fig.states[n-1],fig.init,ramp(p,0,.5));else ladderBack(a,ramp(p,.5,1),fig.top);
  a.caption('Back to the point\nEverything returns the way it came, and the ladder folds back.\nTerms · back to zero');return;}
 const A=k===0?fig.init:fig.states[k-1],B=fig.states[k];drawStep(a,A,B,p,optFor(B));a.caption(B.cap.join('\n'));
}
// For checks: every mark and letter at the end of turn k of the game (no stage needed).
export function figureEnd(fig,k){const S=fig.states[k],sc=liveScene(S,S,1);return {marks:[...sc.marks,...S.items],labels:S.labels,J:sc.J,state:S};}

// ---------------- Hon-ken ----------------
// Fingers are raised in the order people count on them: index, middle, ring, little, then the thumb.
const COUNT_ORDER=[1,2,3,4,0];
export const showFold=n=>{const f=[1,1,1,1,1];COUNT_ORDER.slice(0,n).forEach(d=>{f[d]=0;});return f;};
export const raisedDigits=n=>COUNT_ORDER.slice(0,n);
// The equation is written on the table between the hands: left count, plus, right count, equals, total.
const HON={s:.041,wrist:{L:[-.52,-.45,0],R:[.52,-.45,0]},yaw:.4,bubble:{L:[-.86,.5,0],R:[.86,.5,0]},route:-.69,
 eq:{L:[-.26,-.635,0],plus:[-.13,-.635,0],R:[0,-.635,0],eq:[.13,-.635,0],total:[.26,-.635,0]},tally:{L:[-.52,-.75,0],R:[.52,-.75,0]}};
const honHand=(id,fold,c,cols)=>({wrist:HON.wrist[id],side:id==='L'?1:-1,yaw:id==='L'?-HON.yaw:HON.yaw,s:HON.s,fold,c,cols});
// A speech mark: a round of twelve strokes, and a lead that runs down the outside of the hand to its wrist.
function bubble(S,id,c,lead){const b=HON.bubble[id],sx=id==='L'?-1:1,w=HON.wrist[id];
 S.items=S.items.filter(m=>!m.id.startsWith('bub-'+id));
 const poly=Array.from({length:13},(_,k)=>[b[0]+.075*Math.cos(k*Math.PI/6),b[1]+.075*Math.sin(k*Math.PI/6),0]);
 for(let k=0;k<12;k++)S.items.push({id:`bub-${id}-${k}`,type:'line',p:poly[k],q:poly[k+1],c,w:1});
 const knee=[b[0],w[1]+.02,0];
 S.items.push({id:`bub-${id}-lead1`,type:'line',p:[b[0],b[1]-.075,0],q:knee,c:lead??c,w:.9},{id:`bub-${id}-lead2`,type:'line',p:knee,q:[w[0]+sx*.03,w[1],0],c:lead??c,w:.9});}
function honBuild(S,step){
 const R=gameData.hon,setL=(id,p,text)=>{S.labels=S.labels.filter(l=>l.id!==id);S.labels.push({id,p,text:String(text)});},drop=pre=>{S.labels=S.labels.filter(l=>!l.id.startsWith(pre));};
 const col={L:ink,R:blue},ring=(id,p,r,c=gold)=>({id,type:'ring',p,r,c,w:1.2});
 // the stroke becomes the edge of the table the two players sit at
 S.items=S.items.filter(m=>m.id!=='lad-ring');
 S.items.forEach(m=>{if(m.id==='lad-line'){m.p=[-.95,-.54,0];m.q=[.95,-.54,0];m.c=gold;}if(m.id==='lad-pt'){m.p=[-.95,-.54,0];m.r=3;m.c=ink;}if(m.id==='lad-end'){m.p=[.95,-.54,0];m.c=ink;m.r=3;}});
 S.hands={L:honHand('L',[1,1,1,1,1],ink),R:honHand('R',[1,1,1,1,1],blue)};
 // each player's tally row: a faint rule under that player, in view from the start
 ['L','R'].forEach(id=>{const t=HON.tally[id];S.items.push({id:'tally-rule-'+id,type:'line',p:[t[0]-.14,t[1]-.042,0],q:[t[0]+.14,t[1]-.042,0],c:guide,w:.8});});
 step('Two players sit at a table, one closed hand each','The stroke becomes the table edge; the left player is grey, the right blue.','Terms · hon-ken, also called Nagasaki-ken');
 const score={L:0,R:0,tie:0};
 R.forEach((r,n)=>{
  const total=r.left+r.right,N=`Round ${n+1} of 3`;
  // 1. both guess the total
  S.items.forEach(m=>{if(m.id==='lad-line')m.c=ink;if(m.home)m.c=m.home;});
  S.items=S.items.filter(m=>!m.id.startsWith('res-')&&m.id!=='sum-ring');drop('eq-');drop('both-');
  S.hands={L:honHand('L',[1,1,1,1,1],ink),R:honHand('R',[1,1,1,1,1],blue)};
  bubble(S,'L',gold,ink);bubble(S,'R',gold,blue);setL('call-L',HON.bubble.L,r.calls[0]);setL('call-R',HON.bubble.R,r.calls[1]);
  step(`${N} · each player guesses the total of both hands: ${r.calls[0]} and ${r.calls[1]}`,'Each says a number from 0 to 10 before any finger is seen.','Terms · the guess is the number in each speech mark; its lead runs to that player’s wrist');
  // 2. both show fingers at once
  bubble(S,'L',ink);bubble(S,'R',blue);
  const gL=[0,1,2,3,4].map(d=>raisedDigits(r.left).includes(d)?gold:null),gR=[0,1,2,3,4].map(d=>raisedDigits(r.right).includes(d)?gold:null);
  S.hands={L:honHand('L',showFold(r.left),ink,gL),R:honHand('R',showFold(r.right),blue,gR)};
  step(`${N} · both show fingers at the same moment: ${r.left} and ${r.right}`,'A raised finger counts one; a curled finger counts nothing.','Terms · each hand shows 0 to 5');
  // 3. count the raised fingers into the equation
  S.hands={L:honHand('L',showFold(r.left),ink),R:honHand('R',showFold(r.right),blue)};
  setL('eq-L',HON.eq.L,r.left);setL('eq-plus',HON.eq.plus,'+');setL('eq-R',HON.eq.R,r.right);setL('eq-eq',HON.eq.eq,'=');setL('eq-total',HON.eq.total,total);
  S.items.push(ring('sum-ring',HON.eq.total,.06));
  step(`${N} · count the raised fingers: ${r.left} + ${r.right} = ${total}`,'The gold ring visits each raised fingertip; each count is written as it is made.',`Count · ${total}`,{count:{L:r.left,R:r.right}});
  // 4. who guessed it: a right guess is joined to the total and ringed; a wrong one greys and is struck once
  S.items.forEach(m=>{if(m.id==='sum-ring')m.c=ink;});
  ['L','R'].forEach((id,k)=>{const b=HON.bubble[id];
   // a right guess: a gold path from the total along the table and up its player's lead, and a gold ring round the guess
   if(r.calls[k]===total){const T=HON.eq.total,y=HON.route,z=T[2],knee=[b[0],HON.wrist[id][1]+.02,0];bubble(S,id,gold);
    S.items.push({id:'res-line-'+id+'1',type:'line',p:[T[0],T[1]-.035,z],q:[T[0],y,z],c:gold,w:1.2},{id:'res-line-'+id+'2',type:'line',p:[T[0],y,z],q:[b[0],y,z],c:gold,w:1.2},{id:'res-line-'+id+'3',type:'line',p:[b[0],y,z],q:knee,c:gold,w:1.2},ring('res-ring-'+id,b,.105));}
   else{bubble(S,id,guide);S.items.push({id:'res-x-'+id,type:'line',p:[b[0]-.075,b[1]-.075,0],q:[b[0]+.075,b[1]+.075,0],c:guide,w:1.2});}});
  // one tally mark per round under each player: a win is a gold stroke, a tie an equals sign, a loss nothing
  const o=r.result,tx=(id)=>[HON.tally[id][0]+(n-1)*.09,HON.tally[id][1],HON.tally[id][2]];
  ['L','R'].forEach(id=>{const p=tx(id),won=o===(id==='L'?'left':'right');
   if(o==='tie')for(const [k,dy] of [[0,.013],[1,-.013]])S.items.push({id:`tally-${id}-${n}-${k}`,type:'line',p:[p[0]-.028,p[1]+dy,p[2]],q:[p[0]+.028,p[1]+dy,p[2]],c:col[id],w:1.3});
   else if(won)S.items.push({id:`tally-${id}-${n}`,type:'line',p:[p[0],p[1]-.03,p[2]],q:[p[0],p[1]+.03,p[2]],c:gold,w:1.5});});
  // two right guesses: an equals sign between the two ringed guesses, so it reads as a draw
  if(r.calls.every(x=>x===total))setL('both-eq',[0,HON.bubble.L[1],0],'=');
  if(o==='tie')score.tie++;else score[o==='left'?'L':'R']++;
  const right=r.calls.filter(x=>x===total).length,words=right===1?`only ${r.result} guessed ${total}, so ${r.result} wins the round`:right===2?`both guessed ${total}, and two right guesses make a tie`:`neither guessed ${total}, so no one wins: a tie`;
  const last=n===R.length-1,match=`match: left ${score.L} win${score.L===1?'':'s'}, right ${score.R}, ties ${score.tie}`;
  step(last?`Round 3 · both guessed ${total}: a tie · ${match}`:`${N} · ${words}`,'One right guess wins; two right or two wrong is a tie.',last?`Tally · under each player: a gold stroke is a win, an equals sign a tie`:'Terms · a right guess is ringed and joined to the total in gold; a wrong one greys and is struck');
 });
}
function honOpt(B){
 if(!B.anim?.count)return {};
 const {L:nl,R:nr}=B.anim.count,stops=[...raisedDigits(nl).map(d=>['L',d]),...raisedDigits(nr).map(d=>['R',d])],n=stops.length,E=HON.eq;
 return {skipItem:id=>id==='sum-ring',skipLabel:id=>id.startsWith('eq-'),custom:(a,A,B2,u,J)=>{
  const tip=([h,d])=>J[h].tips[d],slot=1/(n+1),k=Math.min(n,Math.floor(u/slot)),w=u>=1?1:clamp((u-k*slot)/slot);
  // the ring hops tip to tip, and at the end settles round the total
  let p,r=.04;
  if(k===0)p=tip(stops[0]),r=.04*ramp(w,0,.5);
  else if(k<n)p=mix(tip(stops[k-1]),tip(stops[k]),ramp(w,0,.45));
  else{p=mix(tip(stops[n-1]),E.total,ramp(w,.3,.8));r=lerp(.04,.06,ramp(w,.3,.8));}
  if(r>1e-3)a.ring(p,r,gold,1.2);
  // each landing writes its count: the left number grows 1, 2 …; at the first right finger the plus is set
  const f=k<n?clamp((w-.45)/.3):1;
  const shown=(c)=>{if(c<=nl)return {L:c,R:0};return {L:nl,R:c-nl};};
  const before=shown(k),after=shown(Math.min(n,k+1));
  for(const side of ['L','R']){const x=before[side],y=k<n?after[side]:shown(n)[side];
   if(x===y){if(x>0)setLetter(a,E[side],String(x),1);}
   else{if(x>0)setLetter(a,E[side],String(x),1-clamp(f*2));setLetter(a,E[side],String(y),clamp(f*2-1));}}
  if(k>nl)setLetter(a,E.plus,'+',1);else if(k===nl&&k<n)setLetter(a,E.plus,'+',clamp(f*2));
  if(k>=n){setLetter(a,E.eq,'=',clamp(w*3));setLetter(a,E.total,String(n),clamp(w*3-1));}
 }};
}
// ---------------- Cat's cradle ----------------
// The string is the subject and the hands are its posts: hands in faint guide ink, the string in ink at 1.5.
// Palms face each other across the gap, fingers up, thumbs nearest the viewer and little fingers farthest,
// so the near string, the palm strings, the far string and the two picked-up loops lie at their own depths.
// The pair is turned as a whole by CR.turn against the opening sightline, so both hands are seen alike.
const CR={s:.05,wrist:{L:[-.68,-.62,0],R:[.68,-.62,0]},yaw:1.0,turn:-.3,view:[.3,.42],sw:1.5};
const turnY=(p,f)=>[p[0]*Math.cos(f)-p[2]*Math.sin(f),p[1],p[0]*Math.sin(f)+p[2]*Math.cos(f)];
const crHand=(id)=>({wrist:turnY(CR.wrist[id],CR.turn),side:id==='L'?-1:1,yaw:CR.yaw+(id==='L'?-1:1)*CR.turn,s:CR.s,fold:[0,0,0,0,0],thumbAngle:.45,w:.8,ds:.75,
 // the right index holds its string on the near side of the finger and the left on the far side,
 // so where the picked-up loops cross nearest the viewer they pass at different depths
 holdAt:{thumb:.15,little:.7,index:.35},holdShift:{index:id==='R'?.05:-.05},c:guide});
// Where two strands cross as seen from the opening sightline: the screen crossing, lifted back to the two strands.
function crossingPoint(p1,q1,p2,q2){
 const [yw,pt]=CR.view,cy=Math.cos(yw),sy=Math.sin(yw),cp=Math.cos(pt),sp=Math.sin(pt);
 const pr=p=>[cy*p[0]-sy*p[2],cp*p[1]-sp*(sy*p[0]+cy*p[2])];
 const a=pr(p1),b=pr(q1),c=pr(p2),d=pr(q2),r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],den=r[0]*s[1]-r[1]*s[0];
 const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den;
 const A=mix(p1,q1,t),B=mix(p2,q2,u);return {t,u,p:mix(A,B,.5),gap:Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])};
}
export const cradleCrossings=(S)=>{const J={L:handJoints(S.hands.L),R:handJoints(S.hands.R)};
 return [['thumb','thumb'],['little','little']].map(([a,b])=>crossingPoint(J.L.hold[a],J.R.hold.index,J.R.hold[b],J.L.hold.index));};
function cradleBuild(S,step){
 S.items=S.items.filter(m=>m.id!=='lad-ring');
 // the stroke lies between the hands, a length of string ready to be put on
 S.items.forEach(m=>{if(m.id==='lad-line'){m.p=[-.35,-.45,.2];m.q=[.35,-.45,.2];m.c=gold;m.w=CR.sw;}if(m.id==='lad-pt'){m.p=[-.35,-.45,.2];m.r=2.4;m.c=ink;}if(m.id==='lad-end'){m.p=[.35,-.45,.2];m.r=2.4;m.c=ink;}});
 S.hands={L:crHand('L'),R:crHand('R')};
 step('Two hands face each other, fingers up; the stroke between them is a string','Thumbs are nearest you; little fingers are farthest away.','Terms · Opening A, the commonest start of a string figure');
 S.items=S.items.filter(m=>!m.id.startsWith('lad-'));
 const str=(id,a,b)=>({id,a,b,c:gold,w:CR.sw});
 S.strings=[str('near',['L','thumb'],['R','thumb']),str('Lpalm',['L','thumb'],['L','little']),str('far',['L','little'],['R','little']),str('Rpalm',['R','thumb'],['R','little'])];
 step('Step 1 of 3 · the string rises into a loop round both thumbs and little fingers','On each hand the string crosses the palm from thumb to little finger.','Terms · near string, far string, and a palm string on each hand',{loop:true});
 const idx=(id,c)=>{S.hands[id].cols=c?[null,c,null,null,null]:null;};
 S.strings.forEach(s=>{s.c=ink;});const Lp=S.strings.find(s=>s.id==='Lpalm');Lp.via=['R','index'];Lp.c=gold;idx('R',ink);
 step('Step 2 of 3 · the right index picks up the string across the left palm','It goes under that string from below and carries it back.','Terms · the string being carried is gold',{reach:{mover:'R',from:'L'}});
 Lp.c=ink;idx('R',null);const Rp=S.strings.find(s=>s.id==='Rpalm');Rp.via=['L','index'];Rp.c=gold;idx('L',ink);
 step('Step 3 of 3 · the left index picks up the string across the right palm','It passes between the two strings on the right index and carries it back.','Terms · the string being carried is gold',{reach:{mover:'L',from:'R'}});
 Rp.c=ink;idx('L',null);
 cradleCrossings(S).forEach((x,k)=>S.items.push({id:'cross-'+k,type:'ring',p:x.p,r:.045,c:gold,w:.8}));
 step('Opening A is complete: each index holds the other palm’s string','The two picked-up loops cross twice between the hands, one passing nearer than the other.','Terms · near and far strings stay on the thumbs and little fingers');
}
function cradleOpt(B){
 if(B.anim?.loop)return {skipString:()=>true,custom:(a,A,B2,u,J)=>{
  // the stroke rises: its left end splits to the left thumb and little finger, its right end to the right ones
  const L0=A.items.find(m=>m.id==='lad-line'),k=ramp(u,0,1),c=u<.5?L0.c:gold;
  const LT=mix(L0.p,J.L.hold.thumb,k),LL=mix(L0.p,J.L.hold.little,k),RT=mix(L0.q,J.R.hold.thumb,k),RL=mix(L0.q,J.R.hold.little,k);
  for(const [p,q] of [[LT,RT],[LL,RL],[LT,LL],[RT,RL]])if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>1e-6)a.line(p,q,c,CR.sw);
  for(const id of ['lad-pt','lad-end']){const d=A.items.find(m=>m.id===id);drawMark(a,{...d,p:id==='lad-pt'?LT:RT},1-u);}
 },skipItem:id=>id.startsWith('lad-')};
 if(B.anim?.reach){const {mover,from}=B.anim.reach;return {hookAt:.45,adjust:(H,u)=>{
  // the moving hand reaches over so its index goes under the other palm's string, then comes home
  const go=ramp(u,0,.45)*(1-ramp(u,.5,1));if(go<=0)return;const other=handJoints(H[from]),me=handJoints(H[mover]);
  const target=mix(other.hold.thumb,other.hold.little,.5),d=[target[0]-me.hold.index[0],target[1]-me.hold.index[1],target[2]-me.hold.index[2]];
  H[mover]={...H[mover],wrist:add3(H[mover].wrist,mul3(d,go))};}};}
 return {};
}
// ---------------- Shoushiling ----------------
const SH={s:.034,wrist:{L:[-.5,-.4,-.15],R:[.5,-.4,.15]},yaw:.45};
const shHand=(id,c,g=1)=>({wrist:SH.wrist[id],side:id==='L'?1:-1,yaw:id==='L'?-SH.yaw:SH.yaw,s:SH.s,fold:[0,0,0,0,0],c,grow:g});
function shouBuild(S,step){
 S.items.forEach(m=>{if(m.id==='lad-pt'){m.p=[0,.12,0];m.c=ink;m.r=3.4;}if(m.id==='lad-ring'){m.p=[0,.12,0];m.c=ink;m.r=.045;m.w=1;}});
 S.hands={L:shHand('L',gold)};
 step('Shoushiling: a hand game played at banquets; here one player’s hand opens','A Ming account names it as an older game; it does not say how it was played.','Terms · the rule is not recovered');
 S.hands.L.c=ink;S.hands.R=shHand('R',gold);
 step('A second player’s hand opens, facing the first','Two hands are all the record gives: no gestures, no calls, no way to win.','Terms · the rule is not recovered');
 // where the game would be, a question mark: the point and its ring give way to it
 S.hands.R.c=blue;S.items=S.items.filter(m=>m.id!=='lad-ring'&&m.id!=='lad-pt');S.labels.push({id:'missing',p:[0,.12,0],text:'?'});
 step('How the hands played is not recovered: the question mark is the missing game','A witness describing one round of play would complete this figure.','Terms · nothing here is invented');
}
const honFig=makeFigure(2,honBuild),cradleFig=makeFigure(2,cradleBuild),shouFig=makeFigure(1,shouBuild);
export const handFigures={'glyph-to-hon-ken':honFig,'glyph-to-cats-cradle':cradleFig,'glyph-to-shoushiling':shouFig};
const handDetails2='Each hand is drawn as hand tracking draws it: joints as dots, bones as hairlines, the palm closed across the knuckles; the bone lengths come from one motion-captured hand, with a tip added one bone on.';
export const handStudies=[
 {id:'glyph-to-hon-ken',title:'From zero to hon-ken',fig:honFig,opt:honOpt,view:[.35,.2],details:`An alt of “From zero to a neural network” at the stroke, which becomes the edge of the table. Two players each guess the total number of fingers both will show, then both show a hand; a sole right guess wins, and two right or two wrong is a tie. The three rounds (one win, a tie with both wrong, a tie with both right) are our choice. Curled fingers bend toward the viewer. ${handDetails2}`},
 {id:'glyph-to-cats-cradle',title:'From zero to cat’s cradle',fig:cradleFig,opt:cradleOpt,view:CR.view,details:`An alt of “From zero to a neural network” at the stroke, which becomes the string. Only Opening A is drawn, as a 1906 record of string figures gives it: a loop on both thumbs and little fingers, then each index picks up the string across the other palm, the left index passing between the strings on the right index. Which string lies over which where they cross is not shown. ${handDetails2}`},
 {id:'glyph-to-shoushiling',title:'From zero to shoushiling',fig:shouFig,opt:()=>({}),view:[.35,.2],details:`An alt of “From zero to a neural network” at the point. A Ming account names shoushiling as an older banquet hand game and leaves its method open, so only two open hands are drawn; a witness describing play would complete it. ${handDetails2}`}
].map(({id,title,fig,opt,view,details})=>({id,title,group:'Games from zero',period:fig.top+fig.states.length+1,turnMs:2600,turnDuration:2600,animateStep:true,planar:false,view,details,draw(a){playFigure(fig,a,opt);}}));

const builders=[janStates(),sansStates()];
const ids=['glyph-to-jan-ken','glyph-to-sansukumi'];
// Every entry is the complete logical state at the END of one game turn.
export const turnStates=Object.fromEntries(builders.map((b,i)=>[ids[i],b.states]));
export function expectedScene(id,index){const i=ids.indexOf(id);if(i<0)throw Error('unknown study');return sceneDepth(builders[i].states[index],builders[i].top,i);}
const titles=['jan-ken','sansukumi'];
const handDetails='The hands are simplified palm outlines with single strokes for the fingers and dots at the tips.';
const details=[`An alt of “From zero to a neural network” at the triangle. The brief gives the throws and order; three rounds are our choice. ${handDetails}`,'An alt of “From zero to a neural network” at the triangle. The brief gives the three role cycles and says their gestures are not recorded.'];
export const studies=[...builders.map((b,i)=>({id:ids[i],title:`From zero to ${titles[i]}`,group:'Games from zero',period:b.top+b.states.length+1,turnMs:2600,turnDuration:2600,animateStep:true,planar:false,view:[.35,.22],details:details[i],draw(a){
 const t=a.turn,p=a.phase;
 if(t<b.top){ladderBase(a,t,p);const c=ladderOpening[t];a.caption(`${c[0]}\n${c[1]}\nTerms · from zero`);return;}
 const index=t-b.top;
 if(index===b.states.length){if(p<.5)tween(a,sceneDepth(b.states.at(-1),b.top,i),sceneDepth(initial(),b.top,i),p*2);else ladderBack(a,(p-.5)*2,b.top);a.caption('Back to the point\nThe ladder folds back the way it came.\nTerms · back to zero');return;}
 const from=index===0?sceneDepth(initial(),b.top,i):sceneDepth(b.states[index-1],b.top,i),to=sceneDepth(b.states[index],b.top,i);
 if(i===0&&b.states[index].cap[0].includes(' · beat ')){const dy=-.12*Math.sin(Math.PI*p),dz=.1*Math.sin(Math.PI*p);for(const sc of [from,to])for(const m of sc.marks)if(m.id.startsWith('left-')||m.id.startsWith('right-')){m.p=[m.p[0],m.p[1]+dy,(m.p[2]||0)+dz];if(m.q)m.q=[m.q[0],m.q[1]+dy,(m.q[2]||0)+dz];}}
 tween(a,from,to,p);a.caption(b.states[index].cap.join('\n'));
}})),...handStudies];
