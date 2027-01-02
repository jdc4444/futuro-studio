import {drift as cameraDrift} from './drift.js';
// Jupiter. Model and shaders adapted from the Universe Atlas.
// OPAL map credit NASA, ESA, STScI. Cross-correlation data from two 2025 passes.
const drift={"2025":{"seconds":33894,"south":-65,"rows":[null,[0.291,0.126,16],[0.412,0.042,14],null,null,[0.082,0.113,12],[-0.201,0.031,14],[-0.271,0.061,14],[-0.303,0.107,14],null,null,null,null,null,[0.445,0.091,9],[-0.029,0.075,16],[-0.393,0.088,17],[-0.496,0.104,15],[-0.357,0.143,11],[0.238,0.067,9],[0.719,0.091,15],[1.256,0.097,15],[1.389,0.128,16],[0.66,0.088,18],[0.246,0.048,18],[-0.021,0.093,16],[0.029,0.041,12],[0.573,0.143,12],[1.182,0.199,12],[1.497,0.079,16],[1.038,0.161,12],[0.106,0.094,15],[-0.501,0.312,16],[-0.475,0.232,14],[-0.16,0.098,16],[0.578,0.211,16],[1.178,0.362,14],[0.945,0.121,17],[0.978,0.063,14],[0.999,0.064,14],[0.772,0.085,11],[0.346,0.088,12],[-0.056,0.065,15],[-0.486,0.097,16],[-0.931,0.106,17],[-1.629,0.272,15],[-1.985,0.124,14],[-1.215,0.215,12],[-0.668,0.228,15],[-0.128,0.127,18],[0.287,0.085,17],[0.639,0.055,15],[0.798,0.162,14],[1.073,0.073,14],[1.465,0.083,16],[2.137,0.1,14],[3.042,0.191,14],[3.588,0.099,16],[3.722,0.154,15],[3.416,0.196,15],[2.74,0.203,10],[2.44,0.125,11],[2.16,0.072,13],[2.042,0.127,12],[2.011,0.147,11],[1.9,0.215,10],[2.157,0.241,9],[2.178,0.122,9],[2.348,0.083,10],[2.62,0.18,10],[2.873,0.105,10],[3.051,0.213,10],null,[3.15,0.152,15],[2.972,0.271,14],[2.568,0.211,15],[1.954,0.171,12],[1.207,0.207,12],[0.64,0.097,17],[0.223,0.065,18],[-0.072,0.074,17],[-0.34,0.125,16],[-0.628,0.062,18],[-0.547,0.112,16],[-0.126,0.113,11],[0.531,0.059,9],null,null,null,[4.375,0.038,13],null,null,[1.616,0.117,13],[1.065,0.078,17],[0.498,0.21,10],null,null,null,[-0.111,0.096,13],[0.731,0.148,16],[1.238,0.065,17],[0.983,0.154,14],[0.429,0.152,9],[-0.081,0.084,15],[-0.365,0.077,14],[-0.415,0.089,16],[-0.139,0.049,17],[0.325,0.124,17],[0.691,0.121,17],[0.183,0.057,15],[0.012,0.088,17],[0.223,0.102,17],[0.73,0.114,17],[0.344,0.109,12],[-0.039,0.08,9],[-0.179,0.068,14],[-0.208,0.083,12],[-0.283,0.034,13],[-0.259,0.098,16],[-0.003,0.143,17],[0.411,0.136,16],[0.957,0.182,16],[0.509,0.052,11],[-0.055,0.098,10],[-0.231,0.095,12],[-0.37,0.114,14],[-0.332,0.121,16],[-0.328,0.081,18],[-0.171,0.169,17],[0.457,0.284,9],null]}};
// East-positive pattern drift across a pair of processed mosaics. Each
// longitude was imaged at a different time, so the velocity is a model
// based on the separation of the two F631N acquisition midpoints.
const rad = Math.PI / 180;

function beltDrift(visit, latitude) {
  if (!visit || !["2017a", "2017b", "2025a", "2025b"].includes(visit.id) || !Number.isFinite(latitude) || latitude < -65 || latitude > 65) return null;
  const sample = drift[visit.id.slice(0, 4)];
  if (!sample || !Number.isFinite(latitude)) return null;
  const x = latitude - sample.south;
  const rows = sample.rows;
  let a = Math.floor(x + 1e-9),
    b = Math.ceil(x - 1e-9);
  while (x - a < 2 && !rows[a]) a--;
  while (b - x < 2 && !rows[b]) b++;
  const left = rows[a],
    right = rows[b];
  if (!left && !right) return null;
  // Interpolate only short gaps. Ease to illustrative circulation around
  // larger holes to avoid a velocity discontinuity while moving the marker.
  const across = left && right && b - a <= 3;
  const near = left && (!right || x - a <= b - x) ? a : b;
  const distance = Math.abs(x - near);
  const weight = across ? 1 : Math.max(0, 1 - distance);
  if (!weight) return null;
  const t = across && b > a ? (x - a) / (b - a) : 0;
  const mix = (k) =>
    across ? left[k] * (1 - t) + right[k] * t : rows[near][k];
  return {
    degrees: mix(0),
    scatter: mix(1),
    sectors: across ? Math.min(left[2], right[2]) : rows[near][2],
    interpolated: distance > 1e-8,
    weight,
    seconds: sample.seconds,
    rate: (mix(0) * rad) / sample.seconds,
  };
}

// Columns of the tangent frame in planetary coordinates, matching the
// orbital shader's ordered rotation about the east and polar axes.
function siteFrame([lon, lat] = [0, 0]) {
  const a = Math.sin(lon),
    b = Math.cos(lon),
    s = Math.sin(lat),
    c = Math.cos(lat);
  return [b, 0, -a, -s * a, c, -s * b, c * a, s, c * b];
}
function weatherField() {
  let x = 1234567;
  const field = Uint8Array.from({ length: 512 * 512 }, () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    return x >>> 24;
  });
  return field;
}
function uploadWeather(gl, unit, field = weatherField()) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, texture);
  gl.texImage3D(
    gl.TEXTURE_3D,
    0,
    gl.R8,
    64,
    64,
    64,
    0,
    gl.RED,
    gl.UNSIGNED_BYTE,
    field,
  );
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.activeTexture(gl.TEXTURE0);
  return texture;
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hubbleJupiter={center:[38.15,-23.15],id:"2025a"};
// Ellipse fitted to the historical atlas, in lengths on the unit
// sphere projected onto the storm's tangent plane. The real oval drifts.
// A slower interior and counterclockwise fast collar are illustrative,
// not an inference of velocities from a single color image.
const redSpot = {
  center: hubbleJupiter.center,
  axes: [0.119, 0.081],
  speed: 0.18, // km/s at the north and south tips
};
const stormBasis = siteFrame(redSpot.center.map((v) => (v * Math.PI) / 180));
function spotFlow(frame, radius, seconds) {
  const [a, b] = redSpot.axes;
  const dot = (i, j) =>
    stormBasis[i] * frame[j] +
    stormBasis[i + 1] * frame[j + 1] +
    stormBasis[i + 2] * frame[j + 2];
  const x = dot(0, 6) / a,
    y = dot(3, 6) / b,
    z = dot(6, 6);
  const r = Math.hypot(x, y);
  if (z <= 0 || r >= 1.6) return null;
  const k = clamp((r - 1) / 0.6, 0, 1);
  const weight = 1 - k * k * (3 - 2 * k);
  const omega = redSpot.speed / (a * radius);
  // Derivative along the projected ellipse, lifted onto the sphere.
  const dx = -a * y,
    dy = b * x,
    dz = -(a * x * dx + b * y * dy) / z;
  const speed = (i) =>
    radius * omega * (dx * dot(0, i) + dy * dot(3, i) + dz * dot(6, i));
  const angle = omega * seconds,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const u = a * (c * x + s * y),
    v = b * (c * y - s * x);
  const w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
  const shift = [0, 1, 2].map(
    (j) =>
      radius *
      ((u - a * x) * stormBasis[j] +
        (v - b * y) * stormBasis[3 + j] +
        (w - z) * stormBasis[6 + j]),
  );
  return { weight, east: speed(0), north: speed(3), shift };
}
function cloudWind(model, seconds = 0) {
  const latitude = model.landing?.[1] ?? 0;
  const belt = Math.cos(12 * latitude + model.seed * 2.3);
  const illustration =
    (model.giantMap === "jupiter" ? Math.tanh(9 * belt) : belt < 0 ? -1 : 1) *
    (0.058 + 0.075 * Math.abs(belt)) *
    (model.climate === 5 ? 1.4 : 1);
  const meridional = 0.014 * Math.sin(model.seed * 19 + latitude);
  const frame = siteFrame(model.landing);
  const radius = model.radius * 0.001;
  const pattern = model.giantMap === "jupiter" && hubbleJupiter ? beltDrift(hubbleJupiter, latitude * 180 / Math.PI) : null;
  const parallel = radius * Math.cos(latitude);
  const zonal = pattern ? illustration * (1 - pattern.weight) + pattern.rate * parallel * pattern.weight : illustration;
  const jetRate = pattern ? zonal / radius * (1 + pattern.weight * (radius / parallel - 1)) : zonal / radius;
  const spot =
    model.giantMap === "jupiter" ? spotFlow(frame, radius, seconds) : null;
  const weight = spot?.weight ?? 0;
  const east = zonal * (1 - weight) + (spot?.east ?? 0) * weight;
  const north = meridional * (1 - weight) + (spot?.north ?? 0) * weight;
  return { frame, radius, spot, weight, zonal, meridional, east, north, pattern, jetRate };
}
// These are illustrative zonal winds, not observed weather. Advect the
// planet-fixed field using local east, north and up speeds in km/s. Compute
// each octave's texture displacement independently in double precision.
// Every 64 texels wraps exactly, even for non-integral frequency ratios.
function cloudFlow(model, seconds, offsets = new Float32Array(30)) {
  const { frame, radius, spot, weight, zonal, meridional, east, north, jetRate } =
    cloudWind(model, seconds);
  const rise = 0.009 + 0.007 * model.seed;
  const frequencies = [
    0.61,
    0.87,
    1,
    2.13,
    4.41,
    9.17,
    13.1,
    13.1 * 2.36,
    13.1 * 5.93,
    13.1 * 14.8,
  ];
  // The turbulence field lives in planet coordinates. Combine the large
  // radial offset and wind in double precision before reducing each octave.
  const seed = (model.gasSeed ?? model.seed) % 1;
  const datum = [17, 31, 47].map(
    (v, j) => frame[6 + j] * model.radius * 0.00034 + v * seed,
  );
  for (let j = 0; j < 3; j++) {
    const background =
      -seconds * (zonal * frame[j] + meridional * frame[3 + j]);
    datum[j] +=
      0.34 * (background * (1 - weight) + (spot?.shift[j] ?? 0) * weight);
  }
  for (let i = 0; i < frequencies.length; i++) {
    const lift = rise * (1 + 0.14 * Math.sin(i * 2.1));
    for (let j = 0; j < 3; j++) {
      const rate = lift * (0.34 * frame[6 + j] + (j === 0 ? 0.28 * 0.37 : 0));
      offsets[3 * i + j] = ((datum[j] - seconds * rate) * frequencies[i]) % 64;
    }
  }
  return {
    offsets,
    east,
    north,
    rise,
    shear: 0.48 * Math.sin(seconds * 0.026) + 0.22 * Math.sin(seconds * 0.071),
    twist: 0.26 * Math.sin(seconds * 0.051),
    jet: jetRate * seconds,
    spotWeight: weight,
    turn: (seconds * redSpot.speed) / (redSpot.axes[0] * radius),
  };
}

// Atlas 17 • OPAL 2025a, 11 December 2025. NASA / ESA / STScI.
// The projected cloud tops come from Hubble. The velocity field, small-scale
// turbulence and volumetric structures below its resolution are modeled.
export async function mount(canvas,signal){
 const load=async url=>{
   const response=await fetch(url,{signal});
   if(!response.ok)throw new Error('Jupiter data unavailable');
   return response;
 };
 const [fragment,bitmap]=await Promise.all([
   load(new URL('./jupiter-cloud.frag',import.meta.url)).then(r=>r.text()),
   load(new URL('./jupiter-opal.webp',import.meta.url)).then(r=>r.blob()).then(b=>createImageBitmap(b))
 ]);
 if(signal.aborted){bitmap.close();signal.throwIfAborted()}
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
 if(!gl){bitmap.close();throw new Error('WebGL2 required')}
 const program=gl.createProgram();
 const events=new AbortController();
 let raf,weather,map,disposed=false;
 function cleanup(){
   if(disposed)return;
   disposed=true;events.abort();cancelAnimationFrame(raf);
   signal.removeEventListener('abort',cleanup);
   gl.deleteProgram(program);gl.deleteTexture(map??null);gl.deleteTexture(weather??null);
   bitmap.close();
 }
 signal.addEventListener('abort',cleanup,{once:true});
 try{
   function attach(type,source){
     const shader=gl.createShader(type);
     gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader);
     if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
   }
   attach(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}');
   attach(gl.FRAGMENT_SHADER,fragment);
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);
   const u=Object.fromEntries(['mosaic','turbulence','resolution','exoFrame','stormBasis','h','advection[0]','gust','stormTurn','look'].map(k=>[k,gl.getUniformLocation(program,k)]));
   weather=uploadWeather(gl,1);
   map=gl.createTexture();
   gl.bindTexture(gl.TEXTURE_2D,map);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
   bitmap.close();
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.generateMipmap(gl.TEXTURE_2D);
   gl.uniform1i(u.turbulence,1);gl.uniform1i(u.mosaic,0);
   gl.uniformMatrix3fv(u.stormBasis,false,stormBasis);
   const model={landing:redSpot.center.map(x=>x*rad),radius:69910000,seed:.42,giantMap:'jupiter',climate:4};
   const points=new Map(),options={signal:events.signal};
   const on=(name,fn)=>canvas.addEventListener(name,fn,{...options,passive:false});
   const low=Math.log(2.1),high=Math.log(340000);
   let target=Math.log(61000),logH=target;
   let lon=model.landing[0],lat=model.landing[1],yaw=0,tilt=0;
   function zoom(amount){target=clamp(target+amount,low,high)}
   function drag(dx,dy){

     const scale=Math.exp(logH)/69910,weight=1/(1+scale*160);
     const unit=1/Math.max(1,canvas.clientHeight);
     lon-=dx*unit*Math.min(scale,2)/Math.max(.25,Math.cos(lat));
     lat=clamp(lat+dy*unit*Math.min(scale,2),-1.56,1.56);
     yaw-=dx*unit*weight*2.7;
     tilt=clamp(tilt-dy*unit*weight*1.4,-.85,.85);
   }
   on('wheel',e=>{e.preventDefault();zoom(clamp(e.deltaY*(e.deltaMode?16:1)*.0027,-1.4,1.4))});
   on('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e)});
   for(const name of ['pointercancel','pointerup','lostpointercapture'])on(name,e=>points.delete(e.pointerId));
   on('pointermove',e=>{
     const old=points.get(e.pointerId);if(!old)return;
     if(points.size===2){
       const other=[...points.values()].find(p=>p.pointerId!==e.pointerId);
       const distance=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
       zoom(Math.log(distance(old)/distance(e))*2.3);
     }else drag(e.clientX-old.clientX,e.clientY-old.clientY);
     points.set(e.pointerId,e);
   });
   on('keydown',e=>{
     const actions={'+':()=>zoom(-.68),'=':()=>zoom(-.68),'-':()=>zoom(.68),
       ArrowLeft:()=>drag(36,0),ArrowRight:()=>drag(-36,0),ArrowUp:()=>drag(0,36),ArrowDown:()=>drag(0,-36)};
     if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
   });
   let previous=performance.now(),clock=0,quality=1;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const offsets=new Float32Array(30);
   function draw(now){
     if(disposed||gl.isContextLost())return;
     if(document.hidden||document.querySelector("dialog[open][data-ui]")){
       previous=now;raf=requestAnimationFrame(draw);return;
     }
     const dt=clamp((now-previous)*.001,0,.1);previous=now;

     logH+=(target-logH)*(1-Math.exp(-dt*7));
     const altitude=Math.exp(logH);
     const close=clamp((5.3-logH)/4,0,1),ease=close*close*(3-2*close);
     const width=canvas.clientWidth||1,height=canvas.clientHeight||1;
     // Limit fragment cost as more of the ray crosses the volume.
     if(dt>.044)quality=Math.max(.58,quality-.04);
     else if(dt<.023)quality=Math.min(1,quality+.005);
     const budget=480000+840000*clamp((altitude-55)/170,0,1)
       +1130000*clamp((altitude-18000)/16000,0,1);
     const scale=Math.min(devicePixelRatio,Math.sqrt(Math.round(budget/120000)*120000/(width*height))*Math.round(quality*10)/10);
     const w=Math.max(1,Math.round(width*scale)),v=Math.max(1,Math.round(height*scale));
     if(w!==canvas.width||v!==canvas.height){canvas.width=w;canvas.height=v}
     gl.viewport(0,0,w,v);
     model.landing[0]=lon;model.landing[1]=lat;
     if(!reduced.matches)clock+=dt*(1.9+Math.min(1150,altitude*.058));
     const flow=cloudFlow(model,clock,offsets);
     gl.uniform2f(u.resolution,w,v);
     gl.uniform2f(u.look,clamp(Math.PI/2-ease*1.325+tilt,.03,Math.PI/2),yaw);
     gl.uniform1f(u.h,altitude);
     gl.uniformMatrix3fv(u.exoFrame,false,siteFrame(model.landing));
     gl.uniform3fv(u['advection[0]'],offsets);
     gl.uniform3f(u.gust,flow.shear,flow.twist,flow.jet);
     gl.uniform1f(u.stormTurn,flow.turn);
     gl.drawArrays(gl.TRIANGLES,0,3);
     raf=requestAnimationFrame(draw);
   }
   cameraDrift(canvas,signal,(t,dt,dx,dy)=>{
     lon+=.007*dt*Math.cos(t*.065)+.13*dx;
     lat+=.001*dt*Math.cos(t*.1)-.08*dy;
     target-=.014*dt*Math.cos(t*.059);
   });
   draw(previous);
   return cleanup;
 }catch(error){cleanup();throw error}
}
