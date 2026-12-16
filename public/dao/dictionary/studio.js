// Unified Interactive Studio for /dao/dictionary/:
//   1. Dictionary & Rosetta (?view=dictionary, ?station=<id>)
//   2. Glyph Die & 4D Solari Compression Board (?view=glyphs, ?view=solari, ?record=<id>, ?example=fold)
//   3. 0D <-> 5D Hyper-Jazz Rubik Lab (?view=hypercube)

import {workingPlates} from '../working-plates.js';
const workshopLinks = new Set(workingPlates
  .filter(s => s.href.startsWith('/dao/drafts/workshop/#'))
  .map(s => s.href.split('#')[1]));

import {
  DICTIONARY_STATIONS,
  DICTIONARY_POSTULATES,
  ROSETTA_ENTRIES,
  INTERPRETIVE_ASSUMPTIONS,
  GAMES_REGISTER,
  UNIVERSAL_THEOREMS,
  HALLELUJAH_ANNOTATION,
  STATION_BY_ID,
  POSTULATE_BY_ID,
  ROSETTA_BY_STATION,
  CHILDREN_BY_STATION,
  transitiveAncestors,
  transitivePostulates,
  studyForStation,
  AXIS_NAMES,
  FACET_COLORS,
  ENTROPY_LABEL,
  buildHypercube,
  applyMoveToCube,
  invertMove,
  isWellFormedHypercube,
  explainContractionGuard,
  canContractTopAxis,
  expandCube,
  contractCube,
} from '../drafts/workshop/dictionary.js';

const $ = id => document.getElementById(id);

const PAL = {
  blue: '#518bdc',
  gold: '#d89a43',
  carryGold: '#e9b363',
  jade: '#58a882',
  coral: '#d96b6b',
  violet: '#9b74d8',
  cyan: '#38bdf8',
  pink: '#e879a8',
  ivory: '#f4f5f1',
};

// ── Top-Level Studio View Router (?view=dictionary | glyphs | solari | hypercube) ──

let activeStudioView = 'dictionary';

function resolveInitialView() {
  const params = new URLSearchParams(location.search);
  const v = params.get('view');
  if (v === 'hypercube' || v === 'glyphs' || v === 'solari' || v === 'dictionary') return v;
  if (params.has('record') || params.get('example') === 'fold') return 'solari';
  return 'dictionary';
}

function syncUrlState(replace = true) {
  const url = new URL(location.href);
  url.searchParams.set('view', activeStudioView);
  if (activeStudioView === 'dictionary') {
    url.searchParams.delete('record');
    url.searchParams.delete('payload');
    url.searchParams.delete('example');
    if (selectedStationId) url.searchParams.set('station', selectedStationId);
  } else {
    url.searchParams.delete('station');
  }
  if (replace) history.replaceState(null, '', url);
  else history.pushState(null, '', url);
}

function setStudioView(view, updateHistory = true) {
  activeStudioView = view;
  for (const tab of $('studioTabs').children) {
    tab.setAttribute('aria-selected', String(tab.dataset.studioView === view));
  }
  $('panel-dictionary').hidden = view !== 'dictionary';
  $('panel-board').hidden = view !== 'glyphs' && view !== 'solari';
  $('panel-hypercube').hidden = view !== 'hypercube';

  if (view === 'glyphs' || view === 'solari') {
    globalThis.DaoCompressionBoard?.setProjectionMode(view);
  } else if (view === 'dictionary') {
    requestAnimationFrame(resizeZigzagCanvas);
  } else if (view === 'hypercube') {
    requestAnimationFrame(resizeHyperCanvas);
  }
  if (updateHistory) syncUrlState(true);
}

$('studioTabs').addEventListener('click', e => {
  const btn = e.target.closest('[data-studio-view]');
  if (!btn) return;
  setStudioView(btn.dataset.studioView, true);
});

globalThis.addEventListener('dao-board-viewchange', e => {
  if (activeStudioView !== 'glyphs' && activeStudioView !== 'solari') return;
  const next = e.detail?.mode === 'glyphs' ? 'glyphs' : 'solari';
  if (next !== activeStudioView) {
    activeStudioView = next;
    for (const tab of $('studioTabs').children) {
      tab.setAttribute('aria-selected', String(tab.dataset.studioView === next));
    }
    syncUrlState(true);
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// TAB 1: Dictionary & Rosetta Explorer + 3D (-2)^k Zigzag Canvas
// ══════════════════════════════════════════════════════════════════════════════

const TIP = [[0, 0, 0]].concat([0, 1, 2].map(i => {
  const ang = Math.PI / 2 + (i * 2 * Math.PI) / 3;
  return [Math.cos(ang) / Math.sqrt(3), Math.sqrt(2 / 3), Math.sin(ang) / Math.sqrt(3)];
}));

// Exact 3D positions for all 72 stations: 0..63 frozen (-2)^k zigzag + 64..71 elevated v2 crown
const STATION_POS_3D = DICTIONARY_STATIONS.map(s => {
  if (s.pos) return s.pos;
  const idx = s.n - 64;
  const ang = (idx / 8) * Math.PI * 2 + 0.35;
  return [2.25 * Math.cos(ang), 4.65, 2.25 * Math.sin(ang)];
});

function verifyDictionaryIntegrity() {
  const ids = new Set(DICTIONARY_STATIONS.map(s => s.id));
  let dagOk = ids.size === 72 && DICTIONARY_STATIONS.length === 72;
  for (let i = 0; i < DICTIONARY_STATIONS.length; i++) {
    const s = DICTIONARY_STATIONS[i];
    if (s.n !== i) dagOk = false;
    for (const dId of s.deps || []) {
      const dep = STATION_BY_ID.get(dId);
      if (!dep || dep.n >= s.n) dagOk = false;
      if (s.level === 'science' && dep && dep.level !== 'science') dagOk = false;
    }
  }
  const badge = $('zigzagVerifyBadge');
  badge.textContent = dagOk ? '72/72 DAG + RULE-0 PASS' : 'DAG CHECK WARN';
}

const THEOREMS_BY_STATION = new Map();
for (const th of UNIVERSAL_THEOREMS) {
  if (!THEOREMS_BY_STATION.has(th.station_id)) THEOREMS_BY_STATION.set(th.station_id, []);
  THEOREMS_BY_STATION.get(th.station_id).push(th);
}

const GAMES_BY_STATION = new Map();
for (const gm of GAMES_REGISTER) {
  if (!GAMES_BY_STATION.has(gm.station_id)) GAMES_BY_STATION.set(gm.station_id, []);
  GAMES_BY_STATION.get(gm.station_id).push(gm);
}

let selectedStationId = 'way.atom';
let hoveredStationN = null;
let activeRegister = 'stations';
let stationFilter = 'all';
let postulateFilterId = '';
let rosettaBasisFilter = '';
let zzYaw = 0.50;
let zzPitch = -0.22;
let zzZoom = 1.0;
let zzShowLineage = true;
let zzWalking = false;
let zzWalkTimer = 0;
let zzHitNodes = [];

// Populate postulate filter dropdown with counts
function initPostulateDropdown() {
  const sel = $('postulateFilter');
  for (const p of DICTIONARY_POSTULATES) {
    let cnt = 0;
    for (const s of DICTIONARY_STATIONS) {
      if (transitivePostulates(s.id).includes(p.id)) cnt++;
    }
    sel.add(new Option(`${p.id} · ${p.label} (${cnt})`, p.id));
  }
}

function pairDots6(n) {
  if (n >= 64) return '★★ v2 ext';
  const d = [n % 4, Math.floor(n / 4) % 4, Math.floor(n / 16) % 4];
  return [d[2], d[1], d[0]].map(x => ((x & 2) ? '●' : '○') + ((x & 1) ? '●' : '○')).join(' ');
}

function carryDepth4(n) {
  if (n <= 0 || n >= 64) return 0;
  let d = 0, m = n;
  while (m % 4 === 0 && d < 3) {
    d++;
    m /= 4;
  }
  return d;
}

function colorForStation(s) {
  if (s.n >= 64) return PAL.carryGold;
  if (s.kind === 'WALL') return PAL.coral;
  if (s.kind === 'LADIDA') return PAL.pink;
  if (s.level === 'art') return s.kind === 'TURN_PROTOCOL' ? PAL.gold : PAL.cyan;
  if (s.n >= 32 && s.n <= 47) return (s.outside && s.outside.length) ? PAL.violet : PAL.blue;
  if (s.n >= 16 && s.n <= 31) return PAL.jade;
  const d = s.d4 || [0, 0, 0];
  let top = -1;
  for (let k = 0; k < 3; k++) if (d[k]) top = k;
  return top % 2 === 1 ? PAL.gold : PAL.blue;
}

function selectStation(stationId, syncUrl = true, scrollList = false) {
  const s = STATION_BY_ID.get(stationId) || DICTIONARY_STATIONS[0];
  selectedStationId = s.id;
  renderStationInspector(s);
  updateExplorerSelection(scrollList);
  drawZigzagCanvas();
  if (syncUrl && activeStudioView === 'dictionary') syncUrlState(true);
}

function makeBadge(text, cls = '') {
  const span = document.createElement('span');
  span.className = 'badge' + (cls ? ' ' + cls : '');
  span.textContent = text;
  return span;
}

function renderStationInspector(s) {
  const isV2 = s.n >= 64;
  $('inspStationCode').textContent = `#${s.n} · ${s.id}`;
  const daoStudyId = studyForStation(s);
  const daoLink = $('inspDaoLink');
  daoLink.href = workshopLinks.has(daoStudyId)
    ? '/dao/drafts/workshop/#' + encodeURIComponent(daoStudyId)
    : '/dao/' + encodeURIComponent(daoStudyId) + '/';
  daoLink.textContent = `Open in Dao Viewer (${daoStudyId}) →`;

  const badges = $('inspBadges');
  badges.replaceChildren(
    makeBadge(isV2 ? 'EXT v2 (64–71)' : 'FROZEN v1 (0–63)', isV2 ? 'badge-v2' : 'badge-v1'),
    makeBadge(`${s.level.toUpperCase()} · ${s.kind}`, s.kind === 'WALL' ? 'badge-wall' : s.level === 'art' ? 'badge-art' : 'badge-science'),
  );
  if (s.words != null && s.bits != null) {
    badges.append(makeBadge(`${s.words}w · ${s.bits}b`));
  }

  $('inspHeadword').textContent = s.head;
  $('inspCoords').textContent = isV2
    ? `v2 extension #${s.n}`
    : `base-4 [${(s.d4 || []).join(',')}] · depth₂=${s.depth2}`;
  $('inspPlain').textContent = s.plain;

  // Special Alignment Edition annotation for song.halle3 (#55 -> Index #874, TSV line 875)
  const noteBox = $('inspEditionNote');
  if (s.id === HALLELUJAH_ANNOTATION.station) {
    noteBox.hidden = false;
    noteBox.replaceChildren();
    const strong = document.createElement('strong');
    strong.textContent = `Alignment Edition Annotation · ${HALLELUJAH_ANNOTATION.authority_id} (Index #${HALLELUJAH_ANNOTATION.index_ordinal})`;
    const body = document.createElement('span');
    body.textContent = HALLELUJAH_ANNOTATION.read_as;
    noteBox.append(strong, body);
  } else {
    noteBox.hidden = true;
  }

  $('inspFormula').textContent = s.formula || s.proof || '—';

  // Dependency parents
  const parentsEl = $('inspParents');
  parentsEl.replaceChildren();
  if (!s.deps || s.deps.length === 0) {
    parentsEl.append(makeBadge('0 · Ground origin (no earlier dependencies)'));
  } else {
    for (const depId of s.deps) {
      const dep = STATION_BY_ID.get(depId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-chip';
      btn.textContent = dep ? `← #${dep.n} ${dep.head} (${dep.id})` : depId;
      btn.onclick = () => selectStation(depId, true, true);
      parentsEl.append(btn);
    }
  }

  // Dependent children
  const childrenEl = $('inspChildren');
  childrenEl.replaceChildren();
  const kids = CHILDREN_BY_STATION.get(s.id) || [];
  if (!kids.length) {
    childrenEl.append(makeBadge('Terminal station (0 downstream dependents)'));
  } else {
    for (const kidId of kids) {
      const kid = STATION_BY_ID.get(kidId);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-chip';
      btn.textContent = kid ? `#${kid.n} ${kid.head} →` : kidId;
      btn.onclick = () => selectStation(kidId, true, true);
      childrenEl.append(btn);
    }
  }

  // Transitive outside postulate footprint
  const postEl = $('inspPostulates');
  postEl.replaceChildren();
  const transPosts = transitivePostulates(s.id);
  const directSet = new Set(s.outside || []);
  if (!transPosts.length) {
    postEl.append(makeBadge('0 outside postulates (pure Way / Carry derivation)', 'badge-ok'));
  } else {
    for (const pid of transPosts) {
      const p = POSTULATE_BY_ID.get(pid);
      const isDirect = directSet.has(pid);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-chip';
      btn.textContent = `${p ? p.label : pid}${isDirect ? ' (declared here)' : ' (inherited)'}`;
      btn.onclick = () => {
        activeRegister = 'stations';
        postulateFilterId = pid;
        $('postulateFilter').value = pid;
        syncRegisterTabs();
        renderExplorerList();
      };
      postEl.append(btn);
    }
  }

  // Rosetta crosswalk entries anchored here
  const rosList = ROSETTA_BY_STATION.get(s.id) || [];
  const rosSec = $('inspRosettaSection');
  const rosWrap = $('inspRosetta');
  rosWrap.replaceChildren();
  if (!rosList.length) {
    rosSec.hidden = true;
  } else {
    rosSec.hidden = false;
    $('inspRosettaLabel').textContent = `Rosetta Appendix F Crosswalk (${rosList.length})`;
    for (const r of rosList.slice(0, 18)) {
      const chip = makeBadge(`${r.id} · ${r.term.split(' (')[0]}`);
      chip.title = `${r.basis} · ${r.classification} · ${r.tags.form} / ${r.tags.move} / ${r.tags.relation}`;
      rosWrap.append(chip);
    }
    if (rosList.length > 18) {
      rosWrap.append(makeBadge(`+${rosList.length - 18} more`));
    }
  }

  // Formal theorems anchored here
  const thList = THEOREMS_BY_STATION.get(s.id) || [];
  const thSec = $('inspTheoremsSection');
  const thWrap = $('inspTheorems');
  thWrap.replaceChildren();
  if (!thList.length) {
    thSec.hidden = true;
  } else {
    thSec.hidden = false;
    for (const th of thList) {
      const chip = makeBadge(`${th.theorem}: ${th.statement}`);
      chip.title = th.engine;
      thWrap.append(chip);
    }
  }

  // Metadata DL
  const dl = $('inspMetaDl');
  dl.replaceChildren();
  const rows = [];
  if (s.witness) rows.push(['Witness', s.witness]);
  if (s.proof) rows.push(['Proof Gate', s.proof]);
  if (s.bead) rows.push(['First Bead', s.bead]);
  if (s.prec) rows.push(['Precedent', s.prec]);
  const gms = GAMES_BY_STATION.get(s.id) || [];
  if (gms.length) rows.push(['Games', gms.map(g => g.name).join(' · ')]);

  for (const [k, v] of rows) {
    const div = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.textContent = v;
    div.append(dt, dd);
    dl.append(div);
  }
}

function syncRegisterTabs() {
  for (const b of $('registerTabs').children) {
    b.setAttribute('aria-pressed', String(b.dataset.reg === activeRegister));
  }
  $('stationFilters').hidden = activeRegister !== 'stations';
  $('rosettaFilters').hidden = activeRegister !== 'rosetta';
}

function updateExplorerSelection(scrollIntoView = false) {
  const list = $('explorerList');
  for (const item of list.children) {
    const match = item.dataset.stationId === selectedStationId && activeRegister === 'stations';
    item.setAttribute('aria-current', String(match));
    if (match && scrollIntoView) {
      item.scrollIntoView({ block: 'nearest' });
    }
  }
}

function renderExplorerList() {
  const q = ($('dictSearch').value || '').trim().toLowerCase();
  const terms = q ? q.split(/\s+/).filter(Boolean) : [];
  const list = $('explorerList');
  const frag = document.createDocumentFragment();
  let count = 0;

  const matchesQuery = hay => !terms.length || terms.every(t => hay.includes(t));

  if (activeRegister === 'stations') {
    for (const s of DICTIONARY_STATIONS) {
      const isV2 = s.n >= 64;
      if (stationFilter === 'v1' && isV2) continue;
      if (stationFilter === 'v2' && !isV2) continue;
      if (stationFilter === 'science' && s.level !== 'science') continue;
      if (stationFilter === 'art' && s.level !== 'art') continue;
      if (stationFilter === 'wall' && s.kind !== 'WALL') continue;

      const tPosts = transitivePostulates(s.id);
      if (postulateFilterId === 'ZERO' && tPosts.length > 0) continue;
      if (postulateFilterId && postulateFilterId !== 'ZERO' && !tPosts.includes(postulateFilterId)) continue;

      const ros = ROSETTA_BY_STATION.get(s.id) || [];
      const hay = [
        '#' + s.n, s.n, s.id, s.head, s.kind, s.level, s.plain,
        s.formula || '', s.proof || '', s.witness || '', s.prec || '',
        ...tPosts,
        ...ros.map(r => r.id + ' ' + r.term),
      ].join(' ').toLowerCase();
      if (!matchesQuery(hay)) continue;

      count++;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'list-item';
      btn.dataset.stationId = s.id;
      btn.setAttribute('aria-current', String(s.id === selectedStationId));

      const top = document.createElement('div');
      top.className = 'item-top';
      const title = document.createElement('span');
      title.className = 'item-title';
      title.textContent = `#${s.n} · ${s.head}`;
      const rightBadges = document.createElement('span');
      rightBadges.style.display = 'inline-flex';
      rightBadges.style.gap = '4px';
      rightBadges.append(
        makeBadge(isV2 ? 'EXT v2' : 'FROZEN v1', isV2 ? 'badge-v2' : 'badge-v1'),
        makeBadge(s.kind, s.kind === 'WALL' ? 'badge-wall' : s.level === 'art' ? 'badge-art' : 'badge-science'),
      );
      top.append(title, rightBadges);

      const idLine = document.createElement('div');
      idLine.className = 'item-id';
      idLine.textContent = `${s.id} · ${s.formula || s.proof || ''}`;

      const sub = document.createElement('div');
      sub.className = 'item-sub';
      sub.textContent = s.plain;

      btn.append(top, idLine, sub);
      btn.onclick = () => selectStation(s.id, true, false);
      frag.append(btn);
    }
    $('explorerCount').textContent = `${count} / 72 stations`;
  } else if (activeRegister === 'rosetta') {
    for (const r of ROSETTA_ENTRIES) {
      if (rosettaBasisFilter && r.basis !== rosettaBasisFilter) continue;
      const st = STATION_BY_ID.get(r.station_id);
      const hay = [
        r.id, r.basis, r.term, r.classification, r.station_id,
        st?.head || '', r.tags.form, r.tags.move, r.tags.relation,
      ].join(' ').toLowerCase();
      if (!matchesQuery(hay)) continue;

      count++;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'list-item';

      const top = document.createElement('div');
      top.className = 'item-top';
      const title = document.createElement('span');
      title.className = 'item-title';
      title.textContent = `${r.id} · ${r.term}`;
      top.append(title, makeBadge(r.basis, r.basis === 'Minimal-10' ? 'badge-v2' : 'badge-v1'));

      const sub = document.createElement('div');
      sub.className = 'item-id';
      sub.textContent = `→ #${r.station_n} ${r.station_id} (${st?.head || ''}) · ${r.classification}`;

      const tags = document.createElement('div');
      tags.className = 'triad-tags';
      for (const [k, v] of [['Form', r.tags.form], ['Move', r.tags.move], ['Relation', r.tags.relation]]) {
        const t = document.createElement('span');
        t.className = 'triad-tag';
        t.textContent = `${k}: ${v}`;
        tags.append(t);
      }

      btn.append(top, sub, tags);
      btn.onclick = () => selectStation(r.station_id, true, false);
      frag.append(btn);
    }
    $('explorerCount').textContent = `${count} / 141 Rosetta entries`;
  } else if (activeRegister === 'postulates') {
    for (const p of DICTIONARY_POSTULATES) {
      const directStations = DICTIONARY_STATIONS.filter(s => (s.outside || []).includes(p.id));
      const transStations = DICTIONARY_STATIONS.filter(s => transitivePostulates(s.id).includes(p.id));
      const hay = [p.id, p.label, ...directStations.map(s => s.id + ' ' + s.head)].join(' ').toLowerCase();
      if (!matchesQuery(hay)) continue;
      count++;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'list-item';
      const top = document.createElement('div');
      top.className = 'item-top';
      const title = document.createElement('span');
      title.className = 'item-title';
      title.textContent = `${p.id} · ${p.label}`;
      top.append(title, makeBadge(`${transStations.length} stations`, 'badge-science'));
      const sub = document.createElement('div');
      sub.className = 'item-sub';
      sub.textContent = `Declared at: ${directStations.map(s => '#' + s.n + ' ' + s.head).join(', ') || '—'}`;
      btn.append(top, sub);
      btn.onclick = () => {
        if (directStations[0]) selectStation(directStations[0].id, true, false);
      };
      frag.append(btn);
    }
    for (const ia of INTERPRETIVE_ASSUMPTIONS) {
      const st = STATION_BY_ID.get(ia.station_id);
      const hay = [`assumption ${ia.number}`, ia.title, ia.station_id, ia.status, st?.head || ''].join(' ').toLowerCase();
      if (!matchesQuery(hay)) continue;
      count++;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'list-item';
      const top = document.createElement('div');
      top.className = 'item-top';
      const title = document.createElement('span');
      title.className = 'item-title';
      title.textContent = `Assumption #${ia.number} · ${ia.title}`;
      top.append(title, makeBadge(ia.status, ia.status === 'MAPPED' ? 'badge-ok' : 'badge-v2'));
      const sub = document.createElement('div');
      sub.className = 'item-id';
      sub.textContent = `→ #${st?.n ?? '?'} ${ia.station_id} (${st?.head || ''})`;
      btn.append(top, sub);
      btn.onclick = () => selectStation(ia.station_id, true, false);
      frag.append(btn);
    }
    $('explorerCount').textContent = `${count} postulates & assumptions`;
  } else if (activeRegister === 'games') {
    for (const g of GAMES_REGISTER) {
      const st = STATION_BY_ID.get(g.station_id);
      const hay = [g.name, g.section, g.station_id, st?.head || '', g.form, g.move, g.relation].join(' ').toLowerCase();
      if (!matchesQuery(hay)) continue;
      count++;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'list-item';
      const top = document.createElement('div');
      top.className = 'item-top';
      const title = document.createElement('span');
      title.className = 'item-title';
      title.textContent = g.name;
      top.append(title, makeBadge(g.playable ? 'PLAYABLE' : 'OPEN TO RECOVER', g.playable ? 'badge-ok' : 'badge-wall'));
      const sub = document.createElement('div');
      sub.className = 'item-id';
      sub.textContent = `${g.section} · → #${st?.n ?? '?'} ${g.station_id} (${st?.head || ''})`;
      const tags = document.createElement('div');
      tags.className = 'triad-tags';
      for (const [k, v] of [['Form', g.form], ['Move', g.move], ['Relation', g.relation]]) {
        const t = document.createElement('span');
        t.className = 'triad-tag';
        t.textContent = `${k}: ${v}`;
        tags.append(t);
      }
      btn.append(top, sub, tags);
      btn.onclick = () => selectStation(g.station_id, true, false);
      frag.append(btn);
    }
    $('explorerCount').textContent = `${count} / 28 games`;
  } else if (activeRegister === 'theorems') {
    for (const th of UNIVERSAL_THEOREMS) {
      const st = STATION_BY_ID.get(th.station_id);
      const hay = [th.theorem, th.statement, th.station_id, th.engine, st?.head || ''].join(' ').toLowerCase();
      if (!matchesQuery(hay)) continue;
      count++;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'list-item';
      const top = document.createElement('div');
      top.className = 'item-top';
      const title = document.createElement('span');
      title.className = 'item-title mono';
      title.textContent = th.theorem;
      top.append(title, makeBadge(th.engine, 'badge-ok'));
      const stmt = document.createElement('div');
      stmt.className = 'item-formula';
      stmt.textContent = th.statement;
      const sub = document.createElement('div');
      sub.className = 'item-id';
      sub.textContent = `→ #${st?.n ?? '?'} ${th.station_id} (${st?.head || ''})`;
      btn.append(top, stmt, sub);
      btn.onclick = () => selectStation(th.station_id, true, false);
      frag.append(btn);
    }
    $('explorerCount').textContent = `${count} / 19 formal theorems`;
  }

  list.replaceChildren(frag);
}

// ── 3D (-2)^k Zigzag Canvas Renderer & Interaction ──

const zzCanvas = $('dictZigzagCanvas');
const zzCtx = zzCanvas.getContext('2d');
let zzW = 480, zzH = 380, zzDpr = 1;

function resizeZigzagCanvas() {
  if ($('panel-dictionary').hidden) return;
  const rect = zzCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  zzW = rect.width;
  zzH = rect.height;
  zzDpr = Math.min(window.devicePixelRatio || 1, 2);
  zzCanvas.width = Math.round(zzW * zzDpr);
  zzCanvas.height = Math.round(zzH * zzDpr);
  drawZigzagCanvas();
}

function projectZigzag(rawP) {
  const sc = Math.min(zzW, zzH) * 0.088 * zzZoom;
  const x = rawP[0];
  const y = rawP[1] - 1.35;
  const z = rawP[2] - 0.30;
  const cy = Math.cos(zzYaw), sy = Math.sin(zzYaw);
  const cp = Math.cos(zzPitch), sp = Math.sin(zzPitch);
  const x1 = x * cy - z * sy;
  const z1 = x * sy + z * cy;
  const y2 = y * cp - z1 * sp;
  const z2 = y * sp + z1 * cp;
  return [zzW * 0.5 + x1 * sc, zzH * 0.52 - y2 * sc, z2];
}

function drawZigzagCanvas() {
  if ($('panel-dictionary').hidden || !zzCtx) return;
  zzCtx.setTransform(zzDpr, 0, 0, zzDpr, 0, 0);
  zzCtx.fillStyle = '#000000';
  zzCtx.fillRect(0, 0, zzW, zzH);

  const sel = STATION_BY_ID.get(selectedStationId) || DICTIONARY_STATIONS[0];
  const focusN = hoveredStationN !== null ? hoveredStationN : sel.n;
  const focusStation = DICTIONARY_STATIONS[focusN] || sel;
  const ancestors = transitiveAncestors(focusStation.id);
  const directParents = new Set(focusStation.deps || []);
  const directKids = new Set(CHILDREN_BY_STATION.get(focusStation.id) || []);

  $('zigzagRegister').textContent = `${pairDots6(focusStation.n)} · #${focusStation.n} ${focusStation.id}`;
  const d2 = focusStation.depth2 ?? 0;
  $('zigzagDepth').textContent = focusStation.n === 0
    ? 'origin ○'
    : focusStation.n >= 64
      ? 'EXT v2 crown ★'
      : `carry d₂=${d2} ${'▮'.repeat(Math.min(6, Math.max(1, d2)))}`;

  const marks = [];
  const labels = [];
  zzHitNodes = [];

  const pushLine = (p, q, col, lw = 1, dash = null) => {
    const a = projectZigzag(p), b = projectZigzag(q);
    marks.push({ kind: 'line', a, b, col, lw, dash, z: (a[2] + b[2]) * 0.5 });
  };

  // Tetrahedral scale frames (+1, -2, +4)
  for (const [scaleF, alpha] of [[1, 0.20], [-2, 0.14], [4, 0.11]]) {
    const c = TIP.map(v => [v[0] * scaleF, v[1] * scaleF, v[2] * scaleF]);
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) pushLine(c[i], c[j], `rgba(244,245,241,${alpha})`, 0.75);
    }
  }

  // Unbroken 64-station (-2)^k zigzag path (0 -> 63)
  for (let i = 0; i < 63; i++) {
    const d4 = carryDepth4(i + 1);
    const upto = i < focusStation.n && focusStation.n < 64;
    let col = 'rgba(244,245,241,0.18)';
    let lw = 0.85;
    if (d4 >= 2) {
      col = upto ? PAL.jade : 'rgba(88,168,130,0.42)';
      lw = upto ? 2.1 : 1.25;
    } else if (d4 === 1) {
      col = upto ? PAL.carryGold : 'rgba(216,154,67,0.38)';
      lw = upto ? 1.7 : 1.05;
    } else if (upto) {
      col = 'rgba(244,245,241,0.52)';
      lw = 1.15;
    }
    pushLine(STATION_POS_3D[i], STATION_POS_3D[i + 1], col, lw);
  }

  // Directed dependency lineage arcs
  if (zzShowLineage) {
    for (const s of DICTIONARY_STATIONS) {
      const isFocus = s.n === focusStation.n;
      const isKid = directKids.has(s.id);
      const inAnc = ancestors.has(s.id);
      if (!isFocus && !isKid && !inAnc) continue;
      for (const depId of s.deps || []) {
        if (isKid && depId !== focusStation.id) continue;
        const dep = STATION_BY_ID.get(depId);
        if (!dep) continue;
        const p0 = STATION_POS_3D[dep.n];
        const p1 = STATION_POS_3D[s.n];
        const mid = [(p0[0] + p1[0]) * 0.44, (p0[1] + p1[1]) * 0.5 + 0.24, (p0[2] + p1[2]) * 0.44];
        const arcCol = isFocus
          ? (focusStation.level === 'art' ? PAL.cyan : PAL.violet)
          : isKid
            ? PAL.carryGold
            : 'rgba(155,116,216,0.28)';
        const lw = isFocus || isKid ? 1.55 : 0.8;
        const dash = isFocus || isKid ? [4, 3] : null;
        pushLine(p0, mid, arcCol, lw, dash);
        pushLine(mid, p1, arcCol, lw, dash);
      }
    }
  }

  // All 72 station nodes
  for (const s of DICTIONARY_STATIONS) {
    const pt = projectZigzag(STATION_POS_3D[s.n]);
    const isSel = s.id === sel.id;
    const isHov = s.n === hoveredStationN;
    const isParent = directParents.has(s.id);
    const isKid = directKids.has(s.id);
    const col = colorForStation(s);
    const r = isSel || isHov ? 6.2 : isParent || isKid ? 4.5 : s.n >= 64 ? 3.8 : (s.n % 4 === 0 ? 3.2 : 2.4);
    const filled = s.kind !== 'WALL';
    marks.push({
      kind: 'dot',
      pt,
      r,
      col,
      filled,
      ringed: s.level === 'art' || s.n >= 64,
      halo: isSel || isHov,
      z: pt[2] + 0.01,
    });
    zzHitNodes.push({ n: s.n, id: s.id, x: pt[0], y: pt[1], z: pt[2], r: Math.max(12, r + 6) });

    if (isSel || isHov || isParent || (s.n % 16 === 0 && s.n < 64) || s.n >= 64) {
      labels.push({
        x: pt[0],
        y: pt[1] - r - 7,
        text: `#${s.n} ${s.head}`,
        col: isSel || isHov ? '#ffffff' : isParent ? PAL.violet : 'rgba(244,245,241,0.72)',
      });
    }
  }

  marks.sort((u, v) => u.z - v.z);
  for (const m of marks) {
    zzCtx.save();
    if (m.kind === 'line') {
      if (m.dash) zzCtx.setLineDash(m.dash);
      zzCtx.beginPath();
      zzCtx.moveTo(m.a[0], m.a[1]);
      zzCtx.lineTo(m.b[0], m.b[1]);
      zzCtx.strokeStyle = m.col;
      zzCtx.lineWidth = m.lw;
      zzCtx.stroke();
    } else {
      zzCtx.beginPath();
      zzCtx.arc(m.pt[0], m.pt[1], m.r, 0, Math.PI * 2);
      if (m.filled) {
        zzCtx.fillStyle = m.col;
        zzCtx.fill();
      } else {
        zzCtx.fillStyle = '#000000';
        zzCtx.fill();
        zzCtx.lineWidth = 1.6;
        zzCtx.strokeStyle = m.col;
        zzCtx.stroke();
      }
      if (m.ringed) {
        zzCtx.beginPath();
        zzCtx.arc(m.pt[0], m.pt[1], m.r + 2.5, 0, Math.PI * 2);
        zzCtx.strokeStyle = m.col;
        zzCtx.lineWidth = 0.9;
        zzCtx.stroke();
      }
      if (m.halo) {
        zzCtx.beginPath();
        zzCtx.arc(m.pt[0], m.pt[1], m.r + 5.2, 0, Math.PI * 2);
        zzCtx.strokeStyle = '#ffffff';
        zzCtx.lineWidth = 1.4;
        zzCtx.stroke();
      }
    }
    zzCtx.restore();
  }

  zzCtx.save();
  zzCtx.font = '11px Raleway, "Helvetica Neue", sans-serif';
  zzCtx.textAlign = 'center';
  zzCtx.textBaseline = 'middle';
  for (const l of labels) {
    zzCtx.fillStyle = l.col;
    zzCtx.fillText(l.text, l.x, l.y);
  }
  zzCtx.restore();
}

let zzDrag = null;
zzCanvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  zzDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: zzYaw, pitch: zzPitch, moved: false };
  zzCanvas.setPointerCapture(e.pointerId);
});
zzCanvas.addEventListener('pointermove', e => {
  const rect = zzCanvas.getBoundingClientRect();
  const mx = e.clientX - rect.left, my = e.clientY - rect.top;
  if (zzDrag && zzDrag.id === e.pointerId) {
    const dx = e.clientX - zzDrag.x, dy = e.clientY - zzDrag.y;
    if (Math.hypot(dx, dy) > 4) {
      zzDrag.moved = true;
      zzYaw = zzDrag.yaw - dx * 0.0085;
      zzPitch = Math.max(-1.35, Math.min(1.35, zzDrag.pitch + dy * 0.0085));
      drawZigzagCanvas();
    }
    return;
  }
  let best = null, bestZ = -Infinity;
  for (const nd of zzHitNodes) {
    if (Math.hypot(mx - nd.x, my - nd.y) <= nd.r && nd.z >= bestZ) {
      best = nd.n;
      bestZ = nd.z;
    }
  }
  if (best !== hoveredStationN) {
    hoveredStationN = best;
    zzCanvas.style.cursor = best !== null ? 'pointer' : 'grab';
    drawZigzagCanvas();
  }
});
zzCanvas.addEventListener('pointerup', e => {
  if (!zzDrag || zzDrag.id !== e.pointerId) return;
  if (!zzDrag.moved) {
    const rect = zzCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    let best = null, bestZ = -Infinity;
    for (const nd of zzHitNodes) {
      if (Math.hypot(mx - nd.x, my - nd.y) <= nd.r && nd.z >= bestZ) {
        best = nd;
        bestZ = nd.z;
      }
    }
    if (best) selectStation(best.id, true, true);
  }
  zzDrag = null;
});
zzCanvas.addEventListener('wheel', e => {
  e.preventDefault();
  zzZoom = Math.max(0.55, Math.min(2.4, zzZoom * (e.deltaY < 0 ? 1.08 : 0.92)));
  drawZigzagCanvas();
}, { passive: false });
zzCanvas.addEventListener('keydown', e => {
  const cur = STATION_BY_ID.get(selectedStationId) || DICTIONARY_STATIONS[0];
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    selectStation(DICTIONARY_STATIONS[(cur.n + 1) % 72].id, true, true);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    selectStation(DICTIONARY_STATIONS[(cur.n + 71) % 72].id, true, true);
  }
});

function setZigzagWalk(on) {
  zzWalking = on;
  clearInterval(zzWalkTimer);
  const btn = $('zzPlay');
  btn.setAttribute('aria-pressed', String(on));
  btn.textContent = on ? '❚❚ Pause' : '▶ Walk';
  if (on) {
    zzWalkTimer = setInterval(() => {
      const cur = STATION_BY_ID.get(selectedStationId) || DICTIONARY_STATIONS[0];
      selectStation(DICTIONARY_STATIONS[(cur.n + 1) % 72].id, true, true);
    }, 780);
  }
}

$('zzPlay').onclick = () => setZigzagWalk(!zzWalking);
$('zzPrev').onclick = () => {
  setZigzagWalk(false);
  const cur = STATION_BY_ID.get(selectedStationId) || DICTIONARY_STATIONS[0];
  selectStation(DICTIONARY_STATIONS[(cur.n + 71) % 72].id, true, true);
};
$('zzNext').onclick = () => {
  setZigzagWalk(false);
  const cur = STATION_BY_ID.get(selectedStationId) || DICTIONARY_STATIONS[0];
  selectStation(DICTIONARY_STATIONS[(cur.n + 1) % 72].id, true, true);
};
$('zzCarry4').onclick = () => {
  setZigzagWalk(false);
  const cur = STATION_BY_ID.get(selectedStationId) || DICTIONARY_STATIONS[0];
  const nextIdx = (cur.n + (4 - (cur.n % 4))) % 72;
  selectStation(DICTIONARY_STATIONS[nextIdx].id, true, true);
};
$('zzLineageToggle').onclick = e => {
  zzShowLineage = !zzShowLineage;
  e.currentTarget.setAttribute('aria-pressed', String(zzShowLineage));
  drawZigzagCanvas();
};
$('zzResetCam').onclick = () => {
  zzYaw = 0.50;
  zzPitch = -0.22;
  zzZoom = 1.0;
  drawZigzagCanvas();
};

$('dictSearch').addEventListener('input', renderExplorerList);
$('registerTabs').addEventListener('click', e => {
  const btn = e.target.closest('[data-reg]');
  if (!btn) return;
  activeRegister = btn.dataset.reg;
  syncRegisterTabs();
  renderExplorerList();
});
$('stationFilters').addEventListener('click', e => {
  const btn = e.target.closest('[data-stfilter]');
  if (!btn) return;
  stationFilter = btn.dataset.stfilter;
  for (const b of $('stationFilters').querySelectorAll('[data-stfilter]')) {
    b.setAttribute('aria-pressed', String(b.dataset.stfilter === stationFilter));
  }
  renderExplorerList();
});
$('postulateFilter').addEventListener('change', e => {
  postulateFilterId = e.target.value;
  renderExplorerList();
});
$('rosettaFilters').addEventListener('click', e => {
  const btn = e.target.closest('[data-rosfilter]');
  if (!btn) return;
  rosettaBasisFilter = btn.dataset.rosfilter;
  for (const b of $('rosettaFilters').children) {
    b.setAttribute('aria-pressed', String(b.dataset.rosfilter === rosettaBasisFilter));
  }
  renderExplorerList();
});

new ResizeObserver(resizeZigzagCanvas).observe(zzCanvas);

// ══════════════════════════════════════════════════════════════════════════════
// TAB 3: 0D <-> 5D Hyper-Jazz Rubik Lab (?view=hypercube)
// ══════════════════════════════════════════════════════════════════════════════

const hyperCanvas = $('hyperCanvas');
const hyperCtx = hyperCanvas.getContext('2d');
let hW = 640, hH = 460, hDpr = 1;
let hYaw = 0.58, hPitch = -0.38, hZoom = 1.0, hCamScale = 1.0;
let hDragging = false, hLastX = 0, hLastY = 0;

let hCube = buildHypercube(3);
let hUnfold = [1, 1, 1, 0, 0];
let hXray = true;
let hAutoBreath = false;
let hActionQueue = [];
let hActiveAction = null;
let hMoveHistory = [];
let hDimStacks = [[], [], [], [], [], []];
let hGrayTick = 0;
let hGrayBits = [0, 0, 0, 0, 0];
let hBreathSeed = 1;

function runHyperStartupVerification() {
  const c3 = buildHypercube(3), c4 = buildHypercube(4), c5 = buildHypercube(5);
  const ok1 = c3.cubies.length === 27 && c3.stickers.length === 54 &&
              c4.cubies.length === 81 && c4.stickers.length === 216 &&
              c5.cubies.length === 243 && c5.stickers.length === 810;
  applyMoveToCube(c4, { kind: 'slice', c: 0, layer: 1, a: 1, b: 3, dir: 1 });
  const ok2 = c4.cubies.filter(c => c.norm1 <= 1).every(c => c.pos.every((v, i) => v === c.home[i]));
  const ok3 = c4.cubies.filter(c => c.norm1 === 4 && c.home[0] === 1).every(c => c.pos.reduce((p, v) => p * v, 1) === -c.homeParity);
  let t = buildHypercube(3);
  applyMoveToCube(t, { kind: 'slice', c: 0, layer: 1, a: 1, b: 2, dir: 1 });
  t = expandCube(t);
  const ok4 = canContractTopAxis(t) && isWellFormedHypercube(t);
  applyMoveToCube(t, { kind: 'slice', c: 1, layer: 1, a: 2, b: 3, dir: 1 });
  const ok5 = !canContractTopAxis(t);
  applyMoveToCube(t, { kind: 'slice', c: 1, layer: 1, a: 2, b: 3, dir: -1 });
  const ok6 = canContractTopAxis(t);
  const passed = [ok1, ok2, ok3, ok4, ok5, ok6].filter(Boolean).length;
  $('hyperSelfCheck').textContent = `${passed}/6 THEOREMS PASS`;
}

function sliceCatalogForDim(d) {
  if (d === 0) return [];
  if (d === 1) return [{ kind: 'flip1d', dir: 1, label: 'Flip X (○↔●)' }];
  if (d === 2) {
    return [
      { kind: 'rot2d', dir: 1, label: 'Turn XY (+90°)' },
      { kind: 'rot2d', dir: -1, label: 'Turn XY′ (−90°)' },
    ];
  }
  if (d === 3) {
    return [
      { kind: 'slice', c: 0, layer: 1, a: 1, b: 2, dir: 1, label: 'R (+X)' },
      { kind: 'slice', c: 0, layer: 1, a: 1, b: 2, dir: -1, label: 'R′' },
      { kind: 'slice', c: 1, layer: 1, a: 0, b: 2, dir: 1, label: 'U (+Y)' },
      { kind: 'slice', c: 1, layer: 1, a: 0, b: 2, dir: -1, label: 'U′' },
      { kind: 'slice', c: 2, layer: 1, a: 0, b: 1, dir: 1, label: 'F (+Z)' },
      { kind: 'slice', c: 2, layer: 1, a: 0, b: 1, dir: -1, label: 'F′' },
      { kind: 'slice', c: 0, layer: -1, a: 1, b: 2, dir: 1, label: 'L (−X)' },
    ];
  }
  if (d === 4) {
    return [
      { kind: 'slice', c: 1, layer: 1, a: 2, b: 3, dir: 1, label: 'U_ZW (into W)' },
      { kind: 'slice', c: 1, layer: 1, a: 2, b: 3, dir: -1, label: 'U_ZW′' },
      { kind: 'slice', c: 3, layer: 1, a: 0, b: 1, dir: 1, label: 'W+_XY (+W cell)' },
      { kind: 'slice', c: 3, layer: 1, a: 0, b: 1, dir: -1, label: 'W+_XY′' },
      { kind: 'slice', c: 0, layer: 1, a: 1, b: 3, dir: 1, label: 'R_YW (into W)' },
      { kind: 'slice', c: 0, layer: 1, a: 1, b: 2, dir: 1, label: 'R_YZ (W-uniform)' },
    ];
  }
  return [
    { kind: 'slice', c: 2, layer: 1, a: 3, b: 4, dir: 1, label: 'F_WV (4D↔5D)' },
    { kind: 'slice', c: 2, layer: 1, a: 3, b: 4, dir: -1, label: 'F_WV′' },
    { kind: 'slice', c: 0, layer: 1, a: 2, b: 4, dir: 1, label: 'R_ZV (3D↔5D)' },
    { kind: 'slice', c: 0, layer: 1, a: 2, b: 4, dir: -1, label: 'R_ZV′' },
    { kind: 'slice', c: 4, layer: 1, a: 1, b: 3, dir: 1, label: 'V+_YW (+V cell)' },
    { kind: 'slice', c: 0, layer: 1, a: 1, b: 2, dir: 1, label: 'R_YZ (V-uniform)' },
  ];
}

function rebuildSliceDeck() {
  const d = hCube.d;
  $('sliceDeckLabel').textContent = d === 0
    ? 'Slice Quarter-Turns (Expand to ≥1D to turn)'
    : `Slice Quarter-Turns (${d}D · ${AXIS_NAMES.slice(0, d).join(', ')})`;
  const wrap = $('hyperSliceButtons');
  wrap.replaceChildren();
  const moves = sliceCatalogForDim(d);
  if (!moves.length) {
    wrap.append(makeBadge('0D Way (○) has 0 stickers — click + Expand Dim to allocate X'));
    return;
  }
  for (const mv of moves) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-chip';
    btn.textContent = mv.label;
    btn.onclick = () => {
      stopAutoBreath();
      flushHyperAction();
      hActionQueue.push({ type: 'move', mv, recordHistory: true, duration: 0.30 });
      stepHyperQueue();
    };
    wrap.append(btn);
  }
}

function updateHyperStats(statusText = '') {
  const d = hCube.d;
  const axesStr = AXIS_NAMES.slice(0, d).join(' ') || 'Way ○';
  $('hyperDimBadge').textContent = `${d}D · ${axesStr}`;

  let homeSt = 0;
  for (const s of hCube.stickers) {
    if (s.pos.every((v, k) => v === s.homePos[k]) && s.normal.every((v, k) => v === s.homeNormal[k])) {
      homeSt++;
    }
  }
  const totalSt = hCube.stickers.length;
  $('hyperStickerBadge').textContent = d === 0 ? '0 stickers · stillness' : `${homeSt}/${totalSt} stickers home`;
  if (statusText) $('hyperLastMove').textContent = statusText;

  // Binomial shell counts
  const shells = Array.from({ length: d + 1 }, () => 0);
  let swappedCorners = 0;
  let fixedSpindle = 0;
  for (const c of hCube.cubies) {
    shells[c.norm1]++;
    if (c.norm1 <= 1 && c.pos.every((v, k) => v === c.home[k])) fixedSpindle++;
    if (d >= 1 && c.norm1 === d) {
      const par = c.pos.reduce((acc, v) => acc * v, 1);
      if (par !== c.homeParity) swappedCorners++;
    }
  }

  $('statDimAxes').textContent = `${d}D · ${'●'.repeat(d)}${'○'.repeat(5 - d)}${d ? ' (' + AXIS_NAMES.slice(0, d).join(', ') + ')' : ' (Way ○)'}`;
  $('statCubies').textContent = d === 0 ? '1 (Way core)' : `${hCube.cubies.length} = ${shells.join(' + ')}`;
  $('statStickers').textContent = `${totalSt} (${homeSt} home)`;
  $('statSpindle').textContent = d === 0 ? '1 Way core (fixed)' : `1 Way + ${2 * d} axles (${fixedSpindle}/${1 + 2 * d} fixed)`;
  $('statParity').textContent = d === 0 ? '—' : `${swappedCorners} / ${2 ** d} corners swapped`;
  $('statEntropy').textContent = ENTROPY_LABEL[d];

  // Expand / Contract buttons & Lean 4 admissibility guard
  const expBtn = $('btnExpandDim');
  expBtn.disabled = d >= 5;
  expBtn.textContent = d >= 5 ? 'Max Live Dim (5D · 243)' : `+ Expand Dim (${d}D → ${d + 1}D)`;

  const guard = explainContractionGuard(hCube);
  const conBtn = $('btnContractDim');
  conBtn.disabled = !guard.ok;
  conBtn.textContent = d === 0 ? '− Contract Equator (at 0D)' : `− Contract Equator (${d}D → ${d - 1}D)`;
  conBtn.classList.toggle('btn-contract-unlocked', guard.ok);

  const gBox = $('contractionGuardBox');
  gBox.classList.toggle('unlocked', guard.ok);
  gBox.classList.toggle('locked', !guard.ok);
  const gBadge = $('guardBadge');
  gBadge.textContent = guard.ok ? 'UNLOCKED' : 'LOCKED';
  gBadge.className = 'badge ' + (guard.ok ? 'badge-ok' : 'badge-wall');
  $('guardReason').textContent = guard.reason;

  $('hyperUndo').disabled = hMoveHistory.length === 0;
  $('hyperResolveTop').disabled = d === 0 || guard.ok || (hDimStacks[d]?.length || 0) === 0;

  const commDisabled = d < 3;
  $('btnCommRU').disabled = commDisabled;
  $('btnCommRU6').disabled = commDisabled;
  $('btnGrayStep').disabled = d < 2;
  $('btnGrayChorus').disabled = d < 2;
}

function jazzEase(t) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function flushHyperAction() {
  if (!hActiveAction) return;
  const done = hActiveAction;
  hActiveAction = null;
  done.onFinish?.();
}

function enqueueAutoBreathChorus() {
  const s = hBreathSeed++;
  if (hCube.d > 0) {
    // Reset cleanly to 0D before starting a full 0D -> 5D -> 0D chorus
    hCube = buildHypercube(0);
    hUnfold = [0, 0, 0, 0, 0];
    hMoveHistory = [];
    hDimStacks = [[], [], [], [], [], []];
  }
  for (let nextD = 1; nextD <= 5; nextD++) {
    hActionQueue.push({ type: 'expand', targetD: nextD, duration: 0.38 });
    const pool = sliceCatalogForDim(nextD).filter(m => m.dir === 1 && !m.label.includes('uniform'));
    const pick = pool[s % pool.length] || sliceCatalogForDim(nextD)[0];
    if (pick) hActionQueue.push({ type: 'move', mv: pick, recordHistory: true, duration: 0.34 });
  }
  for (let curD = 5; curD >= 1; curD--) {
    hActionQueue.push({ type: 'resolve_top_and_contract', dim: curD });
  }
}

function stepHyperQueue() {
  if (hActiveAction) return;
  if (!hActionQueue.length) {
    if (hAutoBreath) enqueueAutoBreathChorus();
    else return;
  }
  const next = hActionQueue.shift();
  if (!next) return;

  if (next.type === 'resolve_top_and_contract') {
    const d = next.dim;
    const prefix = [];
    while (hDimStacks[d] && hDimStacks[d].length > 0) {
      const last = hDimStacks[d].pop();
      prefix.push({ type: 'move', mv: invertMove(last), recordHistory: false, duration: 0.26 });
    }
    prefix.push({ type: 'contract', fromD: d, duration: 0.38 });
    hActionQueue = prefix.concat(hActionQueue);
    stepHyperQueue();
    return;
  }

  if (next.type === 'expand') {
    if (hCube.d >= 5) return;
    hCube = expandCube(hCube);
    const axisIdx = hCube.d - 1;
    hUnfold[axisIdx] = 0;
    rebuildSliceDeck();
    hActiveAction = {
      type: 'expand',
      axisIdx,
      progress: 0,
      duration: next.duration || 0.38,
      onFinish: () => {
        hUnfold[axisIdx] = 1;
        updateHyperStats(`Expanded ${hCube.d - 1}D → ${hCube.d}D (+${AXIS_NAMES[axisIdx]})`);
      },
    };
  } else if (next.type === 'contract') {
    if (!canContractTopAxis(hCube)) {
      updateHyperStats('Contraction blocked by Equator Guard');
      hActionQueue = [];
      return;
    }
    const axisIdx = hCube.d - 1;
    hActiveAction = {
      type: 'contract',
      axisIdx,
      progress: 0,
      duration: next.duration || 0.36,
      onFinish: () => {
        hUnfold[axisIdx] = 0;
        hCube = contractCube(hCube);
        hDimStacks[axisIdx + 1] = [];
        rebuildSliceDeck();
        updateHyperStats(`Contracted equator ${axisIdx + 1}D → ${hCube.d}D (−${AXIS_NAMES[axisIdx]})`);
      },
    };
  } else if (next.type === 'move') {
    hActiveAction = {
      type: 'move',
      mv: next.mv,
      progress: 0,
      duration: next.duration || 0.28,
      onFinish: () => {
        applyMoveToCube(hCube, next.mv);
        if (next.recordHistory) {
          hMoveHistory.push({ dim: hCube.d, mv: next.mv });
          // Record non-uniform / top-axis-touching moves on hDimStacks[hCube.d]
          const touchesTop =
            hCube.d <= 2 ||
            next.mv.c === hCube.d - 1 ||
            next.mv.a === hCube.d - 1 ||
            next.mv.b === hCube.d - 1;
          if (touchesTop) {
            hDimStacks[hCube.d].push(next.mv);
          } else {
            for (let k = 3; k <= hCube.d; k++) {
              if (next.mv.c < k && next.mv.a < k && next.mv.b < k) {
                // Uniform across higher axes; belongs to lowest containing 3D+ subspace
                hDimStacks[3].push(next.mv);
                break;
              }
            }
          }
        }
        updateHyperStats(`Applied ${next.mv.label}`);
      },
    };
  }
}

function animHyperCoord(vec, cubiePos) {
  const out = [0, 0, 0, 0, 0];
  for (let k = 0; k < vec.length; k++) out[k] = vec[k];
  if (hActiveAction && hActiveAction.type === 'move') {
    const mv = hActiveAction.mv;
    const e = jazzEase(hActiveAction.progress);
    if (mv.kind === 'flip1d') {
      const th = e * Math.PI;
      const x = out[0];
      out[0] = x * Math.cos(th);
      out[1] = x * Math.sin(th) * 0.45;
    } else if (mv.kind === 'rot2d') {
      const th = e * (Math.PI / 2) * mv.dir;
      const ct = Math.cos(th), st = Math.sin(th);
      const x = out[0], y = out[1];
      out[0] = x * ct - y * st;
      out[1] = x * st + y * ct;
    } else if (cubiePos[mv.c] === mv.layer) {
      const th = e * (Math.PI / 2) * mv.dir;
      const ct = Math.cos(th), st = Math.sin(th);
      const va = out[mv.a], vb = out[mv.b];
      out[mv.a] = va * ct - vb * st;
      out[mv.b] = va * st + vb * ct;
    }
  }
  return out;
}

function map5Dto3D(v5) {
  const x = v5[0] * hUnfold[0];
  const y = v5[1] * hUnfold[1];
  const z = v5[2] * hUnfold[2];
  const w = v5[3] * hUnfold[3];
  const v = v5[4] * hUnfold[4];
  const r4 = 1 + 0.46 * w;
  return [x * r4 + v * 3.32, y * r4 + v * 0.50, z * r4 - v * 0.70];
}

function projectHyper3D(pt3) {
  const cy = Math.cos(hYaw), sy = Math.sin(hYaw);
  const cp = Math.cos(hPitch), sp = Math.sin(hPitch);
  const x1 = pt3[0] * cy + pt3[2] * sy;
  const z1 = -pt3[0] * sy + pt3[2] * cy;
  const y2 = pt3[1] * cp - z1 * sp;
  const z2 = pt3[1] * sp + z1 * cp;
  const sc = Math.min(hW, hH) * 0.168 * hCamScale * hZoom;
  return [hW * 0.5 + x1 * sc, hH * 0.5 - y2 * sc, z2];
}

function resizeHyperCanvas() {
  if ($('panel-hypercube').hidden) return;
  const rect = hyperCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  hW = rect.width;
  hH = rect.height;
  hDpr = Math.min(window.devicePixelRatio || 1, 2);
  hyperCanvas.width = Math.round(hW * hDpr);
  hyperCanvas.height = Math.round(hH * hDpr);
  drawHyperCanvas();
}

function drawHyperCanvas() {
  if ($('panel-hypercube').hidden || !hyperCtx) return;
  const targetScale = 1 / (1 + 0.36 * hUnfold[3] + 1.05 * hUnfold[4]);
  hCamScale += (targetScale - hCamScale) * 0.18;

  hyperCtx.setTransform(hDpr, 0, 0, hDpr, 0, 0);
  hyperCtx.fillStyle = '#000000';
  hyperCtx.fillRect(0, 0, hW, hH);

  const items = [];
  const d = hCube.d;

  if (hXray) {
    if (d >= 5 && hUnfold[4] > 0.02) {
      const pL = projectHyper3D(map5Dto3D([0, 0, 0, 0, -1]));
      const pM = projectHyper3D(map5Dto3D([0, 0, 0, 0, 0]));
      const pR = projectHyper3D(map5Dto3D([0, 0, 0, 0, 1]));
      for (const [a, b, c] of [[pL, pM, PAL.gold], [pM, pR, PAL.cyan]]) {
        items.push({
          z: (a[2] + b[2]) * 0.5 - 0.2,
          draw: () => {
            hyperCtx.save();
            hyperCtx.setLineDash([4, 4]);
            hyperCtx.beginPath();
            hyperCtx.moveTo(a[0], a[1]);
            hyperCtx.lineTo(b[0], b[1]);
            hyperCtx.strokeStyle = c;
            hyperCtx.lineWidth = 1.3;
            hyperCtx.stroke();
            hyperCtx.restore();
          },
        });
      }
    }
    if (d >= 4 && hUnfold[3] > 0.02) {
      const vVals = d >= 5 ? [-1, 0, 1] : [0];
      for (const vv of vVals) {
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const pIn = projectHyper3D(map5Dto3D([sx, sy, sz, -1, vv]));
              const pOut = projectHyper3D(map5Dto3D([sx, sy, sz, 1, vv]));
              items.push({
                z: (pIn[2] + pOut[2]) * 0.5 - 0.12,
                draw: () => {
                  hyperCtx.beginPath();
                  hyperCtx.moveTo(pIn[0], pIn[1]);
                  hyperCtx.lineTo(pOut[0], pOut[1]);
                  hyperCtx.strokeStyle = 'rgba(155,116,216,0.32)';
                  hyperCtx.lineWidth = 0.9;
                  hyperCtx.stroke();
                },
              });
            }
          }
        }
      }
    }
    for (let k = 0; k < d; k++) {
      for (const sgn of [-1, 1]) {
        const ax = [0, 0, 0, 0, 0];
        ax[k] = sgn;
        const p0 = projectHyper3D([0, 0, 0]);
        const p1 = projectHyper3D(map5Dto3D(ax));
        items.push({
          z: (p0[2] + p1[2]) * 0.5 - 0.06,
          draw: () => {
            hyperCtx.beginPath();
            hyperCtx.moveTo(p0[0], p0[1]);
            hyperCtx.lineTo(p1[0], p1[1]);
            hyperCtx.strokeStyle = k === 3 ? 'rgba(155,116,216,0.6)' : k === 4 ? 'rgba(56,189,248,0.6)' : 'rgba(244,245,241,0.22)';
            hyperCtx.lineWidth = 1.15;
            hyperCtx.stroke();
          },
        });
      }
    }
    const pOrigin = projectHyper3D([0, 0, 0]);
    items.push({
      z: pOrigin[2] + 0.05,
      draw: () => {
        const r = d === 0 ? 8.5 : 5.2;
        hyperCtx.beginPath();
        hyperCtx.arc(pOrigin[0], pOrigin[1], r + 4, 0, Math.PI * 2);
        hyperCtx.fillStyle = 'rgba(216,154,67,0.18)';
        hyperCtx.fill();
        hyperCtx.beginPath();
        hyperCtx.arc(pOrigin[0], pOrigin[1], r, 0, Math.PI * 2);
        hyperCtx.fillStyle = PAL.ivory;
        hyperCtx.fill();
        hyperCtx.lineWidth = 1.8;
        hyperCtx.strokeStyle = PAL.gold;
        hyperCtx.stroke();
      },
    });
    if (d >= 1) {
      const dotR = d >= 5 ? 2.6 : d === 4 ? 3.4 : 4.4;
      for (const c of hCube.cubies) {
        if (c.norm1 !== d) continue;
        const p = projectHyper3D(map5Dto3D(animHyperCoord(c.pos, c.pos)));
        const birthCol = c.homeParity === 1 ? PAL.blue : PAL.gold;
        const curParity = c.pos.reduce((acc, v) => acc * v, 1);
        const swapped = curParity !== c.homeParity;
        items.push({
          z: p[2] + 0.03,
          draw: () => {
            hyperCtx.beginPath();
            hyperCtx.arc(p[0], p[1], dotR, 0, Math.PI * 2);
            hyperCtx.fillStyle = birthCol;
            hyperCtx.fill();
            if (swapped && d <= 4) {
              hyperCtx.beginPath();
              hyperCtx.arc(p[0], p[1], dotR + 2.2, 0, Math.PI * 2);
              hyperCtx.strokeStyle = curParity === 1 ? PAL.blue : PAL.gold;
              hyperCtx.lineWidth = 1.3;
              hyperCtx.stroke();
            }
          },
        });
      }
    }
  }

  const half = d >= 5 ? 0.27 : d === 4 ? 0.32 : 0.40;
  for (const s of hCube.stickers) {
    const col = FACET_COLORS[s.faceKey] || PAL.ivory;
    if (d <= 2) {
      const centerD = s.pos.map((v, k) => v + 0.36 * s.normal[k]);
      const p = projectHyper3D(map5Dto3D(animHyperCoord(centerD, s.pos)));
      items.push({
        z: p[2],
        draw: () => {
          hyperCtx.beginPath();
          hyperCtx.arc(p[0], p[1], d === 1 ? 7 : 6, 0, Math.PI * 2);
          hyperCtx.fillStyle = col;
          hyperCtx.fill();
          hyperCtx.strokeStyle = 'rgba(0,0,0,0.75)';
          hyperCtx.lineWidth = 1.3;
          hyperCtx.stroke();
        },
      });
      continue;
    }
    const n = s.normal;
    let dom = 0;
    for (let k = 0; k < d; k++) if (Math.abs(n[k]) > Math.abs(n[dom])) dom = k;
    const t1 = [0, 0, 0, 0, 0], t2 = [0, 0, 0, 0, 0];
    if (dom < 3) {
      t1[(dom + 1) % 3] = 1;
      t2[(dom + 2) % 3] = 1;
    } else {
      t1[0] = 0.78;
      t2[1] = 0.78;
    }
    const center5 = [0, 0, 0, 0, 0];
    for (let k = 0; k < d; k++) center5[k] = s.pos[k] + (k < 3 ? 0.48 : 0.16) * n[k];
    const quad = [[-half, -half], [half, -half], [half, half], [-half, half]].map(([u, v]) => {
      const pt = [0, 0, 0, 0, 0];
      for (let k = 0; k < 5; k++) pt[k] = center5[k] + u * t1[k] + v * t2[k];
      return projectHyper3D(map5Dto3D(animHyperCoord(pt, s.pos)));
    });
    const zAvg = (quad[0][2] + quad[1][2] + quad[2][2] + quad[3][2]) * 0.25;
    let alpha = hXray ? (d >= 5 ? 0.30 : d === 4 ? 0.34 : 0.38) : (d >= 4 ? 0.65 : 0.88);
    if (hActiveAction && hActiveAction.type === 'move' && hActiveAction.mv.kind === 'slice') {
      if (s.pos[hActiveAction.mv.c] === hActiveAction.mv.layer) alpha = Math.min(0.95, alpha + 0.28);
    }
    items.push({
      z: zAvg,
      draw: () => {
        hyperCtx.save();
        hyperCtx.beginPath();
        hyperCtx.moveTo(quad[0][0], quad[0][1]);
        for (let i = 1; i < 4; i++) hyperCtx.lineTo(quad[i][0], quad[i][1]);
        hyperCtx.closePath();
        hyperCtx.globalAlpha = alpha;
        hyperCtx.fillStyle = col;
        hyperCtx.fill();
        hyperCtx.globalAlpha = hXray ? 0.55 : 0.85;
        hyperCtx.strokeStyle = 'rgba(5,7,11,0.82)';
        hyperCtx.lineWidth = d >= 5 ? 0.65 : 0.95;
        hyperCtx.stroke();
        hyperCtx.restore();
      },
    });
  }

  items.sort((a, b) => a.z - b.z);
  for (const it of items) it.draw();
}

function stopAutoBreath() {
  hAutoBreath = false;
  const btn = $('hyperAutoBreath');
  btn.setAttribute('aria-pressed', 'false');
  btn.textContent = '▶ Auto-Breath 0D↔5D';
}

function resetHyperToDim(targetD) {
  stopAutoBreath();
  hActiveAction = null;
  hActionQueue = [];
  hMoveHistory = [];
  hDimStacks = [[], [], [], [], [], []];
  hGrayTick = 0;
  hGrayBits = [0, 0, 0, 0, 0];
  hCube = buildHypercube(targetD);
  hUnfold = [0, 1, 2, 3, 4].map(k => (k < targetD ? 1 : 0));
  rebuildSliceDeck();
  updateHyperStats(`Reset to ${targetD}D (${3 ** targetD} ${targetD === 0 ? 'dot' : 'cubies'})`);
  drawHyperCanvas();
}

$('btnExpandDim').onclick = () => {
  stopAutoBreath();
  flushHyperAction();
  hActionQueue = [];
  if (hCube.d >= 5) return;
  hActionQueue.push({ type: 'expand', targetD: hCube.d + 1, duration: 0.38 });
  stepHyperQueue();
};

$('btnContractDim').onclick = () => {
  stopAutoBreath();
  flushHyperAction();
  hActionQueue = [];
  const guard = explainContractionGuard(hCube);
  if (!guard.ok) {
    updateHyperStats(guard.reason);
    return;
  }
  hActionQueue.push({ type: 'contract', fromD: hCube.d, duration: 0.36 });
  stepHyperQueue();
};

$('hyperUndo').onclick = () => {
  stopAutoBreath();
  flushHyperAction();
  hActionQueue = [];
  const last = hMoveHistory.pop();
  if (!last) return;
  const stack = hDimStacks[last.dim];
  if (stack && stack.length) stack.pop();
  hActionQueue.push({ type: 'move', mv: invertMove(last.mv), recordHistory: false, duration: 0.24 });
  stepHyperQueue();
};

$('hyperResolveTop').onclick = () => {
  stopAutoBreath();
  flushHyperAction();
  hActionQueue = [];
  const d = hCube.d;
  while (hDimStacks[d] && hDimStacks[d].length > 0) {
    const mv = hDimStacks[d].pop();
    for (let i = hMoveHistory.length - 1; i >= 0; i--) {
      if (hMoveHistory[i].mv === mv) {
        hMoveHistory.splice(i, 1);
        break;
      }
    }
    hActionQueue.push({ type: 'move', mv: invertMove(mv), recordHistory: false, duration: 0.24 });
  }
  stepHyperQueue();
};

function commutatorMovesRU(d) {
  const b = d >= 4 ? 3 : 2;
  const R = { kind: 'slice', c: 0, layer: 1, a: 1, b, dir: 1, label: d >= 4 ? 'R_YW' : 'R' };
  const U = { kind: 'slice', c: 1, layer: 1, a: 0, b, dir: 1, label: d >= 4 ? 'U_XW' : 'U' };
  return [R, U, invertMove(R), invertMove(U)];
}

$('btnCommRU').onclick = () => {
  if (hCube.d < 3) return;
  stopAutoBreath();
  flushHyperAction();
  hActionQueue = [];
  for (const mv of commutatorMovesRU(hCube.d)) {
    hActionQueue.push({ type: 'move', mv, recordHistory: true, duration: 0.22 });
  }
  stepHyperQueue();
};

$('btnCommRU6').onclick = () => {
  if (hCube.d < 3) return;
  stopAutoBreath();
  flushHyperAction();
  hActionQueue = [];
  const seq = commutatorMovesRU(hCube.d);
  for (let rep = 0; rep < 6; rep++) {
    for (const mv of seq) {
      hActionQueue.push({ type: 'move', mv, recordHistory: true, duration: 0.14 });
    }
  }
  stepHyperQueue();
};

function nextGrayRulerMove() {
  const d = hCube.d;
  if (d < 2) return null;
  if (d === 2) {
    hGrayTick++;
    const dir = hGrayBits[0] === 0 ? 1 : -1;
    hGrayBits[0] ^= 1;
    return { kind: 'rot2d', dir, label: dir === 1 ? 'Gray XY' : 'Gray XY′' };
  }
  const gens = [
    { kind: 'slice', c: 0, layer: 1, a: 1, b: 2, label: 'R_YZ' },
    { kind: 'slice', c: 1, layer: 1, a: 0, b: 2, label: 'U_XZ' },
    { kind: 'slice', c: 2, layer: 1, a: 0, b: 1, label: 'F_XY' },
  ];
  if (d >= 4) gens.push({ kind: 'slice', c: 3, layer: 1, a: 1, b: 2, label: 'W+_YZ' });
  if (d >= 5) gens.push({ kind: 'slice', c: 4, layer: 1, a: 2, b: 3, label: 'V+_ZW' });

  hGrayTick++;
  let r = 0, m = hGrayTick;
  while (m % 2 === 0) {
    r++;
    m >>= 1;
  }
  const idx = Math.min(r, gens.length - 1);
  const dir = hGrayBits[idx] === 0 ? 1 : -1;
  hGrayBits[idx] ^= 1;
  const g = gens[idx];
  return { ...g, dir, label: `Gray#${hGrayTick} ${g.label}${dir === -1 ? '′' : ''}` };
}

$('btnGrayStep').onclick = () => {
  if (hCube.d < 2) return;
  stopAutoBreath();
  flushHyperAction();
  const mv = nextGrayRulerMove();
  if (mv) {
    hActionQueue.push({ type: 'move', mv, recordHistory: true, duration: 0.24 });
    stepHyperQueue();
  }
};

$('btnGrayChorus').onclick = () => {
  if (hCube.d < 2) return;
  stopAutoBreath();
  flushHyperAction();
  hActionQueue = [];
  for (let i = 0; i < 16; i++) {
    const mv = nextGrayRulerMove();
    if (mv) hActionQueue.push({ type: 'move', mv, recordHistory: true, duration: 0.16 });
  }
  stepHyperQueue();
};

$('hyperAutoBreath').onclick = () => {
  hAutoBreath = !hAutoBreath;
  const btn = $('hyperAutoBreath');
  btn.setAttribute('aria-pressed', String(hAutoBreath));
  btn.textContent = hAutoBreath ? '❚❚ Pause Breath' : '▶ Auto-Breath 0D↔5D';
  if (hAutoBreath) stepHyperQueue();
};

$('hyperXrayToggle').onclick = e => {
  hXray = !hXray;
  e.currentTarget.setAttribute('aria-pressed', String(hXray));
  drawHyperCanvas();
};

$('hyperReset3D').onclick = () => resetHyperToDim(3);
$('hyperReset0D').onclick = () => resetHyperToDim(0);

hyperCanvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  hDragging = true;
  hLastX = e.clientX;
  hLastY = e.clientY;
  hyperCanvas.setPointerCapture(e.pointerId);
});
hyperCanvas.addEventListener('pointermove', e => {
  if (!hDragging) return;
  const dx = e.clientX - hLastX, dy = e.clientY - hLastY;
  hLastX = e.clientX;
  hLastY = e.clientY;
  hYaw -= dx * 0.0085;
  hPitch = Math.max(-1.3, Math.min(1.3, hPitch + dy * 0.0085));
  drawHyperCanvas();
});
hyperCanvas.addEventListener('pointerup', () => { hDragging = false; });
hyperCanvas.addEventListener('wheel', e => {
  e.preventDefault();
  hZoom = Math.max(0.6, Math.min(1.9, hZoom * (e.deltaY < 0 ? 1.08 : 0.92)));
  drawHyperCanvas();
}, { passive: false });

new ResizeObserver(resizeHyperCanvas).observe(hyperCanvas);

let hLastT = 0;
function hyperLoop(now) {
  if (!hLastT) hLastT = now;
  const dt = Math.min(0.08, (now - hLastT) / 1000);
  hLastT = now;

  let dirty = false;
  if (hActiveAction) {
    hActiveAction.progress += dt / hActiveAction.duration;
    const p = Math.min(1, hActiveAction.progress);
    if (hActiveAction.type === 'expand') {
      hUnfold[hActiveAction.axisIdx] = jazzEase(p);
    } else if (hActiveAction.type === 'contract') {
      hUnfold[hActiveAction.axisIdx] = 1 - jazzEase(p);
    }
    if (hActiveAction.progress >= 1) {
      const done = hActiveAction;
      hActiveAction = null;
      done.onFinish?.();
      if (hActionQueue.length > 0 || hAutoBreath) stepHyperQueue();
    }
    dirty = true;
  } else if (hAutoBreath) {
    stepHyperQueue();
    dirty = true;
  }

  if ((hAutoBreath || hActiveAction) && !hDragging) {
    hYaw += dt * 0.12;
    dirty = true;
  }
  const targetScale = 1 / (1 + 0.36 * hUnfold[3] + 1.05 * hUnfold[4]);
  if (Math.abs(hCamScale - targetScale) > 0.002) dirty = true;
  if (dirty && !$('panel-hypercube').hidden) drawHyperCanvas();
  requestAnimationFrame(hyperLoop);
}

// ── Startup Initialization & Deep-Link Hydration ──

verifyDictionaryIntegrity();
initPostulateDropdown();
runHyperStartupVerification();
rebuildSliceDeck();
updateHyperStats('Ready · drag to orbit, scroll to zoom');

const startupParams = new URLSearchParams(location.search);
const requestedStation = startupParams.get('station') || location.hash.slice(1);
if (requestedStation) {
  if (STATION_BY_ID.has(requestedStation)) {
    selectedStationId = requestedStation;
  } else if (/^\d{1,2}$/.test(requestedStation) && Number(requestedStation) < 72) {
    selectedStationId = DICTIONARY_STATIONS[Number(requestedStation)].id;
  }
}

syncRegisterTabs();
renderExplorerList();
selectStation(selectedStationId, false, true);
setStudioView(resolveInitialView(), false);
requestAnimationFrame(hyperLoop);

window.addEventListener('popstate', () => {
  const p = new URLSearchParams(location.search);
  const stId = p.get('station');
  if (stId && STATION_BY_ID.has(stId)) selectStation(stId, false, true);
  setStudioView(resolveInitialView(), false);
});
