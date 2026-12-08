import {Counter} from './kernel.js';
import {Stage} from './stage.js';
import {studies as spheres} from './spheres.js';
import {studies as lattices} from './lattices.js';
import {studies as counters} from './counters.js';
import {studies as films} from './films.js';

const catalog=[...spheres,...counters,...films,...lattices];
const byId=new Map(catalog.map(s=>[s.id,s]));
const $=id=>document.getElementById(id);

const controls={geometry:'Spatial construction',edges:'Edges and shells',faces:'Face fills',color:'Study colors',shading:'Dot lighting',grain:'Studio grain',trails:'History and guides',labels:'Captions',camera:'Orbit and framing',interpolate:'Between-turn motion'};
const defaults={geometry:true,edges:true,faces:true,color:true,shading:false,grain:false,trails:true,labels:false,camera:true,interpolate:true};
const flags={...defaults};
try{const saved=JSON.parse(localStorage.getItem('dao-icon-layers')||'{}');for(const k of Object.keys(flags))if(typeof saved[k]==='boolean')flags[k]=saved[k]}catch{}
const stage=new Stage($('world'),$('caption')),clock=new Counter(8n);
let selected,phase=0,playing=false,lastTime=0,frame=0,nextPaint=0,panel=null;
const featured=['nested-spheres-carry','tilted-grayscale-pillar','top-down-color-wheel','untilt-rgb-cube','rgb-hsl-pillar','double-tetrahedron-whole-turn','four-writes','film-polygons-original-fill'];
const order=[...new Set([...featured.map(x=>byId.get(x)).filter(Boolean),...catalog])];
function activeId(){try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}}
function icon(key){return '<svg viewBox="0 0 20 20" aria-hidden="true"><use href="#i-'+key+'"/></svg>'}
function name(el,text){el.setAttribute('aria-label',text);el.title=text}
function draw(){stage.draw(selected,clock,phase,flags)}
function transport(){
  $('register').textContent='Turn '+clock.value+' · '+clock.value.toString(2);
  $('previous-turn').disabled=clock.value===0n;
  const key=playing?'pause':'play';
  if($('play').dataset.icon!==key){$('play').dataset.icon=key;$('play').innerHTML=icon(key);name($('play'),playing?'Pause':'Play')}
}
function motion(now){
  frame=0;if(!playing)return;
  const elapsed=lastTime?Math.min(250,now-lastTime):0;lastTime=now;
  phase+=elapsed/(selected.turnMs||640);
  let changed=false;
  while(phase>=1){clock.next();phase--;changed=true}
  if(changed)transport();
  if(changed||(flags.interpolate&&now>=nextPaint)){draw();nextPaint=now+1000/30}
  frame=requestAnimationFrame(motion);
}
function setPlaying(value){
  playing=value;lastTime=0;if(frame)cancelAnimationFrame(frame);frame=0;
  if(playing)frame=requestAnimationFrame(motion);transport();
}

function showPanel(next,restore=false){
  const prev=panel;panel=next;
  $('library').hidden=next!=='library';$('layers').hidden=next!=='layers';
  document.body.classList.toggle('browsing',next==='library');
  $('index-toggle').setAttribute('aria-expanded',String(next==='library'));
  $('layers-toggle').setAttribute('aria-expanded',String(next==='layers'));
  if(next==='library'){
    buildIndex();
    const el=$('index').querySelector('[aria-current=true]');
    if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
  }else if(next==='layers')$('previous-turn').disabled?$('step').focus():$('previous-turn').focus();
  else if(restore&&prev)$(prev==='library'?'index-toggle':'layers-toggle').focus();
}
function select(id,mode='push'){
  selected=byId.get(id)||byId.get('nested-spheres-carry');phase=0;lastTime=0;
  stage.yaw=.55;stage.pitch=.27;stage.zoom=1;
  if(mode==='push'&&activeId()!==selected.id)history.pushState(null,'','#'+encodeURIComponent(selected.id));
  document.title=selected.title+' — Dao · Futuro';$('world').setAttribute('aria-label',selected.title+'. Drag to orbit. Space pauses playback.');
  $('details').textContent=selected.details||'';
  for(const el of $('index').children)el.setAttribute('aria-current',String(el.dataset.id===selected.id));
  if(panel==='library')showPanel(null,true);
  transport();draw();
}
function neighbor(delta){select(order[(order.indexOf(selected)+delta+order.length)%order.length].id)}
let thumbnailStage,observer;
function buildIndex(){
  if(observer)return;
  const tile=document.createElement('canvas');tile.width=tile.height=144;
  thumbnailStage=new Stage(tile,document.createElement('span'));thumbnailStage.width=thumbnailStage.height=144;thumbnailStage.dpr=1;
  const visible=new Set();let job=0;
  function paint(){
    job=0;if(panel!=='library')return;
    const start=performance.now();
    while(visible.size){
      const entry=visible.values().next().value;visible.delete(entry);
      const s=byId.get(entry.dataset.id);
      const n=s.id==='double-tetrahedron-whole-turn'?15:s.id==='nested-spheres-carry'?63:Math.floor((s.period-1)*.63);
      thumbnailStage.draw(s,new Counter(BigInt(n)),.3,{...defaults,labels:false});
      entry.firstElementChild.getContext('2d').drawImage(tile,0,0);observer.unobserve(entry);
      if(performance.now()-start>6)break;
    }
    if(visible.size)job=requestAnimationFrame(paint);
  }
  observer=new IntersectionObserver(entries=>{
    for(const e of entries){if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)}
    if(visible.size&&!job)job=requestAnimationFrame(paint);
  },{root:$('library'),rootMargin:'100px'});
  const frag=document.createDocumentFragment();
  for(const s of order){
    const b=document.createElement('button');b.className='entry';b.type='button';b.dataset.id=s.id;name(b,s.title);
    b.setAttribute('aria-current',String(s===selected));const c=document.createElement('canvas');c.width=c.height=144;c.setAttribute('aria-hidden','true');b.append(c);
    b.onclick=()=>select(s.id);frag.append(b);observer.observe(b);
  }
  $('index').append(frag);
}
function layers(){
  for(const el of $('switches').children)el.setAttribute('aria-pressed',String(flags[el.dataset.flag]));
  $('bits-only').setAttribute('aria-pressed',String(!flags.geometry));
  try{localStorage.setItem('dao-icon-layers',JSON.stringify(flags))}catch{}
  if(selected)draw();
}
for(const [key,label] of Object.entries(controls)){
  const el=document.createElement('button');el.type='button';el.dataset.flag=key;name(el,label);el.innerHTML=icon(key);el.onclick=()=>{flags[key]=!flags[key];layers()};$('switches').append(el);
}
$('bits-only').onclick=()=>{flags.geometry=!flags.geometry;layers()};
function step(delta){setPlaying(false);if(delta>=0)clock.advance(delta);else if(clock.value>0n)clock.set(clock.value-1n);phase=0;transport();draw()}
$('step').onclick=()=>step(1);$('previous-turn').onclick=()=>step(-1);$('next-shell').onclick=()=>step(8);
$('play').onclick=()=>setPlaying(!playing);
$('reset').onclick=()=>{setPlaying(false);clock.set(0n);phase=0;transport();draw()};
$('previous-study').onclick=()=>neighbor(-1);$('next-study').onclick=()=>neighbor(1);
$('index-toggle').onclick=()=>showPanel(panel==='library'?null:'library',true);
$('layers-toggle').onclick=()=>showPanel(panel==='layers'?null:'layers',true);
let query='',typedAt=0;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&panel){showPanel(null,true);return}
  if(panel==='library'&&e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    query=(performance.now()-typedAt>900?'':query)+e.key.toLowerCase();typedAt=performance.now();
    const match=order.find(s=>s.title.toLowerCase().includes(query));if(match){const b=[...$('index').children].find(el=>el.dataset.id===match.id);b.focus()}
  }
});
window.addEventListener('popstate',()=>select(activeId(),'none'));window.addEventListener('hashchange',()=>{if(selected.id!==activeId())select(activeId(),'none')});
document.addEventListener('visibilitychange',()=>{lastTime=0});
const surface=$('world');let drag=null;
function rotate(dx,dy){if(!flags.camera)return;stage.yaw+=dx;stage.pitch=Math.max(-1.5,Math.min(1.5,stage.pitch+dy));draw()}
surface.onpointerdown=e=>{drag=[e.clientX,e.clientY];surface.setPointerCapture(e.pointerId)};
surface.onpointermove=e=>{if(drag){rotate((drag[0]-e.clientX)*.007,(e.clientY-drag[1])*.007);drag=[e.clientX,e.clientY]}};
surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=()=>{drag=null};
surface.onkeydown=e=>{const key=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(key)){e.preventDefault();if(key===' ')setPlaying(!playing);else rotate(key==='ArrowLeft'?-.12:key==='ArrowRight'?.12:0,key==='ArrowUp'?-.12:key==='ArrowDown'?.12:0)}};
new ResizeObserver(()=>{stage.resize();if(selected)draw()}).observe(surface);
stage.resize();layers();select(activeId()||'nested-spheres-carry','none');
setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);