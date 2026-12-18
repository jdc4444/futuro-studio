import { bindArchivedFrames } from './dao-frame-bindings.mjs';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const gallery = fileURLToPath(new URL('../dist/client/dao/', import.meta.url));
const modules = ['spheres', 'counters', 'films', 'crt', 'lattices', 'changes', 'ladder-family', 'wheel', 'neural', 'harp', 'vortex-lightning', 'gears-and-rays', 'three-body', 'atlas'];
const studies = (await Promise.all(modules.map(async name =>
  (await import(pathToFileURL(join(gallery, name + '.js')))).studies
))).flat();

const assets = (await readdir(gallery)).filter(name => /\.(js|css)$/.test(name)).sort();
const contents = new Map();
const hash = createHash('sha256');
for (const name of assets) {
  const body = await readFile(join(gallery, name), 'utf8');
  contents.set(name, body);
  hash.update(name).update('\0').update(body).update('\0');
}
const version = hash.digest('hex').slice(0, 16);
for (const [name, body] of contents) {
  if (!name.endsWith('.js')) continue;
  const linked = body.replace(/((?:from\s+|import\()['"]\.\/[^'"]+\.js)(['"])/g, '$1?v=' + version + '$2');
  if (linked !== body) await writeFile(join(gallery, name), linked);
}

const index = join(gallery, 'index.html');
// The standalone CRT has a separate module graph shared by both players.
// Keep imports in sync even if a previous visit cached part of that graph.
const crt = join(gallery, 'crt');
const files = (await readdir(crt)).filter(name => /\.(js|css|html)$/.test(name)).sort();
const sources = await Promise.all(files.map(name => readFile(join(crt, name), 'utf8')));
const crtVersion = createHash('sha256').update(sources.join('\0')).digest('hex').slice(0, 16);
for (const [i, name] of files.entries()) {
  const linked = sources[i].replace(/((?:from\s+|src=|href=)['"]\.\/[\w.-]+\.(?:js|css))(['"])/g,
    '$1?v=' + crtVersion + '$2');
  if (linked !== sources[i]) await writeFile(join(crt, name), linked);
}
const template = (await readFile(index, 'utf8'))
  .replace('<html ', '<html data-study-pages ')
  .replace('href="./dao.css"', 'href="/dao/dao.css?v=' + version + '"')
  .replace('src="./dao.js"', 'src="/dao/dao.js?v=' + version + '"')
  .replace(/data-study="([^"]+)" href="#\1"/g, 'data-study="$1" href="/dao/$1/"');
await writeFile(index, template);
function escapeTitle(s) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
const ids = new Set();
for (const { id, title, standalone, sharedPage } of studies) {
  if (!/^[a-z0-9-]+$/.test(id) || ids.has(id)) throw new Error('Invalid or duplicate study ID: ' + id);
  ids.add(id);
  const dir = join(gallery, id);
  if (standalone) {
    // These originals ship with their own canvas, controls and deep link.
    if (sharedPage && sharedPage !== id) {
      const html = await readFile(join(gallery, sharedPage, 'index.html'), 'utf8');
      await mkdir(dir, { recursive: true });
      await writeFile(join(dir, 'index.html'), html.replace(/<title>.*?<\/title>/, () => '<title>' + escapeTitle(title) + ' — Dao · Futuro</title>'));
    } else {
      await readFile(join(dir, 'index.html'));
    }
    continue;
  }
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), template.replace(/<title>.*?<\/title>/,
    () => '<title>' + escapeTitle(title) + ' — Dao · Futuro</title>'));
}
console.log('Built ' + ids.size + ' Dao study pages.');

// Keep historical URLs intact. Each published view belongs to exactly one
// family, with one explicit cover. New, independent studies stand alone.
const families = JSON.parse(await readFile(new URL('./dao-families.json', import.meta.url)));
const {workingPlates} = await import(pathToFileURL(join(gallery,'working-plates.js')));
const parents = new Map();
for (const [cover, editions] of Object.entries(families)) {
  for (const id of editions) {
    if (parents.has(id) || families[id]) throw Error('Ambiguous Dao family: ' + id);
    parents.set(id, cover);
  }
}
const catalog = [...studies,...workingPlates].map(({id,title,group,href,previewImage,previewStyle}) => {
  const film = href?.endsWith('.mp4') ? href : undefined;
  return {id, title, group, parent:parents.get(id), film,
    href:film ? '/dao/watch/?clip='+id : href || '/dao/'+id+'/',
    image:previewImage || '/dao/figure-previews/'+id+'.webp', style:previewStyle};
});
const indexIds = new Set(catalog.map(item=>item.id));
if (indexIds.size !== catalog.length) throw Error('Repeated plate in Dao');
for (const id of [...parents.keys(),...parents.values()]) {
  if (!indexIds.has(id)) throw Error('Missing Dao plate: '+id);
}
const pages = new Set(['index.html']);
function local(url) {
  const path = decodeURIComponent(new URL(url,'https://futuro.studio').pathname);
  if (!path.startsWith('/dao/')) throw Error('Unexpected Dao path: '+url);
  return path.slice(5);
}
const {access} = await import('node:fs/promises');
for (const item of catalog) {
  const route = local(item.href);
  pages.add(route.endsWith('/') ? route+'index.html' : route);
  await access(join(gallery,local(item.image)));
  if (item.film) await access(join(gallery,local(item.film)));
}
const manifest = JSON.stringify(catalog);
const rev = createHash('sha256').update(manifest).update(version).digest('hex').slice(0,16);
await writeFile(join(gallery,'navigation.json'),manifest);
for (const route of pages) {
  const file = join(gallery,route);
  let html = await readFile(file,'utf8');
  // Archived editions share the same transport but are intentionally
  // independent documents. Bind inside the original closure, keeping the
  // archival files themselves unchanged.
  if (html.includes('const N = STEPS.length;') && html.includes('function stepBy(delta)')) {
    html = html.replace('function stepBy(delta)', `window.daoFrames = () => ({
        count:N, index:target-1, label:i=>'Step '+(i+1)+' · '+STEPS[i].k,
        seek(i){walkTo(i+1); pos=i+1; syncChrome()}
      });
      function stepBy(delta)`);
  }
  if (html.includes('function seek(t){play(false);phase=wrap(t);remaining=tau;update()}')) {
    html = html.replace('function seek(t)', `window.daoFrames = () => ({
      count:72,index:Math.round(phase*72/tau)%72,label:i=>i*5+'°',seek:i=>seek(i*tau/72)
    });
    function seek(t)`);
  }
  if (route.includes('/archive/cards/')) {
    // Drafts 17–23 called the block selection "mixed". Both the player
    // and the separate Frames preview must resolve it in the shared deck.
    html = html.replaceAll('docOf("mixed")', '(docOf("mixed") ?? docOf("three-blocks"))');
    // A resize can arrive while the deck JSON is in flight, both from
    // viewport changes and when the navigation rail takes its space.
    html = html.replace('function render() {','function render() { if (!state.deck?.length) return;');
  }
  if (route.includes('/archive/cards/') && html.includes('enter({ one:n, block:null });')) {
    html = html.replace('function openCard(n, fromEl)', `window.daoFrames = () => {
      const cards = state.deck || [];
      if (!cards.length) return;
      return {count:cards.length, index:cards.findIndex(c=>c.n===state.one),
        poster:i=>typeof posterOf==='function'?posterOf(cards[i]):cards[i].poster,
        label:i=>cards[i].title||'Card '+(i+1), seek(i){
          if (state.n!==cards.length && typeof state.n==='number') {
            state.n=cards.length;sync();
          }
          enter({n:cards.length, one:cards[i].n, block:null}); document.querySelector('#wrap').scrollTop=0;
        }};
    };
    function openCard(n, fromEl)`);
  }
  if ((/\/(41|42|43|44)\/index\.html$/.test(route) || route.endsWith('/41-review-before/index.html')) && html.includes('function go(n,auto=false)')) {
    html = html.replace('function go(n,auto=false)', `window.daoFrames = () => ({
      count:chapters.length,index:step,label:i=>chapters[i][0],seek:i=>go(i)
    });
    function go(n,auto=false)`);
  }
  if (/\/21(-0[23])?\/3d\.html$/.test(route)) {
    html = html.replace('function spline(t){', `window.daoFrames = () => ({
      count:route.length-1, index:Math.floor(journey),label:i=>'Flight · '+(i+1),
      seek(i){stop();journey=i;cam=spline(i);controls();wake()}
    });
    function spline(t){`);
  }
  html = bindArchivedFrames(html);
  const include = '<script type="module" src="/dao/navigation.js?v='+rev+'"></script>';
  if (!html.includes(include)) {
    const end = html.toLowerCase().lastIndexOf('</body>');
    await writeFile(file, end < 0 ? html+'\n'+include : html.slice(0,end)+include+'\n'+html.slice(end));
  }
}
console.log('Indexed '+catalog.length+' Dao versions on '+pages.size+' player pages.');
