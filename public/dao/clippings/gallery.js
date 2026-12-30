const $ = id => document.getElementById(id);
const cards = $('cards'), statusEl = $('status'), search = $('search'), kind = $('kind'), sentinel = $('sentinel');
const batch = 24;
let library = [], matches = [], shown = 0;

function classify(block) {
  const dense = block.body.replace(/\s/g, '');
  if (/[01]/.test(dense) && /^[01|…→]+$/.test(dense)) return 'Binary';
  if (/^[.·•●○◉◌◦⦿∘⋅∙⠁-⣿]+$/u.test(dense)) return 'Dots';
  if (block.language && !/^(text|plaintext|plain|txt)$/i.test(block.language)) return 'Code';
  // Dot diagrams can include axes, arrows and labels.
  return /[○●•].*[○●•]/u.test(dense) ? 'Dots' : 'Text';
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
  if (shown >= matches.length) return;
  const fragment = document.createDocumentFragment();
  for (const block of matches.slice(shown, shown + batch)) {
    const item = $('clipping').content.cloneNode(true);
    item.querySelector('article').dataset.kind = block.kind;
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
        statusEl.textContent = 'Block selected. Use Copy to copy it.';
      }
    };
    fragment.append(item);
  }
  cards.append(fragment);
  shown = Math.min(shown + batch, matches.length);
  requestAnimationFrame(checkPagination);
}
function checkPagination() {
  if (shown >= matches.length || !sentinel) return;
  if (sentinel.getBoundingClientRect().top <= innerHeight + 600) addCards();
}
if (sentinel && 'IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) addCards();
  }, { rootMargin: '600px' }).observe(sentinel);
}
addEventListener('scroll', checkPagination, { passive: true });
addEventListener('resize', checkPagination, { passive: true });

function filter() {
  const q = search.value.trim().toLowerCase();
  matches = library.filter(b => (!kind.value || kind.value === b.kind) && (!q || b.search.includes(q)));
  cards.replaceChildren(); shown = 0; addCards();
  statusEl.textContent = matches.length ? matches.length.toLocaleString() + (matches.length === 1 ? ' clipping' : ' clippings') : 'No matching clippings.';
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
  catch { statusEl.textContent = 'Could not clear the saved import.'; }
};
$('disconnect').onclick = () => {
  location.href = 'https://futuro.studio/dao/clippings/#disconnect';
};
fileInput.onchange = async () => {
  const file = fileInput.files[0]; if (!file) return;
  try {
    imported = merge(imported, validLibrary(JSON.parse(await file.text())));
    show(merge(imported, base));
    await loadSaved(imported);
  } catch (e) { statusEl.textContent = e.message; }
  fileInput.value = '';
};
document.querySelector('form').onsubmit = e => e.preventDefault();
search.oninput = kind.onchange = filter;

async function start() {
  const privateView = location.hostname.endsWith('.ts.net');
  if (privateView) {
    document.querySelector('.back').href = 'https://futuro.studio/dao/';
    $('disconnect').hidden = false;
  } else {
    const incoming = archiveOrigin(new URLSearchParams(location.hash.slice(1)).get('archive'));
    const disconnect = location.hash === '#disconnect';
    let remote = incoming;
    try {
      if (disconnect) localStorage.removeItem('dao-private-archive');
      else if (incoming) localStorage.setItem('dao-private-archive', incoming);
      else remote = archiveOrigin(localStorage.getItem('dao-private-archive'));
    } catch {}
    if (incoming || disconnect) history.replaceState(null, '', location.pathname + location.search);
    if (remote && !disconnect) {
      const link = $('private-link');
      link.href = remote + '/dao/clippings/'; link.hidden = false;
      if (incoming) {
        location.replace(link.href);
        return;
      }
    }
  }
  try { imported = await loadSaved() || []; } catch {}
  try {
    const response = await fetch('./catalog.json', {cache:'no-cache'});
    if (!response.ok) throw Error();
    base = validLibrary(await response.json()); show(merge(imported, base));
  } catch {
    show(imported); statusEl.textContent = 'Could not load clippings. Reload to try again.';
  }
}

window.addEventListener('hashchange', () => {
  if (location.hash === '#disconnect' || new URLSearchParams(location.hash.slice(1)).has('archive')) location.reload();
});
void start();
