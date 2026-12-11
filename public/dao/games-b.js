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
export const goMoves = [[1,1],[2,1],[2,0],[1,2],[2,2],[0,1],[3,1],[3,3],[4,3],[4,2],[4,4],[3,4]];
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
studies.push(null); // slate: filled in below by scene()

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
studies.push(null); // Go: filled in below by scene()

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
// ---------------------------------------------------------------------------------------------
// The slate and Go: a second, smaller engine. The five figures above keep the engine above, untouched.
// A scene keeps the ladder's opening up to the clean square, grows that square into its place on the
// stage, plays one event a turn, and folds back to the point. Marks are given in stage units.
const sq0=[c[0]+size/2,c[1]+size/2];
// A thing that is carried: it grows where it is picked up, then travels on a low arc to its place.
export const arcPoint=(from,to,u)=>{const p=mix(from,to,u);return at(p[0],p[1],p[2]+.22*Math.sin(Math.PI*u));};
export function travel(m,ph){return {g:clamp(ph/.2),u:clamp((ph-.2)/.6),get p(){return arcPoint(m.from,m.p,this.u);}};}
const N2=(p)=>p.map(v=>Math.round(v*1e9)/1e9);
export const sceneStates={};
function neutralInk(a){const v=Object.create(a),k=col=>col===blue?ink:col;v.line=(p,q,col,w)=>a.line(p,q,k(col),w);v.dot=(p,r,col,f)=>a.dot(p,r,k(col),f);v.ring=(p,r,col,w)=>a.ring(p,r,k(col),w);return v;}
function scene({id,name,top=7,place,details,neutral=false,build,overlay}){
  const scale=place.side/size;
  const toStage=p=>at(place.centre[0]+scale*(p[0]-sq0[0]),place.centre[1]+scale*(p[1]-sq0[1]),p[2]||0);
  const B=(p)=>at(sq0[0]+(p[0]-place.centre[0])/scale,sq0[1]+(p[1]-place.centre[1])/scale,p[2]||0);
  const events=[],state={};
  const api={state,B,add:(k,m)=>{state[k]=m;},remove:k=>{delete state[k];},
    event:(e)=>{const before=clone(state);e.change?.(state);const ev={...e,before,after:clone(state)};events.push(ev);return ev;}};
  build(api);
  const N=top+events.length+1;
  events.forEach((e,i)=>{if(e.hold&&i)e.gold=clone(typeof events[i-1].gold==='function'?events[i-1].gold(1):events[i-1].gold);});
  const goldOf=(e,ph)=>!e?[]:typeof e.gold==='function'?e.gold(ph):(e.gold||[]);
  sceneStates[id]={top,scale,place,B,toStage,events:events.map((e,i)=>({turn:top+i,title:e.caption.split('\n')[0],hold:!!e.hold,after:clone(e.after),gold:clone(goldOf(e,1))}))};
  // One mark, in stage units, grown by q (0 to 1). Surface circles are polygons in their own plane.
  function paint(v,m,q,col){
    if(q<=0) return; col=col||m.col;
    const P=p=>B(m.rise?at(p[0],p[1],(p[2]||0)*q):p);
    const poly=(p,r,n,w)=>{for(let i=0;i<n;i++){const t=2*Math.PI*i/n,u=2*Math.PI*(i+1)/n;v.line(P(at(p[0]+r*Math.cos(t),p[1]+r*Math.sin(t),p[2])),P(at(p[0]+r*Math.cos(u),p[1]+r*Math.sin(u),p[2])),col,w);}};
    if(m.type==='line') v.line(P(m.p),P(mix(m.p,m.q,q)),col,m.w??1);
    else if(m.type==='dot') v.dot(P(m.p),Math.max(.45,m.r*q),col,m.filled!==false);
    else if(m.type==='ring') v.ring(P(m.p),m.r*q/scale,col,m.w??1);
    else if(m.type==='poly') poly(m.p,m.r*q,m.n||12,m.w??1);
    else if(m.type==='label') setLetter(v,P(m.p),m.text,q);
    else if(m.type==='stone'){const r=m.r*q;poly(m.p,r,10,1.3);
      if(m.black)for(const k of [-2.5,-1.5,-.5,.5,1.5,2.5]){const y=k*r*.3,h=Math.sqrt(Math.max(0,r*r-y*y))*.96;v.line(P(at(m.p[0]-h,m.p[1]+y,m.p[2])),P(at(m.p[0]+h,m.p[1]+y,m.p[2])),col,1.3);}}
  }
  return {id,title:`From zero to ${name}`,group:'Games from zero',period:N,turnMs:2600,turnDuration:2600,animateStep:true,planar:false,view:[.35,.22],details,
    draw(a){
      const t=a.turn,ph=a.phase,base=neutral?neutralInk(a):a;
      if(t<top){ladderBase(base,t,ph,openingTransform);const cap=ladderOpening[t]||['A square','The ladder reaches the game shape.'];a.caption(`${cap[0]}\n${cap[1]}\nTerms · ${name}`);return;}
      const back=t===N-1;
      if(back&&ph>=.6){const v=Object.create(base);v.line=(p,q,col,w)=>base.line(openingTransform(p),openingTransform(q),col,w);v.dot=(p,r,col,f)=>base.dot(openingTransform(p),r,col,f);v.ring=(p,r,col,w)=>base.ring(openingTransform(p),r,col,w);ladderBack(v,(ph-.6)/.4,top);a.caption(`Back to the point\nThe pieces lift and the ladder folds back.\nTerms · ${name}`);return;}
      const growth=back?(ph<=.45?1:1-(ph-.45)/.15):(t===top?ph:1);
      const tf=p=>mix(openingTransform(p),toStage(p),growth), radial=1+(scale-1)*growth;
      const v=Object.create(a);v.line=(p,q,col,w)=>a.line(tf(p),tf(q),col,w);v.dot=(p,r,col,f)=>a.dot(tf(p),r,col,f);v.ring=(p,r,col,w)=>a.ring(tf(p),r*radial,col,w);v.label=(p,s)=>a.label(tf(p),s);
      const i=back?events.length:t-top, e=back?{before:events.at(-1).after,after:{},caption:'Back to the point\nThe pieces lift and the ladder folds back.\nTerms · '+name}:events[i];
      // The ladder's corner dots give way to a stone standing on them, and come back when it goes.
      const frame=Object.create(base);
      frame.dot=(p,r,col,f)=>{let vis=1;for(const [k,m] of Object.entries({...e.before,...e.after})){if(m.type!=='stone')continue;const q=tf(B(m.p));if(Math.hypot(p[0]-q[0],p[1]-q[1])>1e-6)continue;
        const was=!!e.before[k],now=!!e.after[k];vis=back?(ph<=.45?0:clamp((ph-.45)/.15)):was&&now?0:now?1-ph:clamp(ph/(e.outAt?.[1]??1));}
        if(vis>0)base.dot(p,r*vis,col,f);};
      ladderBase(frame,top,0,tf);
      const keys=[...new Set([...Object.keys(e.before),...Object.keys(e.after)])];
      const arriving=keys.filter(k=>!e.before[k]&&e.after[k]);
      const labelsBack=keys.filter(k=>e.before[k]?.type==='label');
      for(const k of keys){const b=e.before[k],d=e.after[k];
        if(back){const q=clamp(ph/.45),j=labelsBack.indexOf(k);paint(v,b,1-(j<0?q:clamp(q*labelsBack.length-j)));continue;}
        if(b&&d&&JSON.stringify(b)===JSON.stringify(d)){paint(v,b,1);continue;}
        if(b&&d){paint(v,b,1-clamp(ph/.45));paint(v,d,clamp((ph-.55)/.45));continue;}
        if(b){const [o0,o1]=e.outWin?.(k)??e.outAt??[0,1],u=clamp((ph-o0)/(o1-o0));
          if(e.lift&&b.type==='stone')paint(v,{...b,p:at(b.p[0],b.p[1],b.p[2]+.32*u)},1-u);else paint(v,b,1-u);continue;}
        if(d.from){const f=travel(d,ph);paint(v,{...d,p:f.p},f.g);continue;}
        let [s0,s1]=e.inAt||[0,1];if(e.seq){const n=arriving.length,j=arriving.indexOf(k);[s0,s1]=[s0+(s1-s0)*j/n,s0+(s1-s0)*(j+1)/n];}
        if(e.inWin?.(k))[s0,s1]=e.inWin(k);
        paint(v,d,clamp((ph-s0)/(s1-s0)));
      }
      const prev=events[i-1];
      if(prev){const u=(!back&&e.hold)?1:1-clamp(ph/.28);for(const m of goldOf(prev,1))paint(v,m,u,gold);}
      if(!back&&!e.hold){const u=e.goldIn?e.goldIn(ph):clamp((ph-.28)/.72);for(const m of goldOf(e,ph))paint(v,m,u,gold);}
      overlay?.(v,{i,ph,back,B,events});
      a.caption(e.caption);
    }};
}
const Ln=(p,q,col=ink,w=1)=>({type:'line',p,q,col,w});
const Dt=(p,r=3,col=ink)=>({type:'dot',p,r,col});
const Rg=(p,r,col=ink,w=1)=>({type:'ring',p,r,col,w});
const Pg=(p,r,col=ink,w=1,n=12)=>({type:'poly',p,r,col,w,n});
const Lb=(p,text)=>({type:'label',p,text:String(text)});
const Sn=(p,black,r=.085)=>({type:'stone',p,r,black,col:ink});

// ---- Slate tick-tack: numbers written on a slate; a player shuts their eyes and brings the pencil down blind.
export const slateGeometry=(()=>{
  const centre=[-.22,-.1],side=1.0,left=centre[0]-side/2,bottom=centre[1]-side/2;
  const num=n=>{const [,x,y]=slateNumbers.find(v=>v[0]===n);return at(left+side*x,bottom+side*y,0);};
  const head=at(.72,.48,.3),headR=.17,shoulder=at(.72,.22,.3),hip=at(.76,-.34,.3),rest=at(.36,-.08,.16),dir=[.17,.22,.10];
  const len=Math.hypot(...dir),pencil=dir.map(v=>v*.3/len);
  return {centre,side,left,bottom,num,head,headR,shoulder,hip,rest,pencil,scoreY:-.72};
})();
// Where the pencil tip is during a blind strike: with the eyes shut the hand drifts over the slate on one
// smooth path of two slow bends, then the pencil comes straight down. The path is chosen; where it ends is the hit.
export const slateBends={7:[[.10,.30],[-.35,-.52]],2:[[.18,-.42],[-.08,.34]],5:[[.02,.30],[-.52,.02]]};
const bez=(a,b,c,d,t)=>a.map((_,k)=>(1-t)**3*a[k]+3*(1-t)**2*t*b[k]+3*(1-t)*t*t*c[k]+t**3*d[k]);
export function slatePath(n,w){const G=slateGeometry,T=G.num(n),[c1,c2]=slateBends[n];const p=bez(G.rest.slice(0,2),c1,c2,T.slice(0,2),w);return at(p[0],p[1],0);}
export function strikeTip(n,ph){
  const G=slateGeometry,target=G.num(n),d=clamp((ph-.78)/.14);
  if(d>0) return at(target[0],target[1],.12*(1-d));
  const w=clamp((ph-.12)/.66),p=slatePath(n,w);return at(p[0],p[1],G.rest[2]+(.12-G.rest[2])*w);
}
// The arrowhead at the strike: two short strokes back along the path's last direction.
export function slateArrow(n){const T=slateGeometry.num(n),[,c2]=slateBends[n],dx=T[0]-c2[0],dy=T[1]-c2[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,a=.5,L=.06;
  return [1,-1].map(sg=>[T,at(T[0]-L*(ux*Math.cos(a)-sg*uy*Math.sin(a)),T[1]-L*(uy*Math.cos(a)+sg*ux*Math.sin(a)),0)]);}
studies[0]=scene({id:'glyph-to-slate-tick-tack',name:'slate tick-tack',place:{centre:[-.22,-.1],side:1.0},
  details:'An alt of the ladder at its clean square, which becomes the slate. The game as the dictionary records it: numbers are written on a slate, the player shuts their eyes and brings the pencil down, and scores the number hit. Chosen here: the numbers 1 to 9 written at random, three strikes, landing on 7, 2 and 5 for a score of 14. The player sits in front of the slate; the pencil comes down to it from the hand.',
  build({add,remove,event}){
    const G=slateGeometry,rule='Shut your eyes, bring the pencil down on the slate, and score the number it lands on.';
    const L=G.left,R=G.left+G.side,Bm=G.bottom,T=G.bottom+G.side,inset=.045,back=-.07;
    event({caption:`A slate · the square becomes a writing slate\n${rule}\nTerms · slate tick-tack`,seq:true,change(){
      [[[L+inset,Bm+inset],[R-inset,Bm+inset]],[[R-inset,Bm+inset],[R-inset,T-inset]],[[R-inset,T-inset],[L+inset,T-inset]],[[L+inset,T-inset],[L+inset,Bm+inset]]].forEach(([p,q],j)=>add('frame-'+j,Ln(at(...p),at(...q),guide)));
      [[L,Bm],[R,Bm],[R,T],[L,T]].forEach(([x,y],j)=>add('edge-'+j,{...Ln(at(x,y,0),at(x,y,back),guide),rise:false}));
      [[[L,Bm],[R,Bm]],[[R,Bm],[R,T]],[[R,T],[L,T]],[[L,T],[L,Bm]]].forEach(([p,q],j)=>add('back-'+j,Ln(at(...p,back),at(...q,back),guide)));
    },gold:[Ln(at(L+inset,Bm+inset),at(R-inset,Bm+inset)),Ln(at(R-inset,Bm+inset),at(R-inset,T-inset)),Ln(at(R-inset,T-inset),at(L+inset,T-inset)),Ln(at(L+inset,T-inset),at(L+inset,Bm+inset))]});
    for(let g=0;g<3;g++){const three=slateNumbers.slice(3*g,3*g+3);
      event({caption:`Numbers are written anywhere on the slate · ${three.map(v=>v[0]).join(', ')}\n${rule}\nTerms · slate tick-tack · ${3*g+3} of 9 numbers written`,seq:true,
        change(){three.forEach(([n])=>add('n'+n,Lb(G.num(n),n)));},gold:three.map(([n])=>Rg(G.num(n),.04))});}
    event({caption:`A player sits at the slate, pencil in hand, eyes open\n${rule}\nTerms · slate tick-tack · score 0`,gold:[]});
    let score=0;const xs=[-.62,-.52,-.42,-.32,-.22,-.12,.01];
    slateHits.forEach((n,k)=>{const prevScore=score;score+=n;
      const order=slateNumbers.map(v=>v[0]),blindWin=(k2,len)=>{const m=+k2.replace(/^(n|blind-)/,''),j=order.indexOf(m);return j<0?null:[j*len/9,(j+1)*len/9];};
      event({caption:`Strike ${k+1} of 3 · eyes shut, the pencil lands blind on a number\n${rule}\nTerms · slate tick-tack · score ${prevScore}`,
        change(st){for(const m of order){remove('n'+m);add('blind-'+m,Dt(G.num(m),2.2,guide));}},outWin:k2=>blindWin(k2,.18),inWin:k2=>blindWin(k2,.18),
        gold:ph=>[Rg(G.num(n),.055*clamp((ph-.92)/.08))],goldIn:()=>1});
      const last=k===2,y=G.scoreY,others=[];
      event({caption:`Eyes open · it hit ${n}, so ${n} is scored · ${k===0?`score ${n}`:`${slateHits.slice(0,k+1).join(' + ')} = ${score}`}\n${rule}\nTerms · slate tick-tack · score ${score}`,outWin:k2=>blindWin(k2,.27),inWin:k2=>blindWin(k2,.27)??[.3+.7*others.indexOf(k2)/others.length,.3+.7*(others.indexOf(k2)+1)/others.length],
        change(st){for(const m of order){remove('blind-'+m);add('n'+m,Lb(G.num(m),m));}const before=new Set(Object.keys(st));add('hit-'+k,Rg(G.num(n),.055,guide));
          if(k>0){const p=at(xs[2*k-1],y);add('plus-'+k+'a',Ln(at(p[0]-.025,p[1]),at(p[0]+.025,p[1]),ink));add('plus-'+k+'b',Ln(at(p[0],p[1]-.025),at(p[0],p[1]+.025),ink));}
          add('score-'+k,Lb(at(xs[2*k],y),n));
          if(last){const p=at(xs[5],y);add('eq-a',Ln(at(p[0]-.025,p[1]+.011),at(p[0]+.025,p[1]+.011),ink));add('eq-b',Ln(at(p[0]-.025,p[1]-.011),at(p[0]+.025,p[1]-.011),ink));add('total',Lb(at(xs[6],y),score));}
          others.push(...Object.keys(st).filter(x=>!before.has(x)));
        },
        gold:last?[Ln(at(xs[6]-.06,y-.06),at(xs[6]+.06,y-.06),gold,1.4)]:[Rg(at(xs[2*k],y),.045)]});
    });
    event({caption:`Three blind strikes score 7 + 2 + 5 = 14\nThe eyes were shut each time: where the pencil lands is chance.\nTerms · slate tick-tack · score 14`,hold:true,gold:[Ln(at(xs[6]-.06,G.scoreY-.06),at(xs[6]+.06,G.scoreY-.06),gold,1.4)]});
  },
  // The player: a head with two eyes, a body, an arm, and the pencil in the hand.
  overlay(v,{i,ph,back,B}){
    const G=slateGeometry,first=4,hitAt=j=>first+1+2*j;
    if(!back&&i<first) return;
    let s=1,open=1,tip=G.rest,trail=null,trailSize=0,pg=0,gE=0,striking=false;
    if(back) {s=1-clamp(ph/.45);}
    else if(i===first){s=ph;pg=clamp((ph-.28)/.72);}
    else if(i<first+7){const j=Math.floor((i-first-1)/2),n=slateHits[j];striking=(i-first-1)%2===0;
      if(striking){open=1-clamp(ph/.15);gE=clamp(ph/.15);tip=strikeTip(n,ph);trail=n;trailSize=1;pg=j===0?1:clamp(ph/.15);}
      else {open=clamp(ph/.25);gE=1-clamp(ph/.28);const target=G.num(n),up=at(target[0],target[1],.14),u=clamp(ph/.5);tip=u<.3?mix(target,up,u/.3):mix(up,G.rest,(u-.3)/.7);trail=n;trailSize=1-clamp(ph/.28);pg=1-clamp(ph/.28);}
    }
    if(s<=0) return;
    const hip=G.hip,Z=p=>B(mix(hip,p,s));
    const line=(p,q,col=ink,w=1)=>v.line(Z(p),Z(q),col,w);
    const part=(p,q,u,col,w)=>{if(u>0)line(p,mix(p,q,u),col,w);};
    // the body leans toward where the hand goes
    const lean=clamp((G.rest[0]-tip[0])/1.05),shift=p=>at(p[0]-.24*lean,p[1]-.10*lean,p[2]+.04*lean);
    const H=shift(G.head),S=shift(G.shoulder),r=G.headR;
    v.ring(Z(H),r*s/(G.side/size),ink,1);
    // eyes: open, a ring with a pupil; shut, one downward arc with three lashes, gold in the turn they shut
    const er=.032;
    for(const sx of [-1,1]){const e=at(H[0]+sx*.065,H[1]+.03,H[2]);
      if(open>0){v.ring(Z(e),er*open*s/(G.side/size),ink,1);v.dot(Z(e),2.4*open*s,ink,true);}
      const shut=1-open,arc=[],lash=[];
      for(let k=0;k<6;k++){const t0=Math.PI*(1+k/6),t1=Math.PI*(1+(k+1)/6);arc.push([at(e[0]+er*Math.cos(t0),e[1]+er*Math.sin(t0),e[2]),at(e[0]+er*Math.cos(t1),e[1]+er*Math.sin(t1),e[2])]);}
      for(const t of [1.25,1.5,1.75].map(x=>x*Math.PI)){const p=at(e[0]+er*Math.cos(t),e[1]+er*Math.sin(t),e[2]);lash.push([p,at(p[0]+.022*Math.cos(t),p[1]+.022*Math.sin(t),e[2])]);}
      for(const [p,q] of [...arc,...lash]){part(p,q,shut,ink,1.4);part(p,q,gE,gold,1.4);}
    }
    line(at(H[0]-.045,H[1]-.09,H[2]),at(H[0]+.045,H[1]-.09,H[2]));
    // the line of sight from the eyes to the slate, and while the eyes are shut a gold bar across it
    {const E0=at(H[0],H[1]+.03,H[2]),Sl=at(.08,.0,0),dx=Sl[0]-E0[0],dy=Sl[1]-E0[1],l=Math.hypot(dx,dy),E=at(E0[0]+dx/l*r,E0[1]+dy/l*r,E0[2]),M=mix(E,Sl,.4),px=-dy/l*.075,py=dx/l*.075;
      line(E,Sl,guide,1);if(gE>0){const a1=at(M[0]-px,M[1]-py,M[2]),a2=at(M[0]+px,M[1]+py,M[2]);line(mix(M,a1,gE),mix(M,a2,gE),gold,1.6);}}
    // neck, back, and the arm from the shoulder to the hand that holds the pencil
    line(at(H[0],H[1]-r,H[2]),S);line(S,hip);
    const top=at(tip[0]+G.pencil[0],tip[1]+G.pencil[1],tip[2]+G.pencil[2]),hand=mix(tip,top,.8),reach=Math.hypot(hand[0]-S[0],hand[1]-S[1]),bend=Math.max(.05,.34-reach/2);
    const elbow=at((S[0]+hand[0])/2+.25*bend,(S[1]+hand[1])/2-bend,(S[2]+hand[2])/2);
    line(S,elbow);line(elbow,hand);v.dot(Z(hand),3.2*s,ink,true);
    // the pencil: a long body of two strokes and a sharpened point
    const d=G.pencil,dl=Math.hypot(d[0],d[1]),nx=-d[1]/dl*.011,ny=d[0]/dl*.011,cone=mix(tip,top,.16);
    const pencilMarks=[[tip,at(cone[0]+nx,cone[1]+ny,cone[2])],[tip,at(cone[0]-nx,cone[1]-ny,cone[2])],[at(cone[0]+nx,cone[1]+ny,cone[2]),at(top[0]+nx,top[1]+ny,top[2])],[at(cone[0]-nx,cone[1]-ny,cone[2]),at(top[0]-nx,top[1]-ny,top[2])],[at(top[0]+nx,top[1]+ny,top[2]),at(top[0]-nx,top[1]-ny,top[2])]];
    for(const [p,q] of pencilMarks)line(p,q,ink,1);
    if(pg>0)for(const [p,q] of pencilMarks)v.line(Z(p),Z(mix(p,q,pg)),gold,1.2);
    // the hand's blind path over the slate: one smooth gold line with an arrowhead at the strike
    if(trail!==null&&trailSize>0){const reach2=striking?clamp((ph-.12)/.66):trailSize,M=32;
      for(let k=0;k<M;k++){const a0=k/M;if(a0>=reach2)break;line(slatePath(trail,a0),slatePath(trail,Math.min(reach2,(k+1)/M)),gold,1.2);}
      const head=striking?clamp((ph-.78)/.12):trailSize;for(const [p,q] of slateArrow(trail))part(p,q,head,gold,1.4);}
  }});

// ---- Go: Black (filled stones) and White (hollow stones) take turns, each from its own bowl, placing a stone
// on an empty crossing; a group with no empty crossing beside it is lifted off and kept by the capturer.
export const goGeometry=(()=>{
  const centre=[0,.05],side=1.0,step=side/4,cross=(x,y,z=.03)=>at(centre[0]-side/2+x*step,centre[1]+side/2-y*step,z);
  const bowl={B:at(-.82,.3,0),W:at(.82,.3,0)},lid={B:at(-.82,-.3,0),W:at(.82,-.3,0)};
  const inBowl=[[-.08,.045],[.08,.045],[0,-.09]],inLid=[[-.08,.0],[.08,.0],[0,-.1]];
  return {centre,side,step,cross,bowl,lid,r:.08,bowlR:.19,
    bowlStone:(c,j)=>at(bowl[c][0]+inBowl[j][0],bowl[c][1]+inBowl[j][1],.02),
    lidStone:(c,j)=>at(lid[c][0]+inLid[j][0],lid[c][1]+inLid[j][1],.02),
    take:c=>at(bowl[c][0],bowl[c][1],.12),countAt:c=>at(lid[c][0],lid[c][1]-.27,0)};
})();
const goAdj=([x,y])=>[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<5&&b>=0&&b<5);
export function goLiberties(board,start){const colour=board.get(key(start)),todo=[start],seen=new Set(),libs=new Set();
  while(todo.length){const p=todo.pop(),k=key(p);if(seen.has(k))continue;seen.add(k);for(const n of goAdj(p)){const nk=key(n),v=board.get(nk);if(!v)libs.add(nk);else if(v===colour)todo.push(n);}}
  return {stones:[...seen].sort(),libs:[...libs].sort()};}
// The opponent groups that a stone just placed touches: the ones it attacks.
export function goAttacked(board,p){const me=board.get(key(p)),out=[],seen=new Set();for(const n of goAdj(p)){const v=board.get(key(n));if(v&&v!==me&&!seen.has(key(n))){const g=goLiberties(board,n);g.stones.forEach(k=>seen.add(k));out.push(g);}}return out;}
export const goCaptions=['Black (filled) takes a stone from its bowl and plays','White (hollow) plays against it: the black stone has N liberties','Black attacks back: the white stone has N liberties','White presses: the black stone has N liberties','Black presses: the white stone has N liberty left','White answers: now the black stone has N liberty left',"Black fills the white stone's last liberty first",'White plays in the lower right','Black plays against it: the white stone has N liberties','White blocks: the black stone has N liberty left','Black extends to save it, but the pair has N liberty',"White fills the pair's last liberty"];
const arcMarks=(from,to,u,n=10)=>{const out=[];for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n;if(a>=u)break;out.push(Ln(arcPoint(from,to,a),arcPoint(from,to,Math.min(b,u)),gold,1.2));}return out;};
studies[4]=scene({id:'glyph-to-go',name:'Go',place:{centre:goGeometry.centre,side:goGeometry.side},neutral:true,
  details:'An alt of the ladder at its clean square, which becomes the board. Black and White take turns, each taking a stone from its own bowl and placing it on an empty crossing; a stone or group with no empty crossing beside it (no liberty) is captured, lifted off and kept by the capturer. Chosen here: a 5 by 5 board and twelve moves in which each side answers the other: Black captures one white stone to save its own, then White captures a black pair that Black tried to save by extending. The game is not scored. Black is drawn filled, White hollow.',
  build({add,remove,event,state}){
    const G=goGeometry,rule='Take turns putting a stone on an empty crossing; a group with no empty crossing beside it is captured.';
    const taken={B:0,W:0},terms=()=>`Terms · filled = Black, hollow = White · liberty = empty crossing beside a group · taken: Black ${taken.B}, White ${taken.W}`;
    const x0=G.centre[0]-G.side/2,x1=x0+G.side,y0=G.centre[1]-G.side/2,y1=y0+G.side,depth=-.09;
    const bowlRing=c=>Pg(at(G.bowl[c][0],G.bowl[c][1],0),G.bowlR,guide,1,12);
    event({caption:`The board · lines down · Black's bowl of filled stones on the left\n${rule}\n${terms()}`,seq:true,change(){
      for(let k=1;k<4;k++)add('down-'+k,Ln(at(x0+k*G.step,y1),at(x0+k*G.step,y0),guide));
      [[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(([x,y],j)=>add('leg-'+j,Ln(at(x,y,0),at(x,y,depth),guide)));
      add('bowl-B',bowlRing('B'));for(let j=0;j<3;j++)add('bowl-B-'+j,Sn(G.bowlStone('B',j),true,G.r));
      add('lid-B',Ln(at(G.lid.B[0]-.17,G.lid.B[1]-.17),at(G.lid.B[0]+.17,G.lid.B[1]-.17),guide));add('count-B',Lb(G.countAt('B'),0));},
      gold:[1,2,3].map(k=>Ln(at(x0+k*G.step,y1),at(x0+k*G.step,y0)))});
    event({caption:`The board · lines across · White's bowl of hollow stones on the right\n${rule}\n${terms()}`,seq:true,change(){
      for(let k=1;k<4;k++)add('across-'+k,Ln(at(x0,y1-k*G.step),at(x1,y1-k*G.step),guide));
      [[[x0,y0],[x1,y0]],[[x1,y0],[x1,y1]],[[x1,y1],[x0,y1]],[[x0,y1],[x0,y0]]].forEach(([p,q],j)=>add('under-'+j,Ln(at(...p,depth),at(...q,depth),guide)));
      add('bowl-W',bowlRing('W'));for(let j=0;j<3;j++)add('bowl-W-'+j,Sn(G.bowlStone('W',j),false,G.r));
      add('lid-W',Ln(at(G.lid.W[0]-.17,G.lid.W[1]-.17),at(G.lid.W[0]+.17,G.lid.W[1]-.17),guide));add('count-W',Lb(G.countAt('W'),0));},
      gold:[1,2,3].map(k=>Ln(at(x0,y1-k*G.step),at(x1,y1-k*G.step)))});
    const board=new Map();let circled=new Set();
    goMoves.forEach((p,i)=>{const c=i%2?'W':'B',o=c==='B'?'W':'B';board.set(key(p),c);
      const attacked=goAttacked(board,p),dead=attacked.filter(g=>!g.libs.length).flatMap(g=>g.stones),own=goLiberties(board,p),alive=attacked.length?attacked.filter(g=>g.libs.length):own.libs.length<=2?[own]:[];
      const n=attacked.length?Math.min(...attacked.map(g=>g.libs.length)):own.libs.length;
      const nowCircled=new Set(alive.map(g=>g.stones.join('|'))),fresh=alive.filter(g=>!circled.has(g.stones.join('|')));circled=nowCircled;
      const from=G.take(c),to=G.cross(...p),stone={...Sn(to,c==='B',G.r),from};
      event({caption:`Move ${i+1} of ${goMoves.length} · ${goCaptions[i].replace('N',n)}\n${rule}\n${terms()}`,
        change(){for(const k of Object.keys(state))if(k.startsWith('lib-'))remove(k);add('s'+key(p),stone);for(const g of alive)for(const l of g.libs)add('lib-'+l,Pg(G.cross(...l.split(',').map(Number)),.035,guide,1,10));},
        goldIn:()=>1,gold:ph=>{const t=travel(stone,ph),pulse=Math.sin(Math.PI*clamp((ph-.55)/.45));
          return [{...Sn(t.p,c==='B',G.r*t.g)},...arcMarks(from,to,t.u),...(pulse>1e-6?fresh.flatMap(g=>g.libs.map(l=>Pg(G.cross(...l.split(',').map(Number)),.075*pulse,gold,1.2,10))):[])];}});
      if(dead.length){
        for(const k of dead)board.delete(k);circled=new Set();
        const first=taken[c];taken[c]+=dead.length;
        const prisoners=dead.map((k,j)=>({...Sn(G.lidStone(c,first+j),o==='B',G.r),from:G.cross(...k.split(',').map(Number))}));
        const crosses=ph=>dead.flatMap(k=>{const q=G.cross(...k.split(',').map(Number),0),d=.075,u=clamp(ph/.12);return [Ln(at(q[0]-d,q[1]-d),mix(at(q[0]-d,q[1]-d),at(q[0]+d,q[1]+d),u),gold,1.6),Ln(at(q[0]-d,q[1]+d),mix(at(q[0]-d,q[1]+d),at(q[0]+d,q[1]-d),u),gold,1.6)];});
        // the surrounding: from each stone of the capturer beside the captured group, a short gold stroke toward it
        const wallPairs=[];for(const k of dead){const q=k.split(',').map(Number);for(const nb of goAdj(q))if(board.get(key(nb))===c)wallPairs.push([nb,q]);}
        const walls=ph=>wallPairs.map(([a,b])=>{const A=G.cross(...a,.03),Bq=G.cross(...b,.03),dx=Bq[0]-A[0],dy=Bq[1]-A[1],l=Math.hypot(dx,dy),s0=at(A[0]+dx/l*G.r,A[1]+dy/l*G.r,.03),s1=at(Bq[0]-dx/l*.03,Bq[1]-dy/l*.03,.03);return Ln(s0,mix(s0,s1,clamp(ph/.12)),gold,1.6);});
        event({caption:`Captured · ${dead.length===1?'the white stone is':'the black pair is'} lifted off and kept by ${c==='B'?'Black':'White'}\n${rule}\n${terms()}`,outAt:[0,.2],
          change(){for(const k of Object.keys(state))if(k.startsWith('lib-'))remove(k);for(const k of dead)remove('s'+k);prisoners.forEach((m,j)=>add('prisoner-'+c+'-'+(first+j),m));add('count-'+c,Lb(G.countAt(c),taken[c]));},
          goldIn:()=>1,gold:ph=>[...crosses(ph),...walls(ph),{...Sn(G.cross(...p),c==='B',G.r),col:gold},...prisoners.flatMap(m=>{const t=travel(m,ph);return [{...m,from:undefined,p:t.p,r:m.r*t.g,col:gold},...arcMarks(m.from,m.p,t.u)];})]});
      }
    });
    event({caption:`Black took 1 white stone; White took 2 black stones\nA stone or group is captured when every crossing beside it is filled.\n${terms()}`,hold:true,gold:[]});
  }});
export { studies, P as boardCell, I as boardIntersection, CP as cubeCell };
