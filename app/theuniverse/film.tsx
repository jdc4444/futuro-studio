'use client';
import {useRef,useState} from 'react';

// The static Pages build serves each route as a separate document.
const about='/universe/';
export function Film(){
 const player=useRef<HTMLVideoElement>(null);
 const [started,setStarted]=useState(false);
 const [error,setError]=useState(false);
 const [captionsFailed,setCaptionsFailed]=useState(false);
 function play(){
  const video=player.current;
  if(!video)return;
  if(video.error)video.load();
  setError(false);
  video.play().catch((reason:DOMException)=>{
   if(reason.name!=='AbortError')setError(true);
  });
 }
 return <>
  <video ref={player} aria-label="The Universe, a silent film by Futuro" controls playsInline
   preload="metadata" poster="/instruments/media/the-universe.jpg" src="/theuniverse/film.mp4"
   onPlaying={()=>{
    if(!started)player.current?.focus({preventScroll:true});
    setStarted(true);
    setError(false);
   }}
   onError={()=>setError(true)}>
   <track default kind="captions" label="English" srcLang="en" src="/theuniverse/english.vtt"
    onError={()=>setCaptionsFailed(true)} onLoad={()=>setCaptionsFailed(false)}/>
   Your browser does not support HTML video.
  </video>
  {(!started||error)&&<div className="film-cover" ref={cover=>{if(cover)cover.hidden=false;}} hidden>
   <a className="film-about" href={about}>About the film</a>
   <button type="button" onClick={play} aria-label={error?'Retry playback':'Play The Universe'}>
    <span className="film-title">The Universe</span>
    <span className="film-play"><svg aria-hidden="true" viewBox="0 0 14 16"><path fill="currentColor" d="M1 1l12 7-12 7z"/></svg>
     {error?'Try again':'Play film'} <span>5:19</span>
    </span>
   </button>
   {error&&<a className="film-fallback" download href="/theuniverse/film.mp4">Download the film</a>}
  </div>}
  {captionsFailed&&<a className="film-transcript" download href="/theuniverse/english.vtt">Subtitles unavailable · Download text</a>}
 </>;
}
