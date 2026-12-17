import { timeConstants } from './phosphor.js';
import { cards, illumination } from './studio.js';
// Spot reconstruction in the screen's coordinates. No video sampler is bound
// to this program. The sole texture contains post-amplifier beam intensities.
const T = window.THREE;
export function glass() {
  const uni = {};
  for (let k of 'screen dims view beam tube optic pitch t epoch'.split(' '))
    uni[k] = { value: 0 };
  uni.roomLux = illumination;
  uni.scan = { value: new T.Vector4() };
  uni.rates = { value: new T.Vector3() };
  uni.dims.value = new T.Vector2();
  for (let k of ['view', 'beam', 'tube', 'optic'])
    uni[k].value = new T.Vector4();
  const material = new T.ShaderMaterial({
    uniforms: uni,
    side: T.DoubleSide,
    vertexShader: `
 varying vec2 pos;varying vec3 nEye,toEye;
 void main(){pos=uv;vec4 eye=modelViewMatrix*vec4(position,1.);toEye=-eye.xyz;nEye=normalMatrix*normal;gl_Position=projectionMatrix*eye;}
 `,
    fragmentShader: `
 varying vec2 pos;varying vec3 nEye,toEye;uniform float roomLux;
 ${cards}
 uniform sampler2D screen;
 uniform vec2 dims;
 uniform vec4 view,beam,tube,optic,scan;
 uniform vec3 rates;
 uniform float pitch,t,epoch;

const float fill=0.255;
const vec3 offsets=vec3(0.,1./3.,2./3.)+(1./3.-fill)*.5;
vec3 integral(vec3 u){return floor(u)*fill+min(fract(u),vec3(fill));}
vec3 stripes(float center,float w){
  vec3 u=fract(vec3(center)-offsets);

  return clamp((integral(u+w*.5)-integral(u-w*.5))/w,0.,1.);

}
 vec3 sampleLine(vec2 q){
   vec2 dx=vec2(1./dims.x,0.);
   vec3 v=texture2D(screen,q).rgb;
   float sep=optic.y/dims.x;
   if(abs(sep)>.000001){v.r=texture2D(screen,q-vec2(sep,0.)).r;v.b=texture2D(screen,q+vec2(sep,0.)).b;}
   if(optic.x>.001)v=mix(v,(texture2D(screen,q+dx*optic.x*2.).rgb+texture2D(screen,q-dx*optic.x*2.).rgb)*.5,optic.x*.61);
   return pow(v,vec3(2.2));
 }
 void main(){
  vec2 d=pos*2.-1.;
  vec2 q=(pos-.5-view.zw)/view.xy+.5;
  q.x+=optic.z*.005*sin(17.*pos.y+6.283*t);
  q+=d*dot(d,d)*.0035;
  float inside=step(0.,min(q.x,q.y))*step(max(q.x,q.y),1.);
  vec2 uv=vec2(q.x,1.-q.y);
  if(epoch<.5)uv=vec2(q.y,1.-q.x);
  float row=uv.y*dims.y-.5;
  float center=floor(row+.5);
  float fw=fwidth(row);
  vec3 signal=vec3(0.);
  float weights=0.;
  for(int j=-1;j<=1;j++){
    float yy=center+float(j),v=row-yy;
    float k=exp(-mix(epoch<1.5?7.1:5.4,1.5,optic.x)*v*v);
    vec3 s=sampleLine(vec2(uv.x,(yy+.5)/dims.y));
    if(beam.z>.5){
      // Compute elapsed seconds for each neighboring spot before adding light.
      // The odd field starts half a line out of phase with the even field.
      float rowNo=clamp(yy,0.,dims.y-1.);
      float visit=(epoch>1.5&&epoch<4.5)?floor(rowNo*.5)+mod(rowNo,2.)*ceil(scan.z*.5):rowNo;
      float age=mod(scan.x-visit-uv.x*scan.w,scan.z)/scan.y;
      vec3 pulse=exp(-age*rates);
      s*=beam.z>1.5?pulse:(vec3(.075)+pulse*2.8);
    }
    signal+=s*k; weights+=k;
  }
  signal/=max(weights,.001);
  float norm=sqrt(mix(epoch<1.5?7.1:5.4,1.5,optic.x)/3.1415926);
  signal*=mix(weights*norm,1.,smoothstep(.21,.53,fw));
  if(epoch>6.5&&beam.z<.5)signal=sampleLine(uv);
  float x=q.x*max(1.,pitch);
  float w=max(.00001,fwidth(x));
  vec3 mask=stripes(x,w);


  // A box alone leaves false colors at a distance. Below the resolvable
  // pitch the DC term is exact. On approach restore harmonics smoothly.
  vec3 z=6.28318530718*(fract(x)-offsets-.5*fill);
  vec3 band=vec3(fill);
  for(int j=1;j<=3;j++){
    float k=float(j), t=3.14159265*k;
    float gain=1.-smoothstep(.105,.415,w*k);
    band+=gain*2.*sin(t*fill)/t*cos(k*z)*sin(t*w)/(t*w);
  }
  mask=mix(max(band,vec3(0.)),mask,1.-smoothstep(.054,.093,w));

  if(pitch<1.)mask=vec3(fill);
  vec3 energy=signal*(mask*.89/fill+.11);
  if(epoch<.5)energy*=.85+.15*smoothstep(.03,.25,abs(fract(uv.x*70.)-.5));
  // The guided view adds a locator and a faint registration image.
  if(beam.z>.5&&beam.z<1.5){
    float dotGain=exp(-dot((uv-beam.xy)*dims,(uv-beam.xy)*dims)*.19);
    energy+=signal*dotGain*2.*beam.w;
  }
  if(tube.z>.5)energy+=.13*pow(max(0.,sin(115.*q.y+q.x*6.28+t*4.)),25.)*tube.y;
  energy*=inside*tube.x;
  float edge=pow(pow(abs(d.x),8.)+pow(abs(d.y),8.),.125);
  float vignette=1.-smoothstep(.945,1.033,edge);
  vec3 N=normalize(nEye),eye=normalize(toEye);
  if(dot(N,eye)<0.)N=-N;
  vec3 direction=reflect(-eye,N);
  vec3 world=vec3(dot(direction,viewMatrix[0].xyz),dot(direction,viewMatrix[1].xyz),dot(direction,viewMatrix[2].xyz));
  float fresnel=.041+.959*pow(1.-max(dot(N,eye),0.),5.);
  // The outside of the thick faceplate catches the same room as the steel.
  vec3 reflection=studioReflection(world,.16)*roomLux*fresnel;
  float glint=.019*exp(-pow((edge-.988)*115.,2.))*(.09+max(d.y,0.))*roomLux;
  vec3 L=(energy*(1.18-.18*dot(d,d))*(1.-fresnel)+vec3(.0014,.0021,.0023)*roomLux)*vignette+reflection+glint+.00035;
  gl_FragColor=vec4(pow(L/(1.+.24*L),vec3(1./2.2)),1.);
 }`,
  });
  let image;
  function bind(circuit) {
    const m = circuit.m;
    if (image) image.dispose();
    image = new T.DataTexture(circuit.pixels, m.w, m.h, T.RGBAFormat);
    image.minFilter = image.magFilter = T.LinearFilter;
    image.generateMipmaps = false;
    uni.screen.value = image;
    uni.dims.value.set(m.w, m.h);
    uni.pitch.value = m.pitch;
    uni.epoch.value = m.id;
    uni.rates.value.set(...timeConstants(m.id).map((t) => 1 / t));
    image.needsUpdate = true;
  }
  function update(a, s, slow, t, dirty, exposure) {
    const m = a.m,
      c = a.controls;
    const w = Math.min(1, m.aspect / (4 / 3)),
      h = Math.min(1, 4 / 3 / m.aspect);
    const bloom = 1 + 0.025 * a.load;
    uni.view.value.set(
      w * c.width * bloom,
      h * c.height * bloom,
      c.hCenter,
      c.vCenter,
    );
    uni.scan.value.set(s.tick, m.lineHz, m.total, s.visible);
    uni.beam.value.set(
      m.vertical ? 1 - s.y : s.x,
      m.vertical ? 1 - s.x : s.y,
      slow ? (a.instant ? 2 : 1) : 0,
      +!s.blank,
    );
    uni.optic.value.set(
      c.focus,
      c.convergence + a.degauss * Math.sin(40 * t) * 3,
      c.hum,
      0,
    );
    uni.tube.value.set(exposure, a.energy, +c.open.has('blank'), 0);
    uni.t.value = t % 1024;
    if (dirty) image.needsUpdate = true;
  }
  return { bind, update, material };
}
