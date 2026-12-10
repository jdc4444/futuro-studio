import './die.js';
import { explainByte } from './packet-reader.js';
import { sator } from './wordcel.js';
import { mountSquare } from './square.js';
import { mountDreidel } from './dreidel.js';

const $ = (id) => document.getElementById(id);
const alphabet = window.GLYPH_ALPHABET;
let result;
const die = window.mountGlyphDie((i) =>
    result ? explainByte(result.packet, i) : '',
  ),
  square = mountSquare();
mountDreidel();
const titles = {
  'glyph-die': 'Glyph die',
  wordcel: 'Wordcel square',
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
  if (!result) return;
  const { glyphs, packet } = result;
  if ($('glyphMode').value === 'text')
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
  die.setText(glyphs, packet.bytes);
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
}
function compile() {
  clearTimeout(timer);
  worker?.terminate();
  worker = null;
  $('compileStatus').textContent = 'Compiling…';
  const text = $('source').value;
  const busy = (state) => {
    for (const id of [
      'glyphViewer',
      'dieControls',
      'squareViewer',
      'squareControls',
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
        die.setText([], new Uint8Array());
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
const example = () => (view === 'wordcel' ? sator : alphabet.join(''));
function changeView(next) {
  view = Object.hasOwn(titles, next) ? next : 'glyph-die';
  document.title = titles[view] + ' — Dao · Futuro';
  $('title').textContent = titles[view];
  for (const a of $('instruments').children) {
    if (a.dataset.view === view) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  for (const [id, owner] of Object.entries({
    glyphViewer: 'glyph-die',
    dieControls: 'glyph-die',
    dieNotes: 'glyph-die',
    squareViewer: 'wordcel',
    squareControls: 'wordcel',
    wordNotes: 'wordcel',
    topViewer: 'dreidel',
    topTools: 'dreidel',
    dreidelNotes: 'dreidel',
  }))
    $(id).hidden = owner !== view;
  $('textTools').hidden = view === 'dreidel';
  $('figureNote').textContent =
    view === 'glyph-die'
      ? 'Drag to turn · tap a face'
      : view === 'dreidel'
        ? '4 inscribed faces'
        : '';
  if (
    view !== 'dreidel' &&
    !custom &&
    (!result || $('source').value !== example())
  ) {
    $('source').value = example();
    compile();
  }
  if (view === 'glyph-die') die.show();
  if (view === 'wordcel') square.show();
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
$('glyphMode').addEventListener('change', syncSquare);
$('packetKey').textContent = alphabet
  .map((mark, i) => i + ' ' + mark)
  .join('   ');
$('instruments').addEventListener('click', (e) => {
  const a = e.target.closest('a[data-view]');
  if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  e.preventDefault();
  if (view !== a.dataset.view) history.pushState(null, '', a.href);
  changeView(a.dataset.view);
});
const route = () => location.pathname.split('/').filter(Boolean).at(-1);
window.addEventListener('popstate', () => changeView(route()));
changeView(route());
