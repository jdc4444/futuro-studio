'use strict';
const el=id=>document.getElementById(id);
const NS='http://www.w3.org/2000/svg';
const svg=(tag,attrs={})=>{
  const n=document.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  return n;
};
const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
const button=(text,fn)=>{const b=node('button',text);b.type='button';b.onclick=fn;return b;};
const modes=[
  ['source','Source','Colour preview in the coordinates of the printed page.'],
  ['ink','Ink','Three contrast bands retain the outlines. Select a component on the page to inspect or export it.'],
  ['fine','12 × 12','Each connected form is centred in a square. The four tones record the fraction of each cell covered by ink.'],
  ['broad','4 × 4','An occupied cell records any ink within it. Select a form to find pages with the same pattern.'],
  ['type','Type','Recognized text in standardized type. Select a line to see its reading and how it was obtained.'],
  ['units','Units','The reader outputs placed signs. Open a unit to inspect its parts and follow it back to this page.'],
  ['signs','Signs','Source-identified signs appear in place. Optional image-classifier suggestions use a separate register.']
];
let openingLocal=false;
let book,manifest,library,search=[],number=1,mode='ink',active,loadSerial=0,bookSerial=0,showGuesses=false;
let displayUrl='',broadIndex,exactIndexes=new Map();
const pageKey=n=>String(n).padStart(4,'0');
const textOf=p=>p.reading.lines.map(l=>l.text).join('\n');
const fail=err=>{el('feedback').textContent=err.message || String(err);};
const on=(id,action)=>el(id).addEventListener('click',()=>Promise.resolve().then(action).catch(fail));
function safeLink(url,text){
  try{const u=new URL(url);if(u.protocol==='https:'){const a=node('a',text);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;}}catch{}
  return node('span',text);
}
const docSvg=s=>new DOMParser().parseFromString(s,'image/svg+xml');
const serial=n=>new XMLSerializer().serializeToString(n);
function xmlRoot(vb=[0,0,792,612]){
  return svg('svg',{viewBox:vb.join(' '),width:vb[2],height:vb[3],color:'#182226'});
}
function svgUrl(text){return URL.createObjectURL(new Blob([text],{type:'image/svg+xml'}));}
function replaceUrl(previous,next){if(previous)URL.revokeObjectURL(previous);return next;}
function makeDownload(name,blob){const a=node('a',name);const url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function layerButtons(){
  el('layers').replaceChildren(...modes.map(([key,title])=>{
    const b=button(title,()=>{mode=key;paint();});b.setAttribute('aria-pressed',key===mode);return b;
  }));
}
function parseGeometry(source,metrics,families){
  const xml=docSvg(source), defs=[...xml.querySelectorAll('defs > path[data-box]')];
  if(defs.length!==families.definitions.length)throw Error('Outline and family tables disagree.');
  const byId=new Map();
  for(const [i,path] of defs.entries()){
    const [w,h]=path.getAttribute('data-box').split(' ').map(Number);
    const index=families.definitions[i], family=families.palette[index];
    byId.set(path.id,{id:path.id,w,h,area:Number(path.getAttribute('data-area')),path:path.getAttribute('d'),family});
  }
  const scale=metrics.samplesPerPoint, origin=metrics.gridOrigin;
  const placed=[...xml.querySelectorAll('#ink use')].map(use=>{
    const key=(use.getAttribute('href') || '').slice(1),def=byId.get(key);
    if(!def)throw Error('Placed outline missing from this page.');
    const x=(Number(use.getAttribute('x'))+origin[0])/scale,y=(Number(use.getAttribute('y'))+origin[1])/scale;
    const w=def.w/scale,h=def.h/scale;
    return {def,x,y,w,h,box:[x,y,x+w,y+h]};
  });
  return {byId,placed,field:xml.getElementById('source-field')};
}
const cellCache=new Map();
function cells(code){
  if(cellCache.has(code))return cellCache.get(code);
  if(!/^f[0-9a-f]{72}$/.test(code))throw Error('Unknown shape family encoding.');
  const fine=new Uint8Array(144),broad=new Uint8Array(16);let j=0;
  for(const c of code.slice(1)){const n=parseInt(c,16);fine[j++]=n>>2;fine[j++]=n&3;}
  for(let i=0;i<144;i++)if(fine[i])broad[Math.floor(i/36)*4+Math.floor((i%12)/3)]=3;
  let b=0;for(const value of broad)b=(b<<1)+(value>0?1:0);
  const result={fine,broad,broadId:b.toString(16).padStart(4,'0')};
  if(cellCache.size>12000)cellCache.clear();cellCache.set(code,result);return result;
}
function pattern(code,coarse){
  const values=cells(code)[coarse?'broad':'fine'],n=coarse?4:12;
  const paths=['','','',''];
  for(let y=0;y<n;y++){
    for(let x=0;x<n;){const start=x,v=values[y*n+x];while(x<n && values[y*n+x]===v)x++;if(v)paths[v]+='M'+start+' '+y+'h'+(x-start)+'v1h-'+(x-start)+'z';}
  }
  const group=svg('g');['','#abb2b5','#6a7479','#182226'].forEach((fill,i)=>{if(paths[i])group.append(svg('path',{fill,d:paths[i]}));});
  return group;
}
function familyPage(coarse=mode==='broad'){
  const n=coarse?4:12,root=xmlRoot(),defs=svg('defs');root.append(defs);
  if(active.geo.field)root.append(active.geo.field.cloneNode(true));
  const ids=new Map();
  for(const o of active.geo.placed){
    const code=o.def.family,signature=coarse?cells(code).broadId:code;
    if(!ids.has(signature)){
      const id='m'+ids.size, g=pattern(code,coarse);g.id=id;defs.append(g);ids.set(signature,id);
    }
    const side=Math.max(o.w,o.h),left=o.x+(o.w-side)/2,top=o.y+(o.h-side)/2;
    root.append(svg('use',{href:'#'+ids.get(signature),transform:'translate('+left+' '+top+') scale('+side/n+')'}));
  }
  return serial(root);
}
// Accept only geometric artwork from an imported edition when exporting composed signs.
const markTags=new Set(['path','g','rect','circle','ellipse','line','polyline','polygon']);
const markAttrs=new Set(['d','fill','fill-rule','stroke','stroke-width','stroke-linejoin','stroke-linecap','stroke-dasharray','transform','x','y','width','height','cx','cy','r','rx','ry','x1','y1','x2','y2','points']);
function cleanMark(raw){
  const parsed=docSvg('<svg xmlns="'+NS+'">'+raw+'</svg>');
  function copy(n){
    if(!markTags.has(n.localName))return null;
    const result=svg(n.localName);
    for(const a of n.attributes){
      if(!markAttrs.has(a.name) || /url\s*\(|[<>]/i.test(a.value))continue;
      result.setAttribute(a.name,a.value);
    }
    for(const ch of n.children){const c=copy(ch);if(c)result.append(c);}return result;
  }
  const g=svg('g');for(const ch of parsed.documentElement.children){const c=copy(ch);if(c)g.append(c);}return g;
}
function markGraphic(key,box,rotation=0,flipY=false,definitions=library){
  const d=definitions[key];if(!d || !Array.isArray(d.viewBox))return svg('g');
  const [x,y,right,bottom]=box,cx=(x+right)/2,cy=(y+bottom)/2;
  const g=svg('g',{transform:'rotate('+Number(rotation||0)+' '+cx+' '+cy+')'});
  const frame=svg('svg',{x,y,width:right-x,height:bottom-y,viewBox:d.viewBox.join(' '),overflow:'visible'});
  if(d.kind==='hexagram'||d.kind==='measured trigram')frame.setAttribute('preserveAspectRatio','none');
  frame.append(cleanMark(d.ink));
  if(flipY){const flipped=svg('g',{transform:'translate(0 '+(2*cy)+') scale(1 -1)'});flipped.append(frame);g.append(flipped);}else g.append(frame);return g;
}
function guessBox(r){
  const [l,t,x,y]=r.box,side=Math.min((x-l)*.72,(y-t)*.72,90),cx=(x+l)/2,cy=(y+t)/2;
  return [cx-side/2,cy-side/2,cx+side/2,cy+side/2];
}
function signsPage(){
  const root=xmlRoot();
  if(showGuesses)for(const r of active.data.concepts.regions){
    if(!r.suggestion)continue;
    const g=svg('g',{color:'#326b81'});g.append(markGraphic(r.suggestion,guessBox(r)));root.append(g);
  }
  for(const m of active.data.concepts.reviewed)root.append(markGraphic(m.id,m.box,m.rotation,m.flipY));
  return serial(root);
}
function linkedSourceBox(){
  const loc=new URLSearchParams(location.hash.slice(1));
  if(mode!=='source'||Number(loc.get('page'))!==number||!loc.has('box'))return null;
  const values=loc.get('box').split(',').map(Number);
  if(values.length!==4 || !values.every(Number.isFinite))return null;
  const [x,y,r,b]=values;
  return x>=0 && y>=0 && r>x && b>y && r<=792 && b<=612 ? values : null;
}
function paint(){
  if(!active)return;
  const sourceBox=linkedSourceBox();
  if(location.protocol!=='file:' && !manifest.demo)history.replaceState(null,'','#page='+number+'&lens='+mode+(sourceBox?'&box='+sourceBox.join(','):''));
  layerButtons();el('selection').replaceChildren();el('inspect').hidden=true;
  const note=modes.find(m=>m[0]===mode)[2];el('layerNote').textContent=note;
  if(mode==='signs' && !active.data.concepts.reviewed.length && !showGuesses) el('layerNote').textContent='No source-identified sign is registered on this page. Ink and shape families are available for every visible component.';
  let content=null,url;
  if(mode==='source')url=active.sourceUrl;
  else if(mode==='ink')content=active.ink;
  else if(mode==='type')content=active.type;
  else if(mode==='units'&&!active.data.concepts.reviewed.length){
    if(!active.familySVG.broad)active.familySVG.broad=familyPage(true);
    content=active.familySVG.broad;
    el('layerNote').textContent='This page has no source-identified sign in the register. The reader shows its measured 4 × 4 families; any transcribed lines are units below.';
  }else if(mode==='signs'||mode==='units')content=signsPage();
  else {if(!active.familySVG[mode])active.familySVG[mode]=familyPage();content=active.familySVG[mode];}
  displayUrl=replaceUrl(displayUrl,content?svgUrl(content):'');
  url=url||displayUrl;
  el('drawing').src=url;el('drawing').alt=manifest.title+', page '+number+', '+mode;
  el('export').href=url;el('export').download='page-'+pageKey(number)+'-'+mode+(mode==='source'?'.webp':'.svg');
  el('opacity').disabled=mode==='source';updateOverlay();
  el('number').value=number;el('prev').disabled=number===1;el('next').disabled=number===manifest.count;
  el('feedback').textContent='';syncUnits();
  if(sourceBox){const info=panel(sourceBox);info.append(node('p','Registered source image in this region.'));}
}
function updateOverlay(){
  const opacity=Number(el('opacity').value)/100;
  el('overlay').hidden=mode==='source'||!opacity;
  el('overlay').style.opacity=String(opacity);
}
function outline(box){
  const [x,y,r,b]=box;
  el('selection').replaceChildren(svg('rect',{x,y,width:Math.max(.6,r-x),height:Math.max(.6,b-y),fill:'none',stroke:'#00789f','stroke-width':'1.35','vector-effect':'non-scaling-stroke'}));
}
function panel(box){outline(box);el('inspect').hidden=false;const p=el('inspection');p.replaceChildren();return p;}
function seeSign(m){
  const d=library[m.id],p=panel(m.box);
  if(m.unit)p.append(button('Read as a unit',()=>{mode='units';unitFocus=m.unit;paint();}));
  p.append(node('p',d.title),node('small',m.note));
  if(d.source?.url)p.append(document.createElement('br'),safeLink(d.source.url,d.source.credit||'Cited source'));
  const out=xmlRoot(d.viewBox);out.append(svg('title'));out.firstElementChild.textContent=d.title;out.append(cleanMark(d.ink));
  const desc=svg('desc');desc.textContent=[m.note,d.source?.credit,d.source?.url,d.source?.license].filter(Boolean).join(' · ');out.insertBefore(desc,out.children[1]);
  p.append(document.createElement('br'),button('Save sign SVG',()=>makeDownload(m.id+'.svg',new Blob([serial(out)],{type:'image/svg+xml'}))));
}
function seeRegion(r){
  const p=panel(r.box),d=library[r.suggestion];
  p.append(node('p',d?d.title:'Image region'),node('small',r.kind+' · classifier suggestions'));
  p.append(node('p',r.labels.map(l=>l.name.replaceAll('_',' ')+' '+Math.round(l.confidence*100)+'%').join(' · ') || 'No class above the recording threshold.'));
}
function seeLine(l){
  const p=panel(l.box);
  p.append(node('p',l.text),node('small',l.method==='source-verified'?'Source-reviewed reading':'OCR confidence '+Math.round(100*l.confidence)+'%'));
}
function resultPages(items,title,label,pageOf){
  const target=el('results'),size=40;
  function draw(start){
    const end=Math.min(start+size,items.length);
    target.replaceChildren(node('small',title+' · '+items.length+' pages'+(items.length>size?' · '+(start+1)+'–'+end:'')));
    const nav=document.createElement('div');
    if(start>0)nav.append(button('← Earlier matches',()=>draw(start-size)));
    if(end<items.length)nav.append(button('More matches →',()=>draw(end)));
    if(nav.children.length)target.append(nav);
    for(const item of items.slice(start,end))target.append(button(label(item),()=>go(pageOf(item)).catch(fail)));
    target.scrollTop=0;
  }
  draw(0);
}
function matchesList(pages,title){
  resultPages(pages,title,n=>'Page '+n,n=>n);
}
async function related(o,broad){
  const current=book;let hits;
  if(broad){
    if(!broadIndex)broadIndex=await current.json('recurrence/broad.json');hits=broadIndex[cells(o.def.family).broadId]||[number];
  }else{
    const id=o.def.id.slice(1),prefix=id.slice(0,2);
    if(!exactIndexes.has(prefix))exactIndexes.set(prefix,await current.json('recurrence/exact/'+prefix+'.json'));
    hits=exactIndexes.get(prefix)[id]||[number];
  }
  if(current===book)matchesList(hits,broad?'Same broad family':'Same exact outline');
}
function seeComponent(o){
  const p=panel(o.box),fine=xmlRoot([0,0,12,12]),broad=xmlRoot([0,0,4,4]),exact=xmlRoot([0,0,o.def.w,o.def.h]);
  fine.append(pattern(o.def.family,false));broad.append(pattern(o.def.family,true));
  exact.append(svg('path',{d:o.def.path,'fill-rule':'evenodd'}));
  p.append(exact,fine,broad,node('p',o.def.w+' × '+o.def.h+' sampled cells · '+o.def.area+' ink cells'));
  p.append(node('small','Exact '+o.def.id.slice(1,13)+' · broad '+cells(o.def.family).broadId));
  const b=button('Save exact SVG',()=>makeDownload(o.def.id+'.svg',new Blob([serial(exact)],{type:'image/svg+xml'})));
  const i=active.geo.placed.indexOf(o);
  const prev=button('← Previous form',()=>seeComponent(active.geo.placed[i-1]));prev.disabled=i===0;
  const next=button('Next form →',()=>seeComponent(active.geo.placed[i+1]));next.disabled=i===active.geo.placed.length-1;
  p.append(document.createElement('br'),prev,next,document.createElement('br'),b,button('Exact occurrences',()=>related(o,false).catch(fail)),button('Broad family pages',()=>related(o,true).catch(fail)));
}
const hit=(b,x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
const area=b=>(b[2]-b[0])*(b[3]-b[1]);
el('sheet').onclick=e=>{
  if(!active)return;
  const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)*792/r.width,y=(e.clientY-r.top)*612/r.height;
  if(mode==='units'){unitAt(x,y);return;}
  if(mode==='signs'){
    const m=active.data.concepts.reviewed.find(r=>hit(r.box,x,y));if(m){seeSign(m);return;}
    if(showGuesses){const reg=active.data.concepts.regions.filter(r=>r.suggestion&&hit(r.box,x,y)).sort((a,b)=>area(a.box)-area(b.box))[0];if(reg){seeRegion(reg);return;}}
  }
  if(mode==='type'){const l=active.data.reading.lines.find(r=>hit(r.box,x,y));if(l){seeLine(l);return;}}
  const o=active.geo.placed.filter(r=>hit(r.box,x,y)).sort((a,b)=>area(a.box)-area(b.box))[0];
  if(o)seeComponent(o);
};
function pageInfo(){
  const d=active.data,c=d.concepts,lines=d.reading.lines;
  el('stats').textContent=[d.studio?'Studio p. '+d.studio:manifest.demo?'Public source study':'Drive-only repeat',
    d.geometry.primaryComponents.toLocaleString()+(d.geometry.primaryComponents===1?' component':' components'),lines.length+(lines.length===1?' reading line':' reading lines')].join(' · ');
  const seen=el('seen');seen.replaceChildren();
  if(active.geo.placed.length){const pick=button('Inspect first component',()=>{mode='ink';paint();seeComponent(active.geo.placed[0]);});seen.append(pick);}
  for(const m of c.reviewed)seen.append(button(library[m.id].title,()=>{mode='signs';paint();seeSign(m);}));
  for(const r of d.registrations||[])seen.append(safeLink(r.url,r.title+' ↗'),document.createElement('br'));
  const guesses=c.regions.filter(r=>r.suggestion);
  if(guesses.length){
    const label=node('label',''),check=document.createElement('input');check.type='checkbox';check.checked=showGuesses;
    label.append(check,document.createTextNode('Show '+guesses.length+(guesses.length===1?' image suggestion':' image suggestions')));seen.append(label);
    check.onchange=()=>{showGuesses=check.checked;mode='signs';paint();};
    for(const r of guesses)seen.append(button(library[r.suggestion].title+' · '+Math.round(r.score*100)+'%',()=>{showGuesses=true;check.checked=true;mode='signs';paint();seeRegion(r);}));
  }
  const reading=el('reading');reading.replaceChildren();
  const info=d.reading.transport;
  if(info)reading.append(node('small',info.mode+' packet · '+info.bytes+' bytes for '+info.rawBytes+' UTF-8 bytes'));
  for(const match of d.reading.lexicalStationCandidates||[]){
    const line=lines[match.line];
    const mark=button('Literal match · '+match.station+' · line '+(match.line+1),()=>{mode='type';paint();if(line)seeLine(line);});reading.append(mark);
  }
  if(!lines.length)reading.append(node('p','No line was transcribed on this page.'));
  for(const l of lines){
    const line=button(l.text,()=>{mode='type';paint();seeLine(l);});line.dir='auto';reading.append(line);
  }
  for(const r of d.errata||[]){const change=button('Source correction · '+r.before+' → '+r.after,()=>{mode='source';paint();panel(r.box).append(node('p',r.before+' → '+r.after),node('small',r.note));});reading.append(change);}
  const source=d.reading.source;
  if(source?.citation && /^https:/.test(source.citation))reading.append(safeLink(source.citation,'Transcription source ↗'));
  for(const value of [source?.description,source?.note,d.reading.inspection?.note])if(typeof value==='string')reading.append(node('small',value));
}
window.daoFrames=()=>manifest?.count ? {
  count:manifest.count,index:number-1,label:i=>'Page '+(i+1),seek:i=>go(i+1)
}:null;
async function go(n){
  if(!manifest||!Number.isInteger(n)||n<1||n>manifest.count){if(manifest)el('number').value=number;return;}
  const serial=++loadSerial, key=pageKey(n),current=book;
  el('feedback').textContent='Opening page '+n+'…';
  const [ink,type,data,families,source]=await Promise.all([current.text('ink/'+key+'.svg'),current.text('type/'+key+'.svg'),current.json('page/'+key+'.json'),current.json('families/'+key+'.json'),current.blob('source/'+key+'.webp','image/webp')]);
  if(serial!==loadSerial||current!==book)return;
  const geo=parseGeometry(ink,data.geometry,families);
  if(active?.sourceUrl)URL.revokeObjectURL(active.sourceUrl);
  unitFocus=null;active={ink,type,data,geo,familySVG:{},sourceUrl:URL.createObjectURL(source)};
  el('overlay').src=active.sourceUrl;number=n;
  pageInfo();paint();
}
function searchBook(){
  const q=el('query').value.trim().toLocaleLowerCase(),root=el('results');root.replaceChildren();
  if(!q)return;
  const found=[];
  search.forEach((line,i)=>{const at=line.toLocaleLowerCase().indexOf(q);if(at>=0||String(i+1)===q)found.push([i+1,at<0?'':line.slice(Math.max(0,at-12),at+55).replace(/\s+/g,' ')]);});
  resultPages(found,'Search matches',([n,s])=>n+' · '+s,([n])=>n);
}
async function openBook(file){
  const id=++bookSerial;
  const next=file instanceof Blob?await SymbolArchive.open(file):file;
  const [m,s,j]=await Promise.all([next.json('manifest.json'),next.json('symbols.json'),next.json('search.json')]);
  if(m.schema!=='futuro.symbol-edition/1'||!Number.isInteger(m.count)||m.count<1||j.length!==m.count)throw Error('This file is not a Futuro symbol edition.');
  if(id!==bookSerial)return;
  loadSerial++;book=next;manifest=m;library=s;search=j;broadIndex=null;exactIndexes.clear();
  el('editionName').textContent=m.title;el('editionScope').textContent=m.scope;el('total').textContent=' / '+m.count.toLocaleString();
  el('number').max=m.count;el('query').value='';el('results').replaceChildren();
  el('landmarks').replaceChildren(...m.landmarks.map(o=>button(o.page+' · '+o.title,()=>go(o.page).catch(fail))));
  const options=new URLSearchParams(location.hash.slice(1));
  const linked=Number(new URLSearchParams(location.search).get('frame') || options.get('page')),lens=options.get('lens');
  if(!m.demo && modes.some(([key])=>key===lens))mode=lens;
  await go(linked>=1&&linked<=m.count?linked:m.start||1);
}
window.addEventListener('hashchange',()=>{
  if(!manifest || manifest.demo)return;
  const opt=new URLSearchParams(location.hash.slice(1)),next=Number(opt.get('page')),lens=opt.get('lens');
  if(modes.some(([key])=>key===lens))mode=lens;
  if(Number.isInteger(next)&&next>=1&&next<=manifest.count&&next!==number)go(next).catch(fail);
  else paint();
});
el('file').onchange=()=>{if(el('file').files[0]){openingLocal=true;openBook(el('file').files[0]).catch(fail);}};
el('number').onchange=()=>go(Number(el('number').value)).catch(fail);
el('opacity').oninput=updateOverlay;el('query').oninput=searchBook;on('prev',()=>go(number-1));on('next',()=>go(number+1));
layerButtons();
document.addEventListener('DOMContentLoaded',()=>{
if(location.protocol==='file:'){el('editionName').textContent='Local edition';el('feedback').textContent='Choose the edition ZIP to read it offline.';}
else if(document.querySelector('meta[name="local-edition"]')){
  const read=async path=>{const r=await fetch('../'+path);if(!r.ok)throw Error('Choose the edition ZIP to open it.');return r;};
  openBook({text:async p=>(await read(p)).text(),json:async p=>(await read(p)).json(),blob:async p=>(await read(p)).blob()}).catch(fail);
}
else fetch('./study.zip').then(r=>{if(!r.ok)throw Error('The study could not be opened. Choose a local edition.');return r.blob();}).then(file=>{if(!openingLocal)return openBook(file);}).catch(fail);
},{once:true});
