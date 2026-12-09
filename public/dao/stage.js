// Carbon studies use a depth-sorted canvas. Project through the studio motion
// runtime's orthographic camera, so planar cuts and 3D studies share one surface.
import {bit,hamming} from './kernel.js';
export class Stage{
  constructor(canvas,caption){
    this.canvas=canvas;this.ctx=canvas.getContext('2d');this.captionNode=caption;
    this.yaw=.55;this.pitch=.27;this.zoom=1;
    if(globalThis.THREE)this.camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);
    const tile=document.createElement('canvas');tile.width=tile.height=96;
    const c=tile.getContext('2d');let seed=42;
    for(let i=0;i<1150;i++){seed=(1664525*seed+1013904223)>>>0;c.fillStyle=i%2?'#0003':'#fff4';c.fillRect(seed%96,Math.floor(seed/96)%96,1,1)}
    this.grain=this.ctx.createPattern(tile,'repeat');this.palette();
  }
  palette(){const css=getComputedStyle(document.documentElement);this.ink=css.getPropertyValue('--ink').trim();this.paper=css.getPropertyValue('--stage').trim();this.mute=css.getPropertyValue('--mute').trim();this.inkRGB=document.documentElement.classList.contains('dark')?'244,245,241':'23,24,22'}
  resize(){const box=this.canvas.getBoundingClientRect();this.width=Math.max(1,box.width);this.height=Math.max(1,box.height);this.dpr=Math.min(globalThis.devicePixelRatio||1,2);this.canvas.width=Math.round(this.width*this.dpr);this.canvas.height=Math.round(this.height*this.dpr)}
  draw(study,clock,phase,flags){
    const w=this.width,h=this.height,ctx=this.ctx;if(!w||!h)return;
    const turn=clock.sample(study.period),flag=k=>Boolean(flags[k]);
    const marks=[],captions=[],labels=[];
    const scale=Math.min(w*.345,h*.33)*(study.stageScale??1)*(flag('camera')?this.zoom:1);
    const orbitYaw=flag('camera')?this.yaw:0,orbitPitch=flag('camera')?this.pitch:0;
    const yaw=study.objectOrbit?0:orbitYaw,pitch=study.objectOrbit?0:orbitPitch;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    let matrix;
    if(this.camera){
      const cam=this.camera;cam.position.set(10*sy*cp,10*sp,10*cy*cp);cam.lookAt(0,0,0);cam.updateMatrixWorld();
      matrix=cam.matrixWorldInverse.elements;
    }
    function project(p){
      const x=p[0],y=p[1],z=p[2]||0;
      if(matrix){const m=matrix;return [w/2+scale*(m[0]*x+m[4]*y+m[8]*z),h/2-scale*(m[1]*x+m[5]*y+m[9]*z),m[2]*x+m[6]*y+m[10]*z]}
      const v=sy*x+cy*z;return [w/2+scale*(cy*x-sy*z),h/2-scale*(cp*y-sp*v),cp*v+sp*y];
    }
    const color=c=>{
      if(c==='paper')return this.paper;
      if(typeof c!=='string'||c.includes('var('))return this.ink;
      const gray=c.match(/^rgba\(127,127,127,([.\d]+)\)$/);
      if(gray)return 'rgba('+this.inkRGB+','+gray[1]+')';
      return flag('color')?c:this.ink;
    };
    this.lastProject=project;
    function push(kind,pts,col,size,fill,offset=0){marks.push({kind,pts,col,size,fill,z:pts.reduce((a,p)=>a+p[2],0)/pts.length+offset})}
    const api={clockValue:clock.value,scale,orbitYaw,orbitPitch,turn,turnPhase:phase,firstTurn:clock.value===0n,phase:flag('interpolate')?phase:0,t:turn+(flag('interpolate')?phase:0),flag,bit,hamming,
      dot:(p,r=3,c=null,filled=true)=>push('dot',[project(p)],color(c),Math.max(.45,r),filled,.0001),
      point:(p,r,c)=>push('point',[project(p)],color(c),Math.max(.45,r),true),
      line:(p,q,c=null,width=1)=>{if(flag('edges'))push('line',[project(p),project(q)],color(c),width,false)},
      ring:(p,r,c=null,width=1)=>{if(flag('edges'))push('ring',[project(p)],color(c),Math.abs(r)*scale,width)},
      face:(ps,c=null)=>{if(flag('faces')&&ps.length>=3)push('face',ps.map(project),color(c),0,true,-.0001)},
      label:(p,text)=>{if(flag('labels')&&text)labels.push([project(p),text])},
      caption:s=>{if(flag('labels')&&s)captions.push(String(s))}
    };
    ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.clearRect(0,0,w,h);
    if(flag('geometry'))study.draw(api);
    else{
      const bits=study.bitsAt ? study.bitsAt(turn) : study.figureAt ? [...study.figureAt(turn).word].map(Number) : [...clock.bits].reverse(),gap=Math.min(25,(w-36)/bits.length);
      bits.forEach((b,i)=>push('dot',[[w/2+(i-(bits.length-1)/2)*gap,h/2,0]],this.ink,Math.min(7,gap*.30),b));
    }
    marks.sort((a,b)=>a.z-b.z);
    for(const m of marks){
      ctx.beginPath();ctx.strokeStyle=m.col;ctx.fillStyle=m.col;ctx.lineWidth=Math.min(8,Math.max(.4,m.size));ctx.globalAlpha=1;
      const [x,y]=m.pts[0];
      if(m.kind==='point'){
        ctx.arc(x,y,m.size,0,Math.PI*2);ctx.fill();
      }else if(m.kind==='dot'){
        ctx.arc(x,y,m.size,0,Math.PI*2);
        if(!m.fill)ctx.fillStyle=this.paper;
        else if(flag('geometry')&&flag('shading')&&m.size>=3){
          const g=ctx.createRadialGradient(x-m.size*.33,y-m.size*.36,0,x,y,m.size);g.addColorStop(0,'#e3e3dc');g.addColorStop(.65,m.col);g.addColorStop(1,m.col);ctx.fillStyle=g;
        }
        ctx.fill();ctx.lineWidth=.9;ctx.strokeStyle=m.fill&&m.col!==this.ink?this.mute:m.col;ctx.stroke();
        if(flag('geometry')&&flag('grain')&&m.fill&&m.size>2){ctx.fillStyle=this.grain;ctx.fill()}
      }else if(m.kind==='ring'){ctx.arc(x,y,m.size,0,Math.PI*2);ctx.lineWidth=m.fill||1;ctx.stroke()}
      else{
        ctx.moveTo(x,y);for(let i=1;i<m.pts.length;i++)ctx.lineTo(m.pts[i][0],m.pts[i][1]);
        if(m.kind==='face'){ctx.closePath();ctx.globalAlpha=study.profile?1:.27;ctx.fill();ctx.globalAlpha=1}else ctx.stroke();
      }
    }
    if(labels.length){
      ctx.save();ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font=Math.max(10,Math.min(16,scale*.066))+'px Raleway, sans-serif';ctx.fillStyle=this.ink;
      for(const [[x,y],text] of labels)ctx.fillText(text,x,y);
      ctx.restore();
    }
    const caption=captions.join('\n');if(this.captionNode.textContent!==caption)this.captionNode.textContent=caption;
  }
  projectPoint(p){return this.lastProject?this.lastProject(p):[this.width/2,this.height/2,0]}
}
