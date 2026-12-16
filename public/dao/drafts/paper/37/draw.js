'use strict'
const SevenView=(()=>{
 const G=Seven,{PI,cos,sin,abs,hypot,min,max}=Math,TAU=2*PI
 const zero=[0,0,0],all=n=>Array.from({length:n},(_,j)=>j)
 const base=G.run(),changed=G.run(.0001)
 const comparison=[G.run(0,17280,G.laws[0]),G.run(0,17280,G.laws[2])]
 const ratio=p=>hypot(...p[4])/hypot(...p[1])
 const ratios=t=>comparison.map(orbit=>ratio(orbit.sample(t)))
 const samples=all(1153).map(i=>base.sample(i/48))
 const upset=all(1153).map(i=>changed.sample(i/48))
 const changes=all(289).map(i=>ratios(i/12).map(v=>v-ratio(samples[i*4])))
 const torques=samples.slice(0,97).map(G.torque)
 const maxTorque=max(...torques.map(abs))*1.1
 const add=(p,q,s=1)=>[p[0]+s*q[0],p[1]+s*q[1],p[2]+s*q[2]]
 const mul=(p,s)=>[p[0]*s,p[1]*s,p[2]*s]
 const tone=['#ffca83','#8ee3ff','#d1aafd'],sub=['#bc8853','#598da4','#8b719f']
 const clamp=v=>min(1,max(0,v))
 const dist=t=>{const a=base.sample(t),b=changed.sample(t);return max(...a.map((p,j)=>hypot(...add(p,b[j],-1))))}
 const style=(mode)=>[
   {shift:0,others:1,links:0,focus:0,shock:0},
   {shift:0,others:0,links:1,focus:1,shock:0},
   {shift:1,others:0,links:1,focus:1,shock:0},
   {shift:1,others:1,links:0,focus:1,shock:0},
   {shift:0,others:1,links:1,focus:1,shock:0},
   {shift:0,others:1,links:0,focus:0,shock:1},
   {shift:0,others:1,links:0,focus:0,shock:0}
 ][mode]
 function setup(canvas){
   const ratio=min(devicePixelRatio||1,2),w=canvas.clientWidth,h=canvas.clientHeight
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
     canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   }
   const ctx=canvas.getContext('2d')
   ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h)
   ctx.lineCap='round';ctx.lineJoin='round'
   return {w,h,ctx}
 }
 function pen(ctx){
   function line(ps,c,w=.8){
     ctx.beginPath()
     for(let i=0;i<ps.length;i++){const p=ps[i];if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1])}
     ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
   }
   function dot([x,y],r,c,fill='#000',w=1){
     if(r<.03)return
     ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=fill;ctx.fill()
     ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
   }
   return {line,dot}
 }
 function render(canvas,box,state,preview=false){
   const {ctx}=setup(canvas),{line,dot}=pen(ctx)
   const {x,y,r}=box
   const {t,camera,mode,pair,shift,others,focus,links,shock,strings,pearls,level,perspective}=state
   const drawing=clamp(level-2),detail=clamp(level-3),children=clamp(level-4)
   const f=1/(1+shift*.405)
   const point=p=>{
     const [u,v,z]=camera.project(p)
     const [X,Y]=projectHomotopy(u,v,z,perspective)
     return [x+r*f*X,y-r*f*Y]
   }
   const guide=(ps,c,w)=>line(ps.map(point),c,w)
   const gradient=ctx.createLinearGradient(x-r,y-.55*r,x+r,y+.55*r)
   ;['#de224c','#f57018','#eebe18','#24bc60','#0eb2d6','#346ef0','#9c44ee'].forEach((v,k)=>gradient.addColorStop(k/6,v))
   const landmark=(p,size,col,phase)=>{
     const radius=children*pearls*size*.06
     if(radius>.0001&&!preview){
       // Two meridians and their moving section. These are glyphs.
       const a=TAU*phase/24
       for(let j=0;j<2;j++){
         const b=a+j*PI/2
         guide(all(33).map(i=>{
           const u=i*PI/16
           return add(p,[sin(u)*cos(b),cos(u),sin(u)*sin(b)],radius)
         }),col,.68)
       }
       guide(all(25).map(i=>{
         const u=i*PI/12
         return add(p,[cos(u)*sin(a),cos(a),sin(u)*sin(a)],radius)
       }),'#cbd9e3',.66)
     }
     dot(point(p),size*(preview?2:3.6),col,'#000',1.06)
   }
   const a=base.sample(t),b=changed.sample(t)
   const now=a.map((v,i)=>add(v,add(b[i],v,-1),shock))
   const selected=pair%3,index=3*selected+Math.floor(pair/3),inner=Math.floor(pair/3)
   if(level<3){
     const amount=clamp(level)*(1-drawing)
     guide([mul(now[selected+1],-amount),mul(now[selected+1],amount)],tone[0],1)
     const triangle=[1,2,3,1].map(i=>mul(now[i],amount*clamp(level-1)))
     guide(triangle,tone[1],1)
   }
   // Relative coordinates are vectors ending at y_j - lambda*x_i.
   // The physical starting point slides to zero as lambda increases.
   const end=(p,i,j)=>add(p[4+j],p[1+i],-shift)
   const start=(p,i)=>mul(p[i+1],1-shift)
   const density=preview?6:1
   const path=(fn,c,width,reveal)=>{
     const length=clamp(reveal)
     if(length<.0001)return
     const pts=[]
     const last=1152*length
     for(let k=0;k<last;k+=density)pts.push(fn(samples[k],k))
     pts.push(fn(base.sample(24*length),Math.round(last)))
     guide(pts,c,width)
   }
   if(drawing>0){
     const live=drawing*strings
     // Actual gravity traces on the physical side.
     if(shift<1){
       for(const i of [1,4]){
         path(p=>p[i],i===1?'#ba935e':'#72b9d3',1,live*(1-shift))
       }
       if(shock>0){
         // Enlarged residual attached to the unperturbed trajectory.
         for(let i=1;i<=6;i++)path((p,j)=>add(p[i],add(upset[j][i],p[i],-1),55),
           i===1?'#ff9865':'#8e6caa',i===1?1.24:.75,live*shock)
       }
     }
     // At full separation one track per class suffices. During transport
     // all nine move independently into their common three curves.
     const order=all(9).filter(i=>i!==index).concat(index)
     for(const ij of order){
       const i=Math.floor(ij/3),j=ij%3,k=(i+j)%3
       const w=ij===index?1:others
       const main=ij===index
       const collapsed=shift===1&&!main&&((i!==0)||k===(selected+inner)%3)
       if(shift>0&&!collapsed)path(p=>end(p,i,j),main?gradient:sub[k],main?1.38:1.02,live*shift*w)
       const P=start(now,i),Q=end(now,i,j)
       if(links*w>0){
         const linked=mode===4?G.event(Math.floor(t),i).b===j:main
         const weight=w*links*detail
         guide([P,add(P,add(Q,P,-1),weight)],linked?tone[k]:'#3d494f',linked?1.23:.58)
       }
     }
     if(shift<1){
       for(let i=0;i<3;i++){
         const w=detail*(i===selected?1:others)*(1-shift)
         landmark(start(now,i),w,tone[0],t+8*i)
         
       }
     }
     for(const ij of order){
       const i=Math.floor(ij/3),j=ij%3,k=(i+j)%3
       const q=end(now,i,j)
       const size=detail*(ij===index?1+.15*focus:others*(i===selected?1:shift))
       landmark(q,size,ij===index&&focus>.5?'#fff':shift<.5?tone[1]:tone[k],5*t+8*j)
     }
     if(shock>.001){
       for(let i=1;i<7;i++){
         const q=add(a[i],add(b[i],a[i],-1),55*shock)
         guide([a[i],q],'#bca4ce',.78)
         dot(point(q),2.2*shock,'#f5acb0')
       }
     }
   }
   dot(point(now[0]),preview?2.5:4.5,'#fff','#fff')
   return {anchor:point(end(now,selected,inner)),outer:point(start(now,selected)),center:point(now[0])}
 }
 function plot(canvas,t,mode,pair){
   const {w,h,ctx}=setup(canvas),{line,dot}=pen(ctx)
   const pad=7,H=h-2*pad
   if(mode===6){
     // Display the deviation in radius ratio from inverse-square gravity.
     const at=(t,u)=>[pad+(w-2*pad)*t/24,h/2-u*H/.0000015]
     line([at(0,0),at(24,0)],'#666')
     const ref=ratio(base.sample(t))
     for(const [j,val] of ratios(t).entries()){
       line(changes.map((d,i)=>at(i/12,d[j])),tone[1-j],1.1)
       dot(at(t,val-ref),2.6,tone[1-j])
     }
     return
   }
   if(mode===4){
     const j=G.event(Math.floor(t),pair%3)
     const s=G.clock(j.k,j.a,j.b),r=Math.min(w/9,h*.32),mid=h/2
     for(const [i,a] of [s.x,s.y].entries()){
       const x=(1.15+2.45*i)*r,at=angle=>[x+cos(angle)*r,mid-sin(angle)*r]
       line(all(65).map(u=>at(u*TAU/64)),'#5a6570',.86)
       line([[x,mid],at(a)],tone[i],1.3);dot(at(a),3,tone[i])
     }
     const left=5.35*r,span=w-left-pad
     const xy=(u,z)=>[left+span*u/2,mid-z/maxTorque*h*.36]
     line([xy(0,0),xy(2,0)],'#5a6570')
     line([xy(1,-maxTorque),xy(1,maxTorque)],'#3c4349')
     line(torques.map((z,i)=>xy(i/48,z)),tone[1],1.1)
     dot(xy(t%2,G.torque(base.sample(t))),2.7,tone[0])
     return
   }
   const val=(p,time)=>{
     if(mode===5)return dist(time)/.0024
     if(mode===0)return (hypot(...p[4])/hypot(...p[1])-1/3)/.00052
     return (hypot(...G.vector(p,pair%3,Math.floor(pair/3)))-.6)/.8
   }
   const pt=(time,v)=>[pad+time/24*(w-2*pad),h-pad-H*v]
   for(let j=0;j<=24;j+=6)line([pt(j,0),pt(j,1)],'#424950')
   line([pt(0,0),pt(24,0)],'#52595d')
   line(all(289).map(k=>pt(k/12,val(samples[k*4],k/12))),tone[1],1.17)
   const here=pt(t,val(base.sample(t),t))
   line([pt(t,0),here],tone[0]);dot(here,3.1,tone[0])
 }
 return {base,changed,dist,render,plot,style,ratios}
})()
