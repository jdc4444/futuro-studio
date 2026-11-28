import * as THREE from 'three';

// Soft studio illumination with a long satin highlight, evaluated on the moving surface.
export function createSilkMaterial() {
  return new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    toneMapped:false,
    vertexShader:`
      attribute vec3 aPigment;
      varying vec3 vPigment;
      varying vec3 vNormal;
      varying vec3 vTangent;
      varying vec2 vField;
      void main() {
        vec4 viewPosition=modelViewMatrix*vec4(position,1.0);
        vNormal=normalize(normalMatrix*normal);
        vTangent=normalize(mat3(modelViewMatrix)*vec3(1.0,0.0,0.0));
        vPigment=aPigment;
        vField=position.xz;
        gl_Position=projectionMatrix*viewPosition;
      }
    `,
    fragmentShader:`
      varying vec3 vPigment;
      varying vec3 vNormal;
      varying vec3 vTangent;
      varying vec2 vField;
      float satin(vec3 N,vec3 T,vec3 B,vec3 V,vec3 L,float along,float across) {
        vec3 H=normalize(V+L);
        float nh=max(0.001,dot(N,H));
        float ht=dot(H,T)/along;
        float hb=dot(H,B)/across;
        return exp(-(ht*ht+hb*hb)/max(0.08,nh*nh))*max(0.0,dot(N,L));
      }
      void main() {
        vec3 N=normalize(vNormal)*(gl_FrontFacing?1.0:-1.0);
        // The review camera is orthographic.
        vec3 V=vec3(0.0,0.0,1.0);
        vec3 T=normalize(vTangent-N*dot(vTangent,N));
        vec3 B=normalize(cross(N,T));
        vec3 key=normalize(mat3(viewMatrix)*vec3(-0.5,1.6,1.0));
        vec3 fill=normalize(mat3(viewMatrix)*vec3(1.2,0.55,-0.8));
        float diffuse=0.72+0.21*max(0.0,dot(N,key))+0.07*max(0.0,dot(N,fill));
        float ribbon=satin(N,T,B,V,key,0.28,0.60);
        float broad=satin(N,T,B,V,fill,0.70,0.45);
        vec3 edgeLight=normalize(mat3(viewMatrix)*vec3(-1.4,0.55,-1.2));
        float edge=satin(N,T,B,V,edgeLight,0.55,0.24);
        float grazing=pow(1.0-max(0.0,dot(N,V)),3.0);
        vec3 cool=vec3(0.70,0.79,1.0);
        vec3 warm=vec3(1.0,0.72,0.79);
        vec3 reflected=mix(vPigment,cool,0.38)*ribbon*0.38;
        reflected+=mix(vPigment,warm,0.38)*broad*0.09;
        reflected+=mix(vPigment,cool,0.48)*grazing*0.12;
        reflected+=mix(vPigment,cool,0.50)*edge*0.12;
        // A whisper of aligned filaments at close range, faded before they alias.
        float field=vField.y*24.0;
        float footprint=fwidth(field);
        float filament=1.0-smoothstep(0.0,max(0.001,footprint*0.60),abs(fract(field+0.5)-0.5));
        float detail=(1.0-smoothstep(0.35,0.70,footprint))*filament*0.018;
        reflected+=mix(vPigment,cool,0.30)*detail;
        gl_FragColor=vec4(vPigment*diffuse+reflected,1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}
