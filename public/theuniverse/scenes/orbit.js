import {drift} from './drift.js';
// The eye moves in world units. Each shader handles its own optical depth.
export async function asset(name,signal){
 const res=await fetch(new URL(name,import.meta.url),{signal});
 if(!res.ok)throw Error(name+' '+res.status);
 return res;
}
export function program(gl,vertex,fragment){
 const p=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(type);
  gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(p,s);gl.deleteShader(s);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(p));
 gl.useProgram(p);
 return Object.fromEntries(Array.from({length:gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)},(_,i)=>{
  const key=gl.getActiveUniform(p,i).name;
  return [key,gl.getUniformLocation(p,key)];
 }));
}
export function orbit(canvas,signal,setup,draw){
 const {initial,min,max,rate}=setup;
 let [lon,lat,alt]=initial,goal=Math.log(alt),frame=0,timer=0;
 const points=new Map();
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 function render(fine){
  if(signal.aborted)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio,Math.sqrt((fine==='drift'?660000:fine?1400000:225000)/(w*h)));
  const width=Math.round(w*ratio),height=Math.round(h*ratio);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  const s=Math.sin(lon),c=Math.cos(lon),a=Math.sin(lat),b=Math.cos(lat);
  draw(width,height,alt,[-s,c,0,-a*c,-a*s,b,-b*c,-b*s,-a],fine);
 }
 function tick(){
  frame=0;
  const delta=goal-Math.log(alt);
  alt=Math.abs(delta)<.002?Math.exp(goal):alt*Math.exp(delta*.32);
  render(false);
  if(Math.abs(delta)>=.002)refresh();
  else timer=setTimeout(()=>render(true),135);
 }
 function refresh(){clearTimeout(timer);if(!frame)frame=requestAnimationFrame(tick);}
 function rotate(dx,dy){
  const scale=rate(alt)/Math.min(canvas.clientWidth,canvas.clientHeight);
  lon-=dx*scale;lat=clamp(lat+dy*scale,-1.569,1.569);refresh();
 }
 function zoom(delta){goal=clamp(goal+delta,Math.log(min),Math.log(max));refresh();}
 const on=(event,fn)=>canvas.addEventListener(event,fn,{signal});
 on('wheel',e=>{e.preventDefault();zoom(clamp(e.deltaY*(e.deltaMode?.05:.0025),-.65,.65));});
 on('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e);});
 on('lostpointercapture',e=>points.delete(e.pointerId));
 const span=()=>{const [a,b]=points.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);};
 on('pointermove',e=>{
  const last=points.get(e.pointerId);
  if(!last)return;
  const before=points.size===2?span():0;
  points.set(e.pointerId,e);
  if(before)zoom(Math.log(Math.max(1,before)/Math.max(1,span())));
  else rotate(e.clientX-last.clientX,e.clientY-last.clientY);
 });
 on('keydown',e=>{
  const move={ArrowRight:[-55,0],ArrowLeft:[55,0],ArrowDown:[0,-55],ArrowUp:[0,55]};
  if(move[e.key])rotate(...move[e.key]);
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.35:-.35);
  else return;
  e.preventDefault();
 });
 const observer=new ResizeObserver(refresh);observer.observe(canvas);
 render(false);refresh();
 drift(canvas,signal,(t,dt,dx,dy)=>{
  const scale=rate(alt);
  lon+=(.062*dx+.007*dt)*scale;
  lat+=(.036*dy+.0012*dt*Math.cos(.19*t))*scale;
  render('drift');
 },refresh);
 return ()=>{cancelAnimationFrame(frame);clearTimeout(timer);observer.disconnect();};
}
