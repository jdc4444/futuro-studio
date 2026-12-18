import {createCarryVerse} from './carry-verse.js';
import {createMandarin} from './mandarin.js';
import {studies as changes, hexagrams, changeLine} from './changes.js';
import {intendedView} from './views.js';
import {Counter} from './kernel.js';
import {Stage} from './stage.js';
import {studies as spheres, voicedSpheres, harmonySpheres} from './spheres.js';
import {studies as lattices} from './lattices.js';
import {studies as counters} from './counters.js';
import {studies as films} from './films.js';

import {studies as ladderStudies} from './ladder-family.js';
import {studies as wheelStudies} from './wheel.js';
import {studies as neuralStudies} from './neural.js';
import {studies as harpStudies} from './harp.js';
import {studies as vortexStudies} from './vortex-lightning.js';
import {studies as gearRayStudies} from './gears-and-rays.js';
import {studies as chipStudies} from './chip-ladder.js';
import {studies as fieldStudies} from './fields-and-waves.js';
import {studies as versionStudies, parents as versionParents} from './versions/index.js';
import {studies as cosmosGameStudies, coinDraftParents} from './cosmos-and-games.js';
import {studies as siteProcessStudies} from './site-and-process.js';
import {createBigChart} from './big-chart.js';
import {
  studies as dictionaryStudies,
  stationsForStudy,
  dictionarySearchTextForStudy,
  matchDictionaryQuery,
  transitivePostulates,
  POSTULATE_BY_ID,
} from './dictionary.js';
import {createDaoSound, DOREMI_KEYS, PRIMARY_INSTRUMENTS} from './sound.js';
import {setActiveVoicedTrack} from './voiced.js';
import {
  RULE_BITS,
  ORDER_MODES,
  LAYERS_LADDER,
  ISOMORPHISMS,
  BIG_CHART_CLUSTERS,
  THREADS,
  DRAFT_PARENTS,
  classifyStudy,
  hammingDistance,
} from './taxonomy.js';

Object.assign(DRAFT_PARENTS, versionParents, coinDraftParents);

const moduleGroups = [
  ['spheres', spheres],
  ['counters', counters],
  ['films', films],
  ['lattices', lattices],
  ['changes', changes],
  ['ladder-family', ladderStudies],
  ['wheel', wheelStudies],
  ['neural', neuralStudies],
  ['harp', harpStudies],
  ['vortex-lightning', vortexStudies],
  ['gears-and-rays', gearRayStudies],
  ['chip-ladder', chipStudies],
  ['fields-and-waves', fieldStudies],
  ['versions', versionStudies],
  ['dictionary', dictionaryStudies],
  ['cosmos-and-games', cosmosGameStudies],
  ['site-and-process', siteProcessStudies],
];
const moduleOf = new Map();
for (const [modName, list] of moduleGroups) {
  for (const s of list) moduleOf.set(s.id, modName);
}

const catalog = moduleGroups.flatMap(([, list]) => list);
const collections = [
  ['all', 'All figures', null],
  ...BIG_CHART_CLUSTERS.map(c => [c.id, c.short, null]),
];
const daoSound = createDaoSound();
const byId = new Map(catalog.map(s => [s.id, s]));
const $ = id => document.getElementById(id);

const controls = {
  geometry: 'Figure',
  edges: 'Lines and shells',
  faces: 'Planes',
  color: 'Tones',
  shading: 'Light',
  grain: 'Grain',
  trails: 'Afterimage and guides',
  labels: 'Inscriptions',
  camera: 'Sightline',
  interpolate: 'Continuous turn',
};
const flags = {};
const stage = new Stage($('world'), $('caption')), clock = new Counter();
let autoplay = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let stopAtTurn = null;
let selected, phase = 0, playing = false, lastTime = 0, frame = 0, nextPaint = 0, panel = null;

// Original render times and Library deliveries establish Dec 6–7. Where parallel
// Dec 8 studies lack individual timestamps, use thread sequence and archive milestones.
const creationOrder = [
  'film-early-geometry-of-nothing',
  'film-early-chapter-42',
  'film-early-the-dao',
  'film-early-futuro',
  'film-early-inversion',
  'film-early-slow-cut',
  'film-early-futuro-3d',
  'film-early-the-dao-first',
  'film-early-flat-opening',
  'film-early-continuous-verse',
  'film-early-ten-thousand-things',
  'film-root-test-insert',
  'film-sol-2d-dao-2d-local-rules',
  'film-sol-3d-dao-3d-faceted-study',
  'film-root-test-composite',
  'film-root-2d-local-rules',
  'film-sol-3d-dao-3d-faceted-study-v2',
  'film-root-3d-faceted-study',
  'film-root-3d-slower-fill',
  'film-root-2d-slower-fill',
  'film-root-3d',
  'film-root-2d',
  'film-root-2d-fluid-inversion',
  'film-root-3d-fluid-inversion',
  'film-root-final-2d',
  'film-root-final',
  'film-root-final-sliding-verse',
  'film-root-zero-to-one',
  'film-root-short-cut',
  'film-root-verse-handoff',
  'film-root-cellular-grain',
  'film-text-studies-wang-bi-cellular-grain-comparison',
  'film-text-studies-zhuangzi-cellular-grain-comparison',
  'film-text-studies-liu-hui-across-the-seam',
  'film-text-studies-the-returning-line',
  'film-geometry-of-nothing-sourcebook-infinite-angles',
  'film-geometry-of-nothing-sourcebook-infinite-angles-and-no-angle',
  'film-geometry-of-nothing-sourcebook-dao-42-and-the-returning-passages',
  'film-geometry-of-nothing-sourcebook-passages-in-turn',
  'film-geometry-of-nothing-sourcebook-passages-in-turn-chaptered',
  'film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror',
  'film-polygons-to-all-things',

  'film-polygons-radial-polygons',
  'film-polygons-the-fourth-corner',
  'film-polygons-one-edge-at-a-time',
  'film-polygons-open-circle',
  'film-polygons-original-fill',
  'three-becomes-one',
  'fourth-point',
  'opposing-arcs',
  'inverted-faces',
  'across-square',
  'common-vertex',
  'ricochet',
  'returning-branch',
  'a-turn-apart',
  'fourth-corner-fork',
  'tiny-kernel',
  'tiny-kernel-dots',
  'dimensional-lift',
  'sphere-kernel',
  'word-writes-itself',
  'four-writes',
  'one-crossing-one-flip',
  'every-flip-branches',
  'mirror-count-sphere',
  'common-tip-inverse',
  'outer-cube-inner-octahedron',
  'shared-event',
  'one-rule-one-turn',
  'clock-sphere',
  'face-turn',
  'eight-turns',
  'nested-eight',
  'third-turn',
  'sphere-return',
  'two-registers',
  'verse-program',
  'dots-compile',
  'compact-assembler',

  'carry-center',
  'seven-space-eight-turns',
  'one-dot-on-carry',
  'one-clock-carry-spheres',
  'carry-one-corner',
  'dual-tetrahedra',
  'bottlenecks',
  'seed-handoff',
  'shapes-1-tetra',
  'shapes-2-bottleneck',
  'shapes-3-relay',
  'calm-shapes',
  'handoff-only',
  'tree-vs-numogram',
  'tree-lightning-flash',
  'lightning-vs-carry',
  'tree-3d',
  'single-clock-branch',
  'honest-cube-pillars',
  'honest-cube-star',
  'honest-cube-3d',
  'two-cubes-tree',
  'two-cubes-3d',
  'two-cubes-flat-face',
  'six-vs-eight',
  'smush-stella',
  'one-two-three-link',
  'pure-math-3d-time',
  'simplex-in-cube',
  'cross-meets-pyramids',
  'cross-spheres',
  'nested-spheres-carry',
  'stellation-height',
  'carry-driven-tips',
  'four-bit-sections',
  'rosetta-double-blind',
  'double-tetrahedron-whole-turn',
  'fastest-circle',
  'sphere-formation-3d',
  'sphere-formation-3d-clean',
  'hoop-vs-ball',
  'step6-to-7-decision',
  'outward-pathhome-3d',
  'hilbert-space-vs-3d',
  'angelic-script-guide',
  'morton-vs-pyramids',
  'binary-vs-tree',
  'binary-vs-tree-flat',
  'binary-vs-tree-3d',
  'tilted-grayscale-pillar',
  'top-down-color-wheel',
  'untilt-rgb-cube',
  'rgb-hsl-pillar',
  'bcc-1-sampling',
  'bcc-real-voxels',
  'bcc-2-meshing',
  'bcc-3-multigrid',
  'bcc-multigrid-prolongation',
  'bcc-2-clear',
  'mc33-decider',
  'dual-contouring',
  'bypass-1-silicon',
  'bypass-2-adaptive',
  'rosetta-minimal-16',
  'rosetta-minimal-10',
  'decrease-increase-crowley',
  'i-ching-64',
  'return-waxing-waning',
  'king-wen-six-dots',
  'king-wen-nested-spheres',
  'ase-qi',
  'formal-dictionary-zigzag',
  'rubik-carry-return',
  'hyper-jazz-rubik',
  'glyph-die-six',
];
const order = [...new Set([...creationOrder.map(id => byId.get(id)).filter(Boolean), ...catalog])];
const creationIndex = new Map(order.map((s, idx) => [s.id, idx]));

const draftsByParent = new Map();
for (const [draftId, parentId] of Object.entries(DRAFT_PARENTS)) {
  if (!byId.has(draftId)) continue;
  if (!draftsByParent.has(parentId)) draftsByParent.set(parentId, []);
  draftsByParent.get(parentId).push(draftId);
}

let narrator = null, book, bookLoad, mandarin, readChinese = false;

// Detect whether a study genuinely uses 3D depth so flat 2D studies swipe cleanly without skewing.
const depthCache = new Map();
function is3DStudy(s) {
  if (!s) return false;
  if (s.standalone) return true;
  if (s === book?.study) return true;
  if (depthCache.has(s.id)) return depthCache.get(s.id);
  if (s.openingAt || s.objectOrbit) { depthCache.set(s.id, true); return true; }
  let hasZ = false;
  const v = intendedView(s);
  if (v.yaw !== 0 || v.pitch !== 0) hasZ = true;
  else {
    const chk = p => { if (p && Math.abs(p[2] || 0) > 1e-4) hasZ = true; };
    try {
      for (const t of [0, Math.min((s.period || 1) - 1, 3), Math.floor((s.period || 1) / 2)]) {
        const c = new Counter(BigInt(t));
        s.draw({
          clockValue: c.value, scale: 120, orbitYaw: 0, orbitPitch: 0, turn: c.sample(s.period),
          turnPhase: .3, firstTurn: t === 0, phase: .3, t: t + .3, flag: k => Boolean(v.flags[k]),
          bit: (n, i) => Number((BigInt(n) >> BigInt(i)) & 1n),
          hamming: n => { let x = BigInt(n), k = 0; while (x) { x &= x - 1n; k++; } return k; },
          dot: p => chk(p), line: (p, q) => { chk(p); chk(q); }, ring: p => chk(p),
          face: ps => ps.forEach(chk), label: p => chk(p), caption() {}
        });
        if (hasZ) break;
      }
    } catch { hasZ = true; }
  }
  depthCache.set(s.id, hasZ);
  return hasZ;
}

const infoCache = new Map();
function studyInfo(s) {
  if (!s) return null;
  const base = byId.get(s.id) || s;
  if (infoCache.has(base.id)) return infoCache.get(base.id);
  const v = intendedView(base);
  const seqIdx = creationIndex.get(base.id) ?? 0;
  const info = classifyStudy(
    base,
    moduleOf.get(base.id) || '',
    is3DStudy(base),
    (v.note || '') + ' ' + (v.framing || ''),
    seqIdx,
    order.length
  );
  infoCache.set(base.id, info);
  return info;
}

// Populate cluster sets now that studyInfo can classify every figure into its Big Chart cluster
for (const col of collections) {
  if (col[0] === 'all') continue;
  col[2] = new Set(order.filter(s => studyInfo(s).clusterId === col[0]).map(s => s.id));
}

// ── Organization State: Scope, 5-Axis Sort Order & Filters ──
let activeScope = 'canon';
let activeOrderMode = 'bigcount';
try {
  const savedOrder = localStorage.getItem('dao-order');
  if (ORDER_MODES.some(m => m.key === savedOrder)) activeOrderMode = savedOrder;
} catch {}
let activeRuleMask = 0;
let activeCollection = 'all';
let activeLayerFilter = null;
let activeDimFilter = null;
let activeIsoFilter = null;
let draftParentFilter = null;

function compareStudies(a, b) {
  const ia = creationIndex.get(a.id) ?? 0;
  const ib = creationIndex.get(b.id) ?? 0;
  const ca = studyInfo(a);
  const cb = studyInfo(b);
  if (activeOrderMode === 'bigcount') {
    return (ca.bigBeat - cb.bigBeat) || (ia - ib);
  }
  if (activeOrderMode === 'layer') {
    return (ca.layer - cb.layer) || (ca.dim - cb.dim) || (ca.bigBeat - cb.bigBeat) || (ia - ib);
  }
  if (activeOrderMode === 'dimension') {
    return (ca.dim - cb.dim) || (ca.layer - cb.layer) || (ca.complexity - cb.complexity) || (ia - ib);
  }
  if (activeOrderMode === 'iso') {
    return ca.isoId.localeCompare(cb.isoId) || (ca.clusterIndex - cb.clusterIndex) || (ia - ib);
  }
  if (activeOrderMode === 'cluster') {
    return (ca.clusterIndex - cb.clusterIndex) || (ca.layer - cb.layer) || (ia - ib);
  }
  if (activeOrderMode === 'complexity') {
    return (ca.complexity - cb.complexity) || (ca.dim - cb.dim) || (ia - ib);
  }
  if (activeOrderMode === 'rules') {
    return (ca.gray - cb.gray) || (ca.dim - cb.dim) || (ia - ib);
  }
  return ia - ib;
}

function sortedStudies() {
  return [...order].sort(compareStudies);
}

function activeId() {
  try {
    const path = location.pathname.match(/^\/dao\/([^/]+)\/?$/);
    return decodeURIComponent(location.hash.slice(1) || (path && path[1] !== 'index.html' ? path[1] : ''));
  } catch { return ''; }
}
function icon(key) { return '<svg viewBox="0 0 20 20" aria-hidden="true"><use href="#i-' + key + '"/></svg>'; }
function name(el, text) { el.setAttribute('aria-label', text); el.title = text; }

function syncSearchPlaceholder() {
  const input = $('dao-search');
  if (!input) return;
  const info = selected ? studyInfo(selected) : null;
  if ($('active-rule-badge') && info) {
    $('active-rule-badge').textContent = info.dimLabel + ' · ' + info.bitCodes;
  }
  if (panel === 'library' || document.activeElement === input) {
    input.placeholder = 'Search figures, postulates, or sources…';
  } else if (selected) {
    input.placeholder = selected.title + (info?.isDraft ? ' · plate' : '');
  } else {
    input.placeholder = 'Search figures or postulates…';
  }
}

function toggleChinese(on) {
  readChinese = on;
  const button = $('book-speech');
  button.setAttribute('aria-pressed', String(on));
  name(button, on ? 'Mute Mandarin narration' : 'Read aloud in Mandarin');
  $('book-voice-status').hidden = true;
}
$('book-speech').onclick = () => {
  toggleChinese(!readChinese);
  setPlaying(readChinese, false);
};
function speakPassage() {
  const n = clock.sample(selected.period), tokens = book.tokensAt(n);
  mandarin ??= createMandarin();
  mandarin.speak(tokens, Math.min(tokens.length - 1, Math.floor(phase * tokens.length)), i => {
    phase = (i + .001) / tokens.length; draw();
  }, () => {
    if (n === selected.period - 1) { phase = 1; setPlaying(false, false); return; }
    clock.next(); phase = 0; transport(); draw(); speakPassage();
  }, () => {
    toggleChinese(false); setPlaying(false, false);
    const voiceStatus = $('book-voice-status');
    voiceStatus.textContent = 'Mandarin speech is unavailable. Enable a Mandarin voice on this device and try again.';
    voiceStatus.hidden = false;
  });
}
window.addEventListener('pagehide', () => { if (book && selected === book.study) setPlaying(false, false); });
function loadBook() {
  if (!bookLoad) bookLoad = Promise.all([
    import('./yijing.js'),
    fetch(new URL('./yijing-text.json', import.meta.url)).then(r => { if (!r.ok) throw Error('Book unavailable'); return r.json(); })
  ]).then(([module, data]) => book = module.createBook(data, readPassage, () => setPlaying(false, false), daoSound))
    .catch(e => { bookLoad = null; throw e; });
  return bookLoad;
}
function readPassage(n, fraction = 0) {
  setPlaying(false, false); clock.set(n); phase = fraction; transport(); draw();
}
const voiceChoice = $('voiced-voice');
let preferredVoice;
try { preferredVoice = localStorage.getItem('dao-narration-voice'); } catch {}
function syncVoiceChoices() {
  if (!selected?.narration) return;
  const tracks = selected.narration;
  voiceChoice.replaceChildren(...tracks.map(track => new Option(track.label, track.id)));
  voiceChoice.value = tracks.find(track => track.id === preferredVoice)?.id || tracks[0].id;
}
function alignNarration() {
  if (!selected?.narration || !narrator || narrator.readyState < 1) return;
  const time = selected.secondsAt(clock.sample(selected.period), phase);
  if (Math.abs(narrator.currentTime - time) > .18) narrator.currentTime = time;
}
function cueVoice() {
  if (!selected?.narration) return;
  if (!narrator) {
    narrator = new Audio();
    narrator.preload = 'auto';
    narrator.addEventListener('loadedmetadata', alignNarration);
  }
  const track = selected.narration[voiceChoice.selectedIndex];
  if (track) {
    setActiveVoicedTrack(track.id);
    if (narrator.getAttribute('src') !== track.src) narrator.src = track.src;
  }
  alignNarration();
  if (playing) narrator.play().catch(() => {}); else narrator.pause();
}
voiceChoice.onchange = () => {
  preferredVoice = voiceChoice.value;
  try { localStorage.setItem('dao-narration-voice', preferredVoice); } catch {}
  cueVoice();
};
function seekVoice(n, part = 0) {
  if (!selected?.narration && selected !== harmonySpheres) return;
  setPlaying(false, false); clock.set(n); phase = part; transport(); draw();
}
$('voiced-turn').oninput = e => seekVoice(Number(e.target.value));
$('voiced-passage').onchange = e => {
  if (e.target.value === '') return;
  if (e.target.value === '256' && selected === voicedSpheres) { $('harmony-reading').click(); return; }
  const n = Number(e.target.value); seekVoice(n, n === 256 ? 40 / 135 : 0);
};
$('voiced-sound').onclick = () => {
  cueVoice(); if (!narrator) return;
  narrator.muted = !narrator.muted;
  $('voiced-sound').setAttribute('aria-pressed', String(narrator.muted));
  name($('voiced-sound'), narrator.muted ? 'Unmute narration' : 'Mute narration');
};
const carryVerse = createCarryVerse($('carry-verse'), () => setPlaying(false, false));
const isCarryStudy = () => selected?.id === 'flip-carry-edges';
$('read-carry-verse').onclick = () => {
  setPlaying(false, false); carryVerse.forget();
  clock.set(0); phase = 0; draw(); setPlaying(true, false);
};
let foldFrame = 0, foldTarget = null;
function stopFold() {
  cancelAnimationFrame(foldFrame); foldFrame = 0; foldTarget = null;
}
function draw() {
  carryVerse.render(isCarryStudy(), clock.value);
  if (book && selected === book.study) {
    const bits = book.render(clock.sample(selected.period), phase);
    showRegister(bits); $('book-copy').hidden = !flags.labels;
  }
  stage.draw(selected, clock, phase, flags);
  if (selected.openingAt) {
    const open = foldTarget ?? (flags.camera && selected.openingAt(stage.yaw, stage.pitch) > .5);
    $('reading-angle').textContent = open ? 'Fold to tree' : 'Open six lines';
  }
  if ($('unified-angle') && !$('unified-angle').hidden) {
    if (selected?.id === 'iching-unified-perspective') {
      const atOverhead = Math.abs(stage.pitch - Math.PI / 2) < .16;
      const atFront = Math.hypot(Math.sin(stage.yaw), Math.sin(stage.pitch)) < .09;
      $('unified-angle').textContent = atFront ? 'Two cubes' : atOverhead ? 'Six lines' : 'Star overhead';
    } else if (selected?.id === 'xiantian-circle-square') {
      const atFront = Math.hypot(Math.sin(stage.yaw), Math.sin(stage.pitch)) < .09;
      $('unified-angle').textContent = atFront ? 'Six-cube' : 'Circle & square';
    }
  }
  const score = $('harmony-score');
  score.hidden = selected !== harmonySpheres || !flags.labels;
  if (!score.hidden) {
    const active = Number(clock.value) - 252;
    if (score.dataset.active !== String(active)) {
      score.dataset.active = String(active);
      const words = score.querySelectorAll('[data-note]');
      words.forEach((word, i) => word.toggleAttribute('data-current', i === active));
      $('harmony-note').textContent = words[active]?.dataset.note || 'Five turns carry eight into one.';
    }
  }
}
function syncReader() {
  const reader = selected?.reader, pair = selected?.id === 'decrease-increase-crowley', original = selected?.id === 'tree-3d';
  const cycle = Boolean(selected?.figureAt);
  if ($('cycle-transport')) $('cycle-transport').hidden = !cycle;
  const flat = selected?.id === 'king-wen-six-dots', spatial = selected?.id === 'king-wen-nested-spheres';
  const isBook = Boolean(book && selected === book.study);
  $('book').hidden = !isBook; document.body.classList.toggle('reading-book', isBook);
  $('book-reading').hidden = selected?.id !== 'nested-spheres-carry' || isBook;
  const reading = selected === voicedSpheres || selected === harmonySpheres || isBook;
  $('harmony-reading').hidden = selected?.id !== 'nested-spheres-carry' || selected === harmonySpheres || isBook;
  const pair3d = selected?.id === 'king-wen-pairs-3d';
  const unified = selected?.id === 'iching-unified-perspective';
  const xiantian = selected?.id === 'xiantian-circle-square';
  document.body.classList.toggle('spatial-pairs', pair3d);
  const projected = selected?.id === 'hexagram-projection';
  document.body.classList.toggle('projected-reading', projected);
  const paired = selected?.id === 'king-wen-pairs' || pair3d || projected || unified;
  if ($('unified-angle')) $('unified-angle').hidden = !(unified || xiantian);
  if ($('hex-unified')) $('hex-unified').hidden = unified || !(paired || xiantian || reader || flat || spatial || selected?.id === 'return-waxing-waning');
  if ($('hex-xiantian')) $('hex-xiantian').hidden = xiantian || !(paired || unified || reader || flat || spatial || selected?.id === 'return-waxing-waning');
  $('hex-projection').hidden = projected || !(paired || reader || flat || selected?.id === 'return-waxing-waning');
  $('reading-angle').hidden = !projected;
  $('hex-pairs-3d').hidden = !(paired && !pair3d);
  $('hex-pairs').hidden = !(reader || flat || spatial || pair3d || unified || isCarryStudy());
  $('hex-pairs').textContent = (pair3d || unified) ? 'Six lines' : 'Thirty-two pairs';
  const sequence = flat || spatial || paired || xiantian, sourceShell = selected?.id === 'nested-spheres-carry';
  $('shell-reading').hidden = !sourceShell && selected?.id !== 'ase-qi';
  $('shell-reading').textContent = reading ? 'Spheres alone' : sourceShell ? 'Àṣẹ / Qì' : 'Nested spheres';
  $('shell-reading').href = reading ? '/dao/nested-spheres-carry/' : '/dao/nested-spheres-carry/?reading=ase-qi';
  $('change-reader').classList.toggle('with-narration', Boolean(selected?.narration) || selected === harmonySpheres);
  $('hex-shells').hidden = reading || (!sourceShell && !flat);
  $('hex-cycle').hidden = !reader && !sequence;
  $('hex-sequence').hidden = !reader && (!cycle || flat);
  $('change-reader').hidden = !reader && !pair && !original && !cycle && !sourceShell && !isCarryStudy() && selected?.id !== 'ase-qi';
  $('change-reader').lastElementChild.hidden = original || cycle || isCarryStudy() || sourceShell || selected?.id === 'ase-qi';
  $('hex-choice').hidden = !reader && !sequence; $('hex-text').hidden = !reader && !cycle; $('hex-atlas').hidden = !pair && !original && !cycle;
  if (cycle) {
    const h = selected.figureAt(clock.sample(selected.period));
    if (sequence) $('hex-choice').value = String(h.number - 1);
    $('hex-text').href = h.sourceUrl;
    $('hex-text').setAttribute('aria-label', 'Read hexagram ' + h.number + ' in Chinese and English');
  }
  $('line-choices').hidden = !reader; $('pair-choice').hidden = !reader;
  if (reader) {
    const i = clock.sample(64);
    $('hex-choice').value = String(i);
    const word = hexagrams[i].word;
    const rule = word === word.split('').reverse().join('') ? 'Flip all lines' : 'Turn upside down';
    $('pair-choice').textContent = rule + ' → ' + hexagrams[i ^ 1].number;
    $('hex-text').href = hexagrams[i].sourceUrl;
    $('hex-text').setAttribute('aria-label', 'Read hexagram ' + (i + 1) + ' in Chinese and English');
  }
}
function readHexagram(i) {
  setPlaying(false); clock.set(i); phase = 0; transport(); draw();
}
for (const [i, h] of hexagrams.entries()) {
  const opt = document.createElement('option'); opt.value = String(i); opt.textContent = h.number + ' · ' + h.name + ' · ' + h.gloss;
  $('hex-choice').append(opt);
}
$('pair-choice').onclick = () => readHexagram(clock.sample(64) ^ 1);
$('hex-choice').onchange = e => readHexagram(Number(e.target.value));
for (let n = 1; n <= 6; n++) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = String(n);
  name(b, 'Flip line ' + n + (n === 1 ? ' (first)' : n === 6 ? ' (sixth)' : ''));
  b.onclick = () => readHexagram(changeLine(clock.sample(64), n)); $('line-choices').append(b);
}
function showRegister(word) {
  $('register').hidden = word === '';
  if ($('binary-word').textContent !== word) {
    $('binary-word').textContent = word;
    $('binary-dots').textContent = word.replace(/0/g, '○').replace(/1/g, '●');
    $('register').setAttribute('aria-label', (selected === book?.study ? 'Figure bits ' : 'Turn ' + clock.value + ', binary ') + word);
  }
}
function currentWord() {
  return selected?.wordAt ? selected.wordAt(clock.sample(selected.period), clock.value) : selected?.figureAt ? selected.figureAt(clock.sample(selected.period)).word : clock.value.toString(2);
}
function maybeSonifyTurn() {
  if (!daoSound.enabled || !selected) return;
  if (selected.narration || (isCarryStudy() && carryVerse.following) || (book && selected === book.study && readChinese)) return;
  daoSound.sonifyTurn(selected, clock.sample(selected.period), clock.value, currentWord());
}
function canWrapFrames() {
  return Boolean(selected && (selected.period ?? 0) > 1 && selected.firstTurn == null && !selected.narration && !isCarryStudy() && selected !== book?.study);
}
function transport() {
  syncReader();
  const score = selected === harmonySpheres;
  $('voiced-controls').hidden = !selected?.narration && !score;
  for (const id of ['voiced-passage', 'voiced-voice', 'voiced-sound']) $(id).hidden = score;
  $('voiced-turn').min = score ? selected.firstTurn : 0;
  if (score) $('voiced-turn').value = Number(clock.value);
  if (selected?.narration) {
    const n = clock.sample(selected.period);
    $('voiced-turn').value = n;
    $('voiced-passage').value = [35, 49, 255, 256].includes(n) ? String(n) : '';
  }
  showRegister(currentWord());

  const hasFrames = (selected?.period ?? 0) > 1;
  $('previous-turn').hidden = !hasFrames;
  $('step').hidden = !hasFrames;
  $('previous-turn').disabled = !hasFrames || (!canWrapFrames() && clock.value <= BigInt(selected?.firstTurn ?? 0));

  const key = playing ? 'pause' : 'play';
  if ($('play').dataset.icon !== key) {
    $('play').dataset.icon = key;
    $('play').innerHTML = icon(key);
    name($('play'), playing ? 'Pause' : 'Play');
  }
}
function motion(now) {
  frame = 0; if (!playing) return;
  if (isCarryStudy() && carryVerse.following) {
    const target = BigInt(carryVerse.position());
    while (clock.value < target) clock.next();
    phase = carryVerse.elapsedSinceTurn() / selected.turnMs; transport(); draw(); lastTime = now;
    if (!carryVerse.ended) { frame = requestAnimationFrame(motion); return; }
    carryVerse.pause(); carryVerse.forget();
  }
  const elapsed = lastTime ? Math.min(250, now - lastTime) : 0; lastTime = now;
  let duration = selected.turnDuration?.(clock.sample(selected.period)) || selected.turnMs || 640;
  let remaining = phase * duration + elapsed, changed = false;
  while (remaining >= duration) {
    if ((selected.narration || selected === harmonySpheres) && clock.value === BigInt(selected.period - 1)) {
      phase = 1; setPlaying(false, false); draw(); return;
    }
    remaining -= duration; clock.next(); changed = true;
    if (selected.stopOnLast && clock.sample(selected.period) === selected.period - 1) {
      phase = 0; setPlaying(false, false); draw(); return;
    }
    duration = selected.turnDuration?.(clock.sample(selected.period)) || selected.turnMs || 640;
  }
  phase = remaining / duration;
  if (selected.narration && narrator && !narrator.paused && Math.abs(narrator.currentTime - selected.secondsAt(clock.sample(selected.period), phase)) > .4) cueVoice();
  if (stopAtTurn !== null && clock.value >= stopAtTurn) {
    phase = 0; setPlaying(false, false); draw(); return;
  }
  if (changed) { transport(); maybeSonifyTurn(); }
  if (changed || selected.activeMotion?.() || ((flags.interpolate || selected.narration || selected === book?.study) && now >= nextPaint)) { draw(); nextPaint = now + 1000 / 30; }
  frame = requestAnimationFrame(motion);
}
function setPlaying(value, remember = true) {
  stopAtTurn = null;
  if (remember && selected && !selected.reader && !selected.startPaused) autoplay = value;
  if (value && (selected?.narration || selected === harmonySpheres) && phase >= 1) { clock.set(selected.firstTurn ?? 0); phase = 0; }
  if (book && selected === book.study && readChinese && value && phase >= 1) { clock.set(0); phase = 0; draw(); }
  playing = value;
  if (value && selected?.stopOnLast && clock.sample(selected.period) === selected.period - 1) {
    clock.set(0); phase = 0; draw();
  }
  if (value && isCarryStudy()) carryVerse.start(clock.value);
  else carryVerse.pause();
  if (selected?.narration) { if (playing) cueVoice(); else narrator?.pause(); }
  lastTime = 0; if (frame) cancelAnimationFrame(frame); frame = 0;
  mandarin?.stop();
  transport();
  if (playing) {
    if (book && selected === book.study && readChinese) speakPassage();
    else frame = requestAnimationFrame(motion);
  }
}

function showPanel(next, restore = false, keepSearchFocus = false) {
  const prev = panel; panel = next;
  $('study-sheet').hidden = next !== 'sheet';
  $('sheet-toggle').setAttribute('aria-expanded', String(next === 'sheet'));
  $('library').hidden = next !== 'library';
  $('library-count').hidden = next !== 'library';
  document.body.classList.toggle('browsing', next === 'library' || next === 'chart');
  $('index-toggle').setAttribute('aria-expanded', String(next === 'library'));
  if ($('big-chart-trigger')) $('big-chart-trigger').setAttribute('aria-expanded', String(next === 'chart'));
  if (next === 'chart') bigChart.open();
  else bigChart.close();
  syncSearchPlaceholder();
  if (next === 'library') {
    buildIndex();
    sortLibraryDom();
    filterLibrary();
    updateLibraryReadout(selected);
    if (!keepSearchFocus) {
      const el = $('index').querySelector('[aria-current="true"]:not([hidden])');
      if (el) { el.focus({preventScroll: true}); el.scrollIntoView({block: 'center'}); }
    }
  } else if (next === 'sheet') {
    $('history-title').focus();
  } else if (restore && prev) {
    $(prev === 'library' ? 'index-toggle' : prev === 'chart' ? 'big-chart-trigger' : 'sheet-toggle')?.focus();
  }
}

function restoreView(previewTurn) {
  stopFold();
  if (stopAtTurn !== null) setPlaying(false, false);
  const view = intendedView(selected);
  Object.assign(flags, view.flags);
  stage.yaw = view.yaw; stage.pitch = view.pitch; stage.zoom = 1;
  clock.set(previewTurn ?? selected.firstTurn ?? view.turn); phase = 0; lastTime = 0;
  layers(); transport();
}

// Jump to the closest study obtained by flipping a single generative rule bit.
function flipStudyRuleBit(bitIdx) {
  if (!selected) return;
  const curBase = byId.get(selected.id) || selected;
  const curInfo = studyInfo(curBase);
  let targetMask = curInfo.mask ^ (1 << bitIdx);
  if (targetMask === 0) {
    targetMask = bitIdx === 0 ? 2 : 1;
  }
  const wantOn = Boolean(targetMask & (1 << bitIdx));
  const list = sortedStudies().filter(s => s.id !== curBase.id && !studyInfo(s).isDraft);
  const curPos = Math.max(0, list.indexOf(curBase));

  let best = null, bestScore = Infinity;
  for (let idx = 0; idx < list.length; idx++) {
    const cand = list[idx];
    const info = studyInfo(cand);
    const hasBit = Boolean(info.mask & (1 << bitIdx));
    const bitPenalty = hasBit === wantOn ? 0 : 100;
    const hDist = hammingDistance(info.mask, targetMask);
    const dimDist = Math.abs(info.dim - curInfo.dim);
    const ringDist = Math.min(Math.abs(idx - curPos), list.length - Math.abs(idx - curPos)) / list.length;
    const score = bitPenalty + hDist * 10 + dimDist * 1.5 + ringDist;
    if (score < bestScore) {
      bestScore = score;
      best = cand;
    }
  }
  if (best) select(best.id, 'push', true);
}

// Build the 6 interactive rule-bit buttons inside #study-sheet once.
const sheetBitButtons = [];
for (const rb of RULE_BITS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'rule-chip';
  btn.dataset.bit = String(rb.bit);
  btn.onclick = () => flipStudyRuleBit(rb.bit);
  $('study-bit-buttons').append(btn);
  sheetBitButtons.push(btn);
}

$('browse-same-rules').onclick = () => {
  if (!selected) return;
  const info = studyInfo(selected);
  activeRuleMask = info.mask;
  draftParentFilter = null;
  syncOrgControls();
  showPanel('library');
};

// Build chronological draft chain (d00..Face) for any study
function draftChainForStudy(base) {
  const thread = THREADS.find(t => t.face === base.id || t.steps.includes(base.id));
  if (thread) {
    const uniq = [...new Set(thread.steps)].filter(id => byId.has(id));
    if (!uniq.includes(thread.face) && byId.has(thread.face)) uniq.push(thread.face);
    return uniq;
  }
  const info = studyInfo(base);
  const faceId = info.draftOf || base.id;
  const kids = (draftsByParent.get(faceId) || []).filter(id => byId.has(id));
  if (kids.length) return [...kids, faceId];
  return [base.id];
}

// Smooth One-Shot 2D <-> 3D/4D projection homotopy (zero cuts)
let dimAnimFrame = 0, flatTarget = 0;
function toggleDimensionHomotopy() {
  if (!selected) return;
  flatTarget = flatTarget > 0.5 ? 0 : 1;
  if ($('dim-toggle')) {
    const info = studyInfo(selected);
    $('dim-toggle').textContent = flatTarget > 0.5 ? '2D' : info.dimLabel;
    $('dim-toggle').setAttribute('aria-pressed', String(flatTarget > 0.5));
  }
  if (dimAnimFrame) cancelAnimationFrame(dimAnimFrame);
  const stepHomotopy = () => {
    const diff = flatTarget - (stage.flatBlend || 0);
    if (Math.abs(diff) < 0.008) {
      stage.flatBlend = flatTarget;
      dimAnimFrame = 0;
      draw();
      return;
    }
    stage.flatBlend = (stage.flatBlend || 0) + diff * 0.18;
    draw();
    dimAnimFrame = requestAnimationFrame(stepHomotopy);
  };
  dimAnimFrame = requestAnimationFrame(stepHomotopy);
}

// Live Constructive Layer Peel Cycle (L0 Places -> L1 Lines -> L2 Planes -> L3 Ruled -> L4/L5 Shells -> L6 Full)
let constructiveRung = null;
function applyConstructiveLayer(lv) {
  constructiveRung = lv;
  const view = intendedView(selected);
  if (lv === 0) {
    flags.geometry = false;
  } else if (lv === 1) {
    flags.geometry = true; flags.edges = true; flags.faces = false; flags.shading = false; flags.labels = false;
  } else if (lv === 2) {
    flags.geometry = true; flags.edges = true; flags.faces = true; flags.shading = false; flags.trails = false;
  } else if (lv === 3) {
    flags.geometry = true; flags.edges = true; flags.faces = false; flags.shading = false; flags.trails = true;
  } else if (lv === 4) {
    flags.geometry = true; flags.edges = true; flags.faces = !view.flags ? true : view.flags.faces; flags.shading = false; flags.trails = true;
  } else if (lv === 5) {
    flags.geometry = true; flags.edges = true; flags.faces = true; flags.shading = true; flags.trails = true;
  } else {
    Object.assign(flags, view.flags);
    constructiveRung = null;
  }
  if ($('layer-cycle')) {
    const info = studyInfo(selected);
    $('layer-cycle').textContent = constructiveRung !== null ? ('L' + constructiveRung) : info.layerCode;
    $('layer-cycle').setAttribute('aria-pressed', String(constructiveRung !== null));
  }
  layers();
}

function cycleConstructiveLayer() {
  if (!selected) return;
  const info = studyInfo(selected);
  const cur = constructiveRung !== null ? constructiveRung : info.layer;
  const nxt = (cur + 1) % 7;
  applyConstructiveLayer(nxt === info.layer ? null : nxt);
  updateHistory();
}

const bigChart = createBigChart({
  getStudies: () => order,
  getInfo: s => studyInfo(s),
  getSelected: () => byId.get(selected?.id) || selected,
  getLight: () => stage.light,
  onSelect: id => {
    showPanel(null, false);
    select(id, 'push', false);
  },
  onClose: () => showPanel(null, true),
});

if ($('big-chart-trigger')) $('big-chart-trigger').onclick = () => showPanel(panel === 'chart' ? null : 'chart', true);
if ($('open-big-chart-lib')) $('open-big-chart-lib').onclick = () => showPanel('chart', false);
if ($('dim-toggle')) $('dim-toggle').onclick = toggleDimensionHomotopy;
if ($('axis-toggle-2d3d')) $('axis-toggle-2d3d').onclick = toggleDimensionHomotopy;
if ($('layer-cycle')) $('layer-cycle').onclick = cycleConstructiveLayer;

function updateHistory() {
  const base = byId.get(selected.id) || selected;
  const i = order.indexOf(base);
  const firstRadial = order.findIndex(s => s.id === 'film-polygons-radial-polygons');
  const firstDecember8 = order.findIndex(s => s.id === 'carry-center');
  const day = selected.day ?? (selected === voicedSpheres ? 9 : ['king-wen-six-dots', 'king-wen-nested-spheres', 'ase-qi'].includes(selected.id) ? 9 : i < firstRadial ? 6 : i < firstDecember8 ? 7 : 8);
  const view = intendedView(selected);
  const info = studyInfo(base);

  // Sync Topbar 5-Axis Locator Pill
  if ($('topbar-cluster-label')) $('topbar-cluster-label').textContent = info.clusterShort;
  if ($('topbar-bigcount-label')) $('topbar-bigcount-label').textContent = info.bigCountShort;
  if ($('dim-toggle')) {
    $('dim-toggle').textContent = flatTarget > 0.5 ? '2D' : info.dimLabel;
    $('dim-toggle').setAttribute('aria-pressed', String(flatTarget > 0.5));
  }
  if ($('layer-cycle')) {
    $('layer-cycle').textContent = constructiveRung !== null ? ('L' + constructiveRung) : info.layerCode;
    $('layer-cycle').setAttribute('aria-pressed', String(constructiveRung !== null));
  }

  $('history-title').textContent = selected.title;
  $('history-meta').textContent =
    info.bigCount + ' · December ' + day + ', 2026 · ' + info.layerCode + ' (' + info.layerShort + ') · ' +
    info.dimLabel + ' · ' + info.clusterShort + ' · ' + (info.isDraft ? 'Working plate' : 'Figure') +
    ' ' + (i + 1) + ' of ' + order.length;
  $('study-bitword').textContent = info.bitWord + ' · ' + info.bitNames;

  // Populate Axis 5: Big Chart Cluster block
  if ($('axis-cluster-name')) $('axis-cluster-name').textContent = info.clusterLabel;
  if ($('axis-open-chart')) {
    $('axis-open-chart').onclick = () => {
      showPanel('chart', false);
      bigChart.open({clusterId: null});
    };
  }
  if ($('axis-browse-cluster')) {
    $('axis-browse-cluster').onclick = () => {
      activeCollection = info.clusterId;
      draftParentFilter = null;
      syncOrgControls();
      showPanel('library');
    };
  }

  // Populate Axis 1: Big-Count Time-Based Draft Stepper
  const chain = draftChainForStudy(base);
  const cPos = Math.max(0, chain.indexOf(base.id));
  if ($('axis-bigcount-code')) {
    $('axis-bigcount-code').textContent = info.bigCount + (chain.length > 1 ? (' · step ' + (cPos + 1) + '/' + chain.length) : (' · #' + (i + 1)));
  }
  if ($('axis-prev-draft')) {
    $('axis-prev-draft').onclick = () => {
      if (chain.length > 1) select(chain[(cPos - 1 + chain.length) % chain.length], 'push', true);
      else neighbor(-1, true);
    };
  }
  if ($('axis-next-draft')) {
    $('axis-next-draft').onclick = () => {
      if (chain.length > 1) select(chain[(cPos + 1) % chain.length], 'push', true);
      else neighbor(1, true);
    };
  }
  const stepsEl = $('axis-draft-steps');
  if (stepsEl) {
    stepsEl.replaceChildren();
    if (chain.length > 1) {
      chain.slice(0, 12).forEach((stepId, idx) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'rule-chip';
        const isFace = idx === chain.length - 1 || (!studyInfo(byId.get(stepId))?.isDraft);
        chip.textContent = isFace ? '★ Face' : ('d' + String(idx).padStart(2, '0'));
        chip.setAttribute('aria-pressed', String(stepId === base.id));
        name(chip, byId.get(stepId)?.title || stepId);
        chip.onclick = () => select(stepId, 'push', true);
        stepsEl.append(chip);
      });
    }
  }

  // Populate Axes 2 & 3: Constructive Layers (L0..L6) & Dimension Homotopy
  if ($('axis-layer-code')) $('axis-layer-code').textContent = info.layerCode + ' ' + info.layerShort;
  if ($('axis-dim-code')) $('axis-dim-code').textContent = info.dimLabel;
  const layerChipsEl = $('axis-layer-chips');
  if (layerChipsEl) {
    layerChipsEl.replaceChildren();
    for (const lv of LAYERS_LADDER) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'rule-chip';
      const activeLv = constructiveRung !== null ? constructiveRung : info.layer;
      chip.textContent = (activeLv === lv.level ? '● ' : '○ ') + lv.code + ' ' + lv.short;
      chip.setAttribute('aria-pressed', String(activeLv === lv.level));
      name(chip, lv.label);
      chip.onclick = () => {
        applyConstructiveLayer(lv.level === info.layer ? null : lv.level);
        updateHistory();
      };
      layerChipsEl.append(chip);
    }
  }

  // Populate Axis 4: Structural Isomorphisms across clusters
  if ($('axis-iso-code')) $('axis-iso-code').textContent = info.isoCode + ' · ' + info.isoShort + ' (' + info.shapeHash.slice(0, 8) + ')';
  if ($('axis-browse-iso')) {
    $('axis-browse-iso').onclick = () => {
      activeIsoFilter = info.isoId;
      activeCollection = 'all';
      draftParentFilter = null;
      syncOrgControls();
      showPanel('library');
    };
  }
  const isoPeersEl = $('axis-iso-peers');
  if (isoPeersEl) {
    isoPeersEl.replaceChildren();
    // Pick up to 5 structurally isomorphic figures from OTHER clusters in The Big Chart!
    const seenClusters = new Set([info.clusterId]);
    const crossPeers = [];
    for (const cand of order) {
      if (cand.id === base.id) continue;
      const ci = studyInfo(cand);
      if (ci.isDraft || ci.isoId !== info.isoId) continue;
      if (!seenClusters.has(ci.clusterId) || crossPeers.length < 2) {
        seenClusters.add(ci.clusterId);
        crossPeers.push({study: cand, info: ci});
        if (crossPeers.length >= 5) break;
      }
    }
    for (const peer of crossPeers) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'rule-chip';
      chip.textContent = '[' + peer.info.clusterShort + '] ' + peer.study.title.split(' · ')[0];
      name(chip, 'Isomorphic twin in ' + peer.info.clusterLabel + ': ' + peer.study.title);
      chip.onclick = () => select(peer.study.id, 'push', true);
      isoPeersEl.append(chip);
    }
  }

  bigChart.sync();

  for (const [idx, rb] of RULE_BITS.entries()) {
    const on = info.bits[idx];
    const btn = sheetBitButtons[idx];
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = (on ? '● ' : '○ ') + rb.code + ' ' + rb.short;
    name(btn, (on ? 'Drop ' : 'Add ') + rb.label + ' to step to the nearest figure');
  }

  const lineage = $('draft-lineage');
  lineage.replaceChildren();
  const childDrafts = draftsByParent.get(base.id);
  if (info.isDraft && info.draftOf && byId.has(info.draftOf)) {
    const parentStudy = byId.get(info.draftOf);
    lineage.append('Working plate for ');
    const jump = document.createElement('button');
    jump.type = 'button';
    jump.textContent = parentStudy.title + ' →';
    jump.onclick = () => select(parentStudy.id, 'push', panel === 'sheet');
    lineage.append(jump);
    lineage.hidden = false;
  } else if (childDrafts?.length) {
    const openDrafts = document.createElement('button');
    openDrafts.type = 'button';
    openDrafts.textContent = childDrafts.length + ' working ' + (childDrafts.length === 1 ? 'plate' : 'plates') + ' →';
    openDrafts.onclick = () => {
      activeScope = 'drafts';
      draftParentFilter = base.id;
      activeRuleMask = 0;
      activeCollection = 'all';
      if ($('dao-search')) $('dao-search').value = '';
      syncOrgControls();
      showPanel('library');
    };
    lineage.append(openDrafts);
    lineage.hidden = false;
  } else {
    lineage.hidden = true;
  }

  $('history-note').textContent = view.note;

  // Populate Formal Dictionary crosswalk block inside #study-sheet
  const dictBlock = $('dictionary-block');
  if (dictBlock) {
    const linked = stationsForStudy(base, info);
    const countEl = $('dictionary-station-count');
    const openEl = $('dictionary-open-link');
    const listEl = $('dictionary-stations');
    if (countEl) {
      countEl.textContent = linked.map(st => '#' + st.n + ' ' + st.id).join(' · ');
    }
    if (openEl && linked[0]) {
      openEl.href = '/dao/dictionary/?station=' + encodeURIComponent(linked[0].id);
    }
    if (listEl) {
      listEl.replaceChildren();
      for (const st of linked) {
        const row = document.createElement('div');
        row.className = 'dict-station-row';

        const top = document.createElement('div');
        top.className = 'dict-station-top';

        const link = document.createElement('a');
        link.className = 'dict-station-link';
        link.href = '/dao/dictionary/?station=' + encodeURIComponent(st.id);
        link.textContent = '#' + st.n + ' · ' + st.id + ' · ' + st.head;

        const badge = document.createElement('span');
        badge.className = 'dict-station-badge';
        badge.textContent = st.level + ' · ' + st.kind;

        top.append(link, badge);

        const sub = document.createElement('div');
        sub.className = 'dict-station-sub';

        const formula = document.createElement('code');
        formula.className = 'dict-station-formula';
        formula.textContent = st.formula || st.proof || '';

        const posts = transitivePostulates(st.id).map(pid => POSTULATE_BY_ID.get(pid)?.label || pid);
        const postSpan = document.createElement('span');
        postSpan.className = 'dict-station-posts';
        postSpan.textContent = posts.length ? 'Postulates: ' + posts.join(', ') : '0 outside postulates';

        sub.append(formula, postSpan);
        row.append(top, sub);
        listEl.append(row);
      }
    }
  }

  const source = $('history-source');
  const srcText = selected.source.replace(/^Thread · /, '').split('/').pop();
  source.replaceChildren();
  if (selected.sourceUrl) {
    const link = document.createElement('a'); link.href = selected.sourceUrl;
    link.textContent = srcText; link.style.color = 'inherit';
    source.append(link);
  } else {
    source.append(srcText);
  }
  if (selected.draftUrl) {
    const draftLink = document.createElement('a'); draftLink.href = selected.draftUrl;
    draftLink.textContent = (selected.draftLabel || 'Working plate') + ' ↗'; draftLink.style.color = 'inherit';
    source.append(' · ', draftLink);
  }
  $('history-view').textContent = view.framing;
  syncSearchPlaceholder();
}

function select(id, mode = 'push', keepSheet = false) {
  if (byId.get(id)?.standalone) {
    const path = id === 'glyph-symbol-edition-reader' ? '/dao/glyphs/reader/' : '/dao/' + id + '/';
    if (mode === 'none') location.replace(path); else location.assign(path);
    return;
  }
  const receivedTarget = id === 'iching-unified-perspective' || id === 'hexagram-projection' || id === 'king-wen-pairs-3d' || id === 'king-wen-pairs' || id === 'king-wen-six-dots' || id === 'king-wen-nested-spheres';
  const receivedSource = selected?.reader || selected?.id === 'iching-unified-perspective' || selected?.id === 'hexagram-projection' || selected?.id === 'king-wen-pairs-3d' || selected?.id === 'king-wen-pairs' || selected?.id === 'king-wen-six-dots' || selected?.id === 'king-wen-nested-spheres';
  const fromAtlas = receivedTarget && receivedSource ? clock.value :
    (id === 'hexagram-projection' || id === 'iching-unified-perspective') && (selected?.id === 'return-waxing-waning' || selected?.id === 'xiantian-circle-square') ? selected.figureAt(clock.sample(selected.period)).number - 1 : undefined;
  const fromCycle = selected?.figureAt && id === 'i-ching-64' ? selected.figureAt(clock.sample(selected.period)) : null;
  const fromPair = selected?.id === 'decrease-increase-crowley' && id === 'i-ching-64';
  const pairTurn = fromPair ? clock.sample(8) : 0;
  narrator?.pause(); mandarin?.stop(); toggleChinese(false);
  const params = new URLSearchParams(location.search);
  const reading = id === voicedSpheres.id && mode === 'none' && params.get('reading');
  if (reading === 'yijing' && !book) {
    if (selected) setPlaying(false, false);
    const target = location.href;
    $('caption').textContent = 'Loading 周易…';
    loadBook().then(() => { if (location.href === target) select(id, 'none'); }).catch(() => { if (location.href === target) $('caption').textContent = 'Could not load the book. Reload to retry.'; });
    return;
  }
  selected = reading === 'yijing' ? book.study : reading === 'harmony' ? harmonySpheres : reading === 'ase-qi' ? voicedSpheres : (byId.get(id) || order[0]);
  phase = 0; lastTime = 0;
  flatTarget = 0; stage.flatBlend = 0; constructiveRung = null;
  syncVoiceChoices();
  const shouldPlay = autoplay && !selected.reader && !selected.startPaused;
  const turnParam = mode === 'none' && (selected.narration || selected === harmonySpheres) ? new URLSearchParams(location.search).get('turn') : null;
  const requested = turnParam !== null && /^\d{1,3}$/.test(turnParam) ? Math.max(selected.firstTurn ?? 0, Math.min(256, Number(turnParam))) : undefined;
  const figureParam = mode === 'none' && (selected.id === 'hexagram-projection' || selected.id === 'iching-unified-perspective') ? params.get('figure') : null;
  const figureIndex = /^(?:[1-9]|[1-5][0-9]|6[0-4])$/.test(figureParam) ? Number(figureParam) - 1 : undefined;
  restoreView((reading === 'yijing' ? book.address(params) : undefined) ?? figureIndex ?? requested ?? fromAtlas ?? (shouldPlay ? undefined : selected.previewTurn));
  if (selected.pending?.()) { const waitingFor = selected; selected.whenReady?.(() => { if (selected === waitingFor) { syncTreatment(); draw(); } }); }
  syncTreatment();
  setPlaying(shouldPlay, false);
  updateHistory();
  if (fromCycle) readHexagram(fromCycle.number - 1);
  if (fromPair) readHexagram(pairTurn >= 2 && pairTurn < 6 ? 41 : 40);
  if (mode === 'push' && (activeId() !== selected.id || params.has('reading'))) {
    history.pushState(null, '', document.documentElement.hasAttribute('data-study-pages') ? '/dao/' + encodeURIComponent(selected.id) + '/' : '#' + encodeURIComponent(selected.id));
  }
  document.title = selected.title + ' — Dao · Futuro';
  $('world').setAttribute('aria-label', selected.title + '. Swipe for another figure, drag to turn, left and right arrows step turns, space pauses.');

  for (const el of $('index').children) {
    if (el.dataset.id) el.setAttribute('aria-current', String(el.dataset.id === selected.id));
  }
  if (panel === 'library') showPanel(null, false);
  else if (panel === 'sheet' && !keepSheet) syncSearchPlaceholder();
}

$('book-reading').onclick = $('harmony-reading').onclick = $('shell-reading').onclick = e => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const url = new URL(e.currentTarget.href);
  if (selected?.id === 'ase-qi') url.searchParams.set('turn', String(clock.sample(selected.period)));
  history.pushState(null, '', url);
  select(voicedSpheres.id, 'none');
};
if ($('unified-angle')) {
  $('unified-angle').onclick = () => {
    stopFold();
    if (!flags.camera) { stage.yaw = stage.pitch = 0; flags.camera = true; layers(); }
    const yaw0 = Math.atan2(Math.sin(stage.yaw), Math.cos(stage.yaw)), pitch0 = stage.pitch;
    let targetYaw = 0, targetPitch = 0;
    if (selected?.id === 'iching-unified-perspective') {
      const atOverhead = Math.abs(pitch0 - Math.PI / 2) < .16;
      const atFront = Math.hypot(Math.sin(yaw0), Math.sin(pitch0)) < .09;
      if (atFront) { targetYaw = .56; targetPitch = .34; }
      else if (!atOverhead) { targetYaw = 0; targetPitch = Math.PI / 2; }
      else { targetYaw = 0; targetPitch = 0; }
    } else {
      const atFront = Math.hypot(Math.sin(yaw0), Math.sin(pitch0)) < .09;
      targetYaw = atFront ? .56 : 0;
      targetPitch = atFront ? .34 : 0;
    }
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 950;
    const start = performance.now();
    function glide(now) {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const s = t * t * (3 - 2 * t);
      stage.yaw = yaw0 + (targetYaw - yaw0) * s;
      stage.pitch = pitch0 + (targetPitch - pitch0) * s;
      if (t < 1) foldFrame = requestAnimationFrame(glide); else stopFold();
      draw();
    }
    glide(start);
  };
}
$('reading-angle').onclick = () => {
  const open = !(foldTarget ?? (flags.camera && selected.openingAt(stage.yaw, stage.pitch) > .5));
  stopFold();
  if (!flags.camera) { stage.yaw = stage.pitch = 0; flags.camera = true; layers(); }
  const yaw = Math.atan2(Math.sin(stage.yaw), Math.cos(stage.yaw)), pitch = stage.pitch;
  const target = open ? selected.readingPitch : 0;
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1200;
  const start = performance.now();
  foldTarget = open;
  function fold(now) {
    const t = duration ? Math.min(1, (now - start) / duration) : 1;
    const s = t * t * (3 - 2 * t);
    stage.yaw = yaw * (1 - s); stage.pitch = pitch + (target - pitch) * s;
    if (t < 1) foldFrame = requestAnimationFrame(fold); else stopFold();
    draw();
  }
  fold(start);
};
// Keep the live canvas when following a study link within the gallery.
$('change-reader').addEventListener('click', e => {
  const link = e.target.closest('a[data-study]');
  if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); select(link.dataset.study);
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function swipeSequence() {
  const sorted = sortedStudies();
  const base = byId.get(selected?.id) || order[0];
  const curInfo = studyInfo(base);
  let seq = sorted.filter(s => {
    const info = studyInfo(s);
    if (activeScope === 'canon') return !info.isDraft;
    if (activeScope === 'drafts') return info.isDraft;
    return true;
  });
  if (activeRuleMask !== 0 && (curInfo.mask & activeRuleMask) === activeRuleMask) {
    const ruleMatched = seq.filter(s => (studyInfo(s).mask & activeRuleMask) === activeRuleMask);
    if (ruleMatched.length > 1) seq = ruleMatched;
  }
  return seq.length ? seq : sorted;
}

function neighbor(delta, withSlide = false) {
  const seq = swipeSequence();
  const base = byId.get(selected?.id) || order[0];
  let cur = seq.indexOf(base);
  if (cur < 0) {
    const parent = studyInfo(base)?.draftOf;
    cur = parent ? seq.findIndex(s => s.id === parent) : 0;
    if (cur < 0) cur = 0;
  }
  const next = seq[(cur + delta + seq.length) % seq.length];
  if (!next) return;
  const surface = $('world');
  const keepSheet = panel === 'sheet';
  if (withSlide && !reducedMotion.matches && surface.animate) {
    surface.style.transform = '';
    select(next.id, 'push', keepSheet);
    surface.animate([
      {transform: 'translateX(' + (delta > 0 ? '30px' : '-30px') + ')', opacity: 0.45},
      {transform: 'none', opacity: 1}
    ], {duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)'});
  } else {
    surface.style.transform = '';
    select(next.id, 'push', keepSheet);
  }
}

// ── Matte Black Invisible-Grid Study Field & Top Search Bar ──
let thumbnailStage, observer;
const visibleTiles = new Set();
const entryMap = new Map();
let paintJob = 0, lastSortedKey = '';

function currentLightSignature() {
  const L = stage.light;
  if (!L || L.mode === 'dark') return 'dark';
  if (L.mode === 'light') return 'light';
  if (L.mode === 'crease') return 'crease:' + Math.round(L.angle * 20);
  return 'dial:' + Math.round((L.value ?? 0) * 20);
}

function scheduleThumbnailPaint() {
  if (paintJob || panel !== 'library' || !thumbnailStage) return;
  paintJob = requestAnimationFrame(function paint() {
    paintJob = 0;
    if (panel !== 'library') return;
    thumbnailStage.light = stage.light;
    const sig = currentLightSignature();
    const start = performance.now();
    for (const entry of visibleTiles) {
      if (entry.hidden || entry.dataset.painted === sig) continue;
      const s = byId.get(entry.dataset.id);
      if (!s) continue;
      if (s.pending?.()) { s.whenReady?.(scheduleThumbnailPaint); continue; }
      const n = s.previewTurn ?? (s.id === 'double-tetrahedron-whole-turn' ? 15 : s.id === 'nested-spheres-carry' ? 63 : Math.floor((s.period - 1) * .63));
      const view = intendedView(s);
      thumbnailStage.yaw = view.yaw; thumbnailStage.pitch = view.pitch;
      thumbnailStage.draw(s, new Counter(BigInt(n)), .3, {...view.flags, labels: false});
      const canvas = entry.firstElementChild;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(thumbnailStage.canvas, 0, 0);
      entry.dataset.painted = sig;
      if (performance.now() - start > 7) { scheduleThumbnailPaint(); return; }
    }
  });
}

function updateLibraryReadout(studyOrId) {
  const readout = $('library-readout');
  if (!readout) return;
  readout.replaceChildren();

  const q = ($('dao-search')?.value || '').trim();
  const dictMatch = q ? matchDictionaryQuery(q) : null;
  if (dictMatch) {
    const pill = document.createElement('a');
    pill.className = 'dict-match-pill';
    pill.href = '/dao/dictionary/?station=' + encodeURIComponent(dictMatch.station.id);
    pill.textContent = dictMatch.kind === 'rosetta'
      ? dictMatch.rosetta.id + ' · ' + dictMatch.rosetta.term.split(' (')[0] + ' → #' + dictMatch.station.n + ' ' + dictMatch.station.head + ' ↗'
      : '#' + dictMatch.station.n + ' ' + dictMatch.station.id + ' · ' + dictMatch.station.head + ' ↗';
    readout.append(pill);
  }

  const s = typeof studyOrId === 'string' ? byId.get(studyOrId) : (byId.get(studyOrId?.id) || studyOrId);
  if (!s) return;
  const info = studyInfo(s);
  let suffix = '';
  if (info.isDraft && info.draftOf && byId.has(info.draftOf)) {
    suffix = ' · Plate for ' + byId.get(info.draftOf).title;
  }
  const primarySt = stationsForStudy(s, info)[0];
  const stTag = primarySt ? ' · #' + primarySt.n + ' ' + primarySt.id : '';
  const txt = document.createElement('span');
  txt.className = 'library-readout-text';
  txt.textContent = '[' + info.clusterShort + '] ' + s.title + ' · ' + info.bigCountShort + ' · ' + info.layerCode + ' · ' + info.dimLabel + ' · ' + info.isoShort + stTag + suffix;
  readout.append(txt);
}

function sortLibraryDom() {
  const indexEl = $('index');
  if (!indexEl || !entryMap.size || lastSortedKey === activeOrderMode) return;
  lastSortedKey = activeOrderMode;
  const sorted = sortedStudies();
  const frag = document.createDocumentFragment();
  for (const s of sorted) {
    const el = entryMap.get(s.id);
    if (el) frag.append(el);
  }
  const emptyEl = indexEl.querySelector('.library-empty');
  if (emptyEl) frag.append(emptyEl);
  indexEl.append(frag);
}

function syncOrgControls() {
  const scopeEl = $('scope-tabs');
  if (scopeEl) {
    for (const btn of scopeEl.children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.scope === activeScope));
    }
  }
  const orderEl = $('order-tabs');
  if (orderEl) {
    for (const btn of orderEl.children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.order === activeOrderMode));
    }
  }
  const ruleEl = $('rule-filters');
  if (ruleEl) {
    for (const btn of ruleEl.children) {
      const bit = Number(btn.dataset.bit);
      const on = Boolean(activeRuleMask & (1 << bit));
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = (on ? '● ' : '○ ') + btn.dataset.label;
    }
  }
  const tabsEl = $('library-tabs');
  if (tabsEl) {
    for (const t of tabsEl.children) {
      t.setAttribute('aria-selected', String(t.dataset.collection === activeCollection));
    }
  }
  const layerEl = $('layer-filters');
  if (layerEl) {
    for (const b of layerEl.children) {
      b.setAttribute('aria-pressed', String(activeLayerFilter !== null && Number(b.dataset.layer) === activeLayerFilter));
    }
  }
  const dimEl = $('dim-filters');
  if (dimEl) {
    for (const b of dimEl.children) {
      b.setAttribute('aria-pressed', String(activeDimFilter !== null && Number(b.dataset.dim) === activeDimFilter));
    }
  }
  const isoEl = $('iso-filters');
  if (isoEl) {
    for (const b of isoEl.children) {
      b.setAttribute('aria-pressed', String(activeIsoFilter !== null && b.dataset.iso === activeIsoFilter));
    }
  }
  const q = ($('dao-search')?.value || '').trim();
  if ($('reset-filters')) {
    $('reset-filters').hidden = !(activeRuleMask !== 0 || activeCollection !== 'all' || activeLayerFilter !== null || activeDimFilter !== null || activeIsoFilter !== null || draftParentFilter || q);
  }
}

function filterLibrary() {
  const indexEl = $('index');
  if (!indexEl || !entryMap.size) return;
  const q = ($('dao-search')?.value || '').trim().toLowerCase();
  const terms = q ? q.split(/\s+/).filter(Boolean) : [];
  if ($('search-clear')) $('search-clear').hidden = !q;
  const colSet = collections.find(c => c[0] === activeCollection)?.[2] || null;

  let count = 0;
  let firstVisibleId = null;
  for (const el of indexEl.children) {
    if (el.classList.contains('library-empty')) continue;
    const id = el.dataset.id;
    const s = byId.get(id);
    if (!s) continue;
    const info = studyInfo(s);

    let inScope = true;
    if (draftParentFilter) {
      inScope = info.draftOf === draftParentFilter || id === draftParentFilter;
    } else if (terms.length > 0 && activeScope === 'canon') {
      // Direct search queries find both canonical works and named drafts so nothing is unfindable.
      inScope = true;
    } else if (activeScope === 'canon') {
      inScope = !info.isDraft;
    } else if (activeScope === 'drafts') {
      inScope = info.isDraft;
    }

    const inRules = activeRuleMask === 0 || (info.mask & activeRuleMask) === activeRuleMask;
    const inCol = !colSet || colSet.has(id);
    const inLayer = activeLayerFilter === null || info.layer === activeLayerFilter;
    const inDim = activeDimFilter === null || info.dim === activeDimFilter;
    const inIso = activeIsoFilter === null || info.isoId === activeIsoFilter;
    const hay = el.dataset.search || '';
    const inSearch = !terms.length || terms.every(t => hay.includes(t));
    const show = inScope && inRules && inCol && inLayer && inDim && inIso && inSearch;
    el.hidden = !show;
    if (show) {
      count++;
      if (!firstVisibleId) firstVisibleId = id;
    }
  }

  let emptyEl = indexEl.querySelector('.library-empty');
  if (!count) {
    if (!emptyEl) {
      emptyEl = document.createElement('p');
      emptyEl.className = 'library-empty';
      emptyEl.textContent = 'No figure matches. Clear a postulate or switch to All.';
      indexEl.append(emptyEl);
    }
    emptyEl.hidden = false;
  } else if (emptyEl) {
    emptyEl.hidden = true;
  }

  if ($('library-count')) {
    $('library-count').textContent = String(count);
  }
  syncOrgControls();
  if (terms.length) updateLibraryReadout(firstVisibleId);
  scheduleThumbnailPaint();
}

function buildIndex() {
  if (observer) return;

  // Count canon vs drafts across catalog
  let draftTotal = 0;
  for (const s of order) {
    if (studyInfo(s).isDraft) draftTotal++;
  }
  const canonTotal = order.length - draftTotal;

  const scopeEl = $('scope-tabs');
  if (scopeEl) {
    const scopes = [
      ['canon', 'Canon', canonTotal],
      ['all', 'All', order.length],
      ['drafts', 'Plates', draftTotal],
    ];
    for (const [key, label, total] of scopes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'org-pill';
      btn.dataset.scope = key;
      btn.innerHTML = label + ' <small>' + total + '</small>';
      btn.setAttribute('aria-pressed', String(key === activeScope));
      btn.onclick = () => {
        activeScope = key;
        draftParentFilter = null;
        filterLibrary();
      };
      scopeEl.append(btn);
    }
  }

  const orderEl = $('order-tabs');
  if (orderEl) {
    for (const mode of ORDER_MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'org-pill';
      btn.dataset.order = mode.key;
      btn.textContent = mode.label;
      btn.setAttribute('aria-pressed', String(mode.key === activeOrderMode));
      btn.onclick = () => {
        activeOrderMode = mode.key;
        try { localStorage.setItem('dao-order', mode.key); } catch {}
        sortLibraryDom();
        filterLibrary();
      };
      orderEl.append(btn);
    }
  }

  const ruleEl = $('rule-filters');
  if (ruleEl) {
    for (const rb of RULE_BITS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'org-pill';
      btn.dataset.bit = String(rb.bit);
      btn.dataset.label = rb.label;
      btn.textContent = '○ ' + rb.label;
      btn.setAttribute('aria-pressed', 'false');
      btn.onclick = () => {
        activeRuleMask ^= (1 << rb.bit);
        draftParentFilter = null;
        filterLibrary();
      };
      ruleEl.append(btn);
    }
  }

  const layerEl = $('layer-filters');
  if (layerEl) {
    for (const lv of LAYERS_LADDER) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'org-pill';
      btn.dataset.layer = String(lv.level);
      btn.textContent = lv.code;
      btn.title = lv.label;
      btn.setAttribute('aria-pressed', 'false');
      btn.onclick = () => {
        activeLayerFilter = activeLayerFilter === lv.level ? null : lv.level;
        draftParentFilter = null;
        filterLibrary();
      };
      layerEl.append(btn);
    }
  }

  const dimEl = $('dim-filters');
  if (dimEl) {
    for (const d of [1, 2, 3, 4]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'org-pill';
      btn.dataset.dim = String(d);
      btn.textContent = d + 'D';
      btn.setAttribute('aria-pressed', 'false');
      btn.onclick = () => {
        activeDimFilter = activeDimFilter === d ? null : d;
        draftParentFilter = null;
        filterLibrary();
      };
      dimEl.append(btn);
    }
  }

  const isoEl = $('iso-filters');
  if (isoEl) {
    for (const iso of ISOMORPHISMS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'org-pill';
      btn.dataset.iso = iso.id;
      btn.textContent = iso.short;
      btn.title = iso.label + ' (' + iso.shapeHash + ')';
      btn.setAttribute('aria-pressed', 'false');
      btn.onclick = () => {
        activeIsoFilter = activeIsoFilter === iso.id ? null : iso.id;
        draftParentFilter = null;
        filterLibrary();
      };
      isoEl.append(btn);
    }
  }

  if ($('reset-filters')) {
    $('reset-filters').onclick = () => {
      activeRuleMask = 0;
      activeCollection = 'all';
      activeLayerFilter = null;
      activeDimFilter = null;
      activeIsoFilter = null;
      draftParentFilter = null;
      if ($('dao-search')) $('dao-search').value = '';
      filterLibrary();
    };
  }

  const tabsEl = $('library-tabs');
  if (tabsEl) {
    for (const [id, label] of collections) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.role = 'tab';
      tab.className = 'filter-tab';
      tab.dataset.collection = id;
      tab.textContent = label;
      tab.setAttribute('aria-selected', String(id === activeCollection));
      tab.onclick = () => {
        activeCollection = id;
        draftParentFilter = null;
        filterLibrary();
      };
      tabsEl.append(tab);
    }
  }

  const tile = document.createElement('canvas'); tile.width = tile.height = 216;
  thumbnailStage = new Stage(tile, document.createElement('span'));
  thumbnailStage.width = thumbnailStage.height = 144;
  thumbnailStage.dpr = 1.5;
  thumbnailStage.canvas.width = thumbnailStage.canvas.height = 216;

  observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) visibleTiles.add(e.target);
      else visibleTiles.delete(e.target);
    }
    if (visibleTiles.size) scheduleThumbnailPaint();
  }, {root: $('library'), rootMargin: '220px'});

  const frag = document.createDocumentFragment();
  for (const [idx, s] of order.entries()) {
    const view = intendedView(s);
    const info = studyInfo(s);
    const searchText = [
      idx + 1,
      s.id,
      s.title,
      s.group || '',
      s.source || '',
      s.details || '',
      view.note || '',
      view.framing || '',
      info.dimLabel,
      info.bitWord,
      info.bitNames,
      info.tags,
      dictionarySearchTextForStudy(s, info),
      info.isDraft ? 'draft plate working plate' : 'canon figure',
    ].join(' ').toLowerCase();

    if (s.standalone) {
      const link = document.createElement('a');
      link.className = 'entry original-entry';
      link.href = s.id === 'glyph-symbol-edition-reader' ? '/dao/glyphs/reader/' : '/dao/' + s.id + '/';
      link.dataset.id = s.id;
      link.dataset.search = searchText;
      name(link, s.title);
      const preview = document.createElement('img');
      preview.src = s.previewImage || '/dao/ladder-family/previews/' + s.id + '.png'; preview.alt = ''; preview.loading = 'lazy';
      link.append(preview);
      link.onpointerenter = link.onfocus = () => updateLibraryReadout(s);
      entryMap.set(s.id, link);
      frag.append(link);
      continue;
    }
    const b = document.createElement('button');
    b.className = 'entry'; b.type = 'button'; b.dataset.id = s.id; b.dataset.search = searchText;
    name(b, s.title);
    b.setAttribute('aria-current', String(s.id === selected.id));
    const c = document.createElement('canvas'); c.width = c.height = 216; c.setAttribute('aria-hidden', 'true');
    b.append(c);
    b.onclick = () => select(s.id);
    b.onpointerenter = b.onfocus = () => updateLibraryReadout(s);
    entryMap.set(s.id, b);
    frag.append(b);
    observer.observe(b);
  }
  lastSortedKey = 'created';
  $('index').append(frag);
}

// Wire top persistent search bar
const searchInput = $('dao-search');
if (searchInput) {
  searchInput.addEventListener('focus', () => {
    syncSearchPlaceholder();
    if (panel !== 'library') showPanel('library', false, true);
  });
  searchInput.addEventListener('blur', () => {
    syncSearchPlaceholder();
  });
  searchInput.addEventListener('input', () => {
    draftParentFilter = null;
    if (panel !== 'library') showPanel('library', false, true);
    else filterLibrary();
  });
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = $('index')?.querySelector('.entry:not([hidden])');
      if (first) {
        e.preventDefault();
        searchInput.blur();
        if (first.tagName === 'A') location.assign(first.href);
        else select(first.dataset.id);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (searchInput.value) {
        searchInput.value = '';
        filterLibrary();
      } else {
        searchInput.blur();
        if (panel) showPanel(null, false);
      }
    } else if (e.key === 'ArrowDown' && panel === 'library') {
      const first = $('index')?.querySelector('.entry:not([hidden])');
      if (first) { e.preventDefault(); first.focus(); }
    }
  });
}
if ($('search-clear')) {
  $('search-clear').onclick = () => {
    if (!searchInput) return;
    searchInput.value = '';
    draftParentFilter = null;
    if (panel === 'library') filterLibrary();
    searchInput.focus();
  };
}

$('index').addEventListener('keydown', e => {
  const btn = e.target.closest('.entry');
  if (!btn) return;
  const visible = [...$('index').querySelectorAll('.entry:not([hidden])')];
  const cur = visible.indexOf(btn);
  if (cur < 0) return;
  const cols = matchMedia('(max-width:600px)').matches ? 4 : Math.max(1, Math.round($('index').clientWidth / 104));
  const delta = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols}[e.key];
  if (!delta) return;
  e.preventDefault();
  const target = visible[Math.max(0, Math.min(visible.length - 1, cur + delta))];
  target?.focus();
});

// Treatment control for SKY130 chip-ladder & fields-and-waves studies
function syncTreatment() {
  const box = $('treatment'), t = selected?.treatment;
  if (!box) return;
  box.hidden = !t;
  if (!t) return;
  const range = $('treatment-range');
  range.max = String(t.levels.length - 1);
  range.value = String(t.get());
  const level = t.levels[Math.round(t.get())];
  $('treatment-name').textContent = level.name;
  range.setAttribute('aria-valuetext', level.name);
  box.title = level.note;
}
if ($('treatment-range')) {
  $('treatment-range').oninput = e => { selected?.treatment?.set(Number(e.target.value)); syncTreatment(); draw(); };
  const param = new URLSearchParams(location.search).get('treat');
  if (param !== null && /^[0-4](\.\d+)?$/.test(param)) chipStudies[0]?.treatment?.set(Number(param));
}

// ── Superpositional Light & Dark Mode (Dark · Crease · Light · Dial) ──
// Exchanging light and dark exchanges empty (○) and full (●):
//   - dark:   matte #000000 stage, #f4f5f1 ink
//   - crease: both readings at once across a rotatable fold line through (w/2, h/2), unbroken across the seam
//   - light:  warm #f4f5f1 paper stage, #171816 ink
//   - dial:   continuous lightness parameter l in [0, 1] passing through the 0.50 grey cancellation point
const lightModes = ['dark', 'crease', 'light', 'dial'];
function syncLight(save = true) {
  const L = stage.light, mode = L.mode;
  const isSuperposed = mode === 'crease';
  const isLightSurface = mode === 'light' || (mode === 'dial' && L.value >= 0.50);
  document.documentElement.classList.toggle('superposed', isSuperposed);
  document.documentElement.classList.toggle('light-reading', isLightSurface);
  if (mode === 'dial') {
    const mix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * L.value));
    document.documentElement.style.setProperty('--stage', 'rgb(' + mix([0, 0, 0], [244, 245, 241]) + ')');
  } else {
    document.documentElement.style.removeProperty('--stage');
  }

  const btn = $('light-toggle'), glyph = $('light-glyph'), handle = $('crease-handle'), dial = $('light-dial'), dialLbl = $('light-dial-label');
  if (btn) {
    const labels = {
      dark: 'Light and dark: dark only (L)',
      crease: 'Light and dark: superpositional crease — both at once (L)',
      light: 'Light and dark: warm paper light reading (L)',
      dial: 'Light and dark: continuous tone dial (L)',
    };
    name(btn, labels[mode] || labels.dark);
    btn.setAttribute('aria-pressed', String(mode !== 'dark'));
  }
  if (glyph) {
    if (mode === 'dark') {
      glyph.setAttribute('d', 'M10 3.5a6.5 6.5 0 0 0 0 13 4.4 6.5 0 0 1 0-13z');
      glyph.removeAttribute('transform');
    } else if (mode === 'crease') {
      glyph.setAttribute('d', 'M10 3.5a6.5 6.5 0 0 1 0 13z');
      const deg = (-90 - (L.angle * 180) / Math.PI).toFixed(1);
      glyph.setAttribute('transform', 'rotate(' + deg + ' 10 10)');
    } else if (mode === 'light') {
      glyph.setAttribute('d', 'M10 3.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 1 1 0-13z');
      glyph.removeAttribute('transform');
    } else {
      glyph.setAttribute('d', 'M10 6.1a3.9 3.9 0 1 1 0 7.8 3.9 3.9 0 1 1 0-7.8z');
      glyph.removeAttribute('transform');
    }
  }
  if (dial) {
    dial.hidden = mode !== 'dial';
    if ($('light-range')) $('light-range').value = String(L.value);
    if (dialLbl) dialLbl.textContent = 'Tone · ' + Math.round(L.value * 100) + '%';
  }
  if (handle) {
    handle.hidden = mode !== 'crease';
    const w = stage.width || innerWidth, h = stage.height || innerHeight, r = Math.min(w, h) * 0.40;
    handle.style.left = (w / 2 + r * Math.cos(L.angle)) + 'px';
    handle.style.top = (h / 2 - r * Math.sin(L.angle)) + 'px';
  }
  if (thumbnailStage) {
    thumbnailStage.light = stage.light;
    if (panel === 'library') scheduleThumbnailPaint();
  }
  if (save) try { localStorage.setItem('dao-light', JSON.stringify(L)); } catch {}
}

function tiltCrease(e) {
  if (stage.light.mode !== 'crease' || e.gamma == null) return;
  stage.light.angle = stage.light.tiltBase + (e.gamma * Math.PI) / 180;
  syncLight(false);
  if (selected) draw();
}

function cycleLightMode() {
  stage.light.mode = lightModes[(lightModes.indexOf(stage.light.mode) + 1) % lightModes.length];
  if (stage.light.mode === 'crease') {
    stage.light.tiltBase = stage.light.angle;
    const D = globalThis.DeviceOrientationEvent;
    if (D && matchMedia('(pointer: coarse)').matches) {
      const listen = () => addEventListener('deviceorientation', tiltCrease);
      if (typeof D.requestPermission === 'function') {
        D.requestPermission().then(r => { if (r === 'granted') listen(); }).catch(() => {});
      } else listen();
    }
  }
  syncLight();
  if (selected) draw();
}

{
  stage.light = {mode: 'dark', value: 0.35, angle: 0.9, tiltBase: 0.9};
  try {
    const saved = JSON.parse(localStorage.getItem('dao-light') || 'null');
    if (saved && lightModes.includes(saved.mode)) Object.assign(stage.light, saved);
  } catch {}
  const q = new URLSearchParams(location.search), lm = q.get('light');
  if (lightModes.includes(lm)) stage.light.mode = lm;
  if (/^-?\d+(\.\d+)?$/.test(q.get('angle') || '')) stage.light.angle = (Number(q.get('angle')) * Math.PI) / 180;
  if (/^[01](\.\d+)?$/.test(q.get('value') || '')) stage.light.value = Math.max(0, Math.min(1, Number(q.get('value'))));

  if ($('light-toggle')) $('light-toggle').onclick = cycleLightMode;
  if ($('light-range')) {
    $('light-range').oninput = e => {
      stage.light.value = Number(e.target.value);
      syncLight();
      if (selected) draw();
    };
  }
  const handle = $('crease-handle');
  if (handle) {
    const turn = e => {
      const w = stage.width || innerWidth, h = stage.height || innerHeight;
      stage.light.angle = Math.atan2(h / 2 - e.clientY, e.clientX - w / 2);
      stage.light.tiltBase = stage.light.angle;
      syncLight();
      if (selected) draw();
    };
    handle.onpointerdown = e => {
      handle.setPointerCapture(e.pointerId);
      handle.onpointermove = turn;
      e.preventDefault();
      e.stopPropagation();
    };
    handle.onpointerup = handle.onpointercancel = () => { handle.onpointermove = null; };
    handle.onkeydown = e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        stage.light.angle += e.key === 'ArrowLeft' ? 0.05 : -0.05;
        stage.light.tiltBase = stage.light.angle;
        syncLight();
        if (selected) draw();
        e.preventDefault();
        e.stopPropagation();
      }
    };
  }
  addEventListener('resize', () => syncLight(false));
}

function layers() {
  for (const el of $('switches').children) el.setAttribute('aria-pressed', String(flags[el.dataset.flag]));
  $('bits-only').setAttribute('aria-pressed', String(!flags.geometry));
  if (selected) draw();
}
for (const [key, label] of Object.entries(controls)) {
  const el = document.createElement('button');
  el.type = 'button'; el.dataset.flag = key; name(el, label);
  el.innerHTML = icon(key);
  el.onclick = () => { flags[key] = !flags[key]; layers(); };
  $('switches').append(el);
}
$('bits-only').onclick = () => { flags.geometry = !flags.geometry; layers(); };

function step(delta) {
  if (!selected || (selected.period ?? 0) <= 1) return;
  if (delta === 1 && selected.stopOnLast && clock.sample(selected.period) === selected.period - 1) {
    setPlaying(false, false); clock.set(0); phase = 0; transport(); draw(); return;
  }
  if (selected === book?.study) { readPassage(Math.max(0, Math.min(selected.period - 1, clock.sample(selected.period) + delta))); return; }
  if (selected.narration || selected === harmonySpheres) { seekVoice(Math.max(selected.firstTurn ?? 0, Math.min(selected.period - 1, Number(clock.value) + delta))); return; }
  if (delta === 1 && selected.animateStep && flags.geometry && flags.interpolate && !reducedMotion.matches) {
    if (stopAtTurn !== null) { stopAtTurn += 1n; return; }
    if (!playing) setPlaying(true, false);
    stopAtTurn = clock.value + 1n;
    return;
  }
  setPlaying(false); carryVerse.forget();
  const previous = clock.value;
  if (delta >= 0) clock.advance(delta);
  else if (previous > BigInt(selected.firstTurn ?? 0)) clock.set(previous - 1n);
  else if (canWrapFrames()) clock.set(BigInt(selected.period - 1));
  const arrival = clock.value;
  const reveal = isCarryStudy() && delta === 1 && arrival.toString(4).length > previous.toString(4).length
    && flags.geometry && flags.camera && flags.interpolate && !reducedMotion.matches;
  phase = isCarryStudy() && !reveal ? .70 : 0;
  transport(); maybeSonifyTurn(); draw();
  if (reveal) {
    const start = performance.now();
    function pullBack(now) {
      frame = 0;
      if (playing || !isCarryStudy() || clock.value !== arrival) return;
      phase = Math.min(.70, (now - start) / selected.turnMs); draw();
      if (phase < .70) frame = requestAnimationFrame(pullBack);
    }
    frame = requestAnimationFrame(pullBack);
  }
}
$('step').onclick = () => step(1); $('previous-turn').onclick = () => step(-1); $('next-shell').onclick = () => step(8);
if ($('cycle-step')) $('cycle-step').onclick = () => step(1);
$('play').onclick = () => setPlaying(!playing);
$('restore-view').onclick = () => { restoreView(); if (playing && selected.narration) cueVoice(); };
$('sheet-toggle').onclick = () => showPanel(panel === 'sheet' ? null : 'sheet', true);
const soundBtn = $('sound-toggle');
function syncSoundUi(on = daoSound.enabled) {
  if (soundBtn) {
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.innerHTML = icon(on ? 'sound' : 'mute');
    name(soundBtn, on ? 'Mute counter' : 'Sound the counter');
  }
  const keyLbl = $('doremi-key-label');
  if (keyLbl) keyLbl.textContent = daoSound.keyInfo.label;
  const keysEl = $('doremi-keys');
  if (keysEl) {
    for (const btn of keysEl.children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.key === daoSound.key));
    }
  }
}
if (soundBtn) {
  soundBtn.onclick = () => {
    const on = daoSound.setEnabled(!daoSound.enabled);
    syncSoundUi(on);
  };
}
if ($('doremi-keys')) {
  for (const k of Object.values(DOREMI_KEYS)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.key = k.id;
    btn.textContent = k.id;
    name(btn, 'Set tonic to ' + k.label);
    btn.onclick = () => {
      if (!daoSound.enabled) daoSound.setEnabled(true);
      daoSound.setKey(k.id);
      syncSoundUi(daoSound.enabled);
    };
    $('doremi-keys').append(btn);
  }
}
if ($('doremi-instruments')) {
  const instLabels = {
    harp:  ['Harp',  1, 0],
    bell:  ['Bell',  5, 0],
    voice: ['Voice', 3, 0],
    clap:  ['Clap',  2, 0],
    stomp: ['Stomp', 1, -2],
  };
  for (const inst of PRIMARY_INSTRUMENTS) {
    const [label, deg, oct] = instLabels[inst] || [inst, 1, 0];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rule-chip';
    btn.textContent = '♪ ' + label;
    name(btn, 'Sound ' + label);
    btn.onclick = () => {
      if (!daoSound.enabled) {
        daoSound.setEnabled(true);
        syncSoundUi(true);
      }
      daoSound.playInstrument(inst, { degree: deg, octave: oct, velocity: 0.82 });
    };
    $('doremi-instruments').append(btn);
  }
}
syncSoundUi(daoSound.enabled);
$('reset').onclick = () => { setPlaying(false); carryVerse.forget(); clock.set(selected.firstTurn ?? 0); phase = 0; transport(); draw(); };
$('previous-study').onclick = () => neighbor(-1, true); $('next-study').onclick = () => neighbor(1, true);
$('index-toggle').onclick = () => {
  if (panel === 'library') showPanel(null, true);
  else if (window.daoBrowse) window.daoBrowse('Studies');
  else showPanel('library', true);
};
window.daoFrames = () => {
  if (!selected) return;
  const study = selected, first = study.firstTurn ?? 0;
  let preview;
  return {
    native: study.id, count: study.period - first, index: clock.sample(study.period) - first,
    label: i => 'Turn ' + (i + first),
    seek(i) {
      if (panel) showPanel(null);
      carryVerse.forget();
      readPassage(i + first);
    },
    paint(i, canvas) {
      if (!preview) {
        const tile = document.createElement('canvas');
        preview = new Stage(tile, document.createElement('span'));
        preview.dpr = 1;
        preview.width = preview.height = tile.width = tile.height = 256;
        preview.yaw = stage.yaw;
        preview.pitch = stage.pitch;
      }
      preview.draw(study, new Counter(i + first), 0, {...flags, labels:false});
      canvas.getContext('2d').drawImage(preview.canvas,0,0,canvas.width,canvas.height);
    }
  };
};

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && panel) { e.preventDefault(); showPanel(null, true); return; }
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    searchInput?.focus();
    return;
  }
  if (panel === 'library') {
    if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey && searchInput) {
      searchInput.focus();
    }
    return;
  }
  if (e.key === ' ' && !(e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement)) {
    e.preventDefault(); setPlaying(!playing); return;
  }
  if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); cycleLightMode(); return;
  }
  if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); showPanel(panel === 'chart' ? null : 'chart', true); return;
  }
  if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); toggleDimensionHomotopy(); return;
  }
  if ((e.key === 'y' || e.key === 'Y') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); cycleConstructiveLayer(); return;
  }
  if (e.key === '[' || (e.altKey && e.key === 'ArrowLeft')) { e.preventDefault(); neighbor(-1, true); return; }
  if (e.key === ']' || (e.altKey && e.key === 'ArrowRight')) { e.preventDefault(); neighbor(1, true); return; }
  if (e.shiftKey && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault();
    rotate(e.key === 'ArrowLeft' ? -.12 : e.key === 'ArrowRight' ? .12 : 0, e.key === 'ArrowUp' ? -.12 : e.key === 'ArrowDown' ? .12 : 0);
    return;
  }
  if (!e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    if ((selected?.period ?? 0) > 1) {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  }
});

window.addEventListener('popstate', () => select(activeId(), 'none'));
window.addEventListener('hashchange', () => { if (selected.id !== activeId()) select(activeId(), 'none'); });
document.addEventListener('visibilitychange', () => { lastTime = 0; });

// ── Multi-Touch Pinch-Zoom, Native Swipe-to-Next-Study & 3D Orbit on #world ──
const surface = $('world');
const pointers = new Map();
let gesture = null, hoverPt = null, decayFrame = 0, pinchDist0 = 0, pinchZoom0 = 1;

function scheduleDecay() {
  if (playing || decayFrame || !selected?.activeMotion?.()) return;
  decayFrame = requestAnimationFrame(function tickDecay() {
    decayFrame = 0;
    if (playing || !selected) return;
    draw();
    if (selected.activeMotion?.()) scheduleDecay();
  });
}
function localXY(e) {
  const box = surface.getBoundingClientRect();
  return [e.clientX - box.left, e.clientY - box.top];
}
function rotate(dx, dy) {
  if (!flags.camera) return;
  stopFold();
  stage.yaw += dx;
  stage.pitch = Math.max(-1.5, Math.min(1.5, stage.pitch + dy));
  draw();
}
function pairDistance() {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}

surface.addEventListener('pointerdown', e => {
  daoSound.unlock();
  if (panel === 'sheet') {
    showPanel(null, false);
    return;
  }
  const [lx, ly] = localXY(e);
  pointers.set(e.pointerId, {x: e.clientX, y: e.clientY, lx, ly});
  try { surface.setPointerCapture(e.pointerId); } catch {}

  if (pointers.size === 1) {
    gesture = {
      id: e.pointerId,
      type: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      startYaw: stage.yaw,
      startPitch: stage.pitch,
      startTime: performance.now(),
      lastMoveTime: performance.now(),
      movedDist: 0,
      maxAbsDy: 0,
      dirX: 0,
      reversedX: false,
      pinched: false,
      canOrbit: flags.camera && is3DStudy(selected),
    };
    hoverPt = [lx, ly];
  } else if (pointers.size === 2) {
    if (gesture) {
      gesture.pinched = true;
      stage.yaw = gesture.startYaw;
      stage.pitch = gesture.startPitch;
    }
    pinchDist0 = Math.max(12, pairDistance());
    pinchZoom0 = stage.zoom;
    surface.style.transform = '';
  }
});

surface.addEventListener('pointermove', e => {
  const [lx, ly] = localXY(e);
  if (pointers.has(e.pointerId)) {
    pointers.set(e.pointerId, {x: e.clientX, y: e.clientY, lx, ly});
  }
  if (pointers.size >= 2) {
    if (flags.camera) {
      const d = Math.max(12, pairDistance());
      stage.zoom = Math.max(0.45, Math.min(8.5, pinchZoom0 * (d / pinchDist0)));
      draw();
    }
    hoverPt = [lx, ly];
    return;
  }
  if (gesture && gesture.id === e.pointerId && !gesture.pinched) {
    const stepDx = e.clientX - gesture.lastX;
    const stepDy = e.clientY - gesture.lastY;
    const stepDist = Math.hypot(stepDx, stepDy);
    gesture.movedDist += stepDist;
    gesture.lastX = e.clientX;
    gesture.lastY = e.clientY;
    gesture.lastMoveTime = performance.now();
    const totalDx = e.clientX - gesture.startX;
    const totalDy = e.clientY - gesture.startY;
    gesture.maxAbsDy = Math.max(gesture.maxAbsDy, Math.abs(totalDy));
    if (Math.abs(stepDx) > 3) {
      const sgn = Math.sign(stepDx);
      if (gesture.dirX && sgn !== gesture.dirX && Math.abs(stepDx) > 6) gesture.reversedX = true;
      else if (!gesture.dirX) gesture.dirX = sgn;
    }

    if (!gesture.canOrbit) {
      if (Math.abs(totalDx) > 8 && Math.abs(totalDx) > Math.abs(totalDy)) {
        const pull = Math.sign(totalDx) * Math.min(54, Math.pow(Math.abs(totalDx), 0.82));
        surface.style.transform = 'translateX(' + pull.toFixed(1) + 'px)';
      }
    } else if (gesture.movedDist > 4 || !selected?.onClick) {
      rotate(-stepDx * .007, stepDy * .007);
    }

    if (gesture.type === 'touch' && flags.geometry && selected?.onPointerMove) {
      const changed = selected.onPointerMove({
        x: lx, y: ly, px: hoverPt ? hoverPt[0] : null, py: hoverPt ? hoverPt[1] : null, dragging: true,
        turn: clock.sample(selected.period), phase, projectPoint: p => stage.projectPoint(p),
      }, daoSound);
      if (changed) { draw(); scheduleDecay(); }
    }
    hoverPt = [lx, ly];
    return;
  }
  if (!pointers.size && flags.geometry && selected?.onPointerMove) {
    const changed = selected.onPointerMove({
      x: lx, y: ly, px: hoverPt ? hoverPt[0] : null, py: hoverPt ? hoverPt[1] : null, dragging: false,
      turn: clock.sample(selected.period), phase, projectPoint: p => stage.projectPoint(p),
    }, daoSound);
    if (changed) { draw(); scheduleDecay(); }
  }
  hoverPt = [lx, ly];
});

function finishPointer(e) {
  pointers.delete(e.pointerId);
  if (pointers.size === 1 && gesture) {
    const rem = [...pointers.entries()][0];
    gesture.id = rem[0];
    gesture.lastX = rem[1].x;
    gesture.lastY = rem[1].y;
    gesture.pinched = true;
    return;
  }
  if (pointers.size > 0) return;
  surface.style.transform = '';
  if (!gesture || gesture.pinched) { gesture = null; return; }

  const now = performance.now();
  const elapsed = Math.max(1, now - gesture.startTime);
  const totalDx = e.clientX - gesture.startX;
  const totalDy = e.clientY - gesture.startY;
  const absX = Math.abs(totalDx), absY = Math.abs(totalDy);

  if (e.type === 'pointerup' && gesture.movedDist < 7 && flags.geometry && selected?.onClick) {
    const [lx, ly] = localXY(e);
    const changed = selected.onClick({
      x: lx, y: ly, turn: clock.sample(selected.period), phase, projectPoint: p => stage.projectPoint(p),
    }, daoSound);
    if (changed) { draw(); scheduleDecay(); }
    gesture = null;
    return;
  }

  if (e.type === 'pointerup') {
    const swipe2D = !gesture.canOrbit && absX >= 38 && absX > absY * 1.25;
    const flick2D = !gesture.canOrbit && absX >= 24 && elapsed <= 240 && absX > absY * 1.3;
    const flick3D = gesture.canOrbit && gesture.type === 'touch' && !gesture.reversedX
      && elapsed <= 340 && (now - gesture.lastMoveTime) < 95
      && absX >= 46 && absX > Math.max(absY, gesture.maxAbsDy * 0.85) * 1.75;
    if (swipe2D || flick2D || flick3D) {
      if (flick3D) {
        stage.yaw = gesture.startYaw;
        stage.pitch = gesture.startPitch;
      }
      gesture = null;
      neighbor(totalDx < 0 ? 1 : -1, true);
      return;
    }
  }
  gesture = null;
}

surface.addEventListener('pointerup', finishPointer);
surface.addEventListener('pointercancel', finishPointer);
surface.addEventListener('lostpointercapture', finishPointer);
surface.addEventListener('pointerleave', () => { if (!pointers.size) hoverPt = null; });

// Horizontal touch swipe on the bottom dock also steps studies
const dockEl = document.querySelector('.dock');
if (dockEl) {
  let sx = 0, sy = 0, activeTouch = false;
  dockEl.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; activeTouch = true;
  }, {passive: true});
  dockEl.addEventListener('touchend', e => {
    if (!activeTouch || !e.changedTouches.length) return;
    activeTouch = false;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.6) neighbor(dx < 0 ? 1 : -1, true);
  }, {passive: true});
}

// Desktop trackpad pinch-to-zoom & inertia-gated two-finger swipe between studies
function createWheelGestureGate() {
  let held = false, lastWheel = -Infinity, heldAt = -Infinity;
  let previous = 0, peak = 0, decayed = false, running = false;
  let trough = Infinity, rise = 0, riseTravel = 0, riseBegan = 0, travel = 0, lows = 0, cliff = 0;
  let steps = [];
  function pace(list, span) {
    let distance = 0, time = 0;
    for (let i = list.length - 1; i >= 0 && time < span; i--) {
      if (time >= span * .6 && time + list[i].took > span * 1.5) break;
      distance += list[i].size; time += list[i].took;
    }
    return time ? distance / time : 0;
  }
  const forget = () => { peak = pace(steps, 100); decayed = false; trough = Infinity; rise = 0; riseTravel = 0; lows = 0; };
  return {
    get underway() { return travel >= 3 && (pace(steps, 40) >= .1 || travel >= 30); },
    hold(now = lastWheel, preserveMomentum = false) { held = true; heldAt = now; if (!preserveMomentum) forget(); },
    release() { held = false; },
    wheel(now, delta = 0, inTransit = false) {
      const size = Math.abs(delta), gap = now - lastWheel, before = pace(steps, 100);
      const silent = gap > 160;
      const carried = silent && running && gap <= 450 && size >= 6 && size <= before * gap * 1.5 && size >= before * gap * .25;
      const paused = silent && !carried;
      const reversed = size >= 2 && previous !== 0 && Math.sign(delta) !== Math.sign(previous);
      const took = paused ? 160 : Math.min(450, Math.max(4, gap));
      const pair = steps.length ? (size + steps[steps.length - 1].size) / (took + steps[steps.length - 1].took) : size / took;
      if (!silent && (lows ? pair < cliff * .25 : decayed && before >= .2 && size / took < before * .25)) { if (!lows) cliff = before; lows++; }
      else lows = 0;
      const cancelled = lows >= 2;
      if (paused || reversed || cancelled) { travel = 0; steps = []; forget(); }
      travel += size;
      steps.push({size, took}); if (steps.length > 24) steps.shift();
      const level = pace(steps, 100), recent = pace(steps, 40);
      peak = Math.max(peak, level);
      if (!decayed && level < peak * .55) { decayed = true; trough = level; }
      let renewed = false;
      if (decayed) {
        if (recent > trough * 1.8) { if (!rise) riseBegan = now; rise++; riseTravel += size; }
        else { rise = 0; riseTravel = 0; }
        trough = Math.min(trough, level);
        renewed = rise >= 3 && riseTravel >= 6 && now - riseBegan >= 30 && now - heldAt > 120;
      }
      const freshGesture = paused || reversed || cancelled || renewed;
      running = !paused;
      lastWheel = now;
      if (held && freshGesture && !inTransit) held = false;
      previous = delta;
      return held;
    }
  };
}
const wheelGate = createWheelGestureGate();
let wheelAxis = '', wheelUntil = -1;
surface.addEventListener('wheel', e => {
  if (panel) return;
  if (e.ctrlKey) {
    e.preventDefault();
    if (flags.camera) {
      stage.zoom = Math.max(0.45, Math.min(8.5, stage.zoom * Math.exp(-e.deltaY * 0.006)));
      draw();
    }
    return;
  }
  const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
  const dx = e.deltaX * scale, dy = e.deltaY * scale;
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (ax === 0 && ay === 0) return;
  e.preventDefault();
  const axis = ax > ay * 1.15 ? 'x' : ay > ax * 1.15 ? 'y' : (wheelAxis || (ax >= ay ? 'x' : 'y'));
  const delta = axis === 'x' ? dx : dy;
  if (wheelAxis && axis !== wheelAxis && Math.abs(delta) >= 8) wheelGate.release();
  wheelAxis = axis;
  const now = performance.now();
  if (wheelUntil >= 0 && now >= wheelUntil) { wheelGate.hold(wheelUntil, true); wheelUntil = -1; }
  if (wheelUntil >= 0) { wheelGate.wheel(now, delta, true); return; }
  if (wheelGate.wheel(now, delta) || !wheelGate.underway) return;
  wheelGate.hold(now);
  wheelUntil = now + 580;
  neighbor(delta > 0 ? 1 : -1, true);
}, {passive: false});

new ResizeObserver(() => { stage.resize(); syncLight(false); if (selected) draw(); }).observe(surface);
stage.resize(); syncLight(false); select(activeId(), 'none');

const initParams = new URLSearchParams(location.search);
if (initParams.get('q') && searchInput) {
  searchInput.value = initParams.get('q');
  showPanel('library', false, false);
} else if (selected && initParams.get('index') === '1' && initParams.has('plates')) {
  showPanel('library');
}
