#version 300 es
precision highp float;
uniform highp sampler2D field;
uniform mat3 axes;
uniform vec3 viewer;
uniform vec2 lens;
uniform ivec2 grid;
uniform bool sky;
out vec3 path;
out vec2 ground;
float elevation(vec2 p){
 return dot(textureLod(field,p/768.,0.).rg,vec2(256.,1.)*(255./1500.))-16.;
}
void main(){
 if(sky){
  vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;
  gl_Position=vec4(v,0,1);path=axes*vec3(v/lens,1);ground=vec2(0);
  return;
 }
 int row=(gl_VertexID/2)/(grid.y+1);
 int j=(gl_VertexID/2)%(grid.y+1);
 float angle=6.2831853*float(j%grid.y)/float(grid.y);
 float t=float(row+(gl_VertexID&1))/float(grid.x);
 float reach=.95*(exp(7.15*t)-1.);
 vec2 offset=reach*vec2(sin(angle),cos(angle));
 ground=viewer.xy+offset;
 path=vec3(offset,elevation(ground)-elevation(viewer.xy)-viewer.z);
 vec3 cam=path*axes;
 gl_Position=vec4(cam.xy*lens,cam.z*.999999-.10,cam.z);
}
