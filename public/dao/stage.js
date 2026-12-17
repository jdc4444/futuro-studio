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
  palette(){const css=getComputedStyle(document.documentElement);this.ink=css.getPropertyValue('--ink').trim()||'#f4f5f1';this.paper=css.getPropertyValue('--stage').trim()||'#000000';this.mute=css.getPropertyValue('--mute').trim()||'#8e8f8a';this.inkRGB=document.documentElement.classList.contains('dark')?'244,245,241':'23,24,22'}
  resize(){const box=this.canvas.getBoundingClientRect();this.width=Math.max(1,box.width);this.height=Math.max(1,box.height);this.dpr=Math.min(globalThis.devicePixelRatio||1,2);this.canvas.width=Math.round(this.width*this.dpr);this.canvas.height=Math.round(this.height*this.dpr)}
  draw(study,clock,phase,flags){
    const w=this.width,h=this.height,ctx=this.ctx;if(!w||!h)return;
    const turn=clock.sample(study.period),flag=k=>Boolean(flags[k]);
    const marks=[],captions=[],labels=[],clouds=[];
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
      point:(p,r,c)=>push('point',[project(p)],color(c),Math.max(.45,r),true),
      dot:(p,r=3,c=null,filled=true)=>push('dot',[project(p)],color(c),Math.max(.45,r),filled,.0001),
      line:(p,q,c=null,width=1)=>{if(flag('edges'))push('line',[project(p),project(q)],color(c),width,false)},
      ring:(p,r,c=null,width=1)=>{if(flag('edges'))push('ring',[project(p)],color(c),Math.abs(r)*scale,width)},
      face:(ps,c=null)=>{if(flag('faces')&&ps.length>=3)push('face',ps.map(project),color(c),0,true,-.0001)},
      // A cloud: points handed over as one block of x, y, z and drawn as light, not one mark at a time.
      // light is each point's share (1 is one full point); back is the share kept by points behind the center.
      // still says the block's contents do not change while its other arguments stay the same, so the stage may
      // keep the painted cloud from one frame to the next when nothing about it or the sightline has changed.
      // lens, ox, oy, oz: the block is drawn larger by lens about the point ox, oy, oz, for a study that travels in.
      cloud:(pts,from,to,light=1,back=.3,still=false,lens=1,ox=0,oy=0,oz=0)=>{if(flag('edges')&&to>from&&light>0)clouds.push([pts,from,to,light,back,still,lens,ox,oy,oz])},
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
    if(clouds.length){
      // Every point adds its light to the four pixels round it; the sum is drawn smoothed, under the marks.
      const cw=Math.max(2,Math.round(w)),ch=Math.max(2,Math.round(h));
      if(!this.cloudAcc||this.cloudAcc.length!==cw*ch){
        this.cloudAcc=new Float32Array(cw*ch);this.cloudCanvas=this.cloudCanvas||document.createElement('canvas');
        this.cloudCanvas.width=cw;this.cloudCanvas.height=ch;this.cloudImage=this.cloudCanvas.getContext('2d').createImageData(cw,ch);this.cloudKept=null;
      }
      const acc=this.cloudAcc,m=matrix,ox=w/2,oy=h/2;
      // add (or, with sign -1, take away) the light of points from..to of a block, every step-th point
      const splat=(pts,from,to,light,back,step,sign,lens,lx,ly,lz)=>{
        const front=2.4*light*step*sign,behind=front*back;
        for(let i=from*3,end=to*3;i<end;i+=3*step){
          const x=(pts[i]-lx)*lens,y=(pts[i+1]-ly)*lens,z=(pts[i+2]-lz)*lens;let sx,sy2,sz;
          if(m){sx=ox+scale*(m[0]*x+m[4]*y+m[8]*z);sy2=oy-scale*(m[1]*x+m[5]*y+m[9]*z);sz=m[2]*x+m[6]*y+m[10]*z}
          else{const v=sy*x+cy*z;sx=ox+scale*(cy*x-sy*z);sy2=oy-scale*(cp*y-sp*v);sz=cp*v+sp*y}
          const fx=sx-.5,fy=sy2-.5,x0=Math.floor(fx),y0=Math.floor(fy);
          if(x0<0||y0<0||x0>=cw-1||y0>=ch-1)continue;
          const tx=fx-x0,ty=fy-y0,q=sz>0?front:behind,k=y0*cw+x0;
          acc[k]+=q*(1-tx)*(1-ty);acc[k+1]+=q*tx*(1-ty);acc[k+cw]+=q*(1-tx)*ty;acc[k+cw+1]+=q*tx*ty;
        }
      };
      const sight=[cw,ch,scale,this.inkRGB].concat(m?[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]]:[cy,sy,cp,sp]);
      const kept=this.cloudKept,sameSight=Boolean(kept)&&kept.sight.length===sight.length&&sight.every((v,i)=>v===kept.sight[i]);
      // The same still blocks as last frame, seen along the same sightline: the painted cloud is kept, and only the
      // points a block has gained or lost at its end are added or taken away.
      const grows=sameSight&&!kept.thin&&kept.list.length===clouds.length&&clouds.every((c,i)=>{const was=kept.list[i];return c[5]&&was[5]&&c[0]===was[0]&&c[1]===was[1]&&c[3]===was[3]&&c[4]===was[4]&&c[6]===was[6]&&c[7]===was[7]&&c[8]===was[8]&&c[9]===was[9]});
      let repaint=true,thin=1;
      if(grows){
        repaint=false;
        clouds.forEach((c,i)=>{const was=kept.list[i][2];if(c[2]>was){splat(c[0],was,c[2],c[3],c[4],1,1,c[6],c[7],c[8],c[9]);repaint=true}else if(c[2]<was){splat(c[0],c[2],was,c[3],c[4],1,-1,c[6],c[7],c[8],c[9]);repaint=true}});
      }else{
        // While the sightline is moving, or the study is travelling in, a very large cloud is painted from every
        // eighth point; it is painted whole on the first frame both are at rest.
        let total=0;for(const c of clouds)total+=c[2]-c[1];
        const travelling=Boolean(kept)&&clouds.some((c,i)=>kept.list[i]&&c[6]!==kept.list[i][6]);
        if(kept&&(!sameSight||travelling)&&total>400000)thin=8;
        acc.fill(0);for(const c of clouds)splat(c[0],c[1],c[2],c[3],c[4],thin,1,c[6],c[7],c[8],c[9]);
      }
      if(repaint){
        const d=this.cloudImage.data,ink=this.inkRGB.split(',').map(Number);
        for(let i=0,j=0;i<acc.length;i++,j+=4){const v=acc[i];if(v>1e-4){d[j]=ink[0];d[j+1]=ink[1];d[j+2]=ink[2];d[j+3]=255*(1-Math.exp(-v))}else d[j+3]=0}
        this.cloudCanvas.getContext('2d').putImageData(this.cloudImage,0,0);
      }
      this.cloudKept={sight,list:clouds,thin:thin>1};
      ctx.imageSmoothingEnabled=true;ctx.drawImage(this.cloudCanvas,0,0,w,h);
    }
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
      const size=Math.max(10,Math.min(16,scale*.066)),line=size*1.3,set=[];
      ctx.font=size+'px Raleway, sans-serif';ctx.fillStyle=this.ink;
      // Words on the stage do not collide or leave it: a label that would cross one already set steps a line
      // down or up, and one that would run past an edge is drawn against that edge.
      for(const [[x0,y],text] of labels){
        const half=ctx.measureText(text).width/2+4,x=Math.max(half,Math.min(w-half,x0));
        let at=y;
        for(const step of [0,1,-1,2,-2,3,-3]){at=y+step*line;if(!set.some(b=>Math.abs(b[0]-x)<b[2]+half&&Math.abs(b[1]-at)<line))break}
        set.push([x,at,half]);ctx.fillText(text,x,at);
      }
      ctx.restore();
    }
    const caption=captions.join('\n');if(this.captionNode.textContent!==caption)this.captionNode.textContent=caption;
  }
  projectPoint(p){return this.lastProject?this.lastProject(p):[this.width/2,this.height/2,0]}
}
