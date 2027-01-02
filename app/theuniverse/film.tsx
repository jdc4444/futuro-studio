'use client';
import {useEffect,useRef,useState} from 'react';
import {Previews} from './previews';

const hd='/theuniverse/home.mp4';
const light='/theuniverse/home-light.mp4';
const clock=(t:number)=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
type Phase='closed'|'loading'|'playing'|'paused'|'ended'|'failed';

export function Film(){
 const dialog=useRef<HTMLDialogElement>(null);
 const video=useRef<HTMLVideoElement>(null);
 const [phase,setPhase]=useState<Phase>('closed');
 const [time,setTime]=useState(0);
 const [caption,setCaption]=useState('');
 const [shown,setShown]=useState('');
 const [words,setWords]=useState(true);
 const [visible,setVisible]=useState(true);
 const hide=useRef<number>(0);
 const attempt=useRef(0);
 const current=useRef(hd);
 const [source,setSource]=useState(hd);
 const [full,setFull]=useState(false);
 const [notice,setNotice]=useState('');
 const [canExpand,setCanExpand]=useState(false);
 useEffect(()=>{
  const changed=()=>setFull(!!document.fullscreenElement);
  document.addEventListener('fullscreenchange',changed);
  return ()=>document.removeEventListener('fullscreenchange',changed);
 },[]);
 const [trackFailed,setTrackFailed]=useState(false);

 function reveal(){
  setVisible(true);
  window.clearTimeout(hide.current);
  hide.current=window.setTimeout(()=>setVisible(false),2400);
 }
 function play(){
  const v=video.current!;
  const id=++attempt.current;
  setPhase('loading');
  v.play().catch(()=>{
   if(id===attempt.current&&dialog.current?.open)setPhase('failed');
  });
 }
 function load(src:string,from=0){
  const v=video.current!;
  current.current=src;
  setSource(src);
  v.src=src;
  v.textTracks[0].mode='hidden';
  if(from>0)v.currentTime=from;
  play();
 }
 function open(){
  setCanExpand(document.fullscreenEnabled);
  dialog.current!.showModal();
  reveal();
  setTime(0);
  setNotice('');
  const first=(video.current?.textTracks[0].cues?.[0] as VTTCue|undefined)?.text||'';
  setCaption(first);
  setShown(first);
  load(matchMedia('(max-width: 720px)').matches?light:hd);
 }
 function stop(){
  if(full&&document.fullscreenElement)void document.exitFullscreen().catch(()=>{});
  attempt.current++;
  const v=video.current!;
  v.pause();
  v.removeAttribute('src');
  v.load();
  window.clearTimeout(hide.current);
  setCaption('');
  setShown('');
  setPhase('closed');
 }
 function toggle(){
  const v=video.current!;
  if(phase==='failed')load(light,time);
  else if(v.paused)play();
  else v.pause();
  reveal();
 }
 useEffect(()=>{
  if(phase!=='loading')return;
  const timer=window.setTimeout(()=>{
   const v=video.current;
   if(!v||!dialog.current?.open)return;
   if(current.current===hd)load(light,v.currentTime);
   else {v.pause();setPhase('failed');}
  },current.current===hd?6000:15000);
  return ()=>window.clearTimeout(timer);
 },[phase,source]);
 useEffect(()=>{
  const t=video.current!.textTracks[0];
  function update(){
   const next=(t.activeCues?.[0] as VTTCue|undefined)?.text||'';
   setCaption(next);
   if(next)setShown(next);
  }
  t.mode='hidden';
  t.addEventListener('cuechange',update);
  return ()=>{t.removeEventListener('cuechange',update);window.clearTimeout(hide.current);};
 },[]);
 const playing=phase==='playing';
 const controls=visible||!playing;
 const showWords=!!(words&&caption&&phase!=='loading'&&phase!=='failed');
 return <>
  <Previews open={open} playing={phase!=='closed'}/>
  <dialog ref={dialog} aria-label="The Universe film" onClose={stop}
   onPointerMove={reveal} onKeyDown={e=>{
    reveal();
    if(e.key===' '&&e.target===e.currentTarget){e.preventDefault();toggle();}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     if((e.target as Element).tagName==='INPUT')return;
     video.current!.currentTime=Math.max(0,Math.min(214,time+(e.key==='ArrowRight'?5:-5)));
    }
   }} data-ui={controls}>
   <div className="cinema">
   <video ref={video} playsInline muted preload="none" aria-label="The Universe" onClick={()=>{if(!controls||phase==='loading')reveal();else toggle();}}
    onPlaying={()=>{setPhase('playing');reveal();}}
    onWaiting={e=>{if(!e.currentTarget.paused)setPhase('loading');}}
    onPause={e=>{if(dialog.current?.open&&!e.currentTarget.ended&&!e.currentTarget.error)setPhase(p=>p==='failed'?p:'paused');}}
    onTimeUpdate={e=>setTime(e.currentTarget.currentTime)}
    onEnded={()=>setPhase('ended')}
    onError={()=>{if(dialog.current?.open&&video.current?.error){
     if(current.current===hd)load(light,time);else setPhase('failed');
    }}}>
    <track kind="captions" label="English" srcLang="en" src="/theuniverse/home.vtt"
     onError={()=>setTrackFailed(true)} onLoad={()=>setTrackFailed(false)}/>
   </video>
   <div className="film-words" data-on={showWords} aria-hidden={!showWords}><p>{shown}</p></div>
   <output className="film-message">
    {notice|| (phase==='loading'&&<span>{source===light?'Loading film · 720p':'Loading film…'}</span>)}
    {phase==='failed'&&<><button onClick={toggle}>Try again</button><a download href={light}>Download film</a></>}
    {phase==='ended'&&<button onClick={toggle}>Replay film</button>}
   </output>
   <button className="close-film" onClick={()=>dialog.current?.close()}>Close</button>
   <div className="transport">
    <button onClick={toggle} disabled={phase==='loading'}>{playing?'Pause':'Play'}</button>
    <span>{clock(time)}</span>
    <input type="range" aria-label="Film position" min="0" max="214" step=".1" value={time}
     onChange={e=>{video.current!.currentTime=e.target.valueAsNumber;setTime(e.target.valueAsNumber);reveal();}}/>
    <span>3:34</span>
    {trackFailed?<a download href="/theuniverse/home.vtt">Text</a>:
     <button aria-label="Subtitles" aria-pressed={words} onClick={()=>setWords(!words)}>CC</button>}
    {canExpand&&<button className="expand" onClick={()=>{
     const action=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
     action.catch(()=>{setCanExpand(false);setNotice('Full screen unavailable');window.setTimeout(()=>setNotice(''),2200);});
    }}>{full?'Exit full screen':'Full screen'}</button>}
   </div>
   </div>
  </dialog>
 </>;
}
