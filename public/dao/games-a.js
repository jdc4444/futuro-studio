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
const honPlaces={left:[-.63,-.48],right:[.63,-.48]};
export function honHandGeometry(origin,mirror,shown){
 const tf=(x,y)=>P(origin[0]+mirror*x,origin[1]+y),bases=[],tips=[];
 for(let k=0;k<5;k++){let x=.28*(4-k)/4;bases.push(tf(x,.26));tips.push(tf([.40,.27,.14,.04,-.04][k],.60));}
 return {palm:[tf(0,0),tf(.28,0),tf(.28,.26),tf(0,.26)],bases,tips,shown};
}
const honHand=(side,count)=>({...hand(side,honPlaces[side],BIG,side==='left'?1:-1,countShape(count),side==='left'?ink:blue),style:'hon'});
function honStates(){
 const b=makeBuilder(2),s=b.s,step=b.step,call=[P(-.84,-.48),P(.84,-.48)];
 const set=(id,p,text)=>{s.labels=s.labels.filter(l=>l.id!==id);s.labels.push({id,p,text:String(text)});};
 const lift=(id)=>{s.labels=s.labels.filter(l=>l.id!==id);};
 step({layout:'hon',rings:[{id:'focus',p:P(-.98,.58),r:.07,c:gold}]},'The stroke makes room','Two players will show fingers.','Terms · three rounds');
 gameData.hon.forEach((r,n)=>{
  s.hands=[honHand('left',r.left),honHand('right',r.right)];s.rings=[{id:'focus',p:P(0,.05),r:.06,c:gold}];s.links=[];
  step({},`Round ${n+1} of 3 · reveal ${r.left} and ${r.right}`,'Each hand has five places; the inner slant is the thumb.','Terms · count both hands');
  for(let who=0;who<2;who++){
   if(n===0){set('calls-word'+who,P(who?.84:-.84,-.34),'calls');s.rings=[{id:'focus',p:P(who?.84:-.84,-.34),r:.06,c:gold}];step({},`Round 1 · ${who?'right':'left'} calls`,'This word names the player’s guess.','Terms · one call per player');}
   set('call'+who,call[who],r.calls[who]);s.rings=[{id:'focus',p:call[who],r:.07,c:gold}];step({},`Round ${n+1} of 3 · ${who?'right':'left'} calls ${r.calls[who]}`,'Each player guesses the combined sum.','Terms · the number beside the wrist is the call');
  }
  const positions=[honHandGeometry(honPlaces.left,1,countShape(r.left)),honHandGeometry(honPlaces.right,-1,countShape(r.right))],total=r.left+r.right;
  for(let i=0;i<total;i++){const p=i<r.left?positions[0].tips[i]:positions[1].tips[i-r.left];set('sum-value',P(0,-.20),i+1);s.rings=[{id:'count',p,r:.045,c:gold}];step({},`Round ${n+1} of 3 · finger ${i+1} of ${total}`,'The ring visits one raised fingertip at a time.',`Count · ${i+1} of ${total}`);}
  set('sum-word',P(0,-.34),'sum');s.rings=[{id:'sum-mark',p:P(0,-.20),r:.07,c:gold}];step({},`Round ${n+1} of 3 · sum ${total}`,'The middle number is the sum of the raised fingers.','Terms · the sum is counted');
  s.links=r.calls.flatMap((x,i)=>x===total?[{id:'result'+i,p:P(0,-.20),q:call[i],c:gold}]:[]);s.rings=s.links.length?[]:[{id:'tie',p:P(0,-.20),r:.10,c:gold}];
  step({},`Round ${n+1} of 3 · ${r.result==='tie'?'tie':r.result+' wins'}`,`The sum is ${total}; calls are ${r.calls[0]} and ${r.calls[1]}.`,'Terms · a gold line joins each correct call');
  if(n===gameData.hon.length-1){s.rings.push({id:'hold',p:P(0,-.20),r:.08,c:gold});step({},'Round 3 is a tie','Both calls match the sum of four.','Terms · two correct calls');return;}
  for(const id of ['sum-word','sum-value','call0','call1',...(n===0?['calls-word0','calls-word1']:[])]){lift(id);s.links=[];s.rings=[{id:'focus',p:id==='call0'?call[0]:id==='call1'?call[1]:P(0,-.20),r:.05,c:gold}];step({},`Round ${n+1} · ${id.startsWith('calls')?'call word':id.startsWith('call')?'call':'sum'} lifts`,'The numbers leave one at a time.','Terms · palms stay for the next round');}
  s.hands=[honHand('left',0),honHand('right',0)];s.rings=[{id:'focus',p:P(0,-.20),r:.05,c:gold}];step({},`Round ${n+1} of 3 · fingers fold`,'The palms and five finger places stay.','Terms · ready for the next round');
 });return b;
}
export const cradlePosts={
 left:Array.from({length:5},(_,i)=>P(-.5,-.26+.13*i)),
 right:Array.from({length:5},(_,i)=>P(.5,-.26+.13*i))
};
// Logical strings, in order: near, far, and the two strands on each palm.
export function cradleSegments(mode){
 const l=cradlePosts.left,r=cradlePosts.right,lt=l[0],ll=l[4],rt=r[0],rl=r[4];
 const lm=mode==='loop'?P(-.47,-.13):r[1],rm=mode==='both'||mode==='held'?l[1]:P(.47,-.13);
 return [{id:'near',p:lt,q:rt},{id:'far',p:rl,q:ll},{id:'L1',p:lt,q:lm},{id:'L2',p:ll,q:lm},{id:'R1',p:rt,q:rm},{id:'R2',p:rl,q:rm}];
}
function cradleStates(){
 const b=makeBuilder(2),s=b.s,step=b.step;
 step({layout:'hon',rings:[{id:'focus',p:P(-.98,.58),r:.07,c:gold}]},'The stroke makes room','The hands will be seen from above.','Terms · Opening A');
 s.rings=[];s.cradle={columns:'left',mode:null,action:null,highlight:'left'};step({},'The left hand enters','Five posts stand for five fingers.','Terms · thumb nearest the player');
 s.cradle.columns='both';s.cradle.highlight='right';step({},'The right hand enters','The two hands each have five finger posts.','Terms · thumb, index, middle, ring, little');
 s.cradle.highlight=null;s.labels.push({id:'thumb-letter',p:P(-.66,-.26),text:'T'});s.rings=[{id:'label-focus',p:P(-.76,-.26),r:.035,c:gold}];step({},'T marks the thumb','The nearest post is the thumb.','Terms · T is thumb');
 s.labels.push({id:'little-letter',p:P(-.66,.26),text:'L'});s.rings=[{id:'label-focus',p:P(-.76,.26),r:.035,c:gold}];step({},'L marks the little finger','The farthest post is the little finger.','Terms · L is little');
 s.rings=[];s.cradle.mode='loop';step({},'A closed loop on both hands','The near, far and two palm strings make one loop.','Terms · string goes around thumbs and little fingers');
 s.cradle.mode='first';s.cradle.action='right';step({},'Pick-up 1 of 2 · right index','The right index takes the string across the left palm.','Terms · the carried strand is gold');
 s.cradle.mode='both';s.cradle.action='left';step({},'Pick-up 2 of 2 · left index','The left index takes the right palm string between the first strands.','Terms · the carried strand is gold');
 s.cradle.mode='held';s.cradle.action=null;step({},'Opening A is complete','Both pickups hold the six strands.','Terms · the opening stays');return b;
}
function shouStates(){
 const b=makeBuilder(1),s=b.s,step=b.step;
 s.hands=[hand('left',handPlaces.left,BIG,1,'paper',gold)];step({},'The left hand opens','The rule is not recovered.','Terms · a witness describing play would complete it');
 s.hands[0].color=ink;s.hands.push(hand('right',handPlaces.right,BIG,-1,'paper',gold));step({},'The right hand opens','The rule is not recovered.','Terms · a witness describing play would complete it');
 s.hands[1].color=blue;step({},'Two open hands','The rule is not recovered.','Terms · a witness describing play would complete it');return b;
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
 if(layout==='hon')return P(-.98+(p[0]+.63),-.58+(p[1]+.52)*(1.16/.87));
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
function addHonHand(out,h){
 const g=honHandGeometry(h.origin,h.mirror,h.fingers),p=g.palm;
 for(let i=0;i<4;i++)out.push(L(`${h.name}-palm${i}`,p[i],p[(i+1)%4],h.color,1));
 for(let i=0;i<5;i++){out.push(D(`${h.name}-place${i}`,g.bases[i],3,h.color));if(h.fingers[i]){out.push(L(`${h.name}-raised${i}`,g.bases[i],g.tips[i],h.color,1));out.push(D(`${h.name}-tip${i}`,g.tips[i],3,h.color));}}
}
function addArrow(out,a){
 const p=mix(a.from,a.to,.12),q=mix(a.from,a.to,.88),dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
 out.push(L(a.id,p,q,a.c,1.2));
 out.push(L(a.id+'a',q,P(q[0]-.07*ux+.035*uy,q[1]-.07*uy-.035*ux),a.c,1.2));
 out.push(L(a.id+'b',q,P(q[0]-.07*ux-.035*uy,q[1]-.07*uy+.035*ux),a.c,1.2));
}
function addString(out,s){
 if(!s.strings.length)return;
 const left=s.hands.find(h=>h.name==='left'),right=s.hands.find(h=>h.name==='right');if(!left||!right)return;
 const l=handGeometry(left.origin,left.scale,left.mirror,left.fingers),r=handGeometry(right.origin,right.scale,right.mirror,right.fingers);
 const held={'left thumb':l[0][0],'left little':l[4][0],'right little':r[4][0],'right thumb':r[0][0]};
 const [lt,lp,rp,rt]=gameData.cradle.holders.map(x=>held[x]),mode=s.strings[0],pickup=mode!=='loop',both=mode==='both'||mode==='held';
 const lm=both?r[1][0]:mix(lt,lp,.5),rm=pickup?l[1][0]:mix(rt,rp,.5);
 const rightGold=mode==='left'||mode==='loop'||mode==='held',leftGold=mode==='both'||mode==='loop'||mode==='held';
 [[lt,rt,mode==='loop'?gold:ink],[lp,rp,mode==='loop'?gold:ink],[lt,lm,leftGold?gold:ink],[lm,lp,leftGold?gold:ink],[rt,rm,rightGold?gold:ink],[rm,rp,rightGold?gold:ink]].forEach(([p,q,c],i)=>out.push(L('string'+i,p,q,c,1.3)));
 const hooks=[['lt',lt,mode==='loop'?gold:ink],['lp',lp,mode==='loop'?gold:ink],['rp',rp,mode==='loop'?gold:ink],['rt',rt,mode==='loop'?gold:ink]];
 if(pickup)hooks.push(['li',l[1][0],rightGold?gold:ink]);if(both)hooks.push(['ri',r[1][0],leftGold?gold:ink]);
 for(const [id,p,c] of hooks){const points=[P(p[0]-.025,p[1]+.018),P(p[0]-.025,p[1]-.025),P(p[0]+.025,p[1]-.025),P(p[0]+.025,p[1]+.018)];for(let i=1;i<points.length;i++)out.push(L(`hook-${id}-${i}`,points[i-1],points[i],c,1.3));}
}
function addCradle(out,c){
 const sets=c.columns==='both'?['left','right']:['left'];
 for(const side of sets){const ps=cradlePosts[side],color=c.highlight===side?gold:side==='left'?ink:blue;out.push(L(`palm-${side}`,P(side==='left'?-.66:.66,ps[0][1]),P(side==='left'?-.66:.66,ps[4][1]),guide,1));
  ps.forEach((p,i)=>out.push(D(`post-${side}-${i}`,p,3,color)));}
 if(!c.mode)return;
 const seg=cradleSegments(c.mode),leftOpen=c.mode==='loop',rightOpen=c.mode==='loop'||c.mode==='first';
 const lstart=[P(-.47,-.235),P(-.47,.235)],rstart=[P(.47,-.235),P(.47,.235)];
 seg.forEach((v,i)=>{let color=c.mode==='loop'?gold:c.mode==='first'&&(i===2||i===3)?gold:c.mode==='both'&&(i===4||i===5)?gold:c.mode==='held'&&i>=2?gold:ink;
  let p=v.p;if(i===2&&leftOpen)p=lstart[0];if(i===3&&leftOpen)p=lstart[1];if(i===4&&rightOpen)p=rstart[0];if(i===5&&rightOpen)p=rstart[1];
  out.push(L('str-'+v.id,p,v.q,color,1.3));});
 // A closed palmar path turns round the outsides of its holding posts.
 const addHook=(id,points,color)=>{for(let i=1;i<points.length;i++)out.push(L(`str-hook-${id}-${i}`,points[i-1],points[i],color,1.3));};
 const hookColor=c.mode==='loop'?gold:ink;
 if(leftOpen){addHook('lt',[cradlePosts.left[0],P(-.53,-.26),P(-.53,-.235),lstart[0]],hookColor);addHook('ll',[cradlePosts.left[4],P(-.53,.26),P(-.53,.235),lstart[1]],hookColor);}
 if(rightOpen){addHook('rt',[cradlePosts.right[0],P(.53,-.26),P(.53,-.235),rstart[0]],hookColor);addHook('rl',[cradlePosts.right[4],P(.53,.26),P(.53,.235),rstart[1]],hookColor);}
}
function scene(state,top){
 const marks=ladderCache[top].map(m=>({...m,p:transform(m.p,state.layout),...(m.q?{q:transform(m.q,state.layout)}:{}),c:state.layout==='base'?m.c:(m.c===gold?ink:m.c)}));
 state.hands.forEach(h=>h.style==='hon'?addHonHand(marks,h):addHand(marks,h));state.legend.forEach(h=>addHand(marks,h));state.arrows.forEach(a=>addArrow(marks,a));
 state.markers.forEach(m=>marks.push(D(m.id,m.p,4,m.c)));
 state.rings.forEach(r=>marks.push(R(r.id,r.p,r.r,r.c)));
 state.dots.forEach(d=>marks.push(D(d.id,d.p,3,d.c)));
 state.links.forEach(l=>marks.push(L(l.id,l.p,l.q,l.c,1))); 
 addString(marks,state);
 if(state.cradle)addCradle(marks,state.cradle);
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
 if(which===2){
  for(const m of sc.marks){
   const h=state.hands.find(v=>m.id.startsWith(v.name+'-'));
   if(h){const z=h.name==='left'?-.15:.15;shiftMark(m,z);
    const match=m.id.match(/-place(\d)$/);if(match&&!h.fingers[Number(match[1])]){
     const q=withZ(m.p,h.name==='left'?.07:-.07);extra.push(L(`fold-${h.name}-${match[1]}`,m.p,q,h.color,1));m.p=q;
    }}
   else if(m.id.startsWith('result')){if(m.q)m.q=withZ(m.q,m.q[0]<0?-.15:.15);}
   else if(state.layout==='hon'&&m.type==='ring'&&Math.abs(m.p[0])>.2)shiftMark(m,m.p[0]<0?-.15:.15);
  }
  sc.labels.forEach(l=>{if(l.id.startsWith('call'))l.p=withZ(l.p,l.p[0]<0?-.15:.15);});
 }
 if(which===3&&state.cradle){
  for(const m of sc.marks){
   if(m.id.startsWith('str-'))shiftMark(m,.08);
   else if(m.id.startsWith('post-')){const base=m.p;m.p=withZ(base,.12);extra.push(L(`stem-${m.id}`,base,m.p,m.c,1));}
  }
 }
 if(which===4){for(const m of sc.marks){const h=state.hands.find(v=>m.id.startsWith(v.name+'-'));if(h)shiftMark(m,h.name==='left'?-.15:.15);}}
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
// Cradle-only motion: the index post crosses to the other palm, hooks, and returns.
function drawCradleMove(a,from,to,p,side){
 const post=`post-${side}-1`,lineIds=side==='right'?['str-L1','str-L2']:['str-R1','str-R2'],steadyIds=side==='left'?['str-L1','str-L2']:[],stem=`stem-${post}`,exclude=new Set([post,stem,...lineIds,...steadyIds]);
 const clean=sc=>({marks:sc.marks.filter(m=>!exclude.has(m.id)),labels:sc.labels});tween(a,clean(from),clean(to),p);
 const A=new Map(from.marks.map(m=>[m.id,m])),B=new Map(to.marks.map(m=>[m.id,m]));
 // Keep the first pickup visible while its gold recedes to ink.
 for(const id of steadyIds){const x=A.get(id),y=B.get(id);if(p===0)drawMark(a,x);else {drawMark(a,y);drawMark(a,x,1-clamp(p*2));}}
 const original=A.get(post),target=B.get(post),home=target.p,across=P(side==='right'?-.47:.47,-.13);
 const atPalm=withZ(across,.12),pos=p<.35?mix(home,atPalm,ramp(p,0,.35)):p<.50?atPalm:mix(atPalm,home,ramp(p,.50,1));
 drawMark(a,L(stem,withZ([pos[0],pos[1],0],0),pos,original.c,1));drawMark(a,{...target,p:pos,c:original.c});
 for(const id of lineIds){const x=A.get(id),y=B.get(id),anchor=mix(x.p,y.p,ramp(p,.35,.65)),tip=p<.5?x.q:mix(x.q,y.q,ramp(p,.5,1)),lift=.10*ramp(p,.18,.35)*(1-ramp(p,.75,1)),m={...y,p:anchor,q:withZ(tip,lift)};
  if(x.c===y.c)drawMark(a,m);else if(p===1)drawMark(a,m);else{drawMark(a,{...m,c:x.c});drawMark(a,m,clamp((p-.35)/.15));}}
}
function drawCradleLoop(a,from,to,p){
 const part=sc=>({marks:sc.marks.filter(m=>!m.id.startsWith('str-')),labels:sc.labels});tween(a,part(from),part(to),p);
 const map=new Map(to.marks.map(m=>[m.id,m])),order=[['str-near',0],['str-hook-rt-1',0],['str-hook-rt-2',0],['str-hook-rt-3',0],['str-R1',0],['str-R2',1],['str-hook-rl-3',1],['str-hook-rl-2',1],['str-hook-rl-1',1],['str-far',0],['str-hook-ll-1',0],['str-hook-ll-2',0],['str-hook-ll-3',0],['str-L2',0],['str-L1',1],['str-hook-lt-3',1],['str-hook-lt-2',1],['str-hook-lt-1',1]];
 order.forEach(([id,reverse],i)=>{const m=map.get(id),v=reverse?{...m,p:m.q,q:m.p}:m;drawMark(a,v,clamp(p*order.length-i));});
}
const builders=[janStates(),sansStates(),honStates(),cradleStates(),shouStates()];
const ids=['glyph-to-jan-ken','glyph-to-sansukumi','glyph-to-hon-ken','glyph-to-cats-cradle','glyph-to-shoushiling'];
// Every entry is the complete logical state at the END of one game turn.
export const turnStates=Object.fromEntries(builders.map((b,i)=>[ids[i],b.states]));
export function expectedScene(id,index){const i=ids.indexOf(id);if(i<0)throw Error('unknown study');return sceneDepth(builders[i].states[index],builders[i].top,i);}
const titles=['jan-ken','sansukumi','hon-ken',"cat’s cradle",'shoushiling'];
const handDetails='The hands are simplified palm outlines with single strokes for the fingers and dots at the tips.';
const details=[`An alt of “From zero to a neural network” at the triangle. The brief gives the throws and order; three rounds are our choice. ${handDetails}`,'An alt of “From zero to a neural network” at the triangle. The brief gives the three role cycles and says their gestures are not recorded.',`An alt of “From zero to a neural network” at the stroke. The brief gives the calls and sum; three rounds are our choice. ${handDetails}`,`An alt of “From zero to a neural network” at the stroke. Opening A follows the brief’s account of Jayne. ${handDetails}`,`An alt of “From zero to a neural network” at the point. The brief says the rule is not recovered. ${handDetails}`];
export const studies=builders.map((b,i)=>({id:ids[i],title:`From zero to ${titles[i]}`,group:'Games from zero',period:b.top+b.states.length+1,turnMs:2600,turnDuration:2600,animateStep:true,planar:false,view:[.35,.22],details:details[i],draw(a){
 const t=a.turn,p=a.phase;
 if(t<b.top){ladderBase(a,t,p);const c=ladderOpening[t];a.caption(`${c[0]}\n${c[1]}\nTerms · from zero`);return;}
 const index=t-b.top;
 if(index===b.states.length){if(p<.5)tween(a,sceneDepth(b.states.at(-1),b.top,i),sceneDepth(initial(),b.top,i),p*2);else ladderBack(a,(p-.5)*2,b.top);a.caption('Back to the point\nThe ladder folds back the way it came.\nTerms · back to zero');return;}
 const from=index===0?sceneDepth(initial(),b.top,i):sceneDepth(b.states[index-1],b.top,i),to=sceneDepth(b.states[index],b.top,i);
 if(i===0&&b.states[index].cap[0].includes(' · beat ')){const dy=-.12*Math.sin(Math.PI*p),dz=.1*Math.sin(Math.PI*p);for(const sc of [from,to])for(const m of sc.marks)if(m.id.startsWith('left-')||m.id.startsWith('right-')){m.p=[m.p[0],m.p[1]+dy,(m.p[2]||0)+dz];if(m.q)m.q=[m.q[0],m.q[1]+dy,(m.q[2]||0)+dz];}}
 if(i===3&&b.states[index].cradle?.action)drawCradleMove(a,from,to,p,b.states[index].cradle.action);
 else if(i===3&&b.states[index].cradle?.mode==='loop')drawCradleLoop(a,from,to,p);
 else tween(a,from,to,p);a.caption(b.states[index].cap.join('\n'));
}}));
