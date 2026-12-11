import { alphabet } from './die.js?v=face-take-1';
import { mountRegion, readCode } from '/dao/glyphs/type.js';
import { sator } from './wordcel.js';
import { mountTesseract } from './tesseract.js?v=futuro-type-1';
import { mountSquare } from './square.js?v=futuro-type-1';
import { mountDreidel } from './dreidel.js?v=futuro-type-1';

const $ = (id) => document.getElementById(id);
let result;
let requestedTake =
  location.pathname.replace(/\/$/, '').endsWith('/glyph-die') &&
  new URLSearchParams(location.search).get('take') === '1';
const square = mountSquare(),
  solari = mountTesseract(endpoint);
mountDreidel();
const titles = {
  'glyph-die': 'Glyph die',
  wordcel: 'Wordcel',
  'square-draft': 'Wordcel square · draft',
  dreidel: 'Dreidel',
};
const descriptions = {
  Literal: 'Carries the original bytes verbatim.',
  'Frozen phrases':
    'Replaces matching phrases with indexes in the frozen codebook.',
  'Back-reference':
    'Copies a run of previously decoded bytes by distance and length.',
  'Q4 fold':
    'Folds a 16-bit block along each cube axis whose paired vertex labels agree.',
};
const methods = {
  literal: 'Literal',
  frozen: 'Frozen phrases',
  copy: 'Back-reference',
  fold: 'Q4 fold',
};
let view,
  custom = false,
  worker,
  timer;
function syncSquare() {
  solari.setSource(result, $('glyphMode').value);
  if (!result) return;
  const { glyphs, packet } = result;
  if ($('glyphMode').value === 'bits')
    square.setSource(packet.bytes.length * 8, (i) =>
      String((packet.bytes[Math.floor(i / 8)] >> (7 - (i % 8))) & 1),
    );
  else if ($('glyphMode').value === 'text')
    square.setSource(glyphs.length, (i) => glyphs[i]);
  else
    square.setSource(
      packet.bytes.length * 4,
      (i) =>
        alphabet[
          Math.floor(packet.bytes[Math.floor(i / 4)] / 6 ** (3 - (i % 4))) % 6
        ],
    );
}
function report(data) {
  const { packet, glyphs, unit } = data;
  result = data;
  syncSquare();
  $('compileStatus').textContent =
    packet.mode +
    ' · ' +
    packet.rawBytes.toLocaleString() +
    ' → ' +
    packet.bytes.length.toLocaleString() +
    ' bytes\n' +
    glyphs.length.toLocaleString() +
    ' ' +
    unit +
    ' · exact decode verified';
  $('byteCosts').textContent = Object.entries(packet.candidateBytes)
    .map(
      ([key, count]) =>
        methods[key] +
        ' · ' +
        count +
        ' bytes' +
        (methods[key] === packet.mode ? ' ✓' : ''),
    )
    .join('\n');
  $('ruleText').textContent =
    descriptions[packet.mode] +
    ' The packet includes ' +
    packet.headerBytes +
    ' header bytes and uses ' +
    packet.encoding +
    '.';
  if (requestedTake) {
    requestedTake = false;
    if (
      view === 'glyph-die' &&
      !custom &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      solari.show(1, true);
  }
}
function compile(text = $('source').value) {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
  $('compileStatus').textContent = 'Compiling…';
  const busy = (state) => {
    for (const id of [
      'squareViewer',
      'squareControls',
      'solariControls',
      'solariViewer',
      'packetDetails',
    ])
      $(id).inert = state;
  };
  busy(true);
  timer = setTimeout(() => {
    const current = new Worker(new URL('./compile.js', import.meta.url), {
      type: 'module',
    });
    worker = current;
    function finish(error, data) {
      if (worker !== current) return;
      current.terminate();
      worker = null;
      if (error) {
        result = null;
        solari.setSource(null, $('glyphMode').value);
        square.setSource(0, () => null);
        $('compileStatus').textContent = 'Could not compile. ' + error;
        $('byteCosts').textContent = $('ruleText').textContent = '';
      } else report(data);
      busy(false);
    }
    current.onmessage = ({ data }) => finish(data.error, data);
    current.onerror = (event) =>
      finish(event.message || 'Worker failed to load.');
    current.postMessage(text);
  }, 70);
}
const example = () =>
  view === 'wordcel' || view === 'square-draft' || requestedTake
    ? sator
    : alphabet.join('');
const shared = (name) => name === 'wordcel' || name === 'glyph-die';
function endpoint(opening) {
  const next = opening === 1 ? 'wordcel' : 'glyph-die';
  if (!shared(view) || view === next) return;
  history.pushState(null, '', '/dao/' + next + '/');
  changeView(next, true);
}
function changeView(next, alreadyAtEndpoint = false) {
  const previous = view;
  view = Object.hasOwn(titles, next) ? next : 'glyph-die';
  const together = shared(view),
    connected = together && shared(previous);
  document.body.dataset.figure = view;
  if (!together) solari.hide();
  $('squareDraftLink').hidden = !together;
  $('cellsDraftLink').hidden = !together;
  document.title = titles[view] + ' — Dao · Futuro';
  $('title').textContent = titles[view];
  for (const link of $('instruments').children) {
    if (link.dataset.view === (view === 'square-draft' ? 'wordcel' : view))
      link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const id of ['solariViewer', 'solariControls', 'solariNotes'])
    $(id).hidden = !together;
  $('dieNotes').hidden = view !== 'glyph-die';
  for (const [id, owner] of Object.entries({
    squareViewer: 'square-draft',
    squareControls: 'square-draft',
    wordNotes: 'square-draft',
    topViewer: 'dreidel',
    topTools: 'dreidel',
    dreidelNotes: 'dreidel',
  }))
    $(id).hidden = view !== owner;
  $('textTools').hidden = view === 'dreidel';
  if (view === 'dreidel') $('figureNote').textContent = '4 inscribed faces';
  if (
    view !== 'dreidel' &&
    !custom &&
    !connected &&
    (!result || $('source').value !== example())
  ) {
    $('source').value = example();
    compile();
  }
  if (view === 'square-draft') square.show();
  if (together)
    solari.show(
      alreadyAtEndpoint ? null : view === 'wordcel' ? 1 : 0,
      connected,
    );
}
$('example').onclick = () => {
  custom = false;
  $('source').value = example();
  $('glyphMode').value = 'text';
  $('glyphMode').dispatchEvent(new Event('change'));
  compile();
};
$('source').addEventListener('input', () => {
  custom = true;
  compile();
});
$('glyphMode').addEventListener('change', () => {
  const bits = $('glyphMode').value === 'bits';
  $('packetFormat').textContent = bits
    ? 'Eight bits carry one byte, most significant first.'
    : 'Four base-six digits carry one byte, most significant first.';
  $('packetKey').hidden = bits;
  syncSquare();
});
$('packetKey').textContent = alphabet
  .map((mark, i) => i + ' ' + mark)
  .join('   ');
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-view]');
  if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  e.preventDefault();
  if (view !== a.dataset.view) history.pushState(null, '', a.href);
  changeView(a.dataset.view);
});
const route = () => {
  const name = location.pathname.split('/').filter(Boolean).at(-1);
  return name === 'wordcel' &&
    new URLSearchParams(location.search).get('draft') === 'square'
    ? 'square-draft'
    : name;
};
window.addEventListener('popstate', () => changeView(route()));
changeView(route());

mountRegion($('hanRegion'), (language) => {
  for (const id of ['source', 'solariSeats', 'solariRegister', 'lensWords', 'solariRecovered', 'wordGrid', 'lensText']) {
    $(id).dataset.han = language;
  }
});
const specimen = readCode(new URLSearchParams(location.search).get('glyph'));
if (specimen !== null && view !== 'dreidel') {
  $('source').value = specimen;
  // Textareas display CRLF as LF. Compile the catalogue sequence verbatim.
  custom = true;
  compile(specimen);
}
