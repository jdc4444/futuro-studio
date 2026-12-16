// Geometry is computed in world coordinates. The camera is applied last.
'use strict'
const drawFlower=(()=>{
 const F=FlowerLaw,{W,N,grid,range,wx,add,mul,mod}=F
 const {cos,sin,abs,PI,min,max,hypot,floor}=Math,TAU=2*PI
 const xyz=[[1,0,0],[0,1,0],[0,0,1]],O=[0,0,0]
 const clamp=x=>min(1,max(0,x)),ease=x=>(1-cos(PI*clamp(x)))/2
 const circle=(a,b,t)=>add(mul(a,cos(t)),b,sin(t))
 const each=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const paths=new Map()
 function construction(planes){
   if(paths.has(planes))return paths.get(planes)
   const g=planes===4?grid:F.count(planes)
   const frames=range(g.paths).map(i=>{
     if(planes===4)return W.group(i)
     const {line,axis}=g.records[i*3],phi=PI*line/planes
     return {A:xyz[(axis+2)%3],B:circle(xyz[(axis+1)%3],xyz[axis],phi)}
   })
   const point=(i,theta)=>add(mul(frames[i].A,sin(theta)),frames[i].B,.39*sin(2*theta))
   const curves=frames.map((_,i)=>each(144,v=>point(i,v*TAU)))
   const item={g,frames,point,curves}
   paths.set(planes,item);return item
 }
 const ref=construction(4)
 const coded=range(36).map(W.gold)
 const goldSet=new Set(coded)
 const tones=['#f9c17c','#7ddcff','#c6abff']
 const geometry=(ctx,box,params)=>{
   const {t,camera,depth,perspective,level,mode,strings,pearls,fold,k,show,amount,planes,
      kick,kicked,gravity,partial,epoch,selected:r,focus,auto}=params
   const {x,y,r:R}=box,phase=t*wx,seed=mode===6,hybrid=mode===7,trio=mode===8
   const {g,point,curves}=seed?construction(planes):ref
   const S=R*(hybrid?.635:trio?.76:.81)
   // The fixed dial is a time readout. No free-standing orbital shells.
   const project=p=>{
     const [a,b,c]=camera.project(p)
     const [u,v]=projectHomotopy(a,b,c,perspective)
     return [x+S*u,y-S*v,c]
   }
   const stroke=(pts,col,w=.8)=>{
     if(pts.length<2)return
     ctx.beginPath()
     for(let i=0;i<pts.length;i++){const p=pts[i];if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1])}
     ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
   }
   const outline=(pts,c,w)=>stroke(pts.map(project),c,w)
   const mark=([u,v],size,col,fill='#000',w=1)=>{
     if(size<=.02)return
     ctx.beginPath();ctx.arc(u,v,size,0,TAU)
     if(fill){ctx.fillStyle=fill;ctx.fill()}
     ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
   }
   const polar=(a,d=1)=>[x+R*sin(a)*d,y-R*cos(a)*d]
   const spectral=ctx.createLinearGradient(x-R,y-R*.5,x+R,y+R*.5)
   ;['#de224c','#f57018','#eebe18','#24bc60','#0eb2d6','#346ef0','#9c44ee'].forEach((c,j)=>spectral.addColorStop(j/6,c))
   const sub=(p,size,time,major=false)=>{
     if(size<.0001)return
     const n=major?48:16,theta=wx*time
     const pole=mul(xyz[2],size)
     const axes=[0,1].map(j=>mul(circle(xyz[0],xyz[1],theta+j*PI/2),size))
     const draw=(a,b,c,w)=>outline(each(n,u=>add(p,circle(a,b,TAU*u))),c,w)
     // Two strings share their poles. Each crosses the moving section twice.
     for(const a of axes)draw(pole,a,major?'#c5d0d6':'#9ba7ae',major?.86:.61)
     const sect=add(p,pole,cos(theta))
     if(major)outline(each(n,u=>add(sect,circle(axes[0],axes[1],TAU*u),sin(theta))),spectral,1)
     if(major)for(const a of axes)for(const sign of [1,-1]){
       const c=add(sect,a,sign*sin(theta))
       sub(c,size*.098,time*5);mark(project(c),min(1.8,size*S*.23),'#f6fbff')
     }
   }
   function hairline(p,radius,color='#eef6ff',size=1.95){
     sub(p,radius*pearls,t)
     mark(project(p),size,color)
   }
   // The detail glyphs are labels. The orbital radius of a physical trio
   // is always one third, independent of glyph size and viewport.
   const root=clamp(level),flat=clamp(level-1),draw=clamp(level-2),walk=clamp(level-3),full=clamp(level-4)
   const u=ease(mod(depth,1)),layers=[1-u,3**(u-1),3**(u-2),3**(u-3),3**(u-4)*u]
   // Bring the next layer up to full scale while its parent rolls inward.
   // At an integer boundary the sequence is identical after reindexing.
   const clearSquare=seed&&planes===4?1-ease((level-2)*3):1
   const axisGrow=root*(1-draw)*clearSquare
   if(axisGrow)for(let j=0;j<3;j++){
     const a=mul(xyz[j],axisGrow*clamp(level-j))
     outline([a,mul(a,-1)],tones[j],1.05)
     mark(project(a),3.3*axisGrow,tones[j])
   }
   if(flat&&draw<1){
     const a=xyz.map(p=>mul(p,flat*(1-draw)*clearSquare))
     outline([...a,a[0]],'#eff6fc',1.1)
   }
   // A cross-section normal to Z is a square. Except at its endpoints
   // this construction is drawn during the passage from plane to flower.
   if(seed&&planes===4&&level>2&&level<3){
     const lift=sin(PI*(level-2)),arm=mul(xyz[2],lift)
     const tips=[xyz[0],xyz[1],mul(xyz[0],-1),mul(xyz[1],-1)]
     outline([...tips,tips[0]].map(a=>mul(a,lift)),'#c6d5de',1.05)
     outline([arm,mul(arm,-1)],'#9aaebd',1.05)
     for(let j=0;j<4;j++){
       const a=mul(circle(xyz[0],xyz[1],j*PI/4),lift*(j%2?Math.SQRT1_2:1))
       outline([a,mul(a,-1)],spectral,1.14)
     }
   }
   const clockCount=seed?g.N:N
   const crossAt=mod(Math.round(t*clockCount/N),clockCount)
   const active=seed?g.zeros[0][0].r:r
   const path=(j,s)=>{
     if(seed){const e=g.records[j];return point(e.g,TAU*(s/N-e.zero/g.N))}
     return F.centre(j,mod(s,N),k,r,0,amount)
   }
   
   function guide(s){
     if(s<.0001)return
     for(let j=0;j<curves.length;j++){
       const growth=seed?clamp((level-2.5)*2*g.paths-j):1
       if(growth<=0)continue
       outline(curves[j].map(p=>mul(p,s*growth)),j===Math.floor(active/3)?'#a0acb6':'#586976',j===Math.floor(active/3)?.98:.73)
     }
   }
   const pts=seed||trio?null:F.frameAt(t,k,r,0,amount)
   function layerAt(L,prominence,bead){
     if(L<.0001)return
     if(bead>0)sub(O,L*bead,t,true)
     if(!trio){
       guide(L*draw*strings)
       const raw=walk*L,s=raw
       if(raw<.0001)return
       for(let j=0;j<3;j++)mark(project(mul(path(j,t),s)),min(2,s*S*.08)*(1-prominence),'#e9f0f5')
       if(prominence<.0001){
         return
       }
       const size=walk*prominence
       if(!seed&&show*full>.001){
         for(const i of F.labels){
           const x0=pts[i]
           if(!goldSet.has(i))mark(project(mul(x0,s)),size*show*full*(i<43?1.86:1.02),'#82949f','#000',.64)
           if(hybrid&&i!==W.gold(r))for(let j=0;j<3;j++){
             const child=add(x0,F.local(i,t,j))
             mark(project(mul(child,s)),size*show*full*.84,'#95a2b1','#000',.55)
           }
         }
       }
       if(strings*prominence>.001){
         const trace=each(192,v=>mul(path(active,t+(v-1)*N*strings*prominence),s))
         outline(trace,spectral,1.24)
       }
       for(let j=g.beads-1;j>=0;j--){
         const p=mul(path(j,t),s)
         if(j!==active)hairline(p,full*.043*raw*prominence,'#e8edf2',min(2.35,R/93)*size)
       }
       const anchor=mul(path(active,t),s)
       hairline(anchor,.094*raw*full*prominence,tones[0],4.7*size)
       if(hybrid){
         const id=W.gold(r)
         const relative=a=>partial?kicked.at(a):F.three.map(j=>F.local(id,a,j))
         const worldAt=(a,j)=>add(path(r,a),relative(a)[j])
         for(const j of F.three){
           if(strings*prominence>.001){
             const trace=each(360,v=>mul(worldAt(t+(v-1)*(partial?t:N)*strings*prominence,j),s))
             outline(trace,['#be915a','#5c96ac','#9076b3'][j],.83)
           }
           const p=mul(worldAt(t,j),s)
           outline([anchor,add(anchor,add(p,anchor,-1),prominence)],'#70818c',.7)
           hairline(p,.079*raw*prominence,tones[j],3.7*size)
         }
       }
   }else if(draw>.001){
     // Keep a true discontinuity at an external intervention. Never invent
     // a connecting trajectory across that jump.
     const now=t/N,at=gravity?kick/N:null
     const pos=h=>GravityTrio.sample(h,at)
     const past=now-strings,future=now+strings
     const pieces=at!==null&&at>=past&&at<=future?[[past,at,false],[at,future,true]]:[[past,future,true]]
     if(strings>.001)for(const [a,b,after] of pieces){
       const values=each(360,v=>after?pos(a+v*(b-a)):GravityTrio.sample(a+v*(b-a),null))
       for(const j of F.three)outline(values.map(row=>mul(row[j],draw*L)),['#bd8d57','#6aaec7','#9f89cc'][j],.98)
     }
     for(const j of F.three){
       const p=mul(pos(now)[j],draw*L)
       sub(p,.122*pearls*full*L,t+j*24,true)
       mark(project(p),4.2*walk*L,tones[j])
     }
   }
   }
   // At u→1 layer j+1 has exactly the coordinates, phase, orientation,
   // detail, and projection of layer j at u=0. No modulo jump in time.
   layerAt(layers[0],1-u,0)
   const interior=full*pearls
   layerAt(layers[1]*(interior+(1-interior)*u),u,(1-u)*interior)
   layerAt(layers[2]*interior,0,u*interior)
   layerAt(layers[3]*interior,0,0)
   layerAt(layers[4]*interior,0,0)
   mark([x,y],max(1.85,min(4.7,2+2.6*(1-full))), '#fff','#fff')
   const dial=clamp(level-4)
   if(dial>0){
     for(let j=0;j<clockCount;j++){
       const a=TAU*j/clockCount,long=j%(clockCount/6)===0
       stroke([polar(a,1-(long?.049:.016)*dial),polar(a)],long?'#e5e9ea':'#71818b',long?1:.7)
     }
     if(!seed&&!trio&&fold>0){
       for(let i=0;i<2;i++)stroke(each(96,v=>polar(PI*(v*(1+fold)+i*(1-fold)),.936-.041*i*fold)),i?'#4b4540':'#9b8060',.72)
     }
     mark(polar(phase),4.1*dial,'#89dbfa','#89dbfa')
     if(!seed&&!trio)mark(polar(phase*(1+fold),.936),3.4*dial,'#f8bd74','#000',1.2)
   }
   return {crossAt,active,clockCount}
 }
 return geometry
})()
