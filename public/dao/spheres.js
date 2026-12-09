import {voiced, readingCaption} from './voiced.js';
// Procedures adapted from archive/three-axes-and-spheres. All clocks are views of api.turn.
const tau = 2 * Math.PI, origin = [0,0,0];
const blue = '#518bdc', gold = '#d89a43', gray = '#82919d';
const seq = n => Array.from({length:n}, (_,i) => i);
const add=(a,b)=>a.map((x,i)=>x+b[i]), mul=(p,s)=>p.map(x=>x*s);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const unit=p=>mul(p,1/(Math.hypot(...p)||1));
const axes=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const cube=seq(8).map(i=>[1,2,4].map(mask=>i&mask?1:-1));
const even=[0,3,5,6], odd=[1,2,4,7];
const parity=i=>even.includes(i);
const study=(file,title,period,details,draw)=>({id:file.replaceAll('_','-'),title,group:'Three axes and spheres',period,source:'archive/three-axes-and-spheres/'+file+'.html',details,draw});
function frame(a,period){return ((a.turn%period)+period)%period}
function rgb(a,c){return a.flag('color')?c:null}
function caption(a,text){if(a.flag('labels'))a.caption(text)}
function lines(a,p,loop=false,color=null,width=1){
  if(!a.flag('edges'))return;
  for(let i=1;i<p.length;i++)a.line(p[i-1],p[i],rgb(a,color),width);
  if(loop&&p.length>2)a.line(p.at(-1),p[0],rgb(a,color),width);
}
function polygon(a,center,r,n,ang=0,color=null,plane=0){
  const p=seq(n).map(i=>{
    const u=r*Math.cos(ang+tau*i/n),v=r*Math.sin(ang+tau*i/n);
    return add(center,plane===0?[u,v,0]:plane===1?[u,0,v]:[0,u,v]);
  });
  lines(a,p,true,color);return p;
}
function sphere(a,ctr,r,color=gray){
  if(!a.flag('edges'))return;
  a.ring(ctr,r,rgb(a,color),.8);
  polygon(a,ctr,r,40,0,color,1);
}
function cross(a,ctr,r,count=3,tips=true){
  for(let i=0;i<count*2;i+=2){
    const p=add(ctr,mul(axes[i],r)),q=add(ctr,mul(axes[i+1],r));
    lines(a,[p,q],false,gold);
    if(tips){a.dot(p,2.6,rgb(a,gold));a.dot(q,2.6,rgb(a,gold))}
  }
}
function body(a,indices,scale=1,ctr=origin,distances=[2],opts={}){
  const pts=indices.map(i=>add(ctr,mul(opts.basis?opts.basis(cube[i]):cube[i],scale)));
  for(let i=0;i<pts.length;i++){
    const color=opts.color??(parity(indices[i])?blue:gray);
    for(let j=0;j<i;j++){
      const d=a.hamming(indices[i],indices[j]);
      if(distances.includes(d))lines(a,[pts[j],pts[i]],false,d===1?gray:color,d===1?.7:1.15);
    }
    if(opts.dots!==false)a.dot(pts[i],indices[i]===opts.active?5:2.8,rgb(a,color),opts.lit?opts.lit(indices[i]):true);
  }
  if(opts.fill && a.flag('faces')){
    for(const group of [even,odd]){
      if(group.every(i=>indices.includes(i))){
        const v=group.map(i=>pts[indices.indexOf(i)]);
        for(let j=0;j<4;j++)a.face(v.filter((_,k)=>k!==j),rgb(a,group===even?blue:gray));
      }
    }
  }
}
function scaleCounts(n){
  return [1,8,64].map(step=>{const u=Math.floor(n/step);return u?1+(u-1)%8:0});
}
function nested(a,reading=false,harmony=false){
  const n=reading?a.turn:frame(a,65),counts=scaleCounts(n);
  const target=n>=64?4:n>=8?2:1;
  const factor=.96/(a.flag('camera')?target:4);
  cross(a,origin,factor/Math.sqrt(3),3,false);
  counts.forEach((count,i)=>{
    if(!count && !(reading && i===0))return;
    const r=factor*2**i,color=[gray,blue,gold][i];
    sphere(a,origin,r,color);
    body(a,seq(count),r/Math.sqrt(3),origin,[2],{color,active:count-1});
    if(reading){
      for(let axis=0;axis<3;axis++){
        const place=3*i+axis, tip=mul(axes[2*axis],r);
        a.dot(tip,Math.max(3.8,Math.min(8,a.scale*.027)),rgb(a,color),Boolean(a.bit(n,place)));
        const tagged=harmony ? n>=252 && Boolean(a.bit(n^(n-1),place)) :
          (n===35&&place===4)||(n===49&&place===1)||(n===256&&place===8);
        if(tagged&&a.flag('trails'))a.ring(tip,Math.max(8/a.scale,.055),rgb(a,gold));
      }
    }
  });
  if(n===0)a.dot(origin,4,null,false);
  if(harmony)return;
  if(reading)readingCaption(a,false);
  else caption(a,'Turn '+n+' · '+counts.join(' / ')+' corners · radii 1, 2, 4');
}
export const voicedSpheres={
  ...voiced, id:'nested-spheres-carry', title:'Àṣẹ / Qì · Nested spheres',
  planar:false, style:undefined, draw:a=>nested(a,true),
  details:'The corners accumulate on the original shells. The three axis dots on each shell show its three binary places, from low to high on x, y, and z. At 255 the eight low places hold through the prayer and response. At 256 they clear as the ninth place lights on the outer shell. The gold ring marks that carry. The English voices and the chapter 42 coda follow the flat study.'
};
// The score reads successive ordinary counter states. Rings mark precisely the
// places that changed on entry to the current turn.
export const harmonySpheres={
  id:'nested-spheres-carry', title:'沖氣以為和 · Nested spheres', group:'Three axes and spheres',
  period:257, firstTurn:251, previewTurn:251, startPaused:true, turnMs:1150,
  wordAt:n=>n.toString(2).padStart(9,'0'), draw:a=>nested(a,true,true),
  source:'Dao De Jing · Chapter 42',sourceUrl:'https://ctext.org/dao-de-jing',
  details:'Our reading of 沖氣以為和 over five successive turns. Each ring identifies a binary place that just changed. The lower eight places clear as the ninth lights at 和.'
};
// The lower and upper three bits each address one corner of the original shells.
export function hexagramShells(a, word, mask, focus=null) {
  const seam = focus===null && a.turn === 0 && !a.firstTurn;
  let pullback = 0;
  if (focus===null && a.turn === 63) pullback = Math.max(0, (a.phase-.6)/.4);
  if (seam) pullback = 1-Math.max(0,(a.phase-.4)/.6);
  pullback = pullback*pullback*(3-2*pullback);
  const frameScale = .96/(a.flag('camera') ? 2+2*pullback : 4);
  const quiet = 'rgba(127,127,127,.24)';
  cross(a,origin,frameScale/Math.sqrt(3),3,false);
  for (let shell=0; shell<2; shell++) {
    const shift=3*shell, r=frameScale*2**shell, color=shell ? blue : gray;
    const address=(word >> shift)&7, changes=(mask >> shift)&7;
    sphere(a,origin,r,quiet);
    body(a,seq(8),r/Math.sqrt(3),origin,[2],{color:quiet,dots:false});
    const corner=mul(cube[address],r/Math.sqrt(3));
    if (changes && a.flag('trails')) {
      const other=mul(cube[address^changes],r/Math.sqrt(3));
      lines(a,[corner,other],false,color,1.5);
    }
    a.dot(corner,Math.max(3,a.scale*.022),rgb(a,color),true);
    for (let axis=0; axis<3; axis++) {
      const tip=mul(axes[2*axis],r), on=Boolean(address & (1<<axis));
      const radius=Math.max(3,Math.min(8,a.scale*.027));
      a.dot(tip,radius,rgb(a,color),on);
      if (((changes & (1<<axis)) || (focus & (1<<(shift+axis)))) && a.flag('trails')) a.ring(tip,(radius+3)/a.scale,rgb(a,gold));
      a.label(add(tip,[0,.065,0]),String(shift+axis+1));
    }
  }
  if (seam && a.phase < .4) {
    const r=4*frameScale;
    sphere(a,origin,r,quiet);
    const carryCorner=Number((a.clockValue/64n-1n)%8n);
    a.dot(mul(cube[carryCorner],r/Math.sqrt(3)),Math.max(4,a.scale*.027),rgb(a,gold),true);
  }
}

const scaleRead='The low three bits count eight corners; each group of eight fills one corner on the next shell. The shell radii double; their volumes grow eightfold. Fixed and pullback views use the same coordinates.';
function cellRow(a){
  const n=frame(a,65),counts=scaleCounts(n);
  counts.forEach((k,i)=>{const c=[(i-1)*.70,0,0];if(k)body(a,seq(k),.20,c,[1,2],{active:k-1});else a.dot(c,4,null,false)});
  caption(a,'Turn '+n+' · ×1, ×8, ×64 · '+counts.join(' / '));
}
function stellate(a){
  const s=(1-Math.cos(frame(a,32)*tau/32))/2,r=.63;
  for(const dir of cube){
    const base=dir.map((sign,i)=>axes[2*i+(sign<0?1:0)]).map(p=>mul(p,r));
    const tip=mul(dir,r*(1+2*s)/3),color=parity(cube.indexOf(dir))?blue:gray;
    lines(a,base,true,gold);
    if(s>1e-8){
      for(let i=0;i<3;i++){lines(a,[base[i],tip],false,color);if(a.flag('faces'))a.face([base[i],base[(i+1)%3],tip],rgb(a,color))}
      a.dot(tip,2.5,rgb(a,color));
    }
  }
  axes.forEach(p=>a.dot(mul(p,r),3,rgb(a,gold)));
  caption(a,'Apex height / inradius = '+(2*s).toFixed(2));
}
function axesInside(a){
  const n=frame(a,9),k=n+1;
  if(k>8){a.dot(origin,6,rgb(a,gold));caption(a,'All eight addresses carry to one');return}
  cross(a,origin,.72,Math.ceil(Math.log2(k)),false);
  body(a,seq(k),.57,origin,[1,2],{active:k-1});
  caption(a,k+' of 8 corners · '+Math.ceil(Math.log2(k))+' open axes');
}
function crossShells(a){
  const n=frame(a,3),r=.51;
  cross(a,origin,r);a.dot(origin,3);sphere(a,origin,r,gold);
  if(n){sphere(a,origin,r*Math.sqrt(3),blue);body(a,n===1?even:seq(8),r,origin,n===1?[2]:[1,2]);lines(a,[origin,mul(cube[0],r)],false,blue)}
  caption(a,['Six axis tips on the inner sphere','Four tetrahedral corners on the outer sphere','Eight corners on the same outer sphere'][n]);
}
function sixEight(a){
  const n=frame(a,3),r=.54;
  if(n!==0)body(a,seq(8),r,origin,[1,2]);
  if(n!==1){cross(a,origin,r);a.dot(origin,4);for(let i=0;i<6;i++)for(let j=0;j<i;j++)if((i>>1)!==(j>>1))lines(a,[mul(axes[i],r),mul(axes[j],r)],false,gold)}
  caption(a,['Six directions and their center','Eight corners and the two parity tetrahedra','Six cube-face centers inside eight corners'][n]);
}
const iso=v=>[(v[1]-v[2])/Math.sqrt(2),-(v[0]+v[1]+v[2])/Math.sqrt(3),(2*v[0]-v[1]-v[2])/Math.sqrt(6)];
const pillarViews=[
  {id:'honest_cube_pillars',title:'Three pillars of the cube',yaw:0,pitch:0,previewTurn:7,details:'Front elevation of the orthonormal basis that turns the 000–111 body diagonal upright: the eight cube corners align strictly into three vertical pillars (−1/√2, 0, +1/√2).'},
  {id:'honest_cube_star',title:'Six-rayed dual star of the cube',yaw:0,pitch:Math.PI/2,previewTurn:7,details:'Overhead orthographic view straight down the upright 000–111 diagonal: black (000) and white (111) meet at the center while the six remaining corners form two interlocked equilateral parity triangles.'},
  {id:'honest_cube_3d',title:'Tilted cube · Three-quarter view',yaw:.52,pitch:.30,previewTurn:7,details:'Three-quarter 3D view of the upright body-diagonal cube showing how the even and odd parity tetrahedra span the three vertical pillars.'},
];
function pillars(a,label='black–white diagonal vertical'){
  const n=frame(a,9),r=.54;
  body(a,seq(8),r,origin,[1,2],{basis:iso,lit:i=>i===n,active:n});
  if(a.flag('trails'))lines(a,seq(Math.min(n+1,8)).map(i=>mul(iso(cube[i]),r)),false,gold,2);
  if(n===8)a.dot(origin,5,rgb(a,gold));
  caption(a,n===8?'Carry at the center':'Address '+n.toString(2).padStart(3,'0')+' · '+label);
}
function simplex(a){
  const n=frame(a,8)+1;
  for(const [panel,subset] of [even,odd,seq(8)].entries()){
    const ids=subset.filter(i=>i<n);
    body(a,ids,.20,[(panel-1)*.68,0,0],panel===2?[1,2]:[2],{fill:true,active:n-1});
  }
  caption(a,'Even, odd, together · '+n+' corners visited');
}
function registers(a,split){
  const n=frame(a,18),stage=n%9;
  const left=split?[-.62,0,0]:origin;
  if(split||n<9){
    body(a,seq(8),split?.26:.5,left,[1,2],{lit:i=>i===stage,active:stage,fill:split});
    if(stage===8)a.dot(left,5,rgb(a,gold));
  }
  if(split||n>=9){
    const value=split?Math.abs((a.turn+3)%8-4):Math.abs(stage-4);
    for(let k=0;k<2;k++){
      const ids=k?odd:even,c=[split?.22+k*.53:(k-.5)*.95,0,0],cnt=k?4-value:value;
      body(a,ids,split?.17:.31,c,[2],{lit:i=>ids.indexOf(i)<cnt,color:k?gold:blue});
    }
  }
  caption(a,split?'One parity clock beside a four-dot register transfer':n<9?'One counter · even and odd parity':'Two registers · one drains as the other fills');
}
function single(a){
  const n=frame(a,65);
  const lo=n%8,hi=(n>>3)%8;
  body(a,seq(8),.57,origin,[2],{lit:i=>i===lo&&n<64,active:lo,color:blue});
  if(n>=8){body(a,seq(8),.26,origin,[2],{lit:i=>i===hi&&n<64,active:hi,color:gold});if(n%8===0)lines(a,[origin,mul(cube[hi],.26)],false,gold,2);}
  a.dot(origin,n%8===0?6:2,null,n>0&&n%8===0);
  caption(a,'Low register '+lo+' · high register '+hi+(n===64?' · carry to scale three':''));
}
function octa(level,spherical){
  const v=axes.slice();let f=[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]];
  for(let d=0;d<level;d++){
    const cache=new Map();
    function midpoint(i,j){
      const key=Math.min(i,j)*4096+Math.max(i,j);
      if(cache.has(key))return cache.get(key);
      const m=mix(v[i],v[j],.5),k=v.length;v.push(spherical?unit(m):m);cache.set(key,k);return k;
    }
    f=f.flatMap(([i,j,k])=>{const x=midpoint(i,j),y=midpoint(j,k),z=midpoint(k,i);return [[i,x,z],[j,y,x],[k,z,y],[x,y,z]]});
  }
  const pairs=new Map();for(const tri of f)for(let i=0;i<3;i++){const x=tri[i],y=tri[(i+1)%3];pairs.set(Math.min(x,y)*4096+Math.max(x,y),[x,y])}
  return {v,f,edges:[...pairs.values()]};
}
const geodesics=[0,1,2,3].map(n=>octa(n,true)),flat=octa(2,false);
function mesh(a,data,r,inflate=0){
  const v=data.v.map(p=>mul(inflate?mix(p,unit(p),inflate):p,r));
  if(a.flag('faces'))data.f.forEach(t=>a.face(t.map(i=>v[i]),rgb(a,blue)));
  if(a.flag('edges'))for(const [i,j] of data.edges)a.line(v[i],v[j],rgb(a,gray),.65);
  v.forEach((p,i)=>a.dot(p,i<6?2.8:1.15,rgb(a,i<6?gold:gray)));
}
function formation(a,clean){
  const n=frame(a,11),r=.80;
  if(n===0)a.dot(origin,5);
  if(n===1)cross(a,origin,r,1);
  if(n===2||n===3){
    const y=clean?[0,r,0]:[0,0,r];
    const face=n===2?[[r,0,0],[-r,0,0],y]:[[r,0,0],y,[-r,0,0],mul(y,-1)];
    lines(a,face,true,blue);
    polygon(a,origin,r,48,0,gray,clean?0:1);
    face.forEach(p=>a.dot(p,3.4));if(n===3){lines(a,[face[0],face[2]],false,gold);lines(a,[face[1],face[3]],false,gold)}
  }
  if(n===4||n===5){cross(a,origin,r);sphere(a,origin,r);body(a,n===4?even:seq(8),r/Math.sqrt(3),origin,[2],{fill:true})}
  if(n>=6&&n<=8)mesh(a,geodesics[n-5],r);
  if(n>=9){
    const last=2**(n-8),scale=r/last;
    if(a.flag('camera'))a.dot(origin,4);
    else {mesh(a,geodesics[n===9?3:2],scale);if(n===10)mesh(a,geodesics[2],2*scale)}
    mesh(a,geodesics[n===9?2:3],last*scale);
  }
  caption(a,['Point','Line','Three points on a circle','Equatorial cross and square','Four noncoplanar points','Two tetrahedra','32 spherical triangles','128 spherical triangles','512 spherical triangles','Radius doubles','Radius doubles again'][n]);
}
function decision(a){
  const u=(1-Math.cos(frame(a,32)*tau/32))/2;
  mesh(a,flat,.84,u);
  if(a.flag('edges'))a.ring(origin,.84,rgb(a,gray),.7);
  caption(a,'128 triangles · radial projection '+Math.round(100*u)+'%');
}
function radicalInverse(n){
  let x=0,f=.5;while(n){x+=(n%2)*f;n=Math.floor(n/2);f/=2}return x;
}
function fastest(a){
  const n=frame(a,32)+1,level=2**Math.ceil(Math.log2(n));
  for(const [k,count] of [n,level].entries()){
    const ctr=[(k-.5)*1.04,0,0],r=.42;
    const dots=seq(count).map(i=>{
      const x=k?i/count:radicalInverse(i);
      return add(ctr,[r*Math.cos(tau*x),r*Math.sin(tau*x),0]);
    });
    const ordered=dots.slice().sort((p,q)=>Math.atan2(p[1],p[0]-ctr[0])-Math.atan2(q[1],q[0]-ctr[0]));
    lines(a,ordered,true,k?gold:blue);dots.forEach((p,i)=>a.dot(p,i===count-1?4:2.6,rgb(a,k?gold:blue)));
    if(count>=3&&a.flag('edges'))a.ring(ctr,r,rgb(a,gray),.65);
  }
  caption(a,n+' bit-reversed points · '+level+' points at the completed binary level');
}
function hoopBall(a){
  const p=frame(a,24)*tau/24,angle=(1-Math.cos(p))*Math.PI/4,r=.39;
  for(let k=0;k<2;k++){
    const ctr=[(k-.5)*1.04,0,0],pts=seq(48).map(i=>add(ctr,[r*Math.cos(tau*i/48),r*Math.sin(tau*i/48)*Math.sin(angle),r*Math.sin(tau*i/48)*Math.cos(angle)]));
    lines(a,pts,true,blue);lines(a,[pts[0],pts[24]],false,gold);lines(a,[pts[12],pts[36]],false,gold);
    if(k){if(a.flag('edges'))a.ring(ctr,r,rgb(a,gray));const v=[0,r*Math.cos(angle),-r*Math.sin(angle)];lines(a,[add(ctr,v),add(ctr,mul(v,-1))],false,gold)}
    a.dot(ctr,2.8);
  }
  caption(a,'A hoop has one circular plane · the sphere has a third perpendicular axis');
}
function hilbert(a){
  const stage=frame(a,60),t=(stage+a.phase)*.18;
  const psi=u=>unit([Math.cos(u*1.1)*Math.sin(u*.63+.8),Math.sin(u*.85+.4),Math.sin(u*1.1)*Math.cos(u*.52)]);
  for(let k=0;k<2;k++){
    const c=[(k-.5)*1.04,0,0],r=.39;
    cross(a,c,r);sphere(a,c,r);
    let v=k?psi(t):axes[2*(Math.floor(t*2)%3)];
    const measured=k&&stage%15>=12;
    if(measured){
      const event=stage-stage%15+12,prior=psi(event*.18),sample=radicalInverse(event+1);
      const axis=sample<prior[0]**2?0:sample<prior[0]**2+prior[1]**2?1:2;
      v=axes[2*axis+(prior[axis]<0?1:0)];
    }
    const tip=add(c,mul(v,r));lines(a,[c,tip],false,blue,2);a.dot(tip,4.6,rgb(a,blue));
    if(k&&!measured&&a.flag('trails'))lines(a,seq(20).map(i=>add(c,mul(psi(Math.max(0,t-.04*(19-i))),r))),false,blue);
  }
  caption(a,stage%15>=12?'Squared components select one signed axis tip':'Discrete basis hop · continuous real unit vector');
}
const shells=[0,1,3,9,41,81,225].map(m=>{
  const limit=Math.floor(Math.sqrt(m)),v=[];
  for(let x=-limit;x<=limit;x++)for(let y=-limit;y<=limit;y++)for(let z=-limit;z<=limit;z++)
    if(x*x+y*y+z*z===m)v.push([x,y,z]);
  let curr=v.reduce((best,p,i)=>p[0]>v[best][0]?i:best,0);
  const path=[];
  while(v.length){
    const p=v.splice(curr,1)[0];path.push(p);
    let best=Infinity;curr=0;
    v.forEach((q,i)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<best){best=d;curr=i}});
  }
  return {m,r:Math.sqrt(m),path};
});
function pathHome(a){
  const n=frame(a,64),k=Math.floor(n/8),phase=(n%8+a.phase)/8;
  const scale=.90/(a.flag('camera')?Math.max(1,shells[Math.min(k,6)].r):15);
  for(const [j,sh] of shells.entries()){
    if(j>k)break;
    const limit=k===j?Math.min(sh.path.length,1+Math.floor(phase*sh.path.length)):sh.path.length;
    function map(p){
      const v=mul(p,scale*(k===7?1-phase:1));
      const ang=k===7?phase*tau:0;
      return [v[0]*Math.cos(ang)+v[2]*Math.sin(ang),v[1],v[2]*Math.cos(ang)-v[0]*Math.sin(ang)];
    }
    const pts=sh.path.map(map);
    pts.forEach((p,i)=>a.dot(p,j===k&&i===limit-1?4:1.65,rgb(a,i<limit?blue:gray),i<limit));
    if(a.flag('trails')&&j===k)lines(a,pts.slice(0,limit),limit===pts.length,blue);
  }
  a.dot(origin,k===7?4+3*phase:2);
  caption(a,k===7?'All integer shells fold back to the origin':'x² + y² + z² = '+shells[k].m+' · '+shells[k].path.length+' integer points');
}
export const treePaths=[[1,2],[1,3],[1,6],[2,3],[2,4],[2,6],[3,5],[3,6],[4,5],[4,6],[4,7],[5,6],[5,8],[6,7],[6,8],[6,9],[7,8],[7,9],[7,10],[8,9],[8,10],[9,10]];
const u=Math.sqrt(3)/2;
export const helix=[[0,1.45,0],[u,1.02,.5],[-u,1.02,.5],[u,.34,-.5],[-u,.34,-.5],[0,-.02,0],[u,-.46,.5],[-u,-.46,.5],[0,-.92,-1],[0,-1.45,0]].map(p=>mul(p,.62));
export const hiddenTreePoint=[0,.67,.62];
// Raw centered 3D coordinates of two stacked unit cubes {0,1}×{0,1}×{0,1,2} in Stage (+Y up) space.
// Viewing along [yaw = π/4, pitch = atan(1/√2)] projects [X,Y,Z] onto three exact Tree-of-Life pillars!
const gridNode=([x,y,z])=>[(x-.5)*.48,(z-.62)*.48,(y-.5)*.48];
const gridTree=[[0,0,2],[1,0,2],[0,1,2],[1,0,1],[0,1,1],[.5,.5,.5],[1,0,0],[0,1,0],[1,1,0],[1,1,-.85]].map(gridNode);
function follow(a,points,p,color){
  const progress=Math.min(points.length-1,Math.max(p,0)),i=Math.floor(progress);
  const head=mix(points[i],points[Math.min(i+1,points.length-1)],progress-i);
  if(a.flag('trails'))lines(a,[...points.slice(0,i+1),head],false,color,2.5);
  a.dot(head,5,rgb(a,color));
}
function tree(a,double){
  const p=double?gridTree:helix,n=frame(a,10);
  treePaths.forEach(([j,k])=>lines(a,[p[j-1],p[k-1]],false,gray,.7));
  p.forEach(v=>a.dot(v,3,rgb(a,blue)));
  if(double){
    for(const z of [0,1,2]){
      const p=[[0,0,z],[1,0,z],[1,1,z],[0,1,z]].map(gridNode);lines(a,p,true,blue);
      if(z<2)for(const q of [[0,0],[0,1],[1,0],[1,1]])lines(a,[gridNode([...q,z]),gridNode([...q,z+1])],false,blue);
    }
    a.dot(gridNode([.5,.5,1.5]),3,rgb(a,gold),false);
  }else{
    const hidden=hiddenTreePoint;a.dot(hidden,3,rgb(a,gold),false);
    lines(a,[p[1],p[2],p[8]],true,blue);lines(a,[p[3],p[4],hidden],true,gold);
  }
  follow(a,p,n+a.phase,gold);
  caption(a,(double?'Two stacked cubes':'Helical tree')+' · station '+(n+1)+' of 10');
}
function lightning(a){
  const left=[[ -1,.08],[1,.14],[-1,.30],[1,.36],[-1,.56],[1,.62],[-1,.78],[1,.84],[0,.97]],right=[[0,.06],[1,.2],[-1,.2],[1,.43],[-1,.43],[0,.56],[1,.71],[-1,.71],[0,.84],[0,.97]];
  const p=(frame(a,32)+a.phase)/32;
  for(const [j,nodes] of [left,right].entries()){
    const arr=nodes.map(([x,y])=>[(j-.5)*1.04+x*.31,.83-y*1.66,0]);lines(a,arr,false,gray);arr.forEach(v=>a.dot(v,2.5));follow(a,arr,p*(arr.length-1),j?gold:blue);
  }
  caption(a,'Binary carry path · ten-station lightning path');
}
function vessel(a,ctr,r,active,mark=3){
  if(a.flag('edges'))a.ring(ctr,r,rgb(a,active?blue:gray),active?1.6:.8);
  if(active){polygon(a,ctr,r*.54,mark,(a.t%16)*tau/16,blue);a.dot(ctr,3,rgb(a,blue))}
  else a.dot(ctr,2.5,null,false);
}
const slots=[[-.65,0,0],[0,0,0],[.65,0,0]];
function relay(a,host,copy,jobCount){
  slots.forEach((c,i)=>vessel(a,c,.25,i===host));
  if(copy&&host<2){
    lines(a,[slots[host],slots[host+1]],false,gold);
    polygon(a,mix(slots[host],slots[host+1],copy),.06,3,a.t*.4,gold);
  }
  for(let i=0;i<jobCount;i++){
    const theta=tau*i/Math.max(1,jobCount)+a.t*.13;
    const c=add(slots[host],[.30*Math.cos(theta),.30*Math.sin(theta),0]);
    polygon(a,c,.048,3+i%5,theta,gold);
  }
}
function handoff(a){
  const n=frame(a,6),host=[0,0,0,1,1,2][n],copy=[0,.1,.75,0,.75,0][n];
  relay(a,host,copy,2);
  caption(a,['Seed 0 holds the count and jobs','Recognizing the seed word','Copying state to memory 1','Memory 1 resumes at seven','Memory 1 passes the state to memory 2','Memory 2 continues both jobs'][n]);
}
function seed(a){
  const n=frame(a,32)%16+1,dense=frame(a,32)>=16,gen=n>=12?2:n>=6?1:0;
  const jobs=seq(n).map(i=>i+1).filter(i=>dense||i%3===0);
  relay(a,gen,0,Math.min(12,jobs.length));
  caption(a,(dense?'Jot word model':'Sparse Dot parser model')+' · word '+n.toString(2).slice(1)+' · seed '+gen+' · '+jobs.length+' jobs in this demonstration');
}
function movingRelay(a){
  const n=frame(a,30),dense=n<15,p=n%15,host=Math.floor(p/5),hand=p%5===4&&host<2;
  relay(a,host,hand?a.phase:0,dense?p+2:2+Math.floor(p/3));
  if(!dense&&p%3){const c=add(slots[host],[.22,.36,0]);lines(a,[add(c,[-.06,0,0]),add(c,[0,.05,0]),add(c,[.06,-.02,0])],false,gold)}
  caption(a,(dense?'Dense':'Sparse')+' word stream · host '+host+' · handoff every five turns');
}
function bottleneck(a){
  const n=frame(a,45),c=2+n%8,w=1+(Math.floor(n/2)%3),j=1+Math.floor(n/6)%2;
  const values=[c,w,j],packed=2**c*3**w*5**j,seedLength=[4,20,64,230,4952][Math.floor(n/9)];
  values.forEach((v,row)=>v.toString(2).split('').forEach((b,i)=>a.dot([-.90+i*.12,.4-row*.23,0],3.0,rgb(a,blue),b==='1')));
  for(let i=0;i<Math.min(packed,42);i++)a.dot([.16+(i%7)*.105,.40-Math.floor(i/7)*.12,0],2,rgb(a,gold));
  caption(a,'Seed length '+seedLength+' · next scale 2^'+seedLength+' · 2^'+c+' × 3^'+w+' × 5^'+j+' = '+packed);
}
function ringSearch(a){
  const n=frame(a,64),level=1+Math.floor(n/11),left=[-.5,0,0],right=[.55,0,0];
  for(let k=1;k<=level;k++){
    const len=2**k,pts=polygon(a,left,.07*k,len,0,k===level?blue:gray);
    pts.forEach((p,i)=>a.dot(p,i===n%len&&level===k?4.5:1.45,rgb(a,i===n%len?gold:gray)));
  }
  const packed=n>=32;
  if(packed){
    for(let y=0;y<10;y++)for(let x=0;x<15;x++)a.dot(add(right,[(x-7)*.050,(4.5-y)*.055,0]),y*15+x===n?3.8:1.1,rgb(a,y*15+x===n?gold:gray));
  }else{
    [2,3,4].forEach((k,i)=>polygon(a,add(right,[0,(i-1)*.28,0]),.12,k,a.t*.06,blue).forEach(p=>a.dot(p,2.2)));
  }
  caption(a,2**level+' addresses at this radius · '+(packed?'150-dot unary crowd':'three separate resources'));
}
function calm(a){
  const n=frame(a,17);
  if(n<7){
    const lc=[-.53,0,0];
    for(let k=0;k<2;k++){
      const p=polygon(a,lc,.34,3,tau/4+k*tau/6,k?gold:blue);
      p.forEach((v,i)=>a.dot(v,3.2,rgb(a,k?gold:blue),2*i+k<=n));
      const q=polygon(a,[.25+k*.4,0,0],.19,3,tau/4,gray);
      q.forEach((v,i)=>a.dot(v,3.2,null,k?i<Math.min(3,n):i>=Math.min(3,n)));
    }
    a.dot(lc,n===6?5:2,null,n===6);caption(a,'One six-point clock beside two separate piles');
  }else if(n<12){
    const levels=n-6;
    const pos=(k,i)=>[(i+.5)*1.84/(2**k)-.92,.7-k*.29,0];
    for(let k=0;k<=levels;k++)for(let i=0;i<2**k;i++){const p=pos(k,i);if(k)lines(a,[pos(k-1,i>>1),p],false,gray);a.dot(p,k===levels?2.5:2,rgb(a,k===levels?blue:gray))}
    caption(a,levels+' binary choices · '+2**levels+' leaves');
  }else{
    const p=n-12;relay(a,[0,0,0,1,2][p],p===2?.72:0,1);
    caption(a,'Recognition, copy, handoff · stage '+(p+1));
  }
}
function linked(a){
  const n=frame(a,22),left=[-.73,0,0],mid=origin,r=.23;
  const pts=polygon(a,left,r,22,a.t*tau/22,gold);pts.forEach(p=>a.dot(p,1.6,rgb(a,gold)));
  cross(a,left,r*.63);a.dot(left,2.5);
  for(let k=0;k<2;k++)polygon(a,mid,r,3,tau/4+k*tau/6,blue);
  a.dot(mid,3);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)a.dot([-.12+.11*i,-.35-j*.082,0],2,null,Boolean(((n+j)>>i)&1));
  const c=[.72,0,0];vessel(a,c,r,true);
  const head=mix([.27,0,0],c,(n%6)/5);a.dot(head,2.6,rgb(a,gold));
  caption(a,'22-letter wheel · enumerated bit words · word becomes a new host');
}
export const studies=[
  study('nested_spheres_carry','Nested spheres · whole Dao loop',65,scaleRead,nested),
  study('cross_meets_pyramids','Cross meets pyramids',9,'The visited addresses open one, two and three cross axes; parity joins their cube corners. The ninth state is the carry.',axesInside),
  study('cross_spheres','Two radii of the cross',3,'The six tips of three axes lie at radius one. Their signed combinations lie at radius √3.',crossShells),
  study('six_vs_eight','Six directions, eight corners',3,'Three views of the face centers and vertices of a cube. The six directions form the octahedral core.',sixEight),
  study('smush_stella','Shared octahedron',32,'The half-period raises eight apices from face centroids to cube corners. Stellation is an explicit geometric rule.',stellate),
  study('simplex_in_cube','The simplex in the cube',8,'Even corners, odd corners and their union are counted at once. Each complete parity class forms a tetrahedron.',simplex),
  study('pure_math_3d_time','Three scales on one clock',65,'Three adjacent registers fill one corner every 1, 8 and 64 turns.',cellRow),
  study('single_clock_branch','Center branch on carry',65,'The slow central cage advances when the outer cage overflows. At 64 both registers carry.',single),
  study('dual_tetrahedra','One counter or two registers',18,'Two successive demonstrations contrast the parity classes of one clock with independently fillable buckets, shown in a transfer run.',a=>registers(a,false)),
  ...pillarViews.map(v=>({...study(v.id,v.title,9,v.details,a=>pillars(a,v.id==='honest_cube_star'?'overhead dual parity triangles':v.id==='honest_cube_3d'?'upright diagonal in 3D':'three vertical pillars')),source:'archive/three-axes-and-spheres/honest_cube_pillars.html',previewTurn:v.previewTurn})),
  study('fastest_circle','Bit-reversed circle',32,'Sequential base-two radical inversion compared with the complete regular polygon at the next power of two.',fastest),
  study('hoop_vs_ball','Hoop and ball',24,'A plane tilts through a quarter-turn. Its circle foreshortens, while a spherical silhouette has constant radius.',hoopBall),
  study('hilbert_space_vs_3d','Basis hop and unit vector',60,'Discrete basis-axis visits beside a normalized three-component real vector. Every fifteen turns, a bit-reversed sample selects an axis using the squared component weights. Measurement is deterministic for replay.',hilbert),
  study('sphere_formation_3d','Sphere formation · equator',11,'Point, line, triangle, four corners, tetrahedra, three refinements of the octahedron and two larger shells. Midpoint normalization is an embedding rule.',a=>formation(a,false)),
  study('sphere_formation_3d_clean','Sphere formation · front plane',11,'The planar forms open in XY before depth appears. Great-circle subdivision yields 32, 128 and 512 triangles.',a=>formation(a,true)),
  study('step6_to_7_decision','Flat midpoint or spherical midpoint',32,'The same 128 triangles move from a subdivided octahedron to the unit sphere; the six original vertices remain fixed.',decision),
  {...study('outward_pathhome_3d','Integer shells and the return home',64,'Exact integer triples at squared radii 0, 1, 3, 9, 41, 81 and 225. A nearest-neighbor tour visits each shell. The returning swirl is a drawing choice.',pathHome),sourceUrl:'/dao/nearest-neighbor-pathseeker/'},
  study('lightning_vs_carry','Lightning and carry',32,'The binary path through 000–1000 is compared with a ten-station lightning path.',lightning),
  study('tree_3d','Tree in three dimensions',10,'Ten helical vertices, the hidden point and the 22 paths. The lightning order is drawn through the stations.',a=>tree(a,false)),
  {...study('two_cubes_tree','Two stacked cubes · Tree projection',10,'Twelve lattice corners form two joined 3D cubes. Looking straight down the [1, 1, 1] isometric sightline aligns the corners, lower-cube 3D center (Tiferet) and pendant stem into the three vertical pillars and ten stations.',a=>tree(a,true)),previewTurn:5},
  {...study('two_cubes_3d','Two stacked cubes · 3D tower',10,'Second view from the stacked-cube draft: rotating off the isometric diagonal reveals the upright double-cube lattice tower with Tiferet (0.5, 0.5, 0.5) and Da’at (0.5, 0.5, 1.5) suspended at the exact 3D centers of the two cubes.',a=>tree(a,true)),source:'archive/three-axes-and-spheres/two_cubes_tree.html',previewTurn:5},
  {...study('two_cubes_flat_face','Two stacked cubes · Flat square face',10,'Third view from the stacked-cube draft: looking straight at a flat square cube face collapses the twelve 3D corners into two vertical columns of three dots, showing why a flat face has no central pillar.',a=>tree(a,true)),source:'archive/three-axes-and-spheres/two_cubes_tree.html',previewTurn:5},
  study('seed_handoff','Seed handoff',32,'A checkpoint simulation triggers at counts 6 and 12. Its sparse and dense word models are scheduled demonstrations, not compilation proofs.',seed),
  study('handoff_only','Six-beat handoff',6,'Three hosts pass a live count and two jobs through six source storyboard states.',handoff),
  study('one_two_three_link','Wheel, word, interpreter',22,'A 22-spoke wheel, a three-bit word printer and an illustrative interpreter share the turn.',linked),
  study('bottlenecks','Wait-time and prime packing',45,'Five seed lengths illustrate exponential enumeration. The right-hand count shows unary prime packing of three small registers.',bottleneck),
  study('calm_shapes','Two piles, binary tree, handoff',17,'Three source storyboards compare a clock with piles, open binary leaves, and demonstrate handoff.',calm),
  study('shapes_1_tetra','One clock and two pouring pyramids',18,'One active address in the interlocking cell accompanies a scripted inventory transfer between separate tetrahedra.',a=>registers(a,true)),
  study('shapes_2_bottleneck','Doubling rings and unary crowd',64,'A runner visits a ring of 2^L dots. At right, three separate resources give way to the source’s 15 by 10 packed display.',ringSearch),
  study('shapes_3_relay','Orbiting polygon relay',30,'Every fifth turn transfers the host. The second half illustrates sparse words with open shards among closed polygons.',movingRelay)
];
