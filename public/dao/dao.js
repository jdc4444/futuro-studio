import {Counter} from './kernel.js';
import {Stage} from './stage.js';
import {studies as spheres} from './spheres.js';
import {studies as lattices} from './lattices.js';
import {studies as counters} from './counters.js';
import {studies as films} from './films.js';

const catalog=[...spheres,...counters,...films,...lattices];
const byId=new Map(catalog.map(s=>[s.id,s]));
const $=id=>document.getElementById(id);
const descriptors=[
  ['geometry','Spatial construction'],['edges','Lines and shells'],['faces','Face fills'],
  ['color','Study palette'],['shading','Dot lighting'],['grain','Studio grain'],
  ['trails','History and guides'],['labels','Captions'],['camera','Orbit and framing'],
  ['interpolate','Between-turn motion'],['dark','Dark field']
];
const defaults={geometry:true,edges:true,faces:true,color:true,shading:false,grain:false,trails:true,labels:true,camera:true,interpolate:true,dark:false};
const flags={...defaults};
try{const saved=JSON.parse(localStorage.getItem('dao-layer-options')||'{}');for(const k of Object.keys(flags))if(typeof saved[k]==='boolean')flags[k]=saved[k]}catch{}
const stage=new Stage($('world'),$('caption')),clock=new Counter(8n);
let selected,phase=0,playing=false,lastTime=0,frame=0,nextPaint=0;
let openedGroup='',openMobile=false,filtered=catalog;
const featured=['nested-spheres-carry','rgb-hsl-pillar','double-tetrahedron-whole-turn','four-writes','film-polygons-original-fill'];
function activeId(){try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}}
function draw(){stage.draw(selected,clock,phase,flags)}
function transport(){
  const offset=clock.sample(selected.period);
  $('position').value=offset;$('turn').textContent='Turn '+clock.value; $('position').setAttribute('aria-valuetext','Study turn '+offset+' of '+(selected.period-1)); $('position').title='Study turn '+offset+' of '+(selected.period-1);
  const digits=clock.bits.slice().reverse().map(b=>b?'●':'○').join('');
  $('register').textContent=digits.length>24?'…'+digits.slice(-24):digits;
  $('register').title=clock.value.toString(2);$('previous-turn').disabled=clock.value===0n;
  $('play').textContent=playing?'Pause':'Play';$('play').setAttribute('aria-label',playing?'Pause':'Play');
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
function select(id,historyMode='push'){
  const next=byId.get(id)||byId.get('nested-spheres-carry');if(!next)return;
  selected=next;phase=0;lastTime=0;stage.yaw=.55;stage.pitch=.27;stage.zoom=1;
  if(historyMode==='push'&&activeId()!==next.id)history.pushState(null,'','#'+encodeURIComponent(next.id));
  $('family').textContent=next.group;$('title').textContent=next.title;document.title=next.title+' — Dao · Futuro';
  $('details').textContent=(next.details||'')+' This study repeats after '+next.period+' turns of the shared clock.';$('position').max=next.period-1;
  for(const el of document.querySelectorAll('.entry'))el.setAttribute('aria-current',String(el.dataset.id===next.id));
  if(openMobile){openMobile=false;$('library').classList.remove('open');$('index-toggle').setAttribute('aria-expanded','false')}
  transport();draw();
}
function index(){
  const host=$('index'),keyword=$('search').value.trim().toLowerCase();
  const open=new Set([...host.querySelectorAll('details[open]')].map(d=>d.dataset.group));
  const match=s=>!keyword||(s.title+' '+s.group+' '+s.id).toLowerCase().includes(keyword);
  filtered=catalog.filter(match);
  const groups=new Map();if(!keyword){
    const f=featured.map(id=>byId.get(id)).filter(Boolean);
    const firstFilm=films.find(s=>/original fill/i.test(s.title));if(firstFilm&&!f.includes(firstFilm))f.push(firstFilm);
    groups.set('Start here',f);
  }
  for(const s of filtered){if(!groups.has(s.group))groups.set(s.group,[]);groups.get(s.group).push(s)}
  const frag=document.createDocumentFragment();
  for(const [name,items] of groups){
    const d=document.createElement('details');d.dataset.group=name;
    d.open=Boolean(keyword)||open.has(name)||name==='Start here'||name===openedGroup;
    const label=document.createElement('summary');label.textContent=name+' · '+items.length;d.append(label);
    for(const s of items){
      const b=document.createElement('button');b.type='button';b.className='entry';b.dataset.id=s.id;b.textContent=s.title;
      b.setAttribute('aria-current',String(s===selected));b.onclick=()=>select(s.id);d.append(b);
    }
    frag.append(d);
  }
  if(!filtered.length){const empty=document.createElement('p');empty.className='empty';empty.textContent='No matching studies.';frag.append(empty)}
  host.replaceChildren(frag);$('total').textContent=filtered.length+' studies';
}
function neighbor(delta){const xs=filtered.length&&filtered.includes(selected)?filtered:catalog;const at=xs.indexOf(selected);select(xs[(at+delta+xs.length)%xs.length].id)}
function layers(){
  document.documentElement.classList.toggle('dark',flags.dark);stage.palette();
  for(const input of $('switches').querySelectorAll('input'))input.checked=flags[input.value];
  $('bits-only').textContent=flags.geometry?'Bits only':'Show study';$('bits-only').setAttribute('aria-pressed',String(!flags.geometry));
  try{localStorage.setItem('dao-layer-options',JSON.stringify(flags))}catch{}
  if(selected)draw();
}
for(const [key,text] of descriptors){
  const row=document.createElement('label');row.className='layerset';
  const cb=document.createElement('input');cb.type='checkbox';cb.value=key;
  cb.onchange=()=>{flags[key]=cb.checked;layers()};row.append(cb,document.createTextNode(text));$('switches').append(row);
}
$('bits-only').onclick=()=>{flags.geometry=!flags.geometry;layers()};
function step(delta){setPlaying(false);if(delta>=0)clock.advance(delta);else if(clock.value>0n)clock.set(clock.value-1n);phase=0;transport();draw()}
$('step').onclick=()=>step(1);$('previous-turn').onclick=()=>step(-1);$('next-shell').onclick=()=>step(8);
$('play').onclick=()=>setPlaying(!playing);
$('reset').onclick=()=>{setPlaying(false);clock.set(0n);phase=0;transport();draw()};
$('position').oninput=()=>{setPlaying(false);clock.set(clock.value-BigInt(clock.sample(selected.period))+BigInt($('position').value));phase=0;transport();draw()};
$('search').oninput=index;$('previous-study').onclick=()=>neighbor(-1);$('next-study').onclick=()=>neighbor(1);
$('index-toggle').onclick=()=>{openMobile=!openMobile;$('library').classList.toggle('open',openMobile);$('index-toggle').setAttribute('aria-expanded',String(openMobile));if(openMobile)$('search').focus()};
window.addEventListener('popstate',()=>select(activeId(),'none'));window.addEventListener('hashchange',()=>{if(selected.id!==activeId())select(activeId(),'none')});
document.addEventListener('visibilitychange',()=>{lastTime=0});
const surface=$('world');let drag=null;
function rotate(dx,dy){if(!flags.camera)return;stage.yaw+=dx;stage.pitch=Math.max(-1.5,Math.min(1.5,stage.pitch+dy));draw()}
surface.onpointerdown=e=>{drag=[e.clientX,e.clientY];surface.setPointerCapture(e.pointerId)};
surface.onpointermove=e=>{if(drag){rotate((drag[0]-e.clientX)*.007,(e.clientY-drag[1])*.007);drag=[e.clientX,e.clientY]}};
surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=()=>{drag=null};
surface.onkeydown=e=>{const key=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(key)){e.preventDefault();if(key===' ')setPlaying(!playing);else rotate(key==='ArrowLeft'?-.12:key==='ArrowRight'?.12:0,key==='ArrowUp'?-.12:key==='ArrowDown'?.12:0)}};
new ResizeObserver(()=>{stage.resize();if(selected)draw()}).observe(surface);
stage.resize();layers();select(activeId()||'nested-spheres-carry','none');openedGroup=selected.group;index();
setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
