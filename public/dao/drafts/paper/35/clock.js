'use strict'
;(()=>{
const $=s=>document.querySelector(s), C=OneClock, {sin,cos,PI,hypot,abs,min,max}=Math,TAU=2*PI
const studies=[
 ['Wolfram','wolfram','Which rule moved the pearl?', 'Two sets of spring strengths draw the same undisturbed flower. Here we already nudged gold label 174. Its displacement from three mass centres is 0.02 cos(kθ), with k equal to 2 or 3. The blue curve follows elapsed ticks. Gold asks what we would predict by replaying just the address. The original finite experiment lets you identify 36 switches.'],
 ['Weinstein','weinstein','Does the ruler see a reversal?', 'Place the signed reading along the vertical direction of a local plane. Its length is |z|√(1 + 3s). Turning the basis changes coordinates and the metric together. Stretching the ruler changes the length, yet opposite displacements still have equal length. This illustrates one choice of spatial metric.'],
 ['Levin','levin','Can the clock remember a push?', 'A second response corrects toward a target in the moving frame. Its deviation decays by exp(−3) per full turn. Blue is the actual correction and gold restarts that calculation from the address. The target is a choice, and this added feedback always uses the original two-cycle driver. Its biological motivation is discussed in the individual study.'],
 ['Tegmark','tegmark','Did the event come back?', 'The vertices are sampled instants in the original 72-tick turn. Renaming all the vertices changes no connection. Exchanging the successors of 35 and 71 changes one loop into two. The gold mark indicates the address reached from zero. The blue mark keeps the original phase.'],
 ['Minkowski','minkowski','Can two observers reverse the order?', 'Construct two comparison events with T = ticks ÷ 36 and X = 1 − z ÷ 0.02, measured from the origin in units with light speed one. These are chosen coordinates, never a claim that the pearl travels between these events. At tick 36 with three cycles, increase β past 0.5. Time order flips, while T² − X² stays −3. This comparison needs elapsed time.'],
 ['Page & Wootters','page-wootters','What does the clock tell the qubit?', 'Start from 72 equally weighted clock labels. We extend the original single-cycle example to k cycles. Conditional plus probability is (1 + cos(kθ))/2. Ignoring the clock gives ½. Try the shorter loop with three cycles. The original history then fails the joint shift test. Its probabilities can still be compared, but the split history is no longer stationary.']
]
const q=new URLSearchParams(location.search)
const clamp=(v,a,b)=>min(b,max(a,v)), number=(s,d)=>q.has(s)&&Number.isFinite(+q.get(s))?+q.get(s):d
let n=clamp(number('tick',36),0,72), mode=max(0,studies.findIndex(x=>x[1]===q.get('study'))),o={...C.defaults,split:q.get('loop')!=='72',k:number('k',3)===2?2:3}
let layer=7,lev=5,dim=1,d=1,light=false,playing=false,last=0,queued=false,cam=[-.42,.41],dest=cam.slice(),drag=null,seek=null,fold=+o.split
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const faces=['Origin','Axes','Plane','Paths','Motion','Bodies','Sound','All']
let A,B,fg,bg,faint,grey,mid,tip,box,valid
const colors=()=>{
  const css=getComputedStyle(document.documentElement),color=k=>css.getPropertyValue('--'+k).trim()
  A=color('a');B=color('b');fg=color('ink');bg=color('bg');grey=color('mute');faint=color('line');mid=light?'#909994':'#5e676c'
}
const fixed=(v,i=3)=>(abs(v)<.5*10**-i?0:v).toFixed(i)
function put(id,txt){const el=$(id);if(el.textContent!==txt)el.textContent=txt}
function pressed(id,on){$(id).setAttribute('aria-pressed',String(on))}
function setup(canvas){
  const r=canvas.getBoundingClientRect(),ratio=min(2,devicePixelRatio||1)
  const w=Math.round(r.width*ratio),h=Math.round(r.height*ratio)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const ctx=canvas.getContext('2d')
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,r.width,r.height)
  return {ctx,w:r.width,h:r.height}
}
function pen(ctx){
  const line=(pts,c=grey,w=.8)=>{
    ctx.beginPath();for(let i=0;i<pts.length;i++)ctx[i?'lineTo':'moveTo'](...pts[i])
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
  }
  const dot=([x,y],r,c=fg,ink=bg,w=1)=>{
    if(r<=0)return
    ctx.beginPath();ctx.arc(x,y,r,0,TAU)
    if(ink){ctx.fillStyle=ink;ctx.fill()}
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
  }
  const curve=(fn,color,width,N=144)=>line(Array.from({length:N+1},(_,i)=>fn(i/N)),color,width)
  return {line,dot,curve}
}
function layout(){
 const w=innerWidth,h=innerHeight,land=h<=600&&w>h,mobile=w<=930&&!land
 const top=land?51:mobile?106:74
 const bottom=land?h-95:mobile?$('#inspector').getBoundingClientRect().top-32:h-226
 const r=max(35,min((bottom-top)/2,w*(mobile?.411:land?.212:.231)))
 box={w,h,r,x:w/2,y:(top+bottom)/2,mobile,land}
 const pt=(a,l)=>[w/2+sin(a)*l,box.y-cos(a)*l]
 ;[...$('#stage-labels').children].forEach((s,i)=>{
   const [x,y]=pt(i*PI/2,r+(land?12:17));s.style.left=x+'px';s.style.top=y+'px'
 })
}
const goldIds=new Set(Array.from({length:36},(_,j)=>C.W.gold(j)))
const orbits=Array.from({length:12},(_,j)=>{
 const {A:u,B:v}=C.W.group(j)
 return Array.from({length:193},(_,i)=>u.map((x,k)=>x*sin(TAU*i/192)+v[k]*.39*sin(2*TAU*i/192)))
})
function renderWorld(s){
 const {ctx}=setup($('#world')),{line,curve,dot}=pen(ctx),{x,y,r}=box
 const polar=(q,l=1)=>[x+sin(q*C.omega)*r*l,y-cos(q*C.omega)*r*l]
 const [h,v]=cam, ch=cos(h),sh=sin(h),cv=cos(v),sv=sin(v)
 function project([a,b,c]){
   const u=a*ch+c*sh,w=c*ch-a*sh,yy=b*cv-w*sv,z=w*cv+b*sv
   const [X,Y]=projectHomotopy(u,yy,z,d)
   return [x+X*r*.747,y-Y*r*.747,z]
 }
 const xy=p=>project(p).slice(0,2)
 const base=clamp(lev,0,1),flat=clamp(lev-1,0,1),paths=clamp(lev-2,0,1)
 if(base){
   for(const p of [[1,0,0],[0,1,0],[0,0,1]]){
     line([xy(p.map(u=>-u*base)),xy(p.map(u=>u*base))],faint,.65)
   }
 }
 if(flat){
   const knots=[0,4,8].map(j=>xy(C.W.group(j).A.map(u=>u*flat*(1-paths))))
   if(paths<1)line([...knots,knots[0]],mid,.8)
 }
 if(paths){
   for(let j=11;j>=0;j--){
     const p=orbits[j].map(p=>xy(p.map(a=>a*paths)))
     line(p,j===0?grey:mid,j===0?1:.68)
   }
 }
 if(lev>3){
   const pts=C.W.positions(0,s.n,0,o.k-2),growth=clamp(lev-3,0,1),detail=clamp(lev-4,0,1)
   if(detail)for(let i=0;i<pts.length;i++)if(!goldIds.has(i)){
     const [a,b,z]=project(pts[i]),rr=(i<43?1.3:.69)*detail
     dot([a,b],rr,z<0?grey:mid,i<43?bg:mid,.5)
   }
   for(let j=35;j>=0;j--){
     const p=xy(pts[C.W.gold(j)])
     dot(p,clamp(r/125,1.7,2.7)*growth,fg,bg,.95)
   }
   const tail=Array.from({length:37},(_,i)=>{
     const t=s.n-5+i*5/36,p=C.W.family(0,t/72).centre,a=C.omega*t
     const adjust=.02*((1/117-1/5031)*cos(a)+(1-1/117)*cos(2*a)+
       (o.k===3?(cos(3*a)-cos(2*a))/C.W.ETA:0))
     return xy([p[0]+adjust,p[1],p[2]])
   })
   line(tail,A,1.65)
   tip=xy(pts[174]);dot(tip,5,A,bg,1.35);dot(tip,1.8,A,A)
 }
 dot([x,y],4.2,fg,fg)
 // Dial teeth are clock events. The two gold arcs show the two successor cycles.
 const ring=(t,half)=>polar(t*(1+fold)+half*36*(1-fold),.94-fold*half*.072)
 for(let half=0;half<2;half++){
   curve(u=>ring(u*36,half),half?faint:mid,.78,144)
   for(let i=0;i<36;i+=3)dot(ring(i,half),1.44,half?grey:B,bg,.78)
 }
 for(let j=0;j<72;j++)line([polar(j,j%18===0?.96:j%6===0?.974:.987),polar(j)],j%6===0?fg:mid,j%6===0?1.05:.75)
 curve(t=>polar(t*s.n),A,1.25,200)
 const eventPt=ring(s.n%36,s.n%72>=36&&!o.split?1:0)
 dot(eventPt,4,B,bg,1.55);dot(polar(s.n),4.4,A,A)
}
function drawing(canvas,s,which){
 const {ctx,w,h}=setup(canvas),{line,dot,curve}=pen(ctx)
 const x=w/2,y=h/2,r=min(w,h)*.417
 const at=(a,l=1)=>[x+r*l*sin(a),y-r*l*cos(a)]
 if(which===1){
    const f=s.r.length
    line([[x-r*1.1,y],[x+r*1.1,y]],mid);line([[x,y-r*1.1],[x,y+r*1.1]],mid)
    curve(u=>at(u*TAU),faint)
    curve(u=>[x+r*cos(TAU*u),y-r*sin(TAU*u)/f],fg,1.12)
    const a=[x,y-r*s.z/.02],b=[x,y-r*s.z0/.02]
    line([[x,y],a],A,1.65);dot(a,3,A,A);dot(b,5,B,null,1.25)
 }else if(which===3){
    const rr=min(w*.208,h*.39)
    for(let part=0;part<2;part++){
      const point=u=>[x+(part?1:-1)*rr*1.23*fold+rr*sin(TAU*(u*(1+fold)/72+part*(1-fold)/2)),y-rr*cos(TAU*(u*(1+fold)/72+part*(1-fold)/2))]
      curve(t=>point(36*t),part?grey:fg,1)
      for(let i=0;i<36;i+=2)dot(point(i),1.2,part?grey:fg,bg,.6)
      if((s.n%72>=36?1:0)===part)dot(point(s.n%36),3.5,A,A)
      if((s.address>=36?1:0)===part)dot(point(s.e%36),5,B,null,1.2)
    }
 }else if(which===4){
    const pt=(t,b)=>[x+b*r/2.25,y-t*r/2.25]
    for(const i of [-1,1])line([pt(-2.25,-i*2.25),pt(2.25,i*2.25)],mid)
    line([pt(0,-2.25),pt(0,2.25)],faint);line([pt(-2.25,0),pt(2.25,0)],faint)
    line([pt(-2.25*o.beta,-2.25),pt(2.25*o.beta,2.25)],B)
    line([pt(-2.25,-2.25*o.beta),pt(2.25,2.25*o.beta)],B)
    line([[x,y],pt(s.T,s.X)],A,1.15);dot(pt(s.T,s.X),3.4,A,A)
 }else{
   const xs=t=>8+(w-16)*t/72,ys=z=>y-r*z
   const value=t=>which===0?C.W.predict(t,o.k-2)/.02:which===2?C.L.sample(t,o.target).correct/.035:2*C.Q.probabilities(t*o.k,o.condition)[0]-1
   line([[xs(0),y],[xs(72),y]],faint)
   for(let t=0;t<=72;t+=18)line([[xs(t),4],[xs(t),h-4]],faint,.68)
   if(which===2)line([[xs(0),ys(o.target/.035)],[xs(72),ys(o.target/.035)]],grey)
   curve(u=>[xs(72*u),ys(value(u*72))],A,1.12)
   const a=[xs(s.n),ys(value(s.n))],b=[xs(s.e),ys(value(s.e))]
   line([[a[0],y],a],A);line([[b[0],y],b],B);dot(a,3.1,A,A);dot(b,4.5,B,null,1.3)
 }
}
function describe(s){
 const num=(x,i=3)=>fixed(x,i).replace('-','−')
 const pct=x=>fixed(x*100,1)+'%'
 const rows=[
  [['Offset now',num(s.z)],['At address',num(s.z0)]],
  [['Length now',num(s.distance,4)],['At address',num(s.replayDistance,4)]],
  [['Offset now',num(s.l.correct,4)],['At address',num(s.l0.correct,4)]],
  [['Original phase',s.step%72],['Vertex name',s.label]],
  [['Frame time',num(s.boost.t,2)],['Interval',num(s.s2,2)]],
  [['Plus now',pct(s.p)],['At address',pct(s.p0)]]
 ][mode]
 rows.forEach(([k,v],i)=>{put('#tag'+i,k);put('#val'+i,String(v))})
 put('#tick','Tick '+s.step);put('#event','Site '+s.address)
 $('#time').value=s.step
 for(const el of $('#steps').children)el.setAttribute('aria-pressed',s.step===Number(el.textContent))
 let caption=[
   valid?'Every visit agrees. Try three cycles on the shorter loop.':'The clock loses the sign. Compare ticks 0 and 36, then try two cycles.',
   'Opposite displacements have equal length, even when the ruler stretches.',
   valid?'The target matches the starting displacement. Choose another target.':'The address returns before the error is gone. Compare 0 with 72.',
   o.split?'Swapping two links leaves only 36 events reachable from zero.':'All 72 events are reachable. Renaming them preserves the route.',
   abs(s.s2)<1e-9?(s.T<1e-9?'Choose tick 36 and three cycles. Move the frame past 0.50.':'Lightlike. The light ray stays on the cone.'):
    s.s2>0?'Timelike. Both frames agree on the order.':abs(s.boost.t)<1e-8?'Spacelike. Both events are simultaneous in this frame.':s.boost.t<0?'Spacelike. The moving frame reverses the order.':'Spacelike. At tick 36 with three cycles, move the frame past 0.50.',
   !o.condition?'Without the clock, either outcome has probability one half.':valid?'The joint shift preserves this history.':'The shortened clock breaks the joint shift at two connections.'
 ][mode]
 put('#caption',caption)
}
function update(){
 valid=C.test(o,mode).ok
 for(const [id,flag] of [['#whole',!o.split],['#split',o.split],['#two',o.k===2],['#three',o.k===3]])pressed(id,flag)
 $('#layer').textContent=layer===7?'All':'L'+layer+' · '+faces[layer]
 $('#dim').textContent=dim?'3D':'2D'
 pressed('#inverse',light)
 request()
}
function controls(){
 const pick=$('#adjust')
 pick.replaceChildren()
 function slider(title,key,lo,hi,step,digits){
   const label=document.createElement('label'),output=document.createElement('span'),input=document.createElement('input')
   input.type='range';input.min=lo;input.max=hi;input.step=step;input.value=o[key];input.id=key;input.setAttribute('aria-label',title)
   const show=()=>output.textContent=title+' '+fixed(o[key],digits)
   input.oninput=()=>{o[key]=+input.value;show();update()}
   label.append(output,input);pick.append(label);show()
 }
 function toggle(txt,fn,id){const b=document.createElement('button');b.textContent=txt;b.id=id;b.onclick=()=>{fn();update()};pick.append(b);return b}
 if(mode===0)toggle('Move half a turn',()=>go(n>=36?n-36:n+36),'half')
 if(mode===1)slider('Stretch','scale',0,1,.01,2)
 if(mode===2)slider('Target','target',-.02,.02,.005,3)
 if(mode===3){const b=toggle(o.rename?'Restore names':'Rename events',()=>{o.rename=!o.rename;b.textContent=o.rename?'Restore names':'Rename events'},'rename')}
 if(mode===4)slider('Speed β','beta',-.9,.9,.01,2)
 if(mode===5){const b=toggle(o.condition?'Ignore the clock':'Read the clock',()=>{o.condition=!o.condition;b.textContent=o.condition?'Ignore the clock':'Read the clock'},'ignore')}
}
function choose(j){
 mode=(j+6)%6
 const [,slug,title]=studies[mode]
 $('#study').value=mode;put('#question',title)
 $('#sourceLink').href=slug+'/index.html?pause&tick='+Math.floor(n)
 for(const [i,b] of [...$('#names').children].entries())b.setAttribute('aria-pressed',i===mode)
 controls();update();layout()
}
function paint(){
 const s=C.at(n,o)
 renderWorld(s);describe(s);drawing($('#plot'),s,mode)
}
function request(){
 if(!queued){queued=true;requestAnimationFrame(frame)}
}
function frame(now){
 queued=false
 const dt=last?min(.08,(now-last)/1000):0
 last=now
 if(playing){
    n=min(72,n+dt*4)
    if(n>=72)play(false)
 }
 if(seek){
   const p=clamp((now-seek.start)/seek.duration,0,1)
   n=seek.from+(seek.to-seek.from)*(.5-.5*cos(PI*p))
   if(p>=1){n=seek.to;seek=null}
 }
 let moving=false
 const glide=(x,to)=>{if(reduce||abs(x-to)<.0002)return to;moving=true;return x+(to-x)*(1-Math.exp(-max(.01,dt)*17))}
 fold=glide(fold,+o.split);d=glide(d,dim);lev=glide(lev,min(layer,5));cam=cam.map((v,j)=>glide(v,dest[j]))
 paint()
 if(moving||seek||playing)request()
 else last=0
}
function play(on){
  if(on&&n>=72)n=0
  playing=on;seek=null
  $('#play').setAttribute('aria-label',on?'Pause':'Play')
  $('#i-play path').setAttribute('d',on?'M5 3h2v12H5zM11 3h2v12h-2z':'M5 3 L14 9 5 15Z')
  request()
}
function go(t,fast=false){
 play(false);t=clamp(t,0,72)
 if(fast||reduce||abs(t-n)<.01)n=t
 else seek={from:n,to:t,start:performance.now(),duration:min(740,100+abs(t-n)*13)}
 request()
}
function step(by){
 const x=seek?seek.to:n
 go(by>0?Math.floor(x)+1:Math.ceil(x)-1)
}
function invert(){light=!light;document.documentElement.classList.toggle('light',light);colors();update();if(!$('#library').hidden)shelf(true)}
function compare(){
 const s=C.at(n,o),other=C.at(s.e,o)
 const cols=['Signed offset','Length','Corrected offset','Original phase','Interval','Plus probability']
 put('#compare-intro','After '+s.step+' ticks the clock shows site '+s.address+'. Compare the elapsed reading with the first visit to that site.')
 put('#loops',o.split?'2 × 36 ⇄':'1 × 72 ⇄');put('#cycles',o.k+' cycles ⇄')
 $('#compare-time').value=s.step
 const rows=$('#comparisons')
 rows.innerHTML='<div class="colhead"><span>Measurement</span><span class="ice">Tick '+s.step+'</span><span class="gold">Site '+s.address+'</span><span>Always?</span></div>'
 for(let j=0;j<6;j++){
  const b=document.createElement('button'),v=t=>j===5?fixed(t.p*100,1)+'%':j===3?String(t.step%72):fixed(C.read(t,j),j===4?2:4).replace('-','−')
  b.innerHTML='<span>'+studies[j][0]+'<small>'+cols[j]+'</small></span><b class="ice">'+v(s)+'</b><b class="gold">'+v(other)+'</b><em>'+(C.test(o,j).ok?'Yes':'No')+'</em>'
  b.onclick=()=>{closeSummary();choose(j)}
  rows.append(b)
 }
 const err=C.defect(o.k,o)
 put('#stationarity',err<1e-10?'The clock and qubit can step together and leave the joint state unchanged.':'Two links fail the joint shift. The change in the state has norm '+fixed(err,5)+'. Ignoring the clock can hide this failure.')
}
function closeSummary(){$('#summary').hidden=true;$('#all-six').focus()}
$('#all-six').onclick=()=>{
 shelf(false);go(Math.round(n),true);$('#summary').hidden=false;compare();$('#summary-close').focus()
}
$('#summary-close').onclick=closeSummary
$('#loops').onclick=()=>{o.split=!o.split;update();compare()}
$('#cycles').onclick=()=>{o.k=5-o.k;update();compare()}
$('#compare-time').oninput=e=>{go(+e.target.value,true);compare()}
function reset(){
 n=36;o={...C.defaults};layer=7;dim=1;dest=[-.42,.41];play(false);choose(0)
}
function shelf(open){
 play(false);$('#library').hidden=!open
 if(!open){$('#dao-search').value='';$('#dao-search').blur();request();return}
 const match=$('#dao-search').value.toLowerCase()
 let found=''
 ;[...$('.grid').children].forEach((b,i)=>{
   b.hidden=!studies[i].slice(0,3).join(' ').toLowerCase().includes(match)
   if(b.hidden)return
   if(!found)found=studies[i][0]+' · '+studies[i][2]
   drawing(b.firstChild,C.at(36,o),i)
 })
 put('#library-readout',found||'No matching study')
}
function paper(open){
 play(false);$('#study-sheet').hidden=!open
 if(open){shelf(false);$('#study-sheet').scrollTop=0;$('#close').focus()}
 else $('#guide-open').focus()
}
function sound(){
 const ac=new AudioContext(),osc=ac.createOscillator(),g=ac.createGain()
 osc.frequency.value=256;g.gain.setValueAtTime(.03,ac.currentTime);g.gain.exponentialRampToValueAtTime(.00001,ac.currentTime+.6)
 osc.connect(g);g.connect(ac.destination);osc.onended=()=>ac.close();osc.start();osc.stop(ac.currentTime+.65)
}
for(const [i,[name,slug,title,body]] of studies.entries()){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);$('#names').append(b)
 $('#study').append(new Option(name,i))
 const entry=document.createElement('button');entry.className='entry';entry.setAttribute('aria-label',name)
 entry.append(document.createElement('canvas'));entry.onfocus=entry.onmouseenter=()=>put('#library-readout',name+' · '+title)
 entry.onclick=()=>{shelf(false);choose(i)};$('.grid').append(entry)
 const h=document.createElement('h2'),p=document.createElement('p'),a=document.createElement('a')
 h.textContent=name+' · '+title;p.textContent=body+' ';a.textContent='Open the individual study ↗';a.href=slug+'/index.html';p.append(a)
 $('#chapters').append(h,p)
}
$('#numbers').innerHTML=[0,1].map(i=>'<span><label id="tag'+i+'"></label><strong id="val'+i+'"></strong></span>').join('')
for(const t of [0,18,36,54,72]){
 const b=document.createElement('button');b.textContent=t;b.onclick=()=>go(t);$('#steps').append(b)
}
$('#study').onchange=e=>choose(+e.target.value)
$('#earlier').onclick=()=>choose(mode-1);$('#later').onclick=()=>choose(mode+1)
$('#whole').onclick=()=>{o.split=false;update()};$('#split').onclick=()=>{o.split=true;update()}
$('#two').onclick=()=>{o.k=2;update()};$('#three').onclick=()=>{o.k=3;update()}
$('#time').oninput=e=>go(+e.target.value,true)
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);$('#play').onclick=()=>play(!playing)
$('#inverse').onclick=invert;$('#layer').onclick=()=>{layer=(layer+1)%8;update();layout()}
$('#dim').onclick=()=>{dim=1-dim;update()}
$('#guide-open').onclick=()=>paper(true);$('#close').onclick=()=>paper(false)
$('#shelf').onclick=()=>shelf(true);$('#search').onclick=()=>{if($('#library').hidden)$('#dao-search').focus();else shelf(false)}
$('#dao-search').onfocus=$('#dao-search').oninput=()=>shelf(true)
$('#sourceLink').onpointerdown=$('#sourceLink').onfocus=()=>{$('#sourceLink').href=studies[mode][1]+'/index.html?pause&tick='+Math.floor(n)}
const world=$('#world')
function turn(e){
 const x=e.clientX-box.x,y=e.clientY-box.y
 if(drag.dial){
    const t=(Math.atan2(x,-y)*72/TAU+72)%72
    go(Math.round(t),true)
 }else dest=[drag.a+(e.clientX-drag.x)*.009,drag.b+(e.clientY-drag.y)*.009]
 request()
}
world.onpointerdown=e=>{
 const r=hypot(e.clientX-box.x,e.clientY-box.y)
 if(layer===6&&r<20)sound()
 drag={x:e.clientX,y:e.clientY,a:cam[0],b:cam[1],dial:r>box.r*.81&&r<box.r*1.14}
 world.setPointerCapture(e.pointerId);turn(e)
}
world.onpointermove=e=>{if(drag)turn(e)}
world.onpointerup=world.onpointercancel=()=>drag=null
world.ondblclick=()=>{dest=[-.42,.41];request()}
window.addEventListener('keydown',e=>{
 if(!$('#summary').hidden){if(e.key==='Escape')closeSummary();return}
 if(e.key==='Escape'){if(!$('#study-sheet').hidden)paper(false);else shelf(false);return}
 if(e.target.matches('select,input')||!$('#study-sheet').hidden||!$('#library').hidden)return
 if(e.code==='Space'&&e.target.matches('button'))return
 const fn={ArrowRight:()=>step(1),ArrowLeft:()=>step(-1),ArrowUp:()=>choose(mode-1),ArrowDown:()=>choose(mode+1),' ':()=>play(!playing),r:reset,l:()=>$('#layer').click(),d:()=>$('#dim').click(),i:invert}[e.key.length===1?e.key.toLowerCase():e.key]
 if(fn&&!e.metaKey&&!e.ctrlKey){e.preventDefault();fn()}
})
window.addEventListener('resize',()=>{layout();request();if(!$('#library').hidden)shelf(true)})
colors();choose(mode)
document.fonts.ready.then(()=>{layout();request()})
})()
