const hn={"full.vert":`
out vec2 vP;void main(){vP=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(vP*2.-1.,0,1);}
`,"pi_ahead.frag":`


uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 even(uvec3 v){return (vec3(v>>8u)+1./2.)/16777216.0;}

struct Row{vec4 a,b,c;uvec4 u,n;};
uniform highp sampler2D uRows;uniform highp usampler2D uSeeds;
Row rowOf(int g,int i){int n=int(512.0),y=(i%n+n)%n;return Row(texelFetch(uRows,ivec2(3*y,g),0),texelFetch(uRows,ivec2(3*y+1,g),0),texelFetch(uRows,ivec2(3*y+2,g),0),texelFetch(uSeeds,ivec2(2*y,g),0),texelFetch(uSeeds,ivec2(2*y+1,g),0));}

uvec2 wide(Row r,int d){uvec2 v=r.u.yz;uint l=v.x+uint(d);v=uvec2(l,v.y+(d>=0?(l<v.x?1u:0u):(l>v.x?~0u:0u)));if(r.c.z+float(d)<0.){l=v.x+r.n.x;v=uvec2(l,v.y+r.n.y+(l<v.x?1u:0u));}else if(r.c.w-float(d)<0.){l=v.x-r.n.x;v=uvec2(l,v.y-r.n.y-(l>v.x?1u:0u));}return v;}
vec3 deal(Row r,int d,uint m){return even(pcg(uvec3(r.u.x+m,wide(r,d))));}

struct Body{vec3 oval;uint seed;float rounds;int kind;vec3 lobe;float neck,size;};
float join(float a,float b,float k){float h=max(k-abs(a-b),0.);return min(a,b)-h*h/(4.*k);}
float meet(float a,float b,float k){float h=max(k-abs(a-b),0.);return max(a,b)+h*h/(4.*k);}
const mat3 TURN=mat3(0.,-0.8,-0.6,0.8,0.6*0.6,-0.8*0.6,0.6,-0.8*0.6,0.8*0.8);

float balls(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));float d=most;for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;d=min(d,length(l-(h-1./2.)*0.45)-r);}return d;}
#ifdef COMET

vec4 near(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;l-=(h-1./2.)*0.45;float a=length(l);if(a-r<d.w)d=vec4(l/max(a,1./16777216.0),a-r);}return d;}
vec4 join(vec4 a,vec4 b,float k){float h=max(k-abs(a.w-b.w),0.),w=h/(2.*k);return vec4(mix(b.xyz,a.xyz,a.w<b.w?1.-w:w),min(a.w,b.w)-h*h/(4.*k));}

uniform mat4x3 uFlat[4];
vec4 core(vec3 q,vec3 s,float r,float l,mat4x3 A,mat4x3 B){vec3 a=q/s;float n=max(length(a),1./16777216.0);a/=n;vec4 t=max(a*A,0.),u=max(a*B,0.),t2=t*t,u2=u*u,t4=t2*t2,u4=u2*u2;float S=1.+dot(t4,t4)+dot(u4,u4),o=sqrt(sqrt(sqrt(S)));vec3 g=(a+A*(t4*t2*t)+B*(u4*u2*u))*(o/S)/s;float m=max(length(g),1./16777216.0);return vec4(g/m,(n*o-r)/max(m,1./l));}

vec4 rocks(vec3 q,uint seed,float kept,float most,vec3 up,float high){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);
  for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4+0.3;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);l-=(h-1./2.)*0.45;
    float over=max(high-dot(l,up),0.);if(over>=0.3)continue;float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4*(1.-over/0.3);l+=up*over;float a=length(l);if(a-r>=d.w)continue;
    vec4 o=vec4(l/max(a,1./16777216.0),a-r);vec3 x=h*2.-1.;x/=max(length(x),1./16777216.0);vec3 y=cross(x,vec3(h.yz-1./2.,h.x));y/=max(length(y),1./16777216.0);mat3 w=mat3(x,y,cross(x,y));vec3 t=l*w,s=abs(t)-r*0.62*(1.+vec3(0,1,2)/(4.+1.));
    for(int m=0;m<3;m++)if(s[m]>o.w)o=vec4(t[m]<0.?-w[m]:w[m],s[m]);if(o.w<d.w)d=o;}return d;}

float lie(float k,float h){float m=mod(k,4.*4.*4.);return fract(m*m*0.6180339887498949+h);}
float level(float k,float h){return k+0.9*lie(k,h);}
const float RISE=(1.-0.6)*(1.+0.9),SINK=0.6*(1.+0.9),SUM=0.047*3./2./(1.-0.47),FALL4=4.*0.47,BEND=(4.+1.)/2.*0.047*(6.283185307179586/2.0)*(6.283185307179586/2.0)*(FALL4+1.)*(FALL4*FALL4*FALL4*FALL4+FALL4*FALL4+1.);

float way(float d,float g,float L){return 2.*d/(g+sqrt(g*g+2.*0.1*BEND*L*max(d,0.)));}

vec4 waves(vec3 p,vec4 d,float h,float rounds,float cut,out vec4 a,out float bend){vec4 n=vec4(0),N=n,A=n,e=n;a=n;bend=0.;float s=0.047,w=6.283185307179586/2.0,u=0.,m=1.;vec3 y=p*w+6.283185307179586*h*vec3(1,2,3),mg=vec3(0);mat3 t=mat3(1);
  for(int i=0;i<3*2;i++){float on=min(rounds-float(i),1.);if(on<=0.)break;if(i==2){e=d+n;u=1./max(dot(e.xyz,e.xyz),1./16777216.0);y-=w*(t*e.xyz)*(e.w*u);N=n;A=a;n=a=vec4(0);}
    vec3 S=sin(y),K=cos(y);vec4 o=vec4(w*((K*K.yzx-S.zxy*S)*t),dot(S,K.yzx));if(i==1){m=1.+0.6*o.w;mg=0.6*o.xyz;}float f=cut/(s+cut);o*=on*s;n+=o;a+=o*f;bend+=(4.+1.)/2.*on*s*f*w*w;y=TURN*y*2.;t=TURN*t;w*=2.;s*=0.47;}
  if(u>0.){n.xyz=m*(n.xyz-e.xyz*(dot(n.xyz,e.xyz)*u))+mg*n.w;a.xyz=m*(a.xyz-e.xyz*(dot(a.xyz,e.xyz)*u))+mg*a.w;n.w*=m;a.w*=m;n+=N;a+=A;bend*=max(m,1.);}return n;}

vec4 terraces(vec4 d,vec4 e,float L,float h,float bend){vec3 f=d.xyz-e.xyz;float g=length(f),b=0.1*bend*L,y=e.w-d.w,eg=length(e.xyz),dg=length(d.xyz),k=floor(y)-2.;f/=max(g,1./16777216.0);
  for(int i=0;i<2;i++)if(mix(level(k+1.,h),level(k+2.,h),0.6)<y)k+=1.;k-=2.;float low=level(k,h);vec4 o=vec4(f,4.*4.);
  for(int i=0;i<4+1;i++){float top=level(k+1.,h),v=mix(low,top,0.6)-y,w=2.*v/(g+sqrt(g*g+2.*b*abs(v))+1./16777216.0),t=(e.w-top)/eg;if(max(w,t)<o.w)o=w>t?vec4(f,w):vec4(e.xyz/eg,t);low=top;k+=1.;}
  float far=way(d.w-RISE,dg,L);if(far>o.w)o=vec4(d.xyz/dg,far);if((d.w+SINK)/dg<o.w)o=vec4(d.xyz,d.w+SINK)/dg;o.w*=L;return o;}
float seen(Body b,float x){return max(min(b.rounds-log2(0.9/x),1.),0.);}

float room(Body b){float L=min(40.0/b.size,0.024),k=floor(b.rounds);return(1.-seen(b,L))*RISE*L+2.*(1.+0.6)*SUM*max(pow(0.47,k)*(1.-(b.rounds-k)*(1.-0.47))-pow(0.47,3.*2.),0.);}

float comet(vec3 p,Body b){float l=min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9,L=min(40.0/b.size,0.024),big=seen(b,L);vec4 d=core(p,b.oval,1.,l,uFlat[0],uFlat[1]);if(b.neck>0.)d=join(d,core(p-b.lobe,b.oval.zxy,b.neck,l,uFlat[2],uFlat[3]),0.4);
  vec3 h=even(pcg(uvec3(b.seed,4u,1u))),t=vec3(sqrt(max(1.-(2.*h.x-1.)*(2.*h.x-1.),0.))*vec2(cos(6.283185307179586*h.y),sin(6.283185307179586*h.y)),2.*h.x-1.)*0.01,q=p;
  if(d.w>2.*SUM+4.*L)d.w-=SUM+RISE*L*big;else{vec4 a;float bend;d+=waves(p,d,h.z,b.rounds,0.5*L,a,bend);vec4 e=d+vec4(t,dot(t,p));d+=a;float g=length(d.xyz);vec4 bare=vec4(d.xyz/g,way(d.w,g,1.));
    if(big>0.){if(bare.w>4.*L)bare.w-=RISE*L*big;else bare=mix(bare,terraces(vec4(d.xyz,d.w/L),vec4(e.xyz,e.w/L),L,h.z,bend),big);}d=bare;}
  uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d.w>s)return d.w-0.2*min(s,0.06)*2.;
    bool pit=(o&1)==1;float grown=min(b.rounds-float(o),1.),most=(pit?-d.w:d.w)/s+0.08,k=0.08*s,kept=exp2(-float(o)*(2.-1.7));
    if(pit){if(s<=0.13){vec4 m=near(q/s,seed,kept*0.2,most);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);m=-join(-m,vec4(d.xyz,d.w+0.18*s*grown),k);d=-join(-d,m,k);}}}
    else if(s<=0.06){vec4 m=rocks(q/s,seed,kept*0.6,most,d.xyz,d.w/s);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);float g=max(min(2.0*dot(d.xyz,d.xyz),1.),1./16777216.0);m=-join(-m,vec4(-d.xyz,0.2*s*grown*g-d.w),k);d=join(m,d,k*g);}}
    q=TURN*q;d.xyz=TURN*d.xyz;s/=2.0;seed+=1664525u;}
  return d.w;}
#endif
float ground(vec3 p,Body b){
#ifdef COMET
  return comet(p,b);
#endif
  float d=(length(p/b.oval)-1.)*min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9;vec3 q=p;uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d>s)return d-0.12*s*2.;float grown=min(b.rounds-float(o),1.),most=d/s+0.3,m=balls(q/s,seed,0.7,most);
    if(m<most){m=meet(s*(m+(1.-grown)/2.),d-0.12*s*grown,0.3*s);d=join(m,d,0.3*s);}
    q=TURN*q;s/=2.0;seed+=1664525u;}
  return d;}
vec3 slope(vec3 p,Body b,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*ground(p+k.xyy*e,b)+k.yyx*ground(p+k.yyx*e,b)+k.yxy*ground(p+k.yxy*e,b)+k.xxx*ground(p+k.xxx*e,b));}

bool reach(vec3 at,vec3 d,inout float s,float e,inout Body b,float per,float fine,float tiny,int most){float w=s*per,z,m=-1.;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float g=ground(at+d*s,b);if(g<w/2.){s+=g;return true;}z=max(g,w);
  for(int i=1;i<most;i++){float q=s+z;w=q*per;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float h=ground(at+d*q,b);if(z<=g+h||z<=w){if(h<w/2.){s=q+h;return true;}m=mix(m,(h-g)/z,0.3);s=q;g=h;if(s>e)return false;}else m=-1.;z=max(2.*g/(1.-m),w);}return true;}

float keep(Body b,float w){
#ifdef COMET
  return w*(1.+4.*0.2)+room(b);
#endif
  return w*(1.+4.*0.12);}
bool cone(vec3 at,vec3 d,inout float s,float e,Body b,float per,float fine,float tiny,int most){for(int i=0;i<most;i++){float w=s*per+tiny;b.rounds=max(min(log2(0.9/(2.*w)),fine),0.);float g=ground(at+d*s,b)-keep(b,w);if(g<w/4.)return true;s+=g/(1.+per);if(s>e)return false;}return true;}

float open(vec3 p,vec3 n,Body b,float reach){float o=0.,w=1.,h=reach,all=b.rounds;for(int k=0;k<4;k++){b.rounds=min(all,log2(0.9*2.*4./h));o+=max(h-ground(p+n*h,b),0.)/h*w;h/=2.;w/=2.;}return max(1.-o/2.,0.);}

float free(vec3 p,vec3 s,Body b,float start,float soft,int n){float t=start,k=1.,all=b.rounds;for(int i=0;i<n;i++){b.rounds=min(all,log2(0.9*20.0/t));float d=ground(p+s*t,b);k=min(k,d/(soft*t)+1./2.);if(k<=0.||t>2.*1.45)break;t+=max(d,max(start,t/(4.*4.*4.)));}return max(min(k,1.),0.);}

vec4 quatOf(vec3 u){float a=sqrt(1.-u.x),b=sqrt(u.x);return vec4(a*sin(6.283185307179586*u.y),a*cos(6.283185307179586*u.y),b*sin(6.283185307179586*u.z),b*cos(6.283185307179586*u.z));}
vec4 mulq(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec3 turnq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 standing(vec3 a,vec3 b,float gone){float rate=floor((b.z*2.-1.)*1.0*16.0+1./2.),f=6.283185307179586*fract(gone*rate/16.0)/2.,z=b.x*2.-1.,s=sqrt(1.-z*z);return mulq(vec4(vec3(s*cos(6.283185307179586*b.y),s*sin(6.283185307179586*b.y),z)*sin(f),cos(f)),quatOf(a));}
vec3 ovalOf(float h){float x=fract(h*2048.0);return vec3(1.,1.-0.25*x,1.-0.25*h);}

flat in vec3 vAt,vOval;flat in float vR,vBig;flat in vec4 vStand;flat in uint vSeed;uniform mat3 uBack;uniform vec2 uJit,uAspect,uFull;uniform float uFov,uDot;
void main(){vec3 d=normalize(uBack*vec3((gl_FragCoord.xy*2.*4./uFull*2.-1.-uJit)*uAspect/uFov,1.));float per=3.*2./uDot,S=vR*1.015,tc=dot(vAt,d),H=S*1.45,far2=dot(vAt-d*tc,vAt-d*tc);H+=per*max(tc+H,0.);float h=H*H-far2;if(vR<=0.||h<0.)discard;
  float s=max(tc-sqrt(h),0.)/S;vec4 back=vec4(-vStand.xyz,vStand.w);if(!cone(turnq(back,-vAt/S),turnq(back,d),s,(tc+sqrt(h))/S,Body(vOval,vSeed,1.,0,vec3(0),0.,1.),per,log2(0.9*S/5e-05),0.001*0.001,int(64.0)*2))discard;gl_FragDepth=1./(1.+s*S);}
`,"pi_block.vert":`

layout(location=0) in vec2 aBlock;out vec2 vCell;void main(){vCell=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 p=(aBlock+vCell)*16.0/512.0;gl_Position=vec4(p*2.-1.,0,1);}
`,"pi_cloth.frag":`


uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 even(uvec3 v){return (vec3(v>>8u)+1./2.)/16777216.0;}

struct Row{vec4 a,b,c;uvec4 u,n;};
uniform highp sampler2D uRows;uniform highp usampler2D uSeeds;
Row rowOf(int g,int i){int n=int(512.0),y=(i%n+n)%n;return Row(texelFetch(uRows,ivec2(3*y,g),0),texelFetch(uRows,ivec2(3*y+1,g),0),texelFetch(uRows,ivec2(3*y+2,g),0),texelFetch(uSeeds,ivec2(2*y,g),0),texelFetch(uSeeds,ivec2(2*y+1,g),0));}

uvec2 wide(Row r,int d){uvec2 v=r.u.yz;uint l=v.x+uint(d);v=uvec2(l,v.y+(d>=0?(l<v.x?1u:0u):(l>v.x?~0u:0u)));if(r.c.z+float(d)<0.){l=v.x+r.n.x;v=uvec2(l,v.y+r.n.y+(l<v.x?1u:0u));}else if(r.c.w-float(d)<0.){l=v.x-r.n.x;v=uvec2(l,v.y-r.n.y-(l>v.x?1u:0u));}return v;}
vec3 deal(Row r,int d,uint m){return even(pcg(uvec3(r.u.x+m,wide(r,d))));}

uniform int uAt;uniform float uFrom;
float clump(vec2 p){int G=2*int(12.0),here=uAt+int(floor((p.x-uFrom)/120.0));Row m=rowOf(G,here);if(m.a.w<=0.)return 1.;float W=0.;for(int a=-1;a<=1;a++){Row q=rowOf(G,here+a);if(q.a.w<=0.)continue;int d0=int(floor((p.y-q.a.y)/q.a.z));for(int b=-1;b<=1;b++){vec3 h=deal(q,d0+b,1u);vec2 X=p-vec2(q.a.x+h.x*120.0,q.a.y+(float(d0+b)+h.y)*q.a.z);float e=1.-dot(X,X)/(120.0*120.0);if(e<=0.)continue;
  for(int n=0;n<2;n++){float f=q.b.x+h.z+float(n)/2.,whole=floor(f);vec3 z=deal(q,d0+b,2u+2u*uint(q.b.y+whole)+uint(n));float S=5.0*(f-whole),ky=6.283185307179586/(60.0*(1.+(z.y-1./2.)/2.))/sqrt(1.+2.5*2.5);W+=(1.-cos(6.283185307179586*(f-whole)))/2.*e*e*cos(ky*(S*X.x+X.y)+6.283185307179586*z.x);}}}return exp(m.a.w*W)*m.b.z;}

in vec2 vP;out vec4 o;uniform float uSpan;uniform vec2 uMid;void main(){o=vec4(clump(uMid+(vP-1./2.)*uSpan));}
`,"pi_haze.frag":`


uniform vec4 uCam;uniform vec3 uSun,uSunE,uSatE;uniform highp sampler2DArray uCloth,uLamp;uniform sampler2D uIce,uDeep,uShare,uStray;uniform vec4 uCloths[3];uniform float uZone[3+2],uHighs[3+2],uTie;uniform vec2 uRim;uniform float uFlat,uSunWide;
const vec4 EIGHTS=vec4(1,3,3+2,4+3)/(2.*4.);
float sent(float x){return 0.15350776236490765*pow(max(3.141592653589793-x,0.),3.09);}
vec3 whiteOf(vec3 ice){vec3 w=ice*0.85/sent(0.10471975511965978),q=w*w;return w/sqrt(sqrt(1.+q*q));}
vec3 lawOf(vec3 ice,float x){return exp(uTie*log(max(whiteOf(ice)*sent(x)/max(ice,vec3(0.001)),vec3(0.001*0.001))));}
float matte(float x){return 0.8488263631567752*(sin(x)+(3.141592653589793-x)*cos(x));}
int zoneOf(float r){int z=0;for(int k=1;k<3+2;k++)if(r>=uZone[k])z=k;return z;}
vec4 iceAt(float r,float wide){vec2 n=vec2(textureSize(uIce,0));float x=(r-uRim.x)/(uRim.y-uRim.x);if(x<0.||x>1.)return vec4(0);return texture(uIce,vec2((x*(n.x-1.)+1./2.)/n.x,(log2(max(wide*n.x/(uRim.y-uRim.x),1.))+1./2.)/n.y));}
vec2 deepest(float r){float n=float(textureSize(uDeep,0).x),x=(r-uRim.x)/(uRim.y-uRim.x);return x<0.||x>1.?vec2(0):texture(uDeep,vec2((x*(n-1.)+1./2.)/n,1./2.)).rg;}
float deepAt(float r){return deepest(r).x;}
float pileOf(float z,float h){return max(min((1.+tanh(z/(h*1.1026577908435842))/tanh(3.))/2.,1.),0.);}
float radiusOf(vec2 p){float o=2.*uCam.x*p.x+dot(p,p);return uCam.x+o/(sqrt(uCam.x*uCam.x+o)+uCam.x);}

vec2 clothAt(vec2 p,int k,out float in_){vec4 c=uCloths[k];vec2 q=vec2(p.x-c.x,p.y-c.y+c.w*(p.x-c.x))*c.z;in_=c.z>0.?max(min((1./2.-max(abs(q.x),abs(q.y)))*8.0,1.),0.):0.;if(k==2)in_*=max(min(2.-4.*length(vec3(p,uCam.y))*c.z,1.),0.);return q+1./2.;}
vec3 mapHere(vec2 p,out ivec2 which){float a;for(int k=0;k<3;k++){vec2 u=clothAt(p,k,a);if(a>0.){which=ivec2(k,k<2?k+1:-1);return vec3(u,a);}}which=ivec2(-1);return vec3(0);}
float clumpAt(vec2 p){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0)return 1.;float a=textureLod(uCloth,vec3(u.xy,w.x),0.).r,b=1.,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(1.,textureLod(uCloth,vec3(v,w.y),0.).r,w.y==2?k:1.);}return mix(b,a,u.z);}

float liesAt(vec2 p,float r,float ice){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return ice;vec2 d=deepest(r);return mix(ice,d.x*min(clumpAt(p),max(d.y,1.)),(w.x==2?u.z:1.)*uTie);}

float ramp4(vec4 v,float u){float x=u*4.-1./2.;return x<0.?v.x*2.*u*4.:x<1.?mix(v.x,v.y,x):x<2.?mix(v.y,v.z,x-1.):v.z+(v.w-v.z)*(x-2.);}
float overAt(vec2 p,float under,float all){float flat_=under*all/max(abs(uSun.z),0.001);ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return flat_;float a=ramp4(textureLod(uLamp,vec3(u.xy,w.x),0.),under),b=flat_,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(flat_,ramp4(textureLod(uLamp,vec3(v,w.y),0.),under),w.y==2?k:1.);}return mix(b,a,u.z);}

float haze(float t,int zone){return texture(uShare,vec2(log2(max(2.*t/(480.0*0.00390625),1.))/(12.0+2.),(float(zone)+1./2.)/(3.+2.))).r;}

vec3 strayAt(float all,float under,vec3 white){vec4 g=texture(uStray,vec2(sqrt(all)/4.,under));return white*g.r/(1.-white*g.g)*uSunE;}
float onceAt(float all,float under,float white){return 1.-white*texture(uStray,vec2(sqrt(all)/4.,under)).g;}
float saturnAt(float all,float under){return texture(uStray,vec2(sqrt(all)/4.,under)).b;}

float daylight(vec2 p){vec3 s=normalize(uSun+vec3(0,0,uSun.z*(uFlat-1.)));vec2 q=(p+vec2(uCam.x,0))/uCam.z;float c=dot(q,s.xy),d=sqrt(max(dot(q,q)-c*c,0.));return c>=0.?1.:max(min((d-1.)/(uSunWide*2.*abs(c))+1./2.,1.),0.);}

in vec2 vP;layout(location=0) out vec4 o;layout(location=1) out vec4 oThru;uniform sampler2D uNear;uniform mat3 uBack;uniform vec2 uJit,uAspect;uniform float uFov,uPix;
float grew(float y){return abs(y)<0.001?1.-y/2.:(1.-exp(-y))/y;}
float dims(float before,float y){return y<0.?exp(-before-y)*grew(-y):exp(-before)*grew(y);}
void main(){vec2 n=vP*2.-1.-uJit;vec3 d=normalize(uBack*vec3(n*uAspect/uFov,1.));vec4 own=texelFetch(uNear,ivec2(gl_FragCoord.xy),0);bool hit=own.a>0.;vec3 L=vec3(0);float T=1.,end=hit?own.a:1e+30;
  {vec3 c=vec3(uCam.x,0,uCam.y)/uCam.z,s=vec3(1,1,uFlat);vec3 a=c*s,b=d*s;float A=dot(b,b),B=dot(a,b),C=dot(a,a)-1.,q=B*B-A*C;if(q>0.&&B<0.)end=min(end,(-B-sqrt(q))/A*uCam.z);}
  float dz=abs(d.z)<0.001*0.001?(d.z<0.?-0.001:0.001)*0.001:d.z,mid=-uCam.y/dz,here=max(mid,0.),r=radiusOf(d.xy*here),flat_=max(sqrt(dot(d.xy,d.xy)),1./2048.0);bool high=abs(uCam.y)>480.0*11.0;
  float c_=(uCam.x*d.x+here*flat_*flat_)/r/flat_,h=uHighs[zoneOf(r)]*1.1026577908435842;vec4 ice=iceAt(r,here/uPix*sqrt(c_*c_/(dz*dz)+1.-c_*c_));
  if(high&&(mid<=0.||mid>=end||ice.a<=0.)){o=vec4(0);oThru=vec4(1);return;}
  float x=acos(max(min(-dot(d,uSun),1.),-1.)),hot=uTie*exp(-x/0.09),mu=abs(dz),mu0=max(abs(uSun.z),1./2048.0),glow=sent(acos(max(min(d.x,1.),-1.)));
  if(high){vec2 p=d.xy*mid;float all=liesAt(p,r,ice.a),t1=all/mu,t0=overAt(p,1.,all),y=t1-t0;bool same=uCam.y*uSun.z>0.;if(same){y=t1+t0;y-=min(hot*sqrt(t1*t0),min(t1,t0));}
    vec3 white=whiteOf(ice.rgb),law=lawOf(ice.rgb,x);L=ice.rgb*uSunE/(4.*3.141592653589793)*law*daylight(p)*t1*(same?grew(y):dims(t0,y))+uTie*white*(strayAt(all,1./2.,white)+uSatE*saturnAt(all,1./2.)*glow/(4.*3.141592653589793))*(1.-exp(-t1));T=exp(-t1);}
  else{float a=max((sign(-dz)*3.*h-uCam.y)/dz,0.),b=min((sign(dz)*3.*h-uCam.y)/dz,end);
    if(b>a){float s0=min(abs(uCam.y)<3.*h?h/4.:b-a,b-a),jump=log2(1.+(b-a)/s0),m=20.0,s=0.,z=uCam.y+dz*a,pile=pileOf(z,h/1.1026577908435842),gone=0.;vec2 p=d.xy*a;float rr=radiusOf(p),all=liesAt(p,rr,iceAt(rr,a/uPix).a),t0=overAt(p,uSun.z>0.?1.-pile:pile,all);
      for(float i=1.;i<=m;i++){float s1=s0*(exp2(jump*i/m)-1.),mt=a+(s+s1)/2.;vec2 p1=d.xy*(a+s1),pm=d.xy*mt;float z1=uCam.y+dz*(a+s1),pile1=pileOf(z1,h/1.1026577908435842);rr=radiusOf(pm);vec4 w=iceAt(rr,mt/uPix);all=liesAt(pm,rr,w.a);
        float in_=abs(z1-z)>h*0.001?abs(pile1-pile)/mu:(1.-pow(tanh((z+z1)/(2.*h)),2.))/(2.*h)*(s1-s),full=all*in_,part=full*haze(mt,zoneOf(rr)),under=(pile+pile1)/2.,t1=overAt(p1,uSun.z>0.?1.-pile1:pile1,all);if(uSun.z>0.)under=1.-under;
        vec3 white=whiteOf(w.rgb),law=lawOf(w.rgb,x);L+=T*part*(w.rgb*uSunE/(4.*3.141592653589793)*law*daylight(pm)*dims(t0-min(hot*sqrt(gone*t0),t0),part+t1-t0)+uTie*white*(strayAt(all,under,white)+uSatE*saturnAt(all,under)*glow/(4.*3.141592653589793))*grew(part));
        gone+=full;T*=exp(-part);s=s1;z=z1;pile=pile1;t0=t1;}}
    if(hit){L+=T*own.rgb;T=0.;}}
  o=vec4(L,0);oThru=vec4(T);}
`,"pi_keep.frag":`

in vec2 vCell;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform highp sampler2DArray uSame;void main(){ivec2 c=ivec2(gl_FragCoord.xy);o0=texelFetch(uSame,ivec3(c,0),0);o1=texelFetch(uSame,ivec3(c,1),0);}
`,"pi_lamp.frag":`


uniform vec4 uCam;uniform vec3 uSun,uSunE,uSatE;uniform highp sampler2DArray uCloth,uLamp;uniform sampler2D uIce,uDeep,uShare,uStray;uniform vec4 uCloths[3];uniform float uZone[3+2],uHighs[3+2],uTie;uniform vec2 uRim;uniform float uFlat,uSunWide;
const vec4 EIGHTS=vec4(1,3,3+2,4+3)/(2.*4.);
float sent(float x){return 0.15350776236490765*pow(max(3.141592653589793-x,0.),3.09);}
vec3 whiteOf(vec3 ice){vec3 w=ice*0.85/sent(0.10471975511965978),q=w*w;return w/sqrt(sqrt(1.+q*q));}
vec3 lawOf(vec3 ice,float x){return exp(uTie*log(max(whiteOf(ice)*sent(x)/max(ice,vec3(0.001)),vec3(0.001*0.001))));}
float matte(float x){return 0.8488263631567752*(sin(x)+(3.141592653589793-x)*cos(x));}
int zoneOf(float r){int z=0;for(int k=1;k<3+2;k++)if(r>=uZone[k])z=k;return z;}
vec4 iceAt(float r,float wide){vec2 n=vec2(textureSize(uIce,0));float x=(r-uRim.x)/(uRim.y-uRim.x);if(x<0.||x>1.)return vec4(0);return texture(uIce,vec2((x*(n.x-1.)+1./2.)/n.x,(log2(max(wide*n.x/(uRim.y-uRim.x),1.))+1./2.)/n.y));}
vec2 deepest(float r){float n=float(textureSize(uDeep,0).x),x=(r-uRim.x)/(uRim.y-uRim.x);return x<0.||x>1.?vec2(0):texture(uDeep,vec2((x*(n-1.)+1./2.)/n,1./2.)).rg;}
float deepAt(float r){return deepest(r).x;}
float pileOf(float z,float h){return max(min((1.+tanh(z/(h*1.1026577908435842))/tanh(3.))/2.,1.),0.);}
float radiusOf(vec2 p){float o=2.*uCam.x*p.x+dot(p,p);return uCam.x+o/(sqrt(uCam.x*uCam.x+o)+uCam.x);}

vec2 clothAt(vec2 p,int k,out float in_){vec4 c=uCloths[k];vec2 q=vec2(p.x-c.x,p.y-c.y+c.w*(p.x-c.x))*c.z;in_=c.z>0.?max(min((1./2.-max(abs(q.x),abs(q.y)))*8.0,1.),0.):0.;if(k==2)in_*=max(min(2.-4.*length(vec3(p,uCam.y))*c.z,1.),0.);return q+1./2.;}
vec3 mapHere(vec2 p,out ivec2 which){float a;for(int k=0;k<3;k++){vec2 u=clothAt(p,k,a);if(a>0.){which=ivec2(k,k<2?k+1:-1);return vec3(u,a);}}which=ivec2(-1);return vec3(0);}
float clumpAt(vec2 p){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0)return 1.;float a=textureLod(uCloth,vec3(u.xy,w.x),0.).r,b=1.,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(1.,textureLod(uCloth,vec3(v,w.y),0.).r,w.y==2?k:1.);}return mix(b,a,u.z);}

float liesAt(vec2 p,float r,float ice){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return ice;vec2 d=deepest(r);return mix(ice,d.x*min(clumpAt(p),max(d.y,1.)),(w.x==2?u.z:1.)*uTie);}

float ramp4(vec4 v,float u){float x=u*4.-1./2.;return x<0.?v.x*2.*u*4.:x<1.?mix(v.x,v.y,x):x<2.?mix(v.y,v.z,x-1.):v.z+(v.w-v.z)*(x-2.);}
float overAt(vec2 p,float under,float all){float flat_=under*all/max(abs(uSun.z),0.001);ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return flat_;float a=ramp4(textureLod(uLamp,vec3(u.xy,w.x),0.),under),b=flat_,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(flat_,ramp4(textureLod(uLamp,vec3(v,w.y),0.),under),w.y==2?k:1.);}return mix(b,a,u.z);}

float haze(float t,int zone){return texture(uShare,vec2(log2(max(2.*t/(480.0*0.00390625),1.))/(12.0+2.),(float(zone)+1./2.)/(3.+2.))).r;}

vec3 strayAt(float all,float under,vec3 white){vec4 g=texture(uStray,vec2(sqrt(all)/4.,under));return white*g.r/(1.-white*g.g)*uSunE;}
float onceAt(float all,float under,float white){return 1.-white*texture(uStray,vec2(sqrt(all)/4.,under)).g;}
float saturnAt(float all,float under){return texture(uStray,vec2(sqrt(all)/4.,under)).b;}

float daylight(vec2 p){vec3 s=normalize(uSun+vec3(0,0,uSun.z*(uFlat-1.)));vec2 q=(p+vec2(uCam.x,0))/uCam.z;float c=dot(q,s.xy),d=sqrt(max(dot(q,q)-c*c,0.));return c>=0.?1.:max(min((d-1.)/(uSunWide*2.*abs(c))+1./2.,1.),0.);}

in vec2 vP;out vec4 o;uniform int uLevel;
float lies(vec2 p){vec4 c=uCloths[uLevel];vec2 d=deepest(uCam.x+p.x+p.y*p.y/(2.*uCam.x));return d.x*min(textureLod(uCloth,vec3((p-c.xy)*c.z+1./2.,uLevel),0.).r,max(d.y,1.));}
void main(){vec4 c=uCloths[uLevel];vec2 p=c.xy+(vP-1./2.)/c.z;float h=uHighs[zoneOf(uCam.x+p.x)]*1.1026577908435842,up=max(abs(uSun.z),0.001);vec2 s=uSun.xy/up;vec4 sum=vec4(0);int m=int(16.0);
  for(int k=0;k<4;k++){float z0=atanh(1.-2.*EIGHTS[k])*h,z1=max(z0+h,3.*h),last=tanh(z0/h);
    for(int i=1;i<=m;i++){float b=mix(z0,z1,float(i)/float(m)),now=i==m?1.:tanh(b/h);sum[k]+=(now-last)/2.*lies(p+s*(b-(z1-z0)/(2.*float(m))-z0));last=now;}}
  o=sum/up;}
`,"pi_lit.frag":`


uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 even(uvec3 v){return (vec3(v>>8u)+1./2.)/16777216.0;}

struct Row{vec4 a,b,c;uvec4 u,n;};
uniform highp sampler2D uRows;uniform highp usampler2D uSeeds;
Row rowOf(int g,int i){int n=int(512.0),y=(i%n+n)%n;return Row(texelFetch(uRows,ivec2(3*y,g),0),texelFetch(uRows,ivec2(3*y+1,g),0),texelFetch(uRows,ivec2(3*y+2,g),0),texelFetch(uSeeds,ivec2(2*y,g),0),texelFetch(uSeeds,ivec2(2*y+1,g),0));}

uvec2 wide(Row r,int d){uvec2 v=r.u.yz;uint l=v.x+uint(d);v=uvec2(l,v.y+(d>=0?(l<v.x?1u:0u):(l>v.x?~0u:0u)));if(r.c.z+float(d)<0.){l=v.x+r.n.x;v=uvec2(l,v.y+r.n.y+(l<v.x?1u:0u));}else if(r.c.w-float(d)<0.){l=v.x-r.n.x;v=uvec2(l,v.y-r.n.y-(l>v.x?1u:0u));}return v;}
vec3 deal(Row r,int d,uint m){return even(pcg(uvec3(r.u.x+m,wide(r,d))));}

struct Body{vec3 oval;uint seed;float rounds;int kind;vec3 lobe;float neck,size;};
float join(float a,float b,float k){float h=max(k-abs(a-b),0.);return min(a,b)-h*h/(4.*k);}
float meet(float a,float b,float k){float h=max(k-abs(a-b),0.);return max(a,b)+h*h/(4.*k);}
const mat3 TURN=mat3(0.,-0.8,-0.6,0.8,0.6*0.6,-0.8*0.6,0.6,-0.8*0.6,0.8*0.8);

float balls(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));float d=most;for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;d=min(d,length(l-(h-1./2.)*0.45)-r);}return d;}
#ifdef COMET

vec4 near(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;l-=(h-1./2.)*0.45;float a=length(l);if(a-r<d.w)d=vec4(l/max(a,1./16777216.0),a-r);}return d;}
vec4 join(vec4 a,vec4 b,float k){float h=max(k-abs(a.w-b.w),0.),w=h/(2.*k);return vec4(mix(b.xyz,a.xyz,a.w<b.w?1.-w:w),min(a.w,b.w)-h*h/(4.*k));}

uniform mat4x3 uFlat[4];
vec4 core(vec3 q,vec3 s,float r,float l,mat4x3 A,mat4x3 B){vec3 a=q/s;float n=max(length(a),1./16777216.0);a/=n;vec4 t=max(a*A,0.),u=max(a*B,0.),t2=t*t,u2=u*u,t4=t2*t2,u4=u2*u2;float S=1.+dot(t4,t4)+dot(u4,u4),o=sqrt(sqrt(sqrt(S)));vec3 g=(a+A*(t4*t2*t)+B*(u4*u2*u))*(o/S)/s;float m=max(length(g),1./16777216.0);return vec4(g/m,(n*o-r)/max(m,1./l));}

vec4 rocks(vec3 q,uint seed,float kept,float most,vec3 up,float high){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);
  for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4+0.3;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);l-=(h-1./2.)*0.45;
    float over=max(high-dot(l,up),0.);if(over>=0.3)continue;float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4*(1.-over/0.3);l+=up*over;float a=length(l);if(a-r>=d.w)continue;
    vec4 o=vec4(l/max(a,1./16777216.0),a-r);vec3 x=h*2.-1.;x/=max(length(x),1./16777216.0);vec3 y=cross(x,vec3(h.yz-1./2.,h.x));y/=max(length(y),1./16777216.0);mat3 w=mat3(x,y,cross(x,y));vec3 t=l*w,s=abs(t)-r*0.62*(1.+vec3(0,1,2)/(4.+1.));
    for(int m=0;m<3;m++)if(s[m]>o.w)o=vec4(t[m]<0.?-w[m]:w[m],s[m]);if(o.w<d.w)d=o;}return d;}

float lie(float k,float h){float m=mod(k,4.*4.*4.);return fract(m*m*0.6180339887498949+h);}
float level(float k,float h){return k+0.9*lie(k,h);}
const float RISE=(1.-0.6)*(1.+0.9),SINK=0.6*(1.+0.9),SUM=0.047*3./2./(1.-0.47),FALL4=4.*0.47,BEND=(4.+1.)/2.*0.047*(6.283185307179586/2.0)*(6.283185307179586/2.0)*(FALL4+1.)*(FALL4*FALL4*FALL4*FALL4+FALL4*FALL4+1.);

float way(float d,float g,float L){return 2.*d/(g+sqrt(g*g+2.*0.1*BEND*L*max(d,0.)));}

vec4 waves(vec3 p,vec4 d,float h,float rounds,float cut,out vec4 a,out float bend){vec4 n=vec4(0),N=n,A=n,e=n;a=n;bend=0.;float s=0.047,w=6.283185307179586/2.0,u=0.,m=1.;vec3 y=p*w+6.283185307179586*h*vec3(1,2,3),mg=vec3(0);mat3 t=mat3(1);
  for(int i=0;i<3*2;i++){float on=min(rounds-float(i),1.);if(on<=0.)break;if(i==2){e=d+n;u=1./max(dot(e.xyz,e.xyz),1./16777216.0);y-=w*(t*e.xyz)*(e.w*u);N=n;A=a;n=a=vec4(0);}
    vec3 S=sin(y),K=cos(y);vec4 o=vec4(w*((K*K.yzx-S.zxy*S)*t),dot(S,K.yzx));if(i==1){m=1.+0.6*o.w;mg=0.6*o.xyz;}float f=cut/(s+cut);o*=on*s;n+=o;a+=o*f;bend+=(4.+1.)/2.*on*s*f*w*w;y=TURN*y*2.;t=TURN*t;w*=2.;s*=0.47;}
  if(u>0.){n.xyz=m*(n.xyz-e.xyz*(dot(n.xyz,e.xyz)*u))+mg*n.w;a.xyz=m*(a.xyz-e.xyz*(dot(a.xyz,e.xyz)*u))+mg*a.w;n.w*=m;a.w*=m;n+=N;a+=A;bend*=max(m,1.);}return n;}

vec4 terraces(vec4 d,vec4 e,float L,float h,float bend){vec3 f=d.xyz-e.xyz;float g=length(f),b=0.1*bend*L,y=e.w-d.w,eg=length(e.xyz),dg=length(d.xyz),k=floor(y)-2.;f/=max(g,1./16777216.0);
  for(int i=0;i<2;i++)if(mix(level(k+1.,h),level(k+2.,h),0.6)<y)k+=1.;k-=2.;float low=level(k,h);vec4 o=vec4(f,4.*4.);
  for(int i=0;i<4+1;i++){float top=level(k+1.,h),v=mix(low,top,0.6)-y,w=2.*v/(g+sqrt(g*g+2.*b*abs(v))+1./16777216.0),t=(e.w-top)/eg;if(max(w,t)<o.w)o=w>t?vec4(f,w):vec4(e.xyz/eg,t);low=top;k+=1.;}
  float far=way(d.w-RISE,dg,L);if(far>o.w)o=vec4(d.xyz/dg,far);if((d.w+SINK)/dg<o.w)o=vec4(d.xyz,d.w+SINK)/dg;o.w*=L;return o;}
float seen(Body b,float x){return max(min(b.rounds-log2(0.9/x),1.),0.);}

float room(Body b){float L=min(40.0/b.size,0.024),k=floor(b.rounds);return(1.-seen(b,L))*RISE*L+2.*(1.+0.6)*SUM*max(pow(0.47,k)*(1.-(b.rounds-k)*(1.-0.47))-pow(0.47,3.*2.),0.);}

float comet(vec3 p,Body b){float l=min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9,L=min(40.0/b.size,0.024),big=seen(b,L);vec4 d=core(p,b.oval,1.,l,uFlat[0],uFlat[1]);if(b.neck>0.)d=join(d,core(p-b.lobe,b.oval.zxy,b.neck,l,uFlat[2],uFlat[3]),0.4);
  vec3 h=even(pcg(uvec3(b.seed,4u,1u))),t=vec3(sqrt(max(1.-(2.*h.x-1.)*(2.*h.x-1.),0.))*vec2(cos(6.283185307179586*h.y),sin(6.283185307179586*h.y)),2.*h.x-1.)*0.01,q=p;
  if(d.w>2.*SUM+4.*L)d.w-=SUM+RISE*L*big;else{vec4 a;float bend;d+=waves(p,d,h.z,b.rounds,0.5*L,a,bend);vec4 e=d+vec4(t,dot(t,p));d+=a;float g=length(d.xyz);vec4 bare=vec4(d.xyz/g,way(d.w,g,1.));
    if(big>0.){if(bare.w>4.*L)bare.w-=RISE*L*big;else bare=mix(bare,terraces(vec4(d.xyz,d.w/L),vec4(e.xyz,e.w/L),L,h.z,bend),big);}d=bare;}
  uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d.w>s)return d.w-0.2*min(s,0.06)*2.;
    bool pit=(o&1)==1;float grown=min(b.rounds-float(o),1.),most=(pit?-d.w:d.w)/s+0.08,k=0.08*s,kept=exp2(-float(o)*(2.-1.7));
    if(pit){if(s<=0.13){vec4 m=near(q/s,seed,kept*0.2,most);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);m=-join(-m,vec4(d.xyz,d.w+0.18*s*grown),k);d=-join(-d,m,k);}}}
    else if(s<=0.06){vec4 m=rocks(q/s,seed,kept*0.6,most,d.xyz,d.w/s);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);float g=max(min(2.0*dot(d.xyz,d.xyz),1.),1./16777216.0);m=-join(-m,vec4(-d.xyz,0.2*s*grown*g-d.w),k);d=join(m,d,k*g);}}
    q=TURN*q;d.xyz=TURN*d.xyz;s/=2.0;seed+=1664525u;}
  return d.w;}
#endif
float ground(vec3 p,Body b){
#ifdef COMET
  return comet(p,b);
#endif
  float d=(length(p/b.oval)-1.)*min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9;vec3 q=p;uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d>s)return d-0.12*s*2.;float grown=min(b.rounds-float(o),1.),most=d/s+0.3,m=balls(q/s,seed,0.7,most);
    if(m<most){m=meet(s*(m+(1.-grown)/2.),d-0.12*s*grown,0.3*s);d=join(m,d,0.3*s);}
    q=TURN*q;s/=2.0;seed+=1664525u;}
  return d;}
vec3 slope(vec3 p,Body b,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*ground(p+k.xyy*e,b)+k.yyx*ground(p+k.yyx*e,b)+k.yxy*ground(p+k.yxy*e,b)+k.xxx*ground(p+k.xxx*e,b));}

bool reach(vec3 at,vec3 d,inout float s,float e,inout Body b,float per,float fine,float tiny,int most){float w=s*per,z,m=-1.;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float g=ground(at+d*s,b);if(g<w/2.){s+=g;return true;}z=max(g,w);
  for(int i=1;i<most;i++){float q=s+z;w=q*per;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float h=ground(at+d*q,b);if(z<=g+h||z<=w){if(h<w/2.){s=q+h;return true;}m=mix(m,(h-g)/z,0.3);s=q;g=h;if(s>e)return false;}else m=-1.;z=max(2.*g/(1.-m),w);}return true;}

float keep(Body b,float w){
#ifdef COMET
  return w*(1.+4.*0.2)+room(b);
#endif
  return w*(1.+4.*0.12);}
bool cone(vec3 at,vec3 d,inout float s,float e,Body b,float per,float fine,float tiny,int most){for(int i=0;i<most;i++){float w=s*per+tiny;b.rounds=max(min(log2(0.9/(2.*w)),fine),0.);float g=ground(at+d*s,b)-keep(b,w);if(g<w/4.)return true;s+=g/(1.+per);if(s>e)return false;}return true;}

float open(vec3 p,vec3 n,Body b,float reach){float o=0.,w=1.,h=reach,all=b.rounds;for(int k=0;k<4;k++){b.rounds=min(all,log2(0.9*2.*4./h));o+=max(h-ground(p+n*h,b),0.)/h*w;h/=2.;w/=2.;}return max(1.-o/2.,0.);}

float free(vec3 p,vec3 s,Body b,float start,float soft,int n){float t=start,k=1.,all=b.rounds;for(int i=0;i<n;i++){b.rounds=min(all,log2(0.9*20.0/t));float d=ground(p+s*t,b);k=min(k,d/(soft*t)+1./2.);if(k<=0.||t>2.*1.45)break;t+=max(d,max(start,t/(4.*4.*4.)));}return max(min(k,1.),0.);}

vec4 quatOf(vec3 u){float a=sqrt(1.-u.x),b=sqrt(u.x);return vec4(a*sin(6.283185307179586*u.y),a*cos(6.283185307179586*u.y),b*sin(6.283185307179586*u.z),b*cos(6.283185307179586*u.z));}
vec4 mulq(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec3 turnq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 standing(vec3 a,vec3 b,float gone){float rate=floor((b.z*2.-1.)*1.0*16.0+1./2.),f=6.283185307179586*fract(gone*rate/16.0)/2.,z=b.x*2.-1.,s=sqrt(1.-z*z);return mulq(vec4(vec3(s*cos(6.283185307179586*b.y),s*sin(6.283185307179586*b.y),z)*sin(f),cos(f)),quatOf(a));}
vec3 ovalOf(float h){float x=fract(h*2048.0);return vec3(1.,1.-0.25*x,1.-0.25*h);}


uniform vec4 uCam;uniform vec3 uSun,uSunE,uSatE;uniform highp sampler2DArray uCloth,uLamp;uniform sampler2D uIce,uDeep,uShare,uStray;uniform vec4 uCloths[3];uniform float uZone[3+2],uHighs[3+2],uTie;uniform vec2 uRim;uniform float uFlat,uSunWide;
const vec4 EIGHTS=vec4(1,3,3+2,4+3)/(2.*4.);
float sent(float x){return 0.15350776236490765*pow(max(3.141592653589793-x,0.),3.09);}
vec3 whiteOf(vec3 ice){vec3 w=ice*0.85/sent(0.10471975511965978),q=w*w;return w/sqrt(sqrt(1.+q*q));}
vec3 lawOf(vec3 ice,float x){return exp(uTie*log(max(whiteOf(ice)*sent(x)/max(ice,vec3(0.001)),vec3(0.001*0.001))));}
float matte(float x){return 0.8488263631567752*(sin(x)+(3.141592653589793-x)*cos(x));}
int zoneOf(float r){int z=0;for(int k=1;k<3+2;k++)if(r>=uZone[k])z=k;return z;}
vec4 iceAt(float r,float wide){vec2 n=vec2(textureSize(uIce,0));float x=(r-uRim.x)/(uRim.y-uRim.x);if(x<0.||x>1.)return vec4(0);return texture(uIce,vec2((x*(n.x-1.)+1./2.)/n.x,(log2(max(wide*n.x/(uRim.y-uRim.x),1.))+1./2.)/n.y));}
vec2 deepest(float r){float n=float(textureSize(uDeep,0).x),x=(r-uRim.x)/(uRim.y-uRim.x);return x<0.||x>1.?vec2(0):texture(uDeep,vec2((x*(n-1.)+1./2.)/n,1./2.)).rg;}
float deepAt(float r){return deepest(r).x;}
float pileOf(float z,float h){return max(min((1.+tanh(z/(h*1.1026577908435842))/tanh(3.))/2.,1.),0.);}
float radiusOf(vec2 p){float o=2.*uCam.x*p.x+dot(p,p);return uCam.x+o/(sqrt(uCam.x*uCam.x+o)+uCam.x);}

vec2 clothAt(vec2 p,int k,out float in_){vec4 c=uCloths[k];vec2 q=vec2(p.x-c.x,p.y-c.y+c.w*(p.x-c.x))*c.z;in_=c.z>0.?max(min((1./2.-max(abs(q.x),abs(q.y)))*8.0,1.),0.):0.;if(k==2)in_*=max(min(2.-4.*length(vec3(p,uCam.y))*c.z,1.),0.);return q+1./2.;}
vec3 mapHere(vec2 p,out ivec2 which){float a;for(int k=0;k<3;k++){vec2 u=clothAt(p,k,a);if(a>0.){which=ivec2(k,k<2?k+1:-1);return vec3(u,a);}}which=ivec2(-1);return vec3(0);}
float clumpAt(vec2 p){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0)return 1.;float a=textureLod(uCloth,vec3(u.xy,w.x),0.).r,b=1.,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(1.,textureLod(uCloth,vec3(v,w.y),0.).r,w.y==2?k:1.);}return mix(b,a,u.z);}

float liesAt(vec2 p,float r,float ice){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return ice;vec2 d=deepest(r);return mix(ice,d.x*min(clumpAt(p),max(d.y,1.)),(w.x==2?u.z:1.)*uTie);}

float ramp4(vec4 v,float u){float x=u*4.-1./2.;return x<0.?v.x*2.*u*4.:x<1.?mix(v.x,v.y,x):x<2.?mix(v.y,v.z,x-1.):v.z+(v.w-v.z)*(x-2.);}
float overAt(vec2 p,float under,float all){float flat_=under*all/max(abs(uSun.z),0.001);ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return flat_;float a=ramp4(textureLod(uLamp,vec3(u.xy,w.x),0.),under),b=flat_,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(flat_,ramp4(textureLod(uLamp,vec3(v,w.y),0.),under),w.y==2?k:1.);}return mix(b,a,u.z);}

float haze(float t,int zone){return texture(uShare,vec2(log2(max(2.*t/(480.0*0.00390625),1.))/(12.0+2.),(float(zone)+1./2.)/(3.+2.))).r;}

vec3 strayAt(float all,float under,vec3 white){vec4 g=texture(uStray,vec2(sqrt(all)/4.,under));return white*g.r/(1.-white*g.g)*uSunE;}
float onceAt(float all,float under,float white){return 1.-white*texture(uStray,vec2(sqrt(all)/4.,under)).g;}
float saturnAt(float all,float under){return texture(uStray,vec2(sqrt(all)/4.,under)).b;}

float daylight(vec2 p){vec3 s=normalize(uSun+vec3(0,0,uSun.z*(uFlat-1.)));vec2 q=(p+vec2(uCam.x,0))/uCam.z;float c=dot(q,s.xy),d=sqrt(max(dot(q,q)-c*c,0.));return c>=0.?1.:max(min((d-1.)/(uSunWide*2.*abs(c))+1./2.,1.),0.);}

flat in vec3 vAt,vOval,vWhite,vStray;flat in float vR,vBig;flat in vec4 vStand;flat in vec3 vLit;flat in uint vSeed,vWho;layout(location=0) out vec4 o;layout(location=1) out highp uvec2 oWho;
uniform mat3 uBack;uniform vec2 uJit,uAspect,uFull,uWobble;uniform float uFov,uPix,uShadeDeep,uSoft;uniform highp sampler2DArrayShadow uShades;uniform vec3 uSideA,uSideB;uniform vec4 uShadeOf[int(7.0)];uniform int uTread,uFeel;
float shaded(vec3 p){for(int k=0;k<int(7.0);k++){vec3 v=p-uShadeOf[k].xyz;float w=uShadeOf[k].w;vec2 u=vec2(dot(v,uSideA),dot(v,uSideB))/w;if(max(abs(u.x),abs(u.y))<1.-16.0/1024.0)return texture(uShades,vec4(u/2.+1./2.+uWobble/1024.0,float(k),(1.-(dot(v,uSun)+3.*w/1024.0)/uShadeDeep)/2.));}return 1.;}
vec3 sight(){return normalize(uBack*vec3((gl_FragCoord.xy/uFull*2.-1.-uJit)*uAspect/uFov,1.));}
float lumpy(){return max(min((vBig-3.)/3.,1.),0.);}

bool meets(vec3 d,int most,float from,out float t){float tc=dot(vAt,d),far2=dot(vAt-d*tc,vAt-d*tc),S=vR*mix(1.,1.015,lumpy());t=0.;
  if(vBig<3.){float h=vR*vR-far2;if(h<0.)return false;t=tc-sqrt(h);return t>0.;}
  vec4 back=vec4(-vStand.xyz,vStand.w);vec3 qd=turnq(back,d),A=vOval+0.34,O=turnq(back,(d*tc-vAt)/S)/A,D=qd/A;float a=dot(D,D),m=dot(O,D),h=m*m-a*(dot(O,O)-1.);if(h<0.)return false;h=sqrt(h);float s=max((tc-S*(m+h)/a),from)/S,e=tc/S-(m-h)/a;if(e<=s)return false;Body b=Body(vOval,vSeed,1.,0,vec3(0),0.,1.);
  if(!reach(turnq(back,-vAt/S),qd,s,e,b,1./uPix,log2(0.9*S/5e-05),0.001*0.001,most))return false;t=s*S;return true;}

vec4 lit(vec3 d,float t){vec3 no,p=d*t;float self=1.,sky=1.,sunned=0.,l=lumpy(),dim=mix(1.,1./0.966,l);
  if(vBig<3.){no=normalize(p-vAt);if(dot(no,uSun)>0.)sunned=shaded(p+no*vR*0.001);}
  else{float S=vR*mix(1.,1.015,l),s=t/S,w=max(s/uPix,0.00390625*0.00390625);vec4 back=vec4(-vStand.xyz,vStand.w);Body b=Body(vOval,vSeed,max(min(log2(0.9/(2.*s/uPix+0.001*0.001)),log2(0.9*S/5e-05)),0.),0,vec3(0),0.,1.);
    vec3 q=turnq(back,-vAt/S)+turnq(back,d)*s,nq=slope(q,b,w),sq=turnq(back,uSun);no=turnq(vStand,nq);sky=open(q,nq,b,1./2.);
    if(dot(nq,sq)>0.){sunned=shaded(p+no*vR*0.001);if(sunned>0.){b.rounds=max(b.rounds-1.,0.);self=free(q+nq*w*2.,sq,b,w*2.,uSoft,uFeel);}}}
  float x=acos(max(min(-dot(d,uSun),1.),-1.)),law=sent(x)/matte(x),mu=max(dot(no,uSun),0.),side=max((1.-no.x)/2.,0.);
  return vec4(vWhite*((uSunE*mu*self*dim*law*vLit.x*sunned+uSatE*side*side*vLit.y*sky)/3.141592653589793+vStray*sky*(1.+2.*mix(no.z*sign(uSun.z)/3.,-0.5497619037040057*dot(no,uSun),vLit.z))),t);}

uniform highp usampler2D uWho;
void main(){uvec2 w=texelFetch(uWho,ivec2(gl_FragCoord.xy),0).rg;if(w.r!=vWho||w.g==0u)discard;oWho=w;o=lit(sight(),uintBitsToFloat(w.g));}
`,"pi_mask.frag":`

flat in float vR;in vec2 vP;flat in float vBig;uniform vec2 uSpots;void main(){if(vR<=0.||vBig<uSpots.x*2.||dot(vP,vP)>1.)discard;}
`,"pi_piece.frag":`


uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 even(uvec3 v){return (vec3(v>>8u)+1./2.)/16777216.0;}

struct Row{vec4 a,b,c;uvec4 u,n;};
uniform highp sampler2D uRows;uniform highp usampler2D uSeeds;
Row rowOf(int g,int i){int n=int(512.0),y=(i%n+n)%n;return Row(texelFetch(uRows,ivec2(3*y,g),0),texelFetch(uRows,ivec2(3*y+1,g),0),texelFetch(uRows,ivec2(3*y+2,g),0),texelFetch(uSeeds,ivec2(2*y,g),0),texelFetch(uSeeds,ivec2(2*y+1,g),0));}

uvec2 wide(Row r,int d){uvec2 v=r.u.yz;uint l=v.x+uint(d);v=uvec2(l,v.y+(d>=0?(l<v.x?1u:0u):(l>v.x?~0u:0u)));if(r.c.z+float(d)<0.){l=v.x+r.n.x;v=uvec2(l,v.y+r.n.y+(l<v.x?1u:0u));}else if(r.c.w-float(d)<0.){l=v.x-r.n.x;v=uvec2(l,v.y-r.n.y-(l>v.x?1u:0u));}return v;}
vec3 deal(Row r,int d,uint m){return even(pcg(uvec3(r.u.x+m,wide(r,d))));}

struct Body{vec3 oval;uint seed;float rounds;int kind;vec3 lobe;float neck,size;};
float join(float a,float b,float k){float h=max(k-abs(a-b),0.);return min(a,b)-h*h/(4.*k);}
float meet(float a,float b,float k){float h=max(k-abs(a-b),0.);return max(a,b)+h*h/(4.*k);}
const mat3 TURN=mat3(0.,-0.8,-0.6,0.8,0.6*0.6,-0.8*0.6,0.6,-0.8*0.6,0.8*0.8);

float balls(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));float d=most;for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;d=min(d,length(l-(h-1./2.)*0.45)-r);}return d;}
#ifdef COMET

vec4 near(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;l-=(h-1./2.)*0.45;float a=length(l);if(a-r<d.w)d=vec4(l/max(a,1./16777216.0),a-r);}return d;}
vec4 join(vec4 a,vec4 b,float k){float h=max(k-abs(a.w-b.w),0.),w=h/(2.*k);return vec4(mix(b.xyz,a.xyz,a.w<b.w?1.-w:w),min(a.w,b.w)-h*h/(4.*k));}

uniform mat4x3 uFlat[4];
vec4 core(vec3 q,vec3 s,float r,float l,mat4x3 A,mat4x3 B){vec3 a=q/s;float n=max(length(a),1./16777216.0);a/=n;vec4 t=max(a*A,0.),u=max(a*B,0.),t2=t*t,u2=u*u,t4=t2*t2,u4=u2*u2;float S=1.+dot(t4,t4)+dot(u4,u4),o=sqrt(sqrt(sqrt(S)));vec3 g=(a+A*(t4*t2*t)+B*(u4*u2*u))*(o/S)/s;float m=max(length(g),1./16777216.0);return vec4(g/m,(n*o-r)/max(m,1./l));}

vec4 rocks(vec3 q,uint seed,float kept,float most,vec3 up,float high){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);
  for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4+0.3;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);l-=(h-1./2.)*0.45;
    float over=max(high-dot(l,up),0.);if(over>=0.3)continue;float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4*(1.-over/0.3);l+=up*over;float a=length(l);if(a-r>=d.w)continue;
    vec4 o=vec4(l/max(a,1./16777216.0),a-r);vec3 x=h*2.-1.;x/=max(length(x),1./16777216.0);vec3 y=cross(x,vec3(h.yz-1./2.,h.x));y/=max(length(y),1./16777216.0);mat3 w=mat3(x,y,cross(x,y));vec3 t=l*w,s=abs(t)-r*0.62*(1.+vec3(0,1,2)/(4.+1.));
    for(int m=0;m<3;m++)if(s[m]>o.w)o=vec4(t[m]<0.?-w[m]:w[m],s[m]);if(o.w<d.w)d=o;}return d;}

float lie(float k,float h){float m=mod(k,4.*4.*4.);return fract(m*m*0.6180339887498949+h);}
float level(float k,float h){return k+0.9*lie(k,h);}
const float RISE=(1.-0.6)*(1.+0.9),SINK=0.6*(1.+0.9),SUM=0.047*3./2./(1.-0.47),FALL4=4.*0.47,BEND=(4.+1.)/2.*0.047*(6.283185307179586/2.0)*(6.283185307179586/2.0)*(FALL4+1.)*(FALL4*FALL4*FALL4*FALL4+FALL4*FALL4+1.);

float way(float d,float g,float L){return 2.*d/(g+sqrt(g*g+2.*0.1*BEND*L*max(d,0.)));}

vec4 waves(vec3 p,vec4 d,float h,float rounds,float cut,out vec4 a,out float bend){vec4 n=vec4(0),N=n,A=n,e=n;a=n;bend=0.;float s=0.047,w=6.283185307179586/2.0,u=0.,m=1.;vec3 y=p*w+6.283185307179586*h*vec3(1,2,3),mg=vec3(0);mat3 t=mat3(1);
  for(int i=0;i<3*2;i++){float on=min(rounds-float(i),1.);if(on<=0.)break;if(i==2){e=d+n;u=1./max(dot(e.xyz,e.xyz),1./16777216.0);y-=w*(t*e.xyz)*(e.w*u);N=n;A=a;n=a=vec4(0);}
    vec3 S=sin(y),K=cos(y);vec4 o=vec4(w*((K*K.yzx-S.zxy*S)*t),dot(S,K.yzx));if(i==1){m=1.+0.6*o.w;mg=0.6*o.xyz;}float f=cut/(s+cut);o*=on*s;n+=o;a+=o*f;bend+=(4.+1.)/2.*on*s*f*w*w;y=TURN*y*2.;t=TURN*t;w*=2.;s*=0.47;}
  if(u>0.){n.xyz=m*(n.xyz-e.xyz*(dot(n.xyz,e.xyz)*u))+mg*n.w;a.xyz=m*(a.xyz-e.xyz*(dot(a.xyz,e.xyz)*u))+mg*a.w;n.w*=m;a.w*=m;n+=N;a+=A;bend*=max(m,1.);}return n;}

vec4 terraces(vec4 d,vec4 e,float L,float h,float bend){vec3 f=d.xyz-e.xyz;float g=length(f),b=0.1*bend*L,y=e.w-d.w,eg=length(e.xyz),dg=length(d.xyz),k=floor(y)-2.;f/=max(g,1./16777216.0);
  for(int i=0;i<2;i++)if(mix(level(k+1.,h),level(k+2.,h),0.6)<y)k+=1.;k-=2.;float low=level(k,h);vec4 o=vec4(f,4.*4.);
  for(int i=0;i<4+1;i++){float top=level(k+1.,h),v=mix(low,top,0.6)-y,w=2.*v/(g+sqrt(g*g+2.*b*abs(v))+1./16777216.0),t=(e.w-top)/eg;if(max(w,t)<o.w)o=w>t?vec4(f,w):vec4(e.xyz/eg,t);low=top;k+=1.;}
  float far=way(d.w-RISE,dg,L);if(far>o.w)o=vec4(d.xyz/dg,far);if((d.w+SINK)/dg<o.w)o=vec4(d.xyz,d.w+SINK)/dg;o.w*=L;return o;}
float seen(Body b,float x){return max(min(b.rounds-log2(0.9/x),1.),0.);}

float room(Body b){float L=min(40.0/b.size,0.024),k=floor(b.rounds);return(1.-seen(b,L))*RISE*L+2.*(1.+0.6)*SUM*max(pow(0.47,k)*(1.-(b.rounds-k)*(1.-0.47))-pow(0.47,3.*2.),0.);}

float comet(vec3 p,Body b){float l=min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9,L=min(40.0/b.size,0.024),big=seen(b,L);vec4 d=core(p,b.oval,1.,l,uFlat[0],uFlat[1]);if(b.neck>0.)d=join(d,core(p-b.lobe,b.oval.zxy,b.neck,l,uFlat[2],uFlat[3]),0.4);
  vec3 h=even(pcg(uvec3(b.seed,4u,1u))),t=vec3(sqrt(max(1.-(2.*h.x-1.)*(2.*h.x-1.),0.))*vec2(cos(6.283185307179586*h.y),sin(6.283185307179586*h.y)),2.*h.x-1.)*0.01,q=p;
  if(d.w>2.*SUM+4.*L)d.w-=SUM+RISE*L*big;else{vec4 a;float bend;d+=waves(p,d,h.z,b.rounds,0.5*L,a,bend);vec4 e=d+vec4(t,dot(t,p));d+=a;float g=length(d.xyz);vec4 bare=vec4(d.xyz/g,way(d.w,g,1.));
    if(big>0.){if(bare.w>4.*L)bare.w-=RISE*L*big;else bare=mix(bare,terraces(vec4(d.xyz,d.w/L),vec4(e.xyz,e.w/L),L,h.z,bend),big);}d=bare;}
  uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d.w>s)return d.w-0.2*min(s,0.06)*2.;
    bool pit=(o&1)==1;float grown=min(b.rounds-float(o),1.),most=(pit?-d.w:d.w)/s+0.08,k=0.08*s,kept=exp2(-float(o)*(2.-1.7));
    if(pit){if(s<=0.13){vec4 m=near(q/s,seed,kept*0.2,most);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);m=-join(-m,vec4(d.xyz,d.w+0.18*s*grown),k);d=-join(-d,m,k);}}}
    else if(s<=0.06){vec4 m=rocks(q/s,seed,kept*0.6,most,d.xyz,d.w/s);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);float g=max(min(2.0*dot(d.xyz,d.xyz),1.),1./16777216.0);m=-join(-m,vec4(-d.xyz,0.2*s*grown*g-d.w),k);d=join(m,d,k*g);}}
    q=TURN*q;d.xyz=TURN*d.xyz;s/=2.0;seed+=1664525u;}
  return d.w;}
#endif
float ground(vec3 p,Body b){
#ifdef COMET
  return comet(p,b);
#endif
  float d=(length(p/b.oval)-1.)*min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9;vec3 q=p;uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d>s)return d-0.12*s*2.;float grown=min(b.rounds-float(o),1.),most=d/s+0.3,m=balls(q/s,seed,0.7,most);
    if(m<most){m=meet(s*(m+(1.-grown)/2.),d-0.12*s*grown,0.3*s);d=join(m,d,0.3*s);}
    q=TURN*q;s/=2.0;seed+=1664525u;}
  return d;}
vec3 slope(vec3 p,Body b,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*ground(p+k.xyy*e,b)+k.yyx*ground(p+k.yyx*e,b)+k.yxy*ground(p+k.yxy*e,b)+k.xxx*ground(p+k.xxx*e,b));}

bool reach(vec3 at,vec3 d,inout float s,float e,inout Body b,float per,float fine,float tiny,int most){float w=s*per,z,m=-1.;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float g=ground(at+d*s,b);if(g<w/2.){s+=g;return true;}z=max(g,w);
  for(int i=1;i<most;i++){float q=s+z;w=q*per;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float h=ground(at+d*q,b);if(z<=g+h||z<=w){if(h<w/2.){s=q+h;return true;}m=mix(m,(h-g)/z,0.3);s=q;g=h;if(s>e)return false;}else m=-1.;z=max(2.*g/(1.-m),w);}return true;}

float keep(Body b,float w){
#ifdef COMET
  return w*(1.+4.*0.2)+room(b);
#endif
  return w*(1.+4.*0.12);}
bool cone(vec3 at,vec3 d,inout float s,float e,Body b,float per,float fine,float tiny,int most){for(int i=0;i<most;i++){float w=s*per+tiny;b.rounds=max(min(log2(0.9/(2.*w)),fine),0.);float g=ground(at+d*s,b)-keep(b,w);if(g<w/4.)return true;s+=g/(1.+per);if(s>e)return false;}return true;}

float open(vec3 p,vec3 n,Body b,float reach){float o=0.,w=1.,h=reach,all=b.rounds;for(int k=0;k<4;k++){b.rounds=min(all,log2(0.9*2.*4./h));o+=max(h-ground(p+n*h,b),0.)/h*w;h/=2.;w/=2.;}return max(1.-o/2.,0.);}

float free(vec3 p,vec3 s,Body b,float start,float soft,int n){float t=start,k=1.,all=b.rounds;for(int i=0;i<n;i++){b.rounds=min(all,log2(0.9*20.0/t));float d=ground(p+s*t,b);k=min(k,d/(soft*t)+1./2.);if(k<=0.||t>2.*1.45)break;t+=max(d,max(start,t/(4.*4.*4.)));}return max(min(k,1.),0.);}

vec4 quatOf(vec3 u){float a=sqrt(1.-u.x),b=sqrt(u.x);return vec4(a*sin(6.283185307179586*u.y),a*cos(6.283185307179586*u.y),b*sin(6.283185307179586*u.z),b*cos(6.283185307179586*u.z));}
vec4 mulq(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec3 turnq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 standing(vec3 a,vec3 b,float gone){float rate=floor((b.z*2.-1.)*1.0*16.0+1./2.),f=6.283185307179586*fract(gone*rate/16.0)/2.,z=b.x*2.-1.,s=sqrt(1.-z*z);return mulq(vec4(vec3(s*cos(6.283185307179586*b.y),s*sin(6.283185307179586*b.y),z)*sin(f),cos(f)),quatOf(a));}
vec3 ovalOf(float h){float x=fract(h*2048.0);return vec3(1.,1.-0.25*x,1.-0.25*h);}


uniform vec4 uCam;uniform vec3 uSun,uSunE,uSatE;uniform highp sampler2DArray uCloth,uLamp;uniform sampler2D uIce,uDeep,uShare,uStray;uniform vec4 uCloths[3];uniform float uZone[3+2],uHighs[3+2],uTie;uniform vec2 uRim;uniform float uFlat,uSunWide;
const vec4 EIGHTS=vec4(1,3,3+2,4+3)/(2.*4.);
float sent(float x){return 0.15350776236490765*pow(max(3.141592653589793-x,0.),3.09);}
vec3 whiteOf(vec3 ice){vec3 w=ice*0.85/sent(0.10471975511965978),q=w*w;return w/sqrt(sqrt(1.+q*q));}
vec3 lawOf(vec3 ice,float x){return exp(uTie*log(max(whiteOf(ice)*sent(x)/max(ice,vec3(0.001)),vec3(0.001*0.001))));}
float matte(float x){return 0.8488263631567752*(sin(x)+(3.141592653589793-x)*cos(x));}
int zoneOf(float r){int z=0;for(int k=1;k<3+2;k++)if(r>=uZone[k])z=k;return z;}
vec4 iceAt(float r,float wide){vec2 n=vec2(textureSize(uIce,0));float x=(r-uRim.x)/(uRim.y-uRim.x);if(x<0.||x>1.)return vec4(0);return texture(uIce,vec2((x*(n.x-1.)+1./2.)/n.x,(log2(max(wide*n.x/(uRim.y-uRim.x),1.))+1./2.)/n.y));}
vec2 deepest(float r){float n=float(textureSize(uDeep,0).x),x=(r-uRim.x)/(uRim.y-uRim.x);return x<0.||x>1.?vec2(0):texture(uDeep,vec2((x*(n-1.)+1./2.)/n,1./2.)).rg;}
float deepAt(float r){return deepest(r).x;}
float pileOf(float z,float h){return max(min((1.+tanh(z/(h*1.1026577908435842))/tanh(3.))/2.,1.),0.);}
float radiusOf(vec2 p){float o=2.*uCam.x*p.x+dot(p,p);return uCam.x+o/(sqrt(uCam.x*uCam.x+o)+uCam.x);}

vec2 clothAt(vec2 p,int k,out float in_){vec4 c=uCloths[k];vec2 q=vec2(p.x-c.x,p.y-c.y+c.w*(p.x-c.x))*c.z;in_=c.z>0.?max(min((1./2.-max(abs(q.x),abs(q.y)))*8.0,1.),0.):0.;if(k==2)in_*=max(min(2.-4.*length(vec3(p,uCam.y))*c.z,1.),0.);return q+1./2.;}
vec3 mapHere(vec2 p,out ivec2 which){float a;for(int k=0;k<3;k++){vec2 u=clothAt(p,k,a);if(a>0.){which=ivec2(k,k<2?k+1:-1);return vec3(u,a);}}which=ivec2(-1);return vec3(0);}
float clumpAt(vec2 p){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0)return 1.;float a=textureLod(uCloth,vec3(u.xy,w.x),0.).r,b=1.,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(1.,textureLod(uCloth,vec3(v,w.y),0.).r,w.y==2?k:1.);}return mix(b,a,u.z);}

float liesAt(vec2 p,float r,float ice){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return ice;vec2 d=deepest(r);return mix(ice,d.x*min(clumpAt(p),max(d.y,1.)),(w.x==2?u.z:1.)*uTie);}

float ramp4(vec4 v,float u){float x=u*4.-1./2.;return x<0.?v.x*2.*u*4.:x<1.?mix(v.x,v.y,x):x<2.?mix(v.y,v.z,x-1.):v.z+(v.w-v.z)*(x-2.);}
float overAt(vec2 p,float under,float all){float flat_=under*all/max(abs(uSun.z),0.001);ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return flat_;float a=ramp4(textureLod(uLamp,vec3(u.xy,w.x),0.),under),b=flat_,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(flat_,ramp4(textureLod(uLamp,vec3(v,w.y),0.),under),w.y==2?k:1.);}return mix(b,a,u.z);}

float haze(float t,int zone){return texture(uShare,vec2(log2(max(2.*t/(480.0*0.00390625),1.))/(12.0+2.),(float(zone)+1./2.)/(3.+2.))).r;}

vec3 strayAt(float all,float under,vec3 white){vec4 g=texture(uStray,vec2(sqrt(all)/4.,under));return white*g.r/(1.-white*g.g)*uSunE;}
float onceAt(float all,float under,float white){return 1.-white*texture(uStray,vec2(sqrt(all)/4.,under)).g;}
float saturnAt(float all,float under){return texture(uStray,vec2(sqrt(all)/4.,under)).b;}

float daylight(vec2 p){vec3 s=normalize(uSun+vec3(0,0,uSun.z*(uFlat-1.)));vec2 q=(p+vec2(uCam.x,0))/uCam.z;float c=dot(q,s.xy),d=sqrt(max(dot(q,q)-c*c,0.));return c>=0.?1.:max(min((d-1.)/(uSunWide*2.*abs(c))+1./2.,1.),0.);}

flat in vec3 vAt,vOval,vWhite,vStray;flat in float vR,vBig;flat in vec4 vStand;flat in vec3 vLit;flat in uint vSeed,vWho;layout(location=0) out vec4 o;layout(location=1) out highp uvec2 oWho;
uniform mat3 uBack;uniform vec2 uJit,uAspect,uFull,uWobble;uniform float uFov,uPix,uShadeDeep,uSoft;uniform highp sampler2DArrayShadow uShades;uniform vec3 uSideA,uSideB;uniform vec4 uShadeOf[int(7.0)];uniform int uTread,uFeel;
float shaded(vec3 p){for(int k=0;k<int(7.0);k++){vec3 v=p-uShadeOf[k].xyz;float w=uShadeOf[k].w;vec2 u=vec2(dot(v,uSideA),dot(v,uSideB))/w;if(max(abs(u.x),abs(u.y))<1.-16.0/1024.0)return texture(uShades,vec4(u/2.+1./2.+uWobble/1024.0,float(k),(1.-(dot(v,uSun)+3.*w/1024.0)/uShadeDeep)/2.));}return 1.;}
vec3 sight(){return normalize(uBack*vec3((gl_FragCoord.xy/uFull*2.-1.-uJit)*uAspect/uFov,1.));}
float lumpy(){return max(min((vBig-3.)/3.,1.),0.);}

bool meets(vec3 d,int most,float from,out float t){float tc=dot(vAt,d),far2=dot(vAt-d*tc,vAt-d*tc),S=vR*mix(1.,1.015,lumpy());t=0.;
  if(vBig<3.){float h=vR*vR-far2;if(h<0.)return false;t=tc-sqrt(h);return t>0.;}
  vec4 back=vec4(-vStand.xyz,vStand.w);vec3 qd=turnq(back,d),A=vOval+0.34,O=turnq(back,(d*tc-vAt)/S)/A,D=qd/A;float a=dot(D,D),m=dot(O,D),h=m*m-a*(dot(O,O)-1.);if(h<0.)return false;h=sqrt(h);float s=max((tc-S*(m+h)/a),from)/S,e=tc/S-(m-h)/a;if(e<=s)return false;Body b=Body(vOval,vSeed,1.,0,vec3(0),0.,1.);
  if(!reach(turnq(back,-vAt/S),qd,s,e,b,1./uPix,log2(0.9*S/5e-05),0.001*0.001,most))return false;t=s*S;return true;}

vec4 lit(vec3 d,float t){vec3 no,p=d*t;float self=1.,sky=1.,sunned=0.,l=lumpy(),dim=mix(1.,1./0.966,l);
  if(vBig<3.){no=normalize(p-vAt);if(dot(no,uSun)>0.)sunned=shaded(p+no*vR*0.001);}
  else{float S=vR*mix(1.,1.015,l),s=t/S,w=max(s/uPix,0.00390625*0.00390625);vec4 back=vec4(-vStand.xyz,vStand.w);Body b=Body(vOval,vSeed,max(min(log2(0.9/(2.*s/uPix+0.001*0.001)),log2(0.9*S/5e-05)),0.),0,vec3(0),0.,1.);
    vec3 q=turnq(back,-vAt/S)+turnq(back,d)*s,nq=slope(q,b,w),sq=turnq(back,uSun);no=turnq(vStand,nq);sky=open(q,nq,b,1./2.);
    if(dot(nq,sq)>0.){sunned=shaded(p+no*vR*0.001);if(sunned>0.){b.rounds=max(b.rounds-1.,0.);self=free(q+nq*w*2.,sq,b,w*2.,uSoft,uFeel);}}}
  float x=acos(max(min(-dot(d,uSun),1.),-1.)),law=sent(x)/matte(x),mu=max(dot(no,uSun),0.),side=max((1.-no.x)/2.,0.);
  return vec4(vWhite*((uSunE*mu*self*dim*law*vLit.x*sunned+uSatE*side*side*vLit.y*sky)/3.141592653589793+vStray*sky*(1.+2.*mix(no.z*sign(uSun.z)/3.,-0.5497619037040057*dot(no,uSun),vLit.z))),t);}

uniform highp sampler2D uMask,uStart;uniform float uAhead;
void main(){if(1./(1.+max(length(vAt)-vR*1.45*(1.+1./16.0),0.))<texelFetch(uMask,ivec2(gl_FragCoord.xy),0).r)discard;float from=0.,t;if(vBig>=uAhead){from=texelFetch(uStart,ivec2(gl_FragCoord.xy)/(2*4),0).r;if(from<=0.)discard;from=max(1./from-1.,0.);}if(!meets(sight(),uTread,from,t))discard;o=vec4(0,0,0,t);oWho=uvec2(vWho,floatBitsToUint(t));gl_FragDepth=1./(1.+t);}
`,"pi_piece.vert":`


uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 even(uvec3 v){return (vec3(v>>8u)+1./2.)/16777216.0;}

struct Row{vec4 a,b,c;uvec4 u,n;};
uniform highp sampler2D uRows;uniform highp usampler2D uSeeds;
Row rowOf(int g,int i){int n=int(512.0),y=(i%n+n)%n;return Row(texelFetch(uRows,ivec2(3*y,g),0),texelFetch(uRows,ivec2(3*y+1,g),0),texelFetch(uRows,ivec2(3*y+2,g),0),texelFetch(uSeeds,ivec2(2*y,g),0),texelFetch(uSeeds,ivec2(2*y+1,g),0));}

uvec2 wide(Row r,int d){uvec2 v=r.u.yz;uint l=v.x+uint(d);v=uvec2(l,v.y+(d>=0?(l<v.x?1u:0u):(l>v.x?~0u:0u)));if(r.c.z+float(d)<0.){l=v.x+r.n.x;v=uvec2(l,v.y+r.n.y+(l<v.x?1u:0u));}else if(r.c.w-float(d)<0.){l=v.x-r.n.x;v=uvec2(l,v.y-r.n.y-(l>v.x?1u:0u));}return v;}
vec3 deal(Row r,int d,uint m){return even(pcg(uvec3(r.u.x+m,wide(r,d))));}

struct Body{vec3 oval;uint seed;float rounds;int kind;vec3 lobe;float neck,size;};
float join(float a,float b,float k){float h=max(k-abs(a-b),0.);return min(a,b)-h*h/(4.*k);}
float meet(float a,float b,float k){float h=max(k-abs(a-b),0.);return max(a,b)+h*h/(4.*k);}
const mat3 TURN=mat3(0.,-0.8,-0.6,0.8,0.6*0.6,-0.8*0.6,0.6,-0.8*0.6,0.8*0.8);

float balls(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));float d=most;for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;d=min(d,length(l-(h-1./2.)*0.45)-r);}return d;}
#ifdef COMET

vec4 near(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;l-=(h-1./2.)*0.45;float a=length(l);if(a-r<d.w)d=vec4(l/max(a,1./16777216.0),a-r);}return d;}
vec4 join(vec4 a,vec4 b,float k){float h=max(k-abs(a.w-b.w),0.),w=h/(2.*k);return vec4(mix(b.xyz,a.xyz,a.w<b.w?1.-w:w),min(a.w,b.w)-h*h/(4.*k));}

uniform mat4x3 uFlat[4];
vec4 core(vec3 q,vec3 s,float r,float l,mat4x3 A,mat4x3 B){vec3 a=q/s;float n=max(length(a),1./16777216.0);a/=n;vec4 t=max(a*A,0.),u=max(a*B,0.),t2=t*t,u2=u*u,t4=t2*t2,u4=u2*u2;float S=1.+dot(t4,t4)+dot(u4,u4),o=sqrt(sqrt(sqrt(S)));vec3 g=(a+A*(t4*t2*t)+B*(u4*u2*u))*(o/S)/s;float m=max(length(g),1./16777216.0);return vec4(g/m,(n*o-r)/max(m,1./l));}

vec4 rocks(vec3 q,uint seed,float kept,float most,vec3 up,float high){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);
  for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4+0.3;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);l-=(h-1./2.)*0.45;
    float over=max(high-dot(l,up),0.);if(over>=0.3)continue;float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4*(1.-over/0.3);l+=up*over;float a=length(l);if(a-r>=d.w)continue;
    vec4 o=vec4(l/max(a,1./16777216.0),a-r);vec3 x=h*2.-1.;x/=max(length(x),1./16777216.0);vec3 y=cross(x,vec3(h.yz-1./2.,h.x));y/=max(length(y),1./16777216.0);mat3 w=mat3(x,y,cross(x,y));vec3 t=l*w,s=abs(t)-r*0.62*(1.+vec3(0,1,2)/(4.+1.));
    for(int m=0;m<3;m++)if(s[m]>o.w)o=vec4(t[m]<0.?-w[m]:w[m],s[m]);if(o.w<d.w)d=o;}return d;}

float lie(float k,float h){float m=mod(k,4.*4.*4.);return fract(m*m*0.6180339887498949+h);}
float level(float k,float h){return k+0.9*lie(k,h);}
const float RISE=(1.-0.6)*(1.+0.9),SINK=0.6*(1.+0.9),SUM=0.047*3./2./(1.-0.47),FALL4=4.*0.47,BEND=(4.+1.)/2.*0.047*(6.283185307179586/2.0)*(6.283185307179586/2.0)*(FALL4+1.)*(FALL4*FALL4*FALL4*FALL4+FALL4*FALL4+1.);

float way(float d,float g,float L){return 2.*d/(g+sqrt(g*g+2.*0.1*BEND*L*max(d,0.)));}

vec4 waves(vec3 p,vec4 d,float h,float rounds,float cut,out vec4 a,out float bend){vec4 n=vec4(0),N=n,A=n,e=n;a=n;bend=0.;float s=0.047,w=6.283185307179586/2.0,u=0.,m=1.;vec3 y=p*w+6.283185307179586*h*vec3(1,2,3),mg=vec3(0);mat3 t=mat3(1);
  for(int i=0;i<3*2;i++){float on=min(rounds-float(i),1.);if(on<=0.)break;if(i==2){e=d+n;u=1./max(dot(e.xyz,e.xyz),1./16777216.0);y-=w*(t*e.xyz)*(e.w*u);N=n;A=a;n=a=vec4(0);}
    vec3 S=sin(y),K=cos(y);vec4 o=vec4(w*((K*K.yzx-S.zxy*S)*t),dot(S,K.yzx));if(i==1){m=1.+0.6*o.w;mg=0.6*o.xyz;}float f=cut/(s+cut);o*=on*s;n+=o;a+=o*f;bend+=(4.+1.)/2.*on*s*f*w*w;y=TURN*y*2.;t=TURN*t;w*=2.;s*=0.47;}
  if(u>0.){n.xyz=m*(n.xyz-e.xyz*(dot(n.xyz,e.xyz)*u))+mg*n.w;a.xyz=m*(a.xyz-e.xyz*(dot(a.xyz,e.xyz)*u))+mg*a.w;n.w*=m;a.w*=m;n+=N;a+=A;bend*=max(m,1.);}return n;}

vec4 terraces(vec4 d,vec4 e,float L,float h,float bend){vec3 f=d.xyz-e.xyz;float g=length(f),b=0.1*bend*L,y=e.w-d.w,eg=length(e.xyz),dg=length(d.xyz),k=floor(y)-2.;f/=max(g,1./16777216.0);
  for(int i=0;i<2;i++)if(mix(level(k+1.,h),level(k+2.,h),0.6)<y)k+=1.;k-=2.;float low=level(k,h);vec4 o=vec4(f,4.*4.);
  for(int i=0;i<4+1;i++){float top=level(k+1.,h),v=mix(low,top,0.6)-y,w=2.*v/(g+sqrt(g*g+2.*b*abs(v))+1./16777216.0),t=(e.w-top)/eg;if(max(w,t)<o.w)o=w>t?vec4(f,w):vec4(e.xyz/eg,t);low=top;k+=1.;}
  float far=way(d.w-RISE,dg,L);if(far>o.w)o=vec4(d.xyz/dg,far);if((d.w+SINK)/dg<o.w)o=vec4(d.xyz,d.w+SINK)/dg;o.w*=L;return o;}
float seen(Body b,float x){return max(min(b.rounds-log2(0.9/x),1.),0.);}

float room(Body b){float L=min(40.0/b.size,0.024),k=floor(b.rounds);return(1.-seen(b,L))*RISE*L+2.*(1.+0.6)*SUM*max(pow(0.47,k)*(1.-(b.rounds-k)*(1.-0.47))-pow(0.47,3.*2.),0.);}

float comet(vec3 p,Body b){float l=min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9,L=min(40.0/b.size,0.024),big=seen(b,L);vec4 d=core(p,b.oval,1.,l,uFlat[0],uFlat[1]);if(b.neck>0.)d=join(d,core(p-b.lobe,b.oval.zxy,b.neck,l,uFlat[2],uFlat[3]),0.4);
  vec3 h=even(pcg(uvec3(b.seed,4u,1u))),t=vec3(sqrt(max(1.-(2.*h.x-1.)*(2.*h.x-1.),0.))*vec2(cos(6.283185307179586*h.y),sin(6.283185307179586*h.y)),2.*h.x-1.)*0.01,q=p;
  if(d.w>2.*SUM+4.*L)d.w-=SUM+RISE*L*big;else{vec4 a;float bend;d+=waves(p,d,h.z,b.rounds,0.5*L,a,bend);vec4 e=d+vec4(t,dot(t,p));d+=a;float g=length(d.xyz);vec4 bare=vec4(d.xyz/g,way(d.w,g,1.));
    if(big>0.){if(bare.w>4.*L)bare.w-=RISE*L*big;else bare=mix(bare,terraces(vec4(d.xyz,d.w/L),vec4(e.xyz,e.w/L),L,h.z,bend),big);}d=bare;}
  uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d.w>s)return d.w-0.2*min(s,0.06)*2.;
    bool pit=(o&1)==1;float grown=min(b.rounds-float(o),1.),most=(pit?-d.w:d.w)/s+0.08,k=0.08*s,kept=exp2(-float(o)*(2.-1.7));
    if(pit){if(s<=0.13){vec4 m=near(q/s,seed,kept*0.2,most);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);m=-join(-m,vec4(d.xyz,d.w+0.18*s*grown),k);d=-join(-d,m,k);}}}
    else if(s<=0.06){vec4 m=rocks(q/s,seed,kept*0.6,most,d.xyz,d.w/s);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);float g=max(min(2.0*dot(d.xyz,d.xyz),1.),1./16777216.0);m=-join(-m,vec4(-d.xyz,0.2*s*grown*g-d.w),k);d=join(m,d,k*g);}}
    q=TURN*q;d.xyz=TURN*d.xyz;s/=2.0;seed+=1664525u;}
  return d.w;}
#endif
float ground(vec3 p,Body b){
#ifdef COMET
  return comet(p,b);
#endif
  float d=(length(p/b.oval)-1.)*min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9;vec3 q=p;uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d>s)return d-0.12*s*2.;float grown=min(b.rounds-float(o),1.),most=d/s+0.3,m=balls(q/s,seed,0.7,most);
    if(m<most){m=meet(s*(m+(1.-grown)/2.),d-0.12*s*grown,0.3*s);d=join(m,d,0.3*s);}
    q=TURN*q;s/=2.0;seed+=1664525u;}
  return d;}
vec3 slope(vec3 p,Body b,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*ground(p+k.xyy*e,b)+k.yyx*ground(p+k.yyx*e,b)+k.yxy*ground(p+k.yxy*e,b)+k.xxx*ground(p+k.xxx*e,b));}

bool reach(vec3 at,vec3 d,inout float s,float e,inout Body b,float per,float fine,float tiny,int most){float w=s*per,z,m=-1.;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float g=ground(at+d*s,b);if(g<w/2.){s+=g;return true;}z=max(g,w);
  for(int i=1;i<most;i++){float q=s+z;w=q*per;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float h=ground(at+d*q,b);if(z<=g+h||z<=w){if(h<w/2.){s=q+h;return true;}m=mix(m,(h-g)/z,0.3);s=q;g=h;if(s>e)return false;}else m=-1.;z=max(2.*g/(1.-m),w);}return true;}

float keep(Body b,float w){
#ifdef COMET
  return w*(1.+4.*0.2)+room(b);
#endif
  return w*(1.+4.*0.12);}
bool cone(vec3 at,vec3 d,inout float s,float e,Body b,float per,float fine,float tiny,int most){for(int i=0;i<most;i++){float w=s*per+tiny;b.rounds=max(min(log2(0.9/(2.*w)),fine),0.);float g=ground(at+d*s,b)-keep(b,w);if(g<w/4.)return true;s+=g/(1.+per);if(s>e)return false;}return true;}

float open(vec3 p,vec3 n,Body b,float reach){float o=0.,w=1.,h=reach,all=b.rounds;for(int k=0;k<4;k++){b.rounds=min(all,log2(0.9*2.*4./h));o+=max(h-ground(p+n*h,b),0.)/h*w;h/=2.;w/=2.;}return max(1.-o/2.,0.);}

float free(vec3 p,vec3 s,Body b,float start,float soft,int n){float t=start,k=1.,all=b.rounds;for(int i=0;i<n;i++){b.rounds=min(all,log2(0.9*20.0/t));float d=ground(p+s*t,b);k=min(k,d/(soft*t)+1./2.);if(k<=0.||t>2.*1.45)break;t+=max(d,max(start,t/(4.*4.*4.)));}return max(min(k,1.),0.);}

vec4 quatOf(vec3 u){float a=sqrt(1.-u.x),b=sqrt(u.x);return vec4(a*sin(6.283185307179586*u.y),a*cos(6.283185307179586*u.y),b*sin(6.283185307179586*u.z),b*cos(6.283185307179586*u.z));}
vec4 mulq(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec3 turnq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 standing(vec3 a,vec3 b,float gone){float rate=floor((b.z*2.-1.)*1.0*16.0+1./2.),f=6.283185307179586*fract(gone*rate/16.0)/2.,z=b.x*2.-1.,s=sqrt(1.-z*z);return mulq(vec4(vec3(s*cos(6.283185307179586*b.y),s*sin(6.283185307179586*b.y),z)*sin(f),cos(f)),quatOf(a));}
vec3 ovalOf(float h){float x=fract(h*2048.0);return vec3(1.,1.-0.25*x,1.-0.25*h);}


uniform vec4 uCam;uniform vec3 uSun,uSunE,uSatE;uniform highp sampler2DArray uCloth,uLamp;uniform sampler2D uIce,uDeep,uShare,uStray;uniform vec4 uCloths[3];uniform float uZone[3+2],uHighs[3+2],uTie;uniform vec2 uRim;uniform float uFlat,uSunWide;
const vec4 EIGHTS=vec4(1,3,3+2,4+3)/(2.*4.);
float sent(float x){return 0.15350776236490765*pow(max(3.141592653589793-x,0.),3.09);}
vec3 whiteOf(vec3 ice){vec3 w=ice*0.85/sent(0.10471975511965978),q=w*w;return w/sqrt(sqrt(1.+q*q));}
vec3 lawOf(vec3 ice,float x){return exp(uTie*log(max(whiteOf(ice)*sent(x)/max(ice,vec3(0.001)),vec3(0.001*0.001))));}
float matte(float x){return 0.8488263631567752*(sin(x)+(3.141592653589793-x)*cos(x));}
int zoneOf(float r){int z=0;for(int k=1;k<3+2;k++)if(r>=uZone[k])z=k;return z;}
vec4 iceAt(float r,float wide){vec2 n=vec2(textureSize(uIce,0));float x=(r-uRim.x)/(uRim.y-uRim.x);if(x<0.||x>1.)return vec4(0);return texture(uIce,vec2((x*(n.x-1.)+1./2.)/n.x,(log2(max(wide*n.x/(uRim.y-uRim.x),1.))+1./2.)/n.y));}
vec2 deepest(float r){float n=float(textureSize(uDeep,0).x),x=(r-uRim.x)/(uRim.y-uRim.x);return x<0.||x>1.?vec2(0):texture(uDeep,vec2((x*(n-1.)+1./2.)/n,1./2.)).rg;}
float deepAt(float r){return deepest(r).x;}
float pileOf(float z,float h){return max(min((1.+tanh(z/(h*1.1026577908435842))/tanh(3.))/2.,1.),0.);}
float radiusOf(vec2 p){float o=2.*uCam.x*p.x+dot(p,p);return uCam.x+o/(sqrt(uCam.x*uCam.x+o)+uCam.x);}

vec2 clothAt(vec2 p,int k,out float in_){vec4 c=uCloths[k];vec2 q=vec2(p.x-c.x,p.y-c.y+c.w*(p.x-c.x))*c.z;in_=c.z>0.?max(min((1./2.-max(abs(q.x),abs(q.y)))*8.0,1.),0.):0.;if(k==2)in_*=max(min(2.-4.*length(vec3(p,uCam.y))*c.z,1.),0.);return q+1./2.;}
vec3 mapHere(vec2 p,out ivec2 which){float a;for(int k=0;k<3;k++){vec2 u=clothAt(p,k,a);if(a>0.){which=ivec2(k,k<2?k+1:-1);return vec3(u,a);}}which=ivec2(-1);return vec3(0);}
float clumpAt(vec2 p){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0)return 1.;float a=textureLod(uCloth,vec3(u.xy,w.x),0.).r,b=1.,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(1.,textureLod(uCloth,vec3(v,w.y),0.).r,w.y==2?k:1.);}return mix(b,a,u.z);}

float liesAt(vec2 p,float r,float ice){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return ice;vec2 d=deepest(r);return mix(ice,d.x*min(clumpAt(p),max(d.y,1.)),(w.x==2?u.z:1.)*uTie);}

float ramp4(vec4 v,float u){float x=u*4.-1./2.;return x<0.?v.x*2.*u*4.:x<1.?mix(v.x,v.y,x):x<2.?mix(v.y,v.z,x-1.):v.z+(v.w-v.z)*(x-2.);}
float overAt(vec2 p,float under,float all){float flat_=under*all/max(abs(uSun.z),0.001);ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return flat_;float a=ramp4(textureLod(uLamp,vec3(u.xy,w.x),0.),under),b=flat_,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(flat_,ramp4(textureLod(uLamp,vec3(v,w.y),0.),under),w.y==2?k:1.);}return mix(b,a,u.z);}

float haze(float t,int zone){return texture(uShare,vec2(log2(max(2.*t/(480.0*0.00390625),1.))/(12.0+2.),(float(zone)+1./2.)/(3.+2.))).r;}

vec3 strayAt(float all,float under,vec3 white){vec4 g=texture(uStray,vec2(sqrt(all)/4.,under));return white*g.r/(1.-white*g.g)*uSunE;}
float onceAt(float all,float under,float white){return 1.-white*texture(uStray,vec2(sqrt(all)/4.,under)).g;}
float saturnAt(float all,float under){return texture(uStray,vec2(sqrt(all)/4.,under)).b;}

float daylight(vec2 p){vec3 s=normalize(uSun+vec3(0,0,uSun.z*(uFlat-1.)));vec2 q=(p+vec2(uCam.x,0))/uCam.z;float c=dot(q,s.xy),d=sqrt(max(dot(q,q)-c*c,0.));return c>=0.?1.:max(min((d-1.)/(uSunWide*2.*abs(c))+1./2.,1.),0.);}

layout(location=0) in vec2 aBlock;uniform highp sampler2DArray uAll;uniform int uSize,uQuad,uShadow;uniform float uGrows[int(12.0)];uniform mat3 uLook;uniform vec2 uJit,uAspect,uSpots,uShrink,uShell;uniform float uFov,uPix,uDot,uShadeWide,uShadeDeep;uniform vec3 uSideA,uSideB,uShadeAt;
uniform ivec4 uPin;uniform vec4 uPinAt,uPinStand;
flat out vec3 vAt,vOval,vWhite,vStray;flat out float vR,vBig;flat out vec4 vStand;flat out vec3 vLit;flat out uint vSeed,vWho;out vec2 vP;

vec2 span(float x,float z,float H){float l=length(vec2(x,z));if(l<=H)return vec2(-1e+30,1e+30);float a=atan(x,z),b=asin(H/l),q=3.141592653589793/2.-0.001;return vec2(a-b>=q?1e+30:a-b<=-q?-1e+30:tan(a-b),a+b<=-q?-1e+30:a+b>=q?1e+30:tan(a+b));}
void main(){int n=int(512.0),B=int(16.0),leaf=gl_InstanceID&1,g=2*uSize+leaf,id=uQuad>0?gl_VertexID/(2*3):gl_VertexID,corner=gl_VertexID%(2*3);ivec2 c=ivec2(aBlock)*B+ivec2(id%B,id/B);bool pin=uPin.w>0&&uPin.xyz==ivec3(g,c);
  gl_Position=vec4(2,2,2,1);gl_PointSize=1.;vP=vec2(0);vR=0.;vAt=vec3(0);vBig=0.;vStand=vec4(0,0,0,1);vOval=vec3(1);vWhite=vec3(0);vSeed=0u;vLit=vec3(0);vStray=vec3(0);vWho=uint((g*n+c.y)*n+c.x)+1u;
  vec4 p=texelFetch(uAll,ivec3(c,g),0);if(p.w<=0.&&!pin)return;Row q=rowOf(g,c.y);int d=(c.x-int(q.u.w)+n+n/2)%n-n/2;
  vec3 at=vec3(q.a.xy+vec2(0,float(d)*q.a.z)+p.xy,p.z-uCam.y);at.x-=at.y*at.y/(2.*uCam.x);if(pin){at=uPinAt.xyz;p=vec4(0,0,at.z+uCam.y,uPinAt.w);}
  float t=length(at),x=max(min(log2(p.w*480.0/t),1.),0.),R=p.w*sqrt(x*x*(3.-2.*x)*(pin?1.:uGrows[uSize]));if(!pin)R=min(R,t/(1.45+1./16.0));if(R<=0.)return;vAt=at;vR=R;
  vec2 k=vec2(corner==1||corner==2||corner==4?1:-1,corner>=2&&corner!=3?1:-1);
  if(uShadow>0){vec3 v=at-uShadeAt;vec2 u=vec2(dot(v,uSideA),dot(v,uSideB))/uShadeWide;float z=dot(v,uSun)/uShadeDeep,s=R/uShadeWide,spot=s*1024.0;if(abs(z)>=1.||max(abs(u.x),abs(u.y))-s>1.)return;
    if(spot<1.&&even(uvec3(vWho*1664525u)).x>3.141592653589793/4.*spot*spot)return;
    vP=k;gl_PointSize=max(spot,1.);vBig=spot;gl_Position=vec4(uQuad>0?u+k*s:u,-z,1);return;}
  vec3 e=uLook*at;float H=R*(1.+0.34)*1.015,px=R*uPix/max(e.z,R/4.);vBig=px;if(e.z<-H||px<uSpots.x||px>=uSpots.y||t-R<uShell.x||t-R>=uShell.y)return;
  vec2 m=e.xy/e.z,w=vec2(H/max(e.z,H));if(e.z>(1.+1./16.0)*H){float q2=e.z*e.z-H*H;m=e.xy*e.z/q2;w=H*sqrt(e.xy*e.xy+q2)/q2;}
  if(e.z<=(1.+1./16.0)*H&&uShadow!=-1){vec2 u=span(e.x,e.z,H),v=span(e.y,e.z,H),edge=uAspect/uFov*(1.+3.*4.*4./uDot)+abs(uJit)*uAspect/uFov;vec4 all4=max(min(vec4(u.x,v.x,u.y,v.y),edge.xyxy),-edge.xyxy);if(all4.x>=all4.z||all4.y>=all4.w)return;m=(all4.xy+all4.zw)/2.;w=(all4.zw-all4.xy)/2.;}
  if(uShadow==-1){float s=R*(1.-0.25)*(1.-1./16.0);if(e.z<=(1.+1./16.0)*H){vR=0.;gl_Position=vec4(2,2,2,1);return;}vP=k;gl_Position=vec4(((e.xy/e.z+k*s/length(e))*uFov/uAspect+uJit+1.)*uShrink-1.,2./(1.+t+R/16.0)-1.,1);return;}
  if(uShadow<-1){gl_Position=vec4(((m+k*(w+3.*4./uDot))*uFov/uAspect+uJit+1.)*uShrink-1.,0,1);vOval=ovalOf(deal(q,d,4u).y);vStand=pin?uPinStand:standing(deal(q,d,3u),deal(q,d,4u),q.c.y);vSeed=pcg(uvec3(q.u.x+4u+1u,wide(q,d))).x;return;}
  if(uQuad>0)gl_Position=vec4(((m+k*(w+1./uDot))*uFov/uAspect+uJit+1.)*uShrink-1.,2./(1.+max(t-H*(1.+1./16.0),0.))-1.,1);
  else{vec2 off=abs(m-e.xy/e.z)+w;gl_PointSize=2.*(max(off.x,off.y)*uDot+1.);gl_Position=vec4((e.xy*uFov/uAspect+(uJit+1.)*e.z)*uShrink-e.z,(2./(1.+t)-1.)*e.z,e.z);}

  vec3 a=deal(q,d,3u),b=deal(q,d,4u);vStand=pin?uPinStand:standing(a,b,q.c.y);vOval=ovalOf(b.y);uvec3 s=pcg(uvec3(q.u.x+4u+1u,wide(q,d)));vSeed=s.x;
  float r=radiusOf(at.xy);int z=zoneOf(r);vWhite=whiteOf(iceAt(r,0.).rgb)*(1.+0.08*(even(s).y*2.-1.));float up=pileOf(p.z,uHighs[z]),under=uSun.z>0.?1.-up:up,all=liesAt(at.xy,r,deepAt(r)),over=overAt(at.xy,under,all),lone=0.;
  vec3 way=uSun*max(3.*uHighs[z]-sign(uSun.z)*p.z,0.)/max(abs(uSun.z),0.001);for(int i=0;i<3;i++)lone+=haze(length(at+way*(float(i)+1./2.)/3.),z)/3.;
  vLit=vec3(exp(-over*lone)*daylight(at.xy),saturnAt(all,under),onceAt(all,under,vWhite.g));
  vStray=strayAt(all,under,vWhite);}
`,"pi_pose.frag":`


uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 even(uvec3 v){return (vec3(v>>8u)+1./2.)/16777216.0;}

struct Row{vec4 a,b,c;uvec4 u,n;};
uniform highp sampler2D uRows;uniform highp usampler2D uSeeds;
Row rowOf(int g,int i){int n=int(512.0),y=(i%n+n)%n;return Row(texelFetch(uRows,ivec2(3*y,g),0),texelFetch(uRows,ivec2(3*y+1,g),0),texelFetch(uRows,ivec2(3*y+2,g),0),texelFetch(uSeeds,ivec2(2*y,g),0),texelFetch(uSeeds,ivec2(2*y+1,g),0));}

uvec2 wide(Row r,int d){uvec2 v=r.u.yz;uint l=v.x+uint(d);v=uvec2(l,v.y+(d>=0?(l<v.x?1u:0u):(l>v.x?~0u:0u)));if(r.c.z+float(d)<0.){l=v.x+r.n.x;v=uvec2(l,v.y+r.n.y+(l<v.x?1u:0u));}else if(r.c.w-float(d)<0.){l=v.x-r.n.x;v=uvec2(l,v.y-r.n.y-(l>v.x?1u:0u));}return v;}
vec3 deal(Row r,int d,uint m){return even(pcg(uvec3(r.u.x+m,wide(r,d))));}

uniform int uAt;uniform float uFrom;
float clump(vec2 p){int G=2*int(12.0),here=uAt+int(floor((p.x-uFrom)/120.0));Row m=rowOf(G,here);if(m.a.w<=0.)return 1.;float W=0.;for(int a=-1;a<=1;a++){Row q=rowOf(G,here+a);if(q.a.w<=0.)continue;int d0=int(floor((p.y-q.a.y)/q.a.z));for(int b=-1;b<=1;b++){vec3 h=deal(q,d0+b,1u);vec2 X=p-vec2(q.a.x+h.x*120.0,q.a.y+(float(d0+b)+h.y)*q.a.z);float e=1.-dot(X,X)/(120.0*120.0);if(e<=0.)continue;
  for(int n=0;n<2;n++){float f=q.b.x+h.z+float(n)/2.,whole=floor(f);vec3 z=deal(q,d0+b,2u+2u*uint(q.b.y+whole)+uint(n));float S=5.0*(f-whole),ky=6.283185307179586/(60.0*(1.+(z.y-1./2.)/2.))/sqrt(1.+2.5*2.5);W+=(1.-cos(6.283185307179586*(f-whole)))/2.*e*e*cos(ky*(S*X.x+X.y)+6.283185307179586*z.x);}}}return exp(m.a.w*W)*m.b.z;}

in vec2 vCell;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform int uSize;
vec4 home(int g){int n=int(512.0);ivec2 c=ivec2(gl_FragCoord.xy);Row q=rowOf(g,c.y);if(q.a.w<=0.)return vec4(0);int d=(c.x-int(q.u.w)+n+n/2)%n-n/2;vec3 h=deal(q,d,0u);float most=float(q.n.z)/16777216.0*q.a.w*(1.+0.2/2.),C=4.0*0.00390625*exp2(float(uSize));if(h.x>=most)return vec4(0);
  vec3 u=deal(q,d,1u);vec2 l=vec2(h.z*C,u.x*q.a.z);float grown=clump(q.a.xy+vec2(0,float(d)*q.a.z)+l);
  if(q.n.w>0u){float p=q.a.w*min(grown,float(q.n.z)/16777216.0);grown=max(min((p*(1.+0.2/2.)-h.x)/(p*0.2),1.),0.);}else grown=h.x<q.a.w?1.:0.;if(grown<=0.)return vec4(0);
  float a=pow(mix(q.b.x,q.b.y,h.y),q.b.z)*sqrt(grown);vec3 v=deal(q,d,2u);float R=sqrt(-2.*log(u.y))*q.b.w,S=C*v.x/8.0,f=q.c.x+6.283185307179586*v.y;return vec4(l+S*vec2(cos(f),-2.*sin(f)),R*cos(q.c.x+6.283185307179586*u.z),a);}
void main(){o0=home(2*uSize);o1=home(2*uSize+1);}
`,"pi_room.frag":`


uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 even(uvec3 v){return (vec3(v>>8u)+1./2.)/16777216.0;}

struct Row{vec4 a,b,c;uvec4 u,n;};
uniform highp sampler2D uRows;uniform highp usampler2D uSeeds;
Row rowOf(int g,int i){int n=int(512.0),y=(i%n+n)%n;return Row(texelFetch(uRows,ivec2(3*y,g),0),texelFetch(uRows,ivec2(3*y+1,g),0),texelFetch(uRows,ivec2(3*y+2,g),0),texelFetch(uSeeds,ivec2(2*y,g),0),texelFetch(uSeeds,ivec2(2*y+1,g),0));}

uvec2 wide(Row r,int d){uvec2 v=r.u.yz;uint l=v.x+uint(d);v=uvec2(l,v.y+(d>=0?(l<v.x?1u:0u):(l>v.x?~0u:0u)));if(r.c.z+float(d)<0.){l=v.x+r.n.x;v=uvec2(l,v.y+r.n.y+(l<v.x?1u:0u));}else if(r.c.w-float(d)<0.){l=v.x-r.n.x;v=uvec2(l,v.y-r.n.y-(l>v.x?1u:0u));}return v;}
vec3 deal(Row r,int d,uint m){return even(pcg(uvec3(r.u.x+m,wide(r,d))));}

in vec2 vCell;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform int uSize;uniform highp sampler2DArray uSame,uAll;uniform ivec2 uBase[int(12.0)];uniform vec2 uShift[int(12.0)];
vec3 spotOf(Row q,int d,vec4 p){return vec3(q.a.xy+vec2(0,float(d)*q.a.z)+p.xy,p.z);}
vec4 room(int leaf){int n=int(512.0),k=uSize;ivec2 c=ivec2(gl_FragCoord.xy);vec4 own=texelFetch(uSame,ivec3(c,leaf),0);if(own.w<=0.)return vec4(0);Row q=rowOf(2*k+leaf,c.y);int d=(c.x-int(q.u.w)+n+n/2)%n-n/2;vec3 me=spotOf(q,d,own),p=me,push=vec3(0);float C=4.0*0.00390625*exp2(float(k));
  for(int l=0;l<2;l++){int r0=uBase[k][l]+int(floor((me.x-uShift[k][l])/C));for(int a=-2;a<=2;a++){Row s=rowOf(2*k+l,r0+a);if(s.a.w<=0.)continue;int d0=int(floor((me.y-s.a.y)/s.a.z)),y=((r0+a)%n+n)%n;for(int b=-2;b<=2;b++){int e=d0+b,x=((int(s.u.w)+e)%n+n)%n;if(l==leaf&&y==c.y&&x==c.x)continue;vec4 t=texelFetch(uSame,ivec3(x,y,l),0);if(t.w<=0.)continue;vec3 v=me-spotOf(s,e,t);float L=length(v),R=own.w+t.w;if(L<R&&L>0.)push+=v*(R-L)/(2.*L);}}}
  p+=push;float a_=own.w;
  for(int K=int(12.0)-1;K>k;K--)for(int l=0;l<2;l++){float E=4.0*0.00390625*exp2(float(K)),far=E/2.+own.w+E/8.0;int g=2*K+l,r0=int(floor((p.x-far-uShift[K][l])/E)),r1=int(floor((p.x+far-uShift[K][l])/E));for(int r=r0;r<=r1;r++){int y=((uBase[K][l]+r)%n+n)%n;Row s=rowOf(g,y);if(s.a.w<=0.)continue;int d0=int(floor((p.y-far-s.a.y)/s.a.z)),d1=int(floor((p.y+far-s.a.y)/s.a.z));
    for(int e=d0;e<=d1;e++){vec4 t=texelFetch(uAll,ivec3(((int(s.u.w)+e)%n+n)%n,y,g),0);if(t.w<=0.)continue;vec3 o=spotOf(s,e,t),v=p-o;float L=length(v),R=a_+t.w;if(L<R&&L>0.){a_*=max(1.-(R-L)/(8.0*C),0.);p=o+v*R/L;}}}}
  return a_>0.?vec4(own.xyz+p-me,a_):vec4(0);}
void main(){o0=room(0);o1=room(1);}
`,"pi_shade.frag":`

flat in float vR,vBig;in vec2 vP;uniform int uQuad;void main(){vec2 p=uQuad>0?vP:gl_PointCoord*2.-1.;if(vR<=0.||vBig>1.&&dot(p,p)>1.)discard;}
`,"pi_spot.frag":`


uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 even(uvec3 v){return (vec3(v>>8u)+1./2.)/16777216.0;}

struct Row{vec4 a,b,c;uvec4 u,n;};
uniform highp sampler2D uRows;uniform highp usampler2D uSeeds;
Row rowOf(int g,int i){int n=int(512.0),y=(i%n+n)%n;return Row(texelFetch(uRows,ivec2(3*y,g),0),texelFetch(uRows,ivec2(3*y+1,g),0),texelFetch(uRows,ivec2(3*y+2,g),0),texelFetch(uSeeds,ivec2(2*y,g),0),texelFetch(uSeeds,ivec2(2*y+1,g),0));}

uvec2 wide(Row r,int d){uvec2 v=r.u.yz;uint l=v.x+uint(d);v=uvec2(l,v.y+(d>=0?(l<v.x?1u:0u):(l>v.x?~0u:0u)));if(r.c.z+float(d)<0.){l=v.x+r.n.x;v=uvec2(l,v.y+r.n.y+(l<v.x?1u:0u));}else if(r.c.w-float(d)<0.){l=v.x-r.n.x;v=uvec2(l,v.y-r.n.y-(l>v.x?1u:0u));}return v;}
vec3 deal(Row r,int d,uint m){return even(pcg(uvec3(r.u.x+m,wide(r,d))));}

struct Body{vec3 oval;uint seed;float rounds;int kind;vec3 lobe;float neck,size;};
float join(float a,float b,float k){float h=max(k-abs(a-b),0.);return min(a,b)-h*h/(4.*k);}
float meet(float a,float b,float k){float h=max(k-abs(a-b),0.);return max(a,b)+h*h/(4.*k);}
const mat3 TURN=mat3(0.,-0.8,-0.6,0.8,0.6*0.6,-0.8*0.6,0.6,-0.8*0.6,0.8*0.8);

float balls(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));float d=most;for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;d=min(d,length(l-(h-1./2.)*0.45)-r);}return d;}
#ifdef COMET

vec4 near(vec3 q,uint seed,float kept,float most){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4;l-=(h-1./2.)*0.45;float a=length(l);if(a-r<d.w)d=vec4(l/max(a,1./16777216.0),a-r);}return d;}
vec4 join(vec4 a,vec4 b,float k){float h=max(k-abs(a.w-b.w),0.),w=h/(2.*k);return vec4(mix(b.xyz,a.xyz,a.w<b.w?1.-w:w),min(a.w,b.w)-h*h/(4.*k));}

uniform mat4x3 uFlat[4];
vec4 core(vec3 q,vec3 s,float r,float l,mat4x3 A,mat4x3 B){vec3 a=q/s;float n=max(length(a),1./16777216.0);a/=n;vec4 t=max(a*A,0.),u=max(a*B,0.),t2=t*t,u2=u*u,t4=t2*t2,u4=u2*u2;float S=1.+dot(t4,t4)+dot(u4,u4),o=sqrt(sqrt(sqrt(S)));vec3 g=(a+A*(t4*t2*t)+B*(u4*u2*u))*(o/S)/s;float m=max(length(g),1./16777216.0);return vec4(g/m,(n*o-r)/max(m,1./l));}

vec4 rocks(vec3 q,uint seed,float kept,float most,vec3 up,float high){vec3 i=floor(q),f=q-i;ivec3 c=ivec3(i),n=ivec3(step(1./2.,f));vec4 d=vec4(0,0,0,most);
  for(int k=0;k<2*4;k++){ivec3 e=n^ivec3(k&1,(k>>1)&1,k>>2);vec3 l=f-vec3(e),z=max(abs(l)-0.45/2.,0.);float m=d.w+0.4+0.3;if(m<=0.||dot(z,z)>=m*m)continue;uvec3 v=pcg(uvec3(c+e)+uvec3(seed,seed>>8u,0u));if(float(v.x&uint(16777216.0-1.))>=kept*16777216.0)continue;vec3 h=even(v);l-=(h-1./2.)*0.45;
    float over=max(high-dot(l,up),0.);if(over>=0.3)continue;float r=fract(h.x+h.y*0.6180339887498949+h.z)*0.4*(1.-over/0.3);l+=up*over;float a=length(l);if(a-r>=d.w)continue;
    vec4 o=vec4(l/max(a,1./16777216.0),a-r);vec3 x=h*2.-1.;x/=max(length(x),1./16777216.0);vec3 y=cross(x,vec3(h.yz-1./2.,h.x));y/=max(length(y),1./16777216.0);mat3 w=mat3(x,y,cross(x,y));vec3 t=l*w,s=abs(t)-r*0.62*(1.+vec3(0,1,2)/(4.+1.));
    for(int m=0;m<3;m++)if(s[m]>o.w)o=vec4(t[m]<0.?-w[m]:w[m],s[m]);if(o.w<d.w)d=o;}return d;}

float lie(float k,float h){float m=mod(k,4.*4.*4.);return fract(m*m*0.6180339887498949+h);}
float level(float k,float h){return k+0.9*lie(k,h);}
const float RISE=(1.-0.6)*(1.+0.9),SINK=0.6*(1.+0.9),SUM=0.047*3./2./(1.-0.47),FALL4=4.*0.47,BEND=(4.+1.)/2.*0.047*(6.283185307179586/2.0)*(6.283185307179586/2.0)*(FALL4+1.)*(FALL4*FALL4*FALL4*FALL4+FALL4*FALL4+1.);

float way(float d,float g,float L){return 2.*d/(g+sqrt(g*g+2.*0.1*BEND*L*max(d,0.)));}

vec4 waves(vec3 p,vec4 d,float h,float rounds,float cut,out vec4 a,out float bend){vec4 n=vec4(0),N=n,A=n,e=n;a=n;bend=0.;float s=0.047,w=6.283185307179586/2.0,u=0.,m=1.;vec3 y=p*w+6.283185307179586*h*vec3(1,2,3),mg=vec3(0);mat3 t=mat3(1);
  for(int i=0;i<3*2;i++){float on=min(rounds-float(i),1.);if(on<=0.)break;if(i==2){e=d+n;u=1./max(dot(e.xyz,e.xyz),1./16777216.0);y-=w*(t*e.xyz)*(e.w*u);N=n;A=a;n=a=vec4(0);}
    vec3 S=sin(y),K=cos(y);vec4 o=vec4(w*((K*K.yzx-S.zxy*S)*t),dot(S,K.yzx));if(i==1){m=1.+0.6*o.w;mg=0.6*o.xyz;}float f=cut/(s+cut);o*=on*s;n+=o;a+=o*f;bend+=(4.+1.)/2.*on*s*f*w*w;y=TURN*y*2.;t=TURN*t;w*=2.;s*=0.47;}
  if(u>0.){n.xyz=m*(n.xyz-e.xyz*(dot(n.xyz,e.xyz)*u))+mg*n.w;a.xyz=m*(a.xyz-e.xyz*(dot(a.xyz,e.xyz)*u))+mg*a.w;n.w*=m;a.w*=m;n+=N;a+=A;bend*=max(m,1.);}return n;}

vec4 terraces(vec4 d,vec4 e,float L,float h,float bend){vec3 f=d.xyz-e.xyz;float g=length(f),b=0.1*bend*L,y=e.w-d.w,eg=length(e.xyz),dg=length(d.xyz),k=floor(y)-2.;f/=max(g,1./16777216.0);
  for(int i=0;i<2;i++)if(mix(level(k+1.,h),level(k+2.,h),0.6)<y)k+=1.;k-=2.;float low=level(k,h);vec4 o=vec4(f,4.*4.);
  for(int i=0;i<4+1;i++){float top=level(k+1.,h),v=mix(low,top,0.6)-y,w=2.*v/(g+sqrt(g*g+2.*b*abs(v))+1./16777216.0),t=(e.w-top)/eg;if(max(w,t)<o.w)o=w>t?vec4(f,w):vec4(e.xyz/eg,t);low=top;k+=1.;}
  float far=way(d.w-RISE,dg,L);if(far>o.w)o=vec4(d.xyz/dg,far);if((d.w+SINK)/dg<o.w)o=vec4(d.xyz,d.w+SINK)/dg;o.w*=L;return o;}
float seen(Body b,float x){return max(min(b.rounds-log2(0.9/x),1.),0.);}

float room(Body b){float L=min(40.0/b.size,0.024),k=floor(b.rounds);return(1.-seen(b,L))*RISE*L+2.*(1.+0.6)*SUM*max(pow(0.47,k)*(1.-(b.rounds-k)*(1.-0.47))-pow(0.47,3.*2.),0.);}

float comet(vec3 p,Body b){float l=min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9,L=min(40.0/b.size,0.024),big=seen(b,L);vec4 d=core(p,b.oval,1.,l,uFlat[0],uFlat[1]);if(b.neck>0.)d=join(d,core(p-b.lobe,b.oval.zxy,b.neck,l,uFlat[2],uFlat[3]),0.4);
  vec3 h=even(pcg(uvec3(b.seed,4u,1u))),t=vec3(sqrt(max(1.-(2.*h.x-1.)*(2.*h.x-1.),0.))*vec2(cos(6.283185307179586*h.y),sin(6.283185307179586*h.y)),2.*h.x-1.)*0.01,q=p;
  if(d.w>2.*SUM+4.*L)d.w-=SUM+RISE*L*big;else{vec4 a;float bend;d+=waves(p,d,h.z,b.rounds,0.5*L,a,bend);vec4 e=d+vec4(t,dot(t,p));d+=a;float g=length(d.xyz);vec4 bare=vec4(d.xyz/g,way(d.w,g,1.));
    if(big>0.){if(bare.w>4.*L)bare.w-=RISE*L*big;else bare=mix(bare,terraces(vec4(d.xyz,d.w/L),vec4(e.xyz,e.w/L),L,h.z,bend),big);}d=bare;}
  uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d.w>s)return d.w-0.2*min(s,0.06)*2.;
    bool pit=(o&1)==1;float grown=min(b.rounds-float(o),1.),most=(pit?-d.w:d.w)/s+0.08,k=0.08*s,kept=exp2(-float(o)*(2.-1.7));
    if(pit){if(s<=0.13){vec4 m=near(q/s,seed,kept*0.2,most);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);m=-join(-m,vec4(d.xyz,d.w+0.18*s*grown),k);d=-join(-d,m,k);}}}
    else if(s<=0.06){vec4 m=rocks(q/s,seed,kept*0.6,most,d.xyz,d.w/s);if(m.w<most){m.w=s*(m.w+(1.-grown)/2.);float g=max(min(2.0*dot(d.xyz,d.xyz),1.),1./16777216.0);m=-join(-m,vec4(-d.xyz,0.2*s*grown*g-d.w),k);d=join(m,d,k*g);}}
    q=TURN*q;d.xyz=TURN*d.xyz;s/=2.0;seed+=1664525u;}
  return d.w;}
#endif
float ground(vec3 p,Body b){
#ifdef COMET
  return comet(p,b);
#endif
  float d=(length(p/b.oval)-1.)*min(b.oval.x,min(b.oval.y,b.oval.z)),s=0.9;vec3 q=p;uint seed=b.seed;int n=int(ceil(b.rounds));
  for(int o=0;o<n;o++){if(d>s)return d-0.12*s*2.;float grown=min(b.rounds-float(o),1.),most=d/s+0.3,m=balls(q/s,seed,0.7,most);
    if(m<most){m=meet(s*(m+(1.-grown)/2.),d-0.12*s*grown,0.3*s);d=join(m,d,0.3*s);}
    q=TURN*q;s/=2.0;seed+=1664525u;}
  return d;}
vec3 slope(vec3 p,Body b,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*ground(p+k.xyy*e,b)+k.yyx*ground(p+k.yyx*e,b)+k.yxy*ground(p+k.yxy*e,b)+k.xxx*ground(p+k.xxx*e,b));}

bool reach(vec3 at,vec3 d,inout float s,float e,inout Body b,float per,float fine,float tiny,int most){float w=s*per,z,m=-1.;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float g=ground(at+d*s,b);if(g<w/2.){s+=g;return true;}z=max(g,w);
  for(int i=1;i<most;i++){float q=s+z;w=q*per;b.rounds=max(min(log2(0.9/(2.*w+tiny)),fine),0.);float h=ground(at+d*q,b);if(z<=g+h||z<=w){if(h<w/2.){s=q+h;return true;}m=mix(m,(h-g)/z,0.3);s=q;g=h;if(s>e)return false;}else m=-1.;z=max(2.*g/(1.-m),w);}return true;}

float keep(Body b,float w){
#ifdef COMET
  return w*(1.+4.*0.2)+room(b);
#endif
  return w*(1.+4.*0.12);}
bool cone(vec3 at,vec3 d,inout float s,float e,Body b,float per,float fine,float tiny,int most){for(int i=0;i<most;i++){float w=s*per+tiny;b.rounds=max(min(log2(0.9/(2.*w)),fine),0.);float g=ground(at+d*s,b)-keep(b,w);if(g<w/4.)return true;s+=g/(1.+per);if(s>e)return false;}return true;}

float open(vec3 p,vec3 n,Body b,float reach){float o=0.,w=1.,h=reach,all=b.rounds;for(int k=0;k<4;k++){b.rounds=min(all,log2(0.9*2.*4./h));o+=max(h-ground(p+n*h,b),0.)/h*w;h/=2.;w/=2.;}return max(1.-o/2.,0.);}

float free(vec3 p,vec3 s,Body b,float start,float soft,int n){float t=start,k=1.,all=b.rounds;for(int i=0;i<n;i++){b.rounds=min(all,log2(0.9*20.0/t));float d=ground(p+s*t,b);k=min(k,d/(soft*t)+1./2.);if(k<=0.||t>2.*1.45)break;t+=max(d,max(start,t/(4.*4.*4.)));}return max(min(k,1.),0.);}

vec4 quatOf(vec3 u){float a=sqrt(1.-u.x),b=sqrt(u.x);return vec4(a*sin(6.283185307179586*u.y),a*cos(6.283185307179586*u.y),b*sin(6.283185307179586*u.z),b*cos(6.283185307179586*u.z));}
vec4 mulq(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec3 turnq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 standing(vec3 a,vec3 b,float gone){float rate=floor((b.z*2.-1.)*1.0*16.0+1./2.),f=6.283185307179586*fract(gone*rate/16.0)/2.,z=b.x*2.-1.,s=sqrt(1.-z*z);return mulq(vec4(vec3(s*cos(6.283185307179586*b.y),s*sin(6.283185307179586*b.y),z)*sin(f),cos(f)),quatOf(a));}
vec3 ovalOf(float h){float x=fract(h*2048.0);return vec3(1.,1.-0.25*x,1.-0.25*h);}


uniform vec4 uCam;uniform vec3 uSun,uSunE,uSatE;uniform highp sampler2DArray uCloth,uLamp;uniform sampler2D uIce,uDeep,uShare,uStray;uniform vec4 uCloths[3];uniform float uZone[3+2],uHighs[3+2],uTie;uniform vec2 uRim;uniform float uFlat,uSunWide;
const vec4 EIGHTS=vec4(1,3,3+2,4+3)/(2.*4.);
float sent(float x){return 0.15350776236490765*pow(max(3.141592653589793-x,0.),3.09);}
vec3 whiteOf(vec3 ice){vec3 w=ice*0.85/sent(0.10471975511965978),q=w*w;return w/sqrt(sqrt(1.+q*q));}
vec3 lawOf(vec3 ice,float x){return exp(uTie*log(max(whiteOf(ice)*sent(x)/max(ice,vec3(0.001)),vec3(0.001*0.001))));}
float matte(float x){return 0.8488263631567752*(sin(x)+(3.141592653589793-x)*cos(x));}
int zoneOf(float r){int z=0;for(int k=1;k<3+2;k++)if(r>=uZone[k])z=k;return z;}
vec4 iceAt(float r,float wide){vec2 n=vec2(textureSize(uIce,0));float x=(r-uRim.x)/(uRim.y-uRim.x);if(x<0.||x>1.)return vec4(0);return texture(uIce,vec2((x*(n.x-1.)+1./2.)/n.x,(log2(max(wide*n.x/(uRim.y-uRim.x),1.))+1./2.)/n.y));}
vec2 deepest(float r){float n=float(textureSize(uDeep,0).x),x=(r-uRim.x)/(uRim.y-uRim.x);return x<0.||x>1.?vec2(0):texture(uDeep,vec2((x*(n-1.)+1./2.)/n,1./2.)).rg;}
float deepAt(float r){return deepest(r).x;}
float pileOf(float z,float h){return max(min((1.+tanh(z/(h*1.1026577908435842))/tanh(3.))/2.,1.),0.);}
float radiusOf(vec2 p){float o=2.*uCam.x*p.x+dot(p,p);return uCam.x+o/(sqrt(uCam.x*uCam.x+o)+uCam.x);}

vec2 clothAt(vec2 p,int k,out float in_){vec4 c=uCloths[k];vec2 q=vec2(p.x-c.x,p.y-c.y+c.w*(p.x-c.x))*c.z;in_=c.z>0.?max(min((1./2.-max(abs(q.x),abs(q.y)))*8.0,1.),0.):0.;if(k==2)in_*=max(min(2.-4.*length(vec3(p,uCam.y))*c.z,1.),0.);return q+1./2.;}
vec3 mapHere(vec2 p,out ivec2 which){float a;for(int k=0;k<3;k++){vec2 u=clothAt(p,k,a);if(a>0.){which=ivec2(k,k<2?k+1:-1);return vec3(u,a);}}which=ivec2(-1);return vec3(0);}
float clumpAt(vec2 p){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0)return 1.;float a=textureLod(uCloth,vec3(u.xy,w.x),0.).r,b=1.,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(1.,textureLod(uCloth,vec3(v,w.y),0.).r,w.y==2?k:1.);}return mix(b,a,u.z);}

float liesAt(vec2 p,float r,float ice){ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return ice;vec2 d=deepest(r);return mix(ice,d.x*min(clumpAt(p),max(d.y,1.)),(w.x==2?u.z:1.)*uTie);}

float ramp4(vec4 v,float u){float x=u*4.-1./2.;return x<0.?v.x*2.*u*4.:x<1.?mix(v.x,v.y,x):x<2.?mix(v.y,v.z,x-1.):v.z+(v.w-v.z)*(x-2.);}
float overAt(vec2 p,float under,float all){float flat_=under*all/max(abs(uSun.z),0.001);ivec2 w;vec3 u=mapHere(p,w);if(w.x<0||uTie<=0.)return flat_;float a=ramp4(textureLod(uLamp,vec3(u.xy,w.x),0.),under),b=flat_,k;if(w.y>=0&&u.z<1.){vec2 v=clothAt(p,w.y,k);b=mix(flat_,ramp4(textureLod(uLamp,vec3(v,w.y),0.),under),w.y==2?k:1.);}return mix(b,a,u.z);}

float haze(float t,int zone){return texture(uShare,vec2(log2(max(2.*t/(480.0*0.00390625),1.))/(12.0+2.),(float(zone)+1./2.)/(3.+2.))).r;}

vec3 strayAt(float all,float under,vec3 white){vec4 g=texture(uStray,vec2(sqrt(all)/4.,under));return white*g.r/(1.-white*g.g)*uSunE;}
float onceAt(float all,float under,float white){return 1.-white*texture(uStray,vec2(sqrt(all)/4.,under)).g;}
float saturnAt(float all,float under){return texture(uStray,vec2(sqrt(all)/4.,under)).b;}

float daylight(vec2 p){vec3 s=normalize(uSun+vec3(0,0,uSun.z*(uFlat-1.)));vec2 q=(p+vec2(uCam.x,0))/uCam.z;float c=dot(q,s.xy),d=sqrt(max(dot(q,q)-c*c,0.));return c>=0.?1.:max(min((d-1.)/(uSunWide*2.*abs(c))+1./2.,1.),0.);}

flat in vec3 vAt,vOval,vWhite,vStray;flat in float vR,vBig;flat in vec4 vStand;flat in vec3 vLit;flat in uint vSeed,vWho;layout(location=0) out vec4 o;layout(location=1) out highp uvec2 oWho;
uniform mat3 uBack;uniform vec2 uJit,uAspect,uFull,uWobble;uniform float uFov,uPix,uShadeDeep,uSoft;uniform highp sampler2DArrayShadow uShades;uniform vec3 uSideA,uSideB;uniform vec4 uShadeOf[int(7.0)];uniform int uTread,uFeel;
float shaded(vec3 p){for(int k=0;k<int(7.0);k++){vec3 v=p-uShadeOf[k].xyz;float w=uShadeOf[k].w;vec2 u=vec2(dot(v,uSideA),dot(v,uSideB))/w;if(max(abs(u.x),abs(u.y))<1.-16.0/1024.0)return texture(uShades,vec4(u/2.+1./2.+uWobble/1024.0,float(k),(1.-(dot(v,uSun)+3.*w/1024.0)/uShadeDeep)/2.));}return 1.;}
vec3 sight(){return normalize(uBack*vec3((gl_FragCoord.xy/uFull*2.-1.-uJit)*uAspect/uFov,1.));}
float lumpy(){return max(min((vBig-3.)/3.,1.),0.);}

bool meets(vec3 d,int most,float from,out float t){float tc=dot(vAt,d),far2=dot(vAt-d*tc,vAt-d*tc),S=vR*mix(1.,1.015,lumpy());t=0.;
  if(vBig<3.){float h=vR*vR-far2;if(h<0.)return false;t=tc-sqrt(h);return t>0.;}
  vec4 back=vec4(-vStand.xyz,vStand.w);vec3 qd=turnq(back,d),A=vOval+0.34,O=turnq(back,(d*tc-vAt)/S)/A,D=qd/A;float a=dot(D,D),m=dot(O,D),h=m*m-a*(dot(O,O)-1.);if(h<0.)return false;h=sqrt(h);float s=max((tc-S*(m+h)/a),from)/S,e=tc/S-(m-h)/a;if(e<=s)return false;Body b=Body(vOval,vSeed,1.,0,vec3(0),0.,1.);
  if(!reach(turnq(back,-vAt/S),qd,s,e,b,1./uPix,log2(0.9*S/5e-05),0.001*0.001,most))return false;t=s*S;return true;}

vec4 lit(vec3 d,float t){vec3 no,p=d*t;float self=1.,sky=1.,sunned=0.,l=lumpy(),dim=mix(1.,1./0.966,l);
  if(vBig<3.){no=normalize(p-vAt);if(dot(no,uSun)>0.)sunned=shaded(p+no*vR*0.001);}
  else{float S=vR*mix(1.,1.015,l),s=t/S,w=max(s/uPix,0.00390625*0.00390625);vec4 back=vec4(-vStand.xyz,vStand.w);Body b=Body(vOval,vSeed,max(min(log2(0.9/(2.*s/uPix+0.001*0.001)),log2(0.9*S/5e-05)),0.),0,vec3(0),0.,1.);
    vec3 q=turnq(back,-vAt/S)+turnq(back,d)*s,nq=slope(q,b,w),sq=turnq(back,uSun);no=turnq(vStand,nq);sky=open(q,nq,b,1./2.);
    if(dot(nq,sq)>0.){sunned=shaded(p+no*vR*0.001);if(sunned>0.){b.rounds=max(b.rounds-1.,0.);self=free(q+nq*w*2.,sq,b,w*2.,uSoft,uFeel);}}}
  float x=acos(max(min(-dot(d,uSun),1.),-1.)),law=sent(x)/matte(x),mu=max(dot(no,uSun),0.),side=max((1.-no.x)/2.,0.);
  return vec4(vWhite*((uSunE*mu*self*dim*law*vLit.x*sunned+uSatE*side*side*vLit.y*sky)/3.141592653589793+vStray*sky*(1.+2.*mix(no.z*sign(uSun.z)/3.,-0.5497619037040057*dot(no,uSun),vLit.z))),t);}

void main(){vec3 d=sight();float t;if(!meets(d,uTread/4,0.,t))discard;o=lit(d,t);oWho=uvec2(vWho,0u);}
`,"pi_weave.frag":`

layout(location=0) out vec4 o;layout(location=1) out highp uvec2 oWho;uniform highp sampler2D uNew,uOld;uniform highp usampler2D uNewWho,uOldWho;uniform ivec2 uTurn;uniform int uHave,uKept;
uniform mat3 uLook,uBack,uLookOld,uBackOld;uniform vec2 uJit,uJitOld,uAspect,uAspectOld,uFull,uFullOld;uniform float uFov,uFovOld;uniform vec3 uOff;uniform ivec4 uPin;uniform vec4 uPinAt,uPinStand,uPinAtOld,uPinStandOld;
vec3 turnq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 ray(mat3 back,vec2 x,vec2 full,vec2 jit,vec2 aspect,float fov){return normalize(back*vec3((x/full*2.-1.-jit)*aspect/fov,1.));}
vec2 seen(mat3 look,vec3 p,vec2 full,vec2 jit,vec2 aspect,float fov){vec3 e=look*p;return e.z<=0.?vec2(-4.):(e.xy/e.z*fov/aspect+jit+1.)/2.*full;}
bool pinned(uint who){int n=int(512.0);return uPin.w>0&&who==uint((uPin.x*n+uPin.z)*n+uPin.y)+1u;}
vec4 off(vec4 q){return vec4(-q.xyz,q.w);}
vec3 then(vec3 p,uint who){return pinned(who)?uPinAtOld.xyz+turnq(uPinStandOld,turnq(off(uPinStand),p-uPinAt.xyz)):p-uOff;}
vec3 now(vec3 p,uint who){return pinned(who)?uPinAt.xyz+turnq(uPinStand,turnq(off(uPinStandOld),p-uPinAtOld.xyz)):p+uOff;}
void main(){ivec2 x=ivec2(gl_FragCoord.xy),c=x/2,r=x-2*c-uTurn,most=textureSize(uNew,0)-1;o=texelFetch(uNew,c,0);oWho=uvec2(texelFetch(uNewWho,c,0).r,0u);if(r==ivec2(0))return;
  vec3 d=ray(uBack,gl_FragCoord.xy,uFull,uJit,uAspect,uFov);float far=1./(0.001*0.001),best=1e+30;vec4 light=o;uvec2 who=oWho;if(uHave<1)return;
  for(int k=0;k<4;k++){ivec2 s=ivec2(k&1,k>>1);if((s.x==1&&r.x==0)||(s.y==1&&r.y==0))continue;ivec2 y=max(min(c+s*r,most),0);float t=texelFetch(uNew,y,0).a;uint w=texelFetch(uNewWho,y,0).r;
    vec2 a=seen(uLookOld,then(d*(t>0.?t:far),w),uFullOld,uJitOld,uAspectOld,uFovOld);if(a.x<0.||a.y<0.||a.x>=uFullOld.x||a.y>=uFullOld.y)continue;ivec2 z=ivec2(a);vec4 l=texelFetch(uOld,z,0);uvec2 v=texelFetch(uOldWho,z,0).rg;float q=l.a>0.?l.a:far;
    vec2 in_=uKept>0?unpackSnorm2x16(v.g):vec2(0);vec3 p=now(ray(uBackOld,vec2(z)+1./2.+in_,uFullOld,uJitOld,uAspectOld,uFovOld)*q,v.r);vec2 e=seen(uLook,p,uFull,uJit,uAspect,uFov)-gl_FragCoord.xy;float m=max(abs(e.x),abs(e.y));if(m>2./3.)continue;q=length(p);m=m<=1./2.?-1./(1.+q):m;if(m<best){best=m;light=vec4(l.rgb,l.a>0.?q:0.);who=uvec2(v.r,packSnorm2x16(e));}}
  o=light;oWho=who;}
`},Nn={step:.05,n:101,zones:[{rms:.47818,mean:1.38058,more:[1.002,1.0287,1.0548,1.0801,1.1049,1.1292,1.1531,1.1767,1.2001,1.2234,1.2465,1.2696,1.2926,1.3157,1.3388,1.362,1.3853,1.4088,1.4325,1.4564,1.4806,1.5051,1.53,1.5553,1.5811,1.6073,1.634,1.6611,1.6888,1.7171,1.746,1.7755,1.8057,1.8366,1.8682,1.9005,1.9336,1.9675,2.0021,2.0375,2.0738,2.111,2.149,2.1878,2.2276,2.2684,2.31,2.3527,2.3963,2.4409,2.4865,2.5331,2.5809,2.6297,2.6796,2.7306,2.7827,2.8361,2.891,2.9474,3.0054,3.0651,3.1265,3.1897,3.2548,3.3222,3.3918,3.4639,3.5387,3.6165,3.6977,3.7827,3.8716,3.9653,4.0641,4.1687,4.28,4.3989,4.5272,4.6664,4.8192,4.9891,5.1811,5.4001,5.6558,5.9624,6.3455,6.8602,7.6151,8.9629,13.3333,13.1868,13.0435,12.9032,12.766,12.6316,12.5,12.3711,12.2449,12.1212,12]},{rms:.48932,mean:1.13381,more:[1,1.0081,1.017,1.0257,1.0343,1.0428,1.0513,1.0596,1.0679,1.0761,1.0843,1.0925,1.1006,1.1087,1.1168,1.1249,1.133,1.1411,1.1491,1.1572,1.1653,1.1735,1.1817,1.1899,1.1981,1.2064,1.2148,1.2232,1.2317,1.2403,1.249,1.2578,1.2667,1.2757,1.2848,1.2941,1.3036,1.3132,1.323,1.333,1.3431,1.3535,1.3641,1.3749,1.3859,1.3971,1.4086,1.4204,1.4324,1.4446,1.4572,1.4701,1.4833,1.4968,1.5107,1.525,1.5396,1.5547,1.5702,1.5862,1.6026,1.6196,1.6371,1.6553,1.6742,1.6938,1.7141,1.7354,1.7577,1.781,1.8056,1.8315,1.859,1.8884,1.92,1.9541,1.9913,2.0324,2.0781,2.1297,2.1888,2.2585,2.3432,2.4502,2.5964,2.8245,3.3199,13.7931,13.6364,13.4831,13.3333,13.1868,13.0435,12.9032,12.766,12.6316,12.5,12.3711,12.2449,12.1212,12]}]};function Pn(e){const l=6.283185307179586,oe=l/2,u=512,le=12,fe=2*le,k=4294967296,O=m=>m-Math.floor(m),X=(m,B)=>m-B*Math.floor(m/B),me=new Uint32Array(3),De=(m,B,R)=>(m=Math.imul(m,1664525)+1013904223|0,B=Math.imul(B,1664525)+1013904223|0,R=Math.imul(R,1664525)+1013904223|0,m=m+Math.imul(B,R)|0,B=B+Math.imul(R,m)|0,R=R+Math.imul(m,B)|0,m^=m>>>16,B^=B>>>16,R^=R>>>16,m=m+Math.imul(B,R)|0,B=B+Math.imul(R,m)|0,R=R+Math.imul(m,B)|0,me[0]=m,me[1]=B,me[2]=R,me),V=m=>((m>>>8)+1/2)/16777216,ye=[[74658e3,3.16,.0042,11,4,0],[9198e4,2.8,.005,7,6,.5],[11757e4,2.85,.0041,8.9,4,0],[12205e4,2.9,.025,7.5,6,.8],[13341e4,3.05,.004,7.5,6,.8]].map(([m,B,R,G,j,ae],ve)=>{const ce=($,i)=>i>$?Math.abs(3-B)<.001?Math.log(i/$):(i**(3-B)-$**(3-B))/(3-B):0,Re=($,i)=>i>$?(i**(1-B)-$**(1-B))/(1-B):0,ie=ce(R,G),we=[];for(let $=0;$<le;$++){const i=.00390625*2**$,o=Math.max(R,i),f=Math.min(G,2*i);we.push(f>o?{l:o**(1-B),h:f**(1-B),n:Re(o,f)/(oe*ie),part:ce(o,f)/ie}:null)}return{n:ve,from:m,q:B,lo:R,hi:G,high:j,wake:ae,area:ce,all:ie,size:we}}),he=m=>{let B=ye[0];for(const R of ye)m>=R.from&&(B=R);return B},Ee=(m,B)=>{const R=e.ringN,G=(m-e.ringFrom)/(e.ringTo-e.ringFrom)*(R-1);if(G<0||G>R-1)return 0;const j=Math.min(R-2,Math.floor(G)),ae=G-j;return e.rings[4*j+B]*(1-ae)+e.rings[4*(j+1)+B]*ae},Se=m=>m<74658e3||m>13678e4?0:Ee(m,3),ke=m=>m.wake?e.boost?e.boost.zones[m.wake===.5?1:0]:{rms:1,mean:1,more:null}:null,ot=(m,B)=>{const R=ke(B);if(!R||!R.more)return m;const G=Math.min(m/e.boost.step,e.boost.n-1-.001),j=Math.floor(G);return m*(R.more[j]*(1-G+j)+R.more[j+1]*(G-j))};for(const m of ye){let B=0;m.size.forEach((R,G)=>{R&&(B=Math.max(B,R.n*(4*.00390625*2**G)**2/2))}),m.full=1/(B*(1+.2/2))}const Te=m=>Math.sqrt(37931208e9/(m*m*m)*(1+3/2*.01629071*(6033e4/m)**2))/l,Le=(m,B)=>{const R=Math.round(m*137438953472)/137438953472,G=Math.floor(B),j=R*G,ae=Math.floor(j),ve=j-ae+(m-R)*G+m*(B-G),ce=Math.floor(ve);return[ae+ce,ve-ce]},at=m=>m===fe?{c:120,o:0}:{k:m>>1,leaf:m&1,c:4*.00390625*2**(m>>1),o:V(De(m,fe,1)[0])},Ae=[...Array(fe+1).keys()].map(at),Ge=(m,B)=>{const R=Ae[m],G=(B+R.o)*R.c,j=G+R.c/2,ae=Math.floor(l*j/R.c),ve=l*j/ae,ce=he(j),Re=j<74658e3||j>13678e4?0:Se(j),ie={g:m,i:B,low:G,mid:j,v:Te(j),n:ae,w:ve,z:ce,thin:Re,seed:De(B%k,Math.floor(B/k),m)[0]>>>0,p:0,l:0,h:0,e:1/(1-ce.q),limit:0,B:ke(ce)};if(m===fe)ie.p=Re>0&&ie.B?ce.wake/ie.B.rms:0,ie.e=ie.B?1/ie.B.mean:1;else{const we=ce.size[R.k],$=Re>0&&we?ot(Re,ce):0;ie.p=$>0?we.n*$*R.c*ve/2:0,ie.limit=$>0?ce.full/$:0,we&&(ie.l=we.l,ie.h=we.h),$>ce.full&&rt($/ce.full)}return ie},Je=(m,B,R,G,j,ae,ve)=>{const ce=Le(m.v,R),Re=O(B.turn-ce[1]-m.seed/k)*m.n,ie=Math.floor(Re);if(G[j]=m.low-B.r,G[j+1]=(ie-Re)*m.w,G[j+2]=m.w,G[j+3]=m.p,ae[ve]=m.seed,ae[ve+1]=ie%k,ae[ve+2]=Math.floor(ie/k),ae[ve+3]=X(ie,u),m.g===fe){const we=Le(m.v*1.5*l/5,R);G[j+4]=we[1],G[j+4+1]=we[0]%16777216}else G[j+4]=m.l,G[j+4+1]=m.h;return G[j+4+2]=m.e,G[j+4+3]=m.z.high,G[j+8]=ce[1]*l,G[j+8+1]=X(ce[0],16)+ce[1],G[j+8+2]=Math.min(ie,16777216),G[j+8+3]=Math.min(m.n-1-ie,16777216),ae[ve+4]=m.n%k,ae[ve+4+1]=Math.floor(m.n/k),ae[ve+4+2]=Math.floor(Math.min(m.limit,16777215)*16777216),ae[ve+4+3]=m.g!==fe&&m.B?1:0,ie};let Ve=0;const rt=m=>{Ve=Math.max(Ve,m)};function vt(m,B){const R=new Float64Array(12),G=new Float64Array(8),j=new Map,ae=(o,f)=>{const w=o+"/"+f;let z=j.get(w);if(!z){const y=Ge(o,f),h=Je(y,m,B,R,0,G,0);j.set(w,z={g:o,i:f,j:h,n:y.n,low:R[0],s:R[1],w:R[2],p:R[3],a:R[4],b:R[5],e:R[6],high:R[7],psi:R[8],gone:R[9],seed:y.seed,limit:G[6]/16777216,wake:y.B})}return z},ve=(o,f,w)=>{const z=De(o.seed+w|0,f%k,Math.floor(f/k));return[V(z[0]),V(z[1]),V(z[2])]},ce=(o,f)=>X(f,o.n),Re=(o,f)=>{const z=Math.floor((o+m.r)/120);let y=0,h=0,g=1;for(let S=-1;S<=1;S++){const A=ae(fe,z+S);if(S||(h=A.p,g=A.e),!A.p)continue;const W=Math.floor((f-A.s)/A.w);for(let L=-1;L<=1;L++){const C=ce(A,A.j+W+L),N=ve(A,C,1),F=o-(A.low+N[0]*120),P=f-(A.s+(W+L+N[1])*A.w),M=1-(F*F+P*P)/14400;if(!(M<=0))for(let Y=0;Y<2;Y++){const D=A.a+N[2]+Y/2,_=Math.floor(D),K=ve(A,C,2+2*(A.b+_)+Y),H=5*(D-_),U=l/(60*(1+(K[1]-1/2)/2))/Math.sqrt(1+2.5**2);y+=(1-Math.cos(l*(D-_)))/2*M*M*Math.cos(U*(H*F+P)+l*K[0])}}}return Math.exp(h*y)*g},ie=new Map,we=(o,f)=>{let w=ie.get(o);return w===void 0&&(ie.set(o,w=null),ie.set(o,w=f())),w},$=(o,f,w,z)=>we(o+"."+f+"."+w+(z?".a":".0"),()=>{const y=ae(o,f),h=ce(y,w),g=ve(y,h,0);if(!y.p)return null;const S=ve(y,h,1),A=ve(y,h,2),W=Ae[o].c,L=W*A[0]/8,C=y.psi+l*A[1],N=y.low+g[2]*W,F=y.s+(w-y.j+S[0])*y.w;let P=g[0]<y.p?1:0;if(y.wake){const M=y.p*Math.min(Re(N,F),y.limit);P=Math.max(0,Math.min(1,(M*(1+.2/2)-g[0])/(M*.2)))}return z&&(P=1),P>0?[N+L*Math.cos(C),F-2*L*Math.sin(C),Math.sqrt(-2*Math.log(S[1]))*y.high*Math.cos(y.psi+l*S[2]),(y.a+(y.b-y.a)*g[1])**y.e*Math.sqrt(P)]:null}),i=(o,f,w,z,y)=>z===0?$(o,f,w,y):we(o+"."+f+"."+w+"."+z+(y?"a":""),()=>{const h=i(o,f,w,z-1,y);if(!h)return null;const g=[...h],S=o>>1,A=Ae[o].c,W=[0,0,0];for(let L=0;L<2;L++){const C=2*S+L,N=Math.floor((h[0]+m.r)/A-Ae[C].o);for(let F=-2;F<=2;F++){const P=ae(C,N+F);if(!P.p)continue;const M=Math.floor((h[1]-P.s)/P.w);for(let Y=-2;Y<=2;Y++){if(C===o&&N+F===f&&P.j+M+Y===w)continue;const D=i(C,N+F,P.j+M+Y,z-1);if(!D)continue;const _=[0,1,2].map(U=>h[U]-D[U]),K=Math.hypot(..._),H=h[3]+D[3];if(K<H&&K>0)for(let U=0;U<3;U++)W[U]+=_[U]*(H-K)/(2*K)}}}for(let L=0;L<3;L++)g[L]+=W[L];for(let L=le-1;L>S;L--)for(let C=0;C<2;C++){const N=2*L+C,F=Ae[N].c,P=F/2+h[3]+F/8,M=Math.floor((g[0]-P+m.r)/F-Ae[N].o),Y=Math.floor((g[0]+P+m.r)/F-Ae[N].o);for(let D=M;D<=Y;D++){const _=ae(N,D);if(!_.p)continue;const K=Math.floor((g[1]-P-_.s)/_.w),H=Math.floor((g[1]+P-_.s)/_.w);for(let U=K;U<=H;U++){const se=i(N,D,_.j+U,2);if(!se)continue;const pe=[0,1,2].map(ee=>g[ee]-se[ee]),Z=Math.hypot(...pe),ge=g[3]+se[3];if(Z<ge&&Z>0){y||(g[3]*=Math.max(0,1-(ge-Z)/(8*A)));for(let ee=0;ee<3;ee++)g[ee]=se[ee]+pe[ee]*ge/Z}}}}return g[3]>0?g:null});return{get:ae,clump:Re,home:$,place:(o,f,w,z)=>i(o,f,w,2,z),stage:i,draw:ve,wrap:ce,around(o,f,w,z){const y=[];for(let h=0;h<2;h++){const g=2*o+h,S=Ae[g].c,A=Math.floor((f-z+m.r)/S-Ae[g].o),W=Math.floor((f+z+m.r)/S-Ae[g].o);for(let L=A;L<=W;L++){const C=ae(g,L);if(!C.p)continue;const N=Math.floor((w-z-C.s)/C.w),F=Math.floor((w+z-C.s)/C.w);for(let P=N;P<=F;P++){const M=i(g,L,C.j+P,2);M&&y.push({g,i:L,j:ce(C,C.j+P),p:M})}}}return y},again(o,f,w){const z=ae(o,f);let y=w-X(z.j,z.n);return y-=z.n*Math.round(y/z.n),i(o,f,z.j+y,2,!0)},stands(o,f,w){const z=ae(o,f),y=ve(z,ce(z,w),3),h=ve(z,ce(z,w),4);return{a:y,b:h,psi:z.psi,gone:z.gone,seed:De(z.seed+4+1|0,w%k,Math.floor(w/k)).slice()}}}}return{pcg:De,even:V,zones:ye,zone:he,thick:Se,at:Ee,deep:ot,rate:Te,turns:Le,still:Ge,row:Je,near:vt,GRID:Ae,G:fe,SIZES:le,N:u,frac:O,mod:X,get most(){return Ve}}}function In(e){const l=Math,{pcg:oe,even:u}=e,le=6.283185307179586,fe=(i,o,f)=>{const w=l.max(f-l.abs(i-o),0);return l.min(i,o)-w*w/(4*f)},k=(i,o,f)=>{const w=l.max(f-l.abs(i-o),0);return l.max(i,o)+w*w/(4*f)},O=i=>i-l.floor(i),X=(i,o)=>i[0]*o[0]+i[1]*o[1]+i[2]*o[2],me=(i,o)=>[i[1]*o[2]-i[2]*o[1],i[2]*o[0]-i[0]*o[2],i[0]*o[1]-i[1]*o[0]],De=i=>{const o=l.max(l.hypot(...i),5960464477539063e-23);return i.map(f=>f/o)},V=.8,ye=.6,he=(i,o,f,w,z)=>{const y=l.floor(i),h=l.floor(o),g=l.floor(f);let S=4;for(let A=0;A<8;A++){const W=A&1,L=A>>1&1,C=A>>2,N=oe(y+W+w|0,h+L+(w>>>8)|0,g+C|0);if((N[0]&16777215)>=z*16777216)continue;const F=[u(N[0]),u(N[1]),u(N[2])],P=O(F[0]+F[1]*.6180339887498949+F[2])*.4;S=l.min(S,l.hypot(i-y-W-(F[0]-1/2)*.45,o-h-L-(F[1]-1/2)*.45,f-g-C-(F[2]-1/2)*.45)-P)}return S},Ee=(i,o,f,w,z)=>{const y=l.floor(i),h=l.floor(o),g=l.floor(f);let S=4,A=[0,0,0];for(let W=0;W<8;W++){const L=W&1,C=W>>1&1,N=W>>2,F=oe(y+L+w|0,h+C+(w>>>8)|0,g+N|0);if((F[0]&16777215)>=z*16777216)continue;const P=[u(F[0]),u(F[1]),u(F[2])],M=O(P[0]+P[1]*.6180339887498949+P[2])*.4,Y=[i-y-L-(P[0]-1/2)*.45,o-h-C-(P[1]-1/2)*.45,f-g-N-(P[2]-1/2)*.45],D=l.hypot(...Y);D-M<S&&(S=D-M,A=Y.map(_=>_/l.max(D,1/16777216)))}return[S,A]},Se=(i,o,f,w)=>{const z=l.max(f-l.abs(i[0]-o[0]),0),y=z/(2*f),h=(i[0]-o[0])*w<0?1-y:y;return[(w>0?l.min(i[0],o[0]):l.max(i[0],o[0]))-w*z*z/(4*f),i[1].map((g,S)=>g*h+o[1][S]*(1-h))]},ke=([i,o,f])=>[V*o+ye*f,-V*i+ye*ye*o-V*ye*f,-ye*i-V*ye*o+V*V*f],ot=(i,o,f,w,z,y,h)=>{const g=l.floor(i),S=l.floor(o),A=l.floor(f);let W=4,L=[0,0,0];for(let C=0;C<8;C++){const N=C&1,F=C>>1&1,P=C>>2,M=oe(g+N+w|0,S+F+(w>>>8)|0,A+P|0);if((M[0]&16777215)>=z*16777216)continue;const Y=[u(M[0]),u(M[1]),u(M[2])];let D=O(Y[0]+Y[1]*.6180339887498949+Y[2])*.4,_=[i-g-N-(Y[0]-1/2)*.45,o-S-F-(Y[1]-1/2)*.45,f-A-P-(Y[2]-1/2)*.45];const K=l.max(h-X(_,y),0);if(K>=.3)continue;D*=1-K/.3,_=_.map((ee,Ne)=>ee+y[Ne]*K);const H=l.hypot(..._);if(H-D>=W)continue;let U=H-D,se=_.map(ee=>ee/l.max(H,1/16777216));const pe=De(Y.map(ee=>2*ee-1)),Z=De(me(pe,[Y[1]-1/2,Y[2]-1/2,Y[0]])),ge=me(pe,Z);[pe,Z,ge].forEach((ee,Ne)=>{const Ue=X(_,ee),He=l.abs(Ue)-D*.62*(1+Ne/5);He>U&&(U=He,se=ee.map(Qe=>Ue<0?-Qe:Qe))}),U<W&&(W=U,L=se)}return[W,L]},Te=(i,o)=>{const f=i-64*l.floor(i/64);return O(f*f*.6180339887498949+o)},Le=(i,o)=>i+.9*Te(i,o),at=(1-.6)*(1+.9),Ae=.6*(1+.9),Ge=.047*3/2/(1-.47),Je=4*.47,Ve=5/2*.047*(le/2)**2*(Je+1)*(Je**4+Je**2+1),rt=(i,o,f)=>2*i/(o+l.sqrt(o*o+2*.1*Ve*f*l.max(i,0))),vt=(i,o,f,w,z)=>{let y=.047,h=le/2,g=i.map((D,_)=>D*h+le*f*(_+1)),S=[[1,0,0],[0,1,0],[0,0,1]],A=[0,0,0,0],W=[0,0,0,0],L=A,C=W,N=A,F=0,P=1,M=A,Y=0;for(let D=0;D<6;D++){const _=l.min(w-D,1);if(_<=0)break;D===2&&(N=[...o[1],o[0]].map((Z,ge)=>Z+A[ge]),F=1/l.max(X(N,N),1/16777216),g=g.map((Z,ge)=>Z-h*(S[0][ge]*N[0]+S[1][ge]*N[1]+S[2][ge]*N[2])*N[3]*F),L=A,C=W,A=[0,0,0,0],W=[0,0,0,0]);const K=g.map(l.sin),H=g.map(l.cos),U=[0,1,2].map(Z=>H[Z]*H[(Z+1)%3]-K[(Z+2)%3]*K[Z]),se=[h*X(U,S[0]),h*X(U,S[1]),h*X(U,S[2]),K[0]*H[1]+K[1]*H[2]+K[2]*H[0]],pe=z/(y+z);D===1&&(P=1+.6*se[3],M=se.map(Z=>.6*Z));for(let Z=0;Z<4;Z++)A[Z]+=_*y*se[Z],W[Z]+=_*y*pe*se[Z];Y+=5/2*_*y*pe*h*h,g=ke(g).map(Z=>Z*2),S=S.map(ke),h*=2,y*=.47}return F&&([A,W]=[[A,L],[W,C]].map(([D,_])=>{const K=X(D,N)*F;return D.map((H,U)=>U<3?_[U]+P*(H-N[U]*K)+M[U]*D[3]:_[U]+P*H)})),{n:A,a:W,bend:Y*l.max(P,1)}},m=(i,o,f,w,z,y,h)=>{const g=o.map((_,K)=>_-w[K]),S=l.hypot(...g),A=g.map(_=>_/l.max(S,1/16777216)),W=.1*h*z,L=f-i,C=l.hypot(...w),N=l.hypot(...o);let F=l.floor(L)-2;for(let _=0;_<2;_++)Le(F+1,y)*(1-.6)+Le(F+2,y)*.6<L&&F++;F-=2;let P=Le(F,y),M=[16,A];for(let _=0;_<5;_++){const K=Le(F+1,y),H=P*(1-.6)+K*.6-L,U=2*H/(S+l.sqrt(S*S+2*W*l.abs(H))+1/16777216),se=(f-K)/C;l.max(U,se)<M[0]&&(M=U>se?[U,A]:[se,w.map(pe=>pe/C)]),P=K,F++}const Y=o.map(_=>_/N),D=rt(i-at,N,z);return D>M[0]&&(M=[D,Y]),(i+Ae)/N<M[0]&&(M=[(i+Ae)/N,Y]),[M[0]*z,M[1]]},B=(i,o,f)=>[i[0]+(o[0]-i[0])*f,i[1].map((w,z)=>w+(o[1][z]-w)*f)],R=i=>i.flats=i.flats||[...Array(16).keys()].map(o=>{const f=[...oe(i.seed,o,3)].map(u),w=2*f[0]-1,z=l.sqrt(1-w*w),y=1-.35*f[2];return[z*l.cos(le*f[1])/y,z*l.sin(le*f[1])/y,w/y]});function G(i,o){const f=o.oval,w=l.min(...f),z=R(o),y=(M,Y,D,_)=>{let K=M.map((ee,Ne)=>ee/Y[Ne]);const H=l.max(l.hypot(...K),1/16777216);K=K.map(ee=>ee/H);let U=1,se=K;for(let ee=0;ee<8;ee++){const Ne=z[_+ee],Ue=l.max(X(K,Ne),0),He=Ue*Ue,Qe=He*He,We=Qe*He*Ue;U+=Qe*Qe,se=se.map((Ye,St)=>Ye+We*Ne[St])}const pe=U**(1/8),Z=se.map((ee,Ne)=>ee*pe/U/Y[Ne]),ge=l.max(l.hypot(...Z),1/16777216);return[(H*pe-D)/l.max(ge,1/w),Z.map(ee=>ee/ge)]};let h=y(i,f,1,0),g=i,S=.9,A=o.seed;o.neck>0&&(h=Se(h,y(i.map((M,Y)=>M-o.lobe[Y]),[f[2],f[0],f[1]],o.neck,8),.4,1));const W=[...oe(A,4,1)].map(u),L=2*W[0]-1,C=l.sqrt(1-L*L),N=[C*l.cos(le*W[1]),C*l.sin(le*W[1]),L].map(M=>M*.01),F=l.min(40/o.size,.024),P=l.max(l.min(o.rounds-l.log2(.9/F),1),0);if(h[0]>2*Ge+4*F)h=[h[0]-Ge-at*F*P,h[1]];else{const{n:M,a:Y,bend:D}=vt(i,h,W[2],o.rounds,.5*F),_=h[0]+M[3]+X(N,i),K=h[1].map((Z,ge)=>Z+M[ge]+N[ge]),H=h[1].map((Z,ge)=>Z+M[ge]+Y[ge]),U=h[0]+M[3]+Y[3],se=l.hypot(...H),pe=[rt(U,se,1),H.map(Z=>Z/se)];h=P<=0?pe:pe[0]>4*F?[pe[0]-at*F*P,pe[1]]:B(pe,m(U/F,H,_/F,K,F,W[2],D),P)}for(let M=0;M<o.rounds;M++){if(h[0]>S)return h[0]-.2*l.min(S,.06)*2;const Y=(M&1)===1,D=l.min(o.rounds-M,1),_=.08*S,K=2**(-M*(2-1.7));if(Y){if(S<=.13){let H=Ee(g[0]/S,g[1]/S,g[2]/S,A,K*.2);H[0]=S*(H[0]+(1-D)/2),H=Se(H,[-h[0]-.18*S*D,h[1].map(U=>-U)],_,-1),h=Se(h,[-H[0],H[1].map(U=>-U)],_,-1)}}else if(S<=.06){let H=ot(g[0]/S,g[1]/S,g[2]/S,A,K*.6,h[1],h[0]/S);H[0]=S*(H[0]+(1-D)/2);const U=l.max(l.min(2*X(h[1],h[1]),1),1/16777216);H=Se(H,[h[0]-.2*S*D*U,h[1]],_,-1),h=Se(H,h,_*U,1)}g=ke(g),h[1]=ke(h[1]),S/=2,A=A+1664525|0}return h[0]}function j(i,o){if(o.kind===1)return G(i,o);const f=o.oval,w=l.min(...f);let y=((L,C)=>l.hypot(L[0]/C[0],L[1]/C[1],L[2]/C[2])*w)(i,f)-w,h=.9,[g,S,A]=i,W=o.seed;for(let L=0;L<o.rounds;L++){if(y>h)return y-.12*h*2;let C=h*he(g/h,S/h,A/h,W,.7);C=k(C,y-.12*h,.3*h),y=fe(C,y,.3*h),[g,S,A]=[V*S+ye*A,-V*g+ye*ye*S-V*ye*A,-ye*g-V*ye*S+V*V*A],h/=2,W=W+1664525|0}return y}const ae=(i,o)=>[i[3]*o[0]+o[3]*i[0]+i[1]*o[2]-i[2]*o[1],i[3]*o[1]+o[3]*i[1]+i[2]*o[0]-i[0]*o[2],i[3]*o[2]+o[3]*i[2]+i[0]*o[1]-i[1]*o[0],i[3]*o[3]-i[0]*o[0]-i[1]*o[1]-i[2]*o[2]],ve=(i,o)=>{const[f,w,z,y]=i,h=[w*o[2]-z*o[1]+y*o[0],z*o[0]-f*o[2]+y*o[1],f*o[1]-w*o[0]+y*o[2]];return[o[0]+2*(w*h[2]-z*h[1]),o[1]+2*(z*h[0]-f*h[2]),o[2]+2*(f*h[1]-w*h[0])]},ce=i=>[-i[0],-i[1],-i[2],i[3]],Re=i=>{const o=l.sqrt(1-i[0]),f=l.sqrt(i[0]);return[o*l.sin(le*i[1]),o*l.cos(le*i[1]),f*l.sin(le*i[2]),f*l.cos(le*i[2])]},ie=(i,o)=>{const f=le*o/2,w=i[0]*2-1,z=l.sqrt(1-w*w);return[z*l.cos(le*i[1])*l.sin(f),z*l.sin(le*i[1])*l.sin(f),w*l.sin(f),l.cos(f)]};return{ground:j,flats:R,mul:ae,turn:ve,back:ce,quat:Re,spin:ie,standing:(i,o,f)=>ae(ie(o,O(f*l.floor((o[2]*2-1)*1*16+1/2)/16)),Re(i)),oval:i=>[1,1-.25*O(i*2048),1-.25*i]}}function Dn(e,l,oe){const u=Math,le=u.PI,fe=hn,k=512,O=16,X=k/O,me=12,De=u.log2,V=(t,a)=>t-a*u.floor(t/a),ye=(t,a,n)=>u.max(a,u.min(n,t)),he=Pn({rings:oe.rings,ringN:oe.ringN,ringFrom:oe.from,ringTo:oe.to,boost:oe.boost}),Ee=In(he),{G:Se,GRID:ke}=he,ot=2*me,Te=(...t)=>new Float32Array(t),Le=4+1/2,at=(t,a)=>{if(!e.getExtension("EXT_conservative_depth"))return l(t,a);const n=e.createProgram();for(const[c,s,d,p]of[[e.VERTEX_SHADER,t,"",""],[e.FRAGMENT_SHADER,a,`#extension GL_EXT_conservative_depth:require
`,`layout(depth_less) out float gl_FragDepth;
`]]){const v=e.createShader(c);e.shaderSource(v,`#version 300 es
`+d+`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
`+p+s),e.compileShader(v),e.attachShader(n,v)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))return l(t,a);const r={};for(let c=0;c<e.getProgramParameter(n,e.ACTIVE_UNIFORMS);c++){const s=e.getActiveUniform(n,c),d=s.name.replace("[0]","");r[d]=[e.getUniformLocation(n,d),s.type]}return{p:n,u:r}},Ae=fe["pi_block.vert"],Ge=fe["full.vert"],Je=l(Ae,fe["pi_pose.frag"]),Ve=l(Ae,fe["pi_room.frag"]),rt=l(Ae,fe["pi_keep.frag"]),vt=l(Ge,fe["pi_cloth.frag"]),m=l(Ge,fe["pi_lamp.frag"]),B=at(fe["pi_piece.vert"],fe["pi_piece.frag"]),R=l(fe["pi_piece.vert"],fe["pi_spot.frag"]),G=l(fe["pi_piece.vert"],fe["pi_lit.frag"]),j=l(fe["pi_piece.vert"],fe["pi_shade.frag"]),ae=l(fe["pi_piece.vert"],fe["pi_mask.frag"]),ve=l(fe["pi_piece.vert"],fe["pi_ahead.frag"]),ce=l(Ge,fe["pi_haze.frag"]),Re=l(Ge,fe["pi_weave.frag"]),ie=new Map([[e.FLOAT,"uniform1fv"],[e.FLOAT_VEC2,"uniform2fv"],[e.FLOAT_VEC3,"uniform3fv"],[e.FLOAT_VEC4,"uniform4fv"],[e.INT,"uniform1iv"],[e.INT_VEC2,"uniform2iv"],[e.INT_VEC4,"uniform4iv"]]);function we(t,a){e.useProgram(t.p);let n=0;for(const r in t.u){const[c,s]=t.u[r],d=a[r];if(d===void 0)throw Error("No value for "+r);ie.has(s)?e[ie.get(s)](c,typeof d=="number"?[d]:d):s===e.FLOAT_MAT3?e.uniformMatrix3fv(c,!1,d):(e.activeTexture(e.TEXTURE0+n),e.bindTexture(d.kind,d.t),e.uniform1i(c,n++))}}const $=e.TEXTURE_2D,i=e.TEXTURE_2D_ARRAY,o=(t,a,n,r)=>{const c=e.createTexture();e.activeTexture(e.TEXTURE0),e.bindTexture(t,c),n.length>2?e.texStorage3D(t,1,a,...n):e.texStorage2D(t,1,a,...n);for(const s of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(t,s,r?e.LINEAR:e.NEAREST);for(const s of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(t,s,e.CLAMP_TO_EDGE);return{t:c,kind:t,size:n}},f=(t,a,n,r,c,s)=>(e.activeTexture(e.TEXTURE0),e.bindTexture($,t.t),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.texSubImage2D($,0,0,0,a,n,r,c,s),t),w=(t,a)=>{const n=e.createFramebuffer();if(e.bindFramebuffer(e.FRAMEBUFFER,n),t.forEach(([r,c],s)=>c===void 0?e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+s,$,r.t,0):e.framebufferTextureLayer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+s,r.t,0,c)),a&&(a.length>1?e.framebufferTextureLayer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,a[0].t,0,a[1]):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,$,a[0].t,0)),e.drawBuffers(t.length?t.map((r,c)=>e.COLOR_ATTACHMENT0+c):[e.NONE]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("No full-precision picture on this machine.");return n},z=oe.rings.length/4/oe.ringN,y=f(o($,e.RGBA32F,[oe.ringN,z],!0),oe.ringN,z,e.RGBA,e.FLOAT,oe.rings),h=(()=>{const t=new Float32Array(oe.ringN*2);for(let a=0;a<oe.ringN;a++){const n=oe.from+(oe.to-oe.from)*a/(oe.ringN-1),r=he.zone(n),c=he.deep(he.thick(n),r);t[2*a]=c,t[2*a+1]=c>0?u.min(r.full/c,k):k}return f(o($,e.RG32F,[oe.ringN,1],!0),oe.ringN,1,e.RG,e.FLOAT,t)})(),g=k,S=he.zones.length,A=[...Array(me+1)].map(()=>new Float32Array(g*S)),W=o($,e.R32F,[g,S],!0),L=new Float32Array(me).fill(1);he.zones.forEach((t,a)=>{for(let n=0;n<g;n++){const r=2**((n+.5)/g*(me+2))*480*.00390625/2,c=k;let s=0;for(let d=0;d<c;d++)s+=(t.lo*(t.hi/t.lo)**((d+1/2)/c))**(3-t.q);for(let d=0;d<c;d++){const p=t.lo*(t.hi/t.lo)**((d+.5)/c),v=ye(De(p*480/r),0,1),x=p**(3-t.q)/s;A[me][a*g+n]+=x,A[ye(u.floor(De(p/.00390625)),0,me-1)][a*g+n]+=x*v*v*(3-2*v)}}});const C=()=>{const t=new Float32Array(A[me]);for(let a=0;a<me;a++)for(let n=0;n<t.length;n++)t[n]-=L[a]*A[a][n];f(W,g,S,e.RED,e.FLOAT,t)};C();const N=64,F=O,P=o($,e.RGBA32F,[N,F],!0);let M=-1;function Y(t){const a=new Float32Array(N*F*4),n=s=>{let d=0;const p=O;for(let v=0;v<p;v++){const x=(v+.5)/p;d+=u.exp(-s/x)/x/p}return d},r=O*3,c=u.asin(oe.radius/21403e4*2);for(let s=0;s<N;s++){const d=u.max((4*(s+.5)/N)**2,.001),p=d/r,v=[...Array(r).keys()].map(T=>T?n(T*p):(1-u.exp(-p/2)*(1-p/2*(u.log(2/p)+1-.6180339887498949)))/p*2),x=[...Array(r).keys()].map(T=>u.exp(-(T+1/2)*p/t)/(4*le)),E=T=>T.map((I,xe)=>{let ne=0;for(let be=0;be<r;be++)ne+=T[be]*v[u.abs(be-xe)]*p/2;return ne}),J=E(x),te=E(J);for(let T=0;T<F;T++){const I=(T+.5)/F,xe=u.min(r-1,u.floor(I*r)),ne=be=>{let re=0;for(let ue=0;ue<O;ue++)re+=u.exp(-be/u.sin(c*(ue+1/2)/O))/O;return re};a.set([J[xe],ye(te[xe]/J[xe],0,1-1/k),(ne(d*I)+ne(d*(1-I)))/2,0],(T*N+s)*4)}}f(P,N,F,e.RGBA,e.FLOAT,a),M=t}const D=new Float32Array(12*k*(Se+1)),_=new Uint32Array(8*k*(Se+1)),K=o($,e.RGBA32F,[3*k,Se+1]),H=o($,e.RGBA32UI,[2*k,Se+1]),U=[...Array(Se+1)].map(()=>({at:Array(k).fill(null),base:new Float64Array(k),first:0,off:0,seen:!1})),se=o(i,e.RGBA32F,[k,k,ot]),pe=[0,1].map(()=>o(i,e.RGBA32F,[k,k,2])),Z=pe.map(t=>w([[t,0],[t,1]])),ge=[...Array(me).keys()].map(t=>w([[se,2*t],[se,2*t+1]])),ee=[...Array(me)].map(()=>({row:new Float64Array(X*X).fill(NaN),col:new Float64Array(X*X).fill(NaN),when:new Float64Array(X*X).fill(-1/0)})),Ne=[e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT0+1],Ue=e.createBuffer(),He=2*Float32Array.BYTES_PER_ELEMENT,Qe=2*X*X,We=new Float32Array(2*Qe),Ye=e.createVertexArray(),St=t=>{const a=e.createVertexArray();return e.bindVertexArray(a),e.bindBuffer(e.ARRAY_BUFFER,Ue),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,He,0),e.vertexAttribDivisor(0,t),a};e.bindBuffer(e.ARRAY_BUFFER,Ue),e.bufferData(e.ARRAY_BUFFER,We.byteLength,e.DYNAMIC_DRAW);const Yt=St(1),ut=St(2),Mt=t=>{e.bindBuffer(e.ARRAY_BUFFER,Ue),e.bufferData(e.ARRAY_BUFFER,We.byteLength,e.DYNAMIC_DRAW),e.bufferSubData(e.ARRAY_BUFFER,0,We,0,2*t)},it=[2048,8192,24576],qt=1024/2,Nt=o(i,e.R16F,[1024,1024,3],!0),Pt=o(i,e.RGBA16F,[qt,qt,3],!0),wn=[0,1,2].map(t=>w([[Nt,t]])),pn=[0,1,2].map(t=>w([[Pt,t]])),wt=[0,1,2].map(()=>null),st=7,At=o(i,e.DEPTH_COMPONENT32F,[1024,1024,st],!0);e.bindTexture(i,At.t),e.texParameteri(i,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(i,e.TEXTURE_COMPARE_FUNC,e.LEQUAL);const yn=[...Array(st).keys()].map(t=>w([],[At,t])),dt=[...Array(st)].map(()=>null);let It=0,Dt=0,Rt=!0,Ut=!0,Be=null,b=null,Ft=0,ct=null,_e=null,$e={blocks:0,posed:0,maps:0,shades:0};const pt={};let Ze=null,bn=0;function Lt(t,a,n){const r=pt[t];if(r&&r.w>=a&&r.h>=n)return r;if(r){for(const v of r.tex)e.deleteTexture(v.t);for(const v of r.frames)e.deleteFramebuffer(v);Be===r&&(Be=null,Ze=null)}const c=o($,e.RGBA32F,[a,n]),s=o($,e.RG32UI,[a,n]),d={w:a,h:n,col:c,who:s,tex:[c,s]},p=(v,x)=>{const E=o($,e.DEPTH_COMPONENT32F,[v,x]);return d.tex.push(E),E};if(t==="one"||t==="two")d.frames=[d.f=w([[c],[s]])];else{const v=p(a,n);d.solid=p(a,n),d.start=p(u.ceil(a/8),u.ceil(n/8)),d.frames=[d.f=w([[c],[s]],[v]),d.g=w([],[d.solid]),d.s=w([],[d.start]),d.l=w([[c]])]}return pt[t]=d}let yt="";const Zt=[[0,0],[1,1],[1,0],[0,1]],Qt=t=>{const a=yt===t;return yt=t,a},Ht=(t,a,n)=>({uLookOld:t.uLook,uBackOld:t.uBack,uJitOld:t.uJit,uAspectOld:t.uAspect,uFovOld:t.uFov,uFullOld:[a,n]}),$t=(t,a,n,r)=>t.map((c,s)=>c+(1-2*a[s])/(s?r:n)),en=(t,a,n,r,c,s,d,p)=>{const v=Be,x=Lt(v&&v===pt.one?"two":"one",a,n),E=s&&Be;return e.bindFramebuffer(e.FRAMEBUFFER,x.f),e.viewport(0,0,a,n),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.bindVertexArray(Ye),we(Re,{uPin:[0,0,0,0],uPinAt:[0,0,0,0],uPinStand:[0,0,0,1],uPinAtOld:[0,0,0,0],uPinStandOld:[0,0,0,1],...Ht(c,a,n),...E?s:{},...c,...p,uNew:t.col,uNewWho:t.who,uOld:E?Be.col:t.col,uOldWho:E?Be.who:t.who,uTurn:r,uHave:E?1:0,uKept:v&&(v===pt.one||v===pt.two)?1:0,uFull:[a,n],uOff:E?d:[0,0,0]}),e.drawArrays(e.TRIANGLE_STRIP,0,4),Be=x},zn=t=>{e.bindFramebuffer(e.FRAMEBUFFER,t.f),e.clearBufferfv(e.COLOR,0,Te(0,0,0,0)),e.clearBufferuiv(e.COLOR,1,new Uint32Array(4)),e.clearBufferfv(e.DEPTH,0,Te(0))};function kn(t,a){const n=u.hypot(t[0],t[1]),r=V(u.atan2(t[1],t[0])/(2*le),1);if(ct){let c=r-ct.turn;c-=u.round(c);const s=he.rate(n)*(a-ct.t),d=(c-(s-u.round(s)))*2*le*n,p=u.hypot(d,n-ct.r,t[2]-ct.z);Ft+=d,Dt=p>0?0:Dt+1,p>0?It=p:Dt>3&&(It=0),Rt=p>mt(me-1)}else Rt=!0;b={r:n,turn:r,z:t[2],t:a,zone:he.zone(n)},ct=b}const mt=t=>480*.00390625*2**(t+1),bt=t=>{const a=u.max(u.abs(b.z)-Le*b.zone.high,0),n=mt(t);return n>a?u.sqrt(n*n-a*a):0};function Wt(t,a){const n=U[t],r=ke[t],c=u.floor(b.r/r.c-r.o),s=u.floor(Ft/r.c),d=t===Se;n.first=O*u.floor((c-k/2+O/2)/O),n.off=O*u.floor((s-k/2+O/2)/O);const p=a===void 0?k:u.ceil(a/r.c)+2*O,v=u.max(n.first,c-p),x=u.min(n.first+k,c+p+1);for(let E=v;E<x;E++){const J=V(E,k),te=(t*k+J)*3*4,T=(t*k+J)*2*4;let I=n.at[J],xe=!1;if((!I||I.i!==E)&&(n.at[J]=I=he.still(t,E),xe=!0),I.p<=0&&!d){D[te]=I.low-b.r,D[te+2]=I.w,D[te+3]=0;continue}const ne=he.row(I,b,b.t,D,te,_,T);if(I.j=ne,d)continue;let be=V(ne-n.base[J]-s+k/2,k)-k/2;if(xe||u.abs(be)>6){n.base[J]=V(ne-s,k);const re=u.floor(J/O),ue=ee[t>>1].when;for(let Fe=0;Fe<X;Fe++)ue[re*X+Fe]=-1/0;be=0}_[T+3]=V(ne-n.base[J],k)}n.seen=!0}const Et=[...Array(me)].map(()=>[]);let tn=()=>!0;function gn(t){const a=U[2*t],n=ke[2*t].c,r=Et[t],c=bt(t)+O/2*n,s=u.max(u.abs(b.z)-Le*b.zone.high,0),d=(O/2+2)*n,p=(O/2+8)*n,v=u.floor(Ft/n);let x=0;for(let E=0;E<X;E++){const J=a.first+E*O,te=(J+ke[2*t].o)*n-b.r+O/2*n,T=u.max(u.abs(te)-d,0);if(!(T>c))for(let I=0;I<X;I++){const xe=a.off+I*O,ne=(xe-v+O/2)*n,be=u.max(u.abs(ne)-p,0),re=u.hypot(T,be);if(re>c)continue;const ue=r[x]||(r[x]={});x++,ue.by=V(J,k)/O,ue.bx=V(xe,k)/O,ue.n=ue.by*X+ue.bx,ue.i=J,ue.col=xe,ue.x=te,ue.y=ne,ue.w=d,ue.l=p,ue.near=u.hypot(re,s),ue.far=u.hypot(u.abs(te)+d,u.abs(ne)+p,u.abs(b.z)+Le*b.zone.high),ue.seen=tn(ue)}}r.count=x}const Sn=()=>{const t=new Int32Array(2*me),a=new Float32Array(2*me);for(let n=0;n<ot;n++){const r=ke[n],c=u.floor(b.r/r.c-r.o);t[n]=V(c,k),a[n]=(c+r.o)*r.c-b.r}return{uBase:t,uShift:a}},nn=()=>{const t=u.floor(b.r/ke[Se].c);return{uAt:V(t,k),uFrom:t*ke[Se].c-b.r}},Tt=[...Array(me)].map(()=>new Map);let on=0,zt=0;function qn(t,a,n,r){on++,zt=0;for(const c of Tt)c.clear();for(let c=t.length-1;c>=0;c--){const s=t[c],d=ee[s],p=ke[2*s].c,v=Et[s],x=[],E=Tt[s],J=mt(s)*(1-1/(4*O));let te=0;for(let T=0;T<v.count;T++){const I=v[T],xe=I.n,ne=d.row[xe]!==I.i||d.col[xe]!==I.col||d.when[xe]===-1/0;if(ne&&I.seen&&I.near<J){E.set(xe,[0,0,xe,I.i,I.col,I.x,I.y]);continue}ne&&I.near<J&&te++;const be=ne?1/0:(b.t-d.when[xe])*a*.002/u.max(I.near,p);(be>1/4||b.t<d.when[xe])&&x.push([(I.seen?2:0)+(ne?1:0),I.near-(ne?0:be*p),xe,I.i,I.col,I.x,I.y])}if(!E.size&&!r&&x.length<4*X&&(on+s)%8){zt+=te;continue}x.length>n-E.size&&x.sort((T,I)=>T[0]===I[0]?T[1]-I[1]:I[0]-T[0]);for(let T=0;T<x.length&&E.size<n;T++)E.set(x[T][2],x[T]),x[T][0]%2&&x[T][1]<J&&te--;if(zt+=te,!!E.size)for(let T=0;T<c;T++){const I=t[T],xe=ee[I],ne=ke[2*I].c,be=ke[2*I].o,re=Tt[I],ue=u.floor(Ft/ne),Fe=(O/2+2)*p+3*ne,ze=(O/2+8)*(p+ne/2);for(const et of E.values()){const gt=u.floor(((et[5]-Fe+b.r)/ne-be)/O),Bt=u.floor(((et[5]+Fe+b.r)/ne-be)/O),Kt=u.floor(((et[6]-ze)/ne+ue)/O),Ke=u.floor(((et[6]+ze)/ne+ue)/O);for(let Ce=gt;Ce<=Bt;Ce++)for(let Me=Kt;Me<=Ke;Me++){const je=V(Ce,X)*X+V(Me,X);xe.row[je]===Ce*O&&xe.col[je]===Me*O&&xe.when[je]!==-1/0||re.has(je)||re.set(je,[0,0,je,Ce*O,Me*O,(Ce*O+be)*ne-b.r+O/2*ne,(Me*O-ue+O/2)*ne])}}}}}function An(t){const a=ee[t],n=[...Tt[t].values()];if(!n.length)return 0;const r=new Set;for(const[,,p]of n){const v=u.floor(p/X),x=p%X;for(let E=-1;E<=1;E++)for(let J=-1;J<=1;J++)r.add(V(v+E,X)*X+V(x+J,X))}let c=0;for(const p of r)We[2*c]=p%X,We[2*c+1]=u.floor(p/X),c++;Mt(c),e.viewport(0,0,k,k),e.bindVertexArray(Yt);const s=(p,v,x)=>{e.bindFramebuffer(e.FRAMEBUFFER,p),x&&e.invalidateFramebuffer(e.FRAMEBUFFER,Ne),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,v)},d={uRows:K,uSeeds:H,uSize:t,uAll:se,...Sn(),...nn()};we(Je,d),s(Z[0],c,!0),we(Ve,{...d,uSame:pe[0]}),s(Z[1],c,!0),n.forEach(([,,p],v)=>{We[2*v]=p%X,We[2*v+1]=u.floor(p/X)}),Mt(n.length),we(Ve,{...d,uSame:pe[1]}),s(Z[0],n.length,!0),we(rt,{uSame:pe[0]}),s(ge[t],n.length);for(const[,,p,v,x]of n)a.row[p]=v,a.col[p]=x,a.when[p]=b.t;return e.flush(),n.length}const kt=t=>{const a=he.rate(t.r)*(b.t-t.t);let n=t.turn+a-u.floor(a)-b.turn;return n-=u.round(n),[t.r-b.r,n*2*le*b.r]},Ot=(t,a)=>({uCam:[b.r,b.z,oe.radius,1/t.pix],uSun:t.sun,uSunE:t.sunE,uSatE:t.satE,uIce:y,uDeep:h,uShare:W,uStray:P,uCloth:Nt,uLamp:Pt,uCloths:t.cloths,uZone:he.zones.map(n=>n.from),uHighs:he.zones.map(n=>n.high),uTie:t.tie,uRim:[oe.from,oe.to],uFlat:oe.flat,uSunWide:t.sunWide,...a}),an=()=>Te(...wt.flatMap((t,a)=>{if(!t)return[0,0,0,0];const[n,r]=kt(t);return[n,r,1/it[a],1.5*2*le*he.rate(b.r)*(b.t-t.t)]}));function Rn(t){let a=-1,n=1;for(let r=0;r<3;r++){const c=wt[r];if(u.abs(b.z)>it[2]/2)continue;if(!c){a=r,n=1/0;break}const[s,d]=kt(c),p=u.max(u.hypot(s,d)/(it[r]/O),u.abs(b.t-c.t)/(O*4));p>n&&(n=p,a=r)}return a<0?0:(wt[a]={r:b.r,turn:b.turn,t:b.t},t.cloths=an(),e.bindVertexArray(Ye),e.viewport(0,0,1024,1024),e.bindFramebuffer(e.FRAMEBUFFER,wn[a]),we(vt,{uRows:K,uSeeds:H,...nn(),uSpan:it[a],uMid:[0,0]}),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.viewport(0,0,qt,qt),e.bindFramebuffer(e.FRAMEBUFFER,pn[a]),we(m,Ot(t,{uLevel:a,uLamp:null})),e.drawArrays(e.TRIANGLE_STRIP,0,4),1)}function xt(t,a,n,r){let c=0;const s=[],d=[],p=Et[n],v=ee[n];for(let te=0;te<p.count;te++){const T=p[te];if(v.when[T.n]===-1/0||v.row[T.n]!==T.i||v.col[T.n]!==T.col||T.near>mt(n))continue;const I=r(T);I&&(I>1?s:d).push(T)}const x=s.length;if(c=d.length,!c&&!x)return 0;const E=(te,T)=>te.near-T.near;d.sort(E),s.sort(E);let J=0;for(const te of[d,s])for(const T of te)We[J++]=T.bx,We[J++]=T.by;return Mt(c+x),e.bindVertexArray(ut),c&&(we(t,{...a,uSize:n,uQuad:0}),e.drawArraysInstanced(e.POINTS,0,O*O,2*c)),x&&(we(t,{...a,uSize:n,uQuad:1}),e.bindBuffer(e.ARRAY_BUFFER,Ue),e.vertexAttribPointer(0,2,e.FLOAT,!1,He,c*He),e.drawArraysInstanced(e.TRIANGLES,0,6*O*O,2*x),e.vertexAttribPointer(0,2,e.FLOAT,!1,He,0)),c+x}const Fn=()=>{if(!_e)return{uPin:[0,0,0,0],uPinAt:[0,0,0,0],uPinStand:[0,0,0,1]};const t=U[_e.g],a=V(_e.i,k),n=t.at[a],r=ln(_e,b.t),c=[r.at[0]-b.eye[0],r.at[1]-b.eye[1],r.at[2]-b.eye[2]],s=jt(c);if(!n||n.i!==_e.i||n.j===void 0||!n.p)return{uPin:[0,0,0,0],uPinAt:[0,0,0,0],uPinStand:[0,0,0,1]};let d=_e.j-V(n.j,n.n);d-=n.n*u.round(d/n.n);const p=Ee.mul(b.turned,r.stand);return{uPin:[_e.g,V(n.j-t.base[a]+d,k),a,u.abs(d)<k/2-O?1:0],uPinAt:[...s,r.radius],uPinStand:p}},rn=t=>L.reduce((a,n,r)=>a+(.00390625*2**(r+1)<t/1024/4?0:n),0);function Ln(t,a){const n=u.max(u.abs(t.sun[2]),1/k),r=cn([t.sun[1],-t.sun[0],0]),c=En(r,t.sun);t.sideA=r,t.sideB=c,t.deep=2*it[0];let s=0;const d=u.max(u.abs(b.z)-Le*b.zone.high,0)/t.pix;for(let v=0;v<st-1;v++)t.shade*4**(v+1)/1024<d&&(dt[v]=null);const p=[...Array(st).keys()].filter(v=>v===st-1||t.shade*4**(v+1)/1024>=d).map(v=>{const x=dt[v],E=t.shade*4**v;if(!x||x.w!==E)return[1/0,v];const[J,te]=kt(x),T=u.abs(rn(E)-x.grown);return[u.hypot(J,te,x.z-b.z)/(E/O)+T+(Ut&&T>0||x.late&&!zt?1+1/k:0)+(b.t-x.t)*.002*4/(E/1024)+(t.rest?1/k*(t.n-x.n):0),v]}).filter(v=>v[0]>1).sort((v,x)=>x[0]-v[0]).filter((v,x)=>x<a||v[0]===1/0);for(const[,v]of p){const x=t.shade*4**v,E=x/2,J=x/1024,te=u.floor(b.r/x)*x,T=[b.r-te,V((b.turn-V(he.rate(te)*b.t,1))*2*le*te,x),b.z],I=V(un(T,r),J),xe=V(un(T,c),J),ne=r.map((ue,Fe)=>-ue*I-c[Fe]*xe),be=Ot(t,{uAll:se,uRows:K,uSeeds:H,uShadow:1,uDot:t.pix,uSideA:r,uSideB:c,uShadeAt:ne,uShadeWide:E,uShadeDeep:t.deep,...t.lens,uSpots:[0,0],uShrink:[1,1],uShell:[-1e30,1e30],uGrows:L,...t.pin});dt[v]={w:x,by:ne,grown:rn(x),late:zt,r:b.r,turn:b.turn,t:b.t,z:b.z,n:t.n},e.bindFramebuffer(e.FRAMEBUFFER,yn[v]),e.viewport(0,0,1024,1024),e.enable(e.DEPTH_TEST),e.depthFunc(e.LESS),e.clearBufferfv(e.DEPTH,0,Te(1));const re=Le*b.zone.high;for(let ue=0;ue<me;ue++){const Fe=.00390625*2**(ue+1);Fe<J/4||!bt(ue)||xt(j,be,ue,ze=>u.abs(ze.x*r[0]+ze.y*r[1])-ze.w*u.abs(r[0])-ze.l*u.abs(r[1])>E+Fe||u.abs(ze.x*c[0]+ze.y*c[1]-b.z*c[2])-ze.w*u.abs(c[0])-ze.l*u.abs(c[1])-re*u.abs(c[2])>E+Fe?0:Fe/J*2>k/4?2:1)}s++}return e.disable(e.DEPTH_TEST),s}const En=(t,a)=>[t[1]*a[2]-t[2]*a[1],t[2]*a[0]-t[0]*a[2],t[0]*a[1]-t[1]*a[0]],un=(t,a)=>t[0]*a[0]+t[1]*a[1]+t[2]*a[2],cn=t=>{const a=u.hypot(...t);return t.map(n=>n/a)},jt=t=>[t[0]*b.cos+t[1]*b.sin,-t[0]*b.sin+t[1]*b.cos,t[2]];let ht=null;function Tn(t,a,n,r){const c=r.rest&&r.band?r.band:[0,1];if(c[0]>0)return ht&&yt==="rings"?ht(...c):!1;ht=null,Qt("rings")||(Ze=null);const s=r.clock,d=q=>{if(s){const de=performance.now();s.at&&(s[q]=(s[q]||0)+de-s.at),s.at=de}};s&&(s.at=performance.now()),kn(r.eye,r.t),b.eye=r.eye,b.cos=r.eye[0]/b.r,b.sin=r.eye[1]/b.r;const p=-b.turn*le;b.turned=[0,0,u.sin(p),u.cos(p)],$e={blocks:0,posed:0,sizes:0,maps:0,shades:0};const v=n/2/r.fov,x=r.dirs.map(jt),E=jt(r.sun),J=133e3*r.lit*2**-r.meter,te=u.acos(ye(E[0],-1,1)),T=u.max(u.abs(b.z),oe.from-b.r,b.r-oe.to),I=(u.sin(le-te)+te*u.cos(le-te))/le,xe=J*(oe.radius/b.r)**2*I,ne=u.abs(b.z)-Le*b.zone.high<mt(me-1),be=ye(u.log(6e7/u.max(T,1))/u.log(6e7/2e6),0,1),re={pix:v,sun:E,sunE:[J,J,J],satE:oe.hue.map(q=>q*xe),sunWide:2*6957e5/149597870700*u.sqrt(r.lit),tie:be*be*(3-2*be),rest:!!r.rest,n:r.n||0,cloths:null},ue=r.rest?1:u.max(It,.001);let Fe=!1;for(let q=0;q<me;q++){const de=r.rest?1:ye(mt(q)/ue/24-1,0,1),Q=de-L[q];Q&&(L[q]=Rt?de:L[q]+ye(Q,-1/8,1/8),Fe=!0)}Fe&&C(),Ut=!Fe,re.lens={uLook:Te(...[0,1,2].flatMap(q=>[x[0][q],x[1][q],x[2][q]])),uBack:Te(...x[0],...x[1],...x[2]),uJit:r.jit,uAspect:r.aspect,uFov:1/r.fov,uPix:v},(u.abs(u.abs(E[2])/M-1)>1/(4*O)||M<0)&&Y(u.max(u.abs(E[2]),1/k)),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.disable(e.SCISSOR_TEST),d("start");const ze=[],et=r.aspect[0]*r.fov,gt=r.fov,Bt=Le*b.zone.high,Kt=[[1,0,et],[-1,0,et],[0,1,gt],[0,-1,gt]].map(([q,de,Q])=>[0,1,2].map(qe=>q*x[0][qe]+de*x[1][qe]-Q*x[2][qe])),Ke=8;if(tn=q=>{for(const de of Kt)if(q.x*de[0]+q.y*de[1]-b.z*de[2]-q.w*u.abs(de[0])-q.l*u.abs(de[1])-Bt*u.abs(de[2])>0)return!1;return q.x*x[2][0]+q.y*x[2][1]-b.z*x[2][2]+q.w*u.abs(x[2][0])+q.l*u.abs(x[2][1])+Bt*u.abs(x[2][2])>0},u.abs(b.z)<it[2]/2&&Wt(Se),ne)for(let q=me-1;q>=0;q--)bt(q)>0&&L[q]>0&&(Wt(2*q,bt(q)),Wt(2*q+1,bt(q)),ze.push(q));u.abs(b.z)<it[2]/2&&(f(K,3*k,Se+1,e.RGBA,e.FLOAT,D),f(H,2*k,Se+1,e.RGBA_INTEGER,e.UNSIGNED_INT,_)),d("rows");for(let q=0;q<me;q++)Et[q].count=0;for(const q of ze)gn(q);d("survey"),re.pin=Fn();{const q=re.pin.uPinAt,de=q[3]?u.hypot(q[0],q[1],q[2])/q[3]:4,Q=de<3/2?2:de<2+1/2?1:0;re.shade=12*4**-Q}if(!(r.skip||"").includes("pose")){qn(ze,v,4*X,!!r.rest);for(const q of ze){const de=An(q);$e.posed+=de,de&&$e.sizes++}}d("pose");for(let q=0;q<3;q++){const de=Rn(re);if(e.flush(),$e.maps+=de,!de||wt.every(Q=>Q))break}re.cloths=an();const Ce=r.skip||"",Me=ze.length>0&&!r.rest&&!r.whole,je=Me?a/2:a,_t=Me?n/2:n,lt=u.ceil(je),tt=u.ceil(_t),sn=Zt[bn++%4],Xe=Lt(Me?"part":"whole",lt,tt);d("maps"),zn(Xe);const Xt=64,Jt=[-1e30,1,4,16,64,1e30];if(ze.length){$e.shades=Ln(re,Ce.includes("shade")&&dt.some(Q=>Q)?0:r.rest?1:2),e.flush(),d("shades");const q=Ot(re,{uAll:se,uRows:K,uSeeds:H,uShadow:0,uSideA:re.sideA,uSideB:re.sideB,uShadeAt:[0,0,0],uShadeWide:1,uShadeDeep:re.deep,uShades:At,uShadeOf:Te(...dt.flatMap(Q=>{if(!Q)return[0,0,0,0];const[qe,Ie]=kt(Q);return[qe+Q.by[0],Ie+Q.by[1],Q.z-b.z+Q.by[2],Q.w/2]})),uFull:[je,_t],uShrink:[je/lt,_t/tt],uShell:[-1e30,1e30],uAhead:Xt,uWobble:r.jit.map((Q,qe)=>r.rest?Q*(qe?n:a)/2:0),uSoft:re.sunWide+1/k,uGrows:L,uTread:r.tread||(r.rest?192:64),uFeel:r.feel||128,...re.lens,...re.pin,uDot:Me?v/2:v,uJit:Me?$t(r.jit,sn,a,n):r.jit}),de=(Q,qe)=>Q.seen&&qe*v/u.max(Q.near,ke[0].c)>Ke?2:0;if(e.enable(e.DEPTH_TEST),e.depthFunc(e.GREATER),e.bindFramebuffer(e.FRAMEBUFFER,Xe.g),e.viewport(0,0,lt,tt),e.clearBufferfv(e.DEPTH,0,Te(0)),!Ce.includes("mask"))for(const Q of ze){const qe=.00390625*2**(Q+1);xt(ae,{...q,uShadow:-1,uSpots:[Ke,1e30]},Q,Ie=>de(Ie,qe/2))}{const Q=u.ceil(lt/8),qe=u.ceil(tt/8);e.bindFramebuffer(e.FRAMEBUFFER,Xe.s),e.viewport(0,0,Q,qe),e.clearBufferfv(e.DEPTH,0,Te(0));for(const Ie of ze){const Vt=.00390625*2**(Ie+1);xt(ve,{...q,uShadow:-2,uShrink:[je/8/Q,_t/8/qe],uSpots:[Xt,1e30]},Ie,Oe=>Oe.seen&&Vt*v/u.max(Oe.near,ke[2*Ie].c/k)>Xt?2:0)}e.viewport(0,0,lt,tt)}q.uMask=Xe.solid,q.uStart=Xe.start,q.uWho=Xe.who,ht=(Q,qe)=>{const Ie=u.floor(tt*Q/qe),Vt=u.floor(tt*(Q+1)/qe);if(e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.depthFunc(e.GREATER),e.viewport(0,0,lt,tt),e.enable(e.SCISSOR_TEST),e.scissor(0,Ie,lt,Vt-Ie),e.bindFramebuffer(e.FRAMEBUFFER,Xe.f),!Ce.includes("piece"))for(let Oe=0;Oe+1<Jt.length;Oe++)for(const ft of ze){const nt=.00390625*2**(ft+1),[mn,xn]=[Jt[Oe],Jt[Oe+1]];$e.blocks+=xt(B,{...q,uSpots:[Ke,1e30],uShell:[mn,xn]},ft,Ct=>Ct.seen&&nt*v/u.max(Ct.near,ke[2*ft].c/k)>Ke&&Ct.near-nt<xn&&Ct.far>=mn?2:0)}if(!Ce.includes("spot"))for(const Oe of ze){const ft=.00390625*2**(Oe+1);$e.blocks+=xt(R,{...q,uSpots:[0,Ke]},Oe,nt=>nt.seen&&ft/4*v/nt.far<Ke?1:0)}if(e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.FRAMEBUFFER,Xe.l),!Ce.includes("piece"))for(const Oe of ze){const ft=.00390625*2**(Oe+1);xt(G,{...q,uSpots:[Ke,1e30]},Oe,nt=>nt.seen&&ft*v/u.max(nt.near,ke[2*Oe].c/k)>Ke?2:0)}return e.disable(e.SCISSOR_TEST),Q+1<qe?!1:dn()}}else ht=(q,de)=>q+1<de?!1:dn();function dn(){const q={...Ht(re.lens,a,n),uPinAtOld:re.pin.uPinAt,uPinStandOld:re.pin.uPinStand},de=_e&&[_e.g,_e.i,_e.j].join();if(Me){const Q=Ze&&!Rt&&u.abs(b.t-Ze.t)<.125,[qe,Ie]=Q?kt(Ze):[0,0];en(Xe,a,n,sn,re.lens,Q?Ze.view:null,Q?[qe,Ie,Ze.z-b.z]:null,{...re.pin,uPin:Q&&Ze.pin===de?re.pin.uPin:[0,0,0,0]})}else Be=Xe;return Ze={r:b.r,turn:b.turn,z:b.z,t:b.t,pin:de,view:q},d("draw"),Ce.includes("haze")||(e.bindFramebuffer(e.FRAMEBUFFER,t),e.viewport(0,0,a,n),e.bindVertexArray(Ye),we(ce,Ot(re,{uNear:Be.col,...re.lens})),e.drawArrays(e.TRIANGLE_STRIP,0,4)),!0}return ht(...c)}function ln(t,a){const n=he.still(t.g,t.i),r=he.turns(n.v,a),c=V((t.j+1/2)/n.n+r[1]+n.seed/4294967296,1),s={r:n.mid,turn:c},d=he.near(s,a),p=d.again(t.g,t.i,t.j),v=d.stands(t.g,t.i,t.j),x=s.r+p[0],E=2*le*c+p[1]/s.r,J=Ee.standing(v.a,v.b,v.gone),te=E/2;return{at:[x*u.cos(E),x*u.sin(E),p[2]],radius:p[3],stand:Ee.mul([0,0,u.sin(te),u.cos(te)],J),body:{oval:Ee.oval(v.b[1]),seed:v.seed[0],rounds:8,kind:0},r:x,rate:he.rate(n.mid)*2*le}}function On(t,a){if(!Be||yt!=="rings")return null;const n=new Uint32Array(4),r=new Float32Array(4);if(e.bindFramebuffer(e.FRAMEBUFFER,Be.f),e.readBuffer(e.COLOR_ATTACHMENT0+1),e.readPixels(t,a,1,1,e.RGBA_INTEGER,e.UNSIGNED_INT,n),e.readBuffer(e.COLOR_ATTACHMENT0),e.readPixels(t,a,1,1,e.RGBA,e.FLOAT,r),!n[0]||!(r[3]>0))return null;const c=n[0]-1,s=c%k,d=u.floor(c/k)%k,p=u.floor(c/k/k),v=U[p],x=v.at[d];let E=V(s-V(x.j-v.base[d],k)+k/2,k)-k/2;return{g:p,i:x.i,j:V(x.j+E,x.n),far:r[3]}}function Bn(t,a,n,r){for(const c of[2,6,16])for(const s of[9,8,7,6,10,5]){if(s>=me)continue;const d=he.near({r:t,turn:a},n),p=ke[2*s].c;let v=null,x=-1/0;for(const E of d.around(s,0,0,c*p)){const J=E.p[2]*r/he.zone(t).high-u.hypot(E.p[0],E.p[1])/(c*p);J>x&&(x=J,v=E)}if(v)return{g:v.g,i:v.i,j:v.j}}return null}function _n(t,a){const n=Ee.turn(Ee.back(t.stand),t.at.map((p,v)=>(a[v]-p)/t.radius)),r=1/k,c=(p,v,x)=>Ee.ground([n[0]+p*r,n[1]+v*r,n[2]+x*r],t.body),s=c(0,0,0),d=cn([c(1,0,0)-c(-1,0,0),c(0,1,0)-c(0,-1,0),c(0,0,1)-c(0,0,-1)]);return{d:s*t.radius,up:Ee.turn(t.stand,d)}}let Gt=null;const Cn=()=>{if(Gt)return Gt;const t=Lt("warm",1,1),[a,n,r,c,s]=[e.RGBA32F,e.RGBA16F,e.RG32UI,e.R16F,e.R32F].map(d=>o($,d,[1,1]));return Gt={a:t,seen:w([[a],[n]]),woven:w([[a],[r]]),two:w([[a],[t.col]]),soft:w([[n]]),bare:w([[c]]),way:w([[s]]),far:s}},Pe=(t,a,n,r=Ye,c=e.TRIANGLE_STRIP,s=!1)=>{e.bindFramebuffer(e.FRAMEBUFFER,a),e.viewport(0,0,1,1),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e[s?"enable":"disable"](e.DEPTH_TEST),e.bindVertexArray(r),e.useProgram(t.p);let d=0;for(const p in t.u){const[v,x]=t.u[p];if(!(ie.has(x)||x===e.FLOAT_MAT3||x===e.FLOAT_MAT4x3)){if(!n[p])throw Error("No value for "+p);e.activeTexture(e.TEXTURE0+d),e.bindTexture(n[p].kind,n[p].t),e.uniform1i(v,d++)}}r===Ye?e.drawArrays(c,0,4):e.drawArraysInstanced(c,0,3,1),e.disable(e.DEPTH_TEST),e.bindVertexArray(Ye)},fn=t=>{let a=null;return()=>{a=a||t(Cn());const n=a.shift();return n&&n(),!a.length}},vn=t=>()=>Pe(Re,t.woven,{uNew:t.a.col,uOld:t.a.col,uNewWho:t.a.who,uOldWho:t.a.who}),Mn=fn(t=>{const a=t.a,n={uIce:y,uDeep:h,uShare:W,uStray:P,uCloth:Nt,uLamp:Pt,uRows:K,uSeeds:H,uAll:se,uSame:pe[0],uShades:At,uMask:a.solid,uStart:a.start,uWho:a.who,uNear:a.col},r=e.TRIANGLES,c=e.POINTS;return[()=>Pe(ce,t.seen,n),()=>Pe(vt,t.bare,n),()=>Pe(m,t.soft,n),()=>Pe(R,a.f,n,ut,c,!0),...[Ve,Je,rt].map(s=>()=>Pe(s,t.two,n,Yt)),vn(t),()=>Pe(B,a.f,n,ut,r,!0),()=>Pe(G,a.l,n,ut,r),()=>Pe(ae,a.g,n,ut,r,!0),()=>Pe(ve,a.s,n,ut,r,!0),()=>{for(const s of[c,r])Pe(j,a.s,n,ut,s,!0)}]});return{loom:{once:Pe,warming:fn,weaves:vn,set:Lt,claim:Qt,weaving:en,viewed:Ht,shifted:$t,give:we,TURNS:Zt,none:Ye,get owner(){return yt},get near(){return Be},set near(t){Be=t}},look:Tn,warm:Mn,where:ln,pick:On,choose:Bn,ground:_n,rule:he,shape:Ee,forget:()=>{ct=null;for(const t of ee)t.when.fill(-1/0);wt.fill(null),dt.fill(null)},hold(t){_e=t},get held(){return _e},get count(){return $e},get settled(){return Ut},get place(){return b}}}export{hn as SHADERS,Nn as boost,Dn as makePieces};
