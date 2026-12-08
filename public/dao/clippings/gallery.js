const $ = id => document.getElementById(id);
const cards = $('cards'), status = $('status'), search = $('search'), kind = $('kind');
const batch = 24;
let library = [], matches = [], shown = 0;

function classify(block) {
  const dense = block.body.replace(/\s/g, '');
  if (/^[01]+$/.test(dense)) return 'Binary';
  if (/^[.·•●○◉◌◦⦿∘⋅∙⠁-⣿]+$/u.test(dense)) return 'Dots';
  return block.language && !/^(text|plaintext|plain|txt)$/i.test(block.language) ? 'Code' : 'Text';
}
function validLibrary(data) {
  if (data?.version !== 1 || !Array.isArray(data.blocks) || !data.blocks.every(b =>
    b && typeof b.body === 'string' && typeof b.thread === 'string' &&
    (b.language == null || typeof b.language === 'string'))) throw Error('Choose a Dao clippings JSON file.');
  return data.blocks;
}
function sourceUrl(raw) {
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' || (url.protocol === 'codex:' && url.hostname === 'threads')) return url.href;
  } catch {}
}
function addCards() {
  const fragment = document.createDocumentFragment();
  for (const block of matches.slice(shown, shown + batch)) {
    const item = $('clipping').content.cloneNode(true);
    const {body, language, thread} = block;
    item.querySelector('.language').textContent = block.kind === 'Text' ? 'Plain text' :
      block.kind === 'Code' ? language : block.kind;
    item.querySelector('code').textContent = body;
    const footer = item.querySelector('footer'), href = sourceUrl(block.href);
    if (href) {
      const link = document.createElement('a');
      link.href = href; link.textContent = thread; link.rel = 'noreferrer'; footer.append(link);
    } else footer.textContent = thread;
    if (block.device) footer.append(' · ' + block.device);
    const copy = item.querySelector('.copy');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(body);
        copy.textContent = '✓'; copy.setAttribute('aria-label', 'Copied'); copy.classList.add('copied');
      } catch {
        const range = document.createRange(); range.selectNodeContents(copy.closest('article').querySelector('code'));
        const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
        status.textContent = 'Block selected. Use Copy to copy it.';
      }
    };
    fragment.append(item);
  }
  cards.append(fragment); shown = Math.min(shown + batch, matches.length);
  $('more').hidden = shown >= matches.length;
}
function filter() {
  const q = search.value.trim().toLowerCase();
  matches = library.filter(b => (!kind.value || kind.value === b.kind) && (!q || b.search.includes(q)));
  cards.replaceChildren(); shown = 0; addCards();
  status.textContent = matches.length ? matches.length.toLocaleString() + (matches.length === 1 ? ' clipping' : ' clippings') : 'No matching clippings.';
}
function show(blocks) {
  $('forget').hidden = !imported.length;
  library = blocks.map(b => ({...b, kind:classify(b), search:[b.thread,b.language,b.body].join('\n').toLowerCase()}));
  filter();
}
function loadSaved(write) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('dao-clippings', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('library');
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result, tx = db.transaction('library', write ? 'readwrite' : 'readonly');
      const store = tx.objectStore('library');
      const op = write ? store.put(write, 'imported') : store.get('imported');
      tx.oncomplete = () => { db.close(); resolve(op.result); };
      tx.onabort = tx.onerror = () => { db.close(); reject(tx.error); };
    };
  });
}
function archiveOrigin(value) {
  try {
    const u = new URL(value);
    if (u.protocol === 'https:' && u.hostname.endsWith('.ts.net') && !u.username && !u.password) return u.origin;
  } catch {}
}
function merge(...sources) {
  const seen = new Set(), blocks = [];
  for (const block of sources.flat()) {
    const key = block.id || JSON.stringify([block.thread,block.body]);
    if (!seen.has(key)) { seen.add(key); blocks.push(block); }
  }
  return blocks;
}
const fileInput = $('import-file');
let base = [], imported = [];
$('import-button').onclick = () => fileInput.click();
$('forget').onclick = async () => {
  try { await loadSaved([]); imported = []; show(base); }
  catch { status.textContent = 'Could not clear the saved import.'; }
};
$('disconnect').onclick = () => {
  localStorage.removeItem('dao-private-archive'); location.reload();
};
fileInput.onchange = async () => {
  const file = fileInput.files[0]; if (!file) return;
  try {
    imported = merge(imported, validLibrary(JSON.parse(await file.text())));
    show(merge(imported, base));
    await loadSaved(imported);
  } catch (e) { status.textContent = e.message; }
  fileInput.value = '';
};
document.querySelector('form').onsubmit = e => e.preventDefault();
search.oninput = kind.onchange = filter; $('more').onclick = addCards;

async function start() {
  const incoming = archiveOrigin(new URLSearchParams(location.hash.slice(1)).get('archive'));
  let remote = incoming;
  try {
    if (incoming) localStorage.setItem('dao-private-archive', incoming);
    else remote = archiveOrigin(localStorage.getItem('dao-private-archive'));
  } catch {}
  if (incoming) history.replaceState(null, '', location.pathname + location.search);
  if (remote && remote !== location.origin) {
    const link = $('private-link');
    link.href = remote + '/dao/clippings/'; link.hidden = false; $('disconnect').hidden = false;
  }
  if (location.hostname.endsWith('.ts.net')) document.querySelector('.back').href = 'https://futuro.studio/dao/';
  try { imported = await loadSaved() || []; } catch {}
  try {
    const response = await fetch('./catalog.json', {cache:'no-cache'});
    if (!response.ok) throw Error();
    base = validLibrary(await response.json()); show(merge(imported, base));
  } catch {
    show(imported); status.textContent = 'Could not load the gallery. Reload to try again.';
  }
  if (remote && remote !== location.origin) {
    try {
      const response = await fetch(remote + '/dao/clippings/catalog.json', {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
      if (!response.ok) throw Error();
      const privateBlocks = validLibrary(await response.json());
      const known = new Set(privateBlocks.map(b => b.body));
      base = merge(privateBlocks, base.filter(b => !known.has(b.body))); show(merge(imported, base));
    } catch { status.textContent = 'Private archive unavailable here. Open the private gallery on Tailscale.'; }
  }
}
start();
