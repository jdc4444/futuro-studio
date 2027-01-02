import {drift} from './drift.js';
import {asset,program} from './orbit.js';

// Local, wind-shaped sand in metres. The orbital viewer uses its own global coordinates.
export async function mount(canvas,signal){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true});
 if(!gl)throw Error('WebGL 2 required');
 const [vs,fs,image]=await Promise.all([
  ...['mars-sand.vert','mars-sand.frag'].map(async n=>(await asset(n,signal)).text()),
  asset('mars-sand.png',signal).then(r=>r.blob()).then(blob=>createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'}))
 ]);
 if(signal.aborted){image.close();signal.throwIfAborted();}
 const u=program(gl,vs,fs);
 const tex=gl.createTexture(),target=gl.TEXTURE_2D;
 gl.bindTexture(target,tex);
 gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 image.close();
 let x=360,y=401,yaw=-.61,pitch=-.2,alt=7,forward=0,side=0,rise=0;
 let frame=0,timer=0;
 const pointers=new Map();
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function draw(fine){
  if(signal.aborted||gl.isContextLost())return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(devicePixelRatio,Math.sqrt((fine?3100000:1180000)/(w*h)));
  const W=Math.round(w*scale),H=Math.round(h*scale);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.sin(pitch),b=Math.cos(pitch);
  gl.viewport(0,0,W,H);
  gl.uniform3f(u.viewer,x,y,alt);
  gl.uniformMatrix3fv(u.axes,false,[c,-s,0,-s*a,-c*a,b,s*b,c*b,a]);
  gl.uniform2f(u.lens,1.58*H/W,1.58);
  gl.uniform1f(u.pixel,1/(1.58*H));
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  gl.uniform1i(u.sky,1);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);
  gl.uniform1i(u.sky,0);
  // A continuous triangle strip in concentric rings, increasing spacing with distance.
  const rings=fine?390:220,sectors=fine?1024:512;
  gl.uniform2i(u.grid,rings,sectors);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,rings*(sectors+1)*2);
 }
 function tick(){
  frame=0;
  const dx=side*.24,dy=forward*.24;
  x+=Math.sin(yaw)*dy+Math.cos(yaw)*dx;
  y+=Math.cos(yaw)*dy-Math.sin(yaw)*dx;
  alt=clamp(alt*Math.exp(rise*.24),.65,180);
  side-=dx;forward-=dy;rise*=.76;
  draw(false);
  if(Math.abs(side)+Math.abs(forward)+Math.abs(rise)>.003)refresh();
  else timer=setTimeout(()=>draw(true),120);
 }
 function refresh(){clearTimeout(timer);if(!frame)frame=requestAnimationFrame(tick);}
 function move(distance){forward+=distance*Math.max(1.5,alt*.54);refresh();}
 function turn(dx,dy){
  const k=1.9/Math.min(canvas.clientWidth,canvas.clientHeight);
  yaw-=dx*k;pitch=clamp(pitch+dy*k,-1.48,1.1);refresh();
 }
 const on=(name,fn)=>canvas.addEventListener(name,fn,{signal});
 on('wheel',e=>{
  e.preventDefault();
  const delta=clamp(e.deltaY*(e.deltaMode?.04:.0025),-.8,.8);
  if(e.shiftKey||e.ctrlKey){rise+=delta;refresh();}else move(-delta*5);
 });
 on('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);});
 for(const kind of ['lostpointercapture','pointerup','pointercancel'])on(kind,e=>pointers.delete(e.pointerId));
 on('pointermove',e=>{
  const last=pointers.get(e.pointerId);
  if(!last)return;
  if(pointers.size===2){
   const other=[...pointers.values()].find(v=>v.pointerId!==e.pointerId);
   const span=v=>Math.max(1,Math.hypot(v.clientX-other.clientX,v.clientY-other.clientY));
   move(5*Math.log(span(e)/span(last)));
  }else turn(e.clientX-last.clientX,e.clientY-last.clientY);
  pointers.set(e.pointerId,e);
 });
 on('keydown',e=>{
  switch(e.key.toLowerCase()){
   case 'w':case 'arrowup':move(1);break;
   case 's':case 'arrowdown':move(-1);break;
   case 'a':side-=alt*.4;break;
   case 'd':side+=alt*.4;break;
   case 'arrowleft':yaw-=.12;break;
   case 'arrowright':yaw+=.12;break;
   case '+':case '=':rise+=.27;break;
   case '-':rise-=.27;break;
   default:return;
  }
  e.preventDefault();refresh();
 });
 const observer=new ResizeObserver(refresh);observer.observe(canvas);
 draw(true);
 drift(canvas,signal,(t,dt,dx,dy)=>{
  const speed=.46*Math.cos(t*.031);
  x+=Math.sin(yaw)*dt*speed;y+=Math.cos(yaw)*dt*speed;
  yaw+=.16*dx+.005*dt*Math.cos(t*.14);pitch-=.08*dy;
  draw(false);
 },refresh);
 return ()=>{observer.disconnect();cancelAnimationFrame(frame);clearTimeout(timer);};
}
