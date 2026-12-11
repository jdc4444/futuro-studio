import { walkers } from './games-f-data.js';
import { ladderBase, ladderBack, setLetter, ladderOpening, mix, at, ramp, clamp, gold, blue, ink, guide } from './glyph-ladder.js';

export const gameData = {
  octave: { degree:3, semitones:4, baseHz:261.63, offsets:[0,1,2], names:['Do','Re','Mi','Fa','Sol','La','Ti','Do'], initials:['D','R','M','F','S','L','T'], lettersC:['C','D','E','F','G','A','B'] },
  handoff: { ground:-.40, starts:[-.86,-.24,.38], paths:[[-.86,-.68,-.50,-.32],[-.24,-.06,.12,.30],[.12,.26,.44,.62]], reverse:[.38,.12], rigs:['man','pythia','man'] },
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

const handOps=[
 ...[0,1,2].map(s=>({kind:'step',r:0,s,from:gameData.handoff.paths[0][s],to:gameData.handoff.paths[0][s+1]})),{kind:'pass',r:0,at:-.32,next:-.24},
 ...[0,1,2].map(s=>({kind:'step',r:1,s,from:gameData.handoff.paths[1][s],to:gameData.handoff.paths[1][s+1]})),{kind:'pass',r:1,at:.30,next:.38},
 {kind:'reverse',r:2,from:.38,to:.12},
 ...[0,1,2].map(s=>({kind:'step',r:2,s,from:gameData.handoff.paths[2][s],to:gameData.handoff.paths[2][s+1]})),{kind:'pass',r:2,at:.62},
];
export const handoffOps=handOps;
const readerColor=r=>r===1?blue:ink;
// The rigs walk in place in metres. Forward depth is projected into stage x.
export function walkerPose(reader,x,cycle=0,direction=1,space=1){
 const name=gameData.handoff.rigs[reader],rig=walkers[name],n=rig.frames.length;
 const c=((cycle%1)+1)%1*n,i=Math.floor(c),q=c-i,frame=rig.frames[i].map((p,k)=>mix(p,rig.frames[(i+1)%n][k],q));
 const hip=frame[0],ys=frame.map(p=>p[1]),low=Math.min(...ys),high=Math.max(...ys),scale=.42/(high-low),ground=gameData.handoff.ground;
 return frame.map(p=>at(x+direction*((p[2]-hip[2])+.25*(p[0]-hip[0]))*scale,ground+(p[1]-low)*scale,space*([.2,0,-.2][reader]+(p[0]-hip[0])*scale)));
}
function body(a,reader,x,cycle,direction,amount,space){
 if(amount<=0)return;
 const rig=walkers[gameData.handoff.rigs[reader]],points=walkerPose(reader,x,cycle,direction,space),hip=points[0],c=readerColor(reader);
 const pts=points.map(p=>mix(hip,p,amount));
 for(const [i,j] of rig.bones)line(a,pts[i],pts[j],1,c,.9);
 for(const p of pts)dot(a,p,amount,c,1.6);
 ring(a,pts[21],.022,amount,c,.9);
}
function handoff(a){
 const t=a.turn+a.phase,d=gameData.handoff;if(t<2){opening(a,a.turn);return;}
 const close=prog(t,17),clear=1-ramp(close,0,.55);
 if(t<3)heldStroke(a,ramp(t,2,2.35));else strokeScene(a,t,17);
 const ground=d.ground,space=prog(t,2)*clear;line(a,at(-.94,ground),at(.94,ground),prog(t,2)*clear,guide,1);
 let reader=0,x=d.starts[0],cycle=0,direction=1,transfer=null;
 for(let i=0;i<handOps.length;i++){
  const op=handOps[i],start=3+i,u=prog(t,start);
  if(op.kind==='step'){
   line(a,depth(at(op.to,ground-.025),[.2,0,-.2][op.r]*space),depth(at(op.to,ground+.025),[.2,0,-.2][op.r]*space),u*clear,ink,1);
   line(a,at(op.to,ground),depth(at(op.to,ground),[.2,0,-.2][op.r]*space),u*clear,guide,.8);
   if(t>=start){reader=op.r;x=op.from+(op.to-op.from)*u;cycle=(u>=1?0:u);direction=1;transfer=null;}
  }else if(op.kind==='reverse'){
   const q=accent(t,start)*clear,tip=depth(at(op.to,ground+.045),-.2*space);
   line(a,tip,at(tip[0]+.045,tip[1]+.027,tip[2]),q,gold,1);
   line(a,tip,at(tip[0]+.045,tip[1]-.027,tip[2]),q,gold,1);
   if(t>=start){reader=2;x=op.from+(op.to-op.from)*u;cycle=u>=1?0:u;direction=1-2*ramp(u,0,.14)+2*ramp(u,.86,1);transfer=null;}
  }else{
   const z=[.2,0,-.2][op.r]*space,source=at(op.at-.035,ground-.075,z),p=at(op.at+.025,ground-.075,z),q=at(op.at+.13,ground-.075,z);
   ring(a,source,.032,ramp(u,0,.38)*clear,ink,1);line(a,p,q,ramp(u,.1,.45)*clear,ink,1);
   if(t>=start){reader=op.r;x=op.at;cycle=0;direction=1;transfer=op.next===undefined?null:{old:op.r,next:op.r+1,oldX:op.at,nextX:op.next,u};}
  }
 }
 const headHand=(r,xx,cyc,dir)=>walkerPose(r,xx,cyc,dir,space)[19];
 let question;
 if(transfer){
  const u=transfer.u,from=headHand(transfer.old,transfer.oldX,0,1),to=headHand(transfer.next,transfer.nextX,0,1),pass=ramp(u,.48,.78);
  body(a,transfer.old,transfer.oldX,0,1,(1-ramp(u,.70,1))*clear,space);
  body(a,transfer.next,transfer.nextX,0,1,ramp(u,.20,.55)*clear,space);
  question=mix(from,to,pass);
  const tail=mix(from,to,ramp(u,.72,.95));line(a,tail,question,clear,gold,1);
 }else{
  const grow=t<3?prog(t,2):1;body(a,reader,x,cycle,direction,grow*clear,space);
  const hand=headHand(reader,x,cycle,direction),hip=walkerPose(reader,x,cycle,direction,space)[0];question=mix(hip,hand,grow);
 }
 dot(a,question,(t<3?ramp(t,2.35,3):1)*clear*(1-ramp(close,.35,.45)),gold,4);
 const labels=(1-ramp(close,0,.5))*2;
 setLetter(a,at(-.52,-.62),'source',Math.min(ramp(t,6,6.42),clamp(labels)));
 setLetter(a,at(-.10,-.62),'open move',Math.min(ramp(t,6.5,7),clamp(labels-1)));
 if(t>=17)cap(a,'Return to the point','The trail, readers and marks draw back.','Terms · three readers');
 else if(t<3)cap(a,'Reader 1 begins the question','The reader and the ground line grow from the ladder.','Terms · reader 1 of 3');
 else if(t<16){const op=handOps[Math.floor(t-3)];
  if(op.kind==='step')cap(a,`Reader ${op.r+1} · step ${op.s+1} of 3`,'A tick marks each step; the gold dot is the question.',`Terms · reader ${op.r+1} of 3`);
  else if(op.kind==='reverse')cap(a,'Reader 3 · one step back','The third reader walks back along the second reader’s last step.','Terms · reverse');
  else cap(a,`Reader ${op.r+1} · handoff`,op.next===undefined?'Leave a source and open move for whoever comes next.':'Leave a source and open move; pass the question to the next reader.',`Terms · ${op.r+1} of 3 readers`);
 }else cap(a,'Three readers, nine steps, the trail goes on','Each reader leaves a source and an open move.','Terms · three readers');
}
const handoffStudy=common('glyph-to-handoff','From zero to a research handoff',18,'An alt of the ladder at its stroke. Three rigged readers pass a question, leaving source and open move; unlike seed-handoff, this follows a research trail.',handoff);

function noteTrials(a){
 const t=a.turn+a.phase,d=gameData.notes;if(t<2){opening(a,a.turn);return;}
 const close=prog(t,21),clear=1-ramp(close,0,.55),space=prog(t,2)*clear;strokeScene(a,t,21);
 let vals=[],old=[],u=0;
 if(t>=7&&t<13){const i=Math.floor(t-7);vals=d.beats[i];old=i?d.beats[i-1]:[];u=prog(t,7+i);}
 else if(t>=13&&t<14){vals=old=d.beats[5];}
 else if(t>=14&&t<20){const i=Math.floor(t-14);vals=d.replay[i];old=i?d.replay[i-1]:d.beats[5];u=prog(t,14+i);}
 else if(t>=20){vals=old=d.beats[5];}
 for(let k=0;k<5;k++){
  const q=prog(t,2+k)*clear,y=layout.noteY(0,k),p=at(-.86,y),v=(old.includes(k)?1:0)+((vals.includes(k)?1:0)-(old.includes(k)?1:0))*u;
  keyMark(a,p,1-v,q,.07);
  for(let row=0;row<2;row++){const yy=layout.noteY(row,k),z=(row?-.15:.15)*space;line(a,at(-.86,yy,0),at(-.86,yy,z),q,guide,.8);line(a,at(-.86,yy,z),at(.91,yy,z),q,guide,.8);}
  ring(a,p,.045,accent(t,2+k)*clear,gold);
 }
 for(let row=0;row<2;row++)for(let i=0;i<6;i++){
  const start=(row?14:7)+i,q=prog(t,start)*clear,beat=(row?d.replay:d.beats)[i],x=layout.noteX(i),z=(row?-.15:.15)*space;
  const settling=row===1&&i===5?ramp(t,start+.75,start+1):ramp(t,start+1,start+1.25);
  if(beat.length)for(const k of beat){const pos=at(x,layout.noteY(row,k),z);dot(a,pos,q*(1-settling),gold,3.2);dot(a,pos,q*settling,ink,3.2);}
  else ring(a,at(x,layout.noteY(row,2),z),.05,q,guide);
  // Every laid column, including a rest, remains gold at the turn end.
  ring(a,at(x,layout.noteY(row,2),z),.065,accent(t,start)*clear*(row===1&&i===5?1-ramp(t,19.75,20):1),gold,1.2);
  if(row){const tick=prog(t,start)*clear, p=at(x-.020,-.032),q1=at(x-.005,-.047),q2=at(x+.023,-.019);
   line(a,p,q1,Math.min(1,tick*2),gold,1.3);line(a,q1,q2,clamp(tick*2-1),gold,1.3);
   line(a,depth(q1,.15*space),depth(q1,-.15*space),tick,gold,1.3);
  }
 }
 const yes=prog(t,13)*clear, yGold=t<14?1:1-ramp(t,14,14.25);
 oval(a,at(.24,.41,.15*space),.78,.35,yes*yGold,gold,1.15);oval(a,at(.24,.41,.15*space),.78,.35,yes*(1-yGold),ink,1);
 const labels=(1-ramp(close,0,.5))*3;
 setLetter(a,at(-.69,.70,.15*space),'played',Math.min(prog(t,7),clamp(labels)));
 setLetter(a,at(.88,.72,.15*space),'yes',Math.min(prog(t,13),clamp(labels-1)));
 setLetter(a,at(-.69,-.70,-.15*space),'replayed',Math.min(prog(t,14),clamp(labels-2)));
 ring(a,at(.84,-.032),.10,prog(t,19)*clear,gold,1.3);
 if(t>=21)cap(a,'Return to the point','The rows and keys draw back.','Terms · six beats');
 else if(t<7)cap(a,`Key ${Math.floor(t)-1} of 5`,'Each key gets one line in each row.','Terms · five keys');
 else if(t<13){const i=Math.floor(t-7);cap(a,`Candidate · beat ${i+1} of 6${!d.beats[i].length?' · rest':''}`,'A dot on a key line means that key is down.','Terms · candidate');}
 else if(t<14)cap(a,'The listener says yes','The ring encloses the accepted sequence.','Terms · saved');
 else if(t<20){const i=Math.floor(t-14);cap(a,`Replay · beat ${i+1} of 6${!d.replay[i].length?' · rest':''}`,'A tick joins each replay column to its match.','Terms · replay after handoff');}
 else cap(a,'6 of 6 beats match','The restored sequence includes the rest and the chord.','Terms · 6 of 6');
}
const noteStudy=common('glyph-to-note-trials','From zero to note trials',22,'An alt of the ladder at its stroke. The brief gives five keys and listener acceptance; this chosen six-beat sequence includes a rest and simultaneous keys.',noteTrials);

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

const ballCenter=at(0,-.08,0),ballRx=.78,ballRy=.52,ballAngle=Math.atan2(-.44/ballRy,-.63/ballRx);
export const ballPerson=i=>at(ballCenter[0]+ballRx*Math.cos(ballAngle-i*2*Math.PI/5),ballCenter[1],ballRx*Math.sin(ballAngle-i*2*Math.PI/5));
const ballPoint=i=>mix(ballPerson(i),ballCenter,.17);
function groundCircle(a,u){
 if(u<=0)return;
 for(let i=0;i<24;i++){const p=2*Math.PI*i/24,q=2*Math.PI*(i+1)/24;a.line(at(ballRx*u*Math.cos(p),ballCenter[1],ballRx*u*Math.sin(p)),at(ballRx*u*Math.cos(q),ballCenter[1],ballRx*u*Math.sin(q)),guide,.8);}
}
function trajectory(u){const p=ballPoint(gameData.ball.toss[0]),q=ballPoint(gameData.ball.toss[1]),control=at(-.07,.63,0);return at(...p.map((v,i)=>(1-u)*(1-u)*v+2*(1-u)*u*control[i]+u*u*q[i]));}
function flight(u){const x=Math.min(4,Math.floor(u*5)),r=clamp(u*5-x);return mix(trajectory(x/5),trajectory((x+1)/5),r);}
function alwaysBlue(a){
 const t=a.turn+a.phase,d=gameData.ball;if(t<1){ladderBase(a,0,a.phase);cap(a,'The point appears','The ladder begins at an empty place.','Terms · a ball game');return;}
 const close=prog(t,9),clear=1-ramp(close,0,.5),lift=1-prog(t,1);
 if(t<2||(t>=9&&close>=.5)){
  const amount=t<2?lift:ramp(close,.5,.7),v=Object.create(a);
  v.dot=(p,r,c,f)=>{if(amount>0)a.dot(p,r*amount,c,f);};v.ring=(p,r,c,w)=>{if(amount>0)a.ring(p,r*amount,c,w);};
  if(t>=9&&close>=.7)ladderBase(a,0,1-ramp(close,.7,1));else ladderBase(v,1,0);
 }
 // All game depth folds into the front plane as the figure returns to the point.
 const v=Object.create(a),flat=p=>depth(p,(p[2]||0)*clear);
 v.line=(p,q,c,w)=>a.line(flat(p),flat(q),c,w);v.dot=(p,r,c,f)=>a.dot(flat(p),r,c,f);v.ring=(p,r,c,w)=>a.ring(flat(p),r,c,w);
 groundCircle(v,prog(t,1)*clear);
 for(let i=0;i<d.players;i++){const original=ballPerson(i),p=depth(original,original[2]*prog(t,1+i));dot(v,p,prog(t,1+i)*clear,ink,5.2);ring(v,p,.06,accent(t,1+i)*clear,gold,1.1);}
 const u=prog(t,7), arc=u*5;
 for(let i=0;i<5;i++)line(v,trajectory(i/5),trajectory((i+1)/5),clamp(arc-i)*clear,ink,1);
 const ball=flight(u);dot(v,ball,prog(t,6)*clear,blue,4.5);
 ring(v,ballPerson(d.toss[0]),.07,prog(t,7)*clear,ink,1);
 ring(v,ballPerson(d.toss[1]),.07,ramp(t,7.5,8)*clear,ink,1);
 ring(v,ball,.062,accent(t,6)*clear,gold,1.1);
 ring(v,ballPoint(d.toss[1]),.13,ramp(t,7.5,8)*clear,gold,1.2);
 if(t>=9)cap(a,'Return to the point','The ball, arc and people draw back.','Terms · the rule is not recovered');
 else if(t<6)cap(a,`Person ${Math.floor(t)} of 5 joins the ring`,'Five people stand ready for a toss.','Terms · the rule is not recovered');
 else if(t<7)cap(a,'A blue ball appears','The ball is separate from the thrower.','Terms · the rule is not recovered');
 else if(t<8)cap(a,'One toss across the ring','The blue ball flies along the drawn arc.','Terms · the rule is not recovered');
 else cap(a,'The ball reaches the catcher','Colour scoring and whether a drop ends play are not recovered.','Terms · the rule is not recovered');
}
const blueStudy=common('glyph-to-always-blue','From zero to Always Blue',10,'An alt of the ladder at its point. The brief preserves a group and a toss; colour scoring and whether a drop ends play are not recovered.',alwaysBlue);
blueStudy.view=[.35,.30];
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
  const done=Math.min(13,Math.max(0,turn-2));let x=d.handoff.starts[0],reader=0;const steps=[],handoffs=[];
  for(const op of handOps.slice(0,done)){
   if(op.kind==='step'){steps.push(op);x=op.to;reader=op.r;}
   else if(op.kind==='pass'){handoffs.push(op);x=op.next??op.at;reader=Math.min(2,op.r+1);}
   else {x=op.to;reader=2;}
  }
  return {kind:'handoff',reader,x,steps,handoffs,finish:turn>=15,reverse:turn===11};
 }
 if(id==='glyph-to-note-trials'){
  if(turn<2)return {kind:'ladder'};
  if(turn===21)return {kind:'return'};
  const keys=Math.min(5,Math.max(0,turn-1)),candidate=Math.min(6,Math.max(0,turn-6)),replay=Math.min(6,Math.max(0,turn-13));
  const down=turn<7?[]:turn<13?d.notes.beats[turn-7]:turn<14?d.notes.beats[5]:turn<20?d.notes.replay[turn-14]:d.notes.replay[5];
  return {kind:'notes',keys,candidate,replay,down,accepted:turn>=13,finish:turn>=19};
 }
 if(id==='glyph-to-five-keys'){
  if(turn<2)return {kind:'ladder'};
  if(turn===17)return {kind:'return'};
  const keys=Math.min(5,Math.max(0,turn-1)),count=turn<7?null:d.fingers.counts[Math.min(8,turn-7)];
  return {kind:'keys',keys,count,finish:turn>=15};
 }
 if(id==='glyph-to-always-blue'){
  if(turn===0)return {kind:'ladder'};
  if(turn===9)return {kind:'return'};
  return {kind:'ball',people:Math.min(5,turn),ball:turn>=6?(turn>=7?d.ball.toss[1]:d.ball.toss[0]):null,arc:turn>=7,finish:turn>=7};
 }
 throw new Error(`unknown study: ${id}`);
}
