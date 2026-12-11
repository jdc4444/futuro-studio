import { ladderBase, ladderBack, setLetter, ladderOpening, at, mix, clamp, span, ink, blue, gold, guide } from './glyph-ladder.js';

export const data = {
  stag: [['stag','stag'], ['stag','hare'], ['hare','stag'], ['hare','hare']],
  balance: [true,true,true,false],
  pennies: [['H','H'],['H','T'],['T','H'],['T','T']],
  dilemma: [['C','C'],['C','C'],['C','D'],['D','C'],['C','C'],['C','C']],
  urns: [{thing:0,signal:0,guess:0},{thing:1,signal:1,guess:0},{thing:0,signal:0,guess:0},{thing:1,signal:1,guess:1},{thing:0,signal:0,guess:0},{thing:0,signal:0,guess:0}],
  letters: [...'THE QUICK'], guesses: [4,1,1,2,5,1,3,3,1],
  wrong: [['A','I','S'],[],[],['N'],['A','S','B','M'],[],['A','E'],['T','E'],[]],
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

// The four redrawn figures follow below (pennies, dilemma, next letter, coin cast).

// ---------------------------------------------------------------------------------------------
// Shared parts of the four redrawn figures. Each opens with the ladder's point and stroke, makes
// room (the stroke moves to its place in the game and its gold seat turns to ink, so gold is left
// for the move of the turn), plays one move a turn, holds the result, and folds back to the point.
const EPS=1e-4;
function seg(a,p,q,c,u,w=1.1){if(u>EPS)a.line(p,mix(p,q,clamp(u)),c,w);}
// A stroke whose colour changes from c0 to c1 as k goes 0 to 1: the new colour overtakes from p.
function segSwap(a,p,q,c0,c1,k,u=1,w=1.1){if(u<=EPS)return;const e=mix(p,q,clamp(u)),m=mix(p,e,clamp(k));if(k>EPS)a.line(p,m,c1,w);if(k<1-EPS)a.line(m,e,c0,w);}
function dt(a,p,c,u,size=3){if(u>EPS)a.dot(p,size*clamp(u),c,true);}
function dotSwap(a,p,c0,c1,k,u=1,size=3){if(u<=EPS)return;if(k<1-EPS)a.dot(p,size*clamp(u)*(1-k),c0,true);if(k>EPS)a.dot(p,size*clamp(u)*k,c1,true);}
function rg(a,p,rad,c,u,w=1.1){if(u>EPS)a.ring(p,rad*clamp(u),c,w);}
function ringSwap(a,p,rad,c0,c1,k,u=1,w=1.1){if(u<=EPS)return;if(k<1-EPS)a.ring(p,rad*clamp(u)*(1-k),c0,w);if(k>EPS)a.ring(p,rad*clamp(u)*k,c1,w);}
// A circle lying on a level surface: a polygon of straight strokes in the x-z plane.
function lying(a,ctr,rad,c,u,w=1.1,n=16){if(u<=EPS)return;const R=rad*clamp(u),pt=k=>{const t=k*2*Math.PI/n;return P(ctr[0]+R*Math.cos(t),ctr[1],(ctr[2]||0)+R*Math.sin(t));};for(let k=0;k<n;k++)a.line(pt(k),pt(k+1),c,w);}
// An upright disk turned about its upright axis by theta (0 faces the viewer).
function disk(a,ctr,rad,c,u,theta,w=1.1,n=16){if(u<=EPS)return;const R=rad*clamp(u),ct=Math.cos(theta),st=Math.sin(theta),pt=k=>{const t=k*2*Math.PI/n;return P(ctr[0]+R*Math.cos(t)*ct,ctr[1]+R*Math.sin(t),(ctr[2]||0)+R*Math.cos(t)*st);};for(let k=0;k<n;k++)a.line(pt(k),pt(k+1),c,w);}
const word=(a,p,s,q)=>setLetter(a,p,s,clamp(q));
// Letters leave one at a time as the game folds away: label number i lifts at its own point of v.
const liftAt=(v,i)=>span(v,.03+.022*i,.10+.022*i);
// A person, as on a sign: a head and a body standing on the point `base`.
function person(a,base,c,u,z=0,k=1.3){const [x,y]=base,s1=span(u,0,.5),s2=span(u,.4,.7),s3=span(u,.6,1);
 seg(a,P(x-.10*k,y,z),P(x-.065*k,y+.25*k,z),c,s1);seg(a,P(x+.10*k,y,z),P(x+.065*k,y+.25*k,z),c,s1);
 if(s2>EPS){seg(a,P(x,y+.25*k,z),P(x-.065*k,y+.25*k,z),c,s2);seg(a,P(x,y+.25*k,z),P(x+.065*k,y+.25*k,z),c,s2);}
 rg(a,P(x,y+.335*k,z),.06*k,c,s3);}
const headOf=(base,z=0,k=1.3)=>P(base[0],base[1]+.335*k,z);
// The ladder's seat and tip recoloured: gold seat to a small ink dot, the white tip to `tip`.
function tinted(a,k,tip){if(k<=EPS)return a;const b=Object.create(a);
 b.dot=(p,r,c,f)=>{const to=c===gold?[ink,.66]:c==null?[tip,1]:null;if(!to){a.dot(p,r,c,f);return;}if(k<1-EPS)a.dot(p,r*(1-k),c,f);a.dot(p,r*to[1]*k,to[0],f);};
 b.ring=(p,r,c,w)=>{if(c!==gold){a.ring(p,r,c,w);return;}if(k<1-EPS)a.ring(p,r*(1-k),c,w);};
 return b;}
const BACK=['Back to the point','The game folds away, then the ladder returns.','Terms · return'];
function figure(cfg){
 const {key,id,title,turns,details,view,target,tip,paint,caps,hold}=cfg,first=3,holdT=first+turns,backT=holdT+1;
 const st={id:`glyph-to-${id}`,title:`From zero to ${title}`,group:'Games from zero',period:backT+1,turnMs:2600,turnDuration:2600,animateStep:true,planar:false,view,details,
  draw(a){const t=a.turn,ph=a.phase;
   if(t<2){ladderBase(a,t,ph);const c=ladderOpening[t];cap(a,c[0],c[1],'Terms · the ladder');return;}
   if(t===2){ladderBase(tinted(a,span(ph,.15,.6),tip),2,0,p=>mix(p,target(p),span(ph,0,.5)));paint(a,ph-1,1,0);cap(a,...caps(-1,ph));return;}
   if(t===backT&&ph>=.6){if(ph<.78)ladderBase(tinted(a,1-span(ph,.6,.75),tip),2,0,p=>mix(target(p),p,span(ph,.6,.78)));else{const b=2*(1-span(ph,.78,1)),bt=Math.min(1,Math.floor(b));ladderBase(a,bt,b-bt);}cap(a,...BACK);return;}
   ladderBase(tinted(a,1,tip),2,0,target);
   // the hold turn sets the result in its first half (res 0 to 1), then keeps it still
   const age=t>=holdT?turns:t-first+ph,v=t===backT?1-span(ph,0,.6):1,res=t===holdT?span(ph,0,.5):t===backT?1:0;
   paint(a,age,v,res);
   if(t===backT)cap(a,...BACK);else if(t===holdT)cap(a,...hold);else cap(a,...caps(t-first,ph));
  }};
 st.stateKey=key;st.firstTurn=first;st.gameTurns=turns;studies.push(st);return st;}
// The stroke of the ladder runs from (-.63,-.52) up to (-.63,.35); `level` lays it flat from x0 to x1.
const level=(x0,x1,y,z=0)=>p=>P(x0+(p[1]+.52)/.87*(x1-x0),y,z);

// ---------------------------------------------------------------------------------------------
// Matching pennies. Two players at the ends of the stroke, which is the table between them. Each
// round both hide a penny under a cup, both lift at once, and the faces are compared: the grey
// player scores when they are the same, the blue player when they differ.
const MP={back:-.10,ty:-.30,cz:.14,spot:[-.30,.30],seat:[-.86,.86],cupR:.145,cupTop:.09,cupH:.25,lift:.34,view:[.35,.36]};
MP.rec=(k,j)=>P(-.48+k*.32+(j?.07:-.07),.44,MP.back);
MP.recSign=k=>P(-.48+k*.32,.44,MP.back);
MP.tally=(w,k)=>P(MP.seat[w],MP.ty+.62+k*.09,MP.back);
MP.total=w=>P(MP.seat[w],MP.ty+.86,MP.back);
MP.sign=P(0,MP.ty+.05,MP.cz);
MP.coin=j=>P(MP.spot[j],MP.ty,MP.cz);
MP.hand=(j,lift)=>P(MP.spot[j],MP.ty+lift+MP.cupH,MP.cz);
MP.shoulder=j=>P(MP.seat[j]+(j?-.085:.085),MP.ty+.325,MP.back);
function cup(a,x,lift,c,s){if(s<=EPS)return;const y0=MP.ty+lift,cy=Math.cos(MP.view[0]),sy=Math.sin(MP.view[0]);
 lying(a,P(x,y0,MP.cz),MP.cupR,c,s);lying(a,P(x,y0+MP.cupH*s,MP.cz),MP.cupTop,c,s);
 for(const g of [1,-1])a.line(P(x+g*cy*MP.cupR*s,y0,MP.cz-g*sy*MP.cupR*s),P(x+g*cy*MP.cupTop*s,y0+MP.cupH*s,MP.cz-g*sy*MP.cupTop*s),c,1.1);}
const pennyScore=data.pennies.map(p=>p[0]===p[1]?0:1);
const pennyIndex=pennyScore.map((w,k)=>pennyScore.slice(0,k).filter(x=>x===w).length);
figure({key:'pennies',id:'matching-pennies',title:'matching pennies',turns:4,view:MP.view,tip:blue,target:level(MP.seat[0],MP.seat[1],MP.ty,MP.back),
 details:`${common}, starting at the stroke, whose two ends become the two players with the table between them. Each round both players hide a penny, heads or tails, under a cup and lift together; one point goes to grey when the faces are the same and to blue when they differ. The four rounds are fixed examples, our choice.`,
 paint(a,age,v,res){const R=4;
  // players, their words, their cups and arms
  for(let j=0;j<2;j++){const c=j?blue:ink,grow=Math.min(span(age,-.65,-.25),v);
   person(a,P(MP.seat[j],MP.ty),c,grow,MP.back);
   word(a,P(MP.seat[j],MP.ty-.12),j?'different':'same',Math.min(span(age,-.30+j*.06,-.22+j*.06),liftAt(v,j)));
   // cups: held up, put down over a hidden penny, lifted together; before round 1 they are put down in the setup
   let lift=MP.lift;if(age<0)lift=MP.lift*(1-span(age,-.25,-.05));else if(age<R){const u=age-Math.floor(age);lift=MP.lift*(age<1?span(u,.48,.60):1-span(u,.10,.30)+span(u,.48,.60));}
   const s=Math.min(span(age,-.25,-.02),v);
   cup(a,MP.spot[j],lift,c,s);seg(a,MP.shoulder(j),MP.hand(j,lift),c,s);dt(a,MP.hand(j,lift),c,s,2.6);}
  // the table, lying between them
  const tb=Math.min(span(age,-.55,-.3),v),T=(x,z)=>P(x,MP.ty,z);
  seg(a,T(.62,MP.back),T(.62,.40),guide,tb);seg(a,T(.62,.40),T(-.62,.40),guide,tb);seg(a,T(-.62,.40),T(-.62,MP.back),guide,tb);
  // the rounds
  data.pennies.forEach((pair,k)=>{const u=age-k;if(u<=0)return;const w=pennyScore[k],last=k===R-1,toRec=last?span(res,0,.3):span(u,1,1.12),fade=last?span(res,0,.3):span(u,1,1.15);
   pair.forEach((face,j)=>{const c=j?blue:ink,show=Math.min(span(u,.50,.60),v),pos=mix(MP.coin(j),MP.rec(k,j),toRec);
    lying(a,pos,.115*(1-toRec),c,show);lying(a,pos,.085*(1-toRec),c,show);rg(a,pos,.055*toRec,c,show);
    word(a,P(pos[0],pos[1]+.005*(1-toRec),pos[2]),face,Math.min(span(u,.55+j*.03,.59+j*.03),liftAt(v,2+2*k+j)));});
   // compare: = for the same faces, a struck = for different faces
   const sg=Math.min(span(u,.64,.72),1-toRec,v),s=MP.sign;
   seg(a,P(s[0]-.05,s[1]+.02,s[2]),P(s[0]+.05,s[1]+.02,s[2]),gold,sg,1.2);seg(a,P(s[0]-.05,s[1]-.02,s[2]),P(s[0]+.05,s[1]-.02,s[2]),gold,sg,1.2);
   if(w)seg(a,P(s[0]-.03,s[1]-.06,s[2]),P(s[0]+.03,s[1]+.06,s[2]),gold,sg,1.2);
   // the point flies to the scorer, and the scorer's head is ringed
   const fly=span(u,.72,.88),dest=MP.tally(w,pennyIndex[k]);dotSwap(a,mix(s,dest,fly),gold,w?blue:ink,fade,Math.min(span(u,.70,.74),v),4.2);
   ringSwap(a,headOf(P(MP.seat[w],MP.ty),MP.back),.11,gold,gold,0,Math.min(span(u,.74,.86),1-fade,v),1.2);
   // in the record, a small = or a struck = stays between the pair
   const rs=Math.min(toRec,v),r0=MP.recSign(k);seg(a,P(r0[0]-.02,r0[1]+.012,r0[2]),P(r0[0]+.02,r0[1]+.012,r0[2]),ink,rs);seg(a,P(r0[0]-.02,r0[1]-.012,r0[2]),P(r0[0]+.02,r0[1]-.012,r0[2]),ink,rs);
   if(w)seg(a,P(r0[0]-.015,r0[1]-.03,r0[2]),P(r0[0]+.015,r0[1]+.03,r0[2]),ink,rs);
  });
  // the result, set in the hold: each player's count over the points, ringed
  for(let j=0;j<2;j++){word(a,MP.total(j),'2',Math.min(span(res,.40+j*.08,.46+j*.08),liftAt(v,10+j)));rg(a,MP.total(j),.07,gold,Math.min(span(res,.6,.95),v),1.2);}
 },
 caps(n,ph){const rule='Hidden choices, shown at once: same faces score for grey, different for blue.';
  if(n<0)return ['Two players hide a penny each under a cup: grey wants same faces, blue different',rule,'Terms · grey plays same, blue plays different'];
  const p=data.pennies[n],w=pennyScore[n],f=x=>x==='H'?'heads':'tails',s=turnStates.pennies[n+1].scores;
  return [`Round ${n+1} of 4 · cups up: ${f(p[0])} and ${f(p[1])}, ${w?'different, so blue':'the same, so grey'} scores`,rule,`Score · grey ${s[0]}, blue ${s[1]}`];},
 hold:['A draw, 2 to 2: each point stands over its player; the four rounds lie in a row','Neither player could see the other\'s penny before the cups came up.','Score · grey 2, blue 2'],
});

// ---------------------------------------------------------------------------------------------
// Prisoner's dilemma. The payoffs are a table: grey's choice picks the row, blue's the column.
// Each cell holds what each gets as dots (and as a post whose height is the payoff, in depth).
const PD={colX:[-.12,.42],rowY:[.34,-.04],hw:.27,hh:.19,ty:-.58,seat:[-.90,.90],z:-.3};
PD.pay=(r,c)=>dilemmaPay([r?'D':'C',c?'D':'C']);
PD.cellDot=(r,c,j,k)=>P(PD.colX[c]-.20+k*.075,PD.rowY[r]+(j?-.075:.075),PD.z);
PD.pile=(j,k)=>P((j?1:-1)*(.76-k*.04-Math.floor(k/5)*.03),PD.ty+.05);
PD.total=j=>P(PD.seat[j],PD.ty-.12);
PD.cellNum=(r,c,j)=>P(PD.colX[c]+.19,PD.rowY[r]+(j?-.075:.075),PD.z);
PD.hand=j=>P(PD.seat[j]+(j?-.11:.11),PD.ty+.30,0);
PD.always=ch=>data.dilemma.length*dilemmaPay([ch,ch])[0];
const pdRounds=data.dilemma.map(([g,b])=>[g==='C'?0:1,b==='C'?0:1]);
const pdBefore=(j,k)=>data.dilemma.slice(0,k).reduce((s,p)=>s+dilemmaPay(p)[j],0);
function arrow(a,p,q,c,u,w=1.2){if(u<=EPS)return;const e=mix(p,q,clamp(u)),dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,h=.035*clamp(u);
 a.line(p,e,c,w);a.line(e,P(e[0]-h*ux+h*.6*uy,e[1]-h*uy-h*.6*ux,e[2]||0),c,w);a.line(e,P(e[0]-h*ux-h*.6*uy,e[1]-h*uy+h*.6*ux,e[2]||0),c,w);}
function cellBox(a,r,c,col,u,w=1.2){if(u<=EPS)return;const x=PD.colX[c],y=PD.rowY[r],hx=PD.hw-.02,hy=PD.hh-.02,A=P(x-hx,y+hy,PD.z),B=P(x+hx,y+hy,PD.z),C=P(x+hx,y-hy,PD.z),D=P(x-hx,y-hy,PD.z);seg(a,A,B,col,u,w);seg(a,B,C,col,u,w);seg(a,C,D,col,u,w);seg(a,D,A,col,u,w);}
figure({key:'dilemma',id:'prisoners-dilemma',title:"the iterated prisoner's dilemma",turns:8,view:[.33,.24],tip:blue,target:level(PD.seat[0],PD.seat[1],PD.ty),
 details:`${common}, starting at the stroke, whose ends become the two players. The rule ranks the payoffs: keeping against a giver, then both giving, then both keeping, then giving against a keeper; 5, 3, 1 and 0 and six rounds are our choices. Grey plays tit for tat (it copies blue's last move) and blue keeps once, in round 3. In the table a payoff is a row of dots and a post of that height.`,
 paint(a,age,v,res){
  // players and the table's frame
  for(let j=0;j<2;j++)person(a,P(PD.seat[j],PD.ty),j?blue:ink,Math.min(span(age,-.7,-.3),v));
  const frame=Math.min(span(age,-.4,-.1),v),x0=PD.colX[0]-PD.hw,x1=PD.colX[1]+PD.hw,y0=PD.rowY[1]-PD.hh,y1=PD.rowY[0]+PD.hh;
  const Z=PD.z;for(const x of [x0,(x0+x1)/2,x1])seg(a,P(x,y1,Z),P(x,y0,Z),guide,frame);for(const y of [y1,(y0+y1)/2,y0])seg(a,P(x0,y,Z),P(x1,y,Z),guide,frame);
  ['give','keep'].forEach((s,i)=>{word(a,P(x0-.13,PD.rowY[i],Z),s,Math.min(span(age,-.30+i*.05,-.26+i*.05),liftAt(v,i)));word(a,P(PD.colX[i],y1+.10,Z),s,Math.min(span(age,-.20+i*.05,-.16+i*.05),liftAt(v,2+i)));
   seg(a,P(x0-.21,PD.rowY[i]-.05,Z),P(x0-.05,PD.rowY[i]-.05,Z),ink,Math.min(span(age,-.30,-.1),v),1.3);seg(a,P(PD.colX[i]-.08,y1+.05,Z),P(PD.colX[i]+.08,y1+.05,Z),blue,Math.min(span(age,-.20,-.05),v),1.3);});
  // turn 1: the four cells fill with their payoffs
  [[0,0],[0,1],[1,0],[1,1]].forEach(([r,c],i)=>{const u=span(age,i/4,(i+.9)/4);PD.pay(r,c).forEach((n,j)=>{const col=j?blue:ink;for(let k=0;k<n;k++)dt(a,PD.cellDot(r,c,j,k),col,Math.min(span(u,(j*5+k)/10,(j*5+k+1)/10),v),3.2);
    word(a,PD.cellNum(r,c,j),String(n),Math.min(span(u,j?.92:.44,j?.96:.48),liftAt(v,6+i*2+j)));});
   cellBox(a,r,c,gold,Math.min(span(age,(i+.5)/4,(i+.9)/4),1-span(age,1,1.12),v));});
  // turn 2: whatever the other does, keeping pays more (grey's arrows go down, blue's go right)
  const t2=age-1,gone=1-span(t2,1,1.12);
  // each arrow runs from one of a player's payoffs to the one that beats it: the two numbers sit at its ends
  for(let c=0;c<2;c++){const a0=PD.cellNum(0,c,0),a1=PD.cellNum(1,c,0);arrow(a,P(a0[0],a0[1]-.045,PD.z),P(a1[0],a1[1]+.045,PD.z),gold,Math.min(span(t2,.08+c*.18,.24+c*.18),gone,v));}
  for(let r=0;r<2;r++){const b0=PD.cellNum(r,0,1),b1=PD.cellNum(r,1,1),y=b0[1]-.05;arrow(a,P(b0[0]+.035,y,PD.z),P(b1[0]-.02,y,PD.z),gold,Math.min(span(t2,.44+r*.18,.60+r*.18),gone,v));}
  cellBox(a,1,1,gold,Math.min(span(t2,.82,.96),gone,v));
  // the six rounds
  pdRounds.forEach(([r,c],k)=>{const u=age-2-k;if(u<=0)return;const off=1-span(u,1,1.12),fade=span(u,1,1.15),y0r=PD.rowY[r],xc=PD.colX[c];
   // each choice runs from its player: grey's to its row and along it, blue's to its column and up it
   const g1=Math.min(span(u,.08,.20),off,v),g2=Math.min(span(u,.20,.34),off,v),gs=PD.hand(0),bs=PD.hand(1),gr=P(x0-.02,y0r,PD.z),bc=P(xc,y0-.03,PD.z);
   seg(a,gs,gr,ink,g1,1.2);seg(a,gr,P(x1+.03,y0r,PD.z),ink,g2,1.2);seg(a,bs,bc,blue,g1,1.2);seg(a,bc,P(xc,y1+.03,PD.z),blue,g2,1.2);
   dt(a,gs,ink,g1,2.6);dt(a,bs,blue,g1,2.6);
   cellBox(a,r,c,gold,Math.min(span(u,.36,.48),off,v));
   const pay=PD.pay(r,c);for(let j=0;j<2;j++){const before=pdBefore(j,k);for(let m=0;m<pay[j];m++){const fly=span(u,.50+m*.04+j*.02,.66+m*.04+j*.02),from=PD.cellDot(r,c,j,m);dotSwap(a,mix(from,PD.pile(j,before+m),fly),gold,j?blue:ink,fade,Math.min(span(u,.49+m*.04+j*.02,.51+m*.04+j*.02),v),3);}}});
  // running totals, set after each round that changes them
  for(let j=0;j<2;j++){const ev=[];let s=0;pdRounds.forEach((rc,k)=>{const n=s+PD.pay(...rc)[j];if(n!==s)ev.push({k,n});s=n;});
   ev.forEach((e,i)=>{const nx=ev[i+1],on=span(age,2+e.k+.86+j*.03,2+e.k+.90+j*.03),off=nx?1-span(age,2+nx.k+.80+j*.03,2+nx.k+.84+j*.03):liftAt(v,4+j);word(a,PD.total(j),String(e.n),Math.min(on,off));});
   rg(a,PD.total(j),.075,gold,Math.min(span(res,.2,.6),v),1.2);}
 },
 caps(n){const rule="Grey picks the row, blue the column; each takes its own dots from that cell.";
  if(n<0)return ['Two players; each round both choose, unseen by the other, to give or to keep',rule,'Terms · grey chooses a row, blue a column'];
  if(n===0)return ['The payoffs: both give, 3 each; both keep, 1 each; keep against give, 5 and 0',rule,'Terms · 5, 3, 1, 0 are our choice'];
  if(n===1)return ['Keeping always pays more (5 not 3, 1 not 0), yet both keeping pays 1, not 3','This is the dilemma: what is best for each is worse for both.','Terms · gold arrows point to the better choice for one player'];
  const k=n-2,[r,c]=pdRounds[k],pay=PD.pay(r,c),s=[0,1].map(j=>pdBefore(j,k+1)),
   say=[`both give: 3 each`,`both give: 3 each`,`blue keeps while grey gives: 5 to blue, 0 to grey`,`grey answers by keeping while blue gives: 5 to grey, 0 to blue`,`grey copies blue and gives; both give: 3 each`,`both give: 3 each`][k];
  return [`Round ${k+1} of 6 · ${say}`,k===3?'Grey plays tit for tat: it does what blue did the round before.':rule,`Totals · grey ${s[0]}, blue ${s[1]}`];},
 hold:[`17 each; had both always kept, ${PD.always('D')} each; had both always given, ${PD.always('C')} each`,'Keeping tempted every round; the one keep was paid back the next round.','Totals · grey 17, blue 17'],
});

// ---------------------------------------------------------------------------------------------
// Next letter. Nine boxes hide THE QUICK. For each box a reader guesses letters until one is right:
// a wrong letter is struck and thrown into a column under its box, so the column counts the misses.
const NL={x:i=>-.88+i*.22,by:.37,h:.07,base:.30,m:.065,stage:i=>P(-.88+i*.22,.60,.22)};
NL.miss=(i,k)=>P(NL.x(i),NL.base-.02-NL.m-k*.15,0);
NL.foot=i=>NL.base-.02-data.wrong[i].length*.15+(data.wrong[i].length?.005:.02);
NL.count=i=>P(NL.x(i),NL.foot(i)-.07,0);
function box(a,i,c,u,w=1.1){if(u<=EPS)return;const x=NL.x(i),y0=NL.base,y1=NL.by+NL.h,hx=NL.h;seg(a,P(x-hx,y0),P(x-hx,y1),c,u,w);seg(a,P(x-hx,y1),P(x+hx,y1),c,u,w);seg(a,P(x+hx,y0),P(x+hx,y1),c,u,w);}
// A missed letter sits in its own small box, crossed corner to corner.
// A guess is a card. A miss is turned down: it tips back about its lower edge by `tilt`.
NL.tilt=.7;
const cardTop=(p,t)=>P(p[0],p[1]-NL.m+2*NL.m*Math.cos(t),(p[2]||0)-2*NL.m*Math.sin(t));
const cardMid=(p,t)=>P(p[0],p[1]-NL.m+NL.m*Math.cos(t),(p[2]||0)-NL.m*Math.sin(t));
NL.missLabel=(i,k)=>cardMid(NL.miss(i,k),NL.tilt);
function card(a,p,t,c,u,w=1){if(u<=EPS)return;const h=NL.m,tp=cardTop(p,t),z=p[2]||0,A=P(p[0]-h,p[1]-h,z),B=P(p[0]+h,p[1]-h,z),C=P(p[0]+h,tp[1],tp[2]),D=P(p[0]-h,tp[1],tp[2]);seg(a,A,B,c,u,w);seg(a,B,C,c,u,w);seg(a,C,D,c,u,w);seg(a,D,A,c,u,w);}
function spaceMark(a,p,c,q){if(q<=EPS)return;const s=clamp(q);seg(a,P(p[0]-.035*s,p[1]-.02,p[2]),P(p[0]+.035*s,p[1]-.02,p[2]),c,1);seg(a,P(p[0]-.035*s,p[1]-.02,p[2]),P(p[0]-.035*s,p[1]+.01*s,p[2]),c,1);seg(a,P(p[0]+.035*s,p[1]-.02,p[2]),P(p[0]+.035*s,p[1]+.01*s,p[2]),c,1);}
figure({key:'letters',id:'next-letter',title:'the next-letter game',turns:9,view:[.35,.22],tip:ink,target:level(-.98,.98,NL.base),
 details:`${common}, starting at the stroke, which becomes the line the text sits on. The game: a reader sees the text so far and guesses the hidden next letter, again and again until right, and the number of guesses is kept. THE QUICK and every guess shown are an illustration, our choice, not a measurement.`,
 paint(a,age,v,res){
  for(let i=0;i<9;i++)box(a,i,ink,Math.min(span(age,-.45+i*.04,-.30+i*.04),v));
  // the text is a strip lying on the table: its front edge is the stroke, its back edge lies behind
  const st=Math.min(span(age,-.7,-.45),v),B0=P(-.98,NL.base,0),B1=P(.98,NL.base,0),K0=P(-.98,NL.base,-.22),K1=P(.98,NL.base,-.22);
  seg(a,B0,K0,guide,st);seg(a,B1,K1,guide,st);seg(a,K0,K1,guide,st);
  let L=0;
  data.letters.forEach((ch,i)=>{const u=age-i;if(u<=0)return;const wr=data.wrong[i],g=wr.length+1,slot=.70/g,x=NL.x(i),fade=span(u,1,1.12);
   box(a,i,gold,Math.min(span(u,0,.08),1-fade,v),1.2);
   const land=.10+(g-1)*slot+.80*slot,center=P(x,NL.by,0);
   word(a,center,'?',Math.min(span(u,.02,.06),1-span(u,land-.02,land+.02),v));
   // each guess is held up in front of the box; a miss is crossed and drops into the stack under it
   wr.forEach((s,k)=>{const b=.10+k*slot,go=span(u,b+.45*slot,b+.85*slot),dest=NL.miss(i,k),pos=mix(NL.stage(i),dest,go),tilt=NL.tilt*go,idx=L++;
    // the card comes forward from the reader, is crossed, turned down and laid in the stack
    card(a,pos,tilt,ink,Math.min(span(u,b,b+.12*slot),v));
    word(a,cardMid(pos,tilt),s,Math.min(span(u,b,b+.2*slot),liftAt(v,9+idx)));
    const h=NL.m,tp=cardTop(pos,tilt),cross=Math.min(span(u,b+.25*slot,b+.42*slot),v);segSwap(a,P(pos[0]-h,pos[1]-h,pos[2]),P(pos[0]+h,tp[1],tp[2]),gold,ink,fade,cross,1.2);});
   const b=.10+(g-1)*slot,pos=mix(NL.stage(i),center,span(u,b+.40*slot,b+.80*slot)),q=Math.min(span(u,b,b+.2*slot),liftAt(v,i));
   if(ch===' ')spaceMark(a,pos,ink,Math.min(span(u,b,b+.2*slot),v));else word(a,pos,ch,q);
   // a bracket spans the box and its stack; at its foot, the number of guesses
   const bx=x+.10,top=NL.by+NL.h,foot=NL.foot(i)-.005,br=Math.min(span(u,.84,.92),v);
   seg(a,P(bx,top),P(bx,foot),ink,br,1);seg(a,P(bx,top),P(bx-.022,top),ink,br,1);seg(a,P(bx,foot),P(bx-.022,foot),ink,br,1);
   word(a,NL.count(i),String(g),Math.min(span(u,.93,.97),liftAt(v,22+i)));
   // once, the number is named; it is lifted when the third letter begins
   if(i===0)word(a,P(x,NL.count(0)[1]-.08),'guesses',Math.min(span(u,.975,.995),1-span(u,2.02,2.06),v));
   // the result: the letters the text gave away at once are ringed
   if(g===1)rg(a,NL.count(i),.05,gold,Math.min(span(res,.2+i*.03,.45+i*.03),v),1.2);});
 },
 caps(n,ph){const rule='Shown the text so far, the reader guesses until right; each miss is crossed out.';
  if(n<0)return ['Nine hidden letters; a reader guesses each one, seeing the letters before it',rule,'Terms · the guesses are an illustration, not a measurement'];
  const ch=data.letters[n],wr=data.wrong[n],name=ch===' '?'a space':ch,so=data.letters.slice(0,n).join('').replace(/ /g,'·')||'nothing',
   why=['nothing to go on yet','after T, H comes at once','after TH, E comes at once','after THE, a space','a new word: four misses','after Q, only U fits','a vowel after QU','QUIT and QUIE fail first','after QUIC, only K fits'][n];
  return [`Letter ${n+1} of 9 · ${wr.length?wr.join(', ')+' wrong, then ':''}${name}: ${wr.length+1} guess${wr.length?'es':''}, ${why}`,rule,`Guesses so far · ${data.guesses.slice(0,n+1).reduce((s,x)=>s+x,0)}; text seen · ${so}`];},
 hold:['21 guesses: 4 and 5 at the start of a word, 1 once the text gives it away','Each count is the crossed letters in its stack plus the right one.','Guesses · 4, 1, 1, 2, 5, 1, 3, 3, 1'],
});

// ---------------------------------------------------------------------------------------------
// Coin cast. Three coins are thrown six times; each throw is summed (heads 3, tails 2) and makes a
// bar of the figure, whole for an odd sum and broken for an even one, stacked from the bottom up
// into one block of six. A 6 or a 9 (its sum ringed) is a changing bar: the block is copied beside
// the first, and those bars turn over in the copy, each joined to its original by a gold stroke.
const CC={coinX:[-.92,-.66,-.40],coinY:.44,r:.085,plusX:[-.79,-.53],eqX:-.27,sumX:-.19,colX:-.12,
 bx:[-.03,.45],cx:[.56,1.04],z1:.12,z2:-.25,bar:i=>-.54+i*.13,gap:.06};
const ccSums=data.coins.map(coinSum),ccWhole=ccSums.map(s=>s%2===1),ccChange=ccSums.map(s=>s===6||s===9),ccChanging=[...ccChange.keys()].filter(i=>ccChange[i]);
// A bar from x0 to x1 at height y; gap is the half-width of the break in its middle (0 = whole).
function yaoLine(a,x0,x1,y,z,gap,c,u,w=1.6){if(u<=EPS)return;const m=(x0+x1)/2;seg(a,P(x0,y,z),P(m-gap,y,z),c,u,w);seg(a,P(x1,y,z),P(m+gap,y,z),c,u,w);}
function yaoSwap(a,x0,x1,y,z,gap,c0,c1,k,u,w=1.6){if(u<=EPS)return;const m=(x0+x1)/2;segSwap(a,P(x0,y,z),P(m-gap,y,z),c0,c1,k,u,w);segSwap(a,P(x1,y,z),P(m+gap,y,z),c0,c1,k,u,w);}
// A coin tumbling end over end: its rim turned about the level axis by theta, lifted by h toward the viewer.
function tumble(a,p,rad,c,u,theta){if(u<=EPS)return;for(const f of [1,.8]){const R=rad*f*clamp(u),ct=Math.cos(theta),st=Math.sin(theta),pt=k=>{const t=k*Math.PI/8;return P(p[0]+R*Math.cos(t),p[1]+R*Math.sin(t)*ct,(p[2]||0)+R*Math.sin(t)*st);};for(let k=0;k<16;k++)a.line(pt(k),pt(k+1),c,1.1);}}
figure({key:'coins',id:'coin-cast',title:'a three-coin cast',turns:9,view:[.33,.24],tip:ink,target:level(-.98,.98,-.64),
 details:`${common}, starting at the stroke, which becomes the ground the figures stand on. Three coins are thrown six times; heads count 3 and tails 2 (the usual convention, our choice), so a throw sums to 6, 7, 8 or 9. Odd sums give a whole bar, even sums a broken one, stacked from the bottom into a figure of six; 6 and 9 are changing bars, which turn over to give the second figure, drawn behind the first. The throws are fixed examples.`,
 paint(a,age,v,res){
  // the three coins: they appear at rest, then each throw they tumble up toward the viewer and land
  data.coins[0].forEach((_,j)=>{const rest=P(CC.coinX[j],CC.coinY,0),grow=Math.min(span(age,-.6+j*.08,-.35+j*.08),v),i=Math.floor(age),u=age-i;
   const tm=age>=0&&age<6?span(u,.02+.04*j,.30+.04*j):0;
   if(tm>EPS&&tm<1){const h=Math.sin(Math.PI*tm),p=P(rest[0],rest[1]+.22*h,.25*h);tumble(a,p,CC.r,ink,grow,tm*4*Math.PI);}
   else{rg(a,rest,CC.r,ink,grow);rg(a,rest,CC.r*.8,ink,grow);}});
  // the key, set once at the first throw beside a coin showing each face, lifted at the end of the first throw, before a throw of three tails can sit under it
  const kq=(on0,on1,off0,off1)=>Math.min(span(age,on0,on1),1-span(age,off0,off1),v);
  word(a,P(CC.coinX[0],CC.coinY+.15),'heads 3',kq(.455,.475,.90,.92));word(a,P(CC.coinX[2],CC.coinY+.15),'tails 2',kq(.485,.505,.94,.96));
  let L=0;
  data.coins.forEach((coins,i)=>{const u=age-i;if(u<=0)return;const y=CC.bar(i),sum=ccSums[i],next=i<5?1-span(u,1.0,1.04):1,fade=span(u,1,1.12);
   coins.forEach((f,j)=>word(a,P(CC.coinX[j],CC.coinY,0),f==='H'?'3':'2',Math.min(span(u,.34+.04*j,.38+.04*j),i<5?1-span(u,1.0+.012*j,1.03+.012*j):1,liftAt(v,L++))));
   const ops=Math.min(span(u,.44,.50),i<5?1-span(u,1,1.06):1,v),Y=CC.coinY;
   for(const x of CC.plusX){seg(a,P(x-.022,Y),P(x+.022,Y),ink,ops);seg(a,P(x,Y-.022),P(x,Y+.022),ink,ops);}
   seg(a,P(CC.eqX-.022,Y+.012),P(CC.eqX+.022,Y+.012),ink,ops);seg(a,P(CC.eqX-.022,Y-.012),P(CC.eqX+.022,Y-.012),ink,ops);
   word(a,P(CC.sumX,Y),String(sum),Math.min(span(u,.52,.56),i<5?1-span(u,1.04,1.07):1,liftAt(v,L++)));
   // a faint stroke takes the sum down to the bar it makes; the sum is kept beside its bar
   const lead=Math.min(span(u,.60,.72),1-span(u,1,1.12),v);seg(a,P(CC.sumX,Y-.05),P(CC.colX-.05,y,CC.z1),guide,lead);
   word(a,P(CC.colX,y,CC.z1),String(sum),Math.min(span(u,.70,.74),liftAt(v,L++)));
   if(ccChange[i])rg(a,P(CC.colX,y,CC.z1),.045,ink,Math.min(span(u,.76,.84),v));
   yaoSwap(a,CC.bx[0],CC.bx[1],y,CC.z1,ccWhole[i]?0:CC.gap,gold,ink,fade,Math.min(span(u,.74,.90),v));
  });
  // the copy: the six bars go over to the second block, behind the first, one after another
  const uc=age-6;
  if(uc>0)data.coins.forEach((_,i)=>{const y=CC.bar(i),go=span(uc,.06+.13*i,.18+.13*i),dx=(CC.cx[0]-CC.bx[0])*go,z=mix([CC.z1],[CC.z2],go)[0],show=Math.min(span(uc,.06+.13*i,.08+.13*i),v);
   if(show<=EPS)return;const ci=ccChanging.indexOf(i);let gap=ccWhole[i]?0:CC.gap,zz=z,col=gold,k=span(uc,1,1.12);
   if(ci>=0){const ut=age-7-ci;
    if(ut>0){const turn=span(ut,.25,.85);gap=ccWhole[i]?CC.gap*turn:CC.gap*(1-turn);zz=z+.15*Math.sin(Math.PI*turn);k=Math.min(span(ut,1,1.12),1-span(res,.1,.4));
     // the gold join from the cast bar to its copy
     segSwap(a,P(CC.bx[1]+.02,y,CC.z1),P(CC.cx[0]-.02,y,CC.z2),gold,ink,k,Math.min(span(ut,.05,.25),v),1.2);}}
   yaoSwap(a,CC.bx[0]+dx,CC.bx[1]+dx,y,zz,gap,gold,ink,k,show);});
 },
 caps(n){const rule='Heads 3, tails 2. Odd sum: whole bar; even: broken. A ringed 6 or 9 changes.';
  if(n<0)return ['Three coins, thrown six times; each throw adds one bar to a figure, bottom up',rule,'Terms · heads 3, tails 2 is the usual convention, our choice'];
  if(n<6){const c=data.coins[n],s=ccSums[n],add=c.map(f=>f==='H'?3:2).join('+'),kind=s%2?'odd, a whole bar':'even, a broken bar',ch=s===9||s===6?`, and a ${s} will change`:'';
   return [`Throw ${n+1} of 6 · ${add} = ${s}: ${kind}${ch}`,rule,`Bars · ${ccSums.slice(0,n+1).join(', ')} from the bottom`];}
  if(n===6)return ['The six-bar figure is copied, bar by bar, into a second figure behind it',rule,'Terms · the second figure stands behind the first'];
  const i=ccChanging[n-7];
  return [`Change ${n-6} of 2 · bar ${i+1} was a ${ccSums[i]}: in the copy it turns over, ${ccWhole[i]?'whole to broken':'broken to whole'}`,rule,'Terms · only the 6 and the 9 turn over'];},
 hold:['The cast figure and the figure it changes into: bars 2 and 4 turned over','Six throws made six bars; the two changing bars give the second figure.','Bars · 8, 6, 7, 9, 8, 7'],
});

const ORDER=['stag-hunt','matching-pennies','prisoners-dilemma','signaling-urns','next-letter','coin-cast'].map(x=>'glyph-to-'+x);
studies.sort((p,q)=>ORDER.indexOf(p.id)-ORDER.indexOf(q.id));
export { studies, MP, PD, NL, CC, pdRounds, pennyScore, ccSums, ccWhole, ccChange, ccChanging };
