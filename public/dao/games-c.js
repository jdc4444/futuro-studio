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

// The upper rows stay as a small guide; the moving player's loop fills the board.
const omInitial=setupSeeds(omwesoStart),omEv=passEvents(omInitial,omweso),omOffsets=[0];omweso.forEach(p=>omOffsets.push(omOffsets.at(-1)+p.path.length));
function omRowCol(p){if(p<8)return [0,p];if(p<16)return [1,15-p];if(p<24)return [2,p-16];return [3,31-p];}
function op(p){const [row,col]=omRowCol(p),ys=[-.48,-.08,.43,.60];return at(-0.77+col*0.22,ys[row],row>=2?-.25:0);}
function os(pit,slot){const p=op(pit),v=seedPatterns[8][slot%8];return at(p[0]+v[0],p[1]+v[1]);}
const handSlot=k=>at(-0.15+(k%4)*0.10,0.14+Math.floor(k/4)*0.08,.15);
const omEnd=omweso.map((_,i)=>countsOf(posSeeds(omInitial,omEv.all.slice(0,omOffsets[i+1])),32));
const omScale=p=>at(p[0]*0.75,p[1]*0.75,p[2]);
function omTransform(g){return p=>mix(omScale(p),at((p[0]+0.63)*(1.76/0.87)-0.88,(p[1]+0.52)*(1.36/0.87)-0.64,p[2]),g);}
function omBack(a,u){const v=Object.create(a);v.line=(p,q,c,w)=>a.line(omScale(p),omScale(q),c,w);v.dot=(p,r,c,f)=>a.dot(omScale(p),r,c,f);v.ring=(p,r,c,w)=>a.ring(omScale(p),r,c,w);ladderBack(v,u,7);}
function omLoop(a,q){for(let i=0;i<16;i++)line(a,op(i),op((i+1)%16),clamp(q*18-i),guide,.8);const p=at(-.33,-.48),tip=at(-.25,-.48);line(a,at(p[0],p[1]+.035),tip,clamp(q*18-16),guide,.8);line(a,at(p[0],p[1]-.035),tip,clamp(q*18-17),guide,.8);}
function drawOm(a){const top=7,first=11,hold=16,last=17,t=a.turn,ph=a.phase;if(t<top){ladderBase(a,t,ph,omScale);const c=ladderOpening[t]||['A square','Close the fourth side of the square.'];cap(a,c[0],c[1],'Terms · the ladder');return;}const back=t===last;if(back&&ph>=0.4){omBack(a,span(ph,0.4,1));cap(a,'Back to the point','The board and seeds return.','Terms · no capture');return;}
 const grow=t===top?ph:back?closeQ(ph):1;ladderBase(a,top,0,omTransform(grow));a=depthLayer(a,grow);const rowDone=t<first?t-top:4,loop=t<10?0:t===10?ph:back?closeQ(ph):1;omLoop(a,loop);
 for(let p=0;p<32;p++){const [row,col]=omRowCol(p),q=row<rowDone?1:row===rowDone&&t<first?ph:0;surfaceRing(a,op(p),(row<2?.10:.035)*clamp(q*8-col)*grow,row<2?ink:guide);}
 const step=t>=first&&t<hold?t-first:-1,offset=step>=0?omOffsets[step]:t>=hold?omOffsets.at(-1):0,base=posSeeds(omInitial,omEv.all.slice(0,offset)),pass=step>=0?omEv.out[step]:[],ids=pass.map(e=>e.id),small=p=>p>=16;
 let positions=seedLayout(base,op,small),done=0,local=0,lift=0;
 if(step>=0){lift=span(ph,.02,.20);const carry=base.map((s,id)=>ids.includes(id)?{pit:-1,slot:s.slot}:{...s}),fromHand=seedLayout(carry,op,small,ids);if(ph<.20){positions=positions.map((p,id)=>mix(p,fromHand[id],ids.includes(id)?lift:0));}else{const z=span(ph,.20,.90)*pass.length;done=Math.min(pass.length,Math.floor(z));local=done<pass.length?z-done:0;for(let i=0;i<done;i++)carry[pass[i].id]={...pass[i].to};const a0=seedLayout(carry,op,small,ids);if(done<pass.length){const next=carry.map(s=>({...s}));next[pass[done].id]={...pass[done].to};const a1=seedLayout(next,op,small,ids);const u=ramp(local,0,1);positions=a0.map((p,id)=>mix(p,a1[id],u));const id=pass[done].id;positions[id][2]+=(.12-((a0[id][2]||0)+(a1[id][2]||0))/2)*Math.sin(Math.PI*u);}else positions=a0;}}
 const hand=step>=0?span(ph,.05,.19)*(1-span(ph,.84,1)):0;if(hand>0){const P=[at(-.23,.38,.15),at(-.23,-.07,.15),at(.23,-.07,.15),at(.23,.38,.15)];for(let i=0;i<3;i++)line(a,P[i],P[i+1],hand,guide);}
 const lastId=omEv.out.at(-1).at(-1).id,prevId=step>0?omEv.out[step-1].at(-1).id:-1;
 base.forEach((s,id)=>{const [row,col]=omRowCol(s.pit),q=row<rowDone?1:row===rowDone&&t<first?clamp(ph*8-col):0,r=(id>=64?1.4:3)*q*grow,p=positions[id];dot(a,p,r,id>=64?guide:ink);let goldQ=0;if(step>=0){const k=ids.indexOf(id);if(ph<.2&&k>=0)goldQ=lift;else if(ph>=.2&&k>=0){if(k>=done)goldQ=1;else if(k===done-1)goldQ=done===pass.length?1:1-span(local,.82,1);}if(id===prevId)goldQ=Math.max(goldQ,prevQ(ph));}else if((t===hold||back)&&id===lastId)goldQ=1;if(goldQ>0)dot(a,p,r*goldQ,gold);});
 if(t>=top&&t<first){const ends=[7,8,23,24],k=t-top;if(k>0)surfaceShine(a,op(ends[k-1]),k-1<2?.12:.05,prevQ(ph));surfaceShine(a,op(ends[k]),k<2?.12:.05,nextQ(ph));}if(step===0)surfaceShine(a,op(24),.05,prevQ(ph));
 if(step>=0){if(step>0)surfaceShine(a,op(omweso[step-1].path.at(-1)),.12,prevQ(ph));surfaceShine(a,op(omweso[step].source),.12,span(ph,0,.15)*(1-span(ph,.19,.35)));surfaceShine(a,op(omweso[step].path.at(-1)),.12,nextQ(ph));}else if(t===hold)surfaceShine(a,op(omweso.at(-1).path.at(-1)),.12,1);else if(back)surfaceShine(a,op(omweso.at(-1).path.at(-1)),.12,closeQ(ph));
 if(t<first)cap(a,`Set row ${t-top+1} of 4 · four seeds per pit`,t===10?'The hairline and arrow show the sowing loop.':'Each player has two rows of eight.','Terms · common opening, chosen');else if(step>=0)cap(a,`Move 1 · pass ${step+1} of 5`,omweso[step].occupied?'It was occupied: lift it and sow again.':'It was empty: the turn ends.','Terms · lifted, not captured');else if(back)cap(a,'Back to the point','The board and seeds return.','Terms · no capture');else cap(a,'The last seed fell in an empty pit: the turn ends','Its one seed and pit stay gold.','Terms · lifted, not captured');}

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

const pebbleP=[at(-0.63,-0.52,-.15),at(-0.05,-0.52,0),at(0.53,-0.52,.15)];
function pebblePoint(a,u){const p=pebbleP[0],origin=at(p[0],p[1],0);dot(a,origin,5.2*(1-u),gold);ring(a,origin,0.063*(1-u),gold,1.35);dot(a,at(p[0],p[1],p[2]*u),5*u,ink);}
function drawPebbles(a){const top=1,hold=4,last=5,t=a.turn,ph=a.phase;if(open(a,top))return;const back=t===last;if(back&&endBack(a,top)){cap(a,'Back to the point','The pebbles draw back.','Terms · board and moves not recovered');return;}const g=back?closeQ(ph):1;pebblePoint(a,t===top?ph:back?g:1);for(let i=1;i<3;i++){const q=t>i+1?1:t===i+1?ph:0;dot(a,at(pebbleP[i][0],pebbleP[i][1],pebbleP[i][2]*q*g),5*q*g,ink);}if(t===3)line(a,at(-0.77,-0.52,-.1862068966*g),at(0.67,-0.52,.1862068966*g),nextQ(ph),gold,1.4);if(t===hold)line(a,at(-0.77,-0.52,-.1862068966*g),at(0.67,-0.52,.1862068966*g),1,gold,1.4);if(back)line(a,at(-0.77,-0.52,-.1862068966*g),at(0.67,-0.52,.1862068966*g),g,gold,1.4);cap(a,back?'Back to the point':t===hold?'Three pebbles form a winning line':`Set pebble ${t} of 3`,'The Roman description says a line of three wins.','Terms · board and legal moves not recovered');}

// End-of-turn states used by both the drawing and the independent replay checker.
export const endStates={binary:binaryEnd,tchoukaillon:tchEnd,omweso:omEnd,hanoi:hanoiStates.slice(1),river:riverStates.slice(1),pebbles:[1,2,3,3]};
export const visualGeometry={bp,bs,tp,ts,op,os,hp,diskPos,widths,rp,pebbleP};
export const studies=[
 makeStudy('seed-counting','seed counting',17,'An alt of the ladder through its stroke, state 2. The brief gives the exchanges; eleven is our chosen heap.',drawBinary),
 makeStudy('tchoukaillon','Tchoukaillon',11,'An alt of the ladder through its stroke, state 2. The brief gives the rule; a search chooses a six-seed winning board.',drawTch),
 {...makeStudy('omweso','Omweso',18,'An alt of the ladder through its clean square, state 7. The brief gives the relay; four seeds per pit is our chosen common opening. Capture conditions are not supplied.',drawOm),turnDuration:t=>t>=11&&t<=15?6000:2600},
 makeStudy('hanoi','the Tower of Hanoi',14,'An alt of the ladder through its triangle, state 4. The brief gives the legal move and minimum; three disks are our choice.',drawHanoi),
 makeStudy('river-crossing',"Alcuin’s river crossing",12,'An alt of the ladder through its stroke, state 2. The brief gives the passenger limit and unattended bank rule.',drawRiver),
 makeStudy('three-pebbles','the Roman three-pebble game',6,'An alt of the ladder through its point, state 1. The brief preserves the line of three; the board and legal moves are not recovered.',drawPebbles)
];

// A state for every turn; null means the ladder or the fold with no game pieces.
export const turnStates=Object.fromEntries(studies.map(st=>{
 const id=st.id.slice('glyph-to-'.length),states=Array(st.period).fill(null);
 if(id==='seed-counting'){states[2]=[11,0,0,0];binaryEnd.forEach((s,i)=>states[3+i]=s);for(let t=11;t<=15;t++)states[t]=binaryEnd.at(-1);}
 if(id==='tchoukaillon'){states[2]=tchCounts;tchEnd.forEach((s,i)=>states[3+i]=s);states[9]=tchEnd.at(-1);}
 if(id==='omweso'){for(let row=0;row<4;row++)states[7+row]=omwesoStart.map((n,p)=>omRowCol(p)[0]<=row?n:0);omEnd.forEach((s,i)=>states[11+i]=s);states[16]=omEnd.at(-1);}
 if(id==='hanoi'){states[4]=hanoiStates[0];hanoiStates.slice(1).forEach((s,i)=>states[5+i]=s);states[12]=hanoiStates.at(-1);}
 if(id==='river-crossing'){states[2]=riverStates[0];riverStates.slice(1).forEach((s,i)=>states[3+i]=s);states[10]=riverStates.at(-1);}
 if(id==='three-pebbles'){for(let t=1;t<=4;t++)states[t]=Math.min(t,3);}
 return [id,states];
}));
