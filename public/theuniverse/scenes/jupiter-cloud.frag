#version 300 es
precision highp float;
uniform highp sampler3D turbulence;
uniform highp sampler2D mosaic;
uniform mat3 exoFrame,stormBasis;
uniform vec2 resolution,look;
uniform vec3 gust,advection[10];
uniform float h,stormTurn;
out vec4 frag;
const float radius=69910000.,R=69910.;
const bool jovian=true;

const vec2 stormAxes=vec2(.119,.081);
float eddy(vec3 q);
float cloudIrradiance(float mu){
 return .009+.411*pow(max(0.,mu)/.545,.76);
}
vec3 observedJupiter(vec3 dye){
 return -log(max(vec3(.00001),1.-pow(dye,vec3(2.2))))/(1.6*cloudIrradiance(.75));
}
// Trace the same mesoscale weather in both projections. Distances
// are kilometres. Resolve finer curls as a pixel covers less of a belt.
// Follow the local isophote in the measured cloud tops. A symmetric
// filter along the tangent keeps the field continuous when its sign flips.
// Only expose the new octaves below the local source sampling interval.
float cloudThread(vec3 p,vec3 t){
 return .36*eddy(p)+.23*(eddy(p+t)+eddy(p-t))+.09*(eddy(p+2.*t)+eddy(p-2.*t))-.5;
}
float jovianThreads(highp sampler2D atlas,vec3 point,vec3 moving,float km,float footprint){
 float cosine=length(point.xz);
 // Hubble's 0.1 degree sample spans four native atlas intervals.
 float size=km*.00043633231*4.;
 float amount=1.-smoothstep(.14,.78,footprint/(size*max(.01,cosine)));
 if(amount<=0.||cosine<.001)return 0.;
 vec2 uv=vec2(.5+atan(point.x,point.z)/6.283185307,.5-atan(point.y,cosine)/3.141592654);
 vec2 dx=vec2(1./3600.,0.),dy=vec2(0.,1./1800.);
 vec3 grey=vec3(.22,.56,.22);
 vec3 x,y;
 {
   // Hubble uses a single 3600-column map. Sample its native gradient.

   x=textureLod(atlas,uv+dx,0.).rgb-textureLod(atlas,uv-dx,0.).rgb;
   y=textureLod(atlas,uv+dy,0.).rgb-textureLod(atlas,uv-dy,0.).rgb;
 }
 vec3 east=vec3(point.z,0.,-point.x)/cosine;
 vec3 line=east*dot(y,grey)+cross(point,east)*dot(x,grey)/cosine;
 vec3 t=line*inversesqrt(.00018+dot(line,line));
 {
   // Subdivide the broad Hubble cells in planet-fixed coordinates.
   // Warp before sampling the finer octaves so the strands curl together.
   // The symmetric gather has no sign discontinuity across ridge crests.
   // Bridge the scale between OPAL and the fine strands. Stretch
   // successive folds along the measured gradient of the storm.
   vec3 front=moving*(km/195.);
   vec3 roll=vec3(eddy(front+5.),eddy(front+11.),eddy(front+18.))-.5;
   vec3 curl=front*1.65+roll*1.32;
   vec3 curl2=vec3(eddy(curl),eddy(curl+27.),eddy(curl+37.))-.5;
   float band=cloudThread(curl+curl2*.67,t*.59);
   vec3 u=moving*(km/57.)+1.7*roll+curl2;
   vec3 w=vec3(eddy(u*.42),eddy(u*.53+21.),eddy(u*.47-9.))-.5;
   vec3 f=u+1.68*w;
   float fold=cloudThread(f,t*.83);
   vec3 hair=f*2.47+vec3(fold*2.4,eddy(f*.91),eddy(f*1.07+6.))*1.32;
   float ripple=cloudThread(hair,t*.76);
   vec3 tip=hair*2.9+vec3(1.9*ripple,eddy(hair*.84),fold);
   float fringe=cloudThread(tip,t*.67);
   float grain=eddy(tip*2.12+fringe*1.8)-.5;
   vec4 bands=1.-smoothstep(vec4(15.,6.,2.,.8),vec4(47.,18.,6.8,2.75),vec4(footprint));
   float contrast=.81*band+dot(bands,vec4(1.12*fold,.85*ripple,.58*fringe,.29*grain));
   if(footprint<2.4){
     vec3 twist=tip*2.33+vec3(grain,fringe,fold);
     vec3 plumeBase=twist*1.85+vec3(eddy(twist),eddy(twist+14.),eddy(twist+31.));
     float edges=eddy(plumeBase+1.13*eddy(plumeBase*.76))-.5;
     float tuft=eddy(plumeBase*2.9+2.2*edges)-.5;
     contrast+=.62*edges*(1.-smoothstep(.55,2.4,footprint))
              +.33*tuft*(1.-smoothstep(.2,.85,footprint));
   }
   // Bound the troughs before illumination so a rare deep fold cannot
   // drive the radiance negative or flatten to a patch of black.
   return amount*.74*tanh(contrast/.74);
 }
}
float eddy(vec3 q){return textureLod(turbulence,(q+.5)/64.,0.).r;}
float plume(vec3 p,float cover,float detail,vec3 plumeLine){
 // Planet-fixed 3D noise. The spherical origin is carried separately
 // from the local offset so high octaves retain metre precision.
 vec3 q=exoFrame*vec3(p.x*.34,p.z*.34,p.y*.34);
 p.y+=dot(p.xz,p.xz)*(500./radius);
 // Bounded vertical shear keeps the towers from stretching indefinitely.
 // Evaluate the same displacement on the eye and all four light rays.
 q.x+=.28*p.y*.37+.31*gust.x*clamp(p.y*.4,-1.,1.);
 float swell=eddy(q*.61+advection[0]);
 q.z+=gust.y*(swell-.5);
 vec2 bend=vec2(swell,eddy(q*.87+12.+advection[1]));
 q.xz+=jovian?(bend-.5)*.68+.47:bend*.94;
 // Deform the large cells before resolving their edges.
 if(jovian){
   q+=.19*vec3(eddy(q*2.13+advection[3]+18.),eddy(q*2.13+advection[3]+34.),eddy(q*2.13+advection[3]+47.))-.095;
   vec3 curl=q*4.41+advection[4];
   q+=.113*(vec3(eddy(curl.yzx+2.),eddy(curl.zxy+4.),eddy(curl+8.))-.5);
 }
 vec3 cell=q+advection[2];
 float core=eddy(cell);
 // Gather symmetrically along a photographed band. Reversing its
 // contrast leaves the shape unchanged. Preserve the fine billows.
 if(dot(plumeLine,plumeLine)>.00001){
   vec3 offset=plumeLine*.77;
   core+=.27*(eddy(cell+offset)+eddy(cell-offset)-2.*core);
 }
 float top=.52*core+.28*eddy(q*2.13+advection[3])+.14*eddy(q*4.41+advection[4])+.06*eddy(q*9.17+advection[5]);
 float cap=clamp((top-.31)*2.7,0.,1.);
 float layer=smoothstep(-4.,-1.,p.y)*(1.-smoothstep(-.65,3.65,p.y));
 float f=jovian?(top-.45+.09*cover)*2.43+layer*.25-.31-.158*p.y:
                 (top-.45+.09*cover)*2.65+layer*.22-.37-.14*p.y;
 f+=.26*smoothstep(1.,4.,-p.y);
 f-=.28*max(0.,p.y-3.8*cap);
 if(f<(jovian?-.35:-.2)||p.y>4.8)return 0.;
 // Erode only the thin shell. Keep the interior cheap for shadow rays.
 if(detail>0.&&f<.65){
   vec3 e=q*13.1;
   float r=eddy(e+2.*swell+advection[6])-.5;
   e+=r*(jovian?.62:1.7);
   vec4 roughness=jovian?vec4(.316,.166,.076,.035):vec4(.28,.15,.089,.055);
   f+=detail*dot(roughness,vec4(r,eddy(e*2.36+advection[7])-.5,eddy(e*5.93+advection[8])-.5,eddy(e*14.8+advection[9])-.5));
 }
 return smoothstep(-.052,.215,f)*(1.-smoothstep(3.4,4.8,p.y));
}
vec3 weatherOrigin(vec3 point,float angle,float turn){
 vec3 belt=point;
 belt.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*point.xz;
 if(!jovian || turn==0.)return belt;
 vec3 local=transpose(stormBasis)*point;
 if(local.z<=0.)return belt;
 vec2 uv=local.xy/stormAxes;
 float r=length(uv);
 if(r>=1.6)return belt;
 vec2 p=stormAxes*(mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*uv);
 vec3 prior=stormBasis*vec3(p,sqrt(max(0.,1.-dot(p,p))));
 return normalize(mix(prior,belt,smoothstep(1.,1.6,r)));
}

// Curved atmosphere. The upper boundary is 4.8 km above the reference ellipsoid.
// Integrate optical depth down to the opaque deck, marching toward the sun
// at two scales to retain distinct shadows beneath the bright caps.
vec3 volume(vec3 d,vec3 base,vec3 dye,float cover,vec3 sun){
 float down=max(.012,-d.y);
 float start=max(0.,(h-4.8)/down);
 float end=min(82.,(h+3.5)/down);
 if(start>=end)return base;
 float stepKm=(end-start)/80.;
 uvec2 cell=uvec2(gl_FragCoord.xy);
 uint m=cell.x*314159u+cell.y*113359u;
 m=(m^(m>>16u))*0x45d9f3bu;
 float jitter=float((m^(m>>16u))&65535u)/65536.;
 float trans=1.;
 vec3 L=vec3(0.);
 vec3 line=exoFrame[0]*.48;
 vec3 light=mix(vec3(1.,.87,.7),dye,.49);
 for(int i=0;i<80;i++){
   float dist=start+(float(i)+jitter)*stepKm;
   vec3 p=vec3(0,h,0)+d*dist;
   float density=plume(p,cover,1.,line);
   if(density<=.001)continue;
   float shadow=plume(p+sun*.22,cover,.6,line)*.6+
                plume(p+sun*.65,cover,.2,line)*1.25+
                plume(p+sun*1.52,cover,0.,line)*1.9;
   float opacity=1.-exp(-density*stepKm*4.2);
   vec3 shade=vec3(.069,.024,.035)+light*light*(2.55*exp(-shadow*2.17)+.12*exp(-shadow*.3));
   shade*=.38+.62*smoothstep(-1.,2.8,p.y);
   shade=mix(shade,vec3(.88,.38,.155),1.-exp(-dist*.019));
   L+=trans*opacity*shade;
   trans*=1.-opacity;
   if(trans<.009)break;
 }
 return L+base*trans;
}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*resolution)/resolution.y;
 float f=sin(look.x),g=cos(look.x);
 vec3 d=normalize(vec3(uv.x,g*uv.y-f,g+f*uv.y));
 d.xz=mat2(cos(look.y),-sin(look.y),sin(look.y),cos(look.y))*d.xz;
 vec3 center=vec3(0.,R+h,0.);
 float along=-d.y*(R+h),radial=h*(2.*R+h),disc=along*along-radial;
 vec3 sun=normalize(vec3(-.7,.54,.43));
 vec3 haze=vec3(.88,.38,.155);
 float air=exp(-h*.025);
 vec3 sky=haze*air*exp(-max(0.,d.y)*5.3)*(1.+4.*pow(max(dot(d,sun),0.),9.));
 if(d.y>-.02 && h<50.){
   vec3 q=d*12.+vec3(stormTurn*3.);
   float mist=eddy(q*.29)+.5*eddy(q+eddy(q*.46))+.19*eddy(q*3.+eddy(q));
   sky*=1.+.42*smoothstep(.0,.22,d.y)*(mist-.85);
 }
 vec3 light=sky;
 if(disc>0. && along>0.){
   float reach=radial/(along+sqrt(disc));
   vec3 point=normalize(center+d*reach);
   vec3 globe=exoFrame*point.xzy;
   vec3 jet=weatherOrigin(globe,gust.z,stormTurn);
   float mu=max(0.,dot(point,sun));
   float facing=max(0.,dot(-d,point));
   float km=reach/(resolution.y*sqrt(max(.05,facing)));
   vec2 st=vec2(.5+atan(jet.x,jet.z)/6.283185307,.5-asin(clamp(jet.y,-1.,1.))/3.141592654);
   vec3 dye=textureLod(mosaic,st,max(0.,log2(km/120.))).rgb;
   float threads=jovianThreads(mosaic,jet,jet,R,km);
   vec3 body=observedJupiter(dye)*(1.+threads);
   light=body*1.6*cloudIrradiance(mu);
   light=mix(light,haze*(.14+.65*mu),pow(1.-facing,4.)*.85);
   if(h<57.){
     float cover=clamp(.5+2.6*(dot(dye,vec3(.16,.45,.39))-.69)+.42*threads,0.,1.);
     light=mix(light,volume(d,light,dye,cover,sun),1.-smoothstep(9.,57.,h));
   }
   light=mix(light,sky,smoothstep(27.,76.,reach)*(1.-smoothstep(11.,59.,h)));
 }
 frag=vec4(pow(1.-exp(-max(light,vec3(0.))),vec3(1./2.2)),1.);
}
