#version 300 es
precision highp float;
uniform highp sampler2D field;
uniform bool sky;
uniform float pixel;
in vec3 path;
in vec2 ground;
out vec4 color;
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float height(vec2 p){
 return dot(textureLod(field,p/768.,0.).rg,vec2(256.,1.)*(255./1500.))-16.;
}
float rim(vec2 p){
 return .045*noise(p*4.)+.023*noise(p*10.)+.011*noise(p*27.)+.006*noise(p*71.)+.003*noise(p*140.)+.002*noise(p*320.);
}
void main(){
 vec3 d=normalize(path),sun=normalize(vec3(-1,0,.17));
 float mu=max(0.,dot(sun,d));
 vec3 haze=vec3(.87,.635,.445)+vec3(.18,.17,.16)*pow(mu,8.);
 float grain=(hash(gl_FragCoord.xy)-.5)*.012;
 if(sky){
  vec3 col=mix(haze,vec3(.445,.35,.305),1.-exp(-max(d.z,0.)*4.));
  col+=vec3(.12,.17,.23)*pow(mu,46.)+vec3(.32,.36,.39)*pow(mu,1800.);
  col=mix(col,vec3(1.,.985,.93),1.-smoothstep(.003,.0048,length(d-sun)));
  // Layers of distant, dust-obscured crater rim.
  for(int i=0;i<3;i++){
   float s=float(i);
   float line=rim(normalize(d.xy)*(.94+s*.31)+s*13.)*(1.85-.45*s)-.009*s;
   float mask=1.-smoothstep(line-pixel,line+pixel,d.z);
   col=mix(col,haze*(.89-.102*s)+vec3(.025,-.003,-.008)*noise(114.*d.xy),mask);
  }
  color=vec4(col+grain,1);return;
 }
 vec2 p=ground;
 float r=length(path),foot=max(.0001,r*pixel*2.);
 vec2 slope=vec2(height(p+vec2(.25,0))-height(p-vec2(.25,0)),height(p+vec2(0,.25))-height(p-vec2(0,.25)))*2.;
 vec2 bed=textureLod(field,p/768.,0.).ba;
 float sand=noise(p*.49)*.65+noise(p*1.83)*.35;
 vec2 wind=p+vec2(1.45*noise(p*.13)+.19*noise(p*.64),.82*noise(p*.3));
 float phase=wind.x*21.+wind.y*4.+1.9*noise(p*1.1)+.58*noise(p*3.2);
 float broken=sin(phase)+.75*sin(1.13*phase+p.y*1.96+3.*noise(p*.82));
 float strength=(1.-smoothstep(.38,2.6,fwidth(phase)))*(.54+.55*sand);
 float ridge=cos(phase+.28*broken)+.40*cos(1.13*phase+p.y*1.96+3.*noise(p*.82));
 slope+=strength*vec2(.09,.016)*ridge;
 float grit=(noise(p*73.)-.5)*(1.-smoothstep(.002,.019,foot));
 slope+=vec2(grit,noise(p*29.)-.5)*.19*(1.-smoothstep(.006,.045,foot));
 vec3 n=normalize(vec3(-slope,1));
 float lit=max(0.,dot(n,sun))*bed.x;
 float fill=.63+.54*bed.y;
 vec3 shadow=vec3(.075,.035,.026)*fill;
 vec3 direct=vec3(1.6,.635,.285)*lit;
 float variation=.938+.092*sand+.045*noise(p*.075)+.09*grit;
 vec3 col=sqrt((shadow+direct)*variation);
 col+=.018*strength*ridge*vec3(1.,.68,.4)+.035*grit;
 col=mix(col,haze*.83,1.-exp(-.00365*r));
 color=vec4(col+grain,1);
}
