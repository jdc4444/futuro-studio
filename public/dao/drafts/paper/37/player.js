'use strict'
;(()=>{
const $=s=>document.querySelector(s),V=SevenView,G=Seven,world=$('#world')
const {sin,cos,hypot,PI,max,min,floor,abs}=Math
const titles=['Seven bodies','One pair','One curve','Flower','Clock','Nudge','Force law']
const questions=['One turn outside, five inside','What joins two bodies?','Where does the line end?','Why twelve petals?','Who gains?','Will they still return?','Same clock, same radii?']
const sentences=[
 'Gravity pulls every pair. The graph magnifies the change in the ratio of the two radii.',
 'Follow the line from outer to inner. One curve moves its start to zero.',
 'One pair draws four petals. Choose Flower to see all nine pairs.',
 'Three pairs share each curve. Four tips on each of the three curves make twelve.',
 'The outer three gain angular momentum above the line and give it back below.',
 'One outer body starts 0.0001 farther out. Pink magnifies the difference 55 times.',
 'Radius ratios at two force powers. The graph magnifies their differences from gravity.'
]
const params=new URLSearchParams(location.search),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const clamp=(v,a,b)=>max(a,min(b,v))
const put=(s,value)=>{const el=$(s);if(el.textContent!==String(value))el.textContent=value}
const pressed=(id,b)=>$(id).setAttribute('aria-pressed',String(b))
const faces=['Place','Axis','Plane','Strings','Motion','Pearls','Sound','All']
let mode=clamp(floor(+params.get('view')||3),0,6),t=clamp(+params.get('t')||0,0,24)
if(params.get('view')==='0')mode=0
let camera=PearlCamera.create(),pair=0,playing=false,dir=1,last=0,queued=false,seek=null,split=false,inverse=false,auto=false,side=0
let layer=7,drag=null,tour=0,box,phase=0
let goal={...V.style(mode),strings:1,pearls:1,level:5,perspective:1},display={...goal}
const panelOpen=sel=>$(sel).classList.contains('open')
function place(){
 const w=innerWidth,h=innerHeight,land=h<=600&&w>h,mobile=w<=930&&!land
 const top=land?63:mobile?104:94,bottom=land?h-126:mobile?$('#inspector').getBoundingClientRect().top-40:h-241
 const r=max(30,min((bottom-top)/2,w*(land?.19:mobile?.414:.217)))
 box={x:w/2,y:(bottom+top)/2,r,w,h,mobile,land}
}
function labels(){
 const s=$('#stage-labels').children
 const pad=box.land?16:box.mobile?18:24
 const tick=floor(t),P=V.base.sample(t),torque=G.torque(P)
 const at=(j,x,y,c)=>{s[j].style.left=x+'px';s[j].style.top=y+'px';s[j].textContent=c}
 at(0,box.x,box.y-box.r-pad,mode===6?'Inverse square · reference':mode===3?'12 tips':mode===5?'Displacement × 55':mode===4?(abs(torque)<1e-8?'Torque changes sign':torque>0?'Outer three gain':'Inner three gain'):mode===2?'Four tips':mode===1?'One separation':'Six satellites')
 at(1,box.x,box.y+box.r+pad,mode===6?'Ratio '+(hypot(...P[4])/hypot(...P[1])).toFixed(9):mode===3?'9 pairs · 3 curves':mode===4?'24 moments · 72 alignments':mode===0?'One central mass':mode===2?'Relative position':mode===1?'Outer to inner':'One turn')
 if(display.level<4){s[0].textContent=faces[min(6,layer)];s[1].textContent=''}
 const e=G.event(tick,pair%3)
 const value=G.vector(P,pair%3,floor(pair/3))
 const distance=hypot(...value)
 const rows=[
  [['Period', (t/24).toFixed(3)],['Radius ratio',(hypot(...P[4])/hypot(...P[1])).toFixed(6)]],
  [['Outer',1+pair%3],['Inner',1+floor(pair/3)]],
  [['Pair length',distance.toFixed(5)],['Curve',1+(e.a+floor(pair/3))%3]],
  [['Pair length',distance.toFixed(5)],['Inner laps gained',floor(t/6)]],
  [['Word',e.word.join(' ')],['At '+tick,e.pass?'Opposite':'Together']],
  [['Shift at start','0.0001'],['Largest gap',V.dist(t).toPrecision(4)]],
  V.ratios(t).map((v,i)=>[i?'2.0001':'1.9999',v.toFixed(9)])
 ][mode]
 rows.forEach(([k,v],i)=>{put('#tag'+i,k);put('#val'+i,v)})
 put('#tick','Step '+tick);put('#event','of 24')
 $('#time').value=t
 for(const el of $('#steps').children)el.setAttribute('aria-pressed',String(abs(t-Number(el.textContent))<.00001))
 put('#caption',mode===4&&tick===24?'Step 24 is step zero again. Each pair has made four close and four far passages.':sentences[mode])
}
function paint(){
 V.render(world,box,{...display,camera,t,pair,mode})
 V.plot($('#plot'),t,mode,pair)
 labels()
}
function request(){if(!queued){queued=true;requestAnimationFrame(frame)}}
function update(){
 put('#auto',auto?'Stop':'Auto')
 put('#nudge',mode===5?'Undo':'Nudge')
 put('#layer',layer===7?'All':'L'+layer+' · '+faces[layer])
 put('#dim',goal.perspective?'3D':'2D')
 put('#pair',mode===6?'First tick':mode===4?'Outer '+(pair%3+1):'Pair '+(pair+1))
 put('#other',mode===6?'Next tick':mode===4?'Other pass':mode===5?'End':'Next alignment')
 put('#question',questions[mode])
 for(const [key,flag] of Object.entries({inverse,strings:goal.strings,pearls:goal.pearls,nudge:mode===5,divide:split,auto}))pressed('#'+key,!!flag)
 $('#study').value=mode
 $('#screen').style.transform='translateX('+(split&&inverse?50:0)+'%) scaleX('+(split?.5:inverse?1:0)+')'
 $('#play').setAttribute('aria-label',playing?'Pause':'Play')
 $('#i-play path').setAttribute('d',playing?'M5 3h2v12H5zM11 3h2v12h-2z':'M5 3 L14 9 5 15Z')
 ;[...$('#names').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(mode===i)))
 place();request()
}
function choose(j,automatic=false){
 if(!automatic){if(auto)playing=false;auto=false}
 mode=G.mod(j,7)
 Object.assign(goal,V.style(mode));update()
}
function play(on){playing=on;auto=false;seek=null;if(t>=24)dir=-1;if(t<=0)dir=1;update()}
function go(time,duration=.48){
 play(false)
 const to=clamp(time,0,24)
 if(reduce||to===t)t=to
 else seek={from:t,to,elapsed:0,duration}
 request()
}
function start(){
 if(auto){play(false);return}
 tour=0;auto=true;dir=1;seek=null;layer=7;pair=0;playing=true
 goal.strings=goal.pearls=1;goal.level=5
 camFront();choose(0,true);phase=t
}
function frame(now){
 queued=false
 const dt=last?min(.08,(now-last)/1000):.016;last=now
 let moving=camera.advance(reduce?3:dt)
 if(auto){
   tour+=dt
   const j=tour<4?0:tour<8?1:tour<14?2:tour<23?3:4
   if(mode!==j)choose(j,true)
   t=tour<1?phase*(.5+.5*cos(tour*PI)):min(24,(tour-1)*.8)
   if(tour>=31){t=24;play(false)}
 }else if(playing){
   t=clamp(t+dt*dir*1.32,0,24)
   if(t===24||t===0)play(false)
 }
 if(seek){
   seek.elapsed+=dt
   const u=min(1,seek.elapsed/seek.duration)
   t=seek.from+(seek.to-seek.from)*(.5-.5*cos(u*PI))
   if(u===1){t=seek.to;seek=null}
 }
 for(const key of Object.keys(goal)){
   const diff=goal[key]-display[key]
   if(reduce||abs(diff)<.00002)display[key]=goal[key]
   else {display[key]+=diff*(1-Math.exp(-dt*(key==='shift'?4.2:7)));moving=true}
 }
 paint()
 if(playing||moving||seek)request();else last=0
}
function step(q){const x=seek?seek.to:t;go(q>0?floor(x)+1:Math.ceil(x)-1,.35)}
function panel(sel,on){
 const p=$(sel);if(on)play(false)
 p.classList.toggle('open',on);p.inert=!on
}
function shelf(on){
 panel('#library',on)
 if(!on){$('#dao-search').value='';$('#dao-search').blur();return}
 const term=$('#dao-search').value.toLowerCase()
 let label=''
 ;[...$('.grid').children].forEach((el,i)=>{
   el.hidden=!(titles[i]+' '+questions[i]+' '+sentences[i]).toLowerCase().includes(term)
   if(el.hidden)return
   const canvas=el.firstChild,x=canvas.clientWidth/2,y=canvas.clientHeight/2
   V.render(canvas,{x,y,r:min(x,y)*.84},{...V.style(i),mode:i,level:5,pearls:1,strings:1,t:2.4,pair:0,perspective:0,camera:PearlCamera.create()},true)
   if(!label)label=titles[i]+' · '+questions[i]
 })
 put('#library-readout',label||'No matching study')
}
function reset(){
 play(false);camFront();go(0);pair=0;layer=7;split=inverse=false
 goal.level=5;goal.pearls=goal.strings=goal.perspective=1;choose(3)
}
function camFront(){side=0;camera.face(0);request()}
for(const [i,name] of titles.entries()){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);b.dataset.id=i
 $('#names').append(b);$('#study').append(new Option(name,i))
 const entry=document.createElement('button');entry.className='entry';entry.setAttribute('aria-label',name)
 entry.append(document.createElement('canvas'));entry.onclick=()=>{shelf(false);choose(i)}
 entry.onmouseenter=entry.onfocus=()=>put('#library-readout',name+' · '+questions[i]);$('.grid').append(entry)
}
$('#numbers').innerHTML=[0,1].map(i=>'<span><label id="tag'+i+'"></label><strong id="val'+i+'"></strong></span>').join('')
for(const n of [0,6,12,18,24]){
 const b=document.createElement('button');b.textContent=n;b.onclick=()=>go(n);$('#steps').append(b)
}
$('#time').oninput=e=>go(+e.target.value,.1)
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);$('#play').onclick=()=>play(!playing)
$('#auto').onclick=start
$('#inverse').onclick=()=>{inverse=!inverse;update()}
$('#divide').onclick=()=>{split=!split;update()}
$('#side').onclick=()=>{side=(side+1)%4;camera.face(side);request()}
$('#flip').onclick=()=>{camera.flip();request()}
$('#dim').onclick=()=>{goal.perspective=1-goal.perspective;update()}
$('#layer').onclick=()=>{layer=(layer+1)%8;goal.level=min(layer,5);update()}
for(const key of ['pearls','strings'])$('#'+key).onclick=()=>{goal[key]=1-goal[key];update()}
$('#nudge').onclick=()=>{play(false);choose(mode===5?0:5);if(t===0&&mode===5&&!reduce)play(true)}
$('#pair').onclick=()=>{if(mode===6){go(1);return}pair=(pair+1)%(mode===4?3:9);if(mode===0||mode===5)choose(1);update()}
$('#other').onclick=()=>{
 const k=floor(t)%24
 if(mode===6)go(k+1)
 else if(mode===5)go(24)
 else if(mode===4){const e=G.event(k,pair%3);go(G.decode(e.word,1-e.pass).k)}
 else {
   const a=pair%3,b=floor(pair/3)
   let n=floor(t)+1
   while(G.event(n,a).b!==b)n++
   go(n>24?n-24:n)
 }
}
$('#earlier').onclick=()=>choose(mode-1);$('#later').onclick=()=>choose(mode+1)
$('#study').onchange=e=>choose(+e.target.value)
$('#shelf').onclick=()=>shelf(true)
$('#search').onclick=()=>panelOpen('#library')?shelf(false):$('#dao-search').focus()
$('#dao-search').onfocus=$('#dao-search').oninput=()=>shelf(true)
$('#guide-open').onclick=()=>{shelf(false);panel('#study-sheet',true);$('#close').focus()}
$('#close').onclick=()=>{panel('#study-sheet',false);$('#guide-open').focus()}
$('#prior').onclick=()=>{
 shelf(false);play(false)
 const frame=$('#studio iframe')
 if(frame.dataset.loaded){panel('#studio',true);return}
 frame.onload=()=>{frame.dataset.loaded='1';panel('#studio',true);$('#back').focus()}
 frame.src='../36/index.html'
}
$('#back').onclick=()=>{panel('#studio',false);$('#prior').focus()}
function tone(){
 const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=256
 g.gain.setValueAtTime(.025,c.currentTime);g.gain.exponentialRampToValueAtTime(.00001,c.currentTime+.5)
 o.connect(g);g.connect(c.destination);o.onended=()=>c.close();o.start();o.stop(c.currentTime+.6)
}
world.onpointerdown=e=>{
 if(layer===6&&hypot(e.clientX-box.x,e.clientY-box.y)<25)tone()
 drag=[e.clientX,e.clientY];world.setPointerCapture(e.pointerId)
}
world.onpointermove=e=>{
 if(!drag)return
 camera.rotate(.009*(e.clientX-drag[0]),.009*(e.clientY-drag[1]))
 drag=[e.clientX,e.clientY];request()
}
world.onpointerup=world.onpointercancel=world.onlostpointercapture=()=>drag=null
world.ondblclick=camFront
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   if(panelOpen('#studio'))$('#back').click()
   else if(panelOpen('#study-sheet'))$('#close').click()
   else shelf(false)
   return
 }
 if(e.target.matches('select,input')||['#library','#studio','#study-sheet'].some(panelOpen)||e.key===' '&&e.target.matches('button'))return
 const action={ArrowRight:()=>step(1),ArrowLeft:()=>step(-1),ArrowUp:()=>choose(mode-1),ArrowDown:()=>choose(mode+1),' ':()=>play(!playing),a:start,f:()=>$('#flip').click(),d:()=>$('#dim').click(),l:()=>$('#layer').click(),n:()=>$('#nudge').click(),r:reset,i:()=>$('#inverse').click()}[e.key.length===1?e.key.toLowerCase():e.key]
 if(action&&!e.metaKey&&!e.ctrlKey){e.preventDefault();action()}
})
window.addEventListener('resize',()=>{place();request();if(panelOpen('#library'))shelf(true)})
choose(mode);if(params.has('auto'))start()
document.fonts.ready.then(()=>{place();request()})
})()
