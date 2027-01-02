import {program} from './orbit.js';

// A sparse statistical realization of the disc. These are samples of the
// model's light distribution, not individually catalogued stellar positions.
const vertex=`#version 300 es
precision highp float;
uniform mat3 camera;
uniform vec3 eye;
uniform float aspect,focal,scale;
uniform sampler2D arms;
out vec3 tint;
float random(inout uint seed){
 seed=seed*1664525u+1013904223u;
 uint x=seed;
 x=(x^(x>>16))*0x7feb352du;
 x=(x^(x>>15))*0x846ca68bu;
 return float(x^(x>>16))*2.3283064365386963e-10;
}
void main(){
 uint state=uint(gl_VertexID)+153u;
 float angle=random(state)*6.2831853;
 float u=random(state),v=random(state);
 float r=-2.6*log(max(.00001,u*v));
 float z=random(state)-.5;
 vec3 p=vec3(r*cos(angle),r*sin(angle),sign(z)*-.19*log(max(.0001,1.-2.*abs(z))));
 float arm=textureLod(arms,p.xy/40.+.5,0.).r;
 vec3 local=(p-eye)*camera;
 float dist=max(length(local),.01);
 gl_Position=vec4(local.xy*focal/vec2(aspect,1.),0.,local.z);
 float luminosity=pow(random(state),6.);
 float apparent=clamp(.24+3.5*sqrt(luminosity)/sqrt(dist),.25,2.);
 gl_PointSize=scale*(1.+3.*apparent);
 float dust=exp(-max(0.,-sign(eye.z)*p.z)*6.);
 float intensity=luminosity*max(.02,arm)*dust*min(1.,8./dist);
 tint=mix(vec3(1.,.76,.51),vec3(.56,.76,1.),arm)*intensity*1.5;
}`;
const fragment=`#version 300 es
precision highp float;
in vec3 tint;
out vec4 outColor;
void main(){
 vec2 q=gl_PointCoord-.5;
 float d=dot(q,q);
 outColor=vec4(tint*(exp(-55.*d)+.13*exp(-15.*d)),1.);
}`;
export function starlight(gl){
 const main=gl.getParameter(gl.CURRENT_PROGRAM);
 const u=program(gl,vertex,fragment);
 const stars=gl.getParameter(gl.CURRENT_PROGRAM);
 gl.useProgram(main);
 return (basis,eye,w,h,focal)=>{
  gl.useProgram(stars);
  gl.uniform1i(u.arms,0);
  gl.uniformMatrix3fv(u.camera,false,basis);
  gl.uniform3fv(u.eye,eye);
  gl.uniform1f(u.aspect,w/h);gl.uniform1f(u.focal,focal);
  gl.uniform1f(u.scale,Math.max(.7,h/1050));
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  gl.drawArrays(gl.POINTS,0,130000);
  gl.disable(gl.BLEND);
  gl.useProgram(main);
 };
}
