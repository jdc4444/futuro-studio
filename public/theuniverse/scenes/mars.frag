#version 300 es
precision highp float;
in vec2 vP;
out vec4 color;
uniform highp sampler2D surface,elevation,detail;
uniform mat3 basis;
uniform vec2 aspect;
uniform float alt;
uniform bool fine;
const float radius=3396.19;
vec2 uv(vec3 p){return vec2(.5+atan(p.y,p.x)/6.2831853,.5-asin(clamp(p.z/length(p),-1.,1.))/3.14159265);}
float height(vec2 q,float level){return 2.9*sinh((textureLod(elevation,q,level).r*255.-117.)/62.);}
float gap(vec3 p,float level){return length(p)-radius-height(uv(p),level);}
void main(){
 vec2 xy=(vP*2.-1.)*aspect*.49;
 float tilt=1.05*(1.-smoothstep(20.,1150.,alt));
 vec3 ray=normalize(basis*vec3(xy.x,xy.y*cos(tilt)+sin(tilt),cos(tilt)-xy.y*sin(tilt)));
 vec3 eye=-basis[2]*(radius+alt);
 float near=-dot(ray,eye),impact=length(cross(ray,eye));
 float cap=radius+22.,D=cap*cap-impact*impact;
 float t=max(0.,near-sqrt(max(D,0.)));
 float lod=clamp(log2(alt/1900.),0.,4.);
 vec3 sun=normalize(-basis[0]*.94-basis[2]*.43+basis[1]*.22);
 vec3 sky=vec3(.87,.49,.29);
 float rim=exp(-max(0.,impact-radius)/11.);
 if(D<0.){color=vec4(.44*rim*sky,1);return;}
 float prev=t;
 for(int i=0;i<66;i++){
  vec3 p=eye+t*ray;
  float d=gap(p,lod);
  if(d<.015||t>near+530.){
   if(d<-.015){
    for(int j=0;j<7;j++){
     float mid=.5*(prev+t);
     if(gap(eye+mid*ray,lod)>0.)prev=mid;else t=mid;
    }
   }
   break;
  }
  prev=t;
  float stepSize=d/max(.32,(near-t)/(radius+22.)+.15);
  t+=stepSize;
 }
 vec3 p=eye+t*ray;
 if((gap(p,lod)>.3&&impact>radius-10.)||t>near+530.){color=vec4(.44*rim*sky,1);return;}
 vec3 n=normalize(p),east=normalize(vec3(-n.y,n.x,0)),north=cross(n,east);
 vec2 q=uv(p),dx=vec2(1./5760.,0.)*exp2(lod),dy=vec2(0.,1./2880.)*exp2(lod);
 float unit=7.41*exp2(lod);
 float sx=(height(q+dx,lod)-height(q-dx,lod))/(unit*max(.03,length(n.xy)));
 float sy=(height(q-dy,lod)-height(q+dy,lod))/unit;
 // The MOLA cells are 3.7 km apart. Use simulated rock below that scale.
 vec2 local=vec2(q.x*2.,-q.y);
 float grain=0.;
 float strength=1.-smoothstep(300.,1500.,t);
 if(strength>0.){
  vec3 slope=textureLod(detail,local*51.,max(0.,log2(t/170.))).rgb-.5;
  slope+=.55*(textureLod(detail,local*219.,max(0.,log2(t/42.))).rgb-.5);
  slope*=strength;
  grain=slope.z;
  sx+=slope.y*.48;sy+=slope.x*.48;
 }
 vec3 normal=normalize(n-sx*east-sy*north);
 float mu=max(0.,dot(normal,sun)),view=max(0.,dot(n,-ray));
 float shade=1.;
 if(fine&&mu>0.&&mu<.38){
  for(int i=1;i<=9;i++){float distanceKm=float(i*i)*1.3;shade=min(shade,smoothstep(-.06,.025,gap(p+sun*distanceKm,lod)/distanceKm));}
 }
 vec3 albedo=textureLod(surface,q,lod).rgb*vec3(1.39,.86,.56);
 vec3 lit=(1.+grain*.24)*albedo*sqrt(.045+1.14*mu*shade);
 float haze=1.-exp(-.06/max(.07,dot(n,-ray))-.38*smoothstep(1.3,6.,t/alt));
 color=vec4(mix(lit,sky*(.22+.68*max(0.,dot(sun,n))),haze),1.);
}
