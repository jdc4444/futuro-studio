#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;
//! world, camera
// The Milky Way as a body of stars and dust, seen from anywhere, inside or out. Light is added along the line of sight and dimmed by the dust in front of it.
in vec2 vP;out vec4 o;uniform mat3 uBack,uDisc;uniform vec3 uFrom;uniform vec2 uAspect,uJit;uniform float uFov,uSeed,uMeter,uSize,uGrown,uShare;   // places in kpc from the middle, x to the Sun
uniform vec3 uRun;uniform vec4 uGo;uniform sampler2D uArms,uGlow;uniform highp sampler3D uClouds,uWisps,uReal,uYoung;
uvec3 mixup(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
// Light met on the move: u is where it comes from for one at rest, w where you are going, both of length one. What comes back is where it comes from for you, as long as its color and energy are raised.
// go: the clock's slowing less one, that slowing times your speed, and how much light from straight behind is lowered. Exact at every speed; the way back from you to one at rest is the same rule with w turned round
vec4 swept(vec3 u,vec3 w,vec3 go){vec3 s=u+w;float h=dot(s,s)/2.;return vec4(s+w*(go.x*h-go.z),go.z+go.y*h);}
vec4 lit(float x,float up){vec4 a=texture(uGlow,vec2(x,1./2.)),b=texture(uGlow,vec2(x+up,1./2.));return vec4(b.rgb*exp2(b.a-a.a),1.);}
// The measured dust around the Sun: magnitudes of dimming added up from the Sun out to a distance r, kpc, in one direction. Past the Sun, on the other side, it counts down
float added(vec3 to,float r){float x=log(max(abs(r),0.06861872863769532)/0.06861872863769532)/log(1.24810009765625/0.06861872863769532);return sign(r)*texture(uReal,vec3(atan(to.y,-to.x)/2./3.141592653589793,atan(to.z,length(to.xy))/3.141592653589793+1./2.,(x*(130.0-1.)+1./2.)/130.0)).r;}
// The mean of a layer that thins out evenly above and below the plane, over a step from one height to another, worked out and not sampled: a step may be longer than the layer is thick
float layer(float a,float b,float s){float d=abs(b-a);if(d<s/4.)return exp(-abs(a+b)/2./s);float x=exp(-abs(a)/s),y=exp(-abs(b)/s);return(a*b>0.?abs(x-y):2.-x-y)*s/d;}
void main(){vec2 n=vP*2.-1.-uJit;vec3 e=normalize(vec3(n*uAspect/uFov,1.));float up=0.,clear=1.;if(uGo.y>0.){vec4 k=swept(e,-uRun,uGo.xyz);e=normalize(k.xyz);up=-log(k.w)*uGo.w;clear=pow(k.w,1.242237688360968);}vec3 d=uBack*e;vec3 a=uFrom/uSize;
  vec3 top=vec3(20.0,20.0,4.0),i=(-top-a)/d,j=(top-a)/d,lo=min(i,j),hi=max(i,j);float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(hi.x,min(hi.y,hi.z));
  o=vec4(0,0,0,1);if(t1<=t0)return;
  float jit=(float(mixup(uvec3(gl_FragCoord.xy,uint(uSeed))).x>>8u)+1./2.)/16777216.0,N=floor(48.0*uShare),len=t1-t0,w=1.+2.*(1.-min(t0/len,1.));   // from inside, look closer to the eye more often
  vec3 sum=vec3(0),dim=vec3(0),ext=vec3(0.751,1.,1.337)*clear;float last=0.;
  float disc=33.4/1.5/(2.0*(0.3+0.04*0.9)),bar=15500.0/3.0/(4.*2.*3.141592653589793*0.7*0.44*0.18),av=13.7*8.94e+19/2.21e+21*0.9210340371976184/(2.0*0.134);  // light per square pc over each kpc; dimming per kpc
  vec3 old=lit(0.34705807182893333,up).rgb,young=lit(0.4010810411391892,up).rgb;
  float cb=cos(0.4886921905584123),sb=sin(0.4886921905584123);
  // Concentrate samples near the plane where most of the extinction occurs.
  float center=clamp(-a.z/d.z-t0,0.,len);
  float span=max(.075,min(.5,.33/(1.+abs(d.z)*2.)));
  float left=asinh(-center/span),right=asinh((len-center)/span);
  float weight=smoothstep(.08,.35,abs(d.z));
  float s0=0.;
  for(int k=0;k<int(N);k++){
    float f=(float(k)+1.)/N;
    float end=mix(len*pow(f,w),center+span*sinh(mix(left,right,f)),weight);
    float e=end-s0,s=s0+e*mix(.5,jit,.76);
    vec3 p=a+d*(t0+s);
    float R=length(p.xy),z0=a.z+d.z*(t0+s0),z1=z0+d.z*e,arm=texture(uArms,p.xy/(2.*20.0)+1./2.).r;
    vec3 q=p-vec3(8.2,0.,0.025);float far=max(length(q),1./2048.0/2048.0),away=dot(q,d)/far,known=min(1.,max(0.,(1.24810009765625-far)/(1.24810009765625*(1.-0.75)))),g=0.,real=0.,born=texture(uYoung,q/2./1.6+1./2.).r;     // how far from the Sun, and whether the step leads away from it
    float cell=far*log(1.24810009765625/0.06861872863769532)/130.0,part=min(1.,cell/max(e*sqrt(max(1.-away*away,0.)),cell/2.)),r0=far-away*(s-s0)*part,r1=r0+away*e*part,room=max(cell-abs(r1-r0),0.)/2.;     // only as much of the step as runs straight out from the Sun, to within a cell
    vec2 span=vec2(min(r0,r1)-room,max(r0,r1)+room);
    if(span.x<1.24810009765625)real=(added(q/far,span.y)-added(q/far,span.x))/(span.y-span.x)*0.9210340371976184;                                       // all the dust between two distances, none missed: exact along a line from the Sun
    if(known<1.){float cloud=(texture(uClouds,p/(2.*vec3(20.0,20.0,0.46875))+1./2.).r*2.-1.)*4.,wisp=(texture(uWisps,p*uDisc/1.0).r*2.-1.)*4.;g=(1.-known)*exp(1.050809345759522*cloud+1.12524005266952*wisp-0.8187336921691895);born+=g;}    // beyond the measured part, clouds of the measured unevenness in made-up places: the average stays one. The wisps lie along Earth's axes, askew to the disc
    float gas=exp(-(max(R,8.2/2.)-8.2)/2.26)*layer(z0,z1,0.134)*(1.+(3.0-1.)*arm)/(1.+(3.0-1.)*0.2433929082455012);g+=real/(av*gas);                 // the dust here over the general rule for the disc, made up or measured
    float thin=exp(-(R-8.2)/2.6)*layer(z0,z1,0.3),thick=0.04*exp(-(R-8.2)/2.0)*layer(z0,z1,0.9),new=exp(-(R-8.2)/2.6)*layer(z0,z1,0.1)*arm/0.2433929082455012*0.3/0.1*born;
    vec3 b=vec3(p.x*cb+p.y*sb,p.y*cb-p.x*sb,p.z)/vec3(0.7,0.44,0.18);
    vec3 em=old*(disc*(thin*(1.-0.3)+thick)+bar*exp(-length(b)))+young*disc*0.3*new,tau=ext*av*gas*g*e;
    vec3 some=max(tau,1./2048.0);sum+=em*e*exp(-dim)*mix(1.-tau/2.,(1.-exp(-some))/some,greaterThan(tau,vec3(1./2048.0)));dim+=tau;s0=end;}                             // light that gets out of the step: all of it where there is no dust
  o=vec4(sum*uGrown*3.025754700389532e-08*100.0*exp2(-uMeter),exp(-dim.g));
  vec3 radiance=o.rgb*mix(1.7,6.,smoothstep(2.,14.,length(a)));
  o.rgb=pow(radiance/(.85+radiance),vec3(.57));
  o.a=1.;
}
