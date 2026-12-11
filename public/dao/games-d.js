import { ladderBase, ladderBack, setLetter, ladderOpening, at, mix, clamp, span, ink, blue, gold, guide } from './glyph-ladder.js';

export const data = {
  stag: [['stag','stag'], ['stag','hare'], ['hare','stag'], ['hare','hare']],
  balance: [true,true,true,false],
  pennies: [['H','H'],['H','T'],['T','H'],['T','T']],
  dilemma: [['C','C'],['C','C'],['C','D'],['D','C'],['C','C'],['C','C']],
  urns: [{thing:0,signal:0,guess:0},{thing:1,signal:1,guess:0},{thing:0,signal:0,guess:0},{thing:1,signal:1,guess:1},{thing:0,signal:0,guess:0},{thing:0,signal:0,guess:0}],
  letters: [...'THE QUICK'], guesses: [1,2,3,1,1,2,1,2,1],
  wrong: [[],['O'],['A','I'],[],[],['A'],[],['T'],[]],
  coins: [['H','H','T'],['T','T','T'],['H','T','T'],['H','H','H'],['H','T','H'],['T','H','T']],
};
export const stagPay=([a,b])=>[a==='hare'?3:b==='stag'?4:0,b==='hare'?3:a==='stag'?4:0];
export const dilemmaPay=([a,b])=>a==='C'?(b==='C'?[3,3]:[0,5]):(b==='C'?[5,0]:[1,1]);
export const coinSum=row=>row.reduce((s,x)=>s+(x==='H'?3:2),0);
export const changes=data.coins.map((c,i)=>[coinSum(c),i]).filter(([v])=>v===6||v===9).map(x=>x[1]);

// State is kept separately from the animation, so the check can replay and compare it.
export const turnStates = {
  stag: Array.from({length:9},(_,n)=>({outcomes:Math.min(4,n),tries:Math.max(0,n-4)})),
  pennies: Array.from({length:6},(_,n)=>({reveals:Math.min(n,4),scores:data.pennies.slice(0,n).reduce((s,p)=>(s[p[0]===p[1]?0:1]++,s),[0,0])})),
  dilemma: data.dilemma.map((_,i)=>({rounds:i+1,totals:data.dilemma.slice(0,i+1).reduce((s,p)=>{const q=dilemmaPay(p);return [s[0]+q[0],s[1]+q[1]]},[0,0])})),
  urns: Array.from({length:7},(_,n)=>{const tables=Array.from({length:4},()=>[1,1]); data.urns.slice(0,Math.max(0,n)).forEach(r=>{if(r.thing===r.guess){tables[r.thing][r.signal]++;tables[2+r.signal][r.guess]++;}});return {rounds:n,tables}}),
  letters: data.letters.map((_,i)=>({shown:i+1,guesses:data.guesses.slice(0,i+1)})),
  coins: Array.from({length:12},(_,i)=>({throws:Math.min(i+1,6),copied:Math.max(0,i-5)})),
};

const P=(x,y,z=0)=>at(x,y,z);
const DOT=3;
function d(a,p,c,u=1,size=DOT){if(u>.0001)a.dot(p,size*clamp(u),c,true);}
function r(a,p,rad,c,u=1,w=1.1){if(u>.0001)a.ring(p,rad*clamp(u),c,w);}
function l(a,p,q,c,u=1,w=1.1){if(u>.0001)a.line(p,mix(p,q,clamp(u)),c,w);}
function label(a,p,text,u){setLetter(a,p,text,clamp(u));}
function faceRim(a,p,rad,c,q){if(q<=.0001)return;const pt=i=>{const t=i*Math.PI/8;return P(p[0]+rad*q*Math.cos(t),p[1]+rad*q*Math.sin(t),p[2]||0);};for(let i=0;i<16;i++)a.line(pt(i),pt(i+1),c,1.1);}
// The fixed outline preserves the readable front view; the full-size polygon turns through it.
function spinRim(a,p,rad,c,q,theta){if(q<=.0001||Math.abs(Math.sin(theta))<.0001)return;const size=rad*q,point=k=>{const t=k*Math.PI/8;return P(p[0]+size*Math.cos(t)*Math.cos(theta),p[1]+size*Math.sin(t),(p[2]||0)+size*Math.cos(t)*Math.sin(theta));};for(let k=0;k<16;k++)a.line(point(k),point(k+1),c,1.1);}
// Stroke numerals can use gold; the stage's text labels have a fixed color.
const numeralSegments=(p,n)=>{const x=p[0],y=p[1],w=.026,h=.05,A=[x-w,y+h],B=[x+w,y+h],C=[x+w,y],D=[x+w,y-h],E=[x-w,y-h],F=[x-w,y];const s=[[A,B],[B,C],[C,D],[E,D],[F,E],[A,F],[F,C]],ids={'0':[0,1,2,3,4,5],'1':[1,2],'2':[0,1,6,4,3],'3':[0,1,6,2,3],'4':[5,6,1,2],'5':[0,5,6,2,3],'6':[0,5,6,4,2,3],'7':[0,1,2],'8':[0,1,2,3,4,5,6],'9':[0,1,2,3,5,6]};return ids[String(n)].map(i=>s[i]);};
function number(a,p,n,q,c=ink,opening=true){const chars=String(n).split(''),z=clamp(q);if(opening){const b=Object.create(a);b.label=()=>{};setLetter(b,p,String(n),z);}chars.forEach((ch,i)=>{const x=p[0]+(i-(chars.length-1)/2)*.075,qq=clamp(z*chars.length-i);for(const [p0,p1] of numeralSegments(P(x,p[1]),ch))l(a,p0,p1,c,qq,1.3);});}

const cap=(a,x,y,z)=>a.caption(`${x}\n${y}\n${z}`);
const birth=(age,i,a=0,b=1)=>span(age-i,a,b);
const fade=(v,i,total)=>span(v,i/total,(i+1)/total);
function hi(a,p,age,i,v,rad=.07){const u=Math.min(birth(age,i,.55,.9),1-span(age-i,1,1.2),v);r(a,p,rad,gold,u);}
function current(age,i,v){return Math.min(birth(age,i,.45,.85),1-span(age-i,1,1.2),v);}
function fly(a,from,to,c,age,i,start,end,v,size=3){const u=birth(age,i,start,end), q=Math.min(u,v);if(q>.001)d(a,mix(from,to,u),c,Math.min(1,u*8)*v,size);}
const strokeTarget=p=>P(-.82+(p[1]+.52)/.87*1.64,-.70+(p[0]+.63)*.001);
const squareTarget=p=>P(-.88+(p[0]+.63)/.87*1.05,-.34+(p[1]+.52)/.87*1.05);
// Add depth only to game marks. The opening ladder remains unchanged.
function gameDepth(a,key,age,v){
 if(key!=='dilemma'&&key!=='urns')return a;
 const q=Math.min(span(age,0,.3),v),b=Object.create(a),near=(x,y)=>Math.abs(x-y)<.0001;
 if(key==='dilemma'){
  const side=p=>p[0]<0?-1:p[0]>0?1:0;
  const depth=p=>{let z=side(p)*.12;for(let i=0;i<6;i++){const y=.39-i*.17;if(near(p[1],y)&&near(Math.abs(p[0]),.32))z=-side(p)*.12;}return z*q;};
  const point=p=>P(p[0],p[1],depth(p));
  b.line=(p,e,c,w)=>{let z0=depth(p),z1=depth(e);for(let i=0;i<6;i++){const y=.39-i*.17;if(near(p[1],y)&&near(e[1],y)&&near(Math.abs(p[0]),.78)&&Math.abs(e[0])<=.7801&&Math.abs(e[0])>=.3199){const u=clamp((.78-Math.abs(e[0]))/.46);z1=side(p)*.12*(1-2*u)*q;}}a.line(P(p[0],p[1],z0),P(e[0],e[1],z1),c,w);};
  b.dot=(p,r,c,f)=>a.dot(point(p),r,c,f);b.ring=(p,r,c,w)=>a.ring(point(p),r,c,w);b.label=(p,s)=>a.label(point(p),s);return b;
 }
 const jars=[geometry.speaker(0),geometry.speaker(1),geometry.listener(0),geometry.listener(1)];
 const isJar=p=>jars.find(j=>near(p[0],j[0])&&near(p[1],j[1]));
 b.line=(p,e,c,w)=>a.line(P(p[0],p[1],c===gold?.12*q:(p[2]||0)),P(e[0],e[1],c===gold?.12*q:(e[2]||0)),c,w);
 b.dot=(p,r,c,f)=>{const jar=jars.find(j=>Math.hypot(p[0]-j[0],p[1]-j[1])<.128);let z=0;if(jar)z=Math.max(-.1,Math.min(.1,-.1+.2*clamp((p[1]-jar[1]+.055)/.156)+(p[0]>jar[0]?.015:0)))*q;a.dot(P(p[0],p[1],z),r,c,f);};
 b.ring=(p,rad,c,w)=>{if(!isJar(p)){a.ring(P(p[0],p[1],c===gold?.12*q:0),rad,c,w);return;}if(rad<=.0001)return;for(let k=0;k<3;k++){const ang=k*Math.PI/3,count=16,pt=i=>{const t=i*2*Math.PI/count;return P(p[0]+rad*Math.cos(t)*Math.cos(ang),p[1]+rad*Math.sin(t),rad*Math.cos(t)*Math.sin(ang)*q);};for(let i=0;i<count;i++)a.line(pt(i),pt(i+1),c,w);}// A coincident 24-segment outline keeps the fine front edge readable.
 const edge=i=>{const t=i*Math.PI/12;return P(p[0]+rad*Math.cos(t),p[1]+rad*Math.sin(t),0);};for(let i=0;i<24;i++)a.line(edge(i),edge(i+1),c,w);};
 return b;
}
const studies=[];
const results={stag:'Stag and hare both pay 12',pennies:'A draw: two points each',dilemma:'Both players finish with 17',urns:'Five of six interpretations succeed',letters:'THE QUICK is revealed in 14 guesses',coins:'The cast figure and the figure it changes into'};
function make(key,id,title,top,moves,details,paint,caps){
 const tf=top===7?squareTarget:(key==='urns'||key==='coins')?p=>P(-.05+(p[1]+.52)*.11,-.72):key==='pennies'?p=>P(-.82+(p[1]+.52)/.87*1.64,-.55):strokeTarget;
 const original=top===7?p=>p.map(x=>x*.72):p=>p;
 const st={id:`glyph-to-${id}`,title:`From zero to ${title}`,group:'Games from zero',period:top+1+moves+2,turnMs:2600,turnDuration:2600,animateStep:true,planar:false,view:[.33,.20],details,
  draw(a){const t=a.turn,ph=a.phase,first=top+1,hold=first+moves,back=hold+1;
   if(t<top){ladderBase(a,t,ph,original);const c=ladderOpening[t]||['A square','Pull the fourth corner across.'];cap(a,c[0],c[1],'Terms · the ladder');return;}
   if(t===top){ladderBase(a,top,0,p=>mix(original(p),tf(p),ph));cap(a,'Make room for the game','The ladder stretches into its playing place.','Terms · the same shape');return;}
   if(t===back&&ph>=.60){const u=span(ph,.60,.78);if(ph<.78)ladderBase(a,top,0,p=>mix(tf(p),original(p),u));else {const b=top*(1-span(ph,.78,1)),bt=Math.min(top-1,Math.floor(b));ladderBase(a,bt,b-bt,original);}cap(a,'Back to the point','The game folds away, then the ladder returns.','Terms · return');return;}
   ladderBase(a,top,0,tf); const age=t>=hold?moves:t-first+ph, v=t===back?1-span(ph,0,.6):1;
   paint(gameDepth(a,key,age,v),age,v);
   if(t===back)cap(a,'Back to the point','The game folds away, then the ladder returns.','Terms · return');else if(t===hold)cap(a,results[key],'The finished result stays in view.','Terms · result');else {const c=caps(t-first,ph);cap(a,...c);}
  }};
 st.stateKey=key; st.firstTurn=top+1; studies.push(st);
}
const common='An alt of From zero to a neural network';
const cell=i=>P(i%2?-.0925:-.6175,i<2?.4475:-.0775);
const stagDot=(i,j,k)=>{const p=cell(i);return P(p[0]-.17+k*.095,p[1]-.07-j*.10);};
const balanceDot=(j,k)=>P(-.70+k*.14,j?-.68:-.51);
export const geometry={cell,stagDot,balanceDot,
 penny:(i,j)=>P(-.81+i*.54+(j?.075:-.075),.60), pennyLarge:j=>P(j?.25:-.25,.12), pennyScore:(j,k)=>P((j?.69:-.94)+k*.09,-.38),
 hand:(i,j,choice)=>{const y=.39-i*.17,sign=j?-1:1;return choice==='C'?[P(-sign*.78,y),P(-sign*.32,y)]:[P(-sign*.56,y),P(-sign*.97,y)];},
 total:(j,k)=>P((j?.16:-.94)+(k%20)*.039+Math.floor(k/5)*.012,-.60),
 thing:k=>P(-.94,k?-.32:.32), speaker:k=>P(-.56,k?-.32:.32), signal:k=>P(0,k?-.32:.32), listener:k=>P(.56,k?-.32:.32), guess:k=>P(.94,k?-.32:.32),
 letter:i=>P(-.80+i*.20,.02), guessDot:(i,k)=>P(-.80+i*.20,-.15-k*.075),
 coin:(i,j)=>P(-.82+j*.23,-.47+i*.18), coinLabel:i=>P(-.10,-.47+i*.18), coinLine:i=>-.47+i*.18,
};

make('stag','stag-hunt','stag hunt',7,9,`${common}, starting at the square. The brief gives stag 4 only against stag and hare 3 always. Four outcomes and four chosen tries show the three-quarter balance.`,
 (a,age,v)=>{
  const setup=Math.min(birth(age,0),fade(v,0,9));
  l(a,P(-.355,-.34),P(-.355,.71),guide,setup);l(a,P(-.88,.185),P(.17,.185),guide,setup);l(a,P(-.73,.68),P(-.51,.68),blue,setup);l(a,P(-.20,.68),P(.02,.68),blue,setup);
  [['stag',P(-.62,.74)],['hare',P(-.09,.74)],['stag',P(-.98,.45)],['hare',P(-.98,-.08)]].forEach(([s,p],i)=>label(a,p,s,Math.min(span(age,(i+1)/5,(i+2)/5),fade(v,i/5,9))));
  hi(a,P(-.355,.185),age,0,v,.08);
  data.stag.forEach((pair,i)=>{let q=stagPay(pair),u=birth(age,i+1,0,1),keep=fade(v,i+1,9);q.forEach((n,j)=>{for(let k=0;k<n;k++)d(a,stagDot(i,j,k),j?blue:ink,Math.min(span(u,(j*4+k)/8,(j*4+k+1)/8),keep),2.8);if(n){const p=stagDot(i,j,0),rise=Math.min(span(u,j*4/8,(j*4+1)/8),keep),top=P(p[0],p[1],n*.07*rise);l(a,p,P(p[0],p[1],n*.07),j?blue:ink,rise);d(a,top,j?blue:ink,rise,2.8);}});hi(a,cell(i),age,i+1,v,.16);});
  data.balance.forEach((met,i)=>{const add=met?4:0;for(let k=0;k<add;k++)d(a,balanceDot(0,i*4+k),ink,Math.min(birth(age,5+i,k/7,(k+1)/7),fade(v,5+i,9)),2.8);for(let k=0;k<3;k++)d(a,balanceDot(1,i*3+k),ink,Math.min(birth(age,5+i,(add+k)/7,(add+k+1)/7),fade(v,5+i,9)),2.8);hi(a,balanceDot(1,i*3+2),age,5+i,v,.055);});
  label(a,P(-.95,-.51),'stag',Math.min(birth(age,5,0,.4),fade(v,5,9)));label(a,P(-.95,-.68),'hare',Math.min(birth(age,5,.4,.8),fade(v,6,9)));
  const q=current(age,8,v);l(a,P(.90,-.71),P(.90,-.48),gold,q,1.2);
 },n=>n===0?['Four outcomes · name the two axes','First hunter down; second hunter across.','Terms · grey first, blue second']:n<=4?[`Outcome ${n} of 4 · ${data.stag[n-1].join(' and ')}`,'Stag pays 4 only when both choose stag; hare pays 3.','Payoffs · grey above blue']:['Try '+(n-4)+' of 4 · '+(data.balance[n-5]?'stag meets stag':'stag misses'),'Three stag meetings and four hares each pay 12.','Terms · upper stag, lower hare']);

make('pennies','matching-pennies','matching pennies',2,6,`${common}, starting at the stroke. The brief gives one point to the matcher on a match, or the other player on a mismatch. Four reveals are our choice.`,
 (a,age,v)=>{
  for(let j=0;j<2;j++){const side=j?1:-1;r(a,P(side*.82,-.55),.065,j?blue:ink,Math.min(birth(age,0,0,.2),v));label(a,P(side*.82,-.70),j?'different':'same',Math.min(birth(age,0,j*.18,j*.18+.18),fade(v,j,6)));}
  data.pennies.forEach((pair,i)=>{const round=i+1,u=age-round,keep=fade(v,i+1,6),archive=span(age-(i+2),0,.24),score=pair[0]===pair[1]?0:1;
   pair.forEach((face,j)=>{const center=geometry.pennyLarge(j),record=geometry.penny(i,j),grow=i===0?span(age,.28,.65):span(u,.22,.42),scale=.15+(.035-.15)*archive,p=mix(center,P(record[0],record[1],-.2*keep),archive),q=Math.min(grow,keep),c=j?blue:ink,cover=1-span(u,.45,.60),reveal=span(u,.59,.74);
    faceRim(a,p,scale,c,q);spinRim(a,p,scale,c,q,Math.PI*span(u,.45,.74));for(let k=-1;k<=1;k++)l(a,P(p[0]+(-.055+k*.045)*scale/.15,p[1]-.085*scale/.15,p[2]),P(p[0]+(-.010+k*.045)*scale/.15,p[1]+.085*scale/.15,p[2]),c,q*cover);
    if(face==='H'){faceRim(a,p,.068*scale/.15,c,q*reveal);d(a,p,c,q*reveal,4*scale/.15);}
   });
   const mark=current(age,round,v);l(a,P(-.065,.145),P(.065,.145),gold,mark,1.2);l(a,P(-.065,.095),P(.065,.095),gold,mark,1.2);if(score)l(a,P(-.035,.06),P(.035,.18),gold,mark,1.2);
   const prev=data.pennies.slice(0,i).filter(p=>(p[0]===p[1]?0:1)===score).length;
   fly(a,P(0,.12),geometry.pennyScore(score,prev),score?blue:ink,age,round,.74,.96,keep,3.2);
   hi(a,P(score?.82:-.82,-.55),age,round,v,.095);
  });
  const ready=span(age,5,5.85),full=Math.min(ready,v);number(a,P(-.82,-.28),2,Math.min(span(age,5.22,5.45),fade(v,3,6)),ink);number(a,P(.82,-.28),2,Math.min(span(age,5.48,5.72),fade(v,4,6)),ink);
  r(a,P(-.82,-.55),.095,gold,full);r(a,P(.82,-.55),.095,gold,full);
 },n=>{if(!n)return ['Two covered pennies','Same scores for the left; different scores for the right.','Terms · each head has two rings'];if(n===5)return ['Two points each','The four reveals are kept above.','Score · same 2, different 2'];const p=data.pennies[n-1],s=turnStates.pennies[n].scores;return [`Reveal ${n} of 4 · ${p.map(x=>x==='H'?'heads':'tails').join(' / ')}`,p[0]===p[1]?'Same faces: the left player scores.':'Different faces: the right player scores.',`Score · same ${s[0]}, different ${s[1]}`];});

make('dilemma','prisoners-dilemma',"the iterated prisoner's dilemma",2,6,`${common}, starting at the stroke. The brief gives the payoff ranking; 5, 3, 1, 0 and six rounds are our choices. Tit for tat meets one round-three defection.`,
 (a,age,v)=>{for(let j=0;j<2;j++)r(a,P(j?.82:-.82,-.70),.065,j?blue:ink,Math.min(birth(age,0,0,.2),v));data.dilemma.forEach((pair,i)=>{const pay=dilemmaPay(pair),keep=fade(v,i,6);
   pair.forEach((choice,j)=>{const [p,q]=geometry.hand(i,j,choice),u=Math.min(birth(age,i,.08,.32),keep),c=j?blue:ink;l(a,p,q,c,u);if(choice==='C')r(a,q,.035,c,u);else l(a,P(q[0],q[1]-.045),P(q[0],q[1]+.045),c,u);hi(a,q,age,i,v,.065);
    const pos=P(j?.18:-.18,.39-i*.17),show=Math.min(birth(age,i,.34+j*.17,.48+j*.17),keep);number(a,pos,pay[j],show,ink);number(a,pos,pay[j],Math.min(show,current(age,i,v)),gold,false);
    if(i===2)l(a,q,pos,gold,current(age,i,v),1.2);
   });
  });
  for(let j=0;j<2;j++){let sum=0,events=[];data.dilemma.forEach((pair,i)=>{const next=sum+dilemmaPay(pair)[j];if(i===0||next!==sum)events.push({i,value:next});sum=next;});events.forEach((event,k)=>{const next=events[k+1],stay=next?1-span(age,next.i+.2,next.i+.4):1,q=Math.min(birth(age,event.i,.70,.92),stay,fade(v,event.i,6));number(a,P(j?.82:-.82,-.57),event.value,q,j?blue:ink);});number(a,P(j?.82:-.82,-.57),17,Math.min(birth(age,5,.70,.92),current(age,5,v)),gold,false);}
  const words=Math.min(birth(age,0,0,.35),span(v,0,.35));l(a,P(-.70,.70),P(-.32,.70),ink,words);r(a,P(-.32,.70),.035,ink,words);l(a,P(.32,.70),P(.70,.70),ink,words);l(a,P(.70,.66),P(.70,.74),ink,words);label(a,P(-.51,.58),'gives',Math.min(words*2,1));label(a,P(.51,.58),'keeps',clamp(words*2-1));
 },n=>{const p=data.dilemma[n],q=dilemmaPay(p),s=turnStates.dilemma[n].totals;return [`Round ${n+1} of 6 · ${p.map(x=>x==='C'?'cooperate':'defect').join(' / ')}`,'An open hand gives; the barred hand keeps.',`Payoffs · ${q.join(' / ')}; running totals ${s.join(' / ')}`];});

make('urns','signaling-urns','signaling with urns',2,7,`${common}, starting at the stroke. The brief gives reinforcement on a correct interpretation. Two things, two signals, one starting ball of each kind, and six draws are our choices.`,
 (a,age,v)=>{
  const setup=Math.min(birth(age,0),fade(v,0,7));for(let k=0;k<2;k++){d(a,geometry.thing(k),ink,setup,2.8);d(a,geometry.guess(k),blue,setup,2.8);l(a,P(-.06,geometry.signal(k)[1]),P(.06,geometry.signal(k)[1]),ink,setup);}
  for(let u=0;u<4;u++){const p=u<2?geometry.speaker(u):geometry.listener(u-2);r(a,p,.13,guide,setup);for(let k=0;k<2;k++)d(a,P(p[0]+(k?.045:-.045),p[1]-.055),u<2?ink:blue,setup,2.8);}
  [['thing',-.94],['speaker',-.56],['signal',0],['listener',.56],['guess',.94]].forEach(([s,x],i)=>{const show=Math.min(span(age,i/5,(i+1)/5),1-span(age,2+(4-i)/5,2+(5-i)/5),v);label(a,P(x,.70),s,show);});
  hi(a,geometry.thing(0),age,0,v,.065);
  const counts=Array.from({length:4},()=>[1,1]);data.urns.forEach((e,i)=>{const start=i+1,success=e.thing===e.guess,keep=fade(v,start,7),thing=geometry.thing(e.thing),sp=geometry.speaker(e.thing),sig=geometry.signal(e.signal),li=geometry.listener(e.signal),guess=geometry.guess(e.guess),active=1-span(age-start,1,1.2);
    const path=[[thing,P(thing[0]+.08,thing[1])],[P(thing[0]+.08,thing[1]),P(sp[0]-.13,sp[1])],[P(sp[0]+.13,sp[1]),sig],[sig,P(li[0]-.13,li[1])],[P(li[0]+.13,li[1]),guess]];
    path.forEach(([p,q],j)=>l(a,p,q,gold,Math.min(birth(age,start,j*.105,(j+1)*.105),active,v),1.2));
    const finish=Math.min(birth(age,start,.56,.70),active,v);
    if(success){l(a,guess,P(.99,-.57),gold,finish);l(a,P(.99,-.57),P(-.99,-.57),gold,finish);l(a,P(-.99,-.57),thing,gold,finish);}else l(a,P(.82,guess[1]-.08),P(.82,guess[1]+.08),gold,finish,1.2);
    hi(a,thing,age,start,v,.065);hi(a,guess,age,start,v,.065);
    if(success)[[e.thing,e.signal],[2+e.signal,e.guess]].forEach(([u,k],j)=>{const p=u<2?geometry.speaker(u):geometry.listener(u-2),level=counts[u][k]++,dest=P(p[0]+(k?.045:-.045),p[1]-.055+level*.039);fly(a,P(p[0],p[1]+.10),dest,u<2?ink:blue,age,start,.70+j*.12,.81+j*.12,keep,2.8);d(a,dest,gold,Math.min(birth(age,start,.81+j*.12,.88+j*.12),active,v),2.8);});
  });
 },n=>{if(!n)return ['Two things, two signals, four urns','Each urn starts with one ball of each kind.','Terms · speaker grey, listener blue'];const e=data.urns[n-1];return [`Round ${n} of 6 · thing ${e.thing+1}, signal ${e.signal+1}, guess ${e.guess+1}`,e.thing===e.guess?'Correct: add a ball to each urn used.':'Wrong: the path is barred; add no balls.','Terms · the gold path follows the draw'];});

make('letters','next-letter','the next-letter game',2,9,`${common}, starting at the stroke. THE QUICK and the guess counts are illustrations, not measurements. Wrong guesses are O for H, A then I for E, A for U, and T for C.`,
 (a,age,v)=>data.letters.forEach((ch,i)=>{const p=geometry.letter(i),wrongs=data.wrong[i],u=clamp(age-i),keep=fade(v,i,9),slot=wrongs.length?.50/wrongs.length:0,start=wrongs.length?.62:.13;
  l(a,P(p[0]-.055,p[1]-.055),P(p[0]+.055,p[1]-.055),ink,Math.min(span(u,0,.07),keep));
  wrongs.forEach((guess,j)=>{const b=.08+j*slot,e=b+slot-.02,q=Math.min(span(u,b,b+.05),1-span(u,e-.08,e),keep),strike=Math.min(span(u,b+.08,b+.12),1-span(u,e-.04,e),keep);label(a,P(p[0],.24,(j+1)*.1*q),guess,q);l(a,P(p[0]-.055,.24,(j+1)*.1*q),P(p[0]+.055,.24,(j+1)*.1*q),gold,strike,1.2);const gd=geometry.guessDot(i,j),dq=Math.min(span(u,b,b+.05),keep);d(a,P(gd[0],gd[1],-.06*(j+1)*dq),ink,dq,2.8);});
  const gd=geometry.guessDot(i,wrongs.length),dq=Math.min(span(u,start,start+.05),keep);d(a,P(gd[0],gd[1],-.06*(wrongs.length+1)*dq),ink,dq,2.8);
  if(ch!==' '){const q=Math.min(span(u,start,start+.15),keep),pos=mix(P(p[0],.24,.1*q),p,span(u,start+.05,.96));label(a,pos,ch,q);}
  hi(a,p,age,i,v,.09);
 }), (n,ph)=>[ph<.8?`Guess ${n+1} of 9 · the next place`:`Place ${n+1} of 9 · ${data.letters[n]===' '?'space':data.letters[n]} in ${data.guesses[n]} guesses`, 'A crossed letter is wrong; try again.','Terms · guesses are illustrations, not measurements']);

make('coins','coin-cast','a three-coin cast',2,12,`${common}, starting at the stroke. The brief gives six bottom-up lines and changes 6 and 9. Heads 3, tails 2 is the usual convention and our choice; the throws are fixed examples.`,
 (a,age,v)=>{data.coins.forEach((coins,i)=>{const sum=coinSum(coins),change=sum===6||sum===9,keep=fade(v,i,12),u=age-i,y=geometry.coinLine(i),visible=1-span(u,1,1.22);
   coins.forEach((face,j)=>{const p=geometry.coin(i,j),q=Math.min(birth(age,i,j*.13,j*.13+.12),keep)*visible;faceRim(a,p,.07,ink,q);spinRim(a,p,.07,ink,q,2*Math.PI*span(u,.08+j*.13,.38+j*.13));const text=Math.min(birth(age,i,.10+j*.13,.20+j*.13),1-span(u,1+(2-j)*.06,1+(3-j)*.06),keep);label(a,p,face==='H'?'3':'2',text);});
   const equal=Math.min(birth(age,i,.48,.58),visible,keep);l(a,P(-.255,y+.025),P(-.185,y+.025),ink,equal);l(a,P(-.255,y-.025),P(-.185,y-.025),ink,equal);
   const sumq=Math.min(birth(age,i,.60,.72),keep);number(a,geometry.coinLabel(i),sum,sumq,change?gold:ink);
   const whole=sum===7||sum===9,draw=(full,q,col,x0,z=0)=>{if(full)l(a,P(x0,y,z),P(x0+.42,y,z),col,q,1.5);else {l(a,P(x0,y,z),P(x0+.16,y,z),col,q,1.5);l(a,P(x0+.26,y,z),P(x0+.42,y,z),col,q,1.5);}};
   const cast=Math.min(birth(age,i,.75,.96),keep);draw(whole,cast,ink,.02);draw(whole,Math.min(current(age,i,v),cast),gold,.02);
   const copy=Math.min(birth(age,6+i,.12,.9),fade(v,6+i,12)),copied=change?!whole:whole;
   draw(copied,copy,change?gold:ink,.55,-.3*copy);if(!change)draw(copied,Math.min(current(age,6+i,v),copy),gold,.55,-.3*copy);
  });},n=>{if(n<6){const c=data.coins[n],s=coinSum(c);return [`Throw ${n+1} of 6 · ${c.map(x=>x==='H'?'heads':'tails').join(', ')} = ${s}`,`${s===7||s===9?'Whole':'Broken'} line; ${s===6||s===9?'it will change':'it stays'}.`,'Terms · heads 3, tails 2; build from the bottom'];}const i=n-6,s=coinSum(data.coins[i]);return [`Copy ${i+1} of 6 · ${s===6||s===9?'change':'keep'} line ${i+1}`,s===6||s===9?'The changing line turns over.':'The line keeps its form.','Terms · gold marks 6 and 9'];});

export { studies };
