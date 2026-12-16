'use strict';
// The reader also emits a placed-sign record that another local reader can consume.
let unitFocus=null;
const unitIndex=g=>new Map(g.nodes.map(n=>[n.key,n]));
function pageUnits(){
  if(active.data.units)return active.data.units;
  const root='p'+number;
  const children=active.data.concepts.reviewed.map((m,i)=>({
    key:root+'-'+i,level:'sign',symbol:m.id,title:library[m.id].title,box:m.box,children:[],rotation:m.rotation,note:m.note
  }));
  return {schema:'futuro.placed-signs/1',source:{edition:manifest.title,page:number,size:[792,612]},root,
    nodes:[{key:root,title:'Page '+number,level:'page',children:children.map(r=>r.key),box:[0,0,792,612]},...children]};
}
function assertPacket(g){
  if(g?.schema!=='futuro.placed-signs/1'||!Array.isArray(g.nodes)||g.nodes.length>100000)throw Error('Choose a placed-sign reading.');
  const ids=new Set(g.nodes.map(r=>r.key));
  if(!ids.has(g.root)||ids.size!==g.nodes.length)throw Error('Invalid reading nodes.');
  for(const n of g.nodes)if(!Array.isArray(n.children)||n.children.some(k=>!ids.has(k)))throw Error('A reading references a missing constituent.');
  return g;
}
function fillUnitPanel(panel,g,key,onMove){
  const index=unitIndex(g),current=index.get(key)||index.get(g.root);
  const parents=g.nodes.filter(r=>r.children.includes(current.key));
  panel.replaceChildren();
  if(parents.length)for(const p of parents)panel.append(button('↑ '+p.title,()=>onMove(p.key)));
  panel.append(node('h3',current.title),node('small',current.level+(current.pass?' · pass '+current.pass:'')));
  if(current.note)panel.append(node('p',current.note));
  if(current.correction)panel.append(node('p','Source correction · '+current.correction.after));
  if(current.evidence?.method)panel.append(node('p',current.evidence.method));
  if(current.key===g.root && g.opticalCount!=null)panel.append(node('p',g.opticalCount.toLocaleString()+' measured components on this page.'));
  if(current.children.length){
    panel.append(node('small',current.children.length+' constituent'+(current.children.length===1?'':'s')));
    const group=node('div','');group.className='unit-children';
    for(const key of current.children){const c=index.get(key);group.append(button(c.title,()=>onMove(key)));}
    panel.append(group);
  }else panel.append(node('small','The register ends at this unit.'));
  for(const edge of current.derivations||[])panel.append(button('Add bottom line '+edge.addition+' → '+index.get(edge.to).title,()=>onMove(edge.to)));
}
function chooseUnit(key){
  const g=pageUnits();unitFocus=key;fillUnitPanel(el('unitBody'),g,key,chooseUnit);
  const n=unitIndex(g).get(key);if(n&&key!==g.root){
    outline(n.box);
    for(const [name,lens] of [['See source marks','source'],['See measured ink','ink']]){
      const link=button(name,()=>{mode=lens;paint();const info=panel(n.box);info.append(node('p',n.title),button('Return to this unit',()=>{mode='units';paint();chooseUnit(n.key);}));});el('unitBody').append(link);
    }
  }else el('selection').replaceChildren();
}
function syncUnits(){
  const host=el('unitPanel');host.hidden=mode!=='units';
  if(mode==='units')chooseUnit(unitFocus||pageUnits().root);
}
function unitAt(x,y){
  const g=pageUnits(),n=g.nodes.filter(n=>n.key!==g.root&&hit(n.box,x,y)).sort((a,b)=>area(a.box)-area(b.box))[0];
  if(n)chooseUnit(n.key);
}
function unitPacket(){
  const graph=pageUnits(),symbols={};
  for(const n of graph.nodes)if(n.symbol&&library[n.symbol])symbols[n.symbol]=library[n.symbol];
  const optical=active.geo.placed.map(({def,box})=>[def.id,def.family,cells(def.family).broadId,box]);
  return {...graph,opticalCount:optical.length,focusedUnit:mode==='units'?(unitFocus||graph.root):graph.root,
    symbols,trace:{sourcePage:graph.source.page,registeredInk:'Where available, node.evidence.inkParts gives exact component IDs and page sample coordinates. Other node boxes locate the source region.'},optical:{columns:['exact','fine12','broad4','box'],components:optical},reading:active.data.reading.lines.map(l=>({text:l.text,box:l.box,method:l.method})),errata:active.data.errata||[]};
}
on('saveUnit',()=>{const packet=unitPacket();makeDownload('page-'+pageKey(number)+'-reading.json',new Blob([JSON.stringify(packet)],{type:'application/json'}));});
el('loadUnit').onchange=async()=>{
  try{
    const file=el('loadUnit').files[0];if(!file)return;
    if(file.size>48*1024*1024)throw Error('This reading is too large to open.');
    const g=assertPacket(JSON.parse(await file.text())),dlg=el('unitReplay');
    const art=el('replayDrawing');art.replaceChildren();
    const layer=svg('g'),selection=svg('g');art.append(layer,selection);
    const drawn=g.nodes.filter(n=>n.symbol && g.symbols?.[n.symbol]);
    const optics=g.optical?.components||[],controls=el('replayLenses');
    const lenses=[];
    if(drawn.length)lenses.push(['placed','Placed forms']);
    if(optics.length)lenses.push(['fine','12 × 12'],['broad','4 × 4']);
    function draw(lens){
      layer.replaceChildren();
      for(const control of controls.children)control.setAttribute('aria-pressed',String(control.dataset.lens===lens));
      if(lens==='placed'){
        for(const n of drawn)layer.append(markGraphic(n.symbol,n.box,n.rotation,n.flipY,g.symbols));
        return;
      }
      const defs=svg('defs'),ids=new Map(),coarse=lens==='broad',resolution=coarse?4:12;layer.append(defs);
      for(const [,fine,broad,b] of optics){
        const family=coarse?broad:fine;
        if(!ids.has(family)){
          const group=pattern(fine,coarse);group.id='replay-family-'+ids.size;
          ids.set(family,group.id);defs.append(group);
        }
        const width=b[2]-b[0],height=b[3]-b[1],side=Math.max(width,height);
        layer.append(svg('use',{href:'#'+ids.get(family),transform:'translate('+(b[0]+(width-side)/2)+' '+(b[1]+(height-side)/2)+') scale('+side/resolution+')'}));
      }
    }
    controls.replaceChildren();
    for(const [key,title] of lenses){
      const control=button(title,()=>draw(key));control.dataset.lens=key;controls.append(control);
    }
    if(lenses.length)draw(lenses[0][0]);
    const inspect=key=>{
      fillUnitPanel(el('replayBody'),g,key,inspect);selection.replaceChildren();
      const n=unitIndex(g).get(key);
      if(n && key!==g.root){const [x,y,r,b]=n.box;selection.append(svg('rect',{x,y,width:r-x,height:b-y,fill:'none',stroke:'#00789f','stroke-width':2}));}
    };
    art.onclick=event=>{
      const transform=art.getScreenCTM();if(!transform)return;
      const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(transform.inverse());
      const candidates=g.nodes.filter(n=>n.key!==g.root && hit(n.box,point.x,point.y));
      candidates.sort((a,b)=>area(a.box)-area(b.box));
      if(candidates.length)inspect(candidates[0].key);
    };
    inspect(g.focusedUnit||g.root);el('replayHeader').textContent='Placed reading · '+(g.source?.edition||'')+' · page '+g.source?.page;
    dlg.showModal();
  }catch(err){fail(err);}finally{el('loadUnit').value='';}
};
on('closeReplay',()=>el('unitReplay').close());
