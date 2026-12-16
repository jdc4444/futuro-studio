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

studies.push(
 ['0 1 2 3','count','How many visits to zero?', 'Compare two, three and four planes on each of the three axes. A pearl crosses the centre twice in a turn.'],
 ['Triples','triples','Can all three return?', 'A group push translates the trio. A single push also changes its internal configuration. The small graph shows its motion in the moving frame.'],
 ['Gravity alone','gravity','Will the eight close?', 'Each string follows one of three equal masses under Newtonian gravity. Moving one by 0.02 changes the solution.']
)
const F=FlowerLaw,N=F.N,clamp=(v,a,b)=>min(b,max(a,v)),q=new URLSearchParams(location.search)
const number=(s,d)=>q.has(s)&&Number.isFinite(+q.get(s))?+q.get(s):d
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let n=clamp(number('tick',0),0,N),mode=studies.findIndex(row=>row[1]===q.get('study'))
if(mode<0)mode=6
let o={...C.defaults,split:q.get('loop')==='36',k:number('k',3)===2?2:3},layer=7,dim=1
let playing=false,dir=1,auto=false,tour=0,queued=false,last=0,seek=null,side=0,hinge=null
let planes=4,selected=0,gravity=false,kick=0,kicked=null,partial=false,wholePush=true
let light=false,divided=false,fold=+o.split,box,valid,cam=PearlCamera.create()
let A='#8edffa',B='#f3c582',fg='#f2f3f2',bg='#000',grey='#8e9498',faint='#353b3e',mid='#66737b'
let dest={depth:0,perspective:1,level:5,strings:1,pearls:1,show:0},v={...dest}
const order=[6,7,8,0,1,2,3,4,5],faces=['Seed','Axes','Plane','Paths','Motion','Bodies','Sound','All']
const labelFor=i=>i<6?'../35/'+studies[i][1]+'/index.html':i===6?'../29/index.html':i===7?'../30/index.html':'../15/rosary.html'
const tourWords=['Start with a place.','Choose a direction through it.','A second direction gives a plane.','Look down one axis. The other four tips make a square with four mirrors.','Send three pearls along each of the twelve eights.','Each of the 36 pearls crosses twice. Stagger the starts and count 72 visits.']
function orient(){cam.rotate(-.66,0);cam.rotate(0,.525)}
orient()
const fixed=(v,i=3)=>(abs(v)<.5*10**-i?0:v).toFixed(i)
function put(id,txt){const el=$(id);if(el.textContent!==txt)el.textContent=txt}
function pressed(id,on){$(id).setAttribute('aria-pressed',String(on))}
function setup(canvas){
  const r={width:canvas.clientWidth,height:canvas.clientHeight},ratio=min(2,devicePixelRatio||1)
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
 const top=land?47:mobile?(w<370?90:108):78
 const bottom=land?h-120:mobile?$('#inspector').getBoundingClientRect().top-29:h-226
 const r=max(32,min((bottom-top)/2,w*(mobile?.412:land?.211:.227)))
 box={w,h,r,x:w/2,y:(top+bottom)/2,mobile,land}
 ;[...$('#stage-labels').children].forEach((s,i)=>{
   const a=i*PI/2,r0=r+(land?11:17)
   s.style.left=w/2+sin(a)*r0+'px';s.style.top=box.y-cos(a)*r0+'px'
 })
}
function drawing(canvas,s,which){
 const {ctx,w,h}=setup(canvas),{line,dot,curve}=pen(ctx)
 const x=w/2,y=h/2,r=min(w,h)*.417
 const at=(a,l=1)=>[x+r*l*sin(a),y-r*l*cos(a)]
 if(which===6){
   const g=F.count(planes)
   const built=canvas.id==='plot'?v.level:5
   const count=clamp(Math.round(g.N*(built-4)),0,g.N)
   for(let j=0;j<count;j++){
     const a=TAU*j/g.N
     line([at(a,j%3?.89:.74),at(a)],j%3?mid:fg)
   }
   const t=TAU*s.n/N
   if(planes===4&&built>=4.99){
     const {word,side}=F.readCode(Math.floor(s.n))
     const dots=F.range(4).map(i=>at(i*PI/2,.54))
     const travel=word.map(i=>dots[i])
     line(travel,side?B:A,1.1)
     for(let i=0;i<4;i++)dot(dots[i],2.5,i===word[0]?A:fg,i===word[2]?B:bg)
   }
   const shown=clamp(built-3,0,1)
   for(let i=0;i<4;i++){
     const a=i*PI/2,d=min(1,max(0,4-built))
     if(d>0)dot(at(a,d*.7),2.2,i<=Math.round(built)?A:grey)
   }
   line([at(t,0),at(t,shown)],A);dot(at(t,shown),3.2,A,A);dot(at(t+PI,shown),2.8,B)
 }else if(which===7||which===8){
   const loc=a=>which===7?(partial&&kicked?kicked.at(a):F.three.map(j=>F.local(Wid(),a,j))):GravityTrio.sample(a/N,gravity?kick/N:null)
   const xy=p=>which===7?[x+2.45*r*p[1],y+2.45*r*p[2]]:[x+r*p[0],y-r*p[1]]
   if(which===8)curve(a=>xy(GravityTrio.sample(a)[0]),mid,.84)
   const data=loc(s.n).map(xy)
   if(which===7)line([...data,data[0]],mid)
   for(let j=0;j<3;j++)dot(data[j],3.35,[B,A,fg][j])
 }else if(which===1){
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
   const value=t=>which===0?C.W.predict(t,o.k-2)/.02/(partial?3:1):which===2?C.L.sample(t,o.target).correct/.035:2*C.Q.probabilities(t*o.k,o.condition)[0]-1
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
 let rows=[
   [['Paths',3*planes],['Pearls',9*planes]],
   [['Masses','1,677'],['Radius','⅓']],
   [['Bodies',3],['Turn',fixed(n/N,3)]]
 ][mode-6]
 if(mode===6&&planes===4&&v.level>=4.99){
   const code=F.readCode(s.step)
   rows=[['Word',code.word.join(' ')],['Pass',code.side?'Return':'Out']]
 }
 if(mode===6&&v.level<4.99){
   const i=Math.round(v.level)
   rows=[['Step',[0,1,2,3,3*planes,9*planes][i]],['Add',['A place','A line','A plane','Three axes',planes+' planes','Three each'][i]]]
 }
 if(mode===7){
   const first=t=>partial?kicked.at(t)[0]:F.local(Wid(),t,0)
   const gap=hypot(...F.add(first(n),first(0),-1))
   rows[1]=['Gap',gap<1e-12?'0':gap<.0001?gap.toExponential(3):fixed(gap,5)]
 }
 if(mode<6)rows=[
  [['Offset now',num(s.z)],['At address',num(s.z0)]],
  [['Length now',num(s.distance,4)],['At address',num(s.replayDistance,4)]],
  [['Offset now',num(s.l.correct,4)],['At address',num(s.l0.correct,4)]],
  [['Original phase',s.step%72],['Vertex name',s.label]],
  [['Frame time',num(s.boost.t,2)],['Interval',num(s.s2,2)]],
  [['Plus now',pct(s.p)],['At address',pct(s.p0)]]
 ][mode]
 rows.forEach(([k,v],i)=>{put('#tag'+i,k);put('#val'+i,String(v))})
 const count=mode===6?planes*18:N
 const step=Math.floor(n*count/N+1e-9)
 put('#tick',mode===6?(v.level<4.98?'Start':'Visit '+step):'Tick '+s.step)
 put('#event',mode===6?(v.level<4.98?'0123':'of '+count):mode===7?(5*n/N).toFixed(1)+' turns':mode===8?'Gravity':'Site '+s.address)
 for(const [j,el] of [...$('#stage-labels').children].entries())el.textContent=v.level<4.1?'':String(count*j/4)
 for(const [j,el] of [...$('#steps').children].entries())el.textContent=String(count*j/4)
 
 $('#time').value=s.step
 for(const el of $('#steps').children)el.setAttribute('aria-pressed',step===Number(el.textContent))
 let caption=[
   valid?'Every visit agrees. Try three cycles on the shorter loop.':'The clock loses the sign. Compare ticks 0 and 36, then try two cycles.',
   'Opposite displacements have equal length, even when the ruler stretches.',
   valid?'The target matches the starting displacement. Choose another target.':'The address returns before the error is gone. Compare 0 with 72.',
   o.split?'Swapping two links leaves only 36 events reachable from zero.':'All 72 events are reachable. Renaming them preserves the route.',
   abs(s.s2)<1e-9?(s.T<1e-9?'Choose tick 36 and three cycles. Move the frame past 0.50.':'Lightlike. The light ray stays on the cone.'):
    s.s2>0?'Timelike. Both frames agree on the order.':abs(s.boost.t)<1e-8?'Spacelike. Both events are simultaneous in this frame.':s.boost.t<0?'Spacelike. The moving frame reverses the order.':'Spacelike. At tick 36 with three cycles, move the frame past 0.50.',
   !o.condition?'Without the clock, either outcome has probability one half.':valid?'The joint shift preserves this history.':'The shortened clock breaks the joint shift at two connections.'
 ][mode]
 if(mode===6)caption=auto?tourWords[min(5,Math.round(v.level))]:v.level<4.94?tourWords[Math.round(v.level)]:
  'Three axes × '+planes+' planes × three pearls × two crossings gives '+planes*18+' visits to zero.'
 if(mode===6&&v.level>2.15&&v.level<3.55&&planes===4){
  caption=tourWords[3]
  put('#tag0','Axes');put('#val0','3');put('#tag1','Mirrors');put('#val1','4')
 }
 if(mode===6&&planes===4&&!auto&&v.level>4.99)caption='12 eights × 3 pearls × 2 passes. Try Other pass and watch the word stay the same.'
 if(mode===7)caption=partial?'One member moved. Compare the gap at 0 and 72.':
  'Five inner turns close in one outer turn. Try nudging one member.'
 if(mode===8)caption=gravity?'One body moved at tick '+kick+'. Follow its new path.':'Three bodies pull by gravity alone. Nudge one to bend the strings.'
 if(dest.depth>.01)caption='Centre × '+fixed(3**v.depth,2)+' · The same flower opens inside the pearl. Up returns one level.'
 if(mode<6&&partial&&mode===0)caption='A push of 0.02 on one member moves the group by 0.02 ÷ 3. Try the half turn.'
 if(mode===6&&auto&&v.level>=4.99)caption=n<20?'Each of the 36 pearls crosses twice. Stagger their starts to get 72 distinct visits.':n<40?'At 36 the first word comes back. Which way is its pearl travelling?':'The word identifies the pearl. One more bit identifies the pass.'
 if(mode===6&&v.level<4.98)caption=caption.replace('Four planes',planes+' planes')
 if(mode===6&&v.level>=3.55&&v.level<4.55)caption='Three axes with '+planes+' planes each give '+3*planes+' eights. Put three pearls on each.'
 put('#caption',caption)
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
 function toggle(txt,fn,id){const b=document.createElement('button');b.textContent=txt;b.id=id;b.onclick=()=>{turnPage(()=>{fn();update()})};pick.append(b);return b}
 if(mode===6){
    const b=toggle(planes+' planes',()=>{if(auto)play(false);dest.level=5;planes=planes===4?2:planes+1;b.textContent=planes+' planes'},'planes')
    const alt=document.createElement('button')
    alt.id='other-pass';alt.textContent='Other pass'
    alt.onclick=()=>go(n>=36?n-36:n+36);pick.append(alt)
 }
 if(mode===7){
    toggle(wholePush?'Group moved':'Move group',()=>{partial=false;wholePush=!wholePush;choose(7)},'group-push')
    toggle(dest.show?'Less':'All 1,677',()=>{dest.show=1-dest.show;choose(7)},'details')
 }
 if(mode===8)toggle('Replay',()=>{n=0;play(true)},'replay')
 if(mode===0)toggle('Move half a turn',()=>go(n>=36?n-36:n+36),'half')
 if(mode===1)slider('Stretch','scale',0,1,.01,2)
 if(mode===2)slider('Target','target',-.02,.02,.005,3)
 if(mode===3){const b=toggle(o.rename?'Restore names':'Rename events',()=>{o.rename=!o.rename;b.textContent=o.rename?'Restore names':'Rename events'},'rename')}
 if(mode===4)slider('Speed β','beta',-.9,.9,.01,2)
 if(mode===5){const b=toggle(o.condition?'Ignore the clock':'Read the clock',()=>{o.condition=!o.condition;b.textContent=o.condition?'Ignore the clock':'Read the clock'},'ignore')}
}
// Observers read the eccentric motion of the barycentre. A push on one
// of three equal members projects one third of the group displacement.
function reading(t){
 const s=C.at(t,o)
 if(partial){
   for(const name of ['z','z0','a','b','distance','replayDistance'])s[name]/=3
 }
 return s
}
function compare(){
 const s=reading(n),other=reading(s.e)
 const cols=['Signed offset','Length','Corrected offset','Original phase','Interval','Plus probability']
 put('#compare-intro','After '+s.step+' ticks the clock shows site '+s.address+'. '+(partial?'One member moved by 0.02. Its group moved by one third of that.':'The group moved by 0.02. Compare the first visit to this site.'))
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
function sound(){
 const ac=new AudioContext(),osc=ac.createOscillator(),g=ac.createGain()
 osc.frequency.value=256;g.gain.setValueAtTime(.03,ac.currentTime);g.gain.exponentialRampToValueAtTime(.00001,ac.currentTime+.6)
 osc.connect(g);g.connect(ac.destination);osc.onended=()=>ac.close();osc.start();osc.stop(ac.currentTime+.65)
}
const Wid=()=>F.W.gold(selected)
const world=$('#world')
const open=id=>$(id).classList.contains('open')
function panel(id,on){
 const el=$(id)
 el.classList.toggle('open',on);el.inert=!on
 if(on)play(false)
}
function source(src){
 if(!src)return
 const f=$('#studio iframe')
 f.onload=()=>{panel('#studio',true);$('#back').focus()}
 f.src=src;play(false)
}
$('#back').onclick=()=>{panel('#studio',false);$('#studio iframe').onload=null}
function choose(j){
 mode=(j+9)%9
 $('#study').value=mode
 put('#question',studies[mode][2])
 $('#sourceLink').href=labelFor(mode)
 for(const el of $('#names').children)el.setAttribute('aria-pressed',+el.dataset.id===mode)
 controls();update();layout()
}
function update(){
 valid=mode<6&&C.test(o,mode).ok
 put('#layer',layer===7?'All':'L'+layer+' · '+faces[layer])
 put('#dim',dim?'3D':'2D')
 put('#loops-main',o.split?'2 × 36 ⇄':'1 × 72 ⇄')
 put('#cycles-main',o.k+' cycles ⇄')
 $('#settings').hidden=mode>=6
 put('#auto',auto?'Stop':'Auto')
 put('#nudge',mode===8?gravity?'Undo':'Nudge':mode!==6&&partial?'Undo':'Nudge')
 put('#in',dest.depth?'Dive '+Math.ceil(dest.depth):'Dive')
 pressed('#auto',auto);pressed('#strings',dest.strings===1);pressed('#pearls',dest.pearls===1)
 pressed('#inverse',light);pressed('#divide',divided)
 pressed('#nudge',mode===8?gravity:mode!==6&&partial)
 $('#screen').style.transform='translateX('+(divided&&light?50:0)+'%) scaleX('+(divided?.5:light?1:0)+')'

 $('#play').setAttribute('aria-label',playing?'Pause':'Play')
 $('#i-play path').setAttribute('d',playing?'M5 3h2v12H5zM11 3h2v12h-2z':'M5 3 L14 9 5 15Z')
 request()
}
function paint(){
 const s=reading(n),{ctx}=setup(world)
 if(partial&&!kicked)kicked=F.experiment({k:o.k,r:selected,steps:7200})
 const amount=mode===6||mode===8?0:partial?.02/3:mode===7&&!wholePush?0:.02
 drawFlower(ctx,box,{...v,t:n,mode,fold,auto,planes,amount,selected,k:o.k,camera:cam,gravity,kick,kicked,partial})
 describe(s);drawing($('#plot'),s,mode)
 if(open('#summary'))compare()
}
function request(){if(!queued){queued=true;requestAnimationFrame(frame)}}
// A single hinged sheet carries the geometry and its reading. Exchange
// sides only at its edge, when the old side has zero projected width.
function turnPage(job){
 if(reduce){job();return}
 if(hinge){hinge.next.push(job);return}
 hinge={t:0,job,next:[]};request()
}
function house(dt){
 if(!hinge)return
 const m=hinge
 m.t=min(1,m.t+dt/.58)
 if(m.t>=.5&&m.job){m.t=.5;const job=m.job;m.job=null;job()}
 const factor=abs(cos(PI*(.5-.5*cos(m.t*PI))))
 for(const id of ['#world','#inspector','#caption','#stage-labels','#comparisons']){
   const el=$(id)
   el.style.scale=m.t===1?'':' '+factor+' 1'
 }
 if(m.t===1){hinge=null;if(m.next.length)turnPage(()=>m.next.forEach(fn=>fn()))}
}
function play(on){
 playing=on;seek=null
 if(!on&&auto){dest.level=v.level;auto=false}
 if(n>=72)dir=-1
 if(n<=0)dir=1
 update()
}
function go(t,duration){
 const from=n
 play(false);t=clamp(t,0,N)
 if(reduce||duration===0||abs(t-from)<.01)n=t
 else seek={from,to:t,elapsed:0,duration:duration??min(.86,.125+abs(t-from)*.012)}
 request()
}
function step(by){
 const count=mode===6?18*planes:N
 const q=(seek?seek.to:n)*count/N
 go((by>0?Math.floor(q+1e-8)+1:Math.ceil(q-1e-8)-1)*N/count)
}
function startTour(){
 if(auto){play(false);return}
 layer=7;dest.level=5;planes=4;dest.depth=v.depth=0
 dest.pearls=dest.strings=1
 v.level=0;n=0;tour=0;choose(6);auto=true;play(true)
}
function frame(now){
 queued=false
 const dt=last?min(.066,(now-last)/1000):.016
 last=now
 house(dt)
 let moving=cam.advance(reduce?2:dt)
 if(playing){
   if(auto){
     const previous=tour
     tour+=dt
     if(previous<5.22&&tour>=5.22){cam.face(0);side=0}
     // Hold the moving mirror cross-section long enough to inspect.
     const elapsed=tour-2.5*clamp((tour-6.13)/2.5,0,1)
     const s=clamp((elapsed-.75)/2,0,5),p=clamp((s%1-.38)/.62,0,1)
     v.level=Math.floor(s)+.5-.5*cos(p*PI)
     n=clamp((tour-13.25)*4,0,N)
     if(!reduce&&tour<5.22)cam.rotate(.108*dt,0)
     if(!reduce&&tour>8.63){
       const smooth=x=>.5-.5*cos(PI*clamp((x-8.63)/2.15,0,1))
       const q=smooth(tour)-smooth(previous)
       cam.rotate(-.65*q+.081*dt*smooth(tour),.62*q)
     }
     if(tour>=31.25){n=N;play(false)}
   }else{
     n=clamp(n+dt*4*dir,0,N)
     if(n===N||n===0)play(false)
   }
 }
 if(seek){
   seek.elapsed+=dt
   const p=clamp(seek.elapsed/seek.duration,0,1)
   n=seek.from+(seek.to-seek.from)*(.5-.5*cos(PI*p))
   if(p===1){n=seek.to;seek=null}
 }
 const glide=(x,to,rate)=>{
   if(reduce||abs(x-to)<.00002)return to
   moving=true;return x+(to-x)*(1-Math.exp(-dt*rate))
 }
 for(const key of Object.keys(dest))if(!auto||key!=='level')v[key]=glide(v[key],dest[key],key==='depth'?3.6:key==='level'?6:10)
 fold=glide(fold,+o.split,9)
 paint()
 if(playing||moving||seek||hinge)request()
 else last=0
}
function reset(){
 play(false);o={...C.defaults,split:false};n=0;dir=1;planes=4;selected=0;kicked=null
 layer=7;dim=1;side=0;light=divided=partial=gravity=false;wholePush=true;cam=PearlCamera.create();orient()
 dest={depth:0,perspective:1,level:5,strings:1,pearls:1,show:0}
 v={...dest};choose(6)
}
function pick(j){
 if(auto)play(false)
 dest.level=min(5,layer)
 if(mode!==j||hinge)turnPage(()=>choose(j))
}
function nextMode(d){pick(order[(order.indexOf(mode)+d+9)%9])}
function zoom(amount){
 if(auto)play(false)
 dest.depth=max(0,dest.depth+amount)
 if(dest.depth>0){dest.pearls=1;dest.level=5;layer=7}
 update()
}
function nudge(){
 play(false)
 dest.level=5;layer=7
 turnPage(()=>{
   if(mode===8){gravity=!gravity;kick=n>=N?0:Math.floor(n);if(n>=N)n=0}
   else {partial=mode===6||!partial;kicked=null;wholePush=!partial;n=0;choose(mode===6?7:mode)}
   dest.strings=1;dir=1;play(true)
 })
}
function invert(){light=!light;update()}
function closeSummary(){panel('#summary',false);$('#all-six').focus()}
function loops(){o.split=!o.split;update()}
function cycles(){o.k=5-o.k;kicked=null;update()}
function shelf(on){
 panel('#library',on)
 if(!on){$('#dao-search').value='';$('#dao-search').blur();return}
 const term=$('#dao-search').value.toLowerCase().trim()
 let found=''
 for(const el of $('.grid').children){
   const j=+el.dataset.id
   el.hidden=!(studies[j].join(' ')+' '+(j===6?'0123 36 72 mirrors words':j===7?'spring hybrid nudge triple nested':j===8?'newton three body': '')).toLowerCase().includes(term)
   if(el.hidden)continue
   if(!found)found=studies[j][0]+' · '+studies[j][2]
   drawing(el.firstChild,reading(17),j)
 }
 put('#library-readout',found||'No matching study')
}
function paper(on){
 panel('#study-sheet',on)
 if(on){shelf(false);$('#study-sheet').scrollTop=0;$('#close').focus()}
 else $('#guide-open').focus()
}
for(const i of order){
 const [name,slug,title,body]=studies[i],b=document.createElement('button')
 b.textContent=name;b.dataset.id=i;b.onclick=()=>pick(i);$('#names').append(b)
 $('#study').append(new Option(name,i))
 const entry=document.createElement('button');entry.className='entry';entry.dataset.id=i;entry.setAttribute('aria-label',name)
 entry.append(document.createElement('canvas'));entry.onfocus=entry.onmouseenter=()=>put('#library-readout',name+' · '+title)
 entry.onclick=()=>{shelf(false);pick(i)};$('.grid').append(entry)
 if(i<6){
   const h=document.createElement('h2'),p=document.createElement('p'),a=document.createElement('a')
   h.textContent=name+' · '+title;p.textContent=body+' ';a.textContent='Open the individual study ↗';a.href=labelFor(i)
   a.onclick=e=>{e.preventDefault();source(a.href)}
   p.append(a);$('#chapters').append(h,p)
 }
}
for(const [num,name] of [[15,'Rosary'],[16,'Mirrors'],[24,'Return'],[25,'Addresses'],[26,'Pearl'],[27,'Centre'],[28,'Tips'],[29,'Cuts'],[30,'Nested springs'],[35,'One clock']]){
 const b=document.createElement('button');b.textContent=num+' · '+name
 b.onclick=()=>source(num===15?'../15/rosary.html':'../'+num+'/index.html');$('#source-list').append(b)
}
$('#numbers').innerHTML=[0,1].map(i=>'<span><label id="tag'+i+'"></label><strong id="val'+i+'"></strong></span>').join('')
for(const t of [0,18,36,54,72]){
 const b=document.createElement('button');b.textContent=t;b.onclick=()=>go(t);$('#steps').append(b)
}
$('#study').onchange=e=>pick(+e.target.value)
$('#earlier').onclick=()=>nextMode(-1);$('#later').onclick=()=>nextMode(1)
$('#time').oninput=e=>go(+e.target.value,.095)
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);$('#play').onclick=()=>play(!playing)
$('#inverse').onclick=invert;$('#layer').onclick=()=>{if(auto)play(false);layer=(layer+1)%8;dest.level=min(layer,5);update()}
$('#dim').onclick=()=>{dest.perspective=dim=1-dim;update()}
$('#divide').onclick=()=>{divided=!divided;update()}
$('#flip').onclick=()=>{if(auto)play(false);cam.flip();request()}
$('#side').onclick=()=>{if(auto)play(false);side=(side+1)%4;cam.face(side);request()}
$('#auto').onclick=()=>auto?play(false):turnPage(startTour)
$('#nudge').onclick=nudge
for(const key of ['strings','pearls'])$('#'+key).onclick=()=>{dest[key]=1-dest[key];update()}
$('#in').onclick=()=>zoom(1);$('#out').onclick=()=>zoom(-1)
$('#guide-open').onclick=()=>paper(true);$('#close').onclick=()=>paper(false)
$('#shelf').onclick=()=>shelf(!open('#library'));$('#search').onclick=()=>{if(open('#library'))shelf(false);else $('#dao-search').focus()}
$('#dao-search').onfocus=$('#dao-search').oninput=()=>shelf(true)
$('#sourceLink').onclick=e=>{e.preventDefault();source(labelFor(mode))}
$('#all-six').onclick=()=>{shelf(false);panel('#summary',true);compare();$('#summary-close').focus()}
$('#summary-close').onclick=closeSummary
$('#loops').onclick=$('#loops-main').onclick=()=>turnPage(loops)
$('#cycles').onclick=$('#cycles-main').onclick=()=>turnPage(cycles)
$('#compare-time').oninput=e=>go(+e.target.value,.095)
const touches=new Map()
let drag=null
function distance(){const [a,b]=[...touches.values()];return hypot(a.x-b.x,a.y-b.y)}
world.onpointerdown=e=>{
 if(layer===6&&hypot(e.clientX-box.x,e.clientY-box.y)<24)sound()
 const a={x:e.clientX,y:e.clientY}
 touches.set(e.pointerId,a)
 const r=hypot(a.x-box.x,a.y-box.y)/box.r
 drag=touches.size===1?{...a,dial:r>.91&&r<1.08}:{span:distance()}
 world.setPointerCapture(e.pointerId)
 if(drag.dial)go(Math.round(F.mod(Math.atan2(a.x-box.x,box.y-a.y)*N/TAU,N)),.18)
}
world.onpointermove=e=>{
 if(!drag||!touches.has(e.pointerId))return
 const x=e.clientX,y=e.clientY
 touches.set(e.pointerId,{x,y})
 if(touches.size>1){
   const span=max(1,distance())
   zoom(Math.log(span/max(1,drag.span))/Math.log(3));drag.span=span;return
 }
 if(drag.dial){
    const t=F.mod(Math.atan2(x-box.x,box.y-y)*N/TAU,N)
    go(t,.08)
 }else cam.rotate((x-drag.x)*.009,(y-drag.y)*.009)
 drag.x=x;drag.y=y;request()
}
world.onpointerup=world.onpointercancel=world.onlostpointercapture=e=>{
 touches.delete(e.pointerId);drag=touches.size===1?{...[...touches.values()][0],dial:false}:null
}
world.onwheel=e=>{e.preventDefault();zoom(clamp(-e.deltaY/430,-1,1))}
world.ondblclick=()=>{side=0;cam.face(side);request()}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   if(open('#studio'))$('#back').click()
   else if(open('#summary'))closeSummary()
   else if(open('#study-sheet'))paper(false)
   else shelf(false)
   return
 }
 if(e.target.matches('select,input')||['#studio','#summary','#study-sheet','#library'].some(open))return
 if(e.code==='Space'&&e.target.matches('button'))return
 const fn={ArrowRight:()=>step(1),ArrowLeft:()=>step(-1),ArrowUp:()=>nextMode(-1),ArrowDown:()=>nextMode(1),' ':()=>play(!playing),r:()=>turnPage(reset),l:()=>$('#layer').click(),d:()=>$('#dim').click(),i:invert,f:()=>$('#flip').click(),n:nudge,a:()=>$('#auto').click(),'+':()=>zoom(1),'-':()=>zoom(-1)}[e.key.length===1?e.key.toLowerCase():e.key]
 if(fn&&!e.metaKey&&!e.ctrlKey){e.preventDefault();fn()}
})
window.addEventListener('resize',()=>{layout();request();if(open('#library'))shelf(true)})
choose(mode);if(q.has('auto'))startTour()
document.fonts.ready.then(()=>{layout();request()})
})()
