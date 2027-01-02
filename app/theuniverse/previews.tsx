'use client';
import {reels,sceneAt,reelFor,shotStart,clearShot,type Reel} from './reels';
import {flight} from './flight';
import {useLayoutEffect,useEffect,useRef,useState,useSyncExternalStore} from 'react';

const scenes=['Milky Way','Carina','Mars','Jupiter','Saturn'];
const slug=(index:number)=>scenes[index].toLowerCase().replace(' ','');
const instruments='/instruments/';
const details='/universe/';

function subscribe(notify:()=>void){
 window.addEventListener('popstate',notify);
 window.addEventListener('universechange',notify);
 return ()=>{window.removeEventListener('popstate',notify);window.removeEventListener('universechange',notify);};
}
function getIndex(){
 const name=new URLSearchParams(location.search).get('scene');
 return scenes.findIndex((_,i)=>slug(i)===name);
}
function Preview({index,orbit}:{index:number;orbit:boolean}){
 const ref=useRef<HTMLCanvasElement>(null);
 const [attempt,retry]=useState(0);
 const [phase,setPhase]=useState('loading');
 const [hint,setHint]=useState(true);
 useEffect(()=>{
  const ctrl=new AbortController();
  const canvas=ref.current!;
  let dispose:(()=>void)|undefined;
  let recovery:number|undefined;
  const fail=()=>{
   if(ctrl.signal.aborted)return;
   if(!attempt){
    setPhase('loading');
    recovery=window.setTimeout(()=>retry(1),850);
   }else setPhase('error');
   ctrl.abort();
   dispose?.();
  };
  const timeout=setTimeout(fail,30000);
  const stop=()=>{
   clearTimeout(timeout);clearTimeout(recovery);
   ctrl.abort();
   dispose?.();
   if(!canvas.isConnected)canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
  };
  const lost=(e:Event)=>{e.preventDefault();fail();};
  canvas.addEventListener('sceneexit',stop,{once:true,signal:ctrl.signal});
  canvas.addEventListener('webglcontextlost',lost,{signal:ctrl.signal});
  const path=new URL('/theuniverse/scenes/'+(orbit?'mars-orbit':slug(index))+'.js?v=3',location.href).href;
  import(/* @vite-ignore */ path).then(async module=>{
   if(ctrl.signal.aborted)return;
   dispose=await module.mount(canvas,ctrl.signal);
   if(ctrl.signal.aborted)dispose?.();
   else {clearTimeout(timeout);setPhase('ready');}
  }).catch(error=>{
   if(!ctrl.signal.aborted){console.error(error);fail();}
  });
  return stop;
 },[index,attempt,orbit]);
 return <>
  <div className="journey" data-view={scenes[index]} data-phase={phase}>
   {phase==='error'&&!orbit&&<Loop scene={index} paused={false}/>}
   <canvas key={attempt} ref={ref} tabIndex={0} aria-label={scenes[index]+' in 3D. Drag to rotate and scroll or pinch to travel.'}
    onPointerDown={()=>setHint(false)} onKeyDown={()=>setHint(false)} onWheel={()=>setHint(false)}/>
  </div>
  {phase==='ready'&&hint&&<p className="gesture">{index===2&&!orbit?'Drag to look around':'Drag to rotate'} · <span className="touch-help">Pinch</span><span className="mouse-help">Scroll</span> to travel</p>}
  {phase!=='ready'&&<output className="scene-status">{phase==='loading'?'Loading '+scenes[index]+'…':(orbit?'3D unavailable. Select the scene to retry.':'Video preview · Select the scene to retry 3D.')}</output>}
 </>;
}
function Explorer({index,close,select}:{index:number;close:()=>void;select:(i:number)=>void}){
 const panel=useRef<HTMLDialogElement>(null);
 const current=useRef<ReturnType<typeof flight>|null>(null);
 const initial=useRef(true);
 const [orbit,setOrbit]=useState(false);
 const [revision,reset]=useState(0);
 useLayoutEffect(()=>{
  const el=panel.current!;
  el.showModal();
  return ()=>el.close();
 },[]);
 useLayoutEffect(()=>{
  const animator=flight(panel.current!,index,initial.current&&history.state?.fromGallery);
  const ready=requestAnimationFrame(()=>{initial.current=false;});
  current.current=animator;
  return ()=>{cancelAnimationFrame(ready);animator.clear();};
 },[index]);
 function leave(){current.current?.leave(close);}
 return <dialog className="scene-panel" ref={panel} aria-label={scenes[index]} onCancel={e=>{e.preventDefault();leave();}}>
  <Preview key={index+'-'+revision+orbit} index={index} orbit={index===2&&orbit}/>
  {index===2&&<button className="mars-view" onClick={()=>setOrbit(!orbit)}>{orbit?'Explore dunes':'View from orbit'}</button>}
  <button className="back-gallery" onClick={leave}>Close</button>
  <nav aria-label="Switch scenes">{scenes.map((s,i)=>
   <button key={s} onClick={()=>{setOrbit(false);if(i===index)reset(v=>v+1);else select(i);}} aria-pressed={i===index}>{s}</button>
  )}</nav>
  {index===0&&<p className="image-source"><a href="https://doi.org/10.5281/zenodo.10658339">Dust adapted from Edenhofer et al.</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>}
  {index===1&&<p className="image-source">Carina · simulated gas and dust</p>}
  {index===2&&<p className="image-source">{orbit?'Mars · MOLA, NASA/JPL/GSFC, Ames, USGS · simulated fine relief':'Mars · Simulated dunes'}</p>}
  {index===4&&<p className="image-source">Simulated ring ice · Voyager 2</p>}
  {index===3&&<p className="image-source">Simulated clouds · Hubble OPAL, NASA/ESA/STScI</p>}
 </dialog>;
}

function Loop({paused,reel,scene,onScene}:{
 paused:boolean;reel?:Reel;scene?:number;onScene?:(i:number)=>void
}){
 const source=scene===undefined?reel:reelFor(scene);
 const start=scene===undefined?0:shotStart(scene);
 const ref=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
  const el=ref.current!;
  if(reel&&!el.hasAttribute('src')){
   const phone=matchMedia('(max-width:650px)').matches;
   const base='/theuniverse/gallery/'+reel.file+(phone?'-phone':'');
   el.dataset.clip=base+'.mp4';
   el.poster=base+'.jpg';
   el.closest('a')?.toggleAttribute('data-portrait',phone);
  }
  if(paused){
   if(!el.hasAttribute('data-carry'))el.pause();
   return;
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false;
  function sync(){
   if(visible&&!motion.matches&&!document.hidden){
    if(!el.hasAttribute('src')){
     el.src=el.dataset.clip!;
     if(start)el.currentTime=start;
    }
    if(scene!==undefined&&el.currentTime>=start+clearShot-.25)return;
    void el.play().catch(()=>{});
   }
   else el.pause();
  }
  const seen=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
  seen.observe(el);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  return ()=>{
   seen.disconnect();if(!el.hasAttribute('data-carry'))el.pause();
   document.removeEventListener('visibilitychange',sync);
   motion.removeEventListener('change',sync);
  };
 },[paused,start,scene,reel]);
 const path=source?'/theuniverse/gallery/'+source.file:'/theuniverse/cover';
 const poster=scene===undefined?path:'/theuniverse/gallery/'+slug(scene);
 return <video muted loop={scene===undefined} playsInline aria-hidden="true" ref={ref} preload="none"
  onTimeUpdate={({currentTarget:v})=>{
   if(reel)onScene?.(sceneAt(reel,v.currentTime));
   if(scene!==undefined&&v.currentTime>=start+clearShot-.25)v.pause();
  }}
  data-clip={path+'.mp4'} poster={poster+'.jpg?v=2'}/>;
}

function GalleryReel({reel,paused,select}:{reel:Reel;paused:boolean;select:(i:number)=>void}){
 const [active,setActive]=useState(reel.start);
 function link(i:number){
  return {
   href:'?scene='+slug(i),
   onClick:(event:React.MouseEvent<HTMLAnchorElement>)=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    select(i);
   }
  };
 }
 return <div className="gallery-reel" data-reel={reel.file}>
  <a className="destination-image" {...link(active)} aria-label={'Explore '+scenes[active]}>
   <Loop reel={reel} paused={paused} onScene={setActive}/>
  </a>
  <div className="reel-links">
   {scenes.slice(reel.start,reel.start+reel.count).map((name,n)=>{
    const i=n+reel.start;
    return <a key={name} {...link(i)} aria-current={active===i?'true':undefined}>{name} ↗</a>;
   })}
  </div>
 </div>;
}

export function Previews({open,playing}:{open:()=>void;playing:boolean}){
 const index=useSyncExternalStore(subscribe,getIndex,()=>-1);
 function select(i:number){
  const url=new URL(location.href);
  url.searchParams.set('scene',slug(i));
  if(index<0)history.pushState({...history.state,fromGallery:true},'',url);
  else history.replaceState(history.state,'',url);
  window.dispatchEvent(new Event('universechange'));
 }
 function close(){
  if(history.state?.fromGallery){history.back();return;}
  const url=new URL(location.href);
  url.searchParams.delete('scene');
  url.hash='explore';
  history.replaceState(history.state,'',url);
  window.dispatchEvent(new Event('universechange'));
  document.getElementById('explore')?.scrollIntoView();
 }
 return <>
  <header id="top">
   <h1><a href={instruments}>The Universe by Futuro</a></h1>
   <a className="coming" href={details}>Interactive version coming soon</a>
  </header>
  <section className="feature" aria-label="The film">
   <Loop paused={index>=0||playing}/>
   <form className="launch-film" action="/theuniverse/home.mp4" onSubmit={e=>{e.preventDefault();open();}}>
    <button type="submit"><span>Play film <time dateTime="PT3M34S">3:34</time></span></button>
   </form>
   <a href="#explore">Explore ↓</a>
  </section>
  <section className="destinations" id="explore" aria-label="Interactive scenes">
   {reels.map(reel=><GalleryReel key={reel.file} reel={reel} paused={index>=0||playing} select={select}/>)}
  </section>
  <footer>
   <a href="https://futuro.studio/">Futuro</a>
   <a href="#top">Back to top ↑</a>
  </footer>
  {index>=0&&<Explorer index={index} close={close} select={select}/>}
 </>;
}
