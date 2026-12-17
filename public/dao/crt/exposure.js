// Temporal integration for a camera or eye looking at the active surface.
// The single-pass mode exposes only the current aperture or electron spot.
import { T } from './construction.js';
import { cards, illumination } from './studio.js';
export function exposure(signal, m) {
  const map = new T.DataTexture(
    signal.pixels,
    signal.w,
    signal.h,
    T.RGBAFormat,
  );
  map.generateMipmaps = false;
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  const U = {
    plate: { value: map },
    size: { value: new T.Vector2(signal.w, signal.h) },
    mode: { value: m.id },
    light: { value: 1 },
    point: { value: new T.Vector4(0.5, 0.5, 0, 1) },
    roomLux: illumination,
    phase: { value: 0 },
    mirror: { value: 0 },
    distanceToLid: { value: 228 },
    field: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    uniforms: U,
    side: T.DoubleSide,
    vertexShader: `
 varying vec2 spot;varying vec3 normalEye;varying vec3 dir;varying vec3 localEye;
 void main(){spot=uv;normalEye=normalMatrix*normal;vec4 mv=modelViewMatrix*vec4(position,1.);dir=-mv.xyz;
 localEye=vec3(dot(dir,modelViewMatrix[0].xyz),dot(dir,modelViewMatrix[1].xyz),dot(dir,modelViewMatrix[2].xyz));
 gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `
 ${cards}
 varying vec2 spot;varying vec3 normalEye;varying vec3 dir;varying vec3 localEye;
 uniform sampler2D plate;uniform vec2 size;uniform vec4 point;
 uniform float light,mode,phase,roomLux,mirror,distanceToLid,field;
 void main(){
 vec2 q=vec2(spot.x,1.-spot.y);
 vec3 n=normalize(normalEye),eye=normalize(dir);if(dot(n,eye)<0.)n=-n;
 vec3 r=reflect(-eye,n);vec3 world=vec3(dot(r,viewMatrix[0].xyz),dot(r,viewMatrix[1].xyz),dot(r,viewMatrix[2].xyz));
 float room=roomLux;float refl=.035+.85*pow(1.-abs(dot(eye,n)),5.);
 vec3 glint=studioReflection(world,.18)*room*refl;
 if(mirror>.5){
  // The front-silvered plate sits at 45 degrees. Trace the reflected ray
  // from this point to the horizontal 241.3 x 203.2 mm emitting plane.
  vec3 v=normalize(localEye);
  vec2 p=(spot-.5)*vec2(366.,414.);
  float down=(v.y+v.z)*.70710678;
  float dz=(v.z-v.y)*.70710678;
  float path=(distanceToLid+p.y*.70710678)/max(.0001,down);
  q=vec2(.5+(p.x-v.x*path)/241.3,.5-(p.y*.70710678+dz*path)/203.2);
  if(down<.01||!gl_FrontFacing||any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.)))){gl_FragColor=vec4(pow(vec3(.012,.017,.018)+glint*1.8,vec3(.4545)),1.);return;}
 }
 if(mode>1.5&&mode<2.5&&mirror<.5)q.y=1.-q.y;
 float rad=length(q-.5);
 if(mode>1.5&&mode<4.5&&rad>.588){gl_FragColor=vec4(.053,.058,.057,1.);return;}
 if(mode<.5)q.y=fract(q.y+phase);else q.x=fract(q.x+phase);
 vec3 signal=texture2D(plate,q).rgb;
 if(field>.5)signal.g=0.;
 float fy=q.y*size.y;
 float pitch=max(.0001,fwidth(fy));
 float line=1.;
 if(mode>.5)line=1.-(.4+.17*float(mode<1.5))*cos(6.2831853*fy)*(1.-smoothstep(.17,.66,pitch));
 vec3 mask=vec3(1.);
 if(mode>3.5){
  float n=mode<4.5?240.:640.;
  vec2 a=q*vec2(n,n*.87);
  float close=1.-smoothstep(.059,.257,max(fwidth(a.x),fwidth(a.y)));
  vec2 dd=fract(a)-.5;
  if(mode<4.5){
   vec3 tri=vec3(length(dd-vec2(0.,-.225)),length(dd-vec2(-.212,.15)),length(dd-vec2(.212,.15)));
   mask=mix(mask,.04+6.3*(1.-smoothstep(.17,.24,tri)),close);
  }else{
   vec3 stripe=abs(fract(a.x+vec3(.333,0.,-.333))-.5);
   mask=mix(mask,.05+3.25*(1.-smoothstep(.109,.17,stripe)),close);
  }
 }
 vec2 diff=(q-point.xy)*size;
 float rad2=dot(diff,diff);if(mode<.5)rad2*=.088;
 float beam=point.w*exp(-rad2*.38);
 float persistence=point.z<.5?1.:(point.z<1.5?.28+3.4*beam:3.7*beam);
 vec3 L=pow(signal,vec3(2.1))*light*mask*line*persistence*(1.25-.44*rad*rad);
 if(mode<.5)glint*=.06;
 L+=glint+.0016*room;
 gl_FragColor=vec4(pow(L/(1.+.13*L),vec3(.454545)),1.);
 }`,
  });
  return {
    material,
    U,
    map,
    update(beam, powered, view, shift, changed) {
      U.light.value = powered ? 1 : 0;
      U.point.value.set(beam.u, beam.v, view, +!beam.blank);
      U.phase.value = shift;
      if (changed) map.needsUpdate = true;
    },
  };
}
