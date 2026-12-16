function draw(m,s,load,night=false){
 const paper=night?'#111111':'#fff',ink=night?'#eaeaea':'#222222',dim=night?'#888888':'#858585',light=night?'#444444':'#d4d4d4',red=night?'#ff6458':'#b1251f',gold=night?'#f8d22f':'#866700'
 const r=s.raw||{},i=s.slot,round=x=>Math.round(x*100)/100
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 function tag(name,props,inner=''){return '<'+name+' '+Object.entries(props).map(([k,v])=>k+'="'+(typeof v==='number'?round(v):v)+'"').join(' ')+'>'+inner+'</'+name+'>'}
 const path=(d,c=ink,w=1.5,f='none')=>tag('path',{d,fill:f,stroke:c,'stroke-width':w})
 const line=(x,y,a,b,c=ink,w=1.25)=>path('M'+[x,y]+'L'+[a,b],c,w)
 const dot=(cx,cy,r,c=ink,fill=c,w=1.4)=>tag('circle',{cx,cy,r,fill,stroke:c,'stroke-width':w})
 const box=(x,y,width,height,stroke=light,fill='none',w=1.3,rx=0)=>tag('rect',{x,y,width,height,rx,stroke,fill,'stroke-width':w})
 const label=(x,y,v,size=18,fill=ink,b=500)=>tag('text',{x,y:y+size*.34,'text-anchor':'middle','font-size':size,'font-weight':b,fill},esc(v))
 const group=(text,x,y,z=1)=>tag('g',{transform:'translate('+x+' '+y+') scale('+z+')'},text)
 const many=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
 const pos=(t,rad)=>[round(400+rad*Math.sin(t*Math.PI*2)),round(400-rad*Math.cos(t*Math.PI*2))]
 const tick=(t,a,b,c=ink,w=1.5)=>line(...pos(t,a),...pos(t,b),c,w)
 const targets=[],credits=new Set()
 const target=(x,y,delta,radius=22)=>targets.push({x:round(x),y:round(y),delta,radius})
 function art(k,x,y,w,c=ink,opacity=1){credits.add(k);return tag('g',{color:c,opacity},group(load(k),x-w/2,y-w/2,w/1024))}
 function number(n,x,y,z=1,c=ink){
  const q=Math.floor(n/5),p=n%5
  const marks=n===0?tag('ellipse',{cx:0,cy:0,rx:30,ry:14,fill:'none',stroke:c,'stroke-width':3}):many(q,j=>box(-44,21-j*18,88,11,c,c,1,5))+many(p,j=>dot((j-(p-1)/2)*22,25-q*18,7.8,c))
  return group(marks,x,y,z)
 }
 const mark=(x,y,on,r=7)=>on?dot(x,y,r+5,red,'none',2)+dot(x,y,r,red):dot(x,y,r,ink,paper,1.4)
 let body='',hint='',title=m.name+' · '+s.value
 if(m.shape==='leaf'){
  credits.add('multi')
  const l=r.julian,f=r.hijri,g=r.civil,h=r.hebrew
  const match=s.date==='1911-04-20'
  body=path('M169 54H631M169 155H631M400 156V316M169 317H631M169 324H631M169 378H631M400 378V640M169 640H631M169 647H631M169 734H631',ink,1.6)
  body+=label(285,112,'Julian calendar day',18)+label(515,112,'Tabular Hijri',24)+label(285,229,l.day,97)+label(515,229,f.day,97,red)
  body+=label(515,294,match?'Printed 21':f.month+' / '+f.year,18,match?gold:dim)
  body+=label(400,350,['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][Clock.mod(s.t+4,7)]+'   ·   '+g.year,23)
  body+=label(285,420,'Julian',21)+label(515,420,'Gregorian',21)
  body+=label(285,521,l.day,108)+label(515,521,g.day,108)
  body+=label(285,608,l.month+' / '+l.year,21)+label(515,608,g.month+' / '+g.year,21)
  body+=label(400,690,'Hebrew   ·   '+h.day+' / '+h.month+' / '+h.year,25)
  hint=match?'The leaf gives 21. The tabular month gives 20. Both readings are preserved.':'The arrangement follows the Thessaloniki leaf. Only 20 April 1911 compares directly with this source.'
 }else if(m.shape==='front'){
  body=art('fejervary',400,400,800,ink,.9)
  for(let [j,points] of Book.front.entries()){
   const a=points.map(([x,y])=>[25+x*.9375,25+y*.9375])
   let lengths=a.slice(1).map(([x,y],k)=>Math.hypot(x-a[k][0],y-a[k][1]))
   let len=lengths.reduce((a,b)=>a+b)
   if(j===Math.floor(i/13))body+=path('M'+a.join('L'),red,3)
   for(let k=0;k<13;k++){
    let d=len*k/12,n=0
    while(n<lengths.length-1&&d>lengths[n]){d-=lengths[n];n++}
    let [x,y]=a[n].map((q,b)=>q+(a[n+1][b]-q)*d/lengths[n])
    let slot=j*13+k
    target(x,y,slot-i,13)
    if(slot===i)body+=dot(x,y,11,paper,red,3)
    else if(j===Math.floor(i/13))body+=dot(x,y,4,red,paper)
   }
  }
  hint='Quarter '+(1+Math.floor(i/65))+' · group '+(1+Math.floor(i/13))+' · step '+(1+i%13)+'. The red guide interpolates between landmarks.'
 }else if(m.shape==='venus'||m.shape==='stations'||m.shape==='yuga'){
  const groups=m.shape==='venus'?[[236,90,250,8],5]:m.shape==='stations'?[[819],4]:[[8,6,4,2],1]
  const rows=groups[1],dist=m.period/rows
  let levels=m.shape==='yuga'?2:rows
  for(let j=0;j<levels;j++){
   let start=m.shape==='yuga'?0:j*dist,y=400+(j-(levels-1)/2)*110
   const segs=j&&m.shape==='yuga'?[5,5,5,5]:groups[0]
   let x=76
   for(let seg of segs){
    const width=648*seg/dist
    const on=i>=start&&i<start+seg
    body+=box(x,y-23,width,46,ink,paper)
    if(on)body+=line(x+width*(i-start+.5)/seg,y-32,x+width*(i-start+.5)/seg,y+32,red,3)
    body+=label(x+width/2,y+48,seg,16,on?red:dim)
    if(seg<=31)body+=many(seg-1,k=>line(x+width*(k+1)/seg,y+12,x+width*(k+1)/seg,y+22,dim))
    target(x+width/2,y,start-i,Math.min(38,width/2))
    x+=width;start+=seg
   }
  }
  hint=m.id==='venus'?'236 + 90 + 250 + 8 = 584. Step a whole period, or compare eight years.':m.id==='stations'?'Station '+(1+Math.floor(i/819))+' · day '+(1+i%819)+' of 819.':'Each tick represents 216,000 years in a 4,320,000-year count.'
 }else if(m.shape==='mansion'){
  const n=m.id==='nak'?27:28,p=m.period/n
  body+=dot(400,400,268,ink,'none')+dot(400,400,313,light,'none')
  for(let j=0;j<m.period;j++){
   const a=j/m.period
   body+=tick(a,j%p?276:213,313,j===i?red:ink,j===i?3:1.2)
   if(j%p===0)body+=label(...pos((j+p/2)/m.period,347),j/p+1,20)
   if(j===i)body+=dot(...pos((j+.5)/m.period,290),5,red)
   target(...pos((j+.5)/m.period,290),j-i,p===1?24:10)
  }
  body+=label(400,395,1+Math.floor(i/p),53,red)
  hint=p===1?'Ordinal stations only. The angle preserves order.':'Quarter '+(i%p+1)+' of mansion '+(1+Math.floor(i/p))+' · 3° 20′ per quarter.'
 }else if(m.shape==='stone'){

  const j=r.name-1
  body=art('sun',400,400,800)
  const sector=k=>{
   const a=-k/20,b=-(k+1)/20
   return 'M'+pos(a,174)+'L'+pos(a,207)+'A207 207 0 0 0 '+pos(b,207)+'L'+pos(b,174)+'A174 174 0 0 1 '+pos(a,174)+'Z'
  }
  body+=tag('g',{opacity:.7},many(20,k=>j===k?'':path(sector(k),'none',0,paper)))
  body+=tag('g',{opacity:.16},path(sector(j),'none',0,red))+path(sector(j),red,3)
  body+=tick(-(j+.5)/20,208,222,red,3)+dot(...pos(-(j+.5)/20,224),5,red)
  for(let k=0;k<20;k++)target(...pos(-(k+.5)/20,191),(k-j+20)%20,27)
  hint='From the top, count to the left. Step 20 days to see the same sign with another number.'
 }else if(m.shape==='signs'){
  body=number(r.month,400,61,1.2,red)+many(20,k=>{
   const x=174+k%4*151,y=162+Math.floor(k/4)*135,on=k+1===r.day
   target(x,y,k+1-r.day,62)
   return label(x,y,k+1,42,on?red:ink)+(on?line(x-42,y+62,x+42,y+62,red,2):'')
  })
  hint='The twenty positions are numbered here. Select one to move. The number above uses dots and bars.'
 }else if(m.shape==='months'){
  let no=0
  const rows=[[2,1,1],[1,3,1],[1,2,2],[2,1,1],[3,2],[2,3],[1,1,2]]
  rows.forEach((row,y)=>{
   let x=400-(row.reduce((a,b)=>a+b)*100+(row.length-1)*24)/2
   for(const len of row){
    no++
    for(let j=0;j<len;j++){
     let cx=x+50,cy=75+106*y
     body+=label(cx,cy,no,36,no===r.month?red:ink)
     target(cx,cy,20*(no-r.month)-r.day,48);x+=100
    }
    x+=24
   }
  })
  hint='Numbers indicate month positions. Select a group to visit its first day.'
 }else if(m.shape==='long'){
  body=many(5,j=>{
   const y=128+j*134,v=r.maya.digits[j],place=[144000,7200,360,20,1][j]
   return number(v,339,y,1.7,j===4?red:ink)+label(493,y,v,30)+label(604,y,'× '+place,18,dim)+line(188,y+65,660,y+65,light)
  })
  hint='Read down from the largest place. Each bar is five and each dot is one.'
 }else if(m.shape==='tika'){
  // Measured in the 640 px catalogue photograph, Horniman 2010.76.
  credits.add('tikaphoto')
  const pt=(a,b)=>[round(25+594*a/30-6*b/7+13*a*b/210),round(260-10*a/30+104*b/7)]
  const insets=[[35,281],[54,294],[74,310],[93,323],[113,338],[131,350],[134,264],[153,279],[172,292],[211,321],[231,335],[250,349],[252,261],[270,276],[290,290],[310,305],[331,318],[351,333],[371,347],[368,259],[409,288],[429,302],[449,317],[469,332],[490,345],[487,258],[508,271],[529,286],[571,315]]
  let a=path('M5 367 L12 244 C69 249 89 217 151 224 L148 215 Q176 229 203 216 C233 194 261 167 291 190 Q293 165 318 168 Q343 165 347 189 C380 156 413 214 456 217 Q481 220 483 201 L490 201 L486 217 C534 207 547 240 630 232 L638 356 Q638 376 618 373 L16 382 Q5 382 5 367 Z',ink,2)
  a+=many(31,j=>line(...pt(j,0),...pt(j,7),dim,.9))+many(8,j=>line(...pt(0,j),...pt(30,j),dim,.9))
  a+=insets.map(([x,y])=>dot(x,y,2.9,gold,gold,.5)).join('')
  let x=Math.floor(i/7),y=i%7
  a+=path('M'+[pt(x,y),pt(x+1,y),pt(x+1,y+1),pt(x,y+1)].join('L')+'Z',red,2,red)
  body=group(a,16,16,1.2)
  for(let n=0;n<210;n++){let p=pt(Math.floor(n/7)+.5,n%7+.5);target(16+p[0]*1.2,16+p[1]*1.2,n-i,11)}
  const series=[r.luang?1:0,r.dwiwara,r.triwara,r.caturwara,r.pancawara,r.sadwara,r.saptawara,r.asatawara,r.sangawara,r.dasawara]
  body+=many(10,j=>label(112+j*64,535,j+1,15,dim)+label(112+j*64,573,series[j],27,ink))
  hint='Gold marks selected visible inlays. Below, the ten simultaneous counts. The first is a flag and the tenth can be zero.'
 }else if(m.shape==='pairs'){
  let a=m.id==='akan'?6:10,b=m.id==='akan'?7:12,n=m.id==='akan'?42:60
  const dx=628/(b-1),dy=555/(a-1)
  for(let j=0;j<a*b;j++){
   let col=j%b,row=Math.floor(j/b),x=110+col*dx,y=145+row*dy
   if(!col)body+=label(53,y,row+1,18,row===i%a?red:dim)
   if(!row)body+=label(x,88,col+1,18,col===i%b?red:dim)
   let p=0;while(p<n&&(p%a!==row||p%b!==col))p++
   if(p<n){body+=mark(x,y,p===i,12)+label(x,y,p+1,13,p===i?paper:ink);target(x,y,p-i,dx*.45)}
   else body+=line(x-4,y,x+4,y,light)
  }
  hint=n===60?'The dashes are unreachable pairs. Both indices always change together.':'Select a pair. The two cycles meet again in 42 days.'
 }else if(m.shape==='gaul'){
  let k=0
  for(let c=0;c<16;c++)for(let y=0;y<4;){
   const tall=(c===0||c===8)&&y===0,h=tall?2:1,x=24+47*c,top=147+y*128,H=128*h-4
   body+=box(x,top,44,H,k===i?red:dim,k===i?red:paper,1)+label(x+22,top+H/2,k+1,16,k===i?paper:ink)
   if(tall)body+=label(x+22,top+30,'+',22,k===i?paper:gold)
   target(x+22,top+H/2,k-i,24);k++;y+=h
  }
  hint='Read each column down. The two tall entries are the proposed inserted months.'
 }else if(m.shape==='spiral'){
  let turns=m.period===235?5:4,step=254/turns
  const p=t=>pos(t/m.period*turns,74+254*t/m.period)
  body=path('M'+Array.from({length:m.period*4+1},(_,j)=>p(j/4)).join('L'))
  for(let j=0;j<m.period;j++){target(...p(j),j-i,11);body+=tick(j/m.period*turns,74+254*j/m.period-step*.17,74+254*j/m.period+step*.17)}
  body+=line(400,400,...p(i),red,1.7)+dot(...p(i),7,red)+dot(400,400,6,red)
  hint=turns+' turns · '+m.period+' months. Pick a division to move the pointer.'
 }else if(m.shape==='stonework'){
  const active=new Set()
  for(const side of ['L','R']){
   let n=side==='L'?6:5
   if(i<n+7){active.add(side+(i<n?'1':'2')+'-'+Clock.pad(i<n?i+1:i-n+1));active.add(side+'3-'+Clock.pad(i+1))}
  }
  body=['L','R'].map((side,j)=>[6-j,7,13-j].map((n,g)=>many(n,k=>{const x=68+362*j+24*k,y=153+224*g;return line(x,y,x,y+60,active.has(side+(g+1)+'-'+Clock.pad(k+1))?red:ink,5)})).join('')).join('')
  hint='6 + 7 = 13 on the left. 5 + 7 = 12 on the right. Only the left has a thirteenth pair.'
 }else{
  const a=r.month,b=r.day,w=s.interval,season=m.shape==='season',id=m.id
  if(season||m.shape==='staves'||m.shape==='nineteen'){
   const extra=id==='xihuitl'?5:id==='sami'?0:id==='badi'||id==='badi-sky'?null:
    (id==='coptic'||id==='ethiopia'?5+Number(r.year%4===3):id==='french'?5+Number(r.yearLeap):5)
   const cols=id==='xihuitl'?18:id==='sami'?13:m.shape==='nineteen'?19:12
   const rows=id==='xihuitl'?20:id==='sami'?28:m.shape==='nineteen'?19:30
   let last=extra,cur=id==='sami'?i:(a===0?cols:a-1)*rows+b-1
   if(m.shape==='nineteen'){
    if(a===0)last=w.days.length
    else if(a===19)last=Clock.at(m,w.start-1).day
    else last=Clock.at(m,w.start+(19-a)*19+4).month===0?5:4
   }
   if(id==='french-sky'){
    const start=s.t-cur
    last=Clock.at(m,start+365).month===0?6:5
   }
   const dx=636/(cols-1),dy=566/(rows-1),step=rows===28?7:rows===19?19:10
   for(let j=0;j<cols;j++){
    const x=82+j*dx
    body+=label(x,66,j+1,17,j===Math.floor(cur/rows)?red:dim)
    for(let k=0;k<rows;k++){
     let y=112+k*dy,q=j*rows+k
     if(k&&k%step===0)body+=line(x-dx*.39,y-dy/2,x+dx*.39,y-dy/2,light)
     body+=mark(x,y,cur===q,cur===q?6.2:3.6)
     let delta=q-cur
     if(m.shape==='nineteen'){
      const offset=p=>p>=361?p-19:p>=342?p+last:p
      delta=offset(q)-offset(cur)
     }
     target(x,y,delta,dy*.62)
    }
   }
   for(let j=0;j<last;j++){
    let x=400+(j-(last-1)/2)*44
    body+=mark(x,743,cur===rows*cols+j,6)
    const base=m.shape==='nineteen'?a===19?342+last+b-1:a===0?342+b-1:cur:cur
    target(x,743,(m.shape==='nineteen'?342:rows*cols)+j-base,19)
   }
   hint=id==='sami'?'Each column groups four weeks. No modern date is attached.':m.shape==='nineteen'?'The lower row comes just before month nineteen.':'Read the columns down. The separate row holds '+last+' additional days.'
  }else if(m.shape==='week'){
   let iso=id==='iso',year=r.year
   const monday=y=>{const f=Clock.utc(y+'-01-04');return f-Clock.mod(f+3,7)}
   const start=iso?monday(year):(Chronology.IcelandicCalendar.summer(year)-2440587.5)
   const end=iso?monday(year+1):Chronology.IcelandicCalendar.summer(year+1)-2440587.5
   const winter=iso?0:Chronology.IcelandicCalendar.winter(year)-2440587.5
   const n=end-start
   for(let j=0;j<n;j++){
    let block=j<182?0:1,col=Math.floor(j/7)-block*26
    let x=66+24.6*col,y=210+block*265+24*(j%7)
    if(!(j%7))body+=label(x,y-34,Math.floor(j/7)+1,13,dim)
    body+=dot(x,y,6,start+j===s.t?red:!iso&&start+j>=winter?gold:ink,start+j===s.t?red:paper)
    target(x,y,start+j-s.t,12)
   }
   hint=n/7+' weeks this year. '+(iso?'Each column begins on Monday.':'The colour changes at the start of winter.')
  }else if(m.shape==='olymp'){
   for(let j=0;j<4;j++){
    const x=175+150*j
    body+=dot(x,400,64,r.year===j+1?red:ink,paper)+label(x,400,j+1,40,j+1===r.year?red:ink)
   }
   hint='A year is one step here. The date follows the Julian year label.'
  }else if(m.shape==='grid'||m.shape==='roman'){
   const roman=m.shape==='roman',t=roman?r.julian.day:b,start=s.t-t+1
   const length=roman?new Date(Date.UTC(2000,r.julian.month,0)).getUTCDate()-(r.julian.month===2&&r.julian.year%4!==0?1:0):w.days.length
   const shift=Clock.mod(start+3,7)
   body+=many(7,j=>label(115+j*95,130,['M','T','W','T','F','S','S'][j],18,dim))
   for(let n=0;n<length;n++){
    let x=115+95*((n+shift)%7),y=222+89*Math.floor((n+shift)/7)
    if(n+1===t)body+=dot(x,y,31,red,red)
    body+=label(x,y,n+1,27,n+1===t?paper:ink)
    if(roman){
     const evt=Clock.at(m,start+n)
     body+=label(x,y+35,evt.count+['',' K',' N',' I'][evt.event]+(evt.leap?' bis':''),13,dim)
    }
    target(x,y,n+1-t,40)
   }
   hint=roman?'Inclusive count to the Kalends, Nones or Ides. This Monday-first grid is modern.':'A Monday-first comparison of the days in this month.'
  }else{
   // Intervals are consecutive civil days. The printed values are the date labels on those days.
   let n=w.days.length,sel=s.t-w.start
   let sun=m.shape==='sunyear',china=m.shape==='china'
   const radius=sun?255:266
   body+=dot(400,400,318,light,'none')+dot(400,400,202,light,'none')
   w.days.forEach((d,j)=>{
    const p=pos(j/n,radius),hot=j===sel,dup=j>0&&d===w.days[j-1]
    body+=tick((j-.5)/n,205,318,light)
    if(hot)body+=dot(...p,21,red)
    body+=label(...p,d,22,hot?paper:ink)
    if(dup)body+=dot(...pos(j/n,300),3,red)
    target(...p,j-sel,26)
   })
   if(sun||china){
    body+=many(12,j=>tick(j/12,333,359,j+1===a?red:ink,j+1===a?3:1.6)+label(...pos(j/12,377),j+1,16,j+1===a?red:dim))
   }else{
    for(let j=0;j<n;j++)body+=tick(j/n,318,j===sel?359:335,j===sel?red:dim,j===sel?3:1.3)
   }
   if(china){
    const y=Clock.mod(r.year-1984,60)
    body+=many(10,j=>mark(...pos(j/10,104),j===y%10,5))
    body+=many(12,j=>mark(...pos(j/12,160),j===y%12,6))
    body+=label(400,400,r.animal,25)
   }else{
    body+=label(400,363,r.monthLeap?'LEAP MONTH':'MONTH',15,dim)+label(400,425,a,64,ink)
   }
   hint=n+' civil days in this month. '+(china?'The inner counts track the ten stems and twelve branches.':sun?'The twelve outer ticks mark months.':'Read clockwise from the top. A dot above a date means it repeats.')
  }
 }
 const refs=[...credits].map(k=>{let a=Book.art[k];return {id:k,author:a.credit,source:a.pageURL,rights:a.rights,sourceSHA256:a.origin}})
 const meta={study:m.id,method:m.method,state:s,detail:m.rule,limit:m.limit,plates:refs}
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" role="img" font-family="Raleway, sans-serif" stroke-linecap="round" stroke-linejoin="round"><title>'+esc(title)+'</title><desc>'+esc(hint+' '+m.limit)+'</desc><metadata>'+esc(JSON.stringify(meta))+'</metadata>'+box(0,0,800,800,'none',paper)+body+'</svg>'
 return {svg,hint,targets}
}
