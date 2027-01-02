// The World's photo and film flight. Carry the playing element itself so its
// frame and playback position survive the move. Re-read the target on resize.
type Box=[number,number,number,number];
const rect=(el:HTMLElement):Box=>{
 const r=el.getBoundingClientRect();
 return [r.x,r.y,r.width,r.height];
};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

export function flight(panel:HTMLDialogElement,index:number,enter:boolean){
 const shot=document.querySelectorAll<HTMLElement>('.destinations .destination-image')[index];
 const film=shot.querySelector('video')!;
 function cue(){
  if(!film.hasAttribute('src'))film.src=film.dataset.clip!;
 }
 let frame=0,delay=0,deadline=0,leaving=false,active=false;
 const whole=():Box=>[0,0,panel.clientWidth,panel.clientHeight];
 const place=(b:Box)=>{
  film.style.cssText='position:fixed;inset:0 auto auto 0;transform:translate('+b[0]+'px,'+b[1]+'px);width:'+b[2]+'px;height:'+b[3]+'px;z-index:10;pointer-events:none';
 };
 function clear(){
  clearTimeout(deadline);
  cancelAnimationFrame(frame);clearTimeout(delay);
  delete panel.dataset.flight;
  film.removeAttribute('style');
  delete film.dataset.carry;
  if(panel.open)film.pause();
  active=false;
 }
 function fly(from:Box,to:()=>Box,ms:number,done:()=>void){
  active=true;
  film.dataset.carry='';
  if(!calm())void film.play().catch(()=>{});
  place(from);
  const start=performance.now();
  function step(now:number){
   const t=Math.min(1,Math.max(0,now-start)/ms);
   const ease=t<.5?4*t**3:1-(2-2*t)**3/2;
   const end=to();
   place(from.map((v,i)=>v+(end[i]-v)*ease) as Box);
   if(t<1)frame=requestAnimationFrame(step);
   else done();
  }
  frame=requestAnimationFrame(step);
 }
 const box=rect(shot);
 if(enter&&!calm()&&box[1]<innerHeight&&box[1]+box[3]>0){
  cue();
  panel.dataset.flight='enter';
  fly(box,whole,800,()=>{
   panel.dataset.flight='waiting';
   // Keep the video moving on slow connections until the 3D view is painted.
   const ready=()=>{
    if(leaving)return;
    if(panel.querySelector('[data-phase="loading"]')){
     frame=requestAnimationFrame(ready);return;
    }
    panel.dataset.flight='land';
    delay=window.setTimeout(clear,330);
   };
   ready();
  });
 }
 return {
  clear,
  leave(done:()=>void){
   if(leaving)return;
   leaving=true;
   if(calm()){clear();done();return;}
   // A busy 3D renderer can starve animation frames. Navigation must still finish.
   let finished=false;
   const finish=()=>{
    if(finished)return;
    finished=true;
    clearTimeout(deadline);clearTimeout(delay);cancelAnimationFrame(frame);
    done();
   };
   deadline=window.setTimeout(finish,1100);
   const midway=active&&panel.dataset.flight==='enter';
   cancelAnimationFrame(frame);clearTimeout(delay);
   const target=rect(shot);
   if(target[1]+target[3]<40||target[1]>innerHeight-40)
    shot.scrollIntoView({block:'center',behavior:'instant'});
   const start=midway?rect(film):whole();
   film.dataset.carry='';
   place(start);
   panel.dataset.flight='leave';
   cue();
   void film.play().catch(()=>{});
   delay=window.setTimeout(()=>{
    panel.querySelector('canvas')?.dispatchEvent(new Event('sceneexit'));
    fly(start,()=>rect(shot),700,finish);
   },midway?0:180);
  }
 };
}
