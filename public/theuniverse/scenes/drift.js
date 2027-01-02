// Motion is local to the current view. Keep the final pose on takeover.
export function drift(canvas,signal,step,settle){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches||signal.aborted)return;
 let last=0,t=0,x=0,y=0,px=0,py=0,frame=0;
 const events=new AbortController(),options={signal:events.signal};
 function stop(){
  cancelAnimationFrame(frame);
  events.abort();
  if(!signal.aborted)settle?.();
 }
 function tick(now){
  if(signal.aborted||!canvas.isConnected||events.signal.aborted)return;
  frame=requestAnimationFrame(tick);
  if(document.hidden){last=0;return;}
  if(now-last<32)return;
  const dt=last?Math.min(.085,(now-last)*.001):0;
  last=now;t+=dt;
  const gain=1-Math.exp(-dt*3);
  const dx=(px-x)*gain,dy=(py-y)*gain;
  x+=dx;y+=dy;
  step(t,dt,dx,dy);
 }
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||e.buttons)return;
  const box=canvas.getBoundingClientRect();
  px=(e.clientX-box.left)/box.width-.5;
  py=(e.clientY-box.top)/box.height-.5;
 },options);
 canvas.addEventListener('pointerleave',()=>{px=py=0},options);
 for(const type of ['pointerdown','wheel','keydown'])canvas.addEventListener(type,stop,{...options,capture:true,passive:true});
 reduced.addEventListener('change',stop,options);
 signal.addEventListener('abort',stop,{once:true});
 frame=requestAnimationFrame(tick);
}
