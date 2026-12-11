import { walkers } from './games-f-data.js';
import { ladderBase, ladderBack, setLetter, ladderOpening, mix, at, ramp, clamp, gold, blue, ink, guide } from './glyph-ladder.js';

export const gameData = {
  octave: { degree:3, semitones:4, baseHz:261.63, offsets:[0,1,2], names:['Do','Re','Mi','Fa','Sol','La','Ti','Do'], initials:['D','R','M','F','S','L','T'], lettersC:['C','D','E','F','G','A','B'] },
  handoff: { ground:-.52, height:.60, starts:[-.90,-.30,.50], paths:[[-.90,-.76,-.62,-.48],[-.30,-.16,-.02,.12],[-.02,.16,.34,.52]], reverse:[.50,-.02], rigs:['man','pythia','man'] },
  notes: { beats:[[0],[1,3],[],[4],[2],[0,4]], accepted:true },
  fingers: { counts:[0,1,2,3,4,5,6,7,8], keys:5 },
  ball: { players:5, toss:[0,2] },
};
gameData.notes.saved=JSON.stringify(gameData.notes.beats);
gameData.notes.replay=JSON.parse(gameData.notes.saved);
const P=p=>at(p[0],p[1],p[2]||0);
const depth=(p,z)=>at(p[0],p[1],z);
const prog=(t,n)=>clamp(t-n);
const line=(a,p,q,u,c=ink,w=1)=>{if(u>0)a.line(p,mix(p,q,u),c,w);};
const dot=(a,p,u,c=ink,r=4)=>{if(u>0)a.dot(p,r*u,c);};
const ring=(a,p,r,u,c=ink,w=1)=>{if(u>0)a.ring(p,r*u,c,w);};
const cap=(a,x,y,z)=>a.caption(`${x}\n${y}\n${z}`);
const common=(id,title,period,details,draw)=>({id,title,group:'Games from zero',period,turnMs:2600,turnDuration:2600,animateStep:true,planar:false,view:[.35,.25],details,draw});
// A mark stays gold through the end of its turn and draws back just after the next begins.
const accent=(t,start)=>{const s=t-start; return s<0?0:s<=1?ramp(s,0,.6):1-ramp(s,1,1.25);};
const tf=p=>at(p[0]-.32,p[1],p[2]);
const origin=at(0,0);
function opening(a,t){ladderBase(a,t,a.phase,tf);cap(a,ladderOpening[t][0],ladderOpening[t][1],'Terms · the ladder');}
function heldStroke(a,amount){
  const v=Object.create(a);
  v.dot=(p,r,c,f)=>{if(c!==gold)a.dot(p,r,c,f);else {dot(a,p,1-amount,gold,r);dot(a,p,amount,ink,r);}};
  v.ring=(p,r,c,w)=>{if(c!==gold)a.ring(p,r,c,w);else {ring(a,p,r,1-amount,gold,w);ring(a,p,r,amount,ink,w);}};
  ladderBase(v,2,0,tf);
}
function strokeScene(a,t,end){
  const close=prog(t,end);
  if(t>=end && close>=.7) {const tt=2*(1-ramp(close,.7,1)), n=Math.min(1,Math.floor(tt)); ladderBase(a,n,tt-n,tf);}
  else heldStroke(a,t<3?prog(t,2):t>=end?1-ramp(close,.45,.7):1);
}
// Straight hairlines make an oval. Its x/y radii are always within the stage.
function oval(a,c,rx,ry,u,color=guide,width=.9){
  if(u<=0)return;
  const n=40; for(let i=0;i<n;i++) {const p=2*Math.PI*i/n,q=2*Math.PI*(i+1)/n; a.line(at(c[0]+rx*u*Math.cos(p),c[1]+ry*u*Math.sin(p),c[2]||0),at(c[0]+rx*u*Math.cos(q),c[1]+ry*u*Math.sin(q),c[2]||0),color,width);}
}
const degreePoint=(i,rx=.65,ry=.48)=>{const th=Math.PI/2-i*2*Math.PI/7;return at(rx*Math.cos(th),ry*Math.sin(th));};
const innerPoint=(i,offset=0)=>{const th=Math.PI/2-(i-offset)*2*Math.PI/7;return at(.47*Math.cos(th),.34*Math.sin(th));};
export const layout={ degreePoint, innerPoint, noteX:i=>-.36+i*.24, noteY:(row,k)=>row===0?.60-k*.095:-.20-k*.095, keyX:k=>-.91+k*.34 };

function octave(a){
 const t=a.turn+a.phase,d=gameData.octave, close=prog(t,20),clear=1-ramp(close,0,.70);
 if(t<1){ring(a,origin,.15,1-ramp(t,0,.42),gold,1.45);oval(a,origin,.65,.48,ramp(t,.42,1));}
 else {oval(a,origin,.65,.48,clear);if(t>=20)ring(a,origin,.15,ramp(close,.70,1),gold,1.45);}
 oval(a,origin,.65,.48,accent(t,0)*ramp(t,.42,1)*clear,gold,1.05);
 for(let i=0;i<7;i++){
  const p=degreePoint(i), label=degreePoint(i,.80,.62), q=prog(t,1+i)*clear;
  dot(a,p,q,ink,4);ring(a,p,.052,accent(t,1+i)*clear,gold,1.15);
  setLetter(a,label,d.initials[i],Math.min(prog(t,1+i),clamp((1-ramp(close,0,.65))*14-i)));
 }
 // The upper Do is the first Do again, one octave ring out.
 const doQ=prog(t,8)*clear,upperDo=depth(degreePoint(0),.22*doQ);
 ring(a,upperDo,.068,doQ,ink,1);
 ring(a,upperDo,.083,accent(t,8)*clear,gold,1.1);
 dot(a,upperDo,doQ,ink,4);
 const turnTonic=ramp(t,18,19)*4;
 for(let i=0;i<7;i++){
  const q=Math.min(prog(t,9+i),clamp((1-ramp(close,0,.65))*14-(i+7)));
  const base=innerPoint(i,turnTonic),p=depth(base,-.12*q);
  dot(a,depth(mix(origin,base,1.15),-.12*q),q,ink,3.1);
  setLetter(a,p,d.lettersC[i],q);
  ring(a,p,.052,accent(t,9+i)*clear,gold,1.1);
 }
 for(let i=0;i<2;i++){
  const u=prog(t,16+i),z=.22*(i+u)*clear,mi=depth(degreePoint(2),z);
  ring(a,mi,.07+i*.055,u*clear,ink,1);
  ring(a,mi,.09+i*.055,accent(t,16+i)*clear,gold,1.1);
  dot(a,mi,u*clear,ink,4);
  // One 24-stroke spiral per doubling; its front view follows the existing degree ring.
  for(let j=0;j<24;j++){
   const vertex=k=>{const th=Math.PI/2-2*2*Math.PI/7-2*Math.PI*k/24;return at(.65*Math.cos(th)*clear,.48*Math.sin(th)*clear,.22*(i+k/24)*clear);};
   line(a,vertex(j),vertex(j+1),clamp(u*24-j),guide,.8);
  }
  if(t>=16+i&&t<17+i){const th=Math.PI/2-2*2*Math.PI/7-2*Math.PI*u;dot(a,at(.65*Math.cos(th),.48*Math.sin(th),z),1,gold,4.6);}
 }
 // The new B is under Mi. The last turn grows the finish ring and holds it gold.
 ring(a,degreePoint(2),.235,prog(t,18)*clear,gold,1.1);
 if(t>=20)cap(a,'Return to the empty ring','The letters and octave rings draw back.','Terms · degree and octave');
 else if(t<1)cap(a,'The empty ring opens','Seven places will hold the scale.','Terms · C major');
 else if(t<9){const i=Math.floor(t)-1;cap(a,`Degree ${i+1} of 8 · ${d.names[i]}`,i===7?'Upper Do lands on Do, one ring out.':'Place the next degree on the ring.','Terms · C major');}
 else if(t<16){const i=Math.floor(t)-9;cap(a,`Letter ${i+1} of 7 · ${d.lettersC[i]}`,'Set the letter names inside the degree ring.','Terms · C major');}
 else if(t<18){const i=Math.floor(t)-16;cap(a,`Double ${i+1} of 2 · Mi goes round`, 'Mi returns to its place one octave ring further out.',`Terms · octave ${i} to ${i+1}`);}
 else if(t<19)cap(a,'Change tonic from C to G','Turn the letters: G moves under Do and B under Mi.','Terms · degree 3 stays');
 else cap(a,'Mi stays · B is under it','The tonic changed; the degree did not.','Terms · octave 2');
}
const octaveStudy=common('glyph-to-octave-fold','From zero to the octave fold',21,'An alt of the ladder at its empty ring, using the octave rule in the brief. C major, Mi, two doublings and C = 261.63 Hz in equal temperament are choices.',octave);


// ---- Shared by the handoff, note trials and Always Blue ----
// A gold mark that stays gold to the end of its turn and becomes ink early in the next; `hold` delays the change.
const goldShare=(t,start,hold=1)=>{const s=t-start;return s<0?0:s<=hold?ramp(s,0,.2):1-ramp(s,hold,hold+.25);};
// A stroke whose tip part is gold: the gold runs back toward the tip as it becomes ink.
function splitLine(a,p,q,u,g,c=ink,w=1){
 if(u<=0)return;const e=mix(p,q,u);
 if(g<=0){a.line(p,e,c,w);return;} if(g>=1){a.line(p,e,gold,w);return;}
 const m=mix(p,e,1-g);a.line(p,m,c,w);a.line(m,e,gold,w);
}
function splitDot(a,p,u,g,c=ink,r=3.2){dot(a,p,u*(1-g),c,r);dot(a,p,u*g,gold,r);}
function splitRing(a,p,r,u,g,c=ink,w=1){ring(a,p,r,u*(1-g),c,w);ring(a,p,r,u*g,gold,w);}
// A body from a rigged walk: standing with its feet at o, facing angle phi in the ground (x–z), h tall.
function rigFrame(name,cycle){const rig=walkers[name],n=rig.frames.length,c=((cycle%1)+1)%1*n,i=Math.floor(c),q=c-i;return rig.frames[i].map((p,k)=>mix(p,rig.frames[(i+1)%n][k],q));}
export function bodyPoints(name,o,phi,h,cycle=0){
 const f=rigFrame(name,cycle),hip=f[0],ys=f.map(p=>p[1]),low=Math.min(...ys),s=h/(Math.max(...ys)-low);
 const fx=Math.cos(phi),fz=Math.sin(phi),sx=-fz,sz=fx;
 return f.map(p=>{const F=(p[2]-hip[2])*s,S=(p[0]-hip[0])*s;return at(o[0]+fx*F+sx*S,o[1]+(p[1]-low)*s,(o[2]||0)+fz*F+sz*S);});
}
// A body grows out of its hips and shrinks back into them.
function drawBody(a,name,pts,amount,c,h){
 if(amount<=0)return;const rig=walkers[name],hip=pts[0],q=pts.map(p=>mix(hip,p,amount));
 for(const [i,j] of rig.bones)a.line(q[i],q[j],c,.9);
 for(const p of q)a.dot(p,1.6*amount,c);
 a.ring(q[21],.055*h*amount,c,.9);
}
const handsOf=pts=>mix(pts[15],pts[19],.5);
// The ladder's stroke, lying down: u = 0 is the stroke as the ladder leaves it; u = 1 lies along +x from o, len long.
const ladderPoint=at(-.95,-.52);
function laidStroke(a,inkShare,u,o,len){
 const th=-Math.PI/2*u,c=Math.cos(th),s=Math.sin(th),k=1+(len/.87-1)*u,base=mix(ladderPoint,o,u);
 const T=p=>{const q=tf(p),dx=q[0]-ladderPoint[0],dy=q[1]-ladderPoint[1];return at(base[0]+(dx*c-dy*s)*k,base[1]+(dx*s+dy*c)*k,base[2]||0);};
 const v=Object.create(a);
 v.dot=(p,r,col,f)=>{if(col!==gold)a.dot(p,r,col,f);else {dot(a,p,1-inkShare,gold,r);dot(a,p,inkShare,ink,r);}};
 v.ring=(p,r,col,w)=>{if(col!==gold)a.ring(p,r,col,w);else {ring(a,p,r,1-inkShare,gold,w);ring(a,p,r,inkShare,ink,w);}};
 ladderBase(v,2,0,T);
}
// Turn `open`: the stroke falls and becomes the figure's line; turn `end`: it rises and the ladder runs back to the point.
function strokeLine(a,t,open,end,o,len){
 if(t>=end){const close=prog(t,end);
  if(close>=.7){const tt=2*(1-ramp(close,.7,1)),n=Math.min(1,Math.floor(tt));ladderBase(a,n,tt-n,tf);}
  else {const back=ramp(close,.45,.7);laidStroke(a,1-back,1-back,o,len);}
  return;}
 laidStroke(a,ramp(t,open,open+.35),ramp(t,open,open+.7),o,len);
}

// ---- The research handoff: a relay of readers along the ladder's stroke laid down as a trail ----
// The question is a "?" carried in the hand. What a reader found is a page; what to try next is an arrow with a "?".
const HD=gameData.handoff,HG=HD.ground,HH=HD.height,HBACK=[.45,-.5,0];
const handOps=[
 ...[0,1,2].map(s=>({kind:'step',r:0,s,from:HD.paths[0][s],to:HD.paths[0][s+1]})),{kind:'pass',r:0,at:HD.paths[0][3],next:HD.starts[1]},
 ...[0,1,2].map(s=>({kind:'step',r:1,s,from:HD.paths[1][s],to:HD.paths[1][s+1]})),{kind:'pass',r:1,at:HD.paths[1][3],next:HD.starts[2]},
 {kind:'reverse',r:2,from:HD.reverse[0],to:HD.reverse[1]},
 ...[0,1,2].map(s=>({kind:'step',r:2,s,from:HD.paths[2][s],to:HD.paths[2][s+1]})),{kind:'pass',r:2,at:HD.paths[2][3]},
];
export const handoffOps=handOps;
const readerColor=r=>r===1?blue:ink;
export const handoffLayout={trailEnd:.88,questionSpot:at(.88,HG+.10,0),tokenR:.05,page:{w:.09,h:.12,z:-.16},arrowFrom:.14,arrowTo:.30,arrowY:.05};
const HL=handoffLayout,handEnd=17,questionSpot=HL.questionSpot;
export function readerState(r,t){
 let x=HD.starts[r],z=0,cycle=0,phi=0;
 const amount=r===0?ramp(t,2,2.6):ramp(t,[2,6,10][r]+.2,[2,6,10][r]+.5);
 handOps.forEach((op,i)=>{const s=3+i;if(op.r!==r||t<s)return;const u=prog(t,s);
  if(op.kind==='step'){
   // After the step back, reader 3 first turns to face forward again, then steps.
   const turnBack=op.r===2&&op.s===0,w=turnBack?ramp(u,.2,1):u;
   x=op.from+(op.to-op.from)*w;cycle=w>=1?0:w;if(turnBack)phi=Math.PI*(1-ramp(u,0,.2));
  }else if(op.kind==='reverse'){const w=ramp(u,.35,.95);x=op.from+(op.to-op.from)*w;cycle=w>=1?0:w;phi=Math.PI*ramp(u,0,.15);}
  else {x=op.at;z=HBACK[r]*ramp(u,.7,1);}
 });
 return {x,z,cycle,phi,amount};
}
export function readerPoints(r,t){const s=readerState(r,t);return bodyPoints(HD.rigs[r],at(s.x,HG,s.z),s.phi,HH,s.cycle);}
function readerHand(r,t){const s=readerState(r,t),p=readerPoints(r,t);return mix(p[0],p[19],s.amount);}
export function questionAt(t){
 if(t<6)return readerHand(0,t);
 if(t<7)return mix(readerHand(0,t),readerHand(1,t),ramp(t-6,.48,.78));
 if(t<10)return readerHand(1,t);
 if(t<11)return mix(readerHand(1,t),readerHand(2,t),ramp(t-10,.48,.78));
 if(t<15)return readerHand(2,t);
 if(t<16)return mix(readerHand(2,t),questionSpot,ramp(t-15,.4,.7));
 return questionSpot;
}
// A stroke in up to three inks along its length: guide from the start (share h), then ink, then gold at the tip (share g).
function split3(a,p,q,u,g,h,w){
 if(u<=0)return;const hh=clamp(h),gs=Math.max(hh,1-clamp(g)),e=mix(p,q,u),m1=mix(p,e,hh),m2=mix(p,e,gs);
 if(hh>0)a.line(p,m1,guide,w);if(gs>hh)a.line(m1,m2,ink,w);if(gs<1)a.line(m2,e,gold,w);
}
// A page stands on the ground behind the trail: an outline and three lines of writing, drawn one stroke after another.
export function pageStrokes(x){
 const {w,h,z}=HL.page,x0=x+.02,y0=HG,c=[at(x0,y0,z),at(x0+w,y0,z),at(x0+w,y0+h,z),at(x0,y0+h,z)];
 return [[c[0],c[1]],[c[1],c[2]],[c[2],c[3]],[c[3],c[0]],...[.75,.5,.25].map(f=>[at(x0+.016,y0+h*f,z),at(x0+w-.016,y0+h*f,z)])];
}
// The open move: an arrow pointing on, with a "?" at its head. `flip` turns it about its middle, in the ground, to point back.
export function arrowStrokes(x,flip=0){
 const z=HL.page.z,y=HG+HL.arrowY,mid=x+(HL.arrowFrom+HL.arrowTo)/2,th=Math.PI*flip;
 const R=(dx,dy)=>at(mid+dx*Math.cos(th),y+dy,z+dx*Math.sin(th));
 const half=(HL.arrowTo-HL.arrowFrom)/2;
 return {shaft:[R(-half,0),R(half,0)],heads:[[R(half,0),R(half-.05,.035)],[R(half,0),R(half-.05,-.035)]],mark:R(half+.045,0)};
}
function leaveMarks(a,x,u,g,h,clear,lift,flip=0,ga=g){
 pageStrokes(x).forEach(([p,q],i)=>split3(a,p,q,ramp(u,.05+i*.04,.12+i*.04)*clear,g,h,i<4?1.2:1));
 const A=arrowStrokes(x,flip),arrow=ramp(u,.35,.55)*clear;
 split3(a,A.shaft[0],A.shaft[1],arrow,ga,h,1.3);for(const [p,q] of A.heads)split3(a,p,q,arrow,ga,h,1.3);
 setLetter(a,A.mark,'?',Math.min(ramp(u,.5,.65),lift));
 line(a,at(x+.065,HG,HL.page.z),at(x+.065,HG,0),arrow,guide,.8);
}
function handoff(a){
 const t=a.turn+a.phase;if(t<2){opening(a,a.turn);return;}
 const close=prog(t,handEnd),clear=1-ramp(close,0,.45),bodyAmount=1-ramp(close,0,.4);
 strokeLine(a,t,2,handEnd,ladderPoint,HL.trailEnd-ladderPoint[0]);
 handOps.forEach((op,i)=>{const s=3+i,u=prog(t,s);
  if(op.kind==='step'){const g=goldShare(t,s);splitLine(a,at(op.to,HG-.035),at(op.to,HG+.035),ramp(u,.7,1)*clear,g,readerColor(op.r),1.2);}
  else if(op.kind==='reverse'){}
  else {
   // A stop's page and arrow are gold in their turn, ink while the next reader starts, then guide once it has walked on.
   const last=op.next===undefined,fadeAt=i===3?s+2:s+3,h=last?0:ramp(t,fadeAt,fadeAt+.3);
   const flipping=i===7,flip=flipping?ramp(t,11.1,11.35):0,ga=flipping?Math.max(goldShare(t,s),goldShare(t,11)):undefined;
   leaveMarks(a,op.at,u,last?(t<s?0:1):goldShare(t,s),h,clear,last?0:clamp((1-ramp(close,0,.25))*2-[3,7].indexOf(i)),flip,ga??(last?(t<s?0:1):goldShare(t,s)));
  }
 });
 for(let r=0;r<3;r++){const s=readerState(r,t);drawBody(a,HD.rigs[r],readerPoints(r,t),s.amount*bodyAmount,readerColor(r),HH);}
 const passes=[[6,0,1],[10,1,2],[15,2,-1]];
 for(const [s,from,to] of passes){
  if(t<s)continue;const u=prog(t,s);
  const A=readerHand(from,t),B=to<0?questionSpot:readerHand(to,t);
  const head=ramp(u,.35,.48),tail=to<0?ramp(t,16,16.25):ramp(t,s+1,s+1.25);
  if(head>tail&&clear>0)line(a,mix(A,B,tail),mix(A,B,head),1,gold,1);
 }
 // The question: a gold token with a "?" in it, in the hand, passed on, and at last set down at the end of the trail.
 const q=questionAt(t),grow=t<3?ramp(t,2.35,3):1;
 ring(a,q,HL.tokenR,grow*(1-ramp(close,.3,.45)),gold,1.3);
 setLetter(a,q,'?',Math.min(ramp(t,2.35,2.9),1-ramp(close,.28,.4)));
 // The hold: the trail goes on past the question, faintly, and a ring marks it waiting.
 const on=ramp(t,16,16.3)*clear;
 for(let k=0;k<3;k++){const x0=HL.trailEnd+.08+k*.035;line(a,at(x0,HG),at(x0+.02,HG),clamp(on*3-k),ink,1);}
 ring(a,questionSpot,.075,on,gold,1.2);
 const terms=r=>`Terms · source = the page · open move = the arrow · reader ${r} of 3`;
 const rule='A reader follows a question, then leaves a page (what it found) and an arrow (what to try next).';
 const say=(x,y,z)=>cap(a,x,y,z);
 if(t>=handEnd)say('Return to the point','The readers, pages, arrows and trail draw back.','Terms · three readers');
 else if(t<3)say('Reader 1 picks up the question (?) at the start of the trail',rule,terms(1));
 else if(t<16){const op=handOps[Math.floor(t-3)];
  if(op.kind==='step')say(op.r===2?(op.s===0?'Reader 3 turns again and goes on · step 1 of 3':`Reader 3 goes on · step ${op.s+1} of 3`):op.r===1?`Reader 2 follows the arrow · step ${op.s+1} of 3`:`Reader 1 follows the question · step ${op.s+1} of 3`,rule,`${terms(op.r+1)} · step ${op.r*3+op.s+1} of 9`);
  else if(op.kind==='reverse')say('Reader 3 reverses: it goes back over reader 2’s last step before going on','A reader may follow, reverse or repeat the one before; reader 3 picks up reader 2’s arrow and turns it back.',terms(3)+' · a reverse');
  else if(op.next===undefined)say('Reader 3 leaves its page and arrow, and sets the question down','No one is there to take it: this ends reader 3’s turn.',terms(3)+' · a handoff ends a turn');
  else say(`Reader ${op.r+1} leaves a page (found) and an arrow (try next), hands on the ?`,'A handoff ends one reader’s turn; that reader steps off the trail.',terms(op.r+1)+' · a handoff ends a turn');
 }else say('Still open: the question waits with a page and an arrow for the next reader','There is no winner. Three readers, nine steps, two handoffs, one step back.','Terms · source = the page · open move = the arrow');
}
const handoffStudy=common('glyph-to-handoff','From zero to a research handoff',18,'An alt of the ladder at its stroke: the stroke lies down and becomes the trail. A research turn as a relay: a reader follows a question (?), then leaves what it found (a page, the source) and what to try next (an arrow, the open move) and hands the question on; the next may follow, reverse or repeat. Three readers, three steps each, and the third reversing one step first, are choices. There is no winner: the trail goes on.',handoff);

// ---- Note trials: five keys, a six-beat candidate, a listener's yes, a replay checked beat for beat ----
const ND=gameData.notes;
export const notesLayout={keyX:-.80,keyW:.06,keyRise:.055,keyDrop:.03,lineEnd:.68,beatX:i=>-.50+i*.22,rowY:(row,k)=>row?-.22-.10*k:.60-.10*k,z:row=>row?-.15:.15,checkY:0,checkX:-.86,listener:at(.90,.06,.15),listenerH:.52,oval:{c:at(.05,.40,.15),rx:.66,ry:.27},keepAt:at(.05,.745,.15),yesAt:at(.84,.745,.15),countAt:at(.86,-.07,0)};
const NL=notesLayout,noteEnd=21;
export function keyDown(row,k,t){
 const s=row?14:7,beats=row?ND.replay:ND.beats;if(t<s)return 0;const i=Math.floor(t-s);
 const was=j=>j>=0&&j<6&&beats[j].includes(k)?1:0;
 if(i<6)return was(i-1)+(was(i)-was(i-1))*ramp(t-s-i,0,.3);
 if(row===0&&i===6)return was(5)*(1-ramp(t-s-6,0,.3));
 return row===0?0:was(5);
}
const noteGold=(row,i,t)=>row===1&&i===5?ramp(t,19,19.2):goldShare(t,(row?14:7)+i);
// A key is a cap on a short stem at the head of its line; pressed, the cap drops through the line.
export function keyCap(row,k,down){const y=NL.rowY(row,k)+NL.keyRise*(1-down)-NL.keyDrop*down,z=NL.z(row);return [at(NL.keyX-NL.keyW,y,z),at(NL.keyX+NL.keyW,y,z)];}
function drawKey(a,row,k,down,q,g){
 const y=NL.rowY(row,k),z=NL.z(row),[p0,p1]=keyCap(row,k,down);
 splitLine(a,mix(p0,p1,.5),p0,q,g,ink,1.6);splitLine(a,mix(p0,p1,.5),p1,q,g,ink,1.6);
 splitLine(a,at(NL.keyX,y,z),at(NL.keyX,p0[1],z),q,g,ink,1);
}
export const matchPath=i=>{const x=NL.beatX(i);return [at(x,NL.rowY(0,0)+.04,NL.z(0)),at(x,NL.rowY(0,4)-.04,NL.z(0)),at(x,NL.rowY(1,0)+.04,NL.z(1)),at(x,NL.rowY(1,4)-.04,NL.z(1))];};
function noteTrials(a){
 const t=a.turn+a.phase;if(t<2){opening(a,a.turn);return;}
 const close=prog(t,noteEnd),clear=1-ramp(close,0,.45),words=(1-ramp(close,0,.45))*14;
 strokeLine(a,t,2,noteEnd,at(NL.checkX,NL.checkY),NL.lineEnd-NL.checkX);
 for(let row=0;row<2;row++){
  const z=NL.z(row),s=row?14:7,beats=row?ND.replay:ND.beats;
  for(let k=0;k<5;k++){
   const q=prog(t,2+k)*clear,y=NL.rowY(row,k);
   line(a,at(NL.keyX-NL.keyW,y,z),at(NL.lineEnd,y,z),q,guide,.8);
   let g=0;for(let i=0;i<6;i++)if(beats[i].includes(k))g=Math.max(g,noteGold(row,i,t));
   drawKey(a,row,k,keyDown(row,k,t),q,g);
   ring(a,at(NL.keyX,y+NL.keyRise,z),.07,accent(t,2+k)*clear,gold,1.1);
   setLetter(a,at(NL.keyX-.13,y+.02,z),String(k+1),Math.min(ramp(t,2+k+row*.45,2.45+k+row*.45),clamp(words-(row*5+k))));
  }
  for(let i=0;i<6;i++){
   const u=prog(t,s+i),x=NL.beatX(i),g=noteGold(row,i,t);
   if(beats[i].length)for(const k of beats[i]){
    const y=NL.rowY(row,k),from=at(NL.keyX+NL.keyW,y,z),to=at(x,y,z);
    const head=ramp(u,.3,.75),tail=row===1&&i===5?ramp(close,0,.45):ramp(t,s+i+1,s+i+1.25);
    if(head>tail&&clear>0)line(a,mix(from,to,tail),mix(from,to,head),1,gold,1);
    splitDot(a,to,ramp(u,.7,.85)*clear,g,ink,3.4);
   }else splitRing(a,at(x,NL.rowY(row,2),z),.05,ramp(u,.3,.75)*clear,g,guide,1);
   if(row){
    // The match: a stroke joining this beat in the played sheet to the same beat in the replayed sheet, ticked at its middle.
    // It runs down the played column, through depth to the replayed sheet, and down the replayed column.
    // Only the join made this turn is gold; a finished join drops to guide ink.
    const g2=Math.max(g,ramp(t,19.85,20)),j=matchPath(i),grow=ramp(u,.72,.9)*clear,done=row===1&&i===5?0:t>=14+i+1?1-g:0;
    for(let n=0;n<3;n++)split3(a,j[n],j[n+1],clamp(grow*3-n),g,done,1);
    const tick=ramp(u,.88,1)*clear,cy=NL.checkY,A=at(x-.045,cy+.012),B=at(x-.015,cy-.032),C=at(x+.05,cy+.06);
    splitLine(a,A,B,Math.min(1,tick*2),g2,ink,1.4);splitLine(a,B,C,clamp(tick*2-1),g2,ink,1.4);
   }
  }
 }
 // The listener stands beside the played sheet: the question is asked at the sheet, the yes is said at the listener.
 const L=NL.listener,lp=bodyPoints('pythia',L,Math.PI,NL.listenerH,0);drawBody(a,'pythia',lp,ramp(t,7,7.4)*(1-ramp(close,0,.4)),ink,NL.listenerH);
 // "keep?" is asked of the whole sequence: the ring goes round all six beats at once, the word outside it with a stroke to it.
 const yes=prog(t,13)*clear,yg=t<14?1:1-ramp(t,14,14.25),O=NL.oval,ringU=ramp(yes,.05,.35);
 oval(a,O.c,O.rx,O.ry,ringU*yg,gold,1.15);oval(a,O.c,O.rx,O.ry,ringU*(1-yg),ink,1);
 const top=at(O.c[0],O.c[1]+O.ry,O.c[2]),side=at(O.c[0]+O.rx*Math.cos(.6),O.c[1]+O.ry*Math.sin(.6),O.c[2]);
 line(a,at(NL.keepAt[0],NL.keepAt[1]-.03,O.c[2]),top,ramp(yes,.3,.45),guide,.9);
 line(a,at(NL.yesAt[0]-.03,NL.yesAt[1]-.03,O.c[2]),side,ramp(yes,.7,.85),guide,.9);
 setLetter(a,at(-.62,.745,.15),'played',Math.min(prog(t,7),clamp(words-10)));
 setLetter(a,NL.keepAt,'keep?',Math.min(ramp(t,13.2,13.45),clamp(words-11)));
 setLetter(a,NL.yesAt,'yes',Math.min(ramp(t,13.5,13.75),clamp(words-12)));
 setLetter(a,NL.countAt,'6 of 6',Math.min(ramp(t,19.55,19.9),clamp(words-9.5)));
 setLetter(a,at(-.62,-.745,-.15),'replayed',Math.min(prog(t,14),clamp(words-13)));
 const keysOf=b=>b.length?(b.length>1?`keys ${b.map(k=>k+1).join(' and ')} go down together`:`key ${b[0]+1} goes down`):'a rest: no key goes down';
 const rule='Keys are up or down each beat; a yes saves the sequence; the replay must match it beat for beat.';
 if(t>=noteEnd)cap(a,'Return to the point','The rows, keys and listener draw back.','Terms · six beats');
 else if(t<7)cap(a,`Key ${Math.floor(t)-1} of 5 · each key heads a line in the played and the replayed sheet`,rule,'Terms · five keys');
 else if(t<13){const i=Math.floor(t-7);cap(a,`Played · beat ${i+1} of 6 · ${keysOf(ND.beats[i])}`,rule,'Terms · candidate sequence');}
 else if(t<14)cap(a,'The listener is asked “keep?” and says yes: the six beats are saved',rule,'Terms · saved');
 else if(t<20){const i=Math.floor(t-14);cap(a,`Replay · beat ${i+1} of 6 · ${keysOf(ND.replay[i])} · joined to beat ${i+1}: match`,rule,`Terms · ${i+1} of 6 ticked`);}
 else cap(a,'6 of 6 beats match · the saved sequence came back whole','The rest and the two-key beat came back too.','Terms · 6 of 6');
}
const noteStudy=common('glyph-to-note-trials','From zero to note trials',22,'An alt of the ladder at its stroke: the stroke lies down between the two sheets as the line the matches are ticked on. Five keys are up or down on each beat; a candidate is played, a listener says yes, it is saved, and after a handoff it is replayed and checked beat for beat. The six beats, with one rest and one two-key beat, are a choice.',noteTrials);
function keyMark(a,p,bit,q,length=.3){
 const theta=bit*Math.PI/2,tip=at(p[0]+length*Math.cos(theta),p[1]+length*Math.sin(theta));
 line(a,p,tip,q,ink,1.4);
 dot(a,tip,q*(1-bit),ink,3.2);ring(a,tip,Math.min(.028,length*.22),q*bit,ink,1.1);
}
function fiveKeys(a){
 const t=a.turn+a.phase,d=gameData.fingers;if(t<2){opening(a,a.turn);return;}
 const close=prog(t,17),clear=1-ramp(close,0,.6);strokeScene(a,t,17);
 const idx=Math.min(8,Math.max(0,Math.floor(t-7))), current=t>=7?d.counts[idx]:0,prev=t>=8?d.counts[idx-1]:0, phase=t>=7&&t<16?prog(t,7+idx):1;
 for(let k=0;k<5;k++){
  const p=at(layout.keyX(k),.02),before=(prev>>k)&1,after=(current>>k)&1, changed=[];
  for(let j=0;j<5;j++)if(((prev>>j)&1)!==((current>>j)&1))changed.push(j);
  const order=changed.indexOf(k),v=order<0?1:ramp(phase,order/changed.length,(order+1)/changed.length),bit=before+(after-before)*v;
  const q=prog(t,2+k)*clear;
  const keyGuide=Object.create(a);keyGuide.line=(p0,p1,c,w)=>a.line(p0,p1,bit<1?guide:c,w);
  keyMark(keyGuide,p,bit,q);
  // The flat stroke remains as a guide; the physical lever moves in y and z.
  line(a,p,at(p[0],p[1]+.3*bit,.3*(1-bit)*clear),q,ink,1.4);
  dot(a,at(p[0],p[1]+.3*bit,.3*(1-bit)*clear),q*(1-bit),ink,3.2);
  ring(a,p,.06,accent(t,2+k)*clear,gold,1.1);
  for(let j=1;j<d.counts.length;j++) {
   const mask=d.counts[j-1]^d.counts[j]; if(!((mask>>k)&1))continue;
   const changedKeys=Array.from({length:5},(_,z)=>z).filter(z=>(mask>>z)&1), order=changedKeys.indexOf(k);
   const reached=ramp(prog(t,7+j),order/changedKeys.length,(order+1)/changedKeys.length);
   ring(a,p,.075,accent(t,7+j)*reached*clear*(j===8?1-ramp(t,15.7,16):1),gold,1.3);
  }
  setLetter(a,at(p[0]+.10,-.20),String(2**k),Math.min(prog(t,2+k),clamp((1-ramp(close,0,.55))*6-k)));
 }
 // The current count is set through a closing and opening ring, once per count.
 if(t>=7){const changing=t<16?phase:1;
  if(changing<.5 && idx>0)setLetter(a,at(.86,-.17),String(prev),clear*(1-ramp(changing,0,.5)));
  else setLetter(a,at(.86,-.17),String(current),Math.min(ramp(changing,.5,1),clamp((1-ramp(close,0,.55))*6-5)));
  for(let j=0;j<d.counts.length;j++)ring(a,at(.86,-.17),.09,accent(t,7+j)*clear*(j===8?1-ramp(t,15.7,16):1),gold,1.2);
 }
 ring(a,at(.86,-.17),.14,prog(t,15)*clear,gold,1.2);
 if(t>=17)cap(a,'Return to the point','The keys and place values draw back.','Terms · five bits');
 else if(t<7)cap(a,`Key ${Math.floor(t)-1} of 5`,'Set a key and its place value.','Terms · up is 1; down is 0');
 else if(t<16)cap(a,`Count ${current} of 8`,current===0?'All five keys are down.':'In a carry, lower the old keys before raising the next.',`Terms · ${current.toString(2).padStart(5,'0')} · smallest place at left`);
 else cap(a,'Eight is shown on five keys','The fourth place is up; the lower three are down.','Terms · finish at 8');
}
const keysStudy=common('glyph-to-five-keys','From zero to five keys',18,'An alt of the ladder at its stroke, using five binary keys from the brief. Counting 0 to 8, with the smallest place on the left and raised meaning one, is a choice.',fiveKeys);


// ---- Always Blue: five people on a ground circle, one blue ball, one toss. The rule is not recovered ----
const BG=-.40,BR=.66,BH=.44,blueEnd=10;
const bAngle=i=>70*Math.PI/180-i*2*Math.PI/5;
export const ballPerson=i=>at(BR*Math.cos(bAngle(i)),BG,BR*Math.sin(bAngle(i)));
const bRig=i=>i%2?'pythia':'man';
const personPoints=i=>bodyPoints(bRig(i),ballPerson(i),bAngle(i)+Math.PI,BH,0);
export const ballHands=i=>handsOf(personPoints(i));
// The toss: five straight strokes from the thrower's hands to the catcher's, rising in y.
export function tossPoint(u){const p=ballHands(gameData.ball.toss[0]),q=ballHands(gameData.ball.toss[1]),m=mix(p,q,u);return at(m[0],m[1]+.48*4*u*(1-u),m[2]);}
function groundCircle(a,u){
 if(u<=0)return;
 for(let i=0;i<24;i++){const p=2*Math.PI*i/24,q=2*Math.PI*(i+1)/24;a.line(at(BR*u*Math.cos(p),BG,BR*u*Math.sin(p)),at(BR*u*Math.cos(q),BG,BR*u*Math.sin(q)),guide,.8);}
}
function alwaysBlue(a){
 const t=a.turn+a.phase,d=gameData.ball;if(t<1){ladderBase(a,0,a.phase);cap(a,'A point: an empty place to begin','The rule of this game is not recovered; only a group and a toss survive.','Terms · a ball game');return;}
 const close=prog(t,blueEnd),clear=1-ramp(close,0,.5),bodyAmount=1-ramp(close,0,.45);
 if(t<2||(t>=blueEnd&&close>=.5)){
  const amount=t<2?1-prog(t,1):ramp(close,.5,.7),v=Object.create(a);
  v.dot=(p,r,c,f)=>{if(amount>0)a.dot(p,r*amount,c,f);};v.ring=(p,r,c,w)=>{if(amount>0)a.ring(p,r*amount,c,w);};
  if(t>=blueEnd&&close>=.7)ladderBase(a,0,1-ramp(close,.7,1));else ladderBase(v,1,0);
 }
 groundCircle(a,prog(t,1)*clear);
 for(let i=0;i<d.players;i++){
  const pts=personPoints(i),grow=prog(t,1+i);
  drawBody(a,bRig(i),pts,grow*bodyAmount,ink,BH);
  ring(a,mix(pts[0],pts[21],grow),.05,accent(t,1+i)*clear,gold,1.1);
 }
 // The toss takes two turns: up to the top of the arc, then down into the catcher's hands.
 const u=.5*ramp(t,7,7.9)+.5*ramp(t,8,8.9);
 for(let i=0;i<5;i++)line(a,tossPoint(i/5),tossPoint((i+1)/5),clamp(u*5-i)*clear,ink,1);
 const x=Math.min(4,Math.floor(u*5)),ball=mix(tossPoint(x/5),tossPoint((x+1)/5),clamp(u*5-x));
 dot(a,ball,prog(t,6)*(1-ramp(close,.3,.5)),blue,5.2);
 ring(a,ball,.032,prog(t,6)*(1-ramp(close,.3,.5)),blue,1.4);
 ring(a,ball,.065,(t<9?ramp(t,6,6.4):1-ramp(t,9,9.25))*clear,gold,1.1);
 ring(a,ballHands(d.toss[1]),.10,ramp(t,9,9.3)*clear,gold,1.2);
 const rule='Not recovered: what the blue scores, and whether a drop ends play.';
 if(t>=blueEnd)cap(a,'Return to the point','The ball, the arc and the people draw back.','Terms · the rule is not recovered');
 else if(t<6)cap(a,`Person ${Math.floor(t)} of 5 stands on the ring · the rule of this game is not recovered`,'A ball game from a television comedy: a group, a toss, a chant during it.','Terms · what survives');
 else if(t<7)cap(a,'One ball, the blue one, is in the hands of the person at the front',rule,'Terms · one ball');
 else if(t<8)cap(a,'The blue ball is tossed across the ring: here it is at the top of its arc',rule,'Terms · one toss');
 else if(t<9)cap(a,'It comes down into the hands of the person at the back',rule,'Terms · one toss');
 else cap(a,'Caught across the ring · what that scores is not recovered',rule,'Terms · one toss, the rule not recovered');
}
const blueStudy=common('glyph-to-always-blue','From zero to Always Blue',11,'An alt of the ladder at its point. A ball game from a television comedy: what survives is a group, a toss with a chant during it, and a reaction to a drop. What the colour scores and whether a drop ends the match are not recovered, so the figure shows five people and one toss of the one blue ball, and no score.',alwaysBlue);
blueStudy.view=[.35,.40];
export const studies=[octaveStudy,handoffStudy,noteStudy,keysStudy,blueStudy];

// The state at each turn end is exported so the checker can compare replay to marks.
export function turnState(id,turn){
 const d=gameData;
 if(id==='glyph-to-octave-fold'){
  if(turn===20)return {kind:'return'};
  return {kind:'octave',degrees:Math.min(7,Math.max(0,turn)),fold:turn>=8,letters:Math.min(7,Math.max(0,turn-8)),octaves:Math.min(2,Math.max(0,turn-15)),tonic:turn>=18?'G':'C',finish:turn>=18};
 }
 if(id==='glyph-to-handoff'){
  if(turn<2)return {kind:'ladder'};
  if(turn===17)return {kind:'return'};
  const done=Math.min(13,Math.max(0,turn-2)),ops=handOps.slice(0,done);
  const steps=ops.filter(o=>o.kind==='step'),stops=ops.filter(o=>o.kind==='pass');
  const holder=turn<6?0:turn<10?1:turn<15?2:-1;
  return {kind:'handoff',readers:turn<6?1:turn<10?2:3,steps,stops,holder,reversed:turn>=11,finish:turn>=15};
 }
 if(id==='glyph-to-note-trials'){
  if(turn<2)return {kind:'ladder'};
  if(turn===21)return {kind:'return'};
  const keys=Math.min(5,Math.max(0,turn-1)),candidate=Math.min(6,Math.max(0,turn-6)),replay=Math.min(6,Math.max(0,turn-13));
  return {kind:'notes',keys,candidate,replay,accepted:turn>=13,finish:turn>=19};
 }
 if(id==='glyph-to-five-keys'){
  if(turn<2)return {kind:'ladder'};
  if(turn===17)return {kind:'return'};
  const keys=Math.min(5,Math.max(0,turn-1)),count=turn<7?null:d.fingers.counts[Math.min(8,turn-7)];
  return {kind:'keys',keys,count,finish:turn>=15};
 }
 if(id==='glyph-to-always-blue'){
  if(turn===0)return {kind:'ladder'};
  if(turn===10)return {kind:'return'};
  return {kind:'ball',people:Math.min(5,turn),ball:turn>=6?(turn===7?'top':turn>=8?d.ball.toss[1]:d.ball.toss[0]):null,arc:turn>=8,finish:turn>=9};
 }
 throw new Error(`unknown study: ${id}`);
}
