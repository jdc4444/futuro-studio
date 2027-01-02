import {drift} from './drift.js';
// Carina, an illustrative volume in model coordinates. No survey imagery.
// The 160³ RG8 grid stores sqrt(dust density / 9) and direct illumination.
// Tilted turbulent fronts and tapered pillars were sampled in 3D. Integrating
// density toward the hot cluster gives the illumination via Beer–Lambert.
// A second, live integration is required for every ray through that grid.
const quad = `#version 300 es
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const stars = `#version 300 es
precision highp float;
layout(location=0) in vec4 star;
uniform mat3 basis;
uniform vec3 eye;
uniform vec2 size;
uniform float focus;
out float brightness,diameter,temperature,distanceToStar;
void main(){
 vec3 p=transpose(basis)*(star.xyz-eye);
 distanceToStar=length(p);
 gl_Position=vec4(p.xy/vec2(size.x/size.y,1.)*focus,0.,-p.z);
 brightness=star.w*min(3.,2.4/(.3+distanceToStar));
 diameter=clamp(size.y*.064*sqrt(brightness),3.,125.);
 gl_PointSize=diameter;
 temperature=fract(float(gl_VertexID)*.618033989);
}`;
const light = `#version 300 es
precision highp float;
in float brightness,diameter,temperature,distanceToStar;
out vec4 color;
void main(){
 vec2 p=gl_PointCoord-.5;
 float r=length(p),d=diameter*r;
 float g=brightness*(7.*exp(-d*d/(.43+brightness*.46))+
   .072*exp(-r*13.)+.001*exp(-r*3.));
 if(brightness>.87){
   vec2 a=abs(p);
   g+=.09*brightness*(exp(-a.x*diameter-9.*a.y)+exp(-a.y*diameter-9.*a.x));
 }
 if(g<.00002||r>.49)discard;
 vec3 tint=mix(vec3(.57,.78,1.),vec3(1.,.59,.32),smoothstep(.32,.95,temperature));
 gl_FragDepth=1./(1.+sqrt(g));
 color=vec4(sqrt(min(tint*g*.25,vec3(1.))),min(distanceToStar/8.,1.));
}`;
const cloud = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
uniform mat3 basis;
uniform vec3 eye;
uniform vec2 size;
uniform float focus;
uniform sampler2D lights;
uniform sampler3D field;
uniform sampler3D detail;
uniform int steps;
out vec4 color;
float hash(vec2 p){
 uvec2 k=uvec2(p);
 uint v=(k.x*48611u+k.y)*747796405u+2891336453u;
 uint m=((v>>((v>>28u)+4u))^v)*277803737u;
 return float((m>>22u)^m)/4294967296.;
}
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec3 ray=basis*normalize(vec3((gl_FragCoord.xy-.5*size)*2./size.y,-focus));
 vec4 star=texture(lights,uv);
 vec3 stellar=star.rgb*star.rgb*4.;
 float starDepth=star.a*8.;
 vec3 lo=(-vec3(1.)-eye)/ray,hi=(vec3(1.)-eye)/ray;
 vec3 entry=min(lo,hi),exitAt=max(lo,hi);
 float a=max(0.,max(entry.x,max(entry.y,entry.z)));
 float b=min(exitAt.x,min(exitAt.y,exitAt.z));
 float dt=(b-a)/float(steps);
 vec3 T=vec3(1.),L=vec3(0.);
 float jitter=hash(gl_FragCoord.xy);
 float phase=dot(ray,normalize(vec3(.18,1.,-.38)));
 float scatter=.65/pow(1.17-.82*phase,1.5);
 if(b>a)for(int i=0;i<192;i++){
  if(i>=steps||T.r<.008)break;
  float t=a+(float(i)+jitter)*dt;
  if(t>starDepth){L+=stellar*T;stellar=vec3(0.);starDepth=100.;}
  vec3 p=eye+ray*t;
  vec3 u=p*.5+.5;
  vec3 w=texture(detail,.27*p).rgb-.5;
  vec3 v=texture(detail,p*.96+w*.047).rgb-.5;
  vec3 q=texture(detail,2.86*p+v*.068+w*.14).rgb-.5;
  vec2 medium=texture(field,u+.027*w+.012*v+.005*q).rg;
  float sunlight=medium.g;
  float n=w.x*1.32+v.z*.92+q.x*.56;
  float densityShift=n+.49*w.y;
  float filament=exp(-abs(densityShift)*15.);
  float rho=medium.r*medium.r*9.*exp(n*2.62)*(.43+filament*2.42);
  float edge=clamp((.99-max(max(abs(p.x),abs(p.y)),abs(p.z)))*4.,0.,1.);
  float haze=.13*edge*edge*exp(1.85*w.z+v.y+.25*q.y)*(.4+filament*.6);
  vec3 fromBlue=p-vec3(.18,.38,-.39),fromGold=p-vec3(-.36,.08,.27);
  float blue=.07/(.021+dot(fromBlue,fromBlue));
  float gold=.045/(.012+dot(fromGold,fromGold));
  vec3 diffuse=vec3(.055,.41,1.2)*(.37+blue)*haze*(.4+sunlight)*scatter;
  vec3 rim=mix(vec3(.42,.05,.04),vec3(1.76,.86,.32),sunlight*sunlight);
  vec3 reflected=rim*sunlight*(.37+.51*scatter+gold)*(.65+filament*1.6)+vec3(.004,.0015,.0025);
  reflected+=vec3(.1,.37,.61)*blue*sunlight;
  vec3 extinction=(rho*vec3(8.,10.,13.)+haze)*dt;
  vec3 transmission=exp(-extinction);
  vec3 source=reflected*rho*8.+diffuse+vec3(.39,.089,.05)*gold*haze;
  L+=T*source*dt*(1.-transmission)/max(extinction,vec3(.000001));
  T*=transmission;
 }
 L+=T*(stellar+vec3(.0007,.001,.005));
 L=pow(1.-exp(-max(L,vec3(0.))*1.32),vec3(.5));
 color=vec4(L+(jitter-.5)/255.,1.);
}`;

export async function mount(canvas,signal){
 const response=await fetch(new URL('./carina-field.bin',import.meta.url),{signal});
 if(!response.ok)throw Error('Could not load the nebula');
 const field=new Uint8Array(await response.arrayBuffer());
 if(field.length!==160**3*2)throw Error('Incomplete cloud volume');
 if(signal.aborted)return ()=>{};
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
 if(!gl)throw Error('WebGL 2 is required');
 const clean=[];
 function own(item,dispose){clean.push(()=>dispose.call(gl,item));return item}
 function shader(type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
 }
 function program(vertex,fragment){
  const p=own(gl.createProgram(),gl.deleteProgram);
  for(const s of [shader(gl.VERTEX_SHADER,vertex),shader(gl.FRAGMENT_SHADER,fragment)]){
   gl.attachShader(p,s);gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
 }
 const points=program(stars,light),gas=program(quad,cloud);
 let seed=1337;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function texture(unit,target){
  const tex=own(gl.createTexture(),gl.deleteTexture);
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,tex);
  gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  return tex;
 }
 const vol=gl.TEXTURE_3D;
 texture(1,vol);
 gl.texImage3D(vol,0,gl.RG8,160,160,160,0,gl.RG,gl.UNSIGNED_BYTE,field);
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(vol,a,gl.CLAMP_TO_EDGE);
 texture(2,vol);
 const noise=new Uint8Array(64**3*4);
 for(let i=0;i<noise.length;i++)noise[i]=rand()*256;
 gl.texImage3D(vol,0,gl.RGBA8,64,64,64,0,gl.RGBA,gl.UNSIGNED_BYTE,noise);
 const sky=texture(0,gl.TEXTURE_2D);
 const fb=own(gl.createFramebuffer(),gl.deleteFramebuffer);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,sky,0);
 const data=[.18,.38,-.39,2,-.36,.08,.27,1.25];
 for(let i=0;i<27000;i++){
  const d=i<2000?1.2:4;
  data.push((2*rand()-1)*d,(2*rand()-1)*d,(2*rand()-1)*d,.005+Math.pow(rand(),9)*.41+Math.pow(rand(),160)*1.5);
 }
 const depth=own(gl.createRenderbuffer(),gl.deleteRenderbuffer);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 const buffer=own(gl.createBuffer(),gl.deleteBuffer);
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
 gl.useProgram(gas);
 for(const [unit,key] of ['lights','field','detail'].entries())gl.uniform1i(gl.getUniformLocation(gas,key),unit);
 let yaw=0,pitch=0,radius=1.36,raf=0,timer=0,disposed=false;
 let allocatedWidth=0,allocatedHeight=0;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function render(moving){
  if(disposed)return;
  const rect=canvas.getBoundingClientRect();
  const ratio=Math.min(devicePixelRatio,Math.sqrt((moving==='drift'?730000:moving?280000:1650000)/Math.max(1,rect.width*rect.height)));
  const width=Math.max(1,Math.round(rect.width*ratio)),height=Math.max(1,Math.round(rect.height*ratio));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  gl.viewport(0,0,width,height);
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  const basis=[cy,0,-sy,-sy*sp,cp,-cy*sp,sy*cp,sp,cy*cp];
  const eye=basis.slice(6).map(x=>x*radius);
  function prepare(p){
   gl.useProgram(p);
   gl.uniformMatrix3fv(gl.getUniformLocation(p,'basis'),false,basis);
   gl.uniform3fv(gl.getUniformLocation(p,'eye'),eye);
   gl.uniform2f(gl.getUniformLocation(p,'size'),width,height);
   gl.uniform1f(gl.getUniformLocation(p,'focus'),2.36);
  }
  prepare(points);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  if(width!==allocatedWidth||height!==allocatedHeight){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height);
   allocatedWidth=width;allocatedHeight=height;
  }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enableVertexAttribArray(0);
  gl.drawArrays(gl.POINTS,0,data.length/4);
  gl.disable(gl.DEPTH_TEST);
  gl.disableVertexAttribArray(0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  prepare(gas);
  gl.uniform1i(gl.getUniformLocation(gas,'steps'),moving==='drift'?91:moving?54:164);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 function update(){
  if(!raf)raf=requestAnimationFrame(()=>{raf=0;render(true)});
  clearTimeout(timer);timer=setTimeout(()=>render(false),140);
 }
 function zoom(mult){radius=clamp(radius*mult,.035,3.15);update()}
 const touches=new Map();
 const saveTouch=event=>touches.set(event.pointerId,[event.clientX,event.clientY]);
 function span(){const [a,b]=touches.values();return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
 const previous=canvas.style.touchAction;
 canvas.style.touchAction='none';
 const listen=(name,fn)=>{canvas.addEventListener(name,fn,{passive:false});clean.push(()=>canvas.removeEventListener(name,fn))};
 listen('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);saveTouch(e)});
 listen('pointermove',e=>{
  const prev=touches.get(e.pointerId);if(!prev)return;
  if(touches.size===2){const s=span();saveTouch(e);zoom(s/span());return}
  const gain=3/Math.max(360,canvas.clientWidth);
  yaw-=(e.clientX-prev[0])*gain;
  pitch=clamp(pitch+(e.clientY-prev[1])*gain,-1.48,1.48);
  saveTouch(e);update();
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(event,e=>touches.delete(e.pointerId));
 listen('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode ? .05 : .0014),-.5,.5)))});
 listen('dblclick',()=>zoom(radius>.7 ? .27 : 4));
 listen('keydown',e=>{
  if(e.key==='ArrowLeft')yaw-=.12;
  else if(e.key==='ArrowRight')yaw+=.12;
  else if(e.key==='ArrowUp'||e.key==='+')zoom(.8);
  else if(e.key==='ArrowDown'||e.key==='-')zoom(1.25);
  else if(e.key==='Home'){yaw=pitch=0;radius=1.36}
  else return;
  e.preventDefault();update();
 });
 const resize=new ResizeObserver(update);resize.observe(canvas);
 function dispose(){
  if(disposed)return;
  disposed=true;clearTimeout(timer);cancelAnimationFrame(raf);resize.disconnect();
  signal.removeEventListener('abort',dispose);canvas.style.touchAction=previous;
  for(const fn of clean.reverse())fn();
 }
 signal.addEventListener('abort',dispose,{once:true});
 render(true);
 drift(canvas,signal,(t,dt,dx,dy)=>{
  yaw+=.010*dt*Math.cos(t*.069)+.17*dx;
  pitch+=.002*dt*Math.cos(t*.12)+.09*dy;
  radius-=.011*dt*Math.cos(t*.045);
  render('drift');
 },update);
 return dispose;
}
