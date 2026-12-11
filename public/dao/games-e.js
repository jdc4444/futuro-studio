import { ladderBase, ladderBack, ladderOpening, mix, clamp, at, setLetter, gold, blue, ink, guide } from './glyph-ladder.js';
import { dancers, walkers } from './games-e-data.js';

export const gameData = {
  ring: { players: 6, rounds: [1,2,3], last: 5 },
  hide: { count: [1,2,3,4,5], steps: ['hide','blocked','seek','find','seek'] },
  hop: { squares: 8, marker: 3, out: [1,2,4,5,6,7,8,9], back: [8,7,6,5,4,2,1,0] },
  pole: { directions: [1,-1,1,-1], passes: [0,1,2,3,4,5,6,7] },
  dancers: { frames: 90, seconds: 12 },
};
const P=(x,y,z=0)=>at(x,y,z);
const q=(t,s,d=1)=>clamp((t-s)/d);
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const E=(t,s,d=1)=>smooth(q(t,s,d));
const frac=t=>t-Math.floor(t);
const wave=t=>Math.sin(Math.PI*clamp(t));
function segment(a,p,e,u,c=ink,w=1){if(u>0)a.line(p,mix(p,e,u),c,w);}
function halo(a,p,r){if(r>.0001)a.ring(p,r,gold,1.2);}
// Fixed marks use a growing radius so the preceding and following turns meet.
function dotGrow(a,p,r,c,u){if(u>0)a.dot(p,Math.max(.01,r*u),c,true);}

// All joints grow from the hip. The spine appears first, then arms, then legs.
// Pos is the standing foot line. Height is the full standing height.
export function walkerPoints(which,pos,opt={}) {
 const {height=.5,walk=0,crouch=0,faceCover=0,hop=0,facing=1,sideView=false,anchorFoot=false,spatialYaw=0,growth=1,raisedHand=false}=opt;
 const rig=walkers[which], f=((walk%12)+12)%12, i=Math.floor(f), j=(i+1)%12, u=f-i;
 const src=rig.frames[i].map((p,k)=>mix(p,rig.frames[j][k],u));
 const root=src[0], low=Math.min(...src.map(p=>p[1])), high=Math.max(...src.map(p=>p[1]));
 const floor=anchorFoot?src[3][1]:low,scale=height*.88/(src[20][1]-floor);
 const pts=src.map((p,k)=>{
  let x=sideView?(p[2]-root[2])*.9+(p[0]-root[0])*.10:(p[0]-root[0])*.86+(p[2]-root[2])*.20, y=p[1]-floor;
  const z=sideView?-(p[0]-root[0])*.9+(p[2]-root[2])*.10:(p[2]-root[2])*.86-(p[0]-root[0])*.20;
  const foot=[3,4,7,8].includes(k);
  if(hop&&k>=5&&k<=8){y+=hop*(foot?.25:.13);x-=hop*.30;}
  if(faceCover&&k>=20){x+=faceCover*.12;y-=faceCover*.09;}
  if(faceCover&&[13,14,15,17,18,19].includes(k)){
   const side=k<=15?-1:1,target=src[21];
   const xx=target[0]-root[0]+.12+side*(k===15||k===19?.025:.14),yy=target[1]-floor-.09-(k===15||k===19?.02:.10);
   x+=(xx-x)*faceCover;y+=(yy-y)*faceCover;
  }
  const localX=x*scale*facing,localZ=z*scale*facing*growth,cs=Math.cos(spatialYaw),sn=Math.sin(spatialYaw);
  return P(pos[0]+localX*cs-localZ*sn,pos[1]+y*scale,(pos[2]||0)+localX*sn+localZ*cs);
 });
 if(anchorFoot){const dx=pos[0]-pts[3][0],dy=pos[1]-pts[3][1],dz=(pos[2]||0)-pts[3][2];for(const p of pts){p[0]+=dx;p[1]+=dy;p[2]+=dz;}}
 if(raisedHand){const shoulder=pts[16],neck=pts[20];pts[17]=mix(pts[17],P(shoulder[0],neck[1]-.04,pts[17][2]),.8);pts[18]=mix(pts[18],P(shoulder[0],neck[1]+.02,pts[18][2]),.9);pts[19]=P(shoulder[0],neck[1]+.08,pts[19][2]);}
 if(crouch){
  const ground=pos[1],hipTarget=ground+.30*height,drop=pts[0][1]-hipTarget;
  for(let k=0;k<pts.length;k++){
   const original=pts[k],target=[...original];
   if(k===0||k>=9){target[1]-=drop;target[0]+=.025*height;}
   if(k===2||k===6){target[0]+=height*.14;target[1]=hipTarget;}
   if(k===15||k===19){target[0]=pos[0]+(k===15?-.18:.18)*height;target[1]=ground;}
   if(k===14||k===18){target[0]=pos[0]+(k===14?-.13:.13)*height;target[1]=ground+.17*height;}
   pts[k]=mix(original,target,crouch);
  }
 }
 return pts;
}
function walker(a,which,pos,opt={}) {
 const {growth=1,tint=ink,goldWeight=0,height=.5,clipBelow=-Infinity}=opt;if(growth<=0)return;
 const rig=walkers[which],pts=walkerPoints(which,pos,opt),group=k=>k>=1&&k<=8?2:k>=12&&k<=19?1:0;
 const drawLine=(p,e,c,w)=>{if(p[1]<clipBelow&&e[1]<clipBelow)return;let x=p,y=e;
  if(x[1]<clipBelow)x=mix(x,y,(clipBelow-x[1])/(y[1]-x[1]));
  if(y[1]<clipBelow)y=mix(y,x,(clipBelow-y[1])/(x[1]-y[1]));a.line(x,y,c,w);};
 const drawDot=(p,r,c)=>{if(p[1]>=clipBelow)a.dot(p,r,c,true);};
 for(const [parent,child] of rig.bones){
  if(child>=21)continue;
  const g=E(growth*3,group(child));if(g<=0)continue;
  const end=mix(pts[parent],pts[child],g);drawLine(pts[parent],end,tint,.9);drawDot(end,1.6,tint);
  if(goldWeight>0)drawLine(pts[parent],mix(pts[parent],end,goldWeight),gold,.9);
 }
 drawDot(pts[0],1.6,tint);
 const headRadius=height*.06*E(growth*3,0), neck=pts[20],head=P(neck[0],neck[1]+headRadius,neck[2]);
 if(headRadius>.0001&&head[1]-headRadius>=clipBelow){a.ring(head,headRadius,tint,.9);if(goldWeight>0)a.ring(head,headRadius*goldWeight,gold,.9);}
 return pts;
}
function tfStage(a,tf){
 if(!tf)return a; const v=Object.create(a);
 v.line=(p,e,c,w)=>a.line(tf(p),tf(e),c,w);
 v.dot=(p,r,c,f)=>a.dot(tf(p),r,c,f);
 v.ring=(p,r,c,w)=>a.ring(tf(p),r,c,w); return v;
}
function pointBase(a,p,t,target=p) {
 const u=E(t,0); const r=.063*(1-u); if(r>.0001)a.ring(p,r,gold,1.35);
 if(t<1||target) a.dot(mix(p,target,u),5.2-3.2*u,gold,true);
}
function makeStudy({id,title,top,caps,scene,details,tf,point,basis,turnDuration,view}){
 const n=caps.length,period=top+n+1;
 const st={id,title:'From zero to '+title,group:'Games from zero',period,turnMs:2600,
  turnDuration:turnDuration||2600,animateStep:true,planar:false,view: view?view:id==='glyph-to-ring-game'?[.30,Math.asin(.5/1.3)]:id==='glyph-to-hopscotch'?[.30,.42]:id==='glyph-to-maypole'?[.35,.30]:[.35,.22],details,
  draw(a){
   const turn=a.turn, ph=a.phase;
   if(turn<top){ladderBase(a,turn,ph,tf);const c=ladderOpening[turn]||['A square','The court repeats this square.'];
    a.caption(`${c[0]}\n${turn===4&&id==='glyph-to-hopscotch'?'The court will repeat the ladder square.':c[1]}\nTerms · ladder`);return;}
   const back=turn===top+n;
   if(back&&ph>=.85&&top>0)ladderBack(tfStage(a,tf),(ph-.85)/.15,top);
   else {
    const t=back?n*(1-smooth(ph/.85)):turn-top+ph;
    if(basis)basis(a,t);else if(top>0&&!point)ladderBase(a,top,0,tf);
    scene(a,t);
   }
   if(back)a.caption('Fold back to the beginning\nThe added bodies and strokes draw back.\nTerms · return');
   else {const c=caps[turn-top];a.caption(`${c[0]}\n${c[1]}\n${c[2]||'Terms · one step at a time'}`);}
  }
 };
 return st;
}

// Ring game. A real circle on the ground, six players holding hands, one in the middle.
// Draws a skeleton from given points, exactly as walker() draws one.
function drawSkel(a,which,pts,opt={}){
 const {growth=1,tint=ink,goldWeight=0,height=.5,boneColor=null,headColor=null,dotR=null,ghostWidth=.9}=opt;if(growth<=0)return;
 const rig=walkers[which],group=k=>k>=1&&k<=8?2:k>=12&&k<=19?1:0,col=(p,c)=>boneColor?boneColor(p,c):tint;
 for(const [parent,child] of rig.bones){
  if(child>=21)continue;
  const g=E(growth*3,group(child));if(g<=0)continue;
  const end=mix(pts[parent],pts[child],g),c=col(parent,child),w=c===guide?ghostWidth:.9,r=dotR?dotR(child):1.6;a.line(pts[parent],end,c,w);if(r>.05)a.dot(end,r,c,true);
  if(goldWeight>0)a.line(pts[parent],mix(pts[parent],end,goldWeight),gold,.9);
 }
 a.dot(pts[0],1.6,col(0,0),true);
 const r=height*.06*E(growth*3,0),neck=pts[20],head=P(neck[0],neck[1]+r,neck[2]);
 if(r>.0001){a.ring(head,r,headColor||tint,headColor===guide?ghostWidth:.9);if(goldWeight>0)a.ring(head,r*goldWeight,gold,.9);}
}
const angleMix=(x,y,u)=>{let d=((y-x)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;return x+d*u;};
// A body's own frame on the ground: F forward, S its left side.
const frameOf=yaw=>({F:[Math.cos(yaw),0,Math.sin(yaw)],S:[Math.sin(yaw),0,-Math.cos(yaw)]});
const add=(p,...terms)=>{const o=[...p];for(const [v,k] of terms){o[0]+=v[0]*k;o[1]+=v[1]*k;o[2]+=v[2]*k;}return o;};
const UP=[0,1,0];
// Sitting on the ground as a plain L: the back upright, both legs straight out along the ground, the arms resting
// down along the thighs. The joints within each stroke lie on it, so the seated body reads as a few straight lines.
const sitLocal=[[0,.02,0],[0,.02,.03],[.20,.025,.03],[.40,.03,.03],[.44,.03,.03],[0,.02,-.03],[.20,.025,-.03],[.40,.03,-.03],[.44,.03,-.03],
 [0,.12,0],[0,.22,0],[0,.32,0],[0,.32,0],[0,.32,.03],[.05,.18,.04],[.10,.04,.05],[0,.32,0],[0,.32,-.03],[.05,.18,-.04],[.10,.04,-.05],[0,.40,0]];
// Joints whose dots go when seated, so only hips, feet, hands and neck keep a dot.
const SIT_MINOR=new Set([1,2,4,5,6,8,9,10,11,12,13,14,16,17,18]);
function sitPoints(pos,yaw,h){const {F,S}=frameOf(yaw);const pts=sitLocal.map(([f,u,s])=>add(pos,[F,f*h],[UP,u*h],[S,s*h]));while(pts.length<24)pts.push([...pts[20]]);return pts;}
// One arm reaches toward a point: the hand goes as far as the arm allows, the elbow bends down.
function reach(pts,sh,el,hd,target,w){
 if(w<=0)return;
 const L1=Math.hypot(...[0,1,2].map(k=>pts[el][k]-pts[sh][k])),L2=Math.hypot(...[0,1,2].map(k=>pts[hd][k]-pts[el][k]));
 const s=pts[sh],v=[target[0]-s[0],target[1]-s[1],target[2]-s[2]],d=Math.hypot(...v),n=v.map(x=>x/d),len=Math.min(d,(L1+L2)*1.5),k=Math.max(1,len/((L1+L2)*.98));
 const hand=add(s,[n,len]),half=len/2,bend=Math.sqrt(Math.max(0,L1*L1*k*k-half*half)),elbow=add(add(s,[n,half]),[UP,-bend]);
 pts[el]=mix(pts[el],elbow,w);pts[hd]=mix(pts[hd],hand,w);
}
const RG={c:P(0,-.40,0),r:.66,h:.58,yaw:.30,sitFlip:[0,1,0,0,0,0]};
RG.front=Math.atan2(Math.cos(RG.yaw),Math.sin(RG.yaw));
// Six places a sixth apart, turned so that no two players (nor the middle one) share a column on the screen.
const ringTheta=i=>RG.front+79*Math.PI/180+i*Math.PI/3;
const ringPlace=(theta)=>P(RG.c[0]+RG.r*Math.cos(theta),RG.c[1],RG.c[2]+RG.r*Math.sin(theta));
const ringCaps=[['An empty ring','The ring is the game’s own shape.','Terms · ladder'],
 ['One player stands in the middle','The blue player is the one in the middle.'],
 ...Array.from({length:6},(_,i)=>[`Player ${i+1} of 6 joins the ring${i?' and takes a hand':''}`,i===5?'The last hand closes the ring round the middle player.':'The players hold hands round the middle player.']),
 ...[1,2,3].map(i=>[`Round ${i} of 3 · holding hands, the ring walks round the middle`,'Follow the gold player: a third of the way round each turn.','Terms · round = the ring goes round once']),
 ['They let go and drop: five sit down on the ring, one after another','The gold player is still standing.','Terms · drop = sit on the ground'],
 ['The gold player sits down last: it is the slowest','The last one down is the slowest.','Terms · slowest = the last one down'],
 ['Everyone gets up; the slowest must go into the middle','The gold player was the last one down.'],
 ['The slowest goes in (gold arrow); the middle player comes out (blue arrow)','Each arrow runs from a player’s feet to where it will stand.'],
 ['The slowest is now in the middle, and the game can begin again','The blue player has joined the ring in its place.','Terms · result']];
const RT={set:2,round:8,stoop:11,last:12,rise:13,swap:14};
function ringState(t){
 const rot=clamp((t-RT.round)/3)*2*Math.PI,last=gameData.ring.last;
 const step=t>=RT.round&&t<RT.stoop?48*(t-RT.round):0;
 const sw=E(t,RT.swap),slot=ringPlace(ringTheta(last)+rot),mid=mix(RG.c,slot,.5);
 const dir=[slot[0]-RG.c[0],0,slot[2]-RG.c[2]],dl=Math.hypot(dir[0],dir[2]),perp=[-dir[2]/dl,0,dir[0]/dl];
 const lane=(p,q,side)=>[p,add(p,[perp,side*.05]),add(q,[perp,side*.05]),q];
 const goldPath=lane(slot,RG.c,1),bluePath=lane(RG.c,slot,-1);
 const along=(path,u)=>walkPath(path,u).p;
 // First the two arrows are laid from each player's feet to where it will stand; then the two walk along them.
 const arrowU=E(sw,0,.25),walkU=E(sw,.25,.6),walkStep=t>=RT.swap&&t<RT.swap+1?12*3*walkU:0;
 const links=Array.from({length:6},(_,i)=>{
  const start=i<5?RT.set+i+1:RT.set+5;
  return {from:i,to:(i+1)%6,grow:E(t,start),gold:E(t,start)*(1-E(t,start+1)),let:E(t,RT.stoop,.3)};
 });
 const bodies=[];
 // The middle player: blue, faces the viewer, then walks out to the slowest one's place.
 {
  const travel=Math.atan2(dir[2],dir[0]),outYaw=ringTheta(last)+rot+Math.PI;
  let yaw=RG.front;
  if(sw>0){yaw=angleMix(RG.front,travel,clamp(sw/.15));if(sw>.85)yaw=angleMix(travel,outYaw,clamp((sw-.85)/.15));}
  const pos=along(bluePath,walkU);
  const pts=walkerPoints('man',pos,{height:RG.h,sideView:true,spatialYaw:yaw,walk:walkStep});
  bodies.push({which:'man',pos,height:RG.h,tint:blue,growth:E(t,1),goldWeight:t<2?E(t,1):1-E(t,2),points:pts,path:bluePath,walked:walkU});
 }
 for(let i=0;i<6;i++){
  const theta=ringTheta(i)+rot,isLast=i===last;
  let pos=ringPlace(theta),yaw=theta+Math.PI;
  if(isLast&&sw>0){const inward=Math.atan2(-dir[2],-dir[0]);yaw=angleMix(yaw,inward,clamp(sw/.15));if(sw>.85)yaw=angleMix(inward,RG.front,clamp((sw-.85)/.15));pos=along(goldPath,walkU);}
  const which=i%2?'pythia':'man';
  let pts=walkerPoints(which,pos,{height:RG.h,sideView:true,spatialYaw:yaw,walk:isLast&&sw>0?walkStep:0});
  // Facing in, they step sideways: the feet open and close along the ring.
  if(step>0){const open=RG.h*.06*(1-Math.cos(Math.PI*step/6))/2,S=frameOf(yaw).S;for(const k of [2,3,4])pts[k]=add(pts[k],[S,open*(k===2?.5:1)]);for(const k of [6,7,8])pts[k]=add(pts[k],[S,-open*(k===6?.5:1)]);}
  bodies.push({which,pos,height:RG.h,tint:ink,growth:E(t,RT.set+i),points:pts,yaw,
   goldWeight:isLast?E(t,RT.set+i):E(t,RT.set+i)*(1-E(t,RT.set+i+1)),path:isLast?goldPath:null,walked:walkU});
 }
 // Hands: each player reaches for the next one's hand.
 const ring=bodies.slice(1);
 for(const L of links){
  const w=L.grow*(1-L.let);if(w<=0)continue;
  const A=ring[L.from],B=ring[L.to],pa=A.points,pb=B.points;
  const toward=(p,q)=>{const dl=p[13],dr=p[17];return Math.hypot(dl[0]-q[0],dl[2]-q[2])<Math.hypot(dr[0]-q[0],dr[2]-q[2])?[13,14,15]:[17,18,19];};
  const ja=toward(pa,B.pos),jb=toward(pb,A.pos),meet=mix(pa[ja[0]],pb[jb[0]],.5);meet[1]-=RG.h*.10;
  reach(pa,...ja,meet,w);reach(pb,...jb,meet,w);L.hands=[ja[2],jb[2]];L.w=w;
 }
 // The drop: five sit down on the ring in turn, facing the way they went; the slowest sits down a turn later.
 let order=0;
 ring.forEach((b,i)=>{
  const down=i===last?E(t,RT.last+.1,.6):E(t,RT.stoop+.08+.15*(order++),.3);
  b.down=down*(1-E(t,RT.rise));if(b.down>0)b.dotR=k=>SIT_MINOR.has(k)?1.6*(1-b.down):1.6;
  // Each sits side-on to the viewer (whichever side is nearer the way it was going), so the seated pose reads.
  const tang=ringTheta(i)+rot+Math.PI/2,pref=Math.cos(tang-(-RG.yaw))>=0,sideOn=(pref!==!!RG.sitFlip[i])?-RG.yaw:Math.PI-RG.yaw;
  if(b.down>0){const s=sitPoints(b.pos,sideOn,RG.h);b.points=b.points.map((p,k)=>mix(p,s[k],b.down));}
 });
 return {bodies,links,rot,swap:sw,walkU,arrowU,goldPath,bluePath};
}
function ringScene(a,t){
 const u=E(t,0);if(u<1)a.ring(P(0,0),.15*(1-u),gold,1.45);
 const circle=k=>ringPlace(k*Math.PI/12);
 for(let i=0;i<24;i++){
  const p=mix(P(0,0),circle(i),u),e=mix(P(0,0),circle(i+1),u),v=E(t,1);
  segment(a,p,e,1-v,gold,.9);segment(a,p,e,v,guide,.9);
 }
 // Each round leaves the gold player's track on the ground: eight strokes, a third of the ring.
 for(let k=0;k<3;k++){
  const amount=E(t,RT.round+k)*(1-E(t,RT.round+k+1));
  for(let j=0;j<8;j++){
   const from=ringTheta(gameData.ring.last)+k*2*Math.PI/3+j*Math.PI/12;
   segment(a,ringPlace(from),ringPlace(from+Math.PI/12),amount,gold,1.1);
  }
 }
 const s=ringState(t);
 for(const b of s.bodies)drawSkel(a,b.which,b.points,b);
 for(const L of s.links){
  if(!L.w)continue;const A=s.bodies[1+L.from].points[L.hands[0]],B=s.bodies[1+L.to].points[L.hands[1]];
  if(Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])>.002){const m=mix(A,B,.5);segment(a,m,A,L.w,ink,.9);segment(a,m,B,L.w,ink,.9);if(L.gold>0){segment(a,m,A,L.w*L.gold,gold,.9);segment(a,m,B,L.w*L.gold,gold,.9);}}
 }
 // The exchange: two plain arrows on the ground, gold going in, blue coming out.
 for(const [path,c] of [[s.goldPath,gold],[s.bluePath,blue]]){
  const p=path[1],q=path[2];segment(a,p,q,s.arrowU,c,1.1);
  const d=[q[0]-p[0],0,q[2]-p[2]],l=Math.hypot(d[0],d[2]),n=[d[0]/l,0,d[2]/l],side=[-n[2],0,n[0]],head=E(s.arrowU,.75,.25);
  for(const sg of [1,-1])segment(a,q,add(q,[n,-.07],[side,.035*sg]),head,c,1.1);
 }
}
const ringStudy=makeStudy({id:'glyph-to-ring-game',title:'ring around the rosey',top:0,caps:ringCaps,scene:ringScene,view:[RG.yaw,.42],
 details:'An alt of the ladder’s empty ring, the game’s own shape, laid on the ground. The record keeps a ring going round one player in the middle, all stooping or falling at the end, and the slowest changing places with the middle. Six players holding hands, three rounds, sitting down on the ground for the drop (five, then the last a turn later) and the sixth player as slowest are choices; the seated pose is set joint by joint as a plain L.'});

// Hide and seek. The ladder's stroke is the foot of a wall; the wall rises from it, taller than a person.
// The seeker is in front of the wall, the hider goes behind it. The seeker's sight is a fan of straight
// rays at eye height; a ray that meets the wall stops there with a small dot.
const HS={g:-.42,wx:.36,wz:.04,top:.40,h:.50};
const hideTf=p=>P(-HS.wx+(p[1]+.52)*2*HS.wx/.87,HS.g+(p[0]+.63)*.35,0);
// The count is pinned to the seeker: a small arc of numerals over its head at the base.
const countPos=i=>{const a=Math.PI*(125-25*i)/180;return P(-.27+.15*Math.cos(a),.10+.15*Math.sin(a),.55);};
const hideCaps=[['The stroke becomes the foot of a wall','The wall is taller than a player.'],
 ['The seeker stands in front of the wall','The seeker is drawn in ink, always.'],
 ['The hider stands beside the seeker','The hider is drawn in blue; faint while the wall hides it.'],
 ['Count 1 of 5 · the seeker covers its eyes','The numerals over the seeker’s head are its count.','Terms · the blue line is the hider’s path'],
 ['Count 2 of 5 · the hider walks to the end of the wall','The seeker keeps its eyes covered.','Terms · the blue line is the hider’s path'],
 ['Count 3 of 5 · the hider goes round it','The seeker keeps its eyes covered.','Terms · the blue line is the hider’s path'],
 ['Count 4 of 5 · the hider is behind the wall','Behind the wall it is drawn faint: hidden.','Terms · faint = hidden by the wall'],
 ['Count 5 of 5 · the hider sits down and keeps still','The count is done.','Terms · faint = hidden by the wall'],
 ['The seeker looks, but the wall is between them','Its lines of sight stop at the wall; none reaches the hider.','Terms · lines of sight, from the eyes'],
 ['The seeker walks along the wall to its other end','The wall is still between them.'],
 ['Found: round the end of the wall, nothing is between them','One line of sight reaches the hider.','Terms · result']];
// A walked path drawn as far as u along it (by length).
function drawPath(a,path,u,c,w){if(u<=0)return;const at=walkPath(path,u);for(let i=0;i<path.length-1;i++)segment(a,path[i],path[i+1],i<at.i?1:i===at.i?at.f:0,c,w);}
// Polyline walked at constant speed, u from 0 to 1.
function walkPath(path,u){
 const lens=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[2]-path[i][2])),total=lens.reduce((x,y)=>x+y,0);let d=clamp(u)*total;
 for(let i=0;i<lens.length;i++){if(d<=lens[i]||i===lens.length-1)return {p:mix(path[i],path[i+1],clamp(d/lens[i])),dir:Math.atan2(path[i+1][2]-path[i][2],path[i+1][0]-path[i][0]),i,f:clamp(d/lens[i])};d-=lens[i];}
}
const hidePath=[P(-.60,HS.g,.62),P(-.90,HS.g,.10),P(-.82,HS.g,-.40),P(-.40,HS.g,-.45),P(.08,HS.g,-.30)];
const seekPath=[P(-.30,HS.g,.55),P(.46,HS.g,.42)],foundPath=[P(.46,HS.g,.42),P(.60,HS.g,.06)];
// Where a ray from p in the ground plane first meets the wall's footprint, as a fraction of its length (or 1).
function wallHit(p,e){
 let lo=0,hi=1;
 for(const [k,min,max] of [[0,-HS.wx,HS.wx],[2,-HS.wz,HS.wz]]){
  const d=e[k]-p[k];
  if(Math.abs(d)<1e-9){if(p[k]<min||p[k]>max)return 1;continue;}
  let a=(min-p[k])/d,b=(max-p[k])/d;if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);
 }
 return lo<=hi&&lo>=0?lo:1;
}
// Is a point behind the wall as seen along the opening sightline? (a ray toward the viewer meets the wall's block)
const HIDE_VIEW=[.35,.42];
function behindWall(p){
 const [yw,pt]=HIDE_VIEW,V=[Math.cos(pt)*Math.sin(yw),Math.sin(pt),Math.cos(pt)*Math.cos(yw)];
 let lo=0,hi=Infinity;
 for(const [k,min,max] of [[0,-HS.wx,HS.wx],[1,HS.g,HS.top],[2,-HS.wz,HS.wz]]){
  if(Math.abs(V[k])<1e-9){if(p[k]<min||p[k]>max)return false;continue;}
  let a=(min-p[k])/V[k],b=(max-p[k])/V[k];if(a>b)[a,b]=[b,a];lo=Math.max(lo,a);hi=Math.min(hi,b);
 }
 return lo<=hi&&hi>0;
}
const HT={look:8,walk:9,find:10};
function hideState(t){
 const T=HT;
 // Hider: set beside the seeker, then walks the blue path round the near end during the count, and faces the wall.
 const hw=walkPath(hidePath,E(t,3,5)),hidePos=hw.p;
 let hyaw=hw.dir;if(t>=7.5)hyaw=angleMix(hw.dir,Math.PI/2,E(t,7.5,.5));
 const hideBody={which:'pythia',pos:hidePos,height:HS.h,growth:E(t,2),tint:blue,sideView:true,spatialYaw:hyaw,walk:t>=3&&t<8?12*8*(t-3)/5:0};
 // Seeker: faces the wall, turns its back to it and covers its eyes for the count, turns to look, walks to the far end.
 const toHider=p=>Math.atan2(hidePath[4][2]-p[2],hidePath[4][0]-p[0]);
 let spos=seekPath[0];
 const away=E(t,3,.4),back=E(t,T.look,.4);
 let syaw=angleMix(-Math.PI/2,-Math.PI/2+Math.PI*.999,away);if(t>=T.look)syaw=angleMix(syaw,toHider(spos),back);
 let sstep=0;
 if(t>=T.walk){const w=walkPath(seekPath,E(t,T.walk,.8));spos=w.p;syaw=angleMix(angleMix(toHider(seekPath[0]),w.dir,E(t,T.walk,.15)),toHider(spos),E(t,T.walk+.8,.2));sstep=t<T.walk+1?12*4*E(t,T.walk,.8):0;}
 if(t>=T.find){const w=walkPath(foundPath,E(t,T.find,.4));spos=w.p;syaw=angleMix(angleMix(toHider(seekPath[1]),w.dir,E(t,T.find,.1)),toHider(spos),E(t,T.find+.4,.15));sstep=t<T.find+1?12*1*E(t,T.find,.4):0;}
 const cover=away*(1-back);
 const seekBody={which:'man',pos:spos,height:HS.h,growth:E(t,1),tint:ink,sideView:true,spatialYaw:syaw,walk:sstep};
 const sp=walkerPoints('man',spos,seekBody);
 // Counting: both hands flat over the face, elbows down in front of the chest.
 if(cover>0){const {F,S}=frameOf(syaw),h=HS.h,hc=add(sp[20],[UP,.06*h]);
  for(const [sh,el,hd] of [[13,14,15],[17,18,19]]){const sd=Math.sign((sp[sh][0]-sp[11][0])*S[0]+(sp[sh][2]-sp[11][2])*S[2])||1;
   sp[hd]=mix(sp[hd],add(hc,[F,.075*h],[S,.03*h*sd],[UP,-.005*h]),cover);sp[el]=mix(sp[el],add(sp[sh],[F,.09*h],[S,.05*h*sd],[UP,-.15*h]),cover);}}
 seekBody.points=sp;let hp=walkerPoints('pythia',hidePos,hideBody);
 // At the end of the count the hider sits down close behind the wall, facing it.
 const sit=E(t,7.5,.5);hideBody.sit=sit;if(sit>0){const q=sitPoints(hidePos,hyaw,HS.h);hp=hp.map((p,k)=>mix(p,q[k],sit));}
 hideBody.points=hp;
 // The eyes: the front of the head ring.
 const F=frameOf(syaw).F,eye=add(P(sp[20][0],sp[20][1]+HS.h*.06,sp[20][2]),[F,HS.h*.05]),target=P(hp[20][0],eye[1],hp[20][2]),head=P(hp[20][0],hp[20][1]+HS.h*.06,hp[20][2]);
 // Three lines of sight from the eyes, level, the way the seeker faces; each stops where it meets the wall.
 const fan=E(t,T.look,.6)*(1-E(t,T.find+.45,.2)),reachLen=1.1;
 const rays=[-1,0,1].map(k=>{
  const ang=syaw+k*.09,cx=Math.cos(ang),len=Math.min(reachLen,cx>0?(1.0-eye[0])/cx:cx<0?(-1.0-eye[0])/cx:reachLen),far=P(eye[0]+len*cx,eye[1],eye[2]+len*Math.sin(ang));
  const hit=wallHit(eye,far);
  return {from:eye,to:mix(eye,far,hit),blocked:hit<1,grow:fan};
 });
 const clear=wallHit(eye,target)>=1;
 const seeing=clear?E(t,T.find+.6,.25):0;
 // One colour each: the seeker is never gold; the hider is gold only once found.
 seekBody.goldWeight=0;hideBody.goldWeight=seeing;
 // Seen from the opening sightline, a joint behind the wall is hidden: those bones are drawn as a faint ghost until found.
 const hid=hp.map(p=>behindWall(p));
 hideBody.boneColor=(par,ch)=>seeing>0||!(hid[par]&&hid[ch])?blue:guide;
 hideBody.headColor=seeing>0||!hid[20]?blue:guide;
 hideBody.hidden=hid;hideBody.ghostWidth=1.3;
 return {bodies:[seekBody,hideBody],counts:Math.floor(clamp((t-3)/5)*5+1e-7),eye,target,head,rays,clear,seeing,hideWalk:E(t,3,5)};
}
function hideBasis(a,t){
 // The ladder's stroke stays as the wall's foot; its gold point, ring and end dot shrink away in the first turn.
 const v=E(t,0),p=hideTf(P(-.63,-.52)),q=hideTf(P(-.63,.35));
 a.line(p,q,'rgba(127,127,127,.78)',1.35);dotGrow(a,q,3.45,null,1-v);
 dotGrow(a,p,5.2,gold,1-v);if(v<1)a.ring(p,.063*(1-v),gold,1.35);
}
function hideScene(a,t){
 const {wx,wz,g,top}=HS,u=E(t,0),y1=g+(top-g)*u;
 // Two long faces, front and back, rising from the foot; joins across the thickness at the ends; courses on the front.
 for(const z of [wz,-wz]){
  const c=[P(-wx,g,z*u),P(-wx,y1,z*u),P(wx,y1,z*u),P(wx,g,z*u)];
  for(let j=0;j<4;j++)segment(a,c[j],c[(j+1)%4],u,ink,1.1);
 }
 for(const x of [-wx,wx])segment(a,P(x,y1,-wz*u),P(x,y1,wz*u),u,guide,.9);
 // The ground the game is played on, a faint rectangle.
 const fl=[P(-.95*u,g,-.55*u),P(.80*u,g,-.55*u),P(.80*u,g,.72*u),P(-.95*u,g,.72*u)];
 for(let j=0;j<4;j++)segment(a,fl[j],fl[(j+1)%4],1,guide,.7);
 // Brick courses on the front face: five rows, the joints staggered.
 for(let i=1;i<=4;i++){const y=g+(y1-g)*i/5;segment(a,P(-wx,y,wz*u),P(wx,y,wz*u),u,ink,.8);}
 for(let row=0;row<5;row++)for(let k=1;k<=4;k++){const x=-wx+(k-(row%2?.5:0))*2*wx/4;if(x>=wx-1e-6)continue;const ya=g+(y1-g)*row/5,yb=g+(y1-g)*(row+1)/5;segment(a,P(x,ya,wz*u),P(x,yb,wz*u),u,ink,.8);}
 const s=hideState(t);
 // The hider's path, blue on the ground, drawn as far as it has walked.
 drawPath(a,hidePath,s.hideWalk,blue,.9);
 drawSkel(a,'man',s.bodies[0].points,s.bodies[0]);drawSkel(a,'pythia',s.bodies[1].points,s.bodies[1]);
 // The count: the numerals 1 to 5 set one a turn above the seeker's place.
 for(let i=0;i<5;i++)setLetter(a,countPos(i),String(i+1),q(t,3+i));
 // Lines of sight, each ending in a short upright bar where it meets the wall.
 for(const r of s.rays){
  if(r.grow<=0)continue;
  segment(a,r.from,r.to,r.grow,ink,.8);
  if(r.blocked){const b=E(r.grow,.7,.3);segment(a,r.to,P(r.to[0],r.to[1]+.045,r.to[2]),b,ink,1.2);segment(a,r.to,P(r.to[0],r.to[1]-.045,r.to[2]),b,ink,1.2);}
 }
 // The find: one gold line of sight from the seeker's eye to the hider's head.
 if(s.seeing>0)segment(a,s.eye,s.head,s.seeing,gold,1.2);
}
const hideStudy=makeStudy({tf:hideTf,id:'glyph-to-hide-and-seek',title:'hide and seek',top:2,caps:hideCaps,scene:hideScene,basis:hideBasis,view:[.35,.42],
 details:'An alt of the ladder at the stroke, which becomes the foot of a wall. The record names two players and their environment but writes down no rule; counting to five, hiding behind a wall and finding are the common form, chosen here. The seeker’s sight is drawn as straight lines at eye height that stop at the wall.'});

const squareDiagonal=.2/Math.sqrt(2);
// Alternate the ground depth so neighbouring square corners meet exactly.
const diamondCenter=n=>P((n-5)*squareDiagonal,-.50,n%2===0?squareDiagonal:0);
const courtTf=p=>{const u=(p[0]+.63)/.87,v=(p[1]+.52)/.87;return P(Math.max(-1.03,Math.min(1.03,-.90+(u-v)*.12)),-.50+(u+v-1)*.05);};
const keyTf=p=>{const c=courtTf(p);return P(-.87+(c[0]+.90)*.24,.60+(c[1]+.50)*.24);};
const hopBasis=(a,t)=>ladderBase(a,7,0,p=>mix(courtTf(p),keyTf(p),E(t,0)));
const hopCaps=[['Move the ladder to the corner','The first square stays on the court.'],
 ...Array.from({length:7},(_,i)=>[`Add square ${i+2} of 8`,'The ladder square repeats as a flat diamond.']),['Add home','The far end is a place to turn.'],
 ...Array.from({length:8},(_,i)=>[`Set number ${i+1} of 8`,'Each square takes its number below the court.']),
 ['Toss the marker to square 3','The marked square must be skipped.'],['Set the player at the start','Stand on one leg before hopping.'],
 ...gameData.hop.out.map((x,i)=>[`Hop out ${i+1} of 8 · ${x===9?'home':'square '+x}`,'Skip the square holding the marker.']),
 ['Turn in home','The player turns before coming back.'],
 ...gameData.hop.back.slice(0,6).map((x,i)=>[`Hop back ${i+1} of 8 · square ${x}`,'Skip the marked square.']),
 ['Pick up the marker','From square 2, take the marker from square 3.'],
 ...gameData.hop.back.slice(6).map((x,i)=>[`Hop back ${i+7} of 8 · ${x===0?'start':'square '+x}`,'Carry the marker to the start.']),
 ['The player returns with the marker','The whole trip is complete.']];
const hopMoves=[...gameData.hop.out,...gameData.hop.back];
const hopStarts=hopMoves.map((_,i)=>i<8?18+i:27+(i-8)+(i>=14?1:0));
function hopState(t){
 const g=Math.max(0,t-1);let x=diamondCenter(1)[0],z=0,slot=0,arc=0;
 for(let i=0;i<hopMoves.length;i++){
  const start=hopStarts[i],dest=hopMoves[i],to=dest===0?P(diamondCenter(1)[0],-.30,0):diamondCenter(dest);
  x=x+(to[0]-x)*E(g,start);z=z+(to[2]-z)*E(g,start);
  if(g>=start&&g<start+1)arc=wave(q(g,start))*(Math.abs(dest-slot)>1?.18:.12);
  if(g>=start+1)slot=dest;
 }
 const body={which:'pythia',pos:P(x,-.50+.20*(1-E(g,18)+E(g,35))+arc,z),height:.50,growth:E(g,17),hop:1,sideView:true,anchorFoot:true,spatialYaw:Math.PI*E(g,26)};
 const marker=mix(diamondCenter(3),P(body.pos[0]-.03,body.pos[1]+.25,body.pos[2]),E(g,33));
 return {bodies:[body],slot,arc,marker,numberCount:Math.floor(clamp((g-8)/8)*8+1e-7)};
}
function hopScene(a,t){
 const g=Math.max(0,t-1);
 for(let n=1;n<=9;n++){
  const c=diamondCenter(n),d=squareDiagonal,pts=[P(c[0],c[1],c[2]-d),P(c[0]+d,c[1],c[2]),P(c[0],c[1],c[2]+d),P(c[0]-d,c[1],c[2]),P(c[0],c[1],c[2]-d)];
  const u=n===1?E(t,0):E(g,n-2);for(let j=0;j<4;j++)segment(a,pts[j],pts[j+1],clamp(u*4-j),guide,.9);
 }
 for(let n=1;n<=8;n++)setLetter(a,diamondCenter(n),String(n),q(g,8+n-1));
 const s=hopState(t),b=s.bodies[0];
 let cursor=diamondCenter(1);for(let i=0;i<16;i++){const n=i<8?i+2:i-7;cursor=mix(cursor,diamondCenter(n),E(g,i));}
 if(g<17)halo(a,cursor,.045*E(t,0)*(1-E(g,16)));
 const toss=mix(P(diamondCenter(1)[0],-.30,0),diamondCenter(3),E(g,16));dotGrow(a,g<17?toss:s.marker,3.5,gold,q(g,16,.15));
 walker(a,b.which,b.pos,b);
 for(let i=0;i<hopMoves.length;i++){
  const from=i===0?P(diamondCenter(1)[0],-.30,0):hopMoves[i-1]===0?P(diamondCenter(1)[0],-.30,0):diamondCenter(hopMoves[i-1]);
  const to=hopMoves[i]===0?P(diamondCenter(1)[0],-.30,0):diamondCenter(hopMoves[i]);
  const weight=E(g,hopStarts[i])*(i+1<hopMoves.length?1-E(g,hopStarts[i+1]):1);
  const rise=Math.abs(to[0]-from[0])>.2?.20:.12;
  const p1=P(from[0]+(to[0]-from[0])/3,from[1]+rise,from[2]+(to[2]-from[2])/3),p2=P(from[0]+2*(to[0]-from[0])/3,to[1]+rise,from[2]+2*(to[2]-from[2])/3);
  segment(a,from,p1,weight,gold,1.1);segment(a,p1,p2,weight,gold,1.1);segment(a,p2,to,weight,gold,1.1);
 }
}
const hopStudy=makeStudy({id:'glyph-to-hopscotch',title:'hopscotch',top:7,caps:hopCaps,scene:hopScene,tf:courtTf,basis:hopBasis,
 details:'An alt of the ladder square, which becomes a small key as eight ground squares and home grow. The brief supplies the marker and home. This example chooses square 3 and alternates the square corners; joint adjustments make the hops and turn.'});

const poleTf=p=>P((p[0]+.63)*.5,(p[1]+.52)*(.9/.87)-.15);
const poleTop=P(0,.75);
const poleCaps=[...Array.from({length:4},(_,i)=>[`Set dancer and ribbon ${i+1} of 4`,'Two ink dancers go one way; two blue go the other.']),
 ...gameData.pole.passes.map((_,i)=>[`Pass ${i+1} of 8 · ${i%2?'outside':'inside'}`,'Ink and blue travel in opposite directions; one crossing is added.']),
 ['All four finish eight crossings','The last crossing stays gold.']];
// Four ribbon ends circle the pole in opposite directions on the ground.
const poleFloor=-.15, poleRadius=.45, braidRadius=.055;
const braidPoint=(i,progress)=>{
 const direction=gameData.pole.directions[i],angle=i*Math.PI/2+direction*progress*Math.PI/2;
 return P(braidRadius*Math.cos(angle),.50-progress*.07,braidRadius*Math.sin(angle));
};
// Paired ribbons pass at slightly different radii, not through one another.
const braidMid=(i,j)=>{
 const p=braidPoint(i,j),e=braidPoint(i,j+1),m=mix(p,e,.5),length=Math.hypot(m[0],m[2])||1;
 const offset=.012*gameData.pole.directions[i]*(j%2?-1:1);
 return P(m[0]+offset*m[0]/length,m[1],m[2]+offset*m[2]/length);
};
export function poleState(t){
 const progress=Math.max(0,Math.min(8,t-4)),pass=Math.min(7,Math.floor(progress)),phase=clamp(progress-pass);
 const bodies=gameData.pole.directions.map((direction,i)=>{
  const ang=i*Math.PI/2+direction*progress*Math.PI/2;
  const radius=poleRadius+.09*direction*(pass%2?-1:1)*wave(phase);
  const pos=P(radius*Math.cos(ang),poleFloor,radius*Math.sin(ang));
  const yaw=Math.atan2(direction*Math.cos(ang),-direction*Math.sin(ang));
  let goldWeight=0;
  if(t<4){const n=Math.min(3,Math.floor(t)),w=E(t,n);goldWeight=i===n?w:i===n-1?1-w:0;}
  else if(i===3)goldWeight=1-E(t,4);
  return {which:i%2?'pythia':'man',pos,height:.42,growth:E(t,i),walk:t>=4&&t<12?12*frac(t):0,
   tint:direction===1?ink:blue,goldWeight,sideView:true,spatialYaw:yaw,anchorFoot:true,raisedHand:true,radius,direction,angle:ang};
 });
 return {bodies,crossings:Math.floor(progress+1e-7),progress};
}
function poleScene(a,t){
 const s=poleState(t),ground=P(0,poleFloor,0),g=E(t,0);
 for(let i=0;i<24;i++){
  const a0=i*Math.PI/12,a1=(i+1)*Math.PI/12;
  const p=mix(ground,P(poleRadius*Math.cos(a0),poleFloor,poleRadius*Math.sin(a0)),g);
  const e=mix(ground,P(poleRadius*Math.cos(a1),poleFloor,poleRadius*Math.sin(a1)),g);
  segment(a,p,e,g,guide,.9);
 }
 const progress=s.progress,k=Math.min(7,Math.floor(progress)),connect=E(t,4,.25),part=progress>=8?1:k===0?E(t,4.25,.75):E(t,4+k);
 for(let i=0;i<4;i++){
  const body=s.bodies[i],pts=walker(a,body.which,body.pos,body);
  const initial=braidPoint(i,0),mid=braidMid(i,k);
  const tip=part<.5?mix(braidPoint(i,k),mid,part*2):mix(mid,braidPoint(i,k+1),part*2-1);
  const anchor=t<4.25?mix(poleTop,initial,connect):tip;
  segment(a,poleTop,initial,connect,body.tint,1.2);
  if(pts)segment(a,anchor,pts[19],body.growth,body.tint,.9);
  for(let j=0;j<8;j++){
   const u=j===0?E(t,4.25,.75):E(t,4+j),p=braidPoint(i,j),m=braidMid(i,j),e=braidPoint(i,j+1);
   segment(a,p,m,clamp(u*2),body.tint,1.2);segment(a,m,e,clamp(u*2-1),body.tint,1.2);
  }
 }
 if(t>=4){
  const prev=k===0?.465:.50-(k-.5)*.07,curr=.50-(k+.5)*.07,y=prev+(curr-prev)*part;
  dotGrow(a,P(0,y,0),3,gold,E(t,4));
 }
}
const poleStudy=makeStudy({id:'glyph-to-maypole',title:'the maypole',top:2,caps:poleCaps,scene:poleScene,tf:poleTf,
 details:'An alt of the ladder at the upright stroke, used as the pole. Four ribbon holders circle in opposite directions, passing inside and outside. Eight passes and their crossing order are choices.'});

const dancerCaps=[['Grow the two spines','Each body starts with a spine from the point.'],['Join the left arms','The left arms grow from the spines.'],['Join the right arms','The right arms grow from the spines.'],['Join the left legs','The left legs grow from the hips.'],['Join the right legs','The right legs grow from the hips.'],['Join the fingers','Each finger is a fine chain of joints.'],
 ...Array.from({length:6},(_,i)=>[`Dance · seconds ${i*2+1}–${i*2+2} of 12`,'Both performers follow their captured motion.']),
 ['The two dancers finish','Both hold the final captured pose.']];
function limbGroup(name){
 if(/metacarpal|thumb|pinky|ring_|middle|index/.test(name))return 5;
 if(/clavicle_l|upperarm_l|lowerarm_l|hand_l/.test(name))return 1;
 if(/clavicle_r|upperarm_r|lowerarm_r|hand_r/.test(name))return 2;
 if(/thigh_l|calf_l|foot_l|ball_l/.test(name))return 3;
 if(/thigh_r|calf_r|foot_r|ball_r/.test(name))return 4;
 return 0;
}
function dancerPoints(rig,side,t){
 const frame=q(t,6,6)*89,lo=Math.floor(frame),hi=Math.min(89,lo+1),u=frame-lo;
 const src=rig.frames[lo].map((p,i)=>mix(p,rig.frames[hi][i],u)),root=src[0],spread=E(t,0);
 return src.map(p=>P(side*.55*spread+(p[0]-root[0])*.39,(p[1]-root[1])*.39,(p[2]-root[2])*.39*spread));
}
function dancerState(t){return {female:dancerPoints(dancers.female,-1,t),male:dancerPoints(dancers.male,1,t),frame:q(t,6,6)*89};}
function dancerScene(a,t){
 const s=dancerState(t);
 for(const [name,rig] of Object.entries(dancers)){
  const pts=s[name],tint=name==='female'?ink:blue;
  for(const [parent,child] of rig.bones){
   const finger=limbGroup(rig.joints[child])===5,g=E(t,limbGroup(rig.joints[child]));
   if(!finger&&g>0){const end=mix(pts[parent],pts[child],g);a.line(pts[parent],end,tint,.9);a.dot(end,1.6,tint,true);}
  }
  const fg=E(t,5);
  if(fg>0)for(const side of ['l','r'])for(const finger of ['thumb','index','middle','ring','pinky']){
   const hand=rig.joints.indexOf('hand_'+side),tip=rig.joints.indexOf(finger+'_03_'+side),end=mix(pts[hand],pts[tip],fg);
   a.line(pts[hand],end,tint,.5);a.dot(end,.8,tint,true);
  }
  if(t>0)a.dot(pts[0],1.6,tint,true);
 }
 const sequence=[1,10,33,59,55,12,12];let target=s.female[sequence[0]];
 for(let i=1;i<sequence.length;i++)target=mix(target,s.female[sequence[i]],E(t,i));
 pointBase(a,P(0,0),t,target);
}
const pointTf=p=>P(p[0]+.63,p[1]+.52);
const dancerStudy=makeStudy({tf:pointTf,point:true,id:'glyph-to-two-dancers',title:'the two dancers',top:1,caps:dancerCaps,scene:dancerScene,
 details:'An alt of the ladder at the point, with spines and limbs grown from it. These captured performers dance for twelve seconds with every second source frame. Each small finger is one fine stroke.',
 turnDuration:turn=>turn>=7&&turn<13?2000:2600});
// Pythian Games: not recovered. One figure stands, turned in depth, on a small round of ground.
const pythiaBody={which:'pythia',pos:P(0,-.52,0),height:.92,sideView:true,spatialYaw:.5};
// The walk's first frame, set standing: legs straight under the hips, arms hanging.
function pythiaPoints(){
 const b=pythiaBody,pts=walkerPoints('pythia',b.pos,b),{F,S}=frameOf(b.spatialYaw),h=b.height,g=b.pos[1];
 for(const [u,k,f,toe] of [[1,2,3,4],[5,6,7,8]]){const top=pts[u];pts[f]=P(top[0],g+.05*h,top[2]);pts[k]=mix(top,pts[f],.5);pts[k]=add(pts[k],[F,.01*h]);pts[toe]=add(P(top[0],g,top[2]),[F,.08*h]);}
 for(const [sh,el,hd,side] of [[13,14,15,1],[17,18,19,-1]]){const s0=pts[sh],side0=Math.sign((s0[0]-pts[11][0])*S[0]+(s0[2]-pts[11][2])*S[2])||side;
  pts[el]=add(s0,[UP,-.19*h],[S,.025*h*side0]);pts[hd]=add(s0,[UP,-.36*h],[S,.035*h*side0],[F,.03*h]);}
 return pts;
}
const pythiaPts=pythiaPoints(),pythiaHip=pythiaPts[0];
const pythiaTf=p=>P(p[0]+.63,p[1]+.52+pythiaHip[1],0);
const pythiaCaps=[['One figure stands at Delphi, where the Pythian festival recurred','The contest itself, its entrants and its judging are not recovered.','Terms · the contest rule is not recovered'],
 ['The record also mentions music at Delphi, and nothing more','So no game is played here: the ground of Delphi is marked, the figure only stands.','Terms · no rule recovered']];
function pythiaScene(a,t){
 const u=E(t,0,.25);if(u<1)a.ring(pythiaHip,.063*(1-u),gold,1.35);
 a.dot(pythiaHip,5.2-3.6*u,gold,true);
 // Turn one: the figure grows from the point (gold). Turn two: it turns ink and the round of ground at its feet is laid (gold).
 const g=E(t,.25,.75),gg=E(t,1),c=pythiaBody.pos;
 for(let i=0;i<24;i++){const k=j=>P(c[0]+.30*Math.cos(j*Math.PI/12),c[1],c[2]+.30*Math.sin(j*Math.PI/12));segment(a,mix(c,k(i),gg),mix(c,k(i+1),gg),1,gold,.9);}
 drawSkel(a,'pythia',pythiaPts,{...pythiaBody,growth:g,goldWeight:g*(1-gg)});
}
const pythiaStudy=makeStudy({tf:pythiaTf,point:true,id:'glyph-to-pythian-games',title:'the Pythian Games',top:1,caps:pythiaCaps,scene:pythiaScene,view:[.35,.22],
 details:'An alt of the ladder at the point, from which one standing figure grows; a small round of ground is then laid at its feet. The record keeps a recurring festival with music at Delphi; no contest, entrants, performance, judging or rule is recovered, so none is drawn.'});
export const studies=[ringStudy,hideStudy,hopStudy,poleStudy,dancerStudy,pythiaStudy];
export const geometry={ring:{centre:RG.c,radius:RG.r,height:RG.h,theta:ringTheta},hide:{...HS,hidePath,seekPath,foundPath,wallHit},pythia:{pos:pythiaBody.pos,height:pythiaBody.height}};

// End-of-turn states are exported for the independent stage-mark replay.
// They include the exact hip joints that the renderer must put on the stage.
const specs={
 'glyph-to-ring-game':{top:0,caps:ringCaps,state:ringState},
 'glyph-to-hide-and-seek':{top:2,caps:hideCaps,state:hideState},
 'glyph-to-hopscotch':{top:7,caps:hopCaps,state:hopState},
 'glyph-to-maypole':{top:2,caps:poleCaps,state:poleState},
 'glyph-to-two-dancers':{top:1,caps:dancerCaps,state:dancerState},
 'glyph-to-pythian-games':{top:1,caps:pythiaCaps,state:t=>({bodies:[{...pythiaBody,points:pythiaPts,growth:E(t,.25,.75),goldWeight:E(t,.25,.75)*(1-E(t,1))}]})},
};
export function turnState(id,turn){
 const spec=specs[id],n=spec.caps.length;
 if(turn<spec.top)return {kind:'opening'};
 if(turn>=spec.top+n)return {kind:'fold'};
 const t=turn-spec.top+1,s=spec.state(t);
 if(s.bodies){s.skeletons=s.bodies.filter(b=>b.growth>0).map(b=>({which:b.which,points:b.points||walkerPoints(b.which,b.pos,b),color:b.tint||ink,clipBelow:b.clipBelow??-Infinity,goldWeight:b.goldWeight||0,height:b.height||.5,boneColor:b.boneColor||null,headColor:b.headColor||null,dotR:b.dotR||null,ghostWidth:b.ghostWidth||null}));s.hips=s.skeletons.map(b=>({point:b.points[0],color:b.color}));}
 if(id==='glyph-to-two-dancers')s.dancerHips=t>0?[s.female[0],s.male[0]]:[];
 return {kind:'game',time:t,...s};
}
export const turnStates=Object.fromEntries(studies.map(st=>[st.id,Array.from({length:st.period},(_,turn)=>turnState(st.id,turn))]));
