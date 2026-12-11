import { ladderBase, ladderBack, ladderOpening, setLetter, corner, mix, ramp, clamp, span, at, gold, blue, ink, guide } from './glyph-ladder.js';

// Data and small rule engines are shared by the drawing and check_rules.mjs.
export const binaryMoves = [0,0,0,0,0,1,1,2];
export const hanoiMoves = [[0,2],[0,1],[2,1],[0,2],[1,0],[1,2],[0,2]];
export const crossings = ['G',null,'W','G','C',null,'G'];
export const riverNames = ['F','W','G','C'];
export const pebbles = 3;
export function searchTchoukaillon(total=6, pits=6) {
  let checked=0;
  const solve = (board) => {
    if (board.every(x => x===0)) return [];
    for (let i=0;i<board.length;i++) if (board[i]===i+1) {
      const next=board.slice(); next[i]=0;
      for(let j=i-1;j>=0;j--) next[j]++;
      const tail=solve(next); if(tail) return [i,...tail];
    }
    return null;
  };
  function visit(i,left,b) {
    if (i===pits) {
      if(left) return null;
      checked++; const moves=solve(b);
      return moves && moves.length>=3 ? {board:b.slice(),moves,checked} : null;
    }
    for(let n=0;n<=left;n++){b.push(n);const hit=visit(i+1,left-n,b);b.pop();if(hit)return hit;}
    return null;
  }
  return visit(0,total,[]);
}
export const tchoukaillon = searchTchoukaillon();
export const omwesoStart = Array(32).fill(4);
export function omwesoPasses(start=0) {
  const b=omwesoStart.slice(0,16), passes=[]; let pit=start;
  for(let guard=0;guard<200;guard++) {
    const count=b[pit]; b[pit]=0; const path=[];
    for(let k=0;k<count;k++){pit=(pit+1)%16;path.push(pit);b[pit]++;}
    const occupied=b[pit]>1; passes.push({source: (path[0]+15)%16, path, occupied});
    if(!occupied) return passes;
  }
  throw Error('Omweso turn did not end');
}
export const omweso = omwesoPasses();

const cap=(a,x,y,z)=>a.caption(`${x}\n${y}\n${z}`);
const common={group:'Games from zero',turnMs:2600,turnDuration:2600,animateStep:true,planar:false,view:[0.35,0.22]};
const open=(a,top)=>{if(a.turn<top){ladderBase(a,a.turn,a.phase);const c=ladderOpening[a.turn]||['A square','Close the fourth side of the square.'];cap(a,c[0],c[1],'Terms · the ladder');return true;}return false;};
const dot=(a,p,r,c=ink)=>{if(r>0.01)a.dot(p,r,c,true);};
const ring=(a,p,r,c=guide,w=1)=>{if(r>0.0002)a.ring(p,r,c,w);};
const line=(a,p,q,u=1,c=guide,w=1)=>{if(u>0.0001)a.line(p,mix(p,q,clamp(u)),c,w);};
const shine=(a,p,r,u)=>ring(a,p,r*clamp(u),gold,1.4);
// A surface circle stays on the xy plane when the camera turns.
function surfaceRing(a,p,r,c=guide,w=1){if(r<=.0002)return;for(let k=0;k<16;k++){const x=2*Math.PI*k/16,y=2*Math.PI*(k+1)/16;a.line(at(p[0]+r*Math.cos(x),p[1]+r*Math.sin(x),p[2]||0),at(p[0]+r*Math.cos(y),p[1]+r*Math.sin(y),p[2]||0),c,w);}}
const surfaceShine=(a,p,r,u)=>surfaceRing(a,p,r*clamp(u),gold,1.4);
function depthLayer(a,g){const b=Object.create(a),pt=p=>at(p[0],p[1],(p[2]||0)*g);b.line=(p,q,c,w)=>a.line(pt(p),pt(q),c,w);b.dot=(p,r,c,f)=>a.dot(pt(p),r,c,f);b.ring=(p,r,c,w)=>a.ring(pt(p),r,c,w);b.label=(p,t)=>a.label(pt(p),t);return b;}

const prevQ=ph=>1-span(ph,0,0.15);
const nextQ=ph=>span(ph,0.7,1);
const closeQ=ph=>1-span(ph,0,0.4);
const endBack=(a,top)=>{if(a.phase>=0.4){ladderBack(a,span(a.phase,0.4,1),top);return true;}return false;};
const makeStudy=(id,title,period,details,draw)=>({...common,id:'glyph-to-'+id,title:'From zero to '+title,period,details,draw});
const setupSeeds=counts=>counts.flatMap((n,pit)=>Array.from({length:n},(_,slot)=>({pit,slot})));
function sowEvents(initial,passes){const seeds=initial.map(x=>({...x})),events=[];for(const pass of passes){const ids=seeds.map((s,i)=>s.pit===pass.source?i:-1).filter(i=>i>=0).sort((i,j)=>seeds[i].slot-seeds[j].slot);if(ids.length!==pass.path.length)throw Error('sow mismatch');for(let k=0;k<ids.length;k++){const id=ids[k],from={...seeds[id]},pit=pass.path[k],used=new Set(seeds.filter((s,j)=>j!==id&&s.pit===pit).map(s=>s.slot));let slot=0;while(used.has(slot))slot++;const to={pit,slot};seeds[id]=to;events.push({id,from,to});}}return events;}
function sowFrame(initial,events,u){const s=initial.map(x=>({...x})),x=clamp(u)*events.length,n=Math.min(events.length,Math.floor(x));for(let i=0;i<n;i++)s[events[i].id]={...events[i].to};return {s,event:n<events.length?events[n]:null,u:n<events.length?x-n:0};}
function passEvents(initial,passes){const all=sowEvents(initial,passes),out=[];let offset=0;for(const p of passes){out.push(all.slice(offset,offset+p.path.length));offset+=p.path.length;}return {all,out};}
const countsOf=(seeds,n)=>{const b=Array(n).fill(0);seeds.forEach(s=>b[s.pit]++);return b;};
const posSeeds=(initial,events)=>sowFrame(initial,events,1).s;

// Binary places and seed IDs are the same data that the drawing uses.
const binaryStates=(()=>{let b=Array.from({length:11},(_,i)=>({id:i,pit:0,slot:i})),next=11;const out=[b.map(x=>({...x}))],changes=[];for(const pit of binaryMoves){const ids=b.filter(x=>x.pit===pit).slice(-2);b=b.filter(x=>!ids.includes(x));let slot=0;while(b.some(x=>x.pit===pit+1&&x.slot===slot))slot++;const add={id:next++,pit:pit+1,slot};changes.push({ids,add});b.push(add);out.push(b.map(x=>({...x})));}return {out,changes};})();
const bp=p=>at(0.69-p*0.46,0.12,p*.12);
const bs=(pit,slot)=>{const p=bp(pit);return at(p[0]+((slot%4)-1.5)*0.052,p[1]+(Math.floor(slot/4)-1)*0.052,p[2]);};
const binaryEnd=Array.from({length:8},(_,i)=>countsOf(binaryStates.out[i+1],4));
const binaryKey=g=>p=>mix(p,at(-0.72+p[0]*0.20,0.55+p[1]*0.20,p[2]),g);
function drawBinary(a){const top=2,first=3,read=11,hold=15,last=16,t=a.turn,ph=a.phase;if(open(a,top))return;const back=t===last;if(back&&endBack(a,top)){cap(a,'Back to the point','The pits and seeds return.','Terms · eleven');return;}
 const g=t===top?ph:back?closeQ(ph):1;ladderBase(a,top,0,binaryKey(g));a=depthLayer(a,g);for(let i=0;i<4;i++)surfaceRing(a,bp(i),0.14*clamp(g*4-i));for(let i=0;i<3;i++){const lo=bp(i),hi=bp(i+1),x=(lo[0]+hi[0])/2;line(a,at(x,lo[1],lo[2]),at(x,lo[1],hi[2]),g,guide,.8);}
 for(let i=0;i<4;i++){const p=bp(3-i),q=t===top?clamp(ph*4-i):back?clamp((1-span(ph,0.2,0.4))*4-i):1;setLetter(a,at(p[0],p[1]-0.25,p[2]),['8','4','2','1'][i],q);}
 const step=t>=first&&t<read?t-first:-1,idx=step<0?(t>=read?8:0):step,state=binaryStates.out[idx],change=step>=0?binaryStates.changes[step]:null;
 state.forEach((s,i)=>{const moving=change?.ids.some(x=>x.id===s.id),u=moving?span(ph,0.12,0.62):0,rim=moving?at(bp(s.pit+1)[0]+0.14,bp(s.pit+1)[1],bp(s.pit+1)[2]):null,p=moving?mix(bs(s.pit,s.slot),rim,u):bs(s.pit,s.slot);const r=3*(moving?1-span(ph,0.62,0.74):1)*clamp(g*state.length-i);dot(a,p,r);if(moving&&r>0.01)dot(a,p,r*span(ph,0,0.1),gold);});
 if(change){const rim=at(bp(change.add.pit)[0]+0.14,bp(change.add.pit)[1],bp(change.add.pit)[2]),u=span(ph,0.68,0.95),p=mix(rim,bs(change.add.pit,change.add.slot),u),r=3*span(ph,0.66,0.76);dot(a,p,r);dot(a,p,r,gold);if(step>0){const x=binaryStates.changes[step-1].add;dot(a,bs(x.pit,x.slot),3*prevQ(ph),gold);}}
 if(t>=read&&t<=last){const n=Math.min(4,Math.max(0,t-read)),bit='1011';for(let i=0;i<4;i++){let q=i<n?1:i===n&&t<hold?ph:0;if(t>=hold)q=1;if(back)q=clamp((1-span(ph,0,0.2))*4-i);setLetter(a,at(bp(3-i)[0],bp(3-i)[1]+0.26,bp(3-i)[2]),bit[i],q);}if(t===read){const x=binaryStates.changes[7].add;dot(a,bs(x.pit,x.slot),3*prevQ(ph),gold);}if(t>=read&&t<hold){if(t>read)shine(a,at(bp(4-(t-read))[0],bp(0)[1]+0.26,bp(4-(t-read))[2]),0.055,prevQ(ph));shine(a,at(bp(3-(t-read))[0],bp(0)[1]+0.26,bp(3-(t-read))[2]),0.055,nextQ(ph));}if(t===hold-1)line(a,at(-0.84,0.50),at(0.84,0.50),nextQ(ph),gold,1.3);if(t===hold){shine(a,at(bp(0)[0],bp(0)[1]+0.26),0.055,1);line(a,at(-0.84,0.50),at(0.84,0.50),1,gold,1.3);}if(back){shine(a,at(bp(0)[0],bp(0)[1]+0.26),0.055,closeQ(ph));line(a,at(-0.84,0.50),at(0.84,0.50),closeQ(ph),gold,1.3);}}
 if(t===top)cap(a,'Eleven seeds in the ones pit','The place values run from eight to one.','Terms · heap 11, chosen');else if(step>=0)cap(a,`Exchange ${step+1} of 8 · place ${2**binaryMoves[step]}`,'Two seeds merge and one drops into the next pit.','Count · each place doubles in value');else if(t<hold)cap(a,`Read digit ${t-read+1} of 4 · ${'1011'[t-read]}`,'Read from the leftmost pit.','Count · eleven is 1011');else if(back)cap(a,'Back to the point','The reading and pits draw back.','Terms · 1011');else cap(a,'1011 = 11','Each pit holds zero or one seed.','Count · eight plus two plus one');}

const tchCounts=[0,...tchoukaillon.board],tchInitial=setupSeeds(tchCounts);
let tb=tchCounts.slice();const tchPasses=tchoukaillon.moves.map(i=>{const source=i+1;tb[source]=0;const path=[];for(let j=source-1;j>=0;j--){path.push(j);tb[j]++;}return {source,path};});
const tchEv=passEvents(tchInitial,tchPasses),tchOffsets=[0];tchPasses.forEach(p=>tchOffsets.push(tchOffsets.at(-1)+p.path.length));
const tp=p=>at(-0.78+p*0.26,0.06);
const ts=(pit,slot)=>{const p=tp(pit);return at(p[0]+((slot%3)-1)*0.048,p[1]+(Math.floor(slot/3)-0.5)*0.05);};
const tchEnd=tchPasses.map((_,i)=>countsOf(posSeeds(tchInitial,tchEv.all.slice(0,tchOffsets[i+1])),7));
const tchSeedCenter=p=>{const q=tp(p);return at(q[0],q[1],p===0?-.15:0);};
const tchTf=p=>at(p[0]-0.33,p[1],p[2]);
function tchBack(a,u){const v=Object.create(a);v.line=(p,q,c,w)=>a.line(tchTf(p),tchTf(q),c,w);v.dot=(p,r,c,f)=>a.dot(tchTf(p),r,c,f);v.ring=(p,r,c,w)=>a.ring(tchTf(p),r,c,w);ladderBack(v,u,2);}
function drawTch(a){const top=2,first=3,hold=9,last=10,t=a.turn,ph=a.phase;if(t<top){ladderBase(a,t,ph,tchTf);const c=ladderOpening[t];cap(a,c[0],c[1],'Terms · the ladder');return;}const back=t===last;if(back&&ph>=0.4){tchBack(a,span(ph,0.4,1));cap(a,'Back to the point','The pits and store return.','Terms · all six saved');return;}ladderBase(a,top,0,tchTf);const g=t===top?ph:back?closeQ(ph):1;a=depthLayer(a,g);
 for(let i=0;i<7;i++){surfaceRing(a,tp(i),.10*clamp(g*7-i),i?ink:guide);if(i>0)setLetter(a,at(tp(i)[0],-.17),String(i),clamp(g*7-i));}setLetter(a,at(tp(0)[0],-.17),'store',clamp(g*7));const mouth=tp(0);for(const [dx,dy] of [[-.07,0],[.07,0],[0,-.07],[0,.07]])line(a,at(mouth[0]+dx,mouth[1]+dy,0),at(mouth[0]+dx,mouth[1]+dy,-.15),g,guide,.8);
 const step=t>=first&&t<hold?t-first:-1,offset=step>=0?tchOffsets[step]:t>=hold?tchOffsets.at(-1):0,base=posSeeds(tchInitial,tchEv.all.slice(0,offset)),pass=step>=0?tchEv.out[step]:[],ids=pass.map(e=>e.id),prevIds=step>0?tchEv.out[step-1].map(e=>e.id):[];
 let done=0,local=0,positions=seedLayout(base,tchSeedCenter);if(step>=0){const z=span(ph,.22,.90)*pass.length;done=Math.min(pass.length,Math.floor(z));local=done<pass.length?z-done:0;const before=base.map(s=>({...s}));for(let i=0;i<done;i++)before[pass[i].id]={...pass[i].to};const a0=seedLayout(before,tchSeedCenter);if(done<pass.length){const after=before.map(s=>({...s}));after[pass[done].id]={...pass[done].to};const a1=seedLayout(after,tchSeedCenter);const u=ramp(local,0,1);positions=a0.map((p,id)=>mix(p,a1[id],u));const id=pass[done].id;positions[id][2]+=(.15-((a0[id][2]||0)+(a1[id][2]||0))/2)*Math.sin(Math.PI*u);}else positions=a0;}
 base.forEach((s,id)=>{const p=positions[id],r=3*clamp(g*6-id);dot(a,p,r);let goldQ=0;if(step>=0){if(prevIds.includes(id))goldQ=prevQ(ph);const k=ids.indexOf(id);if(k>=0&&k<done)goldQ=1;else if(k===done&&done<pass.length)goldQ=Math.max(goldQ,span(ph,.18,.22));if(step===5&&k<0)goldQ=Math.max(goldQ,nextQ(ph));}else if(t===hold||back)goldQ=1;if(goldQ>0)dot(a,p,r*goldQ,gold);});
 if(step>=0){if(step>0)surfaceShine(a,tp(0),.12,prevQ(ph));const source=tchPasses[step].source,q=span(ph,0,.12)*(1-span(ph,.22,.35));surfaceShine(a,tp(source),.12,q);line(a,at(tp(source)[0],-.135),at(tp(source)[0],-.04),q,gold,1);surfaceShine(a,tp(0),.12,nextQ(ph));}else if(t===hold)surfaceShine(a,tp(0),.12,1);else if(back)surfaceShine(a,tp(0),.12,closeQ(ph));
 if(t===top)cap(a,'Six seeds · pits and store','Numbers under the pits give their distance from the store.','Count · store 0');else if(step>=0)cap(a,`Move ${step+1} of 6 · sow pit ${tchPasses[step].source}`,'Sow one seed per pit toward the store.',`Count · store ${(step?tchEnd[step-1][0]:0)+(done===pass.length?1:0)} of 6`);else if(back)cap(a,'Back to the point','The pits and store return.','Count · store 6');else cap(a,'All pits empty','All six seeds reached the store.','Count · store 6 of 6');}

// Pits use a distinct, countable pattern at each count from one to eight.
export const seedPatterns={
  1:[[0,0]], 2:[[-.028,0],[.028,0]],
  3:[[-.032,-.025],[.032,-.025],[0,.032]],
  4:[[-.03,-.03],[.03,-.03],[-.03,.03],[.03,.03]],
  5:[[-.03,-.03],[.03,-.03],[-.03,.03],[.03,.03],[0,0]],
  6:[[-.04,-.035],[0,-.035],[.04,-.035],[-.04,.035],[0,.035],[.04,.035]],
  7:[[-.04,-.04],[0,-.04],[.04,-.04],[-.04,.04],[0,.04],[.04,.04],[0,0]],
  8:[[-.057,-.035],[-.019,-.035],[.019,-.035],[.057,-.035],[-.057,.035],[-.019,.035],[.019,.035],[.057,.035]]
};
function seedLayout(seeds,center,small=()=>false,handIds=[]){
 const positions=Array(seeds.length),groups=new Map();
 seeds.forEach((s,id)=>{if(s.pit<0){positions[id]=handSlot(handIds.indexOf(id));return;}if(!groups.has(s.pit))groups.set(s.pit,[]);groups.get(s.pit).push({id,slot:s.slot});});
 for(const [pit,group] of groups){group.sort((a,b)=>a.slot-b.slot||a.id-b.id);const pattern=small(pit)?[[-.012,-.012],[.012,-.012],[-.012,.012],[.012,.012]]:seedPatterns[group.length];if(!pattern||group.length>pattern.length)throw Error(`No seed pattern for pit ${pit}: ${group.length}`);const p=center(pit);group.forEach((s,i)=>positions[s.id]=at(p[0]+pattern[i][0],p[1]+pattern[i][1],p[2]||0));}return positions;
}

// ---- Omweso: one turn of relay sowing ----
// The near two rows are the mover's (ink); the far two rows are the other player's (blue).
// Pits 0..7 run left to right along the near row, 8..15 right to left along the row above it,
// so the mover's sixteen pits make one loop. The hand rides a track round the outside of that loop.
function omRowCol(p){if(p<8)return [0,p];if(p<16)return [1,15-p];if(p<24)return [2,p-16];return [3,31-p];}
const OMX=c=>-0.77+c*0.22,OMY=[-0.50,-0.25,0.12,0.37],OMR=0.092,OMSEED=-0.04,OMHAND=0.32,OMFAR=-0.30;
// Omweso's own seed layouts: the shared countable patterns, opened out a fifth so larger seeds still stand apart.
const omPat=Object.fromEntries(Object.entries(seedPatterns).map(([k,v])=>[k,v.map(([x,y])=>[x*1.2,y*1.2])]));
function op(p){const [row,col]=omRowCol(p);return at(OMX(col),OMY[row],row>=2?OMFAR:0);}
function os(pit,slot){const p=op(pit),v=omPat[8][slot%8];return at(p[0]+v[0],p[1]+v[1],p[2]+OMSEED);}
const handSlot=k=>at(-0.15+(k%4)*0.10,0.14+Math.floor(k/4)*0.08,.15);
const OMT={x0:-0.91,x1:0.91,y0:-0.69,y1:-0.06};OMT.W=OMT.x1-OMT.x0;OMT.H=OMT.y1-OMT.y0;OMT.L=2*OMT.W+2*OMT.H;
// A place on the track, by distance from its near-left corner, anticlockwise.
function omTrackAt(s){const {x0,x1,y0,y1,W,H,L}=OMT;s=((s%L)+L)%L;if(s<=W)return at(x0+s,y0,0);s-=W;if(s<=H)return at(x1,y0+s,0);s-=H;if(s<=W)return at(x1-s,y1,0);s-=W;return at(x0,y1-s,0);}
const omCorners=[0,OMT.W,OMT.W+OMT.H,2*OMT.W+OMT.H];
function omHandS(p){const [row,col]=omRowCol(p);return row===0?OMX(col)-OMT.x0:OMT.W+OMT.H+(OMT.x1-OMX(col));}
// s0 to s1 (s1 >= s0) drawn as straight strokes broken at the track's corners.
function omTrackLine(a,s0,s1,c,w){if(s1-s0<1e-4)return;const cuts=[s0];for(let k=-1;k<=2;k++)for(const cs of omCorners){const v=cs+k*OMT.L;if(v>s0+1e-6&&v<s1-1e-6)cuts.push(v);}cuts.sort((x,y)=>x-y);cuts.push(s1);for(let i=0;i<cuts.length-1;i++)a.line(omTrackAt(cuts[i]),omTrackAt(cuts[i+1]),c,w);}
const omFwd=(s0,s1)=>{let v=s1;while(v<s0-1e-9)v+=OMT.L;return v;};
// A pit is a hollow in the board: a polygon in the board's face. The mover's pits have eight sides, the far side's six.
function omPit(a,p,r,c,w,n){if(r<=.0002)return;const o=Math.PI/n;for(let k=0;k<n;k++){const x=o+2*Math.PI*k/n,y=o+2*Math.PI*(k+1)/n;a.line(at(p[0]+r*Math.cos(x),p[1]+r*Math.sin(x),p[2]||0),at(p[0]+r*Math.cos(y),p[1]+r*Math.sin(y),p[2]||0),c,w);}}
// Seeds of every pit, and each of the five passes: who is lifted, where each one is dropped.
const OMS=(()=>{const seeds=[];for(let p=0;p<32;p++)for(let k=0;k<omwesoStart[p];k++)seeds.push({pit:p,slot:k});const start=seeds.map(s=>({...s}));
 const passes=omweso.map(pass=>{const before=seeds.map(s=>({...s})),hand=seeds.map((s,i)=>s.pit===pass.source?i:-1).filter(i=>i>=0).sort((i,j)=>seeds[i].slot-seeds[j].slot);
  hand.forEach(i=>{seeds[i]={pit:-1,slot:-1};});
  const drops=hand.map((id,k)=>{const pit=pass.path[k],used=new Set(seeds.filter(s=>s.pit===pit).map(s=>s.slot));let slot=0;while(used.has(slot))slot++;seeds[id]={pit,slot};return {id,pit};});
  return {before,hand,drops,after:seeds.map(s=>({...s})),source:pass.source,last:pass.path.at(-1),occupied:pass.occupied};});
 return {start,passes};})();
function omLayout(seeds){const pos=Array(seeds.length).fill(null),groups=new Map();seeds.forEach((s,id)=>{if(s.pit<0)return;if(!groups.has(s.pit))groups.set(s.pit,[]);groups.get(s.pit).push({id,slot:s.slot});});
 for(const [pit,g] of groups){g.sort((x,y)=>x.slot-y.slot||x.id-y.id);const pat=omPat[g.length],c=op(pit);if(!pat)throw Error(`No seed pattern for ${g.length} in pit ${pit}`);g.forEach((s,i)=>{pos[s.id]=at(c[0]+pat[i][0],c[1]+pat[i][1],c[2]+OMSEED);});}return pos;}
const omEnd=OMS.passes.map(p=>countsOf(p.after,32));
const omScale=p=>at(p[0]*0.78,p[1]*0.78,p[2]||0);
function omBack(a,u){const v=Object.create(a);v.line=(p,q,c,w)=>a.line(omScale(p),omScale(q),c,w);v.dot=(p,r,c,f)=>a.dot(omScale(p),r,c,f);v.ring=(p,r,c,w)=>a.ring(omScale(p),r,c,w);ladderBack(v,u,7);}
const omSq=g=>p=>mix(omScale(p),at(-0.96+(p[0]+0.63)/0.87*1.92,-0.72+(p[1]+0.52)/0.87*1.22,p[2]||0),g);
const omEase=u=>u*u*(3-2*u);
// Where the hand is and what it holds, at phase ph of pass k.
function omPassFrame(k,ph){const P=OMS.passes[k],n=P.hand.length,lift=span(ph,.04,.18),x=span(ph,.20,.88)*n,done=Math.min(n,Math.floor(x)),local=done<n?x-done:1;
 const seeds=P.before.map(s=>({...s}));P.hand.forEach(i=>{seeds[i]={pit:-1,slot:-1};});for(let j=0;j<done;j++)seeds[P.drops[j].id]={pit:P.drops[j].pit,slot:P.after[P.drops[j].id].slot};
 const sFrom=j=>omHandS(j===0?P.source:P.drops[j-1].pit),s0=omHandS(P.source);let hs;
 if(done<n){const a0=sFrom(done),a1=omFwd(a0,omHandS(P.drops[done].pit));hs=a0+(a1-a0)*omEase(span(local,0,.45));}else hs=omHandS(P.last);
 const sStart=s0,sNow=omFwd(sStart,hs);const T=omTrackAt(hs),H=at(Math.max(-0.77,Math.min(0.77,T[0])),-0.40+(T[1]-OMT.y0)/(OMT.y1-OMT.y0)*0.25,OMHAND),slot=j=>at(H[0]+(j-(n-1)/2)*0.036,H[1]+0.012,OMHAND);
 const A=omLayout(seeds),pos=A.slice();let dropU=0;
 if(done<n){dropU=omEase(span(local,.45,1));if(dropU>0){const d=P.drops[done],next=seeds.map(s=>({...s}));next[d.id]={pit:d.pit,slot:P.after[d.id].slot};const B=omLayout(next);for(let i=0;i<pos.length;i++)if(A[i]&&B[i])pos[i]=mix(A[i],B[i],dropU);pos[d.id]=mix(slot(done),B[d.id],dropU);}}
 const L0=omLayout(P.before);P.hand.forEach((id,j)=>{if(j<done||(j===done&&dropU>0))return;pos[id]=lift<1?mix(L0[id],slot(j),omEase(lift)):slot(j);});
 const lastU=done>=n?1:done===n-1?dropU:0;
 // how many seeds each of the mover's pits holds as seen now (a seed counts as arrived halfway down)
 const counts=Array(16).fill(0);seeds.forEach(s=>{if(s.pit>=0&&s.pit<16)counts[s.pit]++;});if(done<n&&dropU>=.5)counts[P.drops[done].pit]++;if(lift<.5)counts[P.source]+=n;
 return {P,n,done,local,lift,pos,H,sStart,sNow,lastU,counts};}
// An emptied pit: a small gold cross at its heart, for the turn it was emptied in.
function omCross(a,p,q){if(q<=0.001)return;const d=0.032*q;a.line(at(p[0]-d,p[1]-d,p[2]),at(p[0]+d,p[1]+d,p[2]),gold,1.3);a.line(at(p[0]-d,p[1]+d,p[2]),at(p[0]+d,p[1]-d,p[2]),gold,1.3);}
function omArrow(a,s,c,q){if(q<=0)return;const p=omTrackAt(s),b=omTrackAt(s-0.06*q),dx=p[0]-b[0],dy=p[1]-b[1],m=Math.hypot(dx,dy)||1,ux=dx/m,uy=dy/m,l=0.07*q;for(const sg of [1,-1])a.line(p,at(p[0]-l*ux-sg*l*0.6*uy,p[1]-l*uy+sg*l*0.6*ux,p[2]),c,1.2);}
function omHandMark(a,H0,n,q){if(q<=0.001)return;const H=at(H0[0],H0[1],OMHAND),w=(Math.max(n,1)-1)/2*0.036+0.04,z=OMHAND,c=ink;
 // a cupped palm under the seeds it carries, and the forearm reaching in from the mover's side of the board
 const P=[at(H[0]-w,H[1]+0.035,z),at(H[0]-w+0.03,H[1]-0.04,z),at(H[0]+w-0.03,H[1]-0.04,z),at(H[0]+w,H[1]+0.035,z)];for(let i=0;i<3;i++)line(a,mix(H,P[i],q),mix(H,P[i+1],q),1,c,1.2);
 const wr=at(H[0],H[1]-0.04,z),el=at(H[0]+0.06,-0.79,0.62);line(a,wr,el,q,guide,1.2);}
const omCaps=[
 ['A board grows from the square: four rows of eight pits','The near two rows are yours; the far two rows belong to the other player.','Terms · Omweso board, 4 × 8 pits'],
 ['Your two rows get four seeds in every pit; you sow round them like a loop','The arrows show the way round: along the near row, back along the row above.','Terms · four seeds a pit, a common opening, chosen'],
 ['Blue’s two rows get four seeds too · you start from a pit of two or more','A turn sows only round your own sixteen pits; blue’s seeds wait.','Terms · 64 seeds a side'],
];
function drawOm(a){const top=7,set=8,first=10,hold=15,last=16,t=a.turn,ph=a.phase;
 if(t<top){ladderBase(a,t,ph,omScale);const c=ladderOpening[t]||['A square','Close the fourth side of the square.'];cap(a,c[0],c[1],'Terms · the ladder');return;}
 const back=t===last;if(back&&ph>=0.4){omBack(a,span(ph,0.4,1));cap(a,'Back to the point','The seeds, pits and board go back the way they came.','Terms · one turn shown, no capture drawn');return;}
 const frame=t===top?span(ph,0,.45):back?1-span(ph,.25,.4):1;ladderBase(a,top,0,omSq(frame));
 const pitQ=t===top?span(ph,.3,1):back?1-span(ph,.15,.3):1;const st0=t>=first&&t<hold?omPassFrame(t-first,ph).counts:t>=hold?countsOf(OMS.passes.at(-1).after,32):null;
 for(let p=0;p<32;p++){const [row]=omRowCol(p),q=clamp(pitQ*34-p*1),emptied=row<2&&st0&&st0[p]===0;omPit(a,op(p),OMR*clamp(q),row<2&&!emptied?ink:guide,row<2?1.1:0.8,row<2?8:6);}
 const trackQ=t===set?span(ph,.5,1):t<set?0:back?1-span(ph,.15,.3):1;omTrackLine(a,0,OMT.L*trackQ,guide,0.8);
 const arrQ=t===set?span(ph,.85,1):t===set+1?1-span(ph,.7,1):0;omArrow(a,OMT.W*0.5+0.03,guide,arrQ);
 const step=t>=first&&t<hold?t-first:-1,seedQ=back?1-span(ph,.05,.2):1;
 let seeds,pos,goldQ=()=>0,bigQ=()=>0,F=null;
 if(step>=0){F=omPassFrame(step,ph);seeds=F.P.before;pos=F.pos;const prev=step>0?OMS.passes[step-1]:null,pq=prevQ(ph);
  goldQ=id=>{const j=F.P.hand.indexOf(id);if(j>=0)return Math.max(F.lift,prev&&prev.hand.includes(id)?pq:0);return prev&&prev.hand.includes(id)?pq:0;};
  const lastId=F.P.drops.at(-1).id,prevLast=prev?prev.drops.at(-1).id:-1;bigQ=id=>Math.max(id===lastId?F.lastU:0,id===prevLast?pq:0);}
 else{seeds=t>=hold?OMS.passes.at(-1).after:OMS.start;pos=omLayout(seeds);if(t>=hold){const P=OMS.passes.at(-1),gq=back?1-span(ph,0,.12):1;goldQ=id=>P.hand.includes(id)?gq:0;bigQ=id=>id===P.drops.at(-1).id?gq:0;}}
 seeds.forEach((s0,id)=>{const p=pos[id];if(!p)return;const pit=s0.pit,near=pit<16;let q=1;
  if(t<first){if(t<set||(t===set&&!near))q=0;else if(t===set)q=span(ph,0,.5)*17-pit;else if(t===set+1&&!near)q=span(ph,0,.6)*17-(pit-16);}
  q=clamp(q)*seedQ;const r=(near?3.6+1.2*bigQ(id):2.6)*q;if(r<=0.01)return;const g=goldQ(id);
  if(g>=1)dot(a,p,r,gold);else{dot(a,p,r,near?ink:blue);if(g>0)dot(a,p,r*g,gold);}});
 // the outlines: where this pass starts (lifted) and where its last seed lands
 const shine=(p,q)=>omCross(a,op(p),clamp(q));
 if(step>=0){const P=F.P,prev=step>0?OMS.passes[step-1]:null;if(prev)shine(prev.source,prevQ(ph));shine(P.source,span(ph,.15,.22));
  if(prev){const s0=omHandS(prev.source),s1=omFwd(s0,omHandS(prev.last)),u=prevQ(ph);omTrackLine(a,s1-(s1-s0)*u,s1,gold,1.3);omArrow(a,s1,gold,u);}
  omTrackLine(a,F.sStart,F.sNow,gold,1.3);omArrow(a,F.sNow,gold,span(ph,.86,.9));
  omHandMark(a,F.H,F.n,span(ph,.02,.14)*(1-span(ph,.9,.98)));}
 else if(t>=hold){const P=OMS.passes.at(-1),q=back?1-span(ph,0,.12):1;shine(P.source,q);const s0=omHandS(P.source),s1=omFwd(s0,omHandS(P.last));omTrackLine(a,s1-(s1-s0)*q,s1,gold,1.3);omArrow(a,s1,gold,q);}
 // numerals: how many were lifted (beside the lifted pit), and what the landing pit held before the last seed (beside it)
 // numerals: the hand holds its count (it falls by one as each seed drops); the landing pit, what it held before the last seed
 const numAt=pit=>{const p=op(pit),[row]=omRowCol(pit);return at(p[0],p[1]+(row===0?-0.124:0.124),0);};
 if(step>=0||t>=hold){const k=step>=0?step:4,P=OMS.passes[k],prev=k>0?OMS.passes[k-1]:null,held=countsOf(P.after,32)[P.last]-1;
  if(step>=0&&prev)setLetter(a,numAt(prev.last),String(countsOf(prev.after,32)[prev.last]-1),1-span(ph,0,.08));
  setLetter(a,numAt(P.last),String(held),step>=0?span(ph,.88,.96):back?1-span(ph,0,.08):1);
  if(step>=0&&F.done<F.n){const n=F.n,j=F.done,w=span(F.local,.5,.8),qin=span(ph,.1,.18);let q,txt;
   if(j<n-1){q=w<.5?1-w:w;txt=String(n-j-(w>=.5?1:0));}else{q=1-w;txt='1';}
   const hw=(n-1)/2*0.036+0.04;setLetter(a,at(F.H[0]+hw+0.05,F.H[1]+0.012,OMHAND),txt,Math.min(qin,q));}}
 const sown=OMS.passes.slice(0,step>=0?step+1:5).reduce((v,p)=>v+p.hand.length,0);
 if(t<first){const c=omCaps[t-top];cap(a,c[0],c[1],c[2]);}
 else if(step>=0){const P=F.P,n=P.hand.length,lead=`Pass ${step+1} of 5 · lift ${step?'that':'a'} pit (${n}), sow one a pit · `;cap(a,lead+(P.occupied?'last lands on seeds: go on':'last lands in empty pit: stop'),P.occupied?'Landing on seeds means: lift that whole pit and keep sowing. Nothing is captured here.':'Landing in an empty pit ends the turn. Nothing is captured here.',`Count · ${sown} seeds sown in this one turn`);}
 else if(back)cap(a,'Back to the point','The seeds, pits and board go back the way they came.','Terms · one turn shown, no capture drawn');
 else cap(a,'The last seed fell into an empty pit, so the turn ends after 5 passes','One turn: each landing on seeds was lifted and sown on, until one landed alone.','Count · 25 seeds sown, 4 + 5 + 5 + 5 + 6');}

const hanoiStates=(()=>{const s=[[[3,2,1],[],[]]];for(const [from,to] of hanoiMoves){const n=s.at(-1).map(x=>x.slice());n[to].push(n[from].pop());s.push(n);}return s;})();
const hp=[at(-0.55,-0.43,-.2),at(0,-0.43,0),at(0.55,-0.43,.2)];
const flat=p=>p[0]===corner(0)[0]&&p[1]===corner(0)[1]?hp[0]:p[0]===corner(1)[0]&&p[1]===corner(1)[1]?hp[1]:p[0]===corner(2)[0]&&p[1]===corner(2)[1]?hp[2]:p;
function htf(g){return p=>mix(p,flat(p),g);}
function diskPos(s,d){for(let i=0;i<3;i++){const j=s[i].indexOf(d);if(j>=0)return at(hp[i][0],hp[i][1]+0.06+j*0.07,hp[i][2]);}throw Error('disk missing');}
const widths=[0,0.16,0.30,0.44];
function disk(a,p,d,u,c=ink){if(u<=0)return;const w=widths[d]/2,r=w*clamp(u),x=p[0]-w+r,z=p[2]||0;for(let k=0;k<16;k++){const t=k*Math.PI/8,v=(k+1)*Math.PI/8;a.line(at(x+r*Math.cos(t),p[1],z+r*Math.sin(t)),at(x+r*Math.cos(v),p[1],z+r*Math.sin(v)),c,1.6);}}
function trail(a,from,to,u){const y=0.04,P=[from,at(from[0],y,from[2]),at(to[0],y,to[2]),to];for(let i=0;i<3;i++)line(a,P[i],P[i+1],clamp(u*3-i),gold,0.9);}
function drawHanoi(a){const top=4,first=5,hold=12,last=13,t=a.turn,ph=a.phase;if(open(a,top))return;const back=t===last;if(back&&ph>=0.4){ladderBack(a,span(ph,0.4,1),top);cap(a,'Back to the point','The pegs and disks return.','Terms · seven moves');return;}const g=t===top?ph:back?closeQ(ph):1;ladderBase(a,top,0,htf(g));a=depthLayer(a,g);hp.forEach(p=>line(a,p,at(p[0],p[1]+0.36,p[2]),g,guide));const step=t>=first&&t<hold?t-first:-1,state=hanoiStates[step>=0?step:t>=hold?7:0],moving=step>=0?state[hanoiMoves[step][0]].at(-1):0;
 for(let d=1;d<=3;d++){let p=diskPos(state,d),u=step>=0&&d===moving?span(ph,0.18,0.85):0;if(u){const q=diskPos(hanoiStates[step+1],d);const P=[p,at(p[0],0.04,p[2]),at(q[0],0.04,q[2]),q],x=u*3,j=Math.min(2,Math.floor(x));p=mix(P[j],P[j+1],clamp(x-j));}disk(a,p,d,g);if(step>=0&&d===moving)disk(a,p,d,span(ph,0.1,0.22),gold);}
 if(step>=0){if(step>0){const prev=hanoiStates[step][hanoiMoves[step-1][1]].at(-1),from=diskPos(hanoiStates[step-1],prev),to=diskPos(hanoiStates[step],prev);disk(a,to,prev,prevQ(ph),gold);disk(a,from,prev,prevQ(ph),guide);trail(a,from,to,prevQ(ph));}const stay=step===6?1-span(ph,0.82,1):1;disk(a,diskPos(state,moving),moving,span(ph,0,0.16)*stay,guide);trail(a,diskPos(state,moving),diskPos(hanoiStates[step+1],moving),span(ph,0.18,0.8)*stay);if(step===6)for(let d=1;d<=3;d++)if(d!==moving)disk(a,diskPos(hanoiStates[7],d),d,nextQ(ph),gold);}else if(t===hold){for(let d=1;d<=3;d++)disk(a,diskPos(hanoiStates[7],d),d,1,gold);}else if(back){for(let d=1;d<=3;d++)disk(a,diskPos(hanoiStates[7],d),d,g,gold);}
 if(t===top)cap(a,'Three disks on the first peg','The three pegs rise from the triangle.','Terms · three disks, chosen');else if(step>=0)cap(a,`Move ${step+1} of 7 · peg ${hanoiMoves[step][0]+1} to ${hanoiMoves[step][1]+1}`,'Move one top disk onto an empty peg or a larger disk.','Count · seven moves is the minimum');else if(back)cap(a,'Back to the point','The pegs and disks return.','Terms · seven moves');else cap(a,'Done in 7 moves','All three disks are on the target peg.','Count · seven is the minimum');}

const riverStates=(()=>{const s=[{F:0,W:0,G:0,C:0}];for(const item of crossings){const n={...s.at(-1)},side=1-n.F;n.F=side;if(item)n[item]=side;s.push(n);}return s;})();
const rp=(name,side)=>at(side?0.72:-0.78,0.49-riverNames.indexOf(name)*0.23);
const boatX=side=>side?0.30:-0.30;
function drawBoat(a,x,u,c=ink,z=0){line(a,at(x-0.16,-0.49,z),at(x+0.16,-0.49,z),u,c,1.5);}
function riverTrail(a,side,u){line(a,at(side?0.47:-0.47,-0.62),at(side?-0.47:0.47,-0.62),u,gold,1);}
function drawRiver(a){const top=2,first=3,hold=10,last=11,t=a.turn,ph=a.phase;if(open(a,top))return;const back=t===last;if(back&&endBack(a,top)){cap(a,'Back to the point','The travellers and boat return.','Terms · seven crossings');return;}ladderBase(a,top,0);const g=t===top?ph:back?closeQ(ph):1;a=depthLayer(a,g);for(const x of [-.47,.47]){for(const z of [-.2,.2])line(a,at(x,-.68,z),at(x,.68,z),g,guide);for(const k of [0,.5,1]){const y=-.68+1.36*g*k;line(a,at(x,y,-.2),at(x,y,.2),g,guide,.8);}}const step=t>=first&&t<hold?t-first:-1,s=riverStates[step>=0?step:t>=hold?7:0],side=s.F,u=step>=0?span(ph,0.2,0.8):0,bx=boatX(side)+(boatX(1-side)-boatX(side))*u,bob=step>=0?.03*Math.sin(Math.PI*u):0;drawBoat(a,bx,g,ink,bob);if(step>=0)drawBoat(a,bx,span(ph,0,0.15),gold,bob);else if(t===hold)drawBoat(a,bx,1,gold);else if(back)drawBoat(a,bx,g,gold);
 riverNames.forEach((name,i)=>{let p=rp(name,s[name]);if(step>=0&&(name==='F'||name===crossings[step])){const b0=at(boatX(side)+(name==='F'?-0.105:0.105),-0.43),b1=at(boatX(1-side)+(name==='F'?-0.105:0.105),-0.43);if(ph<0.2)p=mix(p,b0,span(ph,0,0.2));else if(ph<0.8)p=mix(b0,b1,u);else p=mix(b1,rp(name,1-side),span(ph,0.8,1));p[1]+=.03*span(ph,.15,.25)*(1-span(ph,.75,.85));p[2]=bob;}const gg=clamp(g*4-i);dot(a,p,3*gg);setLetter(a,at(p[0]+0.09,p[1],p[2]||0),name,gg);});
 if(step>0){drawBoat(a,boatX(side),prevQ(ph),gold);riverTrail(a,1-side,prevQ(ph));}if(step>=0)riverTrail(a,side,span(ph,0.2,0.8));else if(t===hold)riverTrail(a,0,1);else if(back)riverTrail(a,0,g);
 if(t===top)cap(a,'Ferryman, wolf, goat and cabbage','All four start on the left bank.','Terms · F ferryman, W wolf, G goat, C cabbage');else if(step>=0)cap(a,`Crossing ${step+1} of 7 · ferryman ${crossings[step]?('with '+({W:'wolf',G:'goat',C:'cabbage'}[crossings[step]])):'alone'}`,'Never leave wolf with goat or goat with cabbage unattended.','Terms · the boat takes the ferryman and at most one item');else if(back)cap(a,'Back to the point','The travellers and boat return.','Terms · all four arrived');else cap(a,'All four are across in 7 crossings','No unsafe pair was left unattended.','Count · seven crossings');}

// ---- Three pebbles: a ground, three stones set on it one a turn, the line through them ----
// The ground is a plane tipped toward the viewer (TAU from level), so it reads as ground seen from above;
// 'across' runs left to right, 'away' runs into the distance along the ground, 'up' stands off it.
const TAU=0.55,PC=at(0,-0.22,0),PU=at(1,0,0),PV=at(0,Math.sin(TAU),-Math.cos(TAU)),PN=at(0,Math.cos(TAU),Math.sin(TAU));
const pg=(x,y,h=0)=>at(PC[0]+x*PU[0]+y*PV[0]+h*PN[0],PC[1]+x*PU[1]+y*PV[1]+h*PN[1],PC[2]+x*PU[2]+y*PV[2]+h*PN[2]);
const pebLocal=[[-0.62,-0.40],[0,0],[0.62,0.40]],pebbleP=pebLocal.map(([x,y])=>pg(x,y));
const pebTf=p=>at(p[0]+(pebbleP[0][0]+0.63),p[1]+(pebbleP[0][1]+0.52),(p[2]||0)+pebbleP[0][2]);
function pebLadder(a,turn,phase){ladderBase(a,turn,phase,pebTf);}
function pebBack(a,u){const v=Object.create(a);v.line=(p,q,c,w)=>a.line(pebTf(p),pebTf(q),c,w);v.dot=(p,r,c,f)=>a.dot(pebTf(p),r,c,f);v.ring=(p,r,c,w)=>a.ring(pebTf(p),r,c,w);ladderBack(v,u,1);}
// The ground is one long faint stroke, a horizon behind the pebbles; nothing else of a board is drawn.
const pebHorizon=[pg(-1.0,0.62),pg(1.0,0.62)],pebHzMid=mix(pebHorizon[0],pebHorizon[1],0.5);
function pebGroundDraw(a,g){if(g<=0)return;for(const e of pebHorizon)a.line(pebHzMid,mix(pebHzMid,e,g),guide,0.9);}
// A pebble: one low rounded outline standing on the ground (12 strokes, a little uneven), a filled dot at its heart,
// and a short shadow stroke on the ground under it.
const pebShape=[0,1,2].map(i=>({rx:[0.13,0.12,0.135][i],rh:[0.068,0.075,0.064][i],f:Array.from({length:12},(_,k)=>1+0.025*Math.sin(2.3*k+i*1.7)+0.015*Math.cos(4.1*k+i))}));
function pebble(a,i,s,dy,c,w,withShadow=true){if(s<=0.001)return;const P=pebbleP[i],S=pebShape[i],C=at(P[0],P[1]+dy+s*S.rh*0.7,P[2]);
 const R=S.f.map((f,k)=>{const th=2*Math.PI*k/12;const sn=Math.sin(th);return at(C[0]+s*S.rx*f*Math.cos(th),C[1]+s*S.rh*f*(sn>0?sn:0.7*sn)-s*S.rh*0.3*(sn<0?0:0),C[2]);});for(let k=0;k<12;k++)a.line(R[k],R[(k+1)%12],c,w);
 dot(a,C,3.6*s,c);
 if(withShadow){const L=pg(pebLocal[i][0]-0.12*s,pebLocal[i][1]-0.05),Rr=pg(pebLocal[i][0]+0.17*s,pebLocal[i][1]-0.05);a.line(L,Rr,guide,1);}}
const pebEnds=[mix(pebbleP[0],pebbleP[2],-0.2),mix(pebbleP[0],pebbleP[2],1.2)];
function pebLine(a,u){if(u<=0.0005)return;a.line(pebEnds[0],mix(pebEnds[0],pebEnds[1],clamp(u)),gold,1.4);}
const pebCaps=[
 ['Pebble 1 of 3 · three in a line wins; the board and moves are not recovered','The point becomes the first pebble, set on the ground. No board is drawn: none is known.','Terms · one rule recovered: a line of three wins'],
 ['Pebble 2 of 3 · three in a line wins; the board and moves are not recovered','Two pebbles are not yet a line.','Count · 2 pebbles'],
 ['Pebble 3 of 3 · three in a line wins; the board and moves are not recovered','Now three pebbles stand in one straight line, running away from you.','Count · 3 pebbles'],
 ['A line through all three: three in a line wins · board, moves not recovered','This is the one rule the Roman description keeps.','Terms · line of three'],
 ['Three pebbles in a line wins · the board and the moves are not recovered','Nothing more is drawn, because nothing more is known.','Terms · board and legal moves not recovered'],
 ['Back to the point','The pebbles lift, the ground line draws in, and the point returns.','Terms · board and legal moves not recovered'],
];
function drawPebbles(a){const top=1,line3=4,hold=5,last=6,t=a.turn,ph=a.phase;
 if(t<top){pebLadder(a,t,ph);const c=ladderOpening[t];cap(a,c[0],c[1],'Terms · the ladder');return;}
 const back=t===last;if(back&&ph>=0.4){pebBack(a,span(ph,0.4,1));const c=pebCaps[t-top];cap(a,c[0],c[1],c[2]);return;}
 // the point: the ladder's own, until it becomes the first pebble (and again on the way back)
 const pointU=t===top?span(ph,0,.5):back?1-span(ph,.18,.32):1;
 {const o=pebbleP[0];dot(a,o,5.2*(1-pointU),gold);ring(a,o,0.063*(1-pointU),gold,1.35);}
 // the ground line arrives with the first pebble
 pebGroundDraw(a,t===top?omEase(span(ph,.15,.8)):back?1-span(ph,.25,.4):1);
 for(let i=0;i<3;i++){const own=1+i;let s=0,dy=0,g=0;
  if(t<own)s=0;else if(t===own){if(i===0){s=span(ph,.1,.6);}else{s=span(ph,.05,.3);dy=0.30*(1-omEase(span(ph,.05,.6)));}g=1;}
  else{s=1;if(t===own+1)g=prevQ(ph);}
  if(back){if(i===0)s=1-span(ph,.15,.3);else{const u=span(ph,.04,.2);s=1-u;dy=0.30*omEase(u);}}
  pebble(a,i,s,dy,ink,1.1);if(g>0)pebble(a,i,s*g,dy,gold,1.3,false);}
 if(t===line3)pebLine(a,span(ph,.12,.8));else if(t===hold)pebLine(a,1);else if(back)pebLine(a,1-span(ph,0,.12));
 const c=pebCaps[t-top];cap(a,c[0],c[1],c[2]);}

// End-of-turn states used by both the drawing and the independent replay checker.
export const endStates={binary:binaryEnd,tchoukaillon:tchEnd,omweso:omEnd,hanoi:hanoiStates.slice(1),river:riverStates.slice(1),pebbles:[1,2,3,3,3]};
export const visualGeometry={bp,bs,tp,ts,op,os,hp,diskPos,widths,rp,pebbleP,OMR,OMSEED,OMHAND,omPassFrame,OMS,pg,pebLocal,pebEnds,TAU};
export const studies=[
 makeStudy('seed-counting','seed counting',17,'An alt of the ladder through its stroke, state 2. The brief gives the exchanges; eleven is our chosen heap.',drawBinary),
 makeStudy('tchoukaillon','Tchoukaillon',11,'An alt of the ladder through its stroke, state 2. The brief gives the rule; a search chooses a six-seed winning board.',drawTch),
 {...makeStudy('omweso','Omweso',17,'An alt of the ladder through its clean square, state 7: the square grows into a board of four rows of eight pits. One turn of one player is shown: sow from a pit of two or more round your own two rows; a last seed that lands on seeds lifts that pit and sows on; a last seed in an empty pit ends the turn. Four seeds a pit is a common opening, chosen here; captures have their own conditions and are not drawn.',drawOm),view:[0.32,0.24],turnDuration:t=>t>=10&&t<=14?6000:2600},
 makeStudy('hanoi','the Tower of Hanoi',14,'An alt of the ladder through its triangle, state 4. The brief gives the legal move and minimum; three disks are our choice.',drawHanoi),
 makeStudy('river-crossing',"Alcuin’s river crossing",12,'An alt of the ladder through its stroke, state 2. The brief gives the passenger limit and unattended bank rule.',drawRiver),
 {...makeStudy('three-pebbles','the Roman three-pebble game',7,'An alt of the ladder through its point, state 1: the point becomes the first pebble, set on the ground, and a faint ground line arrives with it. A Roman description keeps one rule, that three pebbles in a line win; the board and the legal moves are not recovered, so none are drawn.',drawPebbles),view:[0.35,0.38]}
];

// A state for every turn; null means the ladder or the fold with no game pieces.
export const turnStates=Object.fromEntries(studies.map(st=>{
 const id=st.id.slice('glyph-to-'.length),states=Array(st.period).fill(null);
 if(id==='seed-counting'){states[2]=[11,0,0,0];binaryEnd.forEach((s,i)=>states[3+i]=s);for(let t=11;t<=15;t++)states[t]=binaryEnd.at(-1);}
 if(id==='tchoukaillon'){states[2]=tchCounts;tchEnd.forEach((s,i)=>states[3+i]=s);states[9]=tchEnd.at(-1);}
 if(id==='omweso'){states[7]=Array(32).fill(0);states[8]=omwesoStart.map((n,p)=>p<16?n:0);states[9]=omwesoStart.slice();omEnd.forEach((s,i)=>states[10+i]=s);states[15]=omEnd.at(-1);}
 if(id==='hanoi'){states[4]=hanoiStates[0];hanoiStates.slice(1).forEach((s,i)=>states[5+i]=s);states[12]=hanoiStates.at(-1);}
 if(id==='river-crossing'){states[2]=riverStates[0];riverStates.slice(1).forEach((s,i)=>states[3+i]=s);states[10]=riverStates.at(-1);}
 if(id==='three-pebbles'){for(let t=1;t<=5;t++)states[t]=Math.min(t,3);}
 return [id,states];
}));
