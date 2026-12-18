const canvas=document.querySelector('#canvas');
const status=document.querySelector('#status');
const splitButton=document.querySelector('#split'), wireButton=document.querySelector('#wire');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0x000000,1);
const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,50);camera.position.set(0,0,6);
const root=new THREE.Group();scene.add(root);
const radii=[0,.235,.435,.625,.81,1], pieces=[], divisions=256;
let separated=false, wire=false, targetZoom=1, azimuth=0, altitude=0;
function radialGeometry(inner,outer,z){
  const positions=[],uvs=[],indices=[];
  for(let i=0;i<=divisions;i++){
    const a=i/divisions*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    for(const r of [inner,outer]){const x=r*c,y=r*s;positions.push(x,y,z);uvs.push((x+1)/2,(y+1)/2);}
  }
  for(let i=0;i<divisions;i++){let n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
function wallGeometry(radius){
  const p=[],idx=[];for(let i=0;i<=divisions;i++){let a=i/divisions*Math.PI*2,x=radius*Math.cos(a),y=radius*Math.sin(a);p.push(x,y,-.025,x,y,.025);if(i<divisions){let j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);return g;
}
const faceBlack=new THREE.MeshBasicMaterial({color:0x060606,side:THREE.DoubleSide}), wall=new THREE.MeshBasicMaterial({color:0x292929,side:THREE.DoubleSide});
const edgeMaterial=new THREE.LineBasicMaterial({color:0x777777,transparent:true,opacity:.6});
function ringEdge(r,z){let pts=[];for(let i=0;i<divisions;i++){let a=i/divisions*Math.PI*2;pts.push(new THREE.Vector3(r*Math.cos(a),r*Math.sin(a),z));}return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),edgeMaterial);}
for(let i=0;i<radii.length-1;i++){
  let inner=radii[i],outer=radii[i+1], group=new THREE.Group();
  group.add(new THREE.Mesh(radialGeometry(inner,outer,.025),faceBlack));
  group.add(new THREE.Mesh(radialGeometry(inner,outer,-.025),faceBlack));
  group.add(new THREE.Mesh(wallGeometry(outer),wall));if(inner>0)group.add(new THREE.Mesh(wallGeometry(inner),wall));
  let edge=ringEdge(outer,.0254);edge.visible=false;group.add(edge);
  const mesh=new THREE.Mesh(radialGeometry(inner,outer,.0258),new THREE.MeshBasicMaterial({color:0x777777,wireframe:true,transparent:true,opacity:.18,depthWrite:false}));mesh.visible=false;group.add(mesh);
  group.userData={index:i,edge,mesh,front:null};root.add(group);pieces.push(group);
}
fetch('./sun-contours.bin').then(r=>{if(!r.ok)throw Error('contour request');return r.arrayBuffer()}).then(buffer=>{
 const data=new Float32Array(buffer);if(data.length%5)throw Error('Invalid contour data');
 const counts=[0,0,0,0,0];for(let i=4;i<data.length;i+=5)counts[data[i]]++;
 const box=new THREE.BoxGeometry(1,1,1), material=new THREE.MeshBasicMaterial({color:0xf3f4f0});
 const batches=counts.map((count,i)=>{const m=new THREE.InstancedMesh(box,material,count);m.frustumCulled=false;pieces[i].add(m);return m;});
 const pos=new THREE.Vector3(),scale=new THREE.Vector3(),q=new THREE.Quaternion(),axis=new THREE.Vector3(0,0,1),matrix=new THREE.Matrix4(),next=[0,0,0,0,0];
 for(let i=0;i<data.length;i+=5){const [x,y,u,v,band]=data.subarray(i,i+5),dx=u-x,dy=v-y,length=Math.hypot(dx,dy);pos.set((x+u)/2,(y+v)/2,.03);scale.set(length,.0021,.008);q.setFromAxisAngle(axis,Math.atan2(dy,dx));matrix.compose(pos,q,scale);batches[band].setMatrixAt(next[band]++,matrix);}
 for(const batch of batches)batch.instanceMatrix.needsUpdate=true;
 status.textContent='';render();
}).catch(()=>{status.textContent='The calendar geometry could not be loaded.';});

function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const aspect=w/h, half=1.20/targetZoom;const x=half*Math.max(1,aspect),y=half*Math.max(1,1/aspect);camera.left=-x;camera.right=x;camera.top=y;camera.bottom=-y;camera.updateProjectionMatrix();render();}
window.daoFrames=()=>({
 count:24,index:((Math.round(azimuth*12/Math.PI)%24)+24)%24,label:i=>i*15+'°',
 seek(i){azimuth=i*Math.PI/12;render()}
});
function render(){root.rotation.set(altitude,azimuth,0);renderer.render(scene,camera);}
function updateSplit(){for(const g of pieces){let i=g.userData.index;g.position.z=separated?(2-i)*.19:0;g.userData.edge.visible=separated||wire;g.userData.mesh.visible=wire;}render();}
splitButton.addEventListener('click',()=>{separated=!separated;if(separated&&Math.abs(azimuth)<.08&&Math.abs(altitude)<.08){azimuth=.65;altitude=-.12;}splitButton.setAttribute('aria-pressed',String(separated));updateSplit();});
wireButton.addEventListener('click',()=>{wire=!wire;wireButton.setAttribute('aria-pressed',String(wire));updateSplit();});
document.querySelector('#reset').addEventListener('click',()=>{azimuth=0;altitude=0;targetZoom=1;separated=false;splitButton.setAttribute('aria-pressed','false');updateSplit();resize();});
let pointers=new Map(),lastDistance=null;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;let before=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===1){azimuth+=(e.clientX-before[0])*.008;altitude+=(e.clientY-before[1])*.008;render();}else if(pointers.size===2){let p=[...pointers.values()],d=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(lastDistance)targetZoom=Math.max(.55,Math.min(3.5,targetZoom*d/lastDistance));lastDistance=d;resize();}});
function end(e){pointers.delete(e.pointerId);lastDistance=null;}canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
canvas.addEventListener('wheel',e=>{e.preventDefault();targetZoom=Math.max(.55,Math.min(3.5,targetZoom*Math.exp(-e.deltaY*.001)));resize();},{passive:false});
canvas.tabIndex=0;canvas.addEventListener('keydown',e=>{const k={ArrowLeft:[0,-.13],ArrowRight:[0,.13],ArrowUp:[-.13,0],ArrowDown:[.13,0]}[e.key];if(k){e.preventDefault();altitude+=k[0];azimuth+=k[1];render();}});
new ResizeObserver(resize).observe(canvas.parentElement);resize();
