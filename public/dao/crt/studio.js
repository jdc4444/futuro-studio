// Procedural studio in world space. All direct light, enamel and sheet-metal
// highlights are evaluated in linear RGB before the display transform.
const T = window.THREE;
export const illumination = { value: 1 };
export const linear = (hex) => new T.Color(hex).convertSRGBToLinear();
const finishes = {
  steel: [0.83, 0.34],
  tin: [0.88, 0.235],
  iron: [0.62, 0.45],
  copper: [0.8, 0.25],
  varnish: [0.55, 0.215],
  phenolic: [0.08, 0.55],
  rubber: [0, 0.69],
  ceramic: [0.015, 0.29],
  jacket: [0.025, 0.365],
  glass: [0.03, 0.18],
  ferrite: [0.17, 0.64],
  ink: [0.09, 0.51],
};
const byColor = new Map([
  [0x727b7c, 'steel'],
  [0x76807d, 'steel'],
  [0xc0bdb1, 'tin'],
  [0x343b40, 'iron'],
  [0x171c1f, 'rubber'],
  [0xe0d8b6, 'ceramic'],
  [0xb75d28, 'copper'],
  [0xb89752, 'copper'],
  [0x244e40, 'phenolic'],
  [0x242a2b, 'glass'],
  [0x414848, 'ferrite'],
  [0x4d5553, 'iron'],
  [0x879b99, 'glass'],
  [0x515757, 'iron'],
  [0x9a8460, 'phenolic'],
  [0x8c8475, 'tin'],
  [0xd0ad70, 'ceramic'],
  [0x243a44, 'jacket'],
  [0xb26b39, 'jacket'],
  [0x191816, 'rubber'],
]);
export const finishOf = (color) => byColor.get(color) || 'ink';
export const cards = `
 float stripSource(vec3 d, vec3 n, vec2 size, float blur){
    n=normalize(n);
    vec3 ax=normalize(cross(vec3(0.,1.,0.),n));
    vec3 ay=cross(n,ax);
    float s=dot(n,d);
    vec2 delta=abs(vec2(dot(d,ax),dot(d,ay)))-size*s;
    float edge=max(delta.x,delta.y);
    return smoothstep(.0,.3,s)*(1.-smoothstep(-blur,blur,edge));
 }
 vec3 studioReflection(vec3 dir,float rough){
   float r=.013+rough*rough*1.12;
   vec3 key=vec3(1.,.87,.69)*stripSource(dir,vec3(-.78,.94,.48),vec2(.69,.23),r);
   vec3 side=vec3(.55,.76,1.)*stripSource(dir,vec3(.84,.38,-.3),vec2(.185,.81),r);
   vec3 edge=vec3(1.,.71,.43)*stripSource(dir,vec3(-.5,.28,-1.),vec2(.062,.92),r);
   vec3 high=vec3(.79,.9,1.)*stripSource(dir,vec3(.14,1.,-.45),vec2(.85,.11),r);
   vec3 veil=vec3(.82,.92,1.)*stripSource(dir,vec3(-.64,.43,1.),vec2(.078,.385),r+.015);
   return (veil*.115+key*1.48+side*.93+edge*1.47+high)*pow(1.-.86*rough,1.65)+
     vec3(.105,.118,.14)*(.3+.7*smoothstep(-.28,.45,dir.y));
 }`;
function finishShader(sh) {
  sh.uniforms.roomLux = illumination;
  sh.fragmentShader =
    'uniform float roomLux;\n' +
    cards +
    '\n' +
    sh.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `
 #include <lights_fragment_end>
 vec3 eye=normalize(vViewPosition);
 vec3 reflected=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
 float rough=material.specularRoughness;
 vec3 F0=material.specularColor;
 vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-clamp(dot(normal,eye),0.,1.),5.);
 reflectedLight.indirectSpecular+=roomLux*F*studioReflection(reflected,rough);
 `,
    );
}
export function surfaceMaterial(
  color,
  finish = finishOf(color),
  opacity = 1,
  map = null,
) {
  const [metalness, roughness] = finishes[finish];
  const m = new T.MeshStandardMaterial({
    color: linear(color),
    metalness,
    roughness,
    side: T.DoubleSide,
    transparent: opacity < 1,
    depthWrite: opacity === 1,
    opacity,
    map,
  });
  m.onBeforeCompile = finishShader;
  return m;
}
export function lightRoom(scene, renderer) {
  renderer.outputEncoding = T.sRGBEncoding;
  const hemi = new T.HemisphereLight(0xfff4e5, 0x8296ad, 0.335);
  scene.add(hemi);
  const lamps = [[hemi, 0.335]];
  for (const [x, y, z, color, p] of [
    [-420, 660, 410, 0xffecd5, 1.27],
    [530, 294, -440, 0xadceff, 1.21],
    [-350, 158, -435, 0xffc08a, 0.56],
    [108, -428, 348, 0xbbd7fc, 0.21],
  ]) {
    const lamp = new T.DirectionalLight(color, p);
    lamp.position.set(x, y, z);
    lamp.target.position.set(0, -25, -182);
    scene.add(lamp, lamp.target);
    lamps.push([lamp, p]);
    if (x !== -420) continue;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(2048, 2048);
    Object.assign(lamp.shadow.camera, {
      left: -410,
      right: 410,
      top: 406,
      bottom: -406,
      near: 265,
      far: 1700,
    });
    lamp.shadow.camera.updateProjectionMatrix();
    lamp.shadow.bias = -0.000125;
    lamp.shadow.normalBias = 0.21;
    lamp.shadow.radius = 2;
  }
  // An analytic contact shadow keeps the open frame grounded, even in a transparent export.
  const ground = new T.Mesh(
    new T.PlaneGeometry(890, 800),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 uv0;void main(){
     vec2 p=(uv0-.5)*vec2(890.,800.);
     vec2 q=max(vec2(0.),abs(p-vec2(12.,22.))-vec2(166.,94.));
     float soft=exp(-dot(q,q)/10000.);
     float feet=exp(-pow(abs(abs(p.x)-210.)/15.,2.))*(1.-smoothstep(132.,180.,abs(p.y)));
     gl_FragColor=vec4(.002,.002,.003,.48*soft+.42*feet);
   }`,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -182, -186);
  ground.renderOrder = -10;
  scene.add(ground);
  const bounce = new T.PointLight(0xffa862, 0, 515, 2);
  bounce.position.set(0, -8, 64);
  scene.add(bounce);
  return {
    set(value) {
      illumination.value = value;
      for (const [l, energy] of lamps) l.intensity = energy * value;
      renderer.shadowMap.needsUpdate = true;
    },
    update(a, view, split, material, build) {
      ground.visible =
        [0, 1, 2].includes(view) && !split && material > 0.7 && build > 0.58;
      bounce.intensity =
        build < 1 ? 0 : Math.min(0.49, a.load * a.energy * 0.67);
      bounce.color.setRGB(...(a.chromaticity || [1, 0.43, 0.16]));
    },
  };
}
