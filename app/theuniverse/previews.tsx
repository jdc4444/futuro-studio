'use client';
import {useEffect,useRef,useState,useSyncExternalStore} from 'react';

const scenes=['Milky Way','Carina','Mars','Jupiter','Saturn'];
const slug=(index:number)=>scenes[index].toLowerCase().replace(' ','');
const instruments='/instruments/';
const details='/universe/';

function subscribe(notify:()=>void){
 window.addEventListener('popstate',notify);
 return ()=>window.removeEventListener('popstate',notify);
}
function getIndex(){
 const name=new URLSearchParams(location.search).get('scene');
 return Math.max(0,scenes.findIndex((_,i)=>slug(i)===name));
}
function Preview({index}:{index:number}){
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
  canvas.addEventListener('webglcontextlost',lost,{signal:ctrl.signal});
  const path=new URL('/theuniverse/scenes/'+slug(index)+'.js',location.href).href;
  import(/* @vite-ignore */ path).then(async module=>{
   if(ctrl.signal.aborted)return;
   dispose=await module.mount(canvas,ctrl.signal);
   if(ctrl.signal.aborted)dispose?.();
   else {clearTimeout(timeout);setPhase('ready');}
  }).catch(error=>{
   if(!ctrl.signal.aborted){console.error(error);fail();}
  });
  return stop;
 },[index,attempt]);
 return <>
  <div className="journey" data-view={scenes[index]} data-phase={phase}>
   <canvas key={attempt} ref={ref} tabIndex={0} aria-label={scenes[index]+' in 3D. Drag to rotate and scroll or pinch to travel.'}
    onPointerDown={()=>setHint(false)} onKeyDown={()=>setHint(false)} onWheel={()=>setHint(false)}/>
  </div>
  {phase==='ready'&&hint&&<p className="gesture">Drag to rotate · <span className="touch-help">Pinch</span><span className="mouse-help">Scroll</span> to travel</p>}
  {phase!=='ready'&&<output className="scene-status">{phase==='loading'?'Loading '+scenes[index]+'…':'3D unavailable. Select the scene to retry.'}</output>}
 </>;
}
export function Previews({open}:{open:()=>void}){
 const index=useSyncExternalStore(subscribe,getIndex,()=>null);
 const [revision,reset]=useState(0);
 function select(i:number){
  reset(v=>v+1);
  const url=new URL(location.href);
  url.searchParams.set('scene',slug(i));
  history.replaceState(history.state,'',url);
 }
 return <>
  {index!==null&&<Preview key={index+'-'+revision} index={index}/>}
  <h1><a href={instruments}>The Universe by Futuro</a></h1>
  <a className="coming" href={details}>Interactive version coming soon</a>
  <form className="launch-film" action="/theuniverse/home.mp4" onSubmit={e=>{e.preventDefault();open();}}>
   <button type="submit">Play film <span>3:34</span></button>
  </form>
  <nav aria-label="Previews">{scenes.map((s,i)=>
   <button key={s} onClick={()=>select(i)} aria-pressed={i===index}>{s}</button>
  )}</nav>
  {index===0&&<p className="image-source"><a href="https://doi.org/10.5281/zenodo.10658339">Dust adapted from Edenhofer et al.</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>}
  {index===1&&<p className="image-source">Carina · simulated gas and dust</p>}
  {index===2&&<p className="image-source">Mars · MOLA, NASA/JPL/GSFC, Ames, USGS · simulated fine relief</p>}
  {index===4&&<p className="image-source">Simulated ring ice · Voyager 2</p>}
  {index===3&&<p className="image-source">Simulated clouds · Hubble OPAL, NASA/ESA/STScI</p>}
 </>;
}
