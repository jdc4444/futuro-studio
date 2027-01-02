'use client';
import {useCallback,useEffect,useRef,useState} from 'react';

const scenes=[
 {name:'Milky Way',src:'/instruments/media/milky-way',start:9},
 {name:'Carina',src:'/theuniverse/carina.jpg',start:18},
 {name:'Mars',src:'/theuniverse/mars.png',start:10},
 {name:'Jupiter',src:'/theuniverse/jupiter.png',start:10},
 {name:'Saturn',src:'/theuniverse/ice.png',start:8},
];
const instruments='/instruments/';
const details='/universe/';

const clamp=(v:number,min=0,max=100)=>Math.min(max,Math.max(min,v));

function Preview({index}:{index:number}){
 const scene=scenes[index];
 const [rings,setRings]=useState(false);
 const src=rings?'/theuniverse/rings':scene.src;
 const still=/\.(jpg|png)$/.test(src);
 const video=useRef<HTMLVideoElement>(null);
 const [position,setPosition]=useState(scene.start);
 const [offset,setOffset]=useState({x:0,y:0});
 const [above,setAbove]=useState(false);
 const [hint,setHint]=useState(true);
 const [failed,setFailed]=useState(false);
 const target=useRef(position);
 const lastTap=useRef(0);
 const drag=useRef<{x:number;y:number;start:number;left:number;top:number}|null>(null);
 const seek=useCallback(()=>{
  const v=video.current;
  if(!v||!Number.isFinite(v.duration)||v.seeking)return;
  const t=target.current/100*(v.duration-(rings?1/15:1/30));
  if(Math.abs(v.currentTime-t)>.015)v.currentTime=t;
 },[rings]);
 useEffect(seek,[seek]);
 function move(amount:number){
  setHint(false);
  target.current=clamp(amount);
  setPosition(target.current);
  seek();
 }
 const zoom=1+position/100*(index===1?2.5:1.4);
 const limit=50*(zoom-1);
 return <>
  <div className="journey" data-view={scene.name}
   onPointerDown={e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current={x:e.clientX,y:e.clientY,start:position,left:offset.x,top:offset.y};
   }}
   onLostPointerCapture={()=>{drag.current=null;}}
   onPointerMove={e=>{
    const d=drag.current;
    if(!d||!e.isPrimary)return;
    const dx=(e.clientX-d.x)*100/e.currentTarget.clientWidth;
    if(still){
     setHint(false);
     setOffset({x:clamp(d.left+dx,-limit,limit),y:clamp(d.top+(e.clientY-d.y)*100/e.currentTarget.clientHeight,-limit,limit)});
    }else move(d.start+1.5*dx);
   }}
   onPointerUp={e=>{
    if(!still||!drag.current||Math.hypot(e.clientX-drag.current.x,e.clientY-drag.current.y)>6)return;
    if(lastTap.current&&e.timeStamp-lastTap.current<350){
     move(position>40?scene.start:75);setOffset({x:0,y:0});lastTap.current=0;
    }else lastTap.current=e.timeStamp;
   }}
   onWheel={e=>move(target.current+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*.045)}>
   {still?<div className="closeup" style={{backgroundImage:'url('+(above?'/theuniverse/spot.png':scene.src)+')',transform:'translate('+clamp(offset.x,-limit,limit)+'%,'+clamp(offset.y,-limit,limit)+'%) scale('+zoom+')'}}/>:
    <video aria-hidden="true" ref={video} muted playsInline preload="auto"
     src={src+'.mp4'} poster={src+'.jpg'} onLoadedMetadata={seek} onSeeked={seek}
     onError={()=>setFailed(true)}/>}
   <input className="flight-input" type="range" aria-label={scene.name+(still?' zoom':' flight')} value={position} min="0" max="100" step="1" onChange={e=>move(e.target.valueAsNumber)}/>
  </div>
  {index===4&&<button className="altitude" onClick={()=>{
   setRings(!rings);setOffset({x:0,y:0});move(rings?8:5);setHint(!rings);
  }}>{rings?'A closer view':'Approach the rings'}</button>}
  {index===3&&<button className="altitude" onClick={()=>{setAbove(!above);setOffset({x:0,y:0});move(above?10:5);}}>{above?'Enter the clouds':'See the Great Red Spot'}</button>}
  {(hint||failed)&&<p className="gesture">{failed?'Preview unavailable':<>Drag to explore{still&&<span> · <span className="touch-help">Tap twice</span><span className="mouse-help">Scroll</span> to zoom</span>}</>}</p>}
 </>;
}
export function Previews({open}:{open:()=>void}){
 const [index,setIndex]=useState(0);
 return <>
  <Preview key={index} index={index}/>
  <h1><a href={instruments}>The Universe by Futuro</a></h1>
  <a className="coming" href={details}>Interactive version coming soon</a>
  <form className="launch-film" action="/theuniverse/home.mp4" onSubmit={e=>{e.preventDefault();open();}}>
   <button type="submit">Play film <span>3:34</span></button>
  </form>
  <nav aria-label="Previews">{scenes.map((s,i)=>
   <button key={s.name} onClick={()=>setIndex(i)} aria-pressed={i===index}>{s.name}</button>
  )}</nav>
  {index===1&&<p className="image-source"><a href="https://esawebb.org/images/weic2205a/">NASA, ESA, CSA, and STScI</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>}
  {index===2&&<p className="image-source">Mars · NASA/JPL/GSFC, Ames, USGS</p>}
  {index===4&&<p className="image-source">Simulated ring ice · Voyager 2</p>}
  {index===3&&<p className="image-source">Simulated clouds · Hubble OPAL, NASA/ESA/STScI</p>}
 </>;
}
