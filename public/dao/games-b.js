import { ladderBase, ladderBack, ladderOpening, setLetter, corner, mix, clamp, at, gold, blue, ink, guide } from './glyph-ladder.js';

// All coordinates and moves used by the pictures are also exported for replay.
export const flatLines = [
  [[0,0],[1,0],[2,0]],[[0,1],[1,1],[2,1]],[[0,2],[1,2],[2,2]],
  [[0,0],[0,1],[0,2]],[[1,0],[1,1],[1,2]],[[2,0],[2,1],[2,2]],
  [[0,0],[1,1],[2,2]],[[2,0],[1,1],[0,2]]
];
export const flatMoves = [[0,0],[1,0],[0,1],[1,1],[0,2]];
export const slateNumbers = [[6,.12,.72],[2,.38,.68],[9,.64,.74],[1,.89,.69],[7,.08,.34],[4,.24,.39],[5,.48,.31],[3,.71,.38],[8,.92,.30]];
export const slateHits = [7,2,5];
export const loShu = [[4,9,2],[3,5,7],[8,1,6]];
export const goMoves = [[4,0],[4,1],[2,2],[1,2],[3,3],[3,2],[3,4],[2,1],[0,3],[2,3],[0,1],[4,3],[1,0],[4,4],[0,2],[2,4]];
export const chessMoves = [['e2','e4'],['e7','e5'],['f1','c4'],['b8','c6'],['d1','h5'],['g8','f6'],['h5','f7']];
export const lifeNeighbours = [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
export const lifeSeeds = { blinker:[[1,2],[2,2],[3,2]], glider:[[2,1],[3,2],[1,3],[2,3],[3,3]] };
const key = p => p.join(',');
export function lifeNext(cells) {
  const live = new Set(cells.map(key)), counts = new Map();
  for (const [x,y] of cells) for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++) if(dx||dy) {
    const k=key([x+dx,y+dy]); counts.set(k,(counts.get(k)||0)+1);
  }
  return [...counts].filter(([k,n])=>n===3 || (n===2 && live.has(k))).map(([k])=>k.split(',').map(Number));
}
export const cubePoints = Array.from({length:27},(_,i)=>[i%3,Math.floor(i/3)%3,Math.floor(i/9)]);
export const cubeLines = (()=>{
  const out=[];
  for (const p of cubePoints) for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++) for(let dz=-1;dz<=1;dz++) {
    const d=[dx,dy,dz], first=d.find(v=>v!==0); if(first!==1) continue;
    const end=p.map((v,i)=>v+2*d[i]); if(end.some(v=>v<0||v>2)) continue;
    out.push([p,p.map((v,i)=>v+d[i]),end]);
  }
  return out.sort((a,b)=>a[0].filter((v,i)=>v!==a[2][i]).length-b[0].filter((v,i)=>v!==b[2][i]).length);
})();
export const cubeMoves = [[0,0,0],[0,1,0],[1,1,1],[1,0,0],[2,2,2]];

const c=corner(0), size=.87;
const P=(x,y,n)=>at(c[0]+size*(x+.5)/n,c[1]+size*(n-y-.5)/n);
const I=(x,y,n)=>at(c[0]+size*x/(n-1),c[1]+size*(n-1-y)/(n-1));
const CP=([x,y,z])=>at(c[0]+size*(x+.5)/3+.42*(z+.5)/3,c[1]+size*(y+.5)/3+.37*(z+.5)/3,.62*(z+.5)/3);
const L=(p,q,col=ink,w=1)=>({type:'line',p,q,col,w});
const D=(p,col=ink,filled=true,r=3)=>({type:'dot',p,col,filled,r});
const R=(p,r,col=ink)=>({type:'ring',p,r,col});
const T=(p,text)=>({type:'label',p,text:String(text)});
const goScale=1.1/size;
const Stone=(p,black,raised=true)=>({type:'stone',p:at(p[0],p[1],raised ? .03 : 0),r:.075/goScale,col:ink,black,zGrow:raised});
const slateEyeY=c[1]+size/2+.635/(1.05/size);
const clone = x => structuredClone(x);
const layered=(m,z)=>({...m,p:at(m.p[0],m.p[1],z),...(m.q?{q:at(m.q[0],m.q[1],z)}:{}),zGrow:true});
function surfaceRing(a,p,r,col,w){
  const n=16;for(let i=0;i<n;i++){const t=2*Math.PI*i/n,u=2*Math.PI*(i+1)/n;
    a.line(at(p[0]+r*Math.cos(t),p[1]+r*Math.sin(t),p[2]),at(p[0]+r*Math.cos(u),p[1]+r*Math.sin(u),p[2]),col,w);}
}
function paint(a,m,q=1) {
  if(q<=0) return;
  if(m.zGrow){const point=p=>at(p[0],p[1],(p[2]||0)*q);m={...m,p:point(m.p),...(m.q?{q:point(m.q)}:{})};}
  if(m.type==='line') a.line(m.p,mix(m.p,m.q,q),m.col,m.w??1);
  if(m.type==='dot') a.dot(m.p,Math.max(.45,m.r*q),m.col,m.filled);
  if(m.type==='ring'){if(a.surfaceRings)surfaceRing(a,m.p,m.r*q,m.col,1);else a.ring(m.p,m.r*q,m.col,1);}
  if(m.type==='label') setLetter(a,m.p,m.text,q);
  if(m.type==='stone'){
    if(a.surfaceRings)surfaceRing(a,m.p,m.r*q,m.col,1.3);else a.ring(m.p,m.r*q,m.col,1.3);
    if(m.black){const d=m.r*.62*q;a.dot(m.p,Math.max(.45,5*q),m.col,true);
      a.line(at(m.p[0]-d,m.p[1]-d,m.p[2]),at(m.p[0]+d,m.p[1]+d,m.p[2]),m.col,1.3);
      a.line(at(m.p[0]-d,m.p[1]+d,m.p[2]),at(m.p[0]+d,m.p[1]-d,m.p[2]),m.col,1.3);}
  }
}
// The square grows after the ladder arrives. Slate leaves room for the score.
export const openingTransform=p=>p.map(v=>v*.76);
export function boardTransform(id, top, u=1) {
  const isSlate=id==='glyph-to-slate-tick-tack', cube=top===8;
  const scale=cube?1.04:isSlate?1.05/size:id==='glyph-to-go'?goScale:1.32/size;
  const from=cube?[.015,.10]:[c[0]+size/2,c[1]+size/2];
  const dest=isSlate?[-.445,0]:[0,0];
  return p=>mix(openingTransform(p),at(dest[0]+scale*(p[0]-from[0]),dest[1]+scale*(p[1]-from[1]),p[2]),u);
}
export const gameStates={};
function engine(name,id,top,details,build) {
  const events=[], state={};
  function event(title,rule,change,highlight=null,sequential=false,timing=null) {
    const before=clone(state); change?.(state); const after=clone(state);
    // When a turn adds marks, those marks themselves are its gold trace.
    if(highlight===null){highlight=Object.keys(after).filter(k=>!before[k]).map(k=>after[k].type==='label'?R(after[k].p,.035):after[k]);}
    events.push({before,after,title,rule,highlight,sequential,timing});
  }
  function add(k,m) {state[k]=m;}
  function removePrefix(prefix){ for(const k of Object.keys(state)) if(k.startsWith(prefix)) delete state[k]; }
  function hold(title,rule) {
    const prev=events[events.length-1], mark=typeof prev.highlight==='function'?prev.highlight(1):prev.highlight;
    event(title,rule,null,clone(mark),false,'hold');
  }
  function grid(n) {
    for(const axis of ['v','h']) event(axis==='v'?'Board · down lines':'Board · across lines','Rule the board one hairline at a time.',()=>{
      for(let i=1;i<n;i++){const u=size*i/n;add(`grid-${axis}-${i}`,axis==='v'?L(at(c[0]+u,c[1]),at(c[0]+u,c[1]+size),guide):L(at(c[0],c[1]+u),at(c[0]+size,c[1]+u),guide));}
    },null,true);
  }
  build({event,add,removePrefix,grid,state,hold});
  const N=top+events.length+1, scale=top===8?1.04:id==='glyph-to-slate-tick-tack'?1.05/size:id==='glyph-to-go'?goScale:1.32/size;
  const getHighlights=(event,phase)=>typeof event.highlight==='function'?event.highlight(phase):event.highlight;
  gameStates[id]={top,scale,events:events.map((e,i)=>({turn:top+i,title:e.title,timing:e.timing,sequential:e.sequential,after:clone(e.after),gold:clone(getHighlights(e,1))}))};
  return {id,title:`From zero to ${name}`,group:'Games from zero',period:N,turnMs:top===8?1200:2600,turnDuration:top===8?1200:2600,animateStep:true,planar:false,view:[.35,.22],details: details + ' Rules are from the lane brief.',
    draw(a) {
      const t=a.turn, ph=a.phase, ladderInk=c=>id==='glyph-to-go'&&c===blue?ink:c;
      if(t<top) { const v=Object.create(a);v.line=(p,q,c,w)=>a.line(p,q,ladderInk(c),w);v.dot=(p,r,c,f)=>a.dot(p,r,ladderInk(c),f);v.ring=(p,r,c,w)=>a.ring(p,r,ladderInk(c),w);ladderBase(v,t,ph,openingTransform); const cap=ladderOpening[t]||[t===6?'A square':'A cube','The ladder reaches the game shape.']; a.caption(`${cap[0]}\n${cap[1]}\nTerms · ${name}`); return; }
      const back=t===N-1;
      if(back && ph>=.6){const v=Object.create(a);v.line=(p,q,c,w)=>a.line(openingTransform(p),openingTransform(q),ladderInk(c),w);v.dot=(p,r,c,f)=>a.dot(openingTransform(p),r,ladderInk(c),f);v.ring=(p,r,c,w)=>a.ring(openingTransform(p),r,ladderInk(c),w);ladderBack(v,(ph-.6)/.4,top);a.caption('Back to the point\nThe marks lift and the ladder folds back.\nTerms · '+name);return;}
      const growth=back?(ph<=.45?1:1-(ph-.45)/.15):(t===top?ph:1);
      const tf=boardTransform(id,top,growth), radial=1+(scale-1)*growth;
      const v=Object.create(a);v.surfaceRings=id!=='glyph-to-cubic-tic-tac-toe';
      v.line=(p,q,c,w)=>a.line(tf(p),tf(q),c,w);
      v.dot=(p,r,c,f)=>a.dot(tf(p),r,c,f);
      v.ring=(p,r,c,w)=>a.ring(tf(p),r*radial,c,w);
      v.label=(p,text)=>a.label(tf(p),text);
      const e=back?{before:state,after:{},title:'Back to the point',rule:'The marks lift and the ladder folds back.',sequential:true}:events[t-top];
      // The ladder's vertex dots yield to stones on Go corners, then return on the fold.
      const frame=Object.create(a);
      frame.line=(p,q,c,w)=>a.line(p,q,ladderInk(c),w);frame.ring=(p,r,c,w)=>a.ring(p,r,ladderInk(c),w);
      frame.dot=(p,r,col,filled)=>{
        let visible=1;
        if(id==='glyph-to-go')for(const pt of [[0,0],[4,0],[0,4],[4,4]]){
          const corner=tf(I(...pt,5));if(Math.hypot(p[0]-corner[0],p[1]-corner[1])>1e-7)continue;
          const k='s'+key(pt),was=!!e.before[k],now=!!e.after[k];
          if(back&&was)visible=ph<=.45?0:clamp((ph-.45)/.15);
          else if(was&&now)visible=0;else if(!was&&now)visible=1-ph;else if(was&&!now)visible=ph;
        }
        if(visible>0)a.dot(p,r*visible,ladderInk(col),filled);
      };
      ladderBase(frame,top,0,tf);
      const q=back?clamp(ph/.45):ph, keys=[...new Set([...Object.keys(e.before),...Object.keys(e.after)])];
      const changed=keys.filter(k=>!e.before[k]||!e.after[k]);
      const sequenced=changed.filter(k=>!k.startsWith('lpost-')&&k!=='demo-post');
      for(const k of keys){
        const b=e.before[k], d=e.after[k];
        let u=q;
        if(e.sequential && (!b||!d)){const group=k.startsWith('lpost-')?'life-'+k.slice(6):k==='demo-post'?'demo-center':k;u=clamp(q*sequenced.length-sequenced.indexOf(group));}
        if(e.timing==='group' && !back){if(b&&!d)u=clamp(ph*2);else if(!b&&d)u=clamp((ph-.5)*2);}
        if(e.timing==='capture' && !back){if(b&&!d)u=clamp(ph*2);else if(d)u=clamp((ph-.5)*2);}
        if(e.timing==='go-capture' && !back){if(k==='prisoner-count')u=clamp((ph-.5)*2);else if(b&&!d&&k.startsWith('s'))u=clamp((ph-.5)*2);else if(!b&&d&&k.startsWith('prisoner-'))u=clamp((ph-.5)*2);else if(!b&&d)u=clamp(ph*2);}
        if(e.timing==='go-capture'&&k==='prisoner-count'&&b&&d&&b.text!==d.text){
          paint(v,b,1-clamp((ph-.45)/.20));paint(v,d,clamp((ph-.65)/.20));continue;
        }
        if(e.timing==='slate-score-final'&&k==='score-2')u=clamp(ph*2);
        if(e.timing==='slate-score-final'&&k==='score-total')u=clamp((ph-.5)*2);
        if(e.timing==='slate-hit'&&b&&d&&k.startsWith('eye-')){
          const shut=clamp((ph-.08)/.20)*(1-clamp((ph-.70)/.20));
          if(k==='eye-pupil'){paint(v,{...b,zGrow:false},1-shut);continue;}
          const flatten=p=>at(p[0],p[1]+(slateEyeY-p[1])*shut,p[2]);
          paint(v,{...b,p:flatten(b.p),q:flatten(b.q)});continue;
        }
        if(b&&d){
          if(JSON.stringify(b)===JSON.stringify(d)) paint(v,b);
          else if(b.type===d.type && b.type!=='label') {const m={...b,p:mix(b.p,d.p,u)}; if(b.q)m.q=mix(b.q,d.q,u);
            if(id==='glyph-to-chess'&&(k.startsWith('piece-')||k.startsWith('post-'))){const lift=.08*Math.sin(Math.PI*u);if(k.startsWith('piece-'))m.p[2]+=lift;if(m.q)m.q[2]+=lift;}
            paint(v,m);}
          else {paint(v,b,1-u);paint(v,d,u);}
        } else if(b){if(id==='glyph-to-go'&&e.timing==='go-capture'&&k.startsWith('s'))paint(v,{...b,p:at(b.p[0],b.p[1],.03+.27*u),zGrow:false},1-u);else paint(v,b,1-u);} else paint(v,d,u);
      }
      // Gold stays through the boundary, then retracts as the next trace grows.
      const index=back?events.length:t-top, previous=events[index-1];
      if(previous){const u=!back&&e.timing==='hold'?1:1-clamp(ph/.28);for(const m of getHighlights(previous,1))paint(v,{...m,col:gold},u);}
      if(!back&&e.timing!=='hold'){const u=e.timing==='group'?clamp((ph-.5)*2):e.timing==='slate-hit'?clamp((ph-.20)/.10):clamp((ph-.28)/.72),marks=getHighlights(e,ph);marks.forEach((m,i)=>paint(v,{...m,col:gold},e.sequential&&marks.length===sequenced.length?clamp(u*marks.length-i):u));}
      a.caption(`${e.title}\n${e.rule}\nTerms · ${name}`);
    }};
}

const studies=[];
studies.push(engine('slate tick-tack','glyph-to-slate-tick-tack',7,
  'An alt of the ladder at its clean square. The dictionary records a scoring move; the scattered numbers and hits 7, 2 and 5 are choices.',({event,add,hold})=>{
    const sc=1.05/size, centre=[c[0]+size/2,c[1]+size/2];
    const slatePoint=(x,y)=>at(centre[0]+(x+.445)/sc,centre[1]+y/sc);
    slateNumbers.forEach(([n,x,y],i)=>event(`Number ${i+1} of 9 · set ${n}`,'Numbers are written on the slate.',()=>add('n'+n,T(at(c[0]+size*x,c[1]+size*y),n))));
    const upper=[[-.695,.635],[-.58,.715],[-.31,.715],[-.195,.635]],lower=[[-.695,.635],[-.58,.555],[-.31,.555],[-.195,.635]];
    event('An eye opens','The eye closes before each pencil strike.',()=>{
      for(const [name,arc] of [['upper',upper],['lower',lower]])for(let j=0;j<3;j++)add(`eye-${name}-${j}`,layered(L(slatePoint(...arc[j]),slatePoint(...arc[j+1])),.45));
      add('eye-pupil',layered(D(slatePoint(-.445,.635),ink,true,3),.45));
    },null,true);
    let score=0; slateHits.forEach((n,i)=>{score+=n;const [,x,y]=slateNumbers.find(v=>v[0]===n),p=at(c[0]+size*x,c[1]+size*y),stage=boardTransform('glyph-to-slate-tick-tack',7)(p),dx=n===2?-.30:.30,dy=Math.sqrt(.45*.45-dx*dx);
      event(`Eyes closed · hit ${i+1} of 3 · ${n}; score ${score}`,'Close the eye, bring down the pencil, and score the number hit.',()=>add('hit-ring-'+i,R(p,.042,guide)),ph=>{
        const travel=.06*(1-clamp((ph-.30)/.40)),tip=slatePoint(stage[0],stage[1]+travel),top=slatePoint(stage[0]+dx,stage[1]+travel+dy);
        return [L(tip,at(top[0],top[1],.4)),D(tip,ink,true,3),R(p,.052*clamp((ph-.60)/.15))];
      },false,'slate-hit');
    });
    const nums=[-.90,-.65,-.40,-.12],ops=[-.78,-.53,-.26],y=-.70;
    function plus(i){const p=slatePoint(ops[i-1],y),d=.028;add('op-'+i+'a',L(at(p[0]-d,p[1]),at(p[0]+d,p[1]),guide));add('op-'+i+'b',L(at(p[0],p[1]-d),at(p[0],p[1]+d),guide));}
    slateHits.slice(0,2).forEach((n,i)=>event(`Score · number ${i+1} of 3`,'Write the hits under the slate.',()=>{add('score-'+i,T(slatePoint(nums[i],y),n));if(i)plus(i);}));
    const underline=L(slatePoint(nums[3]-.055,-.755),slatePoint(nums[3]+.055,-.755));
    event('The score is 14','Add the three numbers hit.',()=>{add('score-2',T(slatePoint(nums[2],y),slateHits[2]));plus(2);const p=slatePoint(ops[2],y),d=.026;add('eq-a',L(at(p[0]-d,p[1]-.012),at(p[0]+d,p[1]-.012),guide));add('eq-b',L(at(p[0]-d,p[1]+.012),at(p[0]+d,p[1]+.012),guide));add('score-total',T(slatePoint(nums[3],y),14));},[underline],false,'slate-score-final');
    hold('The score is 14','The three hits add to 14.');
}));

studies.push(engine('tic-tac-toe','glyph-to-tic-tac-toe',7,
 'An alt of the ladder at its clean square. Two players place marks on a 3 by 3 grid; the first line of three wins.',({event,add,grid,hold})=>{
 const win=layered(L(P(0,0,3),P(0,2,3),gold,1.6),.1);
 grid(3);flatMoves.forEach(([x,y],i)=>{const p=P(x,y,3), col=i%2?blue:ink,z=i%2?-.1:.1;
  event(`Move ${i+1} of 5 · ${i%2?'O':'X'}${i===4?' wins':''}`,'Alternate on empty cells; three in a straight line wins.',()=>{
   add('post-'+i,L(p,at(p[0],p[1],z),guide));
   if(i%2)add('m'+i,layered(R(p,.075,col),z));else {add('m'+i+'a',layered(L(at(p[0]-.055,p[1]-.055),at(p[0]+.055,p[1]+.055),col,1.3),z));add('m'+i+'b',layered(L(at(p[0]-.055,p[1]+.055),at(p[0]+.055,p[1]-.055),col,1.3),z));}
   if(i===4)add('win-line',win);
  },i===4?[win]:[layered(R(p,.09),z)]);
 });
 flatLines.forEach((line,i)=>{const p=P(...line[0],3),q=P(...line[2],3),dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy),d=.02/(1.32/size),off=[-dy/len*d,dx/len*d];
  const mark=L(at(p[0]+off[0],p[1]+off[1]),at(q[0]+off[0],q[1]+off[1]),guide);
  event(`Winning line ${i+1} of 8`,'Three cells in a row, column or diagonal can win.',()=>add('count-line-'+i,mark),[mark]);
 });
 hold('X wins on the left column','Three X marks lie in one straight column.');
}));

studies.push(engine('cubic tic-tac-toe','glyph-to-cubic-tic-tac-toe',8,
 'An alt of the ladder at its cube. A 3 by 3 by 3 grid has 49 straight winning lines; five moves are chosen. Each counted line gets a 1.2-second turn.',({event,add,hold})=>{
 event('27 cell centres','The cube has three layers of nine places.',()=>cubePoints.forEach((p,i)=>add('p'+i,D(CP(p),guide,true,2.6))),null,true);
 const win=L(CP(cubeMoves[0]),CP(cubeMoves[4]),gold,1.4);
 cubeMoves.forEach((p,i)=>{const pt=CP(p);event(`Move ${i+1} of 5 · ${i%2?'O':'X'}${i===4?' wins':''}`,'Alternate on empty points; three in a straight line wins.',()=>{
  if(i%2)add('m'+i,R(pt,.05/1.04,blue));else {const d=.05/1.04;add('m'+i+'a',L(at(pt[0]-d,pt[1]-d,pt[2]),at(pt[0]+d,pt[1]+d,pt[2])));add('m'+i+'b',L(at(pt[0]-d,pt[1]+d,pt[2]),at(pt[0]+d,pt[1]-d,pt[2])));}
 },i===4?[win]:[R(pt,.05/1.04)]);});
 hold('X wins on a space diagonal','Three X marks lie on one straight line.');
 const countPoint=i=>{const x=-.98+.03875*i+(i>=27?.05:0)+(i>=45?.05:0);return at(.015+x/1.04,.10-.755/1.04,0);};
 [[0,27,'axes'],[27,45,'face and layer diagonals'],[45,49,'space diagonals']].forEach(([start,end,label])=>{
  for(let i=start;i<end;i++){const mark=L(CP(cubeLines[i][0]),CP(cubeLines[i][2]),gold,1.4),dot=D(countPoint(i),ink,true,2.6);event(`Line ${i+1} of 49 · ${label}`,'One dot counts each line; gaps separate the three groups.',()=>add('count-dot-'+i,dot),[mark,dot]);}
 });
 event('X wins; 49 lines counted','The space diagonal joins the three X marks.',null,[win]);
 hold('X wins; 49 lines counted','The space diagonal joins the three X marks.');
}));

studies.push(engine('Lo Shu','glyph-to-lo-shu',7,
 'An alt of the ladder at its clean square. Place 1 through 9 once so each row, column and diagonal sums to 15.',({event,add,grid,hold})=>{
 grid(3);for(let n=1;n<=9;n++){const y=loShu.findIndex(row=>row.includes(n)),x=loShu[y].indexOf(n),p=P(x,y,3);
  event(`Number ${n} of 9 · ${n}`,'Use each number once; the dots count its value.',()=>{add('n'+n,T(at(p[0],p[1]+.06),n));add('height-post-'+n,L(p,at(p[0],p[1],n*.05),guide));add('height-dot-'+n,layered(D(p,ink,true,2.6),n*.05));for(let j=0;j<n;j++)add(`d${n}-${j}`,D(at(p[0]+(j%3-1)*.035,p[1]-.025-Math.floor(j/3)*.035),ink,true,2.6));});
 }
 const centre=[c[0]+size/2,c[1]+size/2],scale=1.32/size;
 const sumPoints=[[.72,.44],[.72,0],[.72,-.44],[-.44,-.72],[0,-.72],[.44,-.72],[.72,-.72],[-.72,-.72]];
 flatLines.forEach((line,i)=>{const mark=L(P(...line[0],3),P(...line[2],3),guide),[x,y]=sumPoints[i],p=at(centre[0]+x/scale,centre[1]+y/scale);
  const heights=line.flatMap(([x,y])=>{const n=loShu[y][x],p=P(x,y,3);return [L(p,at(p[0],p[1],n*.05),guide),layered(D(p,ink,true,2.6),n*.05)];});
  event(`Line ${i+1} of 8 · sum 15`,'Every row, column and diagonal totals 15.',()=>{add('count-line-'+i,mark);add('sum-'+i,T(p,15));},[mark,...heights]);
 });
 hold('All eight lines sum to 15','Rows, columns and diagonals each total 15.');
}));

export function goReplay(moves) {
 const board=new Map(), records=[];
 const neighbours=([x,y])=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<5&&b>=0&&b<5);
 function group(start) {const color=board.get(key(start)), todo=[start], seen=new Set(), liberties=new Set();
  while(todo.length){const p=todo.pop(),k=key(p);if(seen.has(k))continue;seen.add(k);for(const n of neighbours(p)){const nk=key(n),v=board.get(nk);if(!v)liberties.add(nk);else if(v===color&&!seen.has(nk))todo.push(n);}}
  return {stones:[...seen],liberties:[...liberties]};
 }
 for(let i=0;i<moves.length;i++){
  const p=moves[i], color=i%2?'W':'B', k=key(p);if(board.has(k))throw Error('occupied go point '+k);board.set(k,color);
  const captured=[]; for(const n of neighbours(p)){const nk=key(n);if(board.has(nk)&&board.get(nk)!==color){const g=group(n);if(!g.liberties.length)for(const s of g.stones){board.delete(s);captured.push(s);}}}
  if(!group(p).liberties.length)throw Error('suicide at '+k);
  records.push({point:p,color,captured,board:[...board.entries()]});
 }
 return records;
}
const goRecords=goReplay(goMoves);
studies.push(engine('Go','glyph-to-go',7,
 'An alt of the ladder at its clean square. This example chooses a 5 by 5 intersection grid and does not score.',({event,add,grid,hold})=>{
 grid(4);let prisoners=0;const centre=[c[0]+size/2,c[1]+size/2];
 const stagePoint=(x,y)=>at(centre[0]+x/goScale,centre[1]+y/goScale);
 const prisonerPoint=i=>stagePoint(.635+i*.165,0);
 goRecords.forEach((rec,i)=>{const first=prisoners;prisoners+=rec.captured.length;const p=I(...rec.point,5);const text=rec.captured.length?` · capture ${rec.captured.length}`:'';
  const crosses=rec.captured.flatMap(k=>{const q=I(...k.split(',').map(Number),5),d=.025;return [L(at(q[0]-d,q[1]-d),at(q[0]+d,q[1]+d)),L(at(q[0]-d,q[1]+d),at(q[0]+d,q[1]-d))];});
  event(`Move ${i+1} of ${goMoves.length} · ${rec.color==='B'?'Black':'White'}${text} · prisoners ${prisoners}`,'Hollow rings mark empty neighbours; a group with no liberties is captured.',s=>{
    add('s'+key(rec.point),Stone(p,rec.color==='B'));
    if(i===0)add('prisoner-count',T(stagePoint(.8,.20),0));
    if(i===3)for(const point of [[3,2],[2,1],[2,3]])add('liberty-'+key(point),R(I(...point,5),.03/goScale,guide));
    delete s['liberty-'+key(rec.point)];
    rec.captured.forEach((k,j)=>{delete s['s'+k];add('prisoner-'+(first+j),Stone(prisonerPoint(first+j),true,false));});
    if(rec.captured.length)s['prisoner-count']=T(stagePoint(.8,.20),prisoners);
  },[layered(R(p,.09/goScale),.03),...crosses],false,rec.captured.length?'go-capture':null);
 });
 hold('White has taken 3','Three captured black stones sit beside the board.');
}));

export const chessStart = (()=>{
 const b={}; const back='RNBQKBNR'; for(let x=0;x<8;x++){const f='abcdefgh'[x];b[f+'1']='w'+back[x];b[f+'2']='wP';b[f+'7']='bP';b[f+'8']='b'+back[x];}return b;
})();
const chessPoint=s=>P('abcdefgh'.indexOf(s[0]),8-Number(s[1]),8);
// Piece types use distinct combinations of short strokes and dots.
function piece(p,type,col) {
 const [x,y,z]=p, d=.0435; const seg=(x1,y1,x2,y2)=>L(at(x+x1*d,y+y1*d,z),at(x+x2*d,y+y2*d,z),col);
 if(type==='P')return [D(p,col,true,3)];
 if(type==='R')return [seg(-1,-1,1,-1),seg(-1,-1,-1,1),seg(1,-1,1,1),seg(-1,1,1,1),seg(-1,-1,1,1),seg(-1,1,1,-1)];
 if(type==='N')return [seg(-1,1,-1,-1),seg(-1,-1,1,-1),D(at(x+d,y-d,z),col,true,2.6)];
 if(type==='B')return [seg(-1,-1,1,1)];
 if(type==='Q')return [seg(-1,0,1,0),seg(0,-1,0,1),seg(-.72,-.72,.72,.72),seg(-.72,.72,.72,-.72)];
 return [R(p,d,col),seg(-.72,0,.72,0),seg(0,-.72,0,.72)];
}

studies.push(engine('chess','glyph-to-chess',7,
 'An alt of the ladder at its clean square. The standard position leads to the chosen Scholar’s Mate: 1 e4 e5 2 Bc4 Nc6 3 Qh5 Nf6 4 Qxf7.',({event,add,grid,state,hold})=>{
 grid(8);const pos={...chessStart};
 const descriptions={P:'Pawn: a dot',R:'Rook: a tower',N:'Knight: an L',B:'Bishop: a diagonal',Q:'Queen: eight rays',K:'King: plus inside a ring'};
 const heights={P:.06,R:.09,N:.10,B:.11,Q:.14,K:.16};
 const marks=(sq,pc)=>piece(chessPoint(sq),pc[1],pc[0]==='w'?ink:blue).map(m=>layered(m,heights[pc[1]]));
 const post=(sq,pc)=>{const p=chessPoint(sq);return L(p,at(p[0],p[1],heights[pc[1]]),guide);};
 for(const type of 'PRNBQK')event(`${descriptions[type]} · set both sides`,'White and Black begin in the standard position.',()=>{
   for(const [sq,pc] of Object.entries(pos))if(pc[1]===type){marks(sq,pc).forEach((m,j)=>add(`piece-${sq}-${j}`,m));add('post-'+sq,post(sq,pc));}
 },null,true);
 const names=['White pawn e2 to e4','Black pawn e7 to e5','White bishop f1 to c4','Black knight b8 to c6','White queen d1 to h5','Black knight g8 to f6','White queen takes f7 · mate'];
 const ids=Object.fromEntries(Object.keys(pos).map(sq=>[sq,sq]));
 // Replace square-keyed marks with stable piece identifiers so moves travel across the board.
 chessMoves.forEach(([from,to],i)=>{const pc=pos[from],captured=pos[to],id=ids[from],capturedId=ids[to],fromMarks=marks(from,pc),toMarks=marks(to,pc);delete pos[from];delete ids[from];pos[to]=pc;ids[to]=id;
  event(i===6?'Checkmate':`Move ${i+1} of 7 · ${names[i]}`,i===6?'d8, d7, f8 occupied; e7 attacked by queen; f7 queen guarded by bishop.':'Move legally and keep your own king safe.',s=>{
   if(captured){for(let j=0;j<6;j++)delete s[`piece-${capturedId}-${j}`];delete s['post-'+capturedId];}
   s['post-'+id]=post(to,pc);
   toMarks.forEach((m,j)=>s[`piece-${id}-${j}`]=m);
   if(i===6)for(const sq of ['d8','d7','f8','e7','f7']){const p=chessPoint(sq),d=.013;add('mate-'+sq+'a',L(at(p[0]-d,p[1]-d),at(p[0]+d,p[1]+d),ink));add('mate-'+sq+'b',L(at(p[0]-d,p[1]+d),at(p[0]+d,p[1]-d),ink));}
  }, ph=>{
    const u=i===6?clamp((ph-.5)*2):ph;
    const lift=.08*Math.sin(Math.PI*u),rise=p=>at(p[0],p[1],p[2]+lift);
    const moving=fromMarks.map((m,j)=>({...m,p:rise(mix(m.p,toMarks[j].p,u)),...(m.q?{q:rise(mix(m.q,toMarks[j].q,u))}:{})}));
    const trail=L(chessPoint(from),mix(chessPoint(from),chessPoint(to),u));
    if(i===6){const king=chessPoint('e8'),q=chessPoint(to),d=.012,cross=at(q[0]+.028,q[1]+.018);return moving.concat([trail,layered(R(king,.05),.16),L(at(q[0],q[1],.14),at(king[0],king[1],.16)),L(at(cross[0]-d,cross[1]-d),at(cross[0]+d,cross[1]+d)),L(at(cross[0]-d,cross[1]+d),at(cross[0]+d,cross[1]-d))]);}return moving.concat([trail]);
  },false,i===6?'capture':null);
 });
 hold('Checkmate','The black king is in check and has no legal reply.');
}));

studies.push(engine('Conway’s Life','glyph-to-life',7,
 'An alt of the ladder at its clean square. The example chooses a 7 by 7 grid, a blinker and a glider.',({event,add,removePrefix,grid,state,hold})=>{
 grid(7);const centre=[3,3], offsets=lifeNeighbours;
 const live=p=>layered(D(P(...p,7),ink,true,4.5),.1);
 const post=p=>{const q=P(...p,7);return L(q,at(q[0],q[1],.1),guide);};
 event('One cell','Count the eight surrounding cells.',()=>{add('demo-center',live(centre));add('demo-post',post(centre));});
 offsets.forEach(([dx,dy],i)=>{const p=P(centre[0]+dx,centre[1]+dy,7);event(`Neighbour ${i+1} of 8`,'A neighbour touches the cell at an edge or corner.',()=>{add('demo-'+i,R(p,.045,guide));add('demo-number-'+i,T(p,i+1));},[R(p,.045)]);});
 event('The lone cell dies · 0 neighbours','It had no live neighbours, so it dies.',()=>removePrefix('demo-'),[R(P(...centre,7),.05)],true);
 function pattern(label,seed,generations){let cells=seed;event(`${label} · starting cells`,'All cells update together.',()=>cells.forEach(p=>{add('life-'+key(p),live(p));add('lpost-'+key(p),post(p));}),null,true);
  for(let n=1;n<=generations;n++){const next=lifeNext(cells), old=new Set(cells.map(key)), fresh=new Set(next.map(key));
   event(`${label} · generation ${n} of ${generations}`,'Live cells survive on 2 or 3 neighbours; dead cells are born on 3.',s=>{
     for(const k of old)if(!fresh.has(k)){delete s['life-'+k];delete s['lpost-'+k];}for(const p of next)if(!old.has(key(p))){add('life-'+key(p),live(p));add('lpost-'+key(p),post(p));}
   },next.filter(p=>!old.has(key(p))).map(live));
   cells=next;
  }
 }
 pattern('Blinker',lifeSeeds.blinker,2);
 event('Clear the blinker · new start','The three cells are cleared to start the glider.',()=>{removePrefix('life-');removePrefix('lpost-');},lifeSeeds.blinker.map(p=>R(P(...p,7),.05)),true);
 pattern('Glider',lifeSeeds.glider,4);
 hold('The glider moves one cell diagonally','Four generations shift its five live cells.');
}));
export { studies, P as boardCell, I as boardIntersection, CP as cubeCell };
