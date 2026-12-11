import { ladderBase, ladderBack, ladderOpening, mix, clamp, at, setLetter, gold, blue, ink, guide } from './glyph-ladder.js';
import { dancers, walkers } from './games-e-data.js';

export const gameData = {
  ring: { players: 6, quarters: [1,2,3,4], last: 5 },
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
function makeStudy({id,title,top,caps,scene,details,tf,point,basis,turnDuration}){
 const n=caps.length,period=top+n+1;
 const st={id,title:'From zero to '+title,group:'Games from zero',period,turnMs:2600,
  turnDuration:turnDuration||2600,animateStep:true,planar:false,view: id==='glyph-to-ring-game'?[.30,Math.asin(.5/1.3)]:id==='glyph-to-hopscotch'?[.30,.42]:id==='glyph-to-maypole'?[.35,.30]:[.35,.22],details,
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

// A slanted ring, drawn as 24 strokes so the figures can stand on its edge.
const ringCenter=P(0,-.35),ringRX=.65,ringRY=.25;
const ringAngles=[-.5504507448914084,.7306943226785914,1.5753078098208688,2.6579868236031867,3.575733343001665,4.7814982024172];
const ringXY=(i,quarter)=>P(ringCenter[0]+ringRX*Math.cos(ringAngles[i]+quarter*Math.PI/2),ringCenter[1],-ringRX*Math.sin(ringAngles[i]+quarter*Math.PI/2));
const ringHeight=(i,quarter)=>.36*(.85+.25*(1-Math.sin(ringAngles[i]+quarter*Math.PI/2))/2);
const ringCaps=[['An empty ring','The ring is the game’s own shape.'],['Set the middle player','One player stands in the middle.'],
 ...Array.from({length:6},(_,i)=>[`Set player ${i+1} of 6`,'The players stand with their feet on the ring.']),
 ...gameData.ring.quarters.map(i=>[`Quarter turn ${i} of 4`,'Follow the gold player once around the ring.']),
 ['All stoop, one after another','They stay down until the last player has stooped.'],['Everyone rises','The last player down stays gold.'],
 ['Player 6 goes to the middle','The gold player walks in; the middle player walks out.'],
 ['The last player is in the middle','The slowest player has taken the middle.']];
function ringState(t){
 const turns=clamp((t-8)/4)*4,swap=E(t,14),slot=ringXY(gameData.ring.last,turns);
 const centre=mix(ringCenter,slot,swap),exitYaw=Math.atan2(slot[2],slot[0]),step=t>=8&&t<12?12*frac(t):t>=14&&t<15?12*q(t,14):0;
 const weight=i=>{
  if(t<1)return 0;if(t<2)return i===0?E(t,1):0;
  if(t<8){const k=Math.min(5,Math.floor(t-2)),u=E(t,2+k);return i===k?1-u:i===k+1?u:0;}
  return i===6?1:0;
 };
 const bodies=[{which:'man',pos:centre,height:.36,sideView:true,spatialYaw:exitYaw*swap,growth:E(t,1),walk:t>=14&&t<15?step:0,goldWeight:weight(0)}];
 for(let i=0;i<6;i++){
  const pos=i===gameData.ring.last?mix(ringXY(i,turns),ringCenter,swap):ringXY(i,turns);
  const down=E(t,12+i/12,.45)*(1-E(t,13));
  bodies.push({which:i%2?'pythia':'man',pos,height:ringHeight(i,turns),sideView:true,spatialYaw:-Math.PI/2-ringAngles[i]-turns*Math.PI/2+(i===gameData.ring.last?(exitYaw+Math.PI-(-Math.PI/2-ringAngles[i]-turns*Math.PI/2))*swap:0),growth:E(t,2+i),crouch:down,goldWeight:weight(i+1),walk:t>=8&&t<12?step:i===gameData.ring.last&&t>=14&&t<15?step:0});
 }
 return {bodies,turns,swap};
}
function ringScene(a,t){
 const u=E(t,0);if(u<1)a.ring(P(0,0),.15*(1-u),gold,1.45);
 for(let i=0;i<24;i++){
  const point=k=>P(ringCenter[0]+ringRX*Math.cos(k*Math.PI/12),ringCenter[1],-ringRX*Math.sin(k*Math.PI/12));
  const p=mix(P(0,0),point(i),u),e=mix(P(0,0),point(i+1),u),v=E(t,1);
  segment(a,p,e,1-v,gold,.9);segment(a,p,e,v,guide,.9);
 }
 // Each quarter leaves six strokes on the ellipse until the next quarter.
 for(let k=0;k<4;k++){
  const amount=E(t,8+k)*(1-E(t,9+k));
  for(let j=0;j<6;j++){
   const from=ringAngles[5]+k*Math.PI/2+j*Math.PI/12,to=from+Math.PI/12;
   segment(a,P(ringCenter[0]+ringRX*Math.cos(from),ringCenter[1],-ringRX*Math.sin(from)),P(ringCenter[0]+ringRX*Math.cos(to),ringCenter[1],-ringRX*Math.sin(to)),amount,gold,1.1);
  }
 }
 const s=ringState(t);for(const body of [...s.bodies].sort((x,y)=>y.pos[1]-x.pos[1]))walker(a,body.which,body.pos,body);
}
const ringStudy=makeStudy({id:'glyph-to-ring-game',title:'ring around the rosey',top:0,caps:ringCaps,scene:ringScene,
 details:'An alt of the ladder’s empty ring, the game’s own shape. The brief records a ring, a stoop and the slowest player changing places. Six players and player six as slowest are choices; the joint pose makes the stoop.'});

// A tall narrow wall interrupts the seeker's sightline.
const screen={left:-.04,right:.04,bottom:-.55,top:.20};
const hideTf=p=>P(-.79+(p[1]+.52)*1.57/.87,-.55+(p[0]+.63)*.35);
const countPos=i=>P(-.97+i*.09,.16);
const hideCaps=[['Set the wall','The upright slab is between the players.'],['Mark the wall','Four cross strokes join the sides.'],
 ['Set the seeker','The seeker faces away, head bowed and hands at the face.'],['Set the hider','The hider starts on the far side.'],
 ...gameData.hide.count.map(i=>[`Count ${i} of 5`,'The seeker counts while the hider walks behind the wall.']),
 ['The seeker looks toward the wall','The wall stops the line of sight.'],['The wall is between them','The seeker cannot see through the wall.'],
 ['The seeker walks around the end','The path passes in front of the wall.'],
 ['Found','Past the wall, the sightline reaches the hider.'],
 ['The seeker joins the hider','The gold line and gold body show the find.'],
 ['The hider is found','The seeker has found the hider beyond the wall.']];
function hideState(t){
 let seeker=P(-.79,-.55);
 seeker=mix(seeker,P(-.24,-.65,.4),E(t,11));
 seeker=mix(seeker,P(.11,-.65,.4),E(t,12));
 seeker=mix(seeker,P(.55,-.55,0),E(t,13));
 const hider=mix(P(.78,-.55),P(.27,-.55),E(t,4,5));
 const seekBody={which:'man',pos:seeker,height:.50,growth:E(t,2),tint:ink,sideView:true,
  faceCover:1-E(t,9),facing:-Math.cos(Math.PI*E(t,9)),walk:t>=11&&t<14?12*frac(t):0};
 const hideBody={which:'pythia',pos:hider,height:.50,growth:E(t,3),tint:blue,sideView:true,
  facing:-1,walk:t>=4&&t<9?12*frac(t):0};
 const sp=walkerPoints('man',seeker,seekBody),hp=walkerPoints('pythia',hider,hideBody);
 const sightFrom=P(sp[20][0],sp[20][1]+.03),sightTo=P(hp[20][0],hp[20][1]+.03);
 const seeing=t>=12?smooth(q(sightFrom[0],screen.right,.08)):0;
 seekBody.goldWeight=E(t,2)*(1-E(t,3))+E(t,11)*(1-E(t,13));
 hideBody.goldWeight=E(t,3)*(1-E(t,9))+seeing;
 return {bodies:[seekBody,hideBody],counts:Math.floor(clamp((t-4)/5)*5+1e-7),sightFrom,sightTo,seeing};
}
function hideScene(a,t){
 const {left:l,right:r,bottom:b,top:h}=screen,u=E(t,0);
 const sides=[[P(l,b),P(l,h)],[P(l,h),P(r,h)],[P(r,h),P(r,b)],[P(r,b),P(l,b)]];
 sides.forEach(([p,e],i)=>{
  const g=clamp(u*4-i);for(const z of [-.25*u,.25*u]){
   const v=P(p[0],p[1],z),w=P(e[0],e[1],z);
   segment(a,v,w,g,ink,1.1);segment(a,v,w,g*(1-E(t,1)),gold,.9);
  }
 });
 for(const p of [P(l,b),P(l,h),P(r,b),P(r,h)])segment(a,P(p[0],p[1],-.25*u),P(p[0],p[1],.25*u),E(t,1),guide,.9);
 for(let i=1;i<=4;i++){
  const y=b+(h-b)*i/5,p=P(l,y),e=P(r,y),g=E(t,1);
  segment(a,p,e,g,guide,1);segment(a,p,e,g*(1-E(t,2)),gold,.9);
 }
 const s=hideState(t);for(const body of s.bodies)walker(a,body.which,body.pos,body);
 for(let i=0;i<5;i++){
  const p=countPos(i),u=E(t,4+i),end=i===4?11:5+i;
  dotGrow(a,p,3,ink,u);dotGrow(a,p,3,gold,u*(1-E(t,end)));
 }
 // Before the wall is passed, the sightline ends on its left face.
 if(s.sightFrom[0]<l){
  const f=(l-s.sightFrom[0])/(s.sightTo[0]-s.sightFrom[0]);
  const end=P(l,s.sightFrom[1]+(s.sightTo[1]-s.sightFrom[1])*clamp(f));
  segment(a,s.sightFrom,end,E(t,9),guide,.9);
 }
 if(s.seeing>0)segment(a,s.sightFrom,s.sightTo,s.seeing,gold,1.1);
}
const hideStudy=makeStudy({tf:hideTf,id:'glyph-to-hide-and-seek',title:'hide and seek',top:2,caps:hideCaps,scene:hideScene,
 details:'An alt of the ladder at the stroke, with two ends for the players. The record names the players and environment but no rule is recovered; counting to five, hiding and finding are the common form chosen here. A wall blocks the sightline.'});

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
const pythiaBody={which:'pythia',pos:P(0,-.30),height:.60};
const pythiaHip=walkerPoints('pythia',pythiaBody.pos,pythiaBody)[0];
const pythiaTf=p=>P(p[0]+.63,p[1]+.52+pythiaHip[1]);
const pythiaCaps=[['A Pythia stands','The Pythian festival recurred at Delphi and included music.','Terms · the contest rule is not recovered'],['The Pythia stands at Delphi','The contest, entrants, performance and judging are not identified.','Terms · no rule recovered']];
function pythiaScene(a,t){
 const u=E(t,0,.25);if(u<1)a.ring(pythiaHip,.063*(1-u),gold,1.35);
 a.dot(pythiaHip,5.2-3.6*u,gold,true);
 walker(a,'pythia',pythiaBody.pos,{...pythiaBody,growth:E(t,.25,.75),goldWeight:E(t,.25,.75)});
}
const pythiaStudy=makeStudy({tf:pythiaTf,point:true,id:'glyph-to-pythian-games',title:'the Pythian Games',top:1,caps:pythiaCaps,scene:pythiaScene,
 details:'An alt of the ladder at the point, with a standing Pythia walker. The brief preserves a recurring festival and music at Delphi; no specific contest, entrants, performance, judging or rule is recovered.'});
export const studies=[ringStudy,hideStudy,hopStudy,poleStudy,dancerStudy,pythiaStudy];

// End-of-turn states are exported for the independent stage-mark replay.
// They include the exact hip joints that the renderer must put on the stage.
const specs={
 'glyph-to-ring-game':{top:0,caps:ringCaps,state:ringState},
 'glyph-to-hide-and-seek':{top:2,caps:hideCaps,state:hideState},
 'glyph-to-hopscotch':{top:7,caps:hopCaps,state:hopState},
 'glyph-to-maypole':{top:2,caps:poleCaps,state:poleState},
 'glyph-to-two-dancers':{top:1,caps:dancerCaps,state:dancerState},
 'glyph-to-pythian-games':{top:1,caps:pythiaCaps,state:t=>({bodies:[{...pythiaBody,growth:E(t,0)}]})},
};
export function turnState(id,turn){
 const spec=specs[id],n=spec.caps.length;
 if(turn<spec.top)return {kind:'opening'};
 if(turn>=spec.top+n)return {kind:'fold'};
 const t=turn-spec.top+1,s=spec.state(t);
 if(s.bodies){s.skeletons=s.bodies.filter(b=>b.growth>0).map(b=>({which:b.which,points:walkerPoints(b.which,b.pos,b),color:b.tint||ink,clipBelow:b.clipBelow??-Infinity,goldWeight:b.goldWeight||0,height:b.height||.5}));s.hips=s.skeletons.map(b=>({point:b.points[0],color:b.color}));}
 if(id==='glyph-to-two-dancers')s.dancerHips=t>0?[s.female[0],s.male[0]]:[];
 return {kind:'game',time:t,...s};
}
export const turnStates=Object.fromEntries(studies.map(st=>[st.id,Array.from({length:st.period},(_,turn)=>turnState(st.id,turn))]));
