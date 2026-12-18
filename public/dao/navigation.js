// All three grids share a route resolver. Internal player controls stay local.
const url = new URL(location.href);
const revision = new URL(import.meta.url).search;
const clamp = (i, count) => Math.max(0, Math.min(count-1, Math.round(i)||0));
const nextPaint = () => new Promise(resolve=>requestAnimationFrame(resolve));
const labelTime = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function frames(win) {
  const api = win.daoFrames?.();
  if (api?.count) return api;
  const doc = win.document;
  const visible = el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
  const all = selector => [...doc.querySelectorAll(selector)].filter(visible);
  const video = doc.querySelector('video');
  if (video && Number.isFinite(video.duration) && visible(video)) {
    const stride = Math.max(1, Math.ceil(video.duration/120));
    return {count:Math.ceil(video.duration/stride), index:Math.floor(video.currentTime/stride),
      video:video.currentSrc, stride, label:i=>labelTime(i*stride),
      seek(i){ video.pause(); video.currentTime=i*stride; }};
  }
  const part=doc.querySelector('#paper34-choice');
  if(part?.options.length>1){
    return {count:part.options.length,index:part.selectedIndex,label:i=>part.options[i].text,
      seek(i){
        if(!visible(part))doc.querySelector('#paper34-separate').click();
        part.selectedIndex=i;part.dispatchEvent(new win.Event('change',{bubbles:true}));
      }};
  }
  const date = doc.querySelector('input[type=date]');
  if (date?.value && visible(date)) {
    const start = Date.parse(date.value);
    const day = i=>new Date(start+i*86400000).toISOString().slice(0,10);
    return {count:Math.min(260, date.max ? 1+(Date.parse(date.max)-start)/86400000 : 260),
      index:0,label:day,seek(i){date.value=day(i);date.dispatchEvent(new win.Event('change',{bubbles:true}))}};
  }
  const alternatives=({
    '/dao/sky-count/ember.html':['one','all','lost','reset'],
    '/dao/sky-count/difference.html':['two','three'],
  })[win.location.pathname];
  if(alternatives){
    const buttons=alternatives.map(id=>doc.getElementById(id));
    return {count:buttons.length,index:-1,label:i=>buttons[i].innerText,seek:i=>buttons[i].click()};
  }
  const choices = ['.panel-item','#rungNav button','button[aria-label^="Go to turn"]','#g-cards button','#g-page button','.projTab','button[data-rung]','button[data-mode]','button[data-view]','button[data-f]','button[data-v]','button[data-c]','button[data-n]','button[data-tab]','button[data-type]','button[data-k]','button[data-s]','button[data-idx]','.eucBtn','[data-map]','[data-preset]','[data-scene]','[data-stage]','[data-step]'];
  for (const selector of choices) {
    const buttons=all(selector).filter(b=>b.matches('button,[role=button]'));
    if (buttons.length>1) return {count:buttons.length,index:buttons.findIndex(b=>b.matches('.active,.on,[aria-pressed=true]')),
      label:i=>buttons[i].innerText.trim().split('\n')[0] || buttons[i].ariaLabel || 'View '+(i+1), seek:i=>buttons[i].click()};
  }
  // Restrict scrubbing to time, turn or construction controls. Camera,
  // lighting, speed and zoom sliders are not timelines.
  const sliders = all('input[type=range]');
  const slider = sliders.find(el=>/^(clock|scrub|time|time-scrub|turn|sunDial|epochSlider|kept-year|foldProgress|sl|slider|unfold|years|cw|phase|frame|progress|timeline|year|day|t|tickSlider|sliderEl|sliderA|rSlider|icSlider|mSlider|osDaySlider|daySlider|mdlExtra|sonaR|paper34-amount|shop-slider|epoch|epsRange|pullEl|ruleDial|strength|ha|slide|radSlider|pullSl|earthSl|presetSlider|calcSlider|stepsEl|curvEl|ringSlider|morph|inflate|pm|ang|hm|zm)$/i.test(el.id))
    || sliders.find(el=>!el.id && !el.ariaLabel && Number(el.max)>1 && Number(el.min)>=0)
    || sliders.find(el=>/frame|scrub|turn|year|step|progress|time/i.test(el.ariaLabel||''));
  if (slider) {
    const min=Number(slider.min),max=Number(slider.max||100),step=Number(slider.step)||1;
    const intervals=Math.round((max-min)/step);
    const sampled=intervals>360;
    const count=sampled?73:intervals+1;
    const value=i=>Number((min+(sampled?Math.round(i*intervals/72):i)*step).toFixed(5));
    const label = /year|epoch/i.test(slider.id)?'Year ':sampled?'':'Step ';
    return {count,sampled,index:Math.round((slider.value-min)/(max-min)*(count-1)),
      label:i=>sampled&&!label?Math.round(i/72*100)+'%':label+value(i),
      seek(i){
        const pause=all('button').find(b=>/^pause(?: (?:film|playback|animation|simulation))?$/i.test(b.ariaLabel||b.title||b.innerText.trim()));
        pause?.click();
        slider.value=value(i);
        for(const type of ['input','change']) slider.dispatchEvent(new win.Event(type,{bubbles:true}));
      }};
  }
  // Some notebooks use numbered buttons for successive constructions.
  const numbered=all('button').filter(b=>/^\d+([. ·)]|$)/.test(b.innerText.trim()) && !b.disabled);
  if(numbered.length>=3 && numbered.every(b=>b.parentElement===numbered[0].parentElement)){
    return {count:numbered.length,index:numbered.findIndex(b=>b.matches('.active,.on,[aria-pressed=true]')),
      label:i=>numbered[i].innerText.trim(),seek:i=>numbered[i].click()};
  }
  return {count:1,index:0,still:true,label:()=> 'Current view'};
}
function drawSource(canvas,source) {
  const w=source.videoWidth||source.width, h=source.videoHeight||source.height;
  if(!w||!h)return;
  const scale=Math.min(canvas.width/w,canvas.height/h);
  canvas.getContext('2d').drawImage(source,(canvas.width-w*scale)/2,(canvas.height-h*scale)/2,w*scale,h*scale);
}
// Never walk a visitor's running simulation to make thumbnails. Legacy
// players render into a separate, disposable document, one per open sheet.
function painter(api, root, item) {
  let media, copy, ready, disposed=false;
  function release(){ disposed=true; copy?.remove(); if(media){media.pause();media.removeAttribute('src');media.load()} }
  async function paint(i,canvas){
    if(disposed||!canvas.isConnected)return;
    if(api.poster){
      const img=new Image();
      img.src=api.poster(i);
      await img.decode();
      drawSource(canvas,img);return true;
    }
    if(api.paint){api.paint(i,canvas);return true}
    if(api.video){
      if(!media){
        media=document.createElement('video');media.muted=true;media.playsInline=true;
        ready=new Promise((resolve,reject)=>{media.onloadeddata=resolve;media.onerror=reject});
        media.src=api.video;
      }
      await ready;
      if(disposed)return;
      const t=i*(api.stride||1/24);
      if(Math.abs(t-media.currentTime)>.0001){
        await new Promise((resolve,reject)=>{media.onseeked=resolve;media.onerror=reject;media.currentTime=t});
      }
      drawSource(canvas,media);return true;
    }
    if(!copy){
      copy=document.createElement('iframe');
      copy.inert=true;copy.title='Frame rendering';copy.setAttribute('aria-hidden','true');
      ready=new Promise(resolve=>{copy.onload=resolve});
      copy.src=location.href;
      root.append(copy);
    }
    await ready;
    if(disposed)return;
    const win=copy.contentWindow, sub=frames(win);
    if(!sub.seek||i>=sub.count)return;
    sub.seek(i);
    await nextPaint();await nextPaint();
    if(disposed)return;
    const surface=[...win.document.querySelectorAll('canvas')].filter(c=>c.clientWidth && c.clientHeight)
      .sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
    if(!surface){
      const svg=[...win.document.querySelectorAll('svg')].filter(el=>el.clientWidth>96&&el.clientHeight>64)
        .sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
      if(!svg){
        const selected=win.document.querySelector('#scale .card:not(.tile) img, #page .card img');
        if(!selected)return;
        await selected.decode();drawSource(canvas,selected);return true;
      }
      const clone=svg.cloneNode(true);
      clone.setAttribute('width',svg.clientWidth);clone.setAttribute('height',svg.clientHeight);
      const live=[svg,...svg.querySelectorAll('*')];
      [clone,...clone.querySelectorAll('*')].forEach((el,k)=>{
        const css=win.getComputedStyle(live[k]);
        for(const prop of ['fill','stroke','stroke-width','color','font-size','opacity'])
          el.style.setProperty(prop,css.getPropertyValue(prop));
      });
      const img=new Image();
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));
      await img.decode();
      const ctx=canvas.getContext('2d');
      ctx.fillStyle=win.getComputedStyle(win.document.body).backgroundColor;
      if(ctx.fillStyle==='rgba(0, 0, 0, 0)')ctx.fillStyle='#f4f2ea';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      drawSource(canvas,img);return true;
    }
    drawSource(canvas,surface);
    const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    return pixels.some((v,k)=>k%4!==3&&v>50);
  }
  let queue=Promise.resolve();
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const el=entry.target;
      if(!entry.isIntersecting)continue;
      observer.unobserve(el);
      queue=queue.then(async()=>{
        if(disposed||!el.isConnected)return;
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=232;
        el.append(canvas);
        try {
          if(await paint(+el.dataset.i,canvas)) el.replaceChildren(canvas);
          else canvas.remove();
        }catch{canvas.remove()}
        await nextPaint();
      });
    }
  },{root:root.querySelector('main'),rootMargin:'120px'});
  return {observe:el=>observer.observe(el),close(){observer.disconnect();release()}};
}
const icons=[
  'M2 2h8v8H2z M14 2h8v8h-8z M2 14h8v8H2z M14 14h8v8h-8z',
  'M12 2 1 8l11 6 11-6z M2 12l10 6 10-6 M2 16l10 6 10-6',
  'M1 5h22v14H1z M6 5v14 M18 5v14 M1 10h5 M1 14h5 M18 10h5 M18 14h5'
];
const levels=['Studies','Variations','Frames'];
const buttons=levels.map((s,i)=>'<button data-level="'+s+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'+s+'</button>').join('');
const make=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  return el;
};
function path(u){return decodeURIComponent(u.pathname).replace(/index\.html$/,'')}
async function install(){
  const response=await fetch('/dao/navigation.json'+revision);
  if(!response.ok)throw Error('Dao catalog unavailable');
  const catalog=await response.json();
  const byId=new Map(catalog.map(x=>[x.id,x]));
  const covers=catalog.filter(x=>!x.parent);
  const editions=new Map(covers.map(x=>[x.id,[x]]));
  for(const item of catalog)if(item.parent)editions.get(item.parent).push(item);
  const candidates=catalog.map(item=>[item,new URL(item.href,location.href)]).filter(([,u])=>path(u)===path(url));
  function current(api){
    const u=new URL(location.href);
    if(api.native && !u.pathname.includes('/drafts/workshop'))return byId.get(api.native);
    const match=candidates.sort((a,b)=>b[1].search.length-a[1].search.length).find(([,v])=>v.hash===u.hash&&[...v.searchParams].every(([k,val])=>u.searchParams.get(k)===val));
    return (match||candidates.find(([,v])=>v.hash&&v.hash===u.hash)||candidates[0])?.[0]||covers[0];
  }
  if(path(url)==='/dao/watch/'){
    const movie=byId.get(url.searchParams.get('clip')),video=document.querySelector('video');
    if(movie?.film){
      document.title=document.querySelector('h1').textContent=movie.title;
      video.src=movie.film;video.poster=movie.image;
      if(!url.searchParams.has('frame'))video.play().catch(()=>{});
    }else document.querySelector('h1').textContent='Choose a film in Studies';
  }
  const host=make('dao-browser');
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<link rel="stylesheet" href="/dao/navigation.css'+revision+'">'+
    '<nav id="rail" aria-label="Browse Dao">'+buttons+'</nav>'+
    '<dialog aria-label="Dao gallery"><header><div><h1></h1><div id="hint" role="status"></div></div>'+
    '<button id="close" aria-label="Close gallery">×</button>'+
    '<div id="tools"><input type="search" placeholder="Find a study…" aria-label="Find a study or variation">'+
    '<a href="/dao/?index=1&plates=studies">Filters</a></div></header><main></main></dialog>';
  const $=s=>root.querySelector(s);
  const rail=$('#rail'),dialog=$('dialog'),main=$('main'),input=$('input');
  host.style.visibility='hidden';
  $('link').onload=()=>host.style.visibility='';
  // Sky and water-clock players use the native top layer. A bar outside
  // an open modal looks visible but is inert, even at maximum z-index.
  function placeRail(){
    const player=document.querySelector('#dome:modal,#waterClock:modal,#studio:modal');
    const parent=player || document.documentElement;
    if(host.parentElement!==parent)parent.append(host);
  }
  placeRail();
  const modalChanges=new MutationObserver(placeRail);
  for(const player of document.querySelectorAll('#dome,#waterClock,#studio')){
    modalChanges.observe(player,{attributes:true,attributeFilter:['open']});
  }
  const reserve='calc(45px + env(safe-area-inset-bottom))';
  const body=document.body;
  if(document.documentElement.scrollHeight<=innerHeight+2 || getComputedStyle(body).overflowY==='hidden' || getComputedStyle(document.documentElement).overflowY==='hidden'){
    body.style.setProperty('height','calc(100dvh - '+reserve+')','important');
    body.style.setProperty('contain','layout','important');
    for (const node of body.querySelectorAll('#dome,#studio,#waterClock')){
      node.style.setProperty('max-height','calc(100dvh - '+reserve+')','important');
    }
  }else body.style.paddingBottom=reserve;
  dispatchEvent(new Event('resize'));
  function liftDock(){
    for(const dock of document.querySelectorAll('#controls,.dock,#dock,#bar,#bottom')){
      const rect=dock.getBoundingClientRect();
      if(getComputedStyle(dock).position==='fixed'&&rect.height<innerHeight/2&&rect.bottom>innerHeight-44&&rect.top<innerHeight){
        dock.style.translate='0 calc(-1 * '+reserve+')';
      }
    }
  }
  requestAnimationFrame(liftDock);
  let level, art, active, api, cover, returnToRail;
  dialog.addEventListener('close',()=>{if(!dialog.open){art?.close();main.replaceChildren()}});
  function hide(){
    art?.close();
    dialog.close();
    dialog.before(rail);
    for(const b of rail.children)b.removeAttribute('aria-pressed');
    if(returnToRail)rail.querySelector('[data-level="'+level+'"]').focus({preventScroll:true});
    const u=new URL(location.href);
    if(u.searchParams.get('index')==='1'&&!u.searchParams.has('plates')){
      u.searchParams.delete('index');history.replaceState(history.state,'',u);
    }
  }
  function seek(i) {
    hide();
    api.seek(i);
    const u=new URL(location.href);
    u.searchParams.set('frame',i+1);
    history.replaceState(history.state,'',u);
  }
  function grid(items,heading){
    if(!items.length)return;
    if(heading)main.append(make('h2',heading+' · '+items.length));
    const wrap=make('div',null,'grid');
    for(const x of items){
      const link=make('a',null,'tile');link.href=x.href;
      const on=level==='Studies'?x.id===active.id:x.id===active.id && (x.machine==null || x.machine===api.machine);
      if(on)link.setAttribute('aria-current','true');
      const box=make('div',null,'art'),img=make('img',null,x.style);
      img.src=x.image;img.loading='lazy';img.alt='';box.append(img);
      const n=editions.get(x.id)?.length;
      const note=level==='Studies'?(n>1?n+' versions':x.id==='crt'?'7 receivers':x.group):
        on?'Viewing':x.id===cover.id&&x.machine==null?'Main version':x.film?'Film':null;
      link.append(box,make('span',x.title));
      if(note)link.append(make('small',note));
      if(on && (level!=='Studies'||active.id===x.id))link.onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();hide()}};
      // A few standalone players read their hash only on first load.
      // The same-document shortcut would change the URL without the scene.
      if(!on && link.pathname===location.pathname && link.search===location.search && link.hash!==location.hash){
        link.onclick=e=>{
          if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
          e.preventDefault();
          history.pushState(null,'',link.href);
          location.reload();
        };
      }
      wrap.append(link);
    }
    main.append(wrap);
  }
  function studies(){
    main.replaceChildren();
    const words=input.value.trim().toLowerCase().split(/\s+/);
    const hits=covers.filter(x=>editions.get(x.id).some(v=>words.every(w=>(v.id+' '+v.title+' '+v.group).toLowerCase().includes(w))));
    $('#hint').textContent=hits.length+' studies · One main version per study';
    grid(hits);
    if(!hits.length)main.append(make('p','No matches. Try another title or subject.'));
    main.scrollTop=0;
  }
  function show(which){
    art?.close();level=which;
    api=frames(window);active=current(api)||covers[0];cover=byId.get(active.parent)||active;
    if(!dialog.open){
      // A modal makes everything outside it inert. Bring the same bottom bar
      // inside the dialog so its controls stay usable in the same positions.
      returnToRail=rail.contains(root.activeElement);
      dialog.append(rail);
      dialog.showModal();
      if(returnToRail)rail.querySelector('[data-level="'+level+'"]').focus({preventScroll:true});
    }
    for(const b of rail.children)b.setAttribute('aria-pressed',String(b.dataset.level===level));
    $('#tools').hidden=level!=='Studies';
    $('h1').textContent=level==='Studies'?'Studies':level==='Variations'?cover.title:active.title;
    main.replaceChildren();
    if(level==='Studies')studies();
    if(level==='Variations'){
      const items=editions.get(cover.id);
      if(api.machines){
        $('#hint').textContent='Seven receivers · Dawn at Giza';
        grid(api.machines.map((title,machine)=>({...active,title,machine,href:'/dao/crt/?machine='+machine+'&camera=Picture&layer=1',image:'/dao/figure-previews/receiver-'+machine+'.webp'})).sort((a,b)=>a.title.localeCompare(b.title)));
      }else{
        const draft=x=>x.parent&&/draft|first build|rule pass|redrawing|review \d|earlier|prototype|unbuilt|archive/i.test(x.id+' '+x.title);
        $('#hint').textContent=items.length===1?'This study has one version.':items.length+' versions · Main version first';
        grid(items.filter(x=>!x.film&&!draft(x)));
        grid(items.filter(x=>x.film),'Films');
        grid(items.filter(x=>!x.film&&draft(x)).reverse(),'Earlier drafts');
      }
    }
    if(level==='Frames'){
      $('#hint').textContent=api.still?'Single view · Use the controls in the study.':api.count===1?'Single frame':
        api.count+(api.sampled?' timeline samples':api.stride?' time points':' frames')+' · Select to pause here';
      if(api.still)grid([active]);
      else{
        const wrap=make('div',null,'grid');
        main.append(wrap);art=painter(api,root,active);
        for(let i=0;i<api.count;i++){
          const b=make('button',null,'tile'),label=api.label(i);
          const box=make('div',null,'art');box.dataset.i=i;
          box.append(make('span',String(i+1).padStart(2,'0')));
          b.append(box,make('span',label));
          if(api.index>=0&&i===clamp(api.index,api.count))b.setAttribute('aria-current','true');
          b.onclick=()=>seek(i);
          wrap.append(b);art.observe(box);
        }
      }
    }
    main.scrollTop=0;
    if(level==='Frames')main.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
  window.daoBrowse=show;
  const originalToggle=document.querySelector('#index-toggle[aria-controls="library"]');
  if(originalToggle && window.daoFrames?.()?.native){
    originalToggle.title='Studies';
    originalToggle.setAttribute('aria-label','Studies');
  }
  $('#close').onclick=hide;
  dialog.oncancel=e=>{e.preventDefault();hide()};
  for(const b of root.querySelectorAll('[data-level]'))b.onclick=()=>show(b.dataset.level);
  input.oninput=studies;
  for(const type of ['keydown','keyup','keypress'])window.addEventListener(type,e=>{
    if(!dialog.open)return;
    if(e.key==='Escape'&&type==='keydown'){e.preventDefault();hide()}
    e.stopImmediatePropagation();
  },true);
  // Once the visitor moves on, do not share an obsolete frame number.
  function clearFrame(e){
    if(!location.search.includes('frame=') || e.composedPath().includes(host) || dialog.open)return;
    const next=new URL(location.href);
    next.searchParams.delete('frame');
    history.replaceState(history.state,'',next);
  }
  for(const type of ['pointerdown','keydown'])window.addEventListener(type,clearFrame,true);
  const requested=Number(url.searchParams.get('frame'));
  if(requested>0){
    const restore=()=>{const f=frames(window);f.seek?.(clamp(requested-1,f.count))};
    const video=document.querySelector('video');
    if(video&&!video.readyState)video.addEventListener('loadedmetadata',restore,{once:true});else restore();
  }
  if(url.searchParams.get('index')==='1'&&!url.searchParams.has('plates')&&!url.searchParams.has('q'))show('Studies');
}
if(window.top===window.self)install().catch(console.error);
