const $ = id => document.getElementById(id);
const ns = 'http://www.w3.org/2000/svg';
function svgNode(tag, attributes) {
  const el = document.createElementNS(ns, tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  return el;
}
function drawing(record, mode) {
  const [width,height] = record.size;
  const svg = svgNode('svg', {viewBox:'0 0 '+width+' '+height,'aria-hidden':'true'});
  if (mode !== 'Outline') svg.append(svgNode('image',{href:record.source,width,height}));
  if (mode !== 'Source' && record.path) {
    svg.append(svgNode('path',{d:record.path,fill:'currentColor','fill-rule':'evenodd',
      stroke:record.stroke ? 'currentColor':'none','stroke-width':record.stroke || 0,
      class:mode === 'Overlay' ? 'overlay':''}));
  }
  return svg;
}
const descriptions = {
  selenga:'Painted rock art. The outline follows the red ink of the published typology.',
  'picture-rock':'Engraved rock art. The outline follows the selected figure in the published panel diagram.',
  orkhon:'Old Turkic. The face follows the original vector path in the modern rendering of the inscription.',
  wedjat:'Egyptian emblem. The outline follows Jeff Dahl’s drawing in the illustrated PDF entry.',
  di:'Oracle bone script. The outline follows the ink in the transparent archive image.',
  ukhtasar:'Field photograph. The visible pecking, shadows and surface fractures are retained for review.'
};
async function mount() {
  const response = await fetch('./specimens.json');
  if (!response.ok) throw Error('Could not load specimens');
  const {records,sources} = await response.json();
  const byId = new Map(records.map(r=>[r.id,r]));
  let selected = byId.get(location.hash.slice(1)) || byId.get('selenga-12');
  let downloadUrl;
  let mode = selected.path ? 'Outline':'Source';
  const collection = $('collection');
  const categories = new Map();
  for (const r of records) {
    const key = r.category || r.group;
    categories.set(key,r.category === 'photographs' ? 'Photographic references' : sources[r.group].title);
  }
  for (const [id,title] of categories) collection.add(new Option(title,id));
  function update() {
    const r = selected, s = sources[r.group];
    $('stage').replaceChildren(drawing(r,mode));
    $('stage').setAttribute('role','img');
    $('stage').setAttribute('aria-label',r.title+' · '+mode);
    $('number').textContent = r.id.toUpperCase();
    $('groupName').textContent = s.title;
    $('title').textContent = r.title;
    $('construction').textContent = (r.category === 'photographs' ? 'Photographic reference. The source image is available for closer inspection.' : descriptions[r.group]) || 'Historical Chinese character. The outline follows the black ink inside the captioned figure on the PDF page.';
    $('evidence').textContent = s.evidence;
    $('measure').textContent = r.iou ? (100*r.iou).toFixed(2)+'% ink overlap' :
      r.char ? 'U+'+r.char.codePointAt(0).toString(16).toUpperCase()+' · source path '+r.sourcePath : 'Photograph · outline pending';
    $('credit').textContent = s.credit;
    for (const [id,href] of [['primary',s.url],['archive',s.archive],['license',s.licenseUrl]]) $(id).href = href;
    $('license').textContent = s.license;
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    $('download').hidden = !r.path;
    if (r.path) {
      const file = drawing(r,'Outline');
      file.removeAttribute('aria-hidden');
      file.setAttribute('width',r.size[0]);
      file.setAttribute('height',r.size[1]);
      const title = svgNode('title',{});
      title.textContent = r.title;
      const desc = svgNode('desc',{});
      desc.textContent = [s.credit,s.url,s.license,s.licenseUrl,'Futuro crop and outline of the cited source.'].join(' · ');
      file.prepend(title,desc);
      downloadUrl = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(file)],{type:'image/svg+xml'}));
      $('download').href = downloadUrl;
      $('download').download = r.id+'.svg';
    }
    for (const id of ['type','die']) $(id).hidden = !r.char;
    if (r.char) {
      const code = r.char.codePointAt(0).toString(16).toUpperCase();
      $('type').href = '../#'+code;
      $('die').href = '/dao/glyph-die/?glyph='+code;
    }
    $('modes').replaceChildren(...(r.path ? ['Outline','Source','Overlay']:['Source']).map(name=>{
      const b = document.createElement('button');
      b.textContent=name;
      b.setAttribute('aria-pressed',name===mode);
      b.onclick=()=>{mode=name;update();$('modes').querySelector('[aria-pressed=true]').focus();};
      return b;
    }));
    for (const b of $('tiles').children) b.setAttribute('aria-pressed',b.dataset.id===r.id);
  }
  function select(r) {
    selected=r;
    if (!r.path) mode='Source';
    history.replaceState(null,'','#'+r.id);
    update();
  }
  function grid() {
    const rows=records.filter(r=>!collection.value || collection.value===(r.category || r.group));
    $('tiles').replaceChildren(...rows.map(r=>{
      const b=document.createElement('button'), label=document.createElement('span');
      b.dataset.id=r.id;
      label.textContent=r.title;
      b.append(drawing(r,r.path?'Outline':'Source'),label);
      b.onclick=()=>select(r);
      return b;
    }));
    $('count').textContent=rows.length+' specimens';
    if (!rows.includes(selected)) select(rows[0]); else update();
  }
  collection.onchange=grid;
  window.addEventListener('hashchange',()=>{
    const r=byId.get(location.hash.slice(1));
    if (r) {if (collection.value && (r.category || r.group)!==collection.value) collection.value='';selected=r;if(!r.path)mode='Source';grid();}
  });
  grid();
}
mount().catch(error=>{$('title').textContent=error.message;});
