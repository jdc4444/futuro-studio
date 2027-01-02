'use client';
import {useEffect,useRef} from 'react';
import {playWhenAllowed} from '../pilot/autoplay';

// A silent loop that loads as it comes near and plays only while on screen; with reduced motion the still stays.
export function Loop({name,eager=false}:{name:string;eager?:boolean}){
 const video=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
  const film=video.current;
  if(!film)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false;
  const wanted=()=>visible&&!reduced.matches&&!document.hidden;
  const sync=()=>{if(wanted()){film.muted=true;playWhenAllowed(film,wanted);}else film.pause();};
  const near=new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!reduced.matches)film.preload='auto';},{rootMargin:'100% 0px'});
  const seen=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.05});
  near.observe(film);seen.observe(film);
  reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  return()=>{near.disconnect();seen.disconnect();reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);film.pause();};
 },[]);
 const src=name==='approach'?'/theuniverse/approach':'/instruments/media/'+name;
 return <video ref={video} src={src+'.mp4'} poster={src+'.jpg'}
  muted loop playsInline preload={eager?'auto':'none'} aria-hidden="true"/>;
}
