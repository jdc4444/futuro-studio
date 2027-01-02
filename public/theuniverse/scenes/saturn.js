import {drift} from './drift.js';
// Frozen instant in the B ring. Each fragment has an orbital address in the
// Atlas model. Only the optical depth profile comes from an occultation.
import {makePieces, boost, SHADERS} from './saturn-engine.js';

const header = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
precision highp sampler2DArray;precision highp usampler2DArray;precision highp sampler3D;
`;
const plate = `
in vec2 vP;
out vec4 color;
uniform sampler2D light,through;
uniform mat3 rays;
uniform vec3 eye,sun;
uniform vec2 lens;
vec3 planet(vec3 d){
  // Oblate spheroid in equatorial radii, with a diffuse, banded cloud deck.
  vec3 scale=vec3(1.,1.,60268./54364.), p=eye*scale, v=d*scale;
  float b=dot(p,v),a=dot(v,v),disc=b*b-a*(dot(p,p)-1.);
  float coverage=smoothstep(-.5,.5,disc/max(fwidth(disc),1.e-6));
  if(coverage==0.||b>=0.) return vec3(0.);
  vec3 pt=p+v*((-b-sqrt(max(0.,disc)))/a),n=normalize(pt*scale);
  float lat=asin(clamp(n.z,-1.,1.)),mu=max(dot(n,sun),0.),view=max(-dot(n,d),0.);
  float bands=1.-.09*smoothstep(.08,.45,abs(lat))+.021*sin(44.*lat)+.008*sin(211.*lat)+.004*sin(437.*lat);
  return coverage*vec3(.6339,.5045,.3708)*bands*1.65*mu/(mu+view+.01);
}
void main(){
  vec3 d=normalize(rays*vec3((vP*2.-1.)*lens,1.));
  vec3 L=texture(light,vP).rgb+texture(through,vP).r*planet(d);
  color=vec4(pow(max(1.-exp(-L*1.35),vec3(0.)),vec3(1./2.2)),1.);
}`;
function compile(gl,vertex,fragment){
  const p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,header+src);
    gl.compileShader(shader);
    gl.attachShader(p,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||'Ring shaders unavailable');
  const u={};
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');
    u[k]=[gl.getUniformLocation(p,k),a.type];
  }
  return {p,u};
}

export async function mount(canvas,signal){
  const res=await fetch(new URL('./saturn-rings.bin',import.meta.url),{signal});
  if(!res.ok)throw Error('Ring data unavailable');
  const rings=new Float32Array(await res.arrayBuffer());
  if(rings.length!==6701*13*4)throw Error('Incomplete ring data');
  signal.throwIfAborted();
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL 2 required');
  const events=new AbortController(),options={signal:events.signal};
  const old=canvas.style.touchAction;
  let raf=0, observer, timer,disposed=false, pending=null;
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  const software=info&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  function dispose(){
    if(disposed)return;
    disposed=true;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    observer?.disconnect();
    signal.removeEventListener('abort',dispose);
    events.abort();
    canvas.style.touchAction=old;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  signal.addEventListener('abort',dispose,{once:true});
  try{
    if(!gl.getExtension('EXT_color_buffer_float')||!gl.getExtension('OES_texture_float_linear'))
      throw Error('Floating point textures required');
    gl.getExtension("EXT_float_blend");
    const prog=(v,f)=>compile(gl,v,f);
    const radius=60268000;
    const model=makePieces(gl,prog,{from:74000000,to:141000000,radius,flat:60268/54364,
      hue:[.6339,.5045,.3708],ringN:6701,rings,boost});
    const compositor=prog(SHADERS['full.vert'],plate);
    const id=model.choose(99450000,0,0,1);
    model.hold(id);
    const target=model.where(id,0);
    const sun=[.52,.8,Math.sqrt(1-.52**2-.8**2)];
    const fov=.41;
    let yaw=-.54,pitch=.21,range=target.radius*10;
    const fb=gl.createFramebuffer();
    let w=0,h=0,textures=[];
    function resize(){
      const x=canvas.clientWidth||1,y=canvas.clientHeight||1;
      const budget=software ? 290000 : matchMedia("(pointer:coarse)").matches ? 1350000 : 2600000;
      const scale=Math.min(window.devicePixelRatio||1,Math.sqrt(budget/(x*y)),2560/Math.max(x,y));
      const W=Math.max(2,2*Math.round(x*scale/2)),H=Math.max(2,2*Math.round(y*scale/2));
      if(w===W&&h===H)return;
      canvas.width=w=W;canvas.height=h=H;
      for(const name of ["one","two","whole","part"])model.loom.set(name,name==="part"?w/2:w,name==="part"?h/2:h);
      for(const tex of textures)gl.deleteTexture(tex.t);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.activeTexture(gl.TEXTURE0);
      const attachments=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1];
      textures=attachments.map(attachment=>{
        const t=gl.createTexture(),kind=gl.TEXTURE_2D;
        gl.bindTexture(kind,t);
        gl.texStorage2D(kind,1,gl.RGBA16F,w,h);
        gl.texParameteri(kind,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
        gl.texParameteri(kind,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,attachment,kind,t,0);
        return {kind,t};
      });
      gl.drawBuffers(attachments);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Ring lighting unavailable');
    }
    function draw(rest){
      if(disposed||gl.isContextLost())return;
      // Keep at most one expensive ring pass in flight. Coalesce input while
      // the previous frame is still rendering, keeping navigation responsive.
      if(pending){
        const status=gl.clientWaitSync(pending,0,0);
        if(status===gl.TIMEOUT_EXPIRED){
          if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw(rest)});
          return;
        }
        gl.deleteSync(pending);pending=null;
      }
      resize();
      const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(pitch),u=Math.cos(pitch);
      const dirs=[[-s,c,0],[-c*v,-s*v,u],[-c*u,-s*u,-v]];
      const eye=target.at.map((p,i)=>p-dirs[2][i]*range);
      model.look(fb,w,h,{eye,t:0,sun,lit:1/90,dirs,fov,aspect:[w/h,1],jit:[0,0],meter:9,rest});
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,w,h);
      gl.bindVertexArray(model.loom.none);
      model.loom.give(compositor,{light:textures[0],through:textures[1],eye:eye.map(x=>x/radius),sun,
        rays:new Float32Array(dirs.flat()),lens:[fov*w/h,fov]});
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      gl.flush();
    }
    function update(){
      if(disposed)return;
      if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw(false)});
      clearTimeout(timer);
      timer=setTimeout(()=>{if(!disposed)draw(true)},150);
    }
    const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
    const zoom=k=>{range=clamp(range*k,target.radius*1.55,650);update()};
    const pointers=new Map();
    const distance=()=>{const [a,b]=pointers.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
    canvas.style.touchAction='none';
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0||pointers.size>=2)return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    },options);
    canvas.addEventListener('pointermove',e=>{
      const prev=pointers.get(e.pointerId);
      if(!prev)return;
      const d=pointers.size===2?distance():0;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(d){zoom(d/distance());return}
      const k=3.4/Math.max(200,Math.min(canvas.clientWidth,canvas.clientHeight));
      yaw-=(e.clientX-prev.x)*k;
      pitch=clamp(pitch+(e.clientY-prev.y)*k,-1.56,1.56);
      update();
    },options);
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      canvas.addEventListener(event,e=>pointers.delete(e.pointerId),options);
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1 ? .045 : e.deltaMode===2 ? .5 : e.ctrlKey ? .016 : .002),-.6,.6)));
    },{...options,passive:false});
    canvas.addEventListener('dblclick',()=>zoom(range>target.radius*5 ? .28 : 4),options);
    canvas.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      switch(e.key){
        case 'ArrowLeft':yaw+=.11;break;
        case 'ArrowRight':yaw-=.11;break;
        case 'ArrowUp':pitch=clamp(pitch+.09,-1.56,1.56);break;
        case 'ArrowDown':pitch=clamp(pitch-.09,-1.56,1.56);break;
        case '+':case '=':zoom(.8);break;
        case '-':zoom(1.25);break;
        case 'Home':yaw=-.54;pitch=.21;range=target.radius*10;break;
        default:return;
      }
      e.preventDefault();
      update();
    },options);
    let lastWidth=canvas.clientWidth,lastHeight=canvas.clientHeight;
    observer=new ResizeObserver(()=>{
      if(disposed||(lastWidth===canvas.clientWidth&&lastHeight===canvas.clientHeight))return;
      lastWidth=canvas.clientWidth;lastHeight=canvas.clientHeight;
      update();
    });
    observer.observe(canvas);
    draw(!!software);
    if(!software)drift(canvas,signal,(t,dt,dx,dy)=>{
      yaw+=.015*dt*Math.cos(t*.073)+.12*dx;
      pitch+=.002*dt*Math.cos(t*.106)+.07*dy;
      draw(false);
    },update);
    if(gl.isContextLost())throw Error("Ring graphics unavailable");
    return dispose;
  }catch(e){dispose();throw e}
}
