import {createCarryVerse} from './carry-verse.js';
import {createMandarin} from './mandarin.js';
import {studies as changes, hexagrams, changeLine} from './changes.js';
import {intendedView} from './views.js';
import {Counter} from './kernel.js';
import {Stage} from './stage.js';
import {studies as spheres, voicedSpheres, harmonySpheres} from './spheres.js';
import {studies as lattices} from './lattices.js';
import {studies as counters} from './counters.js';
import {studies as films} from './films.js';

import {studies as ladderStudies} from './ladder-family.js';
import {studies as wheelStudies} from './wheel.js';
import {studies as neuralStudies} from './neural.js';
import {studies as harpStudies} from './harp.js';
import {createDaoSound} from './sound.js';
import {studies as atlasStudies} from './atlas.js';

const catalog=[...spheres,...counters,...films,...lattices,...changes,...ladderStudies,...wheelStudies,...neuralStudies,...harpStudies,...atlasStudies];
const daoSound=createDaoSound();
const byId=new Map(catalog.map(s=>[s.id,s]));
const $=id=>document.getElementById(id);

const controls={geometry:'Spatial construction',edges:'Edges and shells',faces:'Face fills',color:'Study colors',shading:'Dot lighting',grain:'Studio grain',trails:'History and guides',labels:'Captions',camera:'Orbit and framing',interpolate:'Between-turn motion'};
const flags={};
const stage=new Stage($('world'),$('caption')),clock=new Counter();
let autoplay=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let stopAtTurn=null;
let selected,phase=0,playing=false,lastTime=0,frame=0,nextPaint=0,panel=null;
// Original render times and Library deliveries establish Dec 6–7. Where parallel
// Dec 8 studies lack individual timestamps, use thread sequence and archive milestones.
const creationOrder = [
  'film-early-geometry-of-nothing',
  'film-early-chapter-42',
  'film-early-the-dao',
  'film-early-futuro',
  'film-early-inversion',
  'film-early-slow-cut',
  'film-early-futuro-3d',
  'film-early-the-dao-first',
  'film-early-flat-opening',
  'film-early-continuous-verse',
  'film-early-ten-thousand-things',
  'film-root-test-insert',
  'film-sol-2d-dao-2d-local-rules',
  'film-sol-3d-dao-3d-faceted-study',
  'film-root-test-composite',
  'film-root-2d-local-rules',
  'film-sol-3d-dao-3d-faceted-study-v2',
  'film-root-3d-faceted-study',
  'film-root-3d-slower-fill',
  'film-root-2d-slower-fill',
  'film-root-3d',
  'film-root-2d',
  'film-root-2d-fluid-inversion',
  'film-root-3d-fluid-inversion',
  'film-root-final-2d',
  'film-root-final',
  'film-root-final-sliding-verse',
  'film-root-zero-to-one',
  'film-root-short-cut',
  'film-root-verse-handoff',
  'film-root-cellular-grain',
  'film-text-studies-wang-bi-cellular-grain-comparison',
  'film-text-studies-zhuangzi-cellular-grain-comparison',
  'film-text-studies-liu-hui-across-the-seam',
  'film-text-studies-the-returning-line',
  'film-geometry-of-nothing-sourcebook-infinite-angles',
  'film-geometry-of-nothing-sourcebook-infinite-angles-and-no-angle',
  'film-geometry-of-nothing-sourcebook-dao-42-and-the-returning-passages',
  'film-geometry-of-nothing-sourcebook-passages-in-turn',
  'film-geometry-of-nothing-sourcebook-passages-in-turn-chaptered',
  'film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror',
  'film-polygons-to-all-things',

  'film-polygons-radial-polygons',
  'film-polygons-the-fourth-corner',
  'film-polygons-one-edge-at-a-time',
  'film-polygons-open-circle',
  'film-polygons-original-fill',
  'three-becomes-one',
  'fourth-point',
  'opposing-arcs',
  'inverted-faces',
  'across-square',
  'common-vertex',
  'ricochet',
  'returning-branch',
  'a-turn-apart',
  'fourth-corner-fork',
  'tiny-kernel',
  'tiny-kernel-dots',
  'dimensional-lift',
  'sphere-kernel',
  'word-writes-itself',
  'four-writes',
  'one-crossing-one-flip',
  'every-flip-branches',
  'mirror-count-sphere',
  'common-tip-inverse',
  'outer-cube-inner-octahedron',
  'shared-event',
  'one-rule-one-turn',
  'clock-sphere',
  'face-turn',
  'eight-turns',
  'nested-eight',
  'third-turn',
  'sphere-return',
  'two-registers',
  'verse-program',
  'dots-compile',
  'compact-assembler',

  'carry-center',
  'seven-space-eight-turns',
  'one-dot-on-carry',
  'one-clock-carry-spheres',
  'carry-one-corner',
  'dual-tetrahedra',
  'bottlenecks',
  'seed-handoff',
  'shapes-1-tetra',
  'shapes-2-bottleneck',
  'shapes-3-relay',
  'calm-shapes',
  'handoff-only',
  'tree-vs-numogram',
  'tree-lightning-flash',
  'lightning-vs-carry',
  'tree-3d',
  'single-clock-branch',
  'honest-cube-pillars',
  'two-cubes-tree',
  'six-vs-eight',
  'smush-stella',
  'one-two-three-link',
  'pure-math-3d-time',
  'simplex-in-cube',
  'cross-meets-pyramids',
  'cross-spheres',
  'nested-spheres-carry',
  'stellation-height',
  'carry-driven-tips',
  'four-bit-sections',
  'rosetta-double-blind',
  'double-tetrahedron-whole-turn',
  'fastest-circle',
  'sphere-formation-3d',
  'sphere-formation-3d-clean',
  'hoop-vs-ball',
  'step6-to-7-decision',
  'outward-pathhome-3d',
  'hilbert-space-vs-3d',
  'angelic-script-guide',
  'morton-vs-pyramids',
  'binary-vs-tree',
  'tilted-grayscale-pillar',
  'top-down-color-wheel',
  'untilt-rgb-cube',
  'rgb-hsl-pillar',
  'bcc-1-sampling',
  'bcc-2-meshing',
  'bcc-3-multigrid',
  'bcc-2-clear',
  'mc33-decider',
  'dual-contouring',
  'bypass-1-silicon',
  'bypass-2-adaptive',
  'rosetta-minimal-16',
  'rosetta-minimal-10',
  'decrease-increase-crowley',
  'i-ching-64',
  'return-waxing-waning',
  'king-wen-six-dots',
  'king-wen-nested-spheres',
  'ase-qi',
];
const order = [...new Set([...creationOrder.map(id => byId.get(id)).filter(Boolean), ...catalog])];
function activeId(){
  try{
    const path=location.pathname.match(/^\/dao\/([^/]+)\/?$/);
    return decodeURIComponent(location.hash.slice(1) || (path && path[1]!=='index.html' ? path[1] : ''));
  }catch{return ''}
}
function icon(key){return '<svg viewBox="0 0 20 20" aria-hidden="true"><use href="#i-'+key+'"/></svg>'}
function name(el,text){el.setAttribute('aria-label',text);el.title=text}
let narrator=null,book,bookLoad,mandarin,readChinese=false;
function toggleChinese(on){
  readChinese=on;
  const button=$('book-speech');
  button.setAttribute('aria-pressed',String(on));
  name(button,on?'Mute Mandarin narration':'Read aloud in Mandarin');
  $('book-voice-status').hidden=true;
}
$('book-speech').onclick=()=>{
  toggleChinese(!readChinese);
  setPlaying(readChinese,false);
};
function speakPassage(){
  const n=clock.sample(selected.period),tokens=book.tokensAt(n);
  mandarin??=createMandarin();
  mandarin.speak(tokens,Math.min(tokens.length-1,Math.floor(phase*tokens.length)),i=>{
    phase=(i+.001)/tokens.length;draw();
  },()=>{
    if(n===selected.period-1){phase=1;setPlaying(false,false);return}
    clock.next();phase=0;transport();draw();speakPassage();
  },()=>{
    toggleChinese(false);setPlaying(false,false);
    const status=$('book-voice-status');status.textContent='Mandarin speech is unavailable. Enable a Mandarin voice on this device and try again.';status.hidden=false;
  });
}
window.addEventListener('pagehide',()=>{if(book&&selected===book.study)setPlaying(false,false)});
function loadBook(){
  if(!bookLoad)bookLoad=Promise.all([
    import('./yijing.js'),
    fetch(new URL('./yijing-text.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Book unavailable');return r.json()})
  ]).then(([module,data])=>book=module.createBook(data,readPassage,()=>setPlaying(false,false)))
    .catch(e=>{bookLoad=null;throw e});
  return bookLoad;
}
function readPassage(n,fraction=0){
  setPlaying(false,false);clock.set(n);phase=fraction;transport();draw();
}
const voiceChoice=$('voiced-voice');
let preferredVoice;
try{preferredVoice=localStorage.getItem('dao-narration-voice')}catch{}
function syncVoiceChoices(){
  if(!selected?.narration)return;
  const tracks=selected.narration;
  voiceChoice.replaceChildren(...tracks.map(track=>new Option(track.label,track.id)));
  voiceChoice.value=tracks.find(track=>track.id===preferredVoice)?.id||tracks[0].id;
}
function alignNarration(){
  if(!selected?.narration||narrator.readyState<1)return;
  const time=selected.secondsAt(clock.sample(selected.period),phase);
  if(Math.abs(narrator.currentTime-time)>.18)narrator.currentTime=time;
}
function cueVoice(){
  if(!selected?.narration)return;
  if(!narrator){
    narrator=new Audio();
    narrator.preload='auto';
    narrator.addEventListener('loadedmetadata',alignNarration);
  }
  const track=selected.narration[voiceChoice.selectedIndex];
  if(narrator.getAttribute('src')!==track.src)narrator.src=track.src;
  alignNarration();
  if(playing)narrator.play().catch(()=>{});else narrator.pause();
}
voiceChoice.onchange=()=>{
  preferredVoice=voiceChoice.value;
  try{localStorage.setItem('dao-narration-voice',preferredVoice)}catch{}
  cueVoice();
};
function seekVoice(n,part=0){
  if(!selected?.narration&&selected!==harmonySpheres)return;
  setPlaying(false,false);clock.set(n);phase=part;transport();draw();
}
$('voiced-turn').oninput=e=>seekVoice(Number(e.target.value));
$('voiced-passage').onchange=e=>{
  if(e.target.value==='')return;
  if(e.target.value==='256'&&selected===voicedSpheres){$('harmony-reading').click();return}
  const n=Number(e.target.value);seekVoice(n,n===256?40/135:0);
};
$('voiced-sound').onclick=()=>{
  cueVoice();narrator.muted=!narrator.muted;
  $('voiced-sound').setAttribute('aria-pressed',String(narrator.muted));
  name($('voiced-sound'),narrator.muted?'Unmute narration':'Mute narration');
};
const carryVerse=createCarryVerse($('carry-verse'),()=>setPlaying(false,false));
const isCarryStudy=()=>selected?.id==='flip-carry-edges';
$('read-carry-verse').onclick=()=>{
  setPlaying(false,false);carryVerse.forget();
  clock.set(0);phase=0;draw();setPlaying(true,false);
};
let foldFrame=0,foldTarget=null;
function stopFold(){
  cancelAnimationFrame(foldFrame);foldFrame=0;foldTarget=null;
}
function draw(){
  carryVerse.render(isCarryStudy(),clock.value);
  if(book && selected===book.study){
    const bits=book.render(clock.sample(selected.period),phase);
    showRegister(bits);$('book-copy').hidden=!flags.labels;
  }
  stage.draw(selected,clock,phase,flags);
  if(selected.atlasScenes){
    const turn=clock.sample(selected.period);
    const note=$('atlas-note');
    if(note.dataset.turn!==String(turn)){
      note.dataset.turn=String(turn);
      const scene=selected.atlasScenes[turn];
      note.textContent=scene.note;
      $('atlas-facts').replaceChildren(...scene.facts.map(({label,value,passed})=>{
        const item=document.createElement('div');
        const term=document.createElement('dt'), description=document.createElement('dd');
        term.textContent=label;description.textContent=value;
        if(typeof passed==='boolean') item.dataset.passed=String(passed);
        item.append(term,description);
        return item;
      }));
      for(const [i,button] of Array.from($('atlas-scenes').children).entries()){
        button.setAttribute('aria-pressed',String(i===turn));
      }
    }
  }
  if(selected.openingAt){
    const open=foldTarget??(flags.camera&&selected.openingAt(stage.yaw,stage.pitch)>.5);
    $('reading-angle').textContent=open?'Fold to Tree':'Unfold hexagram';
  }
  const score=$('harmony-score');
  score.hidden=selected!==harmonySpheres||!flags.labels;
  if(!score.hidden){
    const active=Number(clock.value)-252;
    if(score.dataset.active!==String(active)){
      score.dataset.active=String(active);
      const words=score.querySelectorAll('[data-note]');
      words.forEach((word,i)=>word.toggleAttribute('data-current',i===active));
      $('harmony-note').textContent=words[active]?.dataset.note||'Follow the rings through five turns.';
    }
  }
}
function syncReader(){
  const reader=selected?.reader, pair=selected?.id==='decrease-increase-crowley', original=selected?.id==='tree-3d';
  const cycle=Boolean(selected?.figureAt);
  $('cycle-transport').hidden=!cycle;
  const flat=selected?.id==='king-wen-six-dots', spatial=selected?.id==='king-wen-nested-spheres';
  const isBook=Boolean(book && selected===book.study);
  $('book').hidden=!isBook;document.body.classList.toggle('reading-book',isBook);
  $('book-reading').hidden=selected?.id!=='nested-spheres-carry'||isBook;
  const reading=selected===voicedSpheres||selected===harmonySpheres||isBook;
  $('harmony-reading').hidden=selected?.id!=='nested-spheres-carry'||selected===harmonySpheres||isBook;
  const pair3d=selected?.id==='king-wen-pairs-3d';
  document.body.classList.toggle('spatial-pairs',pair3d);
  const projected=selected?.id==='hexagram-projection';
  document.body.classList.toggle('projected-reading',projected);
  const paired=selected?.id==='king-wen-pairs'||pair3d||projected;
  $('hex-projection').hidden=projected||!(paired||reader||flat||selected?.id==='return-waxing-waning');
  $('reading-angle').hidden=!projected;
  $('hex-pairs-3d').hidden=!(paired&&!pair3d);
  $('hex-pairs').hidden=!(reader||flat||spatial||pair3d||isCarryStudy());
  $('hex-pairs').textContent=pair3d?'2D lines':'32 pairs';
  const sequence=flat||spatial||paired, sourceShell=selected?.id==='nested-spheres-carry';
  $('shell-reading').hidden=!sourceShell&&selected?.id!=='ase-qi';
  $('shell-reading').textContent=reading?'Original spheres':sourceShell?'Àṣẹ / Qì':'Nested spheres';
  $('shell-reading').href=reading?'/dao/nested-spheres-carry/':'/dao/nested-spheres-carry/?reading=ase-qi';
  $('change-reader').classList.toggle('with-narration',Boolean(selected?.narration)||selected===harmonySpheres);
  $('hex-shells').hidden=reading||(!sourceShell&&!flat);
  $('hex-cycle').hidden=!reader&&!sequence;
  $('hex-sequence').hidden=!reader&&(!cycle||flat);
  $('change-reader').hidden=!reader&&!pair&&!original&&!cycle&&!sourceShell&&!isCarryStudy()&&selected?.id!=='ase-qi';
  $('change-reader').lastElementChild.hidden=original||cycle||isCarryStudy()||sourceShell||selected?.id==='ase-qi';
  $('hex-choice').hidden=!reader&&!sequence; $('hex-text').hidden=!reader&&!cycle; $('hex-atlas').hidden=!pair&&!original&&!cycle;
  if(cycle){
    const h=selected.figureAt(clock.sample(selected.period));
    if(sequence)$('hex-choice').value=String(h.number-1);
    $('hex-text').href=h.sourceUrl;
    $('hex-text').setAttribute('aria-label','Read hexagram '+h.number+' in Chinese and English');
  }
  $('line-choices').hidden=!reader; $('pair-choice').hidden=!reader;
  if(reader){
    const i=clock.sample(64);
    $('hex-choice').value=String(i);
    const word=hexagrams[i].word;
    const rule=word===[...word].reverse().join('')?'Complement all lines':'Reverse line order';
    $('pair-choice').textContent=rule+' → '+hexagrams[i^1].number;
    $('hex-text').href=hexagrams[i].sourceUrl;
    $('hex-text').setAttribute('aria-label','Read hexagram '+(i+1)+' in Chinese and English');
  }
}
function readHexagram(i){
  setPlaying(false);clock.set(i);phase=0;transport();draw();
}
for(const [i,h] of hexagrams.entries()){
  const opt=document.createElement('option');opt.value=String(i);opt.textContent=h.number+' · '+h.name+' · '+h.gloss;
  $('hex-choice').append(opt);
}
$('pair-choice').onclick=()=>readHexagram(clock.sample(64)^1);
$('hex-choice').onchange=e=>readHexagram(Number(e.target.value));
for(let n=1;n<=6;n++){
  const b=document.createElement('button');b.type='button';b.textContent=String(n);
  name(b,'Change line '+n+(n===1?' (bottom)':n===6?' (top)':''));
  b.onclick=()=>readHexagram(changeLine(clock.sample(64),n));$('line-choices').append(b);
}
function showRegister(word){
  $('register').hidden=word==='';
  if ($('binary-word').textContent!==word) {
    $('binary-word').textContent=word;
    $('binary-dots').textContent=word.replace(/0/g,'○').replace(/1/g,'●');
    $('register').setAttribute('aria-label',(selected===book?.study?'Figure bits ':'Turn '+clock.value+', binary ')+word);
  }
}
function currentWord(){
  return selected?.wordAt ? selected.wordAt(clock.sample(selected.period),clock.value) : selected?.figureAt ? selected.figureAt(clock.sample(selected.period)).word : clock.value.toString(2);
}
function maybeSonifyTurn(){
  if(!daoSound.enabled||!selected)return;
  if(selected.narration||(isCarryStudy()&&carryVerse.following)||(book&&selected===book.study&&readChinese))return;
  daoSound.sonifyTurn(selected,clock.sample(selected.period),clock.value,currentWord());
}
function transport(){
  syncReader();
  const score=selected===harmonySpheres;
  $('voiced-controls').hidden=!selected?.narration&&!score;
  for(const id of ['voiced-passage','voiced-voice','voiced-sound'])$(id).hidden=score;
  $('voiced-turn').min=score?selected.firstTurn:0;
  if(score)$('voiced-turn').value=Number(clock.value);
  if(selected?.narration){
    const n=clock.sample(selected.period);
    $('voiced-turn').value=n;
    $('voiced-passage').value=[35,49,255,256].includes(n)?String(n):'';
  }
  showRegister(currentWord());
  $('previous-turn').disabled=clock.value===BigInt(selected?.firstTurn??0);
  const key=playing?'pause':'play';
  if($('play').dataset.icon!==key){$('play').dataset.icon=key;$('play').innerHTML=icon(key);name($('play'),playing?'Pause':'Play')}
}
function motion(now){
  frame=0;if(!playing)return;
  if(isCarryStudy()&&carryVerse.following){
    const target=BigInt(carryVerse.position());
    while(clock.value<target)clock.next();
    phase=carryVerse.elapsedSinceTurn()/selected.turnMs;transport();draw();lastTime=now;
    if(!carryVerse.ended){frame=requestAnimationFrame(motion);return}
    carryVerse.pause();carryVerse.forget();
  }
  const elapsed=lastTime?Math.min(250,now-lastTime):0;lastTime=now;
  if(selected.orbitSpeed){
    if(flags.camera)stage.yaw+=elapsed*selected.orbitSpeed;
    if(now>=nextPaint){draw();nextPaint=now+1000/30}
    frame=requestAnimationFrame(motion);return;
  }
  let duration=selected.turnDuration?.(clock.sample(selected.period)) || selected.turnMs || 640;
  let remaining=phase*duration+elapsed,changed=false;
  while(remaining>=duration){
    if((selected.narration||selected===harmonySpheres)&&clock.value===BigInt(selected.period-1)){
      phase=1;setPlaying(false,false);draw();return;
    }
    remaining-=duration;clock.next();changed=true;
    if(selected.stopOnLast&&clock.sample(selected.period)===selected.period-1){
      phase=0;setPlaying(false,false);draw();return;
    }
    duration=selected.turnDuration?.(clock.sample(selected.period)) || selected.turnMs || 640;
  }
  phase=remaining/duration;
  if(selected.narration&&narrator&&!narrator.paused&&Math.abs(narrator.currentTime-selected.secondsAt(clock.sample(selected.period),phase))>.4)cueVoice();
  if(stopAtTurn!==null && clock.value>=stopAtTurn){
    phase=0;setPlaying(false,false);draw();return;
  }
  if(changed){transport();maybeSonifyTurn()}
  if(changed||selected.activeMotion?.()||((flags.interpolate||selected.narration||selected===book?.study)&&now>=nextPaint)){draw();nextPaint=now+1000/30}
  frame=requestAnimationFrame(motion);
}
function setPlaying(value,remember=true){
  stopAtTurn=null;
  if(remember && selected && !selected.reader && !selected.startPaused)autoplay=value;
  if(value&&(selected?.narration||selected===harmonySpheres)&&phase>=1){clock.set(selected.firstTurn??0);phase=0}
  if(book&&selected===book.study&&readChinese&&value&&phase>=1){clock.set(0);phase=0;draw()}
  playing=value;
  if(value&&selected?.stopOnLast&&clock.sample(selected.period)===selected.period-1){
    clock.set(0);phase=0;draw();
  }
  if(value&&isCarryStudy())carryVerse.start(clock.value);
  else carryVerse.pause();
  if(selected?.narration){if(playing)cueVoice();else narrator?.pause()}
  lastTime=0;if(frame)cancelAnimationFrame(frame);frame=0;
  mandarin?.stop();
  transport();
  if(playing){
    if(book&&selected===book.study&&readChinese)speakPassage();
    else frame=requestAnimationFrame(motion);
  }
}

function showPanel(next,restore=false){
  const prev=panel;panel=next;
  $('history').hidden=next!=='history';
  $('history-toggle').setAttribute('aria-expanded',String(next==='history'));
  $('library').hidden=next!=='library';$('layers').hidden=next!=='layers';
  document.body.classList.toggle('browsing',next==='library');
  $('index-toggle').setAttribute('aria-expanded',String(next==='library'));
  $('layers-toggle').setAttribute('aria-expanded',String(next==='layers'));
  if(next==='library'){
    buildIndex();
    const el=$('index').querySelector('[aria-current=true]');
    if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
  }else if(next==='layers')$('previous-turn').disabled?$('step').focus():$('previous-turn').focus();
  else if(next==='history')$('history-title').focus();
  else if(restore&&prev)$(prev==='library'?'index-toggle':prev+'-toggle').focus();
}
function restoreView(previewTurn) {
  stopFold();
  if(stopAtTurn!==null)setPlaying(false,false);
  const view=intendedView(selected);
  Object.assign(flags,view.flags);
  stage.yaw=view.yaw; stage.pitch=view.pitch; stage.zoom=1;
  clock.set(previewTurn ?? selected.firstTurn ?? view.turn); phase=0; lastTime=0;
  layers(); transport();
}

function selectAtlas(){
  const study=selected.atlasScenes?selected:null;
  const panel=$('atlas-handoff');
  panel.hidden=!study;
  document.body.classList.toggle('reading-atlas',Boolean(study));
  if(!study)return;
  $('atlas-note').dataset.turn='';
  const scenes=study.atlasScenes.map(({title},i)=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=title;
    button.onclick=()=>{
      setPlaying(false,false);clock.set(i);phase=0;transport();draw();
      const address=new URL(location.href);
      if(i!==study.previewTurn)address.searchParams.set('turn',i);
      else address.searchParams.delete('turn');
      history.replaceState(null,'',address);
    };
    return button;
  });
  $('atlas-scenes').replaceChildren(...scenes);
  const evidence=study.atlasEvidence;
  $('atlas-export').textContent=`Export ${evidence.version} · ${evidence.catalog_sha256.slice(0,12)}`;
  const list=$('atlas-evidence'), items=[];
  function add(text,url){
    const item=document.createElement('li');
    if(url){
      const link=document.createElement('a');link.href=url;link.textContent=text;
      item.append(link);
    }else item.textContent=text;
    items.push(item);
  }
  if(study.basemap)add(study.basemap.label,study.basemap.url);
  for(const site of evidence.founding_sites)add(site.name,site.source_url);
  for(const source of evidence.sources)add(`${source.name} · ${source.rows.toLocaleString()} records`,source.url);
  for(const gap of evidence.verification.open)add(gap);
  list.replaceChildren(...items);
  draw();
}
function updateHistory() {
  const i=order.indexOf(byId.get(selected.id));
  const firstRadial=order.findIndex(s=>s.id==='film-polygons-radial-polygons');
  const firstDecember8=order.findIndex(s=>s.id==='carry-center');
  const day=selected.day??(selected===voicedSpheres?9:['king-wen-six-dots','king-wen-nested-spheres','ase-qi'].includes(selected.id)?9:i<firstRadial?6:i<firstDecember8?7:8);
  const view=intendedView(selected);
  $('history-title').textContent=selected.title;
  $('history-meta').textContent='December '+day+', 2026 · '+(i+1)+' / '+order.length;
  $('history-note').textContent=view.note;
  const source=$('history-source');
  source.textContent=selected.source.replace(/^Thread · /,'').split('/').pop();
  if(selected.sourceUrl){
    const link=document.createElement('a');link.href=selected.sourceUrl;
    link.textContent=source.textContent;link.style.color='inherit';
    source.replaceChildren(link);
  }
  $('history-view').textContent=view.framing;
}
function select(id,mode='push'){
  if(byId.get(id)?.standalone){
    const path='/dao/'+id+'/';
    if(mode==='none')location.replace(path);else location.assign(path);
    return;
  }
  const receivedTarget=id==='hexagram-projection'||id==='king-wen-pairs-3d'||id==='king-wen-pairs'||id==='king-wen-six-dots'||id==='king-wen-nested-spheres';
  const receivedSource=selected?.reader || selected?.id==='hexagram-projection' || selected?.id==='king-wen-pairs-3d' || selected?.id==='king-wen-pairs' || selected?.id==='king-wen-six-dots' || selected?.id==='king-wen-nested-spheres';
  const fromAtlas=receivedTarget && receivedSource ? clock.value :
    id==='hexagram-projection' && selected?.id==='return-waxing-waning' ? selected.figureAt(clock.sample(selected.period)).number-1 : undefined;
  const fromCycle=selected?.figureAt&&id==='i-ching-64' ? selected.figureAt(clock.sample(selected.period)) : null;
  const fromPair=selected?.id==='decrease-increase-crowley'&&id==='i-ching-64';
  const pairTurn=fromPair?clock.sample(8):0;
  narrator?.pause();mandarin?.stop();toggleChinese(false);
  const params=new URLSearchParams(location.search);
  const reading=id===voicedSpheres.id && mode==='none' && params.get('reading');
  if(reading==='yijing'&&!book){
    if(selected)setPlaying(false,false);
    const target=location.href;
    $('caption').textContent='Loading 周易…';
    loadBook().then(()=>{if(location.href===target)select(id,'none')}).catch(()=>{if(location.href===target)$('caption').textContent='Could not load the book. Reload to retry.'});
    return;
  }
  selected=reading==='yijing'?book.study:reading==='harmony'?harmonySpheres:reading==='ase-qi'?voicedSpheres:(byId.get(id)||order[0]);phase=0;lastTime=0;
  syncVoiceChoices();
  const shouldPlay=autoplay && !selected.reader && !selected.startPaused;
  const turnParam=mode==='none'&&(selected.narration||selected===harmonySpheres||selected.atlasScenes)?params.get('turn'):null;
  const lastTurn=selected.atlasScenes ? selected.period-1 : 256;
  const requested=turnParam!==null&&/^\d{1,3}$/.test(turnParam)?Math.max(selected.firstTurn??0,Math.min(lastTurn,Number(turnParam))):undefined;
  const figureParam=mode==='none'&&selected.id==='hexagram-projection'?params.get('figure'):null;
  const figureIndex=/^(?:[1-9]|[1-5][0-9]|6[0-4])$/.test(figureParam)?Number(figureParam)-1:undefined;
  restoreView((reading==='yijing'?book.address(params):undefined) ?? figureIndex ?? requested ?? fromAtlas ?? (shouldPlay ? undefined : selected.previewTurn));
  setPlaying(shouldPlay,false);
  selectAtlas();
  updateHistory();
  if(fromCycle)readHexagram(fromCycle.number-1);
  if(fromPair)readHexagram(pairTurn>=2&&pairTurn<6?41:40);
  if(mode==='push'&&(activeId()!==selected.id||params.has('reading')))history.pushState(null,'',document.documentElement.hasAttribute('data-study-pages') ? '/dao/'+encodeURIComponent(selected.id)+'/' : '#'+encodeURIComponent(selected.id));
  document.title=selected.title+' — Dao · Futuro';$('world').setAttribute('aria-label',selected.title+'. Drag to orbit. Space pauses playback.');

  for(const el of $('index').children)el.setAttribute('aria-current',String(el.dataset.id===selected.id));
  if(panel==='library')showPanel(null,true);
}
$('book-reading').onclick=$('harmony-reading').onclick=$('shell-reading').onclick=e=>{
  if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const url=new URL(e.currentTarget.href);
  if(selected?.id==='ase-qi')url.searchParams.set('turn',String(clock.sample(selected.period)));
  history.pushState(null,'',url);
  select(voicedSpheres.id,'none');
};
$('reading-angle').onclick=()=>{
  const open=!(foldTarget??(flags.camera&&selected.openingAt(stage.yaw,stage.pitch)>.5));
  stopFold();
  if(!flags.camera){stage.yaw=stage.pitch=0;flags.camera=true;layers()}
  const yaw=Math.atan2(Math.sin(stage.yaw),Math.cos(stage.yaw)),pitch=stage.pitch;
  const target=open?selected.readingPitch:0;
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1200;
  const start=performance.now();
  foldTarget=open;
  function fold(now){
    const t=duration?Math.min(1,(now-start)/duration):1;
    const s=t*t*(3-2*t);
    stage.yaw=yaw*(1-s);stage.pitch=pitch+(target-pitch)*s;
    if(t<1)foldFrame=requestAnimationFrame(fold);else stopFold();
    draw();
  }
  fold(start);
};
// Keep the live canvas when following a study link within the gallery.
$('change-reader').addEventListener('click',e=>{
  const link=e.target.closest('a[data-study]');
  if(!link || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
  e.preventDefault();select(link.dataset.study);
});
function neighbor(delta){select(order[(order.indexOf(byId.get(selected.id))+delta+order.length)%order.length].id)}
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
      const n=s.previewTurn ?? (s.id==='double-tetrahedron-whole-turn'?15:s.id==='nested-spheres-carry'?63:Math.floor((s.period-1)*.63));
      const view=intendedView(s);
      thumbnailStage.yaw=view.yaw; thumbnailStage.pitch=view.pitch;
      thumbnailStage.draw(s,new Counter(BigInt(n)),.3,{...view.flags,labels:false});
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
    if(s.standalone){
      const link=document.createElement('a');
      link.className='entry original-entry';link.href='/dao/'+s.id+'/';name(link,s.title);
      const preview=document.createElement('img');
      preview.src='/dao/ladder-family/previews/'+s.id+'.png';preview.alt='';preview.loading='lazy';
      link.append(preview);frag.append(link);
      continue;
    }
    const b=document.createElement('button');b.className='entry';b.type='button';b.dataset.id=s.id;name(b,s.title);
    b.setAttribute('aria-current',String(s.id===selected.id));const c=document.createElement('canvas');c.width=c.height=144;c.setAttribute('aria-hidden','true');b.append(c);
    b.onclick=()=>select(s.id);frag.append(b);observer.observe(b);
  }
  $('index').append(frag);
}
function layers(){
  for(const el of $('switches').children)el.setAttribute('aria-pressed',String(flags[el.dataset.flag]));
  $('bits-only').setAttribute('aria-pressed',String(!flags.geometry));

  if(selected)draw();
}
for(const [key,label] of Object.entries(controls)){
  const el=document.createElement('button');el.type='button';el.dataset.flag=key;name(el,label);el.innerHTML=icon(key);el.onclick=()=>{flags[key]=!flags[key];layers()};$('switches').append(el);
}
$('bits-only').onclick=()=>{flags.geometry=!flags.geometry;layers()};
function step(delta){
  if(delta===1&&selected.stopOnLast&&clock.sample(selected.period)===selected.period-1){
    setPlaying(false,false);clock.set(0);phase=0;transport();draw();return;
  }
  if(selected===book?.study){readPassage(Math.max(0,Math.min(selected.period-1,clock.sample(selected.period)+delta)));return}
  if(selected.narration||selected===harmonySpheres){seekVoice(Math.max(selected.firstTurn??0,Math.min(selected.period-1,Number(clock.value)+delta)));return}
  if(delta===1 && selected.animateStep && flags.geometry && flags.interpolate && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    if(stopAtTurn!==null){stopAtTurn+=1n;return}
    if(!playing)setPlaying(true,false);
    stopAtTurn=clock.value+1n;
    return;
  }
  setPlaying(false);carryVerse.forget();
  const previous=clock.value;
  if(delta>=0)clock.advance(delta);else if(previous>0n)clock.set(previous-1n);
  const arrival=clock.value;
  const reveal=isCarryStudy() && delta===1 && arrival.toString(4).length>previous.toString(4).length
    && flags.geometry && flags.camera && flags.interpolate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  phase=isCarryStudy() && !reveal ? .70 : 0;
  transport();maybeSonifyTurn();draw();
  if(reveal){
    const start=performance.now();
    function pullBack(now){
      frame=0;
      if(playing||!isCarryStudy()||clock.value!==arrival)return;
      phase=Math.min(.70,(now-start)/selected.turnMs);draw();
      if(phase<.70)frame=requestAnimationFrame(pullBack);
    }
    frame=requestAnimationFrame(pullBack);
  }
}
$('step').onclick=()=>step(1);$('previous-turn').onclick=()=>step(-1);$('next-shell').onclick=()=>step(8);
$('cycle-step').onclick=()=>step(1);
$('play').onclick=()=>setPlaying(!playing);
$('restore-view').onclick=()=>{restoreView();if(playing&&selected.narration)cueVoice()};
$('history-toggle').onclick=()=>showPanel(panel==='history'?null:'history',true);
const soundBtn=$('sound-toggle');
if(soundBtn){
  soundBtn.onclick=()=>{
    const on=daoSound.setEnabled(!daoSound.enabled);
    soundBtn.setAttribute('aria-pressed',String(on));
    soundBtn.innerHTML=icon(on?'sound':'mute');
    name(soundBtn,on?'Mute mathematical sound':'Enable mathematical sound');
  };
}
$('reset').onclick=()=>{setPlaying(false);carryVerse.forget();clock.set(selected.firstTurn??0);phase=0;transport();draw()};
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
const surface=$('world');let drag=null,downOrigin=null,movedDist=0,hoverPt=null,decayFrame=0;
function scheduleDecay(){
  if(playing||decayFrame||!selected?.activeMotion?.())return;
  decayFrame=requestAnimationFrame(function tickDecay(){
    decayFrame=0;
    if(playing||!selected)return;
    draw();
    if(selected.activeMotion?.())scheduleDecay();
  });
}
function localXY(e){
  const box=surface.getBoundingClientRect();
  return [e.clientX-box.left,e.clientY-box.top];
}
function rotate(dx,dy){if(!flags.camera)return;stopFold();stage.yaw+=dx;stage.pitch=Math.max(-1.5,Math.min(1.5,stage.pitch+dy));draw()}
surface.onpointerdown=e=>{
  if(selected?.orbitSpeed&&playing)setPlaying(false,false);
  daoSound.unlock();
  drag=[e.clientX,e.clientY];downOrigin=[e.clientX,e.clientY];movedDist=0;
  hoverPt=localXY(e);
  surface.setPointerCapture(e.pointerId);
};
surface.onpointermove=e=>{
  const [x,y]=localXY(e);
  if(drag){
    const stepDist=Math.hypot(e.clientX-drag[0],e.clientY-drag[1]);
    movedDist+=stepDist;
    if(movedDist>4||!selected?.onClick){
      rotate((drag[0]-e.clientX)*.007,(e.clientY-drag[1])*.007);
    }
    drag=[e.clientX,e.clientY];
    hoverPt=[x,y];
    return;
  }
  if(flags.geometry&&selected?.onPointerMove){
    const changed=selected.onPointerMove({
      x,y,px:hoverPt?hoverPt[0]:null,py:hoverPt?hoverPt[1]:null,dragging:false,
      turn:clock.sample(selected.period),phase,projectPoint:p=>stage.projectPoint(p),
    },daoSound);
    if(changed){draw();scheduleDecay()}
  }
  hoverPt=[x,y];
};
surface.onpointerup=e=>{
  if(drag&&downOrigin&&movedDist<6&&flags.geometry&&selected?.onClick){
    const [x,y]=localXY(e);
    const changed=selected.onClick({
      x,y,turn:clock.sample(selected.period),phase,projectPoint:p=>stage.projectPoint(p),
    },daoSound);
    if(changed){draw();scheduleDecay()}
  }
  drag=null;downOrigin=null;
};
surface.onpointercancel=surface.onlostpointercapture=()=>{drag=null;downOrigin=null};
surface.onpointerleave=()=>{hoverPt=null};
surface.onkeydown=e=>{const key=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(key)){e.preventDefault();if(key===' ')setPlaying(!playing);else rotate(key==='ArrowLeft'?-.12:key==='ArrowRight'?.12:0,key==='ArrowUp'?-.12:key==='ArrowDown'?.12:0)}};
new ResizeObserver(()=>{stage.resize();if(selected)draw()}).observe(surface);
stage.resize();select(activeId(),'none');

if(selected&&new URLSearchParams(location.search).get('index')==='1')showPanel('library');
