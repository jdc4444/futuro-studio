import {voiced, readingCaption, voicedBeatAt} from './voiced.js';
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
function cross(a,ctr,r,count=3,tips=true,lit=-1){
  for(let i=0;i<count*2;i+=2){
    const p=add(ctr,mul(axes[i],r)),q=add(ctr,mul(axes[i+1],r));
    lines(a,[p,q],false,gold);
    if(tips){a.dot(p,i===lit?5:2.6,rgb(a,gold));a.dot(q,i+1===lit?5:2.6,rgb(a,gold))}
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
  const beat = reading && !harmony ? voicedBeatAt(n, a.turnPhase) : null;
  counts.forEach((count,i)=>{
    if(!count && !(reading && (i===0 || (n===256 && i<3))))return;
    const r=factor*2**i,color=[gray,blue,gold][i];
    sphere(a,origin,r,color);
    if(count)body(a,seq(count),r/Math.sqrt(3),origin,[2],{color,active:count-1});
    if(reading){
      for(let axis=0;axis<3;axis++){
        const place=3*i+axis, tip=mul(axes[2*axis],r);
        const onBeat=Boolean(beat?.places?.includes(place));
        a.dot(tip,Math.max(3.8,Math.min(8,a.scale*.027)),rgb(a,onBeat?gold:color),Boolean(a.bit(n,place)));
        const tagged=harmony ? n>=252 && Boolean(a.bit(n^(n-1),place)) :
          onBeat||(n===35&&place===4)||(n===49&&place===1)||(n===256&&place===8);
        if(tagged&&a.flag('trails')){
          const pulse=onBeat&&beat?.active?1+.22*Math.sin(beat.progress*Math.PI):1;
          a.ring(tip,Math.max(8/a.scale,.055)*pulse,rgb(a,gold),beat?.primaryPlace===place?2.2:1.4);
        }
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
  details:'Corners fill across three concentric shells of radii 1, 2, and 4. Three axis points on each shell mark its three places, low to high on x, y, and z. At 255, eight inner places hold full through prayer and response; at 256, all eight return to empty as the ninth place lights on the outer shell.'
};
// The score reads successive ordinary counter states. Rings mark precisely the
// places that changed on entry to the current turn.
export const harmonySpheres={
  id:'nested-spheres-carry', title:'沖氣以為和 · Nested spheres', group:'Three axes and spheres',
  period:257, firstTurn:251, previewTurn:251, startPaused:true, turnMs:1150,
  wordAt:n=>n.toString(2).padStart(9,'0'), draw:a=>nested(a,true,true),
  onSoundTurn(turn, _clockVal, sound) {
    // 沖(252)->Do, 氣(253)->Re, 以(254)->Mi, 為(255)->Sol, 和(256)->Octave Do' carry bell + voice + stomp!
    const idx = turn - 252;
    if (idx < 0) return;
    if (turn === 256) {
      sound.playStomp({ velocity: 0.88, pan: 0 });
      sound.playBell({ degree: 1, octave: 1, velocity: 0.86, pan: 0, decay: 2.6 });
      sound.playVoice({ degree: 1, octave: 0, duration: 0.85, velocity: 0.65, pan: 0 });
      return;
    }
    const degs = [1, 2, 3, 5];
    const deg = degs[idx % 4];
    sound.playHarp({ degree: deg, octave: 0, velocity: 0.72, pan: (idx - 1.5) * 0.22 });
    if (idx % 2 === 0) sound.playClap({ velocity: 0.48, pan: -0.15 });
    else sound.playVoice({ degree: deg, octave: 0, duration: 0.42, velocity: 0.45, pan: 0.15 });
  },
  source:'Dao De Jing · Chapter 42',sourceUrl:'https://ctext.org/dao-de-jing',
  details:'Five turns from 252 to 256 read 沖氣以為和 across the nested shells. Each gold ring marks a place that just flipped, stepping through Do, Re, Mi, and Sol until eight places empty together and the ninth carries on the octave bell at 和.'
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

const scaleRead='Three low places count eight corners of the inner cube; on the eighth turn they empty and light one corner of the next shell. Each carry doubles the radius and multiplies volume eightfold. One whole turn counts as one.';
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
// An alt of Two radii of the cross: each turn lights the next of the six directions as an answer.
const WAYS=['right · +x','left · −x','up · +y','down · −y','toward you · +z','away · −z'];
const faced={at:null,turn:-1};
function answerWay(ev){
  let best=-1,bd=Infinity;
  axes.forEach((p,i)=>{const q=ev.projectPoint(mul(p,.51)),d=Math.hypot(q[0]-ev.x,q[1]-ev.y);if(d<bd){bd=d;best=i}});
  if(best<0||bd>34)return false;
  faced.at=best;faced.turn=ev.turn;return true;
}
function crossShells(a,ask=false){
  const r=.51;
  if(ask){
    if(faced.at!==null&&a.turn!==faced.turn)faced.at=null;
    const w=faced.at!==null?faced.at:frame(a,6);
    cross(a,origin,r,3,true,w);a.dot(origin,3);sphere(a,origin,r,gold);
    caption(a,WAYS[w]);return;
  }
  const n=frame(a,3);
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
  {id:'honest_cube_pillars',title:'Three pillars of the cube',yaw:0,pitch:0,previewTurn:7,details:'Stand the cube upright on its 000–111 diagonal. Seen from the front, its eight corners fall onto three vertical pillars at −1/√2, 0, and +1/√2.'},
  {id:'honest_cube_star',title:'Six-rayed star of the cube',yaw:0,pitch:Math.PI/2,previewTurn:7,details:'Sight straight down the upright 000–111 diagonal. Empty (000) and full (111) meet at the center while the six remaining corners form two interlocked parity triangles.'},
  {id:'honest_cube_3d',title:'Upright cube · Oblique view',yaw:.52,pitch:.30,previewTurn:7,details:'Turn off the front plane to see the upright cube in depth: even and odd parity tetrahedra span the same three vertical pillars.'},
  // Two alts of the views above: the same cube and the same marks, with one tweak each.
  // An alt of Three pillars: the lit address is an answer; a click on a corner gives your own.
  {id:'first_question_favourite_number',title:'First question · What is your favourite number?',yaw:0,pitch:0,previewTurn:5,ask:true,details:'An alt of Three pillars of the cube. Each turn lights the next three-bit address as an answer, zero to seven; the ninth turn is eight, the carry at the center. Click a corner to give your own.'},
  // An alt of the Six-rayed star: the corners are visited as a stair, one step along each axis, three turns round.
  {id:'endless_stair_hidden_carry',title:'Endless stair · The carry hidden on the line of sight',yaw:0,pitch:Math.PI/2,previewTurn:3,stair:true,period:12,details:'An alt of the Six-rayed star of the cube. Sight straight down the 000–111 diagonal and walk one step along each axis: 000, 001, 011, 111. On the page the third step is home, at the center where empty and full meet, and the walk can go round again; in depth it is one whole diagonal up. The page keeps the step and hides the count of whole turns. Drag to turn the cube and see the climb.'},
];
const NUMBER_WORDS=['zero','one','two','three','four','five','six','seven'],STAIR=[0,1,3,7];
const asked={at:null,turn:-1};
const cornerPoints=r=>seq(8).map(i=>mul(iso(cube[i]),r));
function answerNumber(ev){
  let best=-1,bd=Infinity;
  cornerPoints(.54).forEach((p,i)=>{const q=ev.projectPoint(p),d=Math.hypot(q[0]-ev.x,q[1]-ev.y);if(d<bd){bd=d;best=i}});
  if(best<0||bd>34)return false;
  asked.at=best;asked.turn=ev.turn;return true;
}
function pillars(a,label='black–white diagonal vertical',view=null){
  const r=.54;
  if(view&&view.stair){
    // the stair: one step along each axis; the third step is home on the page and one whole diagonal up
    const t=frame(a,12),step=t%4,turns=Math.floor(t/4),at=STAIR[step];
    body(a,seq(8),r,origin,[1,2],{basis:iso,lit:i=>i===at,active:at});
    // the walk is drawn nearest the eye: lifted along the line of sight it keeps its place on the page, and the step
    // home is no longer painted over by the cube's own diagonal back to the start
    const cy=Math.cos(a.orbitYaw),sy=Math.sin(a.orbitYaw),cp=Math.cos(a.orbitPitch),sp=Math.sin(a.orbitPitch),eye=[2*cp*sy,2*sp,2*cp*cy];
    lines(a,STAIR.slice(0,step+1).map(i=>add(mul(iso(cube[i]),r),eye)),false,gold,2);
    if(step===3)a.dot(origin,5,rgb(a,gold));
    caption(a,'Step '+step+' of 3 · '+at.toString(2).padStart(3,'0')+' · on the page: '+['home','one step from home','two steps from home','home'][step]+' · whole turns '+(turns+(step===3?1:0)));
    return;
  }
  if(view&&view.ask&&asked.at!==null&&a.turn!==asked.turn)asked.at=null;
  const n=view&&view.ask&&asked.at!==null?asked.at:frame(a,9);
  body(a,seq(8),r,origin,[1,2],{basis:iso,lit:i=>i===n,active:n});
  if(a.flag('trails'))lines(a,seq(Math.min(n+1,8)).map(i=>mul(iso(cube[i]),r)),false,gold,2);
  // the answer can be counted: one gold dot on each corner from one up to the number; eight is seven and the carry
  if(view&&view.ask)for(let i=1;i<=Math.min(n,7);i++)a.dot(mul(iso(cube[i]),r),4,rgb(a,gold),true);
  if(n===8)a.dot(origin,5,rgb(a,gold));
  caption(a,view&&view.ask?(n===8?'Eight · carry at the center':'Address '+n.toString(2).padStart(3,'0')+' · '+NUMBER_WORDS[n]):n===8?'Carry at the center':'Address '+n.toString(2).padStart(3,'0')+' · '+label);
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
// An alt of Sphere formation · front plane: the first seven shapes, one per turn, as an answer.
const SHAPES=['Point','Line','Triangle','Square','Tetrahedron','Two tetrahedra','Sphere · 32 triangles'];
const SHAPE_CORNERS=[1,2,3,4,4,8,18];
const shapeAnchors=r=>[origin,[r,0,0],[0,r,0],[0,-r,0],mul(cube[0],r/Math.sqrt(3)),mul(cube[7],r/Math.sqrt(3)),mul(unit([1,1,0]),r)];
const shaped={at:null,turn:-1};
function answerShape(ev){
  let best=-1,bd=Infinity;
  shapeAnchors(.80).forEach((p,i)=>{const q=ev.projectPoint(p),d=Math.hypot(q[0]-ev.x,q[1]-ev.y);if(d<bd){bd=d;best=i}});
  if(best<0||bd>34)return false;
  shaped.at=best;shaped.turn=ev.turn;return true;
}
function formation(a,clean,ask=false){
  let n=frame(a,11);const r=.80;
  if(ask){
    if(shaped.at!==null&&a.turn!==shaped.turn)shaped.at=null;
    n=shaped.at!==null?shaped.at:frame(a,7);
  }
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
  if(ask){caption(a,SHAPES[n]+' · '+SHAPE_CORNERS[n]+(SHAPE_CORNERS[n]===1?' corner':' corners'));return}
  caption(a,['Point','Line','Three points on a circle','Equatorial cross and square','Four noncoplanar points','Two tetrahedra','32 spherical triangles','128 spherical triangles','512 spherical triangles','Radius doubles','Radius doubles again'][n]);
}
// An alt of Sphere formation · equator: the same nine turns, then the subdivision goes on past the count the stage
// can draw one mark at a time. At 1,026 corners every mark is still drawn by itself. At 4,098 every line is carried
// into the point at its middle and the points are handed to the stage as one cloud of light. The last turn returns.
const PAST={n:[],edges:null,child:null,X:null,Y:null,Z:null,PA:null,PB:null,buf:null};
const PAST_CAP=65538,pastKey=(a,b)=>a<b?a*PAST_CAP+b:b*PAST_CAP+a;
function pastBuild(){
  if(PAST.X)return;
  const g=geodesics[3],X=new Float32Array(PAST_CAP),Y=new Float32Array(PAST_CAP),Z=new Float32Array(PAST_CAP),PA=new Int32Array(PAST_CAP),PB=new Int32Array(PAST_CAP);
  g.v.forEach((q,i)=>{X[i]=q[0];Y[i]=q[1];Z[i]=q[2]});
  let n=g.v.length,f=Uint32Array.from(g.f.flat());
  PAST.n[3]=n;
  for(let level=4;level<=7;level++){
    const out=new Uint32Array(f.length*4),m=new Map();let o=0;
    const mid=(a,b)=>{const k=pastKey(a,b);let c=m.get(k);if(c===undefined){c=n++;const x=X[a]+X[b],y=Y[a]+Y[b],z=Z[a]+Z[b],l=Math.hypot(x,y,z)||1;X[c]=x/l;Y[c]=y/l;Z[c]=z/l;PA[c]=a;PB[c]=b;m.set(k,c)}return c};
    for(let i=0;i<f.length;i+=3){const a=f[i],b=f[i+1],c=f[i+2],ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);out.set([a,ab,ca,b,bc,ab,c,ca,bc,ab,bc,ca],o);o+=12}
    if(level===4){
      const seen=new Set(),E=[];
      for(let i=0;i<out.length;i+=3)for(let j=0;j<3;j++){const a=out[i+j],b=out[i+(j+1)%3],k=pastKey(a,b);if(!seen.has(k)){seen.add(k);E.push(a,b)}}
      PAST.edges=E;
    }
    if(level===5)PAST.child=m;
    f=out;PAST.n[level]=n;
  }
  Object.assign(PAST,{X,Y,Z,PA,PB,buf:new Float32Array(PAST_CAP*3)});
}
function pastTheCount(a){
  const t=frame(a,13),r=.80;
  if(t<8){const view=Object.create(a);view.turn=t;formation(view,false);return}
  pastBuild();
  const {X,Y,Z,PA,PB,buf,n}=PAST,ph=Math.max(0,Math.min(1,a.phase)),u=ph*ph*(3-2*ph);
  // where corner v stands while the corners from index `born` on travel out from the middle of their line
  const at=(v,born)=>{
    if(v<born||u>=1)return [X[v]*r,Y[v]*r,Z[v]*r];
    const p=PA[v],q=PB[v],bx=(X[p]+X[q])/2,by=(Y[p]+Y[q])/2,bz=(Z[p]+Z[q])/2;
    return [(bx+(X[v]-bx)*u)*r,(by+(Y[v]-by)*u)*r,(bz+(Z[v]-bz)*u)*r];
  };
  const fill=(count,born,shrink=1)=>{for(let v=0;v<count;v++){const q=at(v,born),i=v*3;buf[i]=q[0]*shrink;buf[i+1]=q[1]*shrink;buf[i+2]=q[2]*shrink}};
  const size=v=>v<6?2.8:1.15,tint=v=>rgb(a,v<6?gold:gray);
  if(t===8){
    // 258 corners become 1,026, every mark still drawn by itself: each line gets a corner at its middle
    const E=PAST.edges;
    for(let i=0;i<E.length;i+=2){
      const p=at(E[i],n[3]),q=at(E[i+1],n[3]);
      if(u<1&&E[i]>=n[3]&&E[i+1]>=n[3]){const c=mix(p,q,.5);lines(a,[mix(c,p,u),mix(c,q,u)],false,gray,.65)}
      else lines(a,[p,q],false,gray,.65);
    }
    for(let v=0;v<n[4];v++){const s=v<n[3]?size(v):size(v)*u;if(s>=.45)a.dot(at(v,n[3]),s,tint(v))}
    caption(a,'512 spherical triangles');
  }else if(t===9){
    // the carry: every line shrinks into the corner born at its middle, and the corners become one cloud
    const E=PAST.edges;
    if(u<1)for(let i=0;i<E.length;i+=2){
      const c=at(PAST.child.get(pastKey(E[i],E[i+1])),n[4]),p=at(E[i],n[4]),q=at(E[i+1],n[4]);
      lines(a,[mix(p,c,u),mix(q,c,u)],false,gray,.65);
    }
    for(let v=0;v<n[4];v++){const s=size(v)*(1-u);if(s>=.45)a.dot(at(v,n[4]),s,tint(v))}
    fill(n[5],n[4]);a.cloud(buf,0,n[5],u);
    caption(a,'2,048 triangles · 1,026 corners and 3,072 lines, each drawn by itself');
  }else if(t===10){
    fill(n[6],n[5]);a.cloud(buf,0,n[5],1);a.cloud(buf,n[5],n[6],u);
    caption(a,'8,192 triangles · 4,098 corners, one cloud of light · each line became a point');
  }else if(t===11){
    // past 16,386 the light is shared out, so four times the corners give the same light in all
    fill(n[7],n[6]);a.cloud(buf,0,n[6],1-.75*u);a.cloud(buf,n[6],n[7],.25*u);
    caption(a,'32,768 triangles · 16,386 corners, one cloud of light');
  }else{
    // the return: every corner goes back to the center, and the first point stands there again
    if(u<1){fill(n[7],n[7],1-u);a.cloud(buf,0,n[7],.25)}
    if(5*u>=.45)a.dot(origin,5*u);
    caption(a,'131,072 triangles · 65,538 corners, one cloud of light');
  }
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
  caption(a,(dense?'Dense word stream':'Sparse word stream')+' · word '+n.toString(2).slice(1)+' · host '+gen+' · '+jobs.length+' active tasks');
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
  study('cross_meets_pyramids','Cross meets pyramids',9,'Each count opens the next axis of a three-way cross while parity splits the cube corners into two tetrahedra. On the ninth state, all eight empty and carry to the center.',axesInside),
  study('cross_spheres','Two radii of the cross',3,'Six tips of three perpendicular axes stand on an inner sphere of radius 1. Their eight signed sums stand on an outer sphere of radius √3.',crossShells),
  {...study('first_question_which_way','First question · Which way are you facing?',6,'An alt of Two radii of the cross. Each turn lights the next of the six directions as an answer: right, left, up, down, toward you, away. The other end of the same axis is the opposite way. Click an axis tip to give your own.',a=>crossShells(a,true)),source:'archive/three-axes-and-spheres/cross_spheres.html',onClick:answerWay},
  study('six_vs_eight','Six directions, eight corners',3,'Six face centers of a cube form an octahedron; its eight corners split into two parity tetrahedra around that shared core.',sixEight),
  study('smush_stella','Shared octahedron',32,'Begin at the six-cornered octahedron. Raising eight apices from its face centers to the cube corners forms the two interlocked parity tetrahedra. Stellation height is an added rule.',stellate),
  study('simplex_in_cube','The simplex in the cube',8,'Walk the eight corners of the cube in binary order. Even corners, odd corners, and their union grow side by side; each completed parity class closes a regular tetrahedron.',simplex),
  study('pure_math_3d_time','Three scales on one clock',65,'Three cubes stand side by side on one clock, advancing one corner every 1, 8, and 64 turns.',cellRow),
  study('single_clock_branch','Center branch on carry',65,'An inner cube waits at the center while the outer cube walks eight corners. Each eighth turn carries inward by one corner; at 64, both shells carry together.',single),
  study('dual_tetrahedra','One counter or two registers',18,'One counter contrasted with two registers. First, one clock alternates between even and odd parity tetrahedra; then two independent four-place vessels pour one count from full to empty—the minimal move of a two-register machine.',a=>registers(a,false)),
  ...pillarViews.map(v=>({...study(v.id,v.title,v.period||9,v.details,a=>pillars(a,v.id==='honest_cube_star'?'dual parity triangles overhead':v.id==='honest_cube_3d'?'upright diagonal in depth':'three vertical pillars',v)),source:'archive/three-axes-and-spheres/honest_cube_pillars.html',previewTurn:v.previewTurn,...(v.ask?{onClick:answerNumber}:{})})),
  study('fastest_circle','Bit-reversed circle',32,'Bit-reversed radical inversion beside the regular polygon at the next power of two. Bit reversal balances every half, quarter, and eighth of the rim before the level finishes.',fastest),
  study('hoop_vs_ball','Hoop and ball',24,'Tilt a circle through a quarter-turn: the hoop foreshortens toward a line, while the sphere keeps one silhouette because a third axis stands perpendicular to the plane.',hoopBall),
  study('hilbert_space_vs_3d','Basis hop and unit vector',60,'Discrete hops among three axis tips beside a continuous unit vector on a quantum state sphere. Every fifteenth turn, squared components weight a deterministic bit-reversed draw onto one signed axis.',hilbert),
  study('sphere_formation_3d','Sphere formation · equator',11,'From a point, draw a line, an equatorial triangle, a four-point cross, two parity tetrahedra, and three octahedral subdivisions of 32, 128, and 512 triangles, then double the shell radius twice. Midpoint normalization is the added embedding rule.',a=>formation(a,false)),
  study('sphere_formation_3d_clean','Sphere formation · front plane',11,'Open point, line, triangle, and square in the front plane before depth enters, then subdivide the octahedron along great circles into 32, 128, and 512 spherical triangles.',a=>formation(a,true)),
  {...study('sphere_formation_past_the_count','Sphere formation · Past the count',13,'An alt of Sphere formation · equator. The same nine turns, to 512 triangles; then the subdivision goes on. At 1,026 corners and 3,072 lines every mark is still drawn by itself, which is about as many as the stage can draw in a frame. At 4,098 every line shrinks into the corner born at its middle, and the corners are handed over as one cloud of light, each adding its share. From 16,386 on the light is shared out, so 65,538 corners give the same light in all. The last turn brings every corner back to the first point.',pastTheCount),source:'archive/three-axes-and-spheres/sphere_formation_3d.html',previewTurn:10,turnMs:2200,animateStep:true},
  {...study('first_question_favourite_shape','First question · What is your favourite shape?',7,'An alt of Sphere formation · front plane. Each turn shows the next shape as an answer, with its count of corners: point, line, triangle, square, tetrahedron, two tetrahedra, sphere. Click near a shape\'s corner to give your own.',a=>formation(a,true,true)),source:'archive/three-axes-and-spheres/sphere_formation_3d_clean.html',onClick:answerShape},
  study('step6_to_7_decision','Flat midpoint or spherical midpoint',32,'Hold the six axis tips fixed while 128 flat triangles of a subdivided octahedron breathe outward onto the unit sphere. The radial push marks the seam between flat facets and curvature.',decision),
  {...study('outward_pathhome_3d','Integer shells and the return home',64,'Integer triples satisfying x² + y² + z² = 0, 1, 3, 9, 41, 81, and 225 form nested shells, each walked by a nearest-neighbor tour before folding back to zero. The returning swirl is a drawing choice.',pathHome),sourceUrl:'/dao/nearest-neighbor-pathseeker/'},
  study('lightning_vs_carry','Lightning and carry',32,'Set the eight-step binary carry walk from 000 to 1000 beside the ten-station lightning path across three pillars.',lightning),
  study('tree_3d','Helical tree of ten stations',10,'Ten stations wound on a three-pillar helix with one hidden eleventh point and twenty-two joining paths, walked in lightning order.',a=>tree(a,false)),
  {...study('two_cubes_tree','Two stacked cubes · Pillar sightline',10,'Stack two unit cubes to share a face. Sighting straight down the [1, 1, 1] diagonal aligns their twelve corners, lower center, and pendant stem into three pillars and ten stations.',a=>tree(a,true)),previewTurn:5},
  {...study('two_cubes_3d','Two stacked cubes · Oblique tower',10,'Turn off the [1, 1, 1] diagonal to reveal the upright double-cube tower, with its two body centers suspended along the middle axis at (1/2, 1/2, 1/2) and (1/2, 1/2, 3/2).',a=>tree(a,true)),source:'archive/three-axes-and-spheres/two_cubes_tree.html',previewTurn:5},
  {...study('two_cubes_flat_face','Two stacked cubes · Square face',10,'Face a square side head-on: twelve corners collapse into two columns of three points, showing why a flat face yields no middle pillar until the cube turns.',a=>tree(a,true)),source:'archive/three-axes-and-spheres/two_cubes_tree.html',previewTurn:5},
  study('seed_handoff','Seed handoff',32,'At counts 6 and 12, a host packs its count and active tasks into a seed word and hands off to the next vessel. Scheduled here as a trace rather than a live compiler.',seed),
  study('handoff_only','Six-beat handoff',6,'Three vessels in a row: recognize the seed word, copy count and tasks across the seam, and resume at seven without losing a turn.',handoff),
  study('one_two_three_link','Wheel, word, interpreter',22,'A twenty-two-spoke wheel, a three-place word table, and an interpreter vessel share one turn: a written word becomes the next host.',linked),
  study('bottlenecks','Wait-time and prime packing',45,'Five seed lengths show how a short word addresses an exponential space 2^L, beside three binary registers packed into a single unary prime product 2^a × 3^b × 5^c.',bottleneck),
  study('calm_shapes','Two piles, binary tree, handoff',17,'Three minimal plates in turn: one six-point parity clock beside two pouring piles, a binary tree doubling its leaves at each choice, and a three-vessel seed handoff.',calm),
  study('shapes_1_tetra','One clock and two pouring pyramids',18,'One clock walks the eight-corner cell at left while two separate four-place tetrahedra pour inventory back and forth at right—contrasting parity on one counter with two independent registers.',a=>registers(a,true)),
  study('shapes_2_bottleneck','Doubling rings and unary crowd',64,'At left, a runner walks doubling rings of 2^L addresses; at right, three small polygons give way to a single crowded 150-dot unary field.',ringSearch),
  study('shapes_3_relay','Orbiting polygon relay',30,'Every fifth turn hands the running polygons to the next host; the second half thins dense words into sparse shards.',movingRelay)
];
