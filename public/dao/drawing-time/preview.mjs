import {makeTonalModel,turn} from './tonal-model.mjs';
// Match Paper 34's calendar convention at 2000-01-01, then advance
// the 13-number and 20-sign cycles together by one per UTC day.
const signs='Cipactli Ehecatl Calli Cuetzpalin Coatl Miquiztli Mazatl Tochtli Atl Itzcuintli Ozomatli Malinalli Acatl Ocelotl Cuauhtli Cozcacuauhtli Ollin Tecpatl Quiahuitl Xochitl'.split(' ');
export function readDay(date) {
  const days=(Date.parse(date)-Date.UTC(2000,0,1))/86400000;
  const slot=((101+days)%260+260)%260;
  const num=slot%13+1, name=slot%20+1;
  return {date,slot,raw:{num,name},value:num+' '+signs[name-1]};
}
const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d');
let yaw=.45,pitch=.4,view='cycle',model,drag=null;
const date=document.querySelector('#date'), caption=document.querySelector('#caption');
const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
if(today>=date.min&&today<=date.max)date.value=today;
const tau=2*Math.PI;
function resize(){let r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);ctx.setTransform(d,0,0,d,0,0);draw()}
function update(){model=makeTonalModel(readDay(date.value));caption.textContent=`${model.caption} · ${date.value} · ${model.slot+1} / 260`;draw()}
function draw(){
 if(!model)return;const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(w*.32,h*.29),cx=w/2,cy=h*.47;
 ctx.clearRect(0,0,w,h);ctx.lineWidth=1;const projected=p=>{let q=turn(p,yaw,pitch);return [cx+q[0]*scale,cy-q[1]*scale,q[2]]};
 const dot=(p,r,color)=>{const [x,y]=projected(p);ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill()};
 const line=(a,b,color)=>{const x=projected(a),y=projected(b);ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x[0],x[1]);ctx.lineTo(y[0],y[1]);ctx.stroke()};
 const ring=(radius,z,n,color)=>{for(let i=0;i<n;i++){const a=tau*i/n,b=tau*(i+1)/n;line([radius*Math.cos(a),radius*Math.sin(a),z],[radius*Math.cos(b),radius*Math.sin(b),z],color)}};
 if(view==='place'){
   const bits=model.slot.toString(2).padStart(9,'0');for(let i=0;i<bits.length;i++)dot([(i-4)*.17,0,0],bits[i]==='1'?4:1.7,bits[i]==='1'?'#eee':'#666');
 }else{
  if(['signs','pairs','cycle'].includes(view)){
   ring(1.0,-.42,100,'#445b60');for(let i=0;i<20;i++){const a=Math.PI/2-tau*i/20;dot([Math.cos(a),Math.sin(a),-.42],i+1===model.sign?4:2.3,i+1===model.sign?'#ff736b':'#a1cbd0')}
  }
  if(['numbers','pairs','cycle'].includes(view)){
   ring(.68,.42,100,'#584f48');for(let i=0;i<13;i++){const a=Math.PI/2-tau*i/13;dot([.68*Math.cos(a),.68*Math.sin(a),.42],i+1===model.number?4:2.3,i+1===model.number?'#ff736b':'#e9c48d')}
  }
  if(['pairs','cycle'].includes(view)){
   const points=model.pairs.map(p=>({...p,screen:projected(p.xyz)})).sort((a,b)=>a.screen[2]-b.screen[2]);
   for(const p of points)dot(p.xyz,p.slot===model.slot?4:1.5,p.slot===model.slot?'#ff736b':'#7ca9b4');
   if(view==='cycle')for(let i=0;i<260;i++)line(model.pairs[i].xyz,model.pairs[(i+1)%260].xyz,'#29434c');
   dot(model.pairs[model.slot].xyz,4,'#ff736b');
  }
 }
}
function choose(v){view=v;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));draw()}
function step(n){const d=new Date(date.value+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);const s=d.toISOString().slice(0,10);if(s>=date.min&&s<=date.max){date.value=s;update()}}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.view)));
document.querySelector('#prev').onclick=()=>step(-1);document.querySelector('#next').onclick=()=>step(1);date.onchange=()=>{if(date.value&&date.validity.valid)update();else date.value=model.date};
document.querySelector('#reset').onclick=()=>{yaw=.45;pitch=.4;draw()};
canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;yaw=drag.yaw+(e.clientX-drag.x)*.008;pitch=Math.max(-1.45,Math.min(1.45,drag.pitch+(e.clientY-drag.y)*.008));draw()};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
window.addEventListener('resize',resize);update();choose(view);resize();
