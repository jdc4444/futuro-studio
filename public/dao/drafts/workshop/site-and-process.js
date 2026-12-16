// Dedicated Cluster: "Site & Process" — visualizations ABOUT futuro.studio/dao and
// the generative research/engineering process itself (The Big Chart, /dao Visual Standard,
// Superstack 0002 Version/Layer Ledger, 12-Knot Project Atlas, 5-Field shapeHash Pentad,
// 88-Stone Precedent Ring 69/88 HOME, Three-Magi 179-Beat Spiral, and Symbol Edition Reader).

const tau = Math.PI * 2;
const gold = '#d89a43', blue = '#518bdc', cyan = '#38bdf8', jade = '#58a882', coral = '#e06377', violet = '#9673d4', ivory = '#f4f5f1';
const quiet = 'rgba(127,127,127,.22)';
const SPECTRAL = ['#de224c', '#f57018', '#eebe18', '#24bc60', '#0eb2d6', '#346ef0', '#9c44ee', '#ec4899', '#14b8a6', '#eab308'];
const spec = i => SPECTRAL[((i % SPECTRAL.length) + SPECTRAL.length) % SPECTRAL.length];
const rgb = (a, c) => (a.flag('color') ? c : null);
const frame = (a, p) => ((a.turn % p) + p) % p;

function poly(a, pts, closed = false, color = null, width = 0.9) {
  if (!a.flag('edges') || pts.length < 2) return;
  const c = rgb(a, color);
  for (let i = 1; i < pts.length; i++) a.line(pts[i - 1], pts[i], c, width);
  if (closed && pts.length > 2) a.line(pts.at(-1), pts[0], c, width);
}

const CLUSTER_NAMES = [
  'Dao & Changes',
  'Lightning & Vortex',
  'Clocks & Counters',
  'Calendars & Sky',
  'Games & Rooms',
  'Engines & Chips',
  'Fields & Looms',
  'Lattices & Ladders',
  'Temples & Films',
  'Site & Process',
];

// 1. The Big Chart Constellation (live Stage study of /dao's 10 clusters & cross-cluster isomorphisms)
function drawSiteBigChartConstellation(a) {
  const period = 40, n = frame(a, period), t = n + a.phase;
  const activeCluster = Math.floor((n / period) * 10) % 10;

  // 7 concentric L0..L6 abstraction shells
  for (let lv = 1; lv <= 6; lv++) {
    const r = lv * 0.145;
    const ring = Array.from({length: 48}, (_, i) => [r * Math.cos((i / 48) * tau), (lv - 3.5) * 0.05, r * Math.sin((i / 48) * tau)]);
    poly(a, ring, true, quiet, 0.5);
  }

  // 10 cluster constellations orbiting the central L0 kernel
  const hubs = [];
  for (let c = 0; c < 10; c++) {
    const ang = (c / 10) * tau - Math.PI * 0.5 + t * 0.015;
    const isSelf = c === 9; // Site & Process cluster
    const isSpot = c === activeCluster;
    const rHub = 0.64;
    const hub = [rHub * Math.cos(ang), Math.sin(c * 1.3) * 0.16, rHub * Math.sin(ang)];
    hubs.push(hub);
    a.line([0, 0, 0], hub, rgb(a, isSpot ? ivory : spec(c)), isSpot ? 1.15 : 0.55);
    a.dot(hub, isSpot ? 4.2 : (isSelf ? 3.4 : 2.5), rgb(a, spec(c)), isSpot || isSelf);

    // 8 satellite visual nodes per cluster arranged by layer & draft depth
    for (let s = 0; s < 8; s++) {
      const sa = ang + ((s - 3.5) * 0.065);
      const sr = 0.36 + (s % 4) * 0.135;
      const sp = [sr * Math.cos(sa), hub[1] + ((s % 3) - 1) * 0.06, sr * Math.sin(sa)];
      a.line(hub, sp, rgb(a, spec(c)), isSpot ? 0.75 : 0.42);
      a.dot(sp, isSpot && s === 4 ? 3.0 : 1.5, rgb(a, spec(c)), isSpot && s === 4);
    }
  }

  // Glowing cross-cluster Isomorphism chords
  for (let k = 0; k < 5; k++) {
    const cA = (activeCluster + k * 2) % 10;
    const cB = (cA + 3) % 10;
    a.line(hubs[cA], hubs[cB], rgb(a, k === 0 ? gold : cyan), k === 0 ? 1.2 : 0.62);
  }
  a.dot([0, 0, 0], 4.0, rgb(a, ivory), true);
  a.caption('The Big Chart · cluster ' + (activeCluster + 1) + ' of 10 (' + CLUSTER_NAMES[activeCluster] + ') · 5 axes: Big Count, Layer L0..L6, Dim, Isomorphisms & Cluster');
}

// 2. The /dao Visual Standard Meta-Study (112 straight >< <-> <> threads vs falsified curved arcs)
function drawSiteDaoVisualStandard(a) {
  const period = 32, n = frame(a, period), t = (n + a.phase) / period;
  const m = 0.5 - 0.5 * Math.cos(t * tau); // smooth 0 (>< shared waist) <-> 1 (<> shared equator)
  const N = 84, twist = 0.86 * Math.PI;
  for (let i = 0; i < N; i++) {
    const u = i / N, th = u * tau;
    const topOpen = [0.84 * Math.cos(th), 0.84, 0.84 * Math.sin(th)];
    const botOpen = [0.84 * Math.cos(th + twist), -0.84, 0.84 * Math.sin(th + twist)];
    const pole = [0, i % 2 === 0 ? 0.90 : -0.90, 0];
    const eq = [0.88 * Math.cos(th + twist * 0.5), 0, 0.88 * Math.sin(th + twist * 0.5)];
    const A = topOpen.map((v, k) => v * (1 - m) + pole[k] * m);
    const B = botOpen.map((v, k) => v * (1 - m) + eq[k] * m);
    a.line(A, B, rgb(a, spec(Math.floor(u * 10))), 0.65);
    if (i % 7 === 0) a.dot(A, 1.9, rgb(a, spec(Math.floor(u * 10))), false);
  }
  const rWaist = 0.84 * Math.cos(twist * 0.5) * (1 - m) + 0.88 * m;
  const waistRing = Array.from({length: 48}, (_, i) => [rWaist * Math.cos((i / 48) * tau), 0, rWaist * Math.sin((i / 48) * tau)]);
  poly(a, waistRing, true, ivory, 1.05);
  a.dot([0, 0, 0], 3.6, rgb(a, ivory), true);
  a.caption('The /dao Visual Standard (Paper P-0015) · <2.8px straight spectral hairlines, hollow jewel knots, zero cuts & >< waist ↔ <> chamber homotopy');
}

// 3. Superstack 0002 Figure Version, Alt & Protected L0..L6 Layer Ledger
function drawSiteSuperstackLedger(a) {
  const period = 28, n = frame(a, period);
  const activeRung = n % 7; // L0..L6
  // 7 vertical L0..L6 rungs with base -> one-step alt -> 2-alt base-2 carry to L_{k+1}
  for (let lv = 0; lv < 7; lv++) {
    const y = -0.68 + lv * 0.225;
    const r = 0.22 + lv * 0.085;
    const cur = lv === activeRung;
    const ring = Array.from({length: 36}, (_, i) => [r * Math.cos((i / 36) * tau), y, r * Math.sin((i / 36) * tau)]);
    poly(a, ring, true, cur ? gold : quiet, cur ? 1.2 : 0.55);

    // Base node + 2 settled HOME alts carrying upward into 1 node on L_{lv+1}
    const base = [-r, y, 0], alt1 = [r * 0.5, y, r * 0.866], alt2 = [r * 0.5, y, -r * 0.866];
    a.line(base, alt1, rgb(a, spec(lv)), 0.85);
    a.line(base, alt2, rgb(a, spec(lv)), 0.85);
    a.dot(base, cur ? 3.5 : 2.2, rgb(a, spec(lv)), cur);
    a.dot(alt1, 2.3, rgb(a, cyan), false);
    a.dot(alt2, 2.3, rgb(a, jade), false);
    if (lv < 6) {
      const nextBase = [-(0.22 + (lv + 1) * 0.085), y + 0.225, 0];
      a.line(alt1, nextBase, rgb(a, gold), cur ? 1.15 : 0.55);
      a.line(alt2, nextBase, rgb(a, gold), cur ? 1.15 : 0.55);
    }
  }
  a.caption('Superstack 0002 Figure Ledger ("LEAN for the eyes") · active rung L' + activeRung + ' of L0..L6 · 2 settled alts carry up while L5 survey stays protected');
}

// 4. Twelve Knots on Bernoulli's Figure-Eight (12-Point Project & Site Architecture)
const EIGHT_H = 0.86, EIGHT_W = Math.SQRT2;
function eightZ(s) { const c = Math.cos(s); return (EIGHT_H * Math.sin(s)) / (1 + c * c); }
function eightR(s) { const c = Math.cos(s); return (EIGHT_H * EIGHT_W * Math.abs(Math.sin(s) * c)) / (1 + c * c); }

function drawSiteTwelveKnotAtlas(a) {
  const period = 36, n = frame(a, period), t = n + a.phase;
  const spotKnot = Math.floor((n / period) * 12);
  // 16 gossamer figure-eight meridians
  for (let m = 0; m < 16; m++) {
    const az = (m / 16) * tau;
    const mer = Array.from({length: 48}, (_, i) => {
      const s = (i / 48) * tau, y = eightZ(s), r = eightR(s) * (i < 24 ? 1 : -1);
      return [r * Math.cos(az + s * 0.3), y, r * Math.sin(az + s * 0.3)];
    });
    poly(a, mer, true, spec(m), 0.5);
  }
  // 12 fixed architectural knots around ∞ crossing (0,0,0) at knots 6 & 12
  const knots = Array.from({length: 12}, (_, k) => {
    const idx = k + 1;
    if (idx % 6 === 0) return [0, 0, 0];
    const s = idx * (Math.PI / 6), y = eightZ(s), r = eightR(s) * (idx % 2 ? 0.94 : 0.52);
    const th = idx * 1.08 + t * 0.04;
    return [r * Math.cos(th), y, r * Math.sin(th)];
  });
  poly(a, knots, true, ivory, 1.25);
  knots.forEach((p, k) => a.dot(p, k === spotKnot ? 4.2 : 2.4, rgb(a, k < 6 ? cyan : gold), k === spotKnot));
  a.dot([0, 0, 0], 3.8, rgb(a, ivory), true);
  a.caption('Twelve Knots on ∞ · station ' + String(spotKnot + 1).padStart(2, '0') + ' of 12 · upper loop: kernel, 4 seeds & /dao stage · lower loop: precedent ring, Visual Lean & trails');
}

// 5. Five-Field shapeHash Pentad (2873a7c149bb9d8e across the codebase)
function drawSiteIsomorphismPentad(a) {
  const period = 25, n = frame(a, period), t = n + a.phase;
  const fieldIdx = Math.floor(n / 5) % 5;
  const FIELDS = ['Acoustics (sound.js)', 'Vault Clearing (cell/)', 'Consensus Lease (rooms)', 'Glyph Census (1.507M)', 'Small Room (1111₂)'];
  const pent = Array.from({length: 5}, (_, k) => {
    const th = (k / 5) * tau - Math.PI * 0.5 + t * 0.03;
    return [0.68 * Math.cos(th), 0, 0.68 * Math.sin(th)];
  });
  poly(a, pent, true, quiet, 0.75);
  poly(a, [pent[0], pent[2], pent[4], pent[1], pent[3]], true, gold, 1.2);
  // 4 α-normalized De Bruijn proof blocks along vertical spine
  const spine = [-0.54, -0.18, 0.18, 0.54].map(y => [0, y, 0]);
  poly(a, spine, false, ivory, 1.15);
  spine.forEach((sp, b) => {
    a.dot(sp, 3.0, rgb(a, cyan), true);
    pent.forEach((p, k) => a.line(sp, p, rgb(a, k === fieldIdx ? gold : spec(k * 2)), k === fieldIdx ? 1.05 : 0.45));
  });
  pent.forEach((p, k) => a.dot(p, k === fieldIdx ? 4.2 : 2.6, rgb(a, spec(k * 2)), k === fieldIdx));
  a.caption('Five-Field Isomorphism Pentad (shapeHash 2873a7c149bb9d8e) · ' + FIELDS[fieldIdx] + ' shares all 4 normalized proof blocks');
}

// 6. The 88-Stone Primary Precedent Ring (69/88 HOME, 19 parked, 60 primary falls back to 1521)
function drawSiteStonesRing69Home(a) {
  const period = 44, n = frame(a, period), t = n + a.phase;
  const spot = (n * 2) % 88;
  for (let i = 0; i < 88; i++) {
    const isHome = i < 69;
    const th = (i / 88) * tau - Math.PI * 0.5;
    const y = isHome ? ((i / 69) - 0.5) * 0.82 : -0.58;
    const r = isHome ? (0.34 + 0.46 * Math.abs(y)) : 0.78;
    const p = [r * Math.cos(th + t * 0.02), y, r * Math.sin(th + t * 0.02)];
    const cur = i === spot;
    if (isHome && i % 3 === 0) a.line([0, 0, 0], p, rgb(a, spec(i)), 0.48);
    a.dot(p, cur ? 4.0 : (isHome ? 2.2 : 1.5), rgb(a, isHome ? (cur ? ivory : gold) : quiet), isHome && (cur || i % 4 === 0));
  }
  a.dot([0, 0, 0], 3.8, rgb(a, ivory), true);
  a.caption('88-Stone Primary Precedent Ring · 69 of 88 HOME (3/3 ticks 一二三) · 60 primary falls back to Wynkyn de Worde (12 May 1521)');
}

// 7. Three Magi & Six-Tier Router (179 autonomous beats building the Zygote/Dao stack)
function drawSiteThreeMagiSpiral(a) {
  const period = 45, n = frame(a, period), t = n + a.phase;
  const armColors = [coral, cyan, gold]; // Fable, Astra, Carbon
  const arms = [[], [], []];
  for (let b = 0; b < 90; b++) {
    const arm = b % 3;
    const u = b / 90;
    const th = u * tau * 3 + (arm * tau) / 3 + t * 0.03;
    const y = -0.74 + u * 1.48;
    const r = 0.22 + 0.54 * Math.sin(u * Math.PI);
    const p = [r * Math.cos(th), y, r * Math.sin(th)];
    arms[arm].push(p);
    if ((b + 1) % 7 === 0) a.dot(p, 2.5, rgb(a, ivory), false); // Sabbath checkpoints
  }
  arms.forEach((pts, idx) => {
    poly(a, pts, false, armColors[idx], 1.05);
    const headIdx = Math.min(pts.length - 1, Math.floor((n / period) * pts.length));
    a.dot(pts[headIdx], 3.8, rgb(a, armColors[idx]), true);
  });
  a.dot([0, 0, 0], 3.6, rgb(a, ivory), true);
  const magus = ['Fable (synthesis)', 'Astra (parity builder)', 'Carbon (Overseer & stage)'][n % 3];
  a.caption('Three-Magi Ring & 6-Tier Router · 179 beats & 25 Sabbaths across 4 seeds · active arm: ' + magus);
}

function mk(id, title, period, previewTurn, source, details, draw, extra = {}) {
  return {
    id,
    title,
    group: 'Site & Process · Visuals about /dao and how it is built',
    period,
    previewTurn,
    source,
    details,
    draw,
    day: 11,
    ...extra,
  };
}

export const studies = [
  mk('site-big-chart-constellation', 'The Big Chart · Ten clusters, seven layers and cross-cluster isomorphisms',
    40, 9, 'futuro.studio/dao · 5-Axis Site Architecture',
    'Self-portrait of futuro.studio/dao: maps every figure across ten domain clusters, seven constructive abstraction shells (L0..L6), spatial dimensions (0D..4D), Big-Count draft lineages, and glowing cross-cluster isomorphism chords.',
    drawSiteBigChartConstellation),

  mk('site-dao-visual-standard', 'The /dao Visual Standard · Hairline budget, whisper stage and One-Shot law',
    32, 8, 'READMEDHARMA Draft 7 · verify_dao_visual_standard.py · Paper P-0015',
    'Process study of /dao’s own visual grammar: <2.8px straight spectral hairlines, hollow jewel knots, zero canvas text clutter, zero cuts or fades, and straight endpoint-linear >< waist ↔ <> chamber homotopy.',
    drawSiteDaoVisualStandard),

  mk('site-superstack-0002-ledger', 'Superstack 0002 · Stroke-sequence version, alt and protected layer ledger',
    28, 5, 'superstack/docs/work-orders/0002 · check_figure_ledger.py · Paper P-0014',
    'How /dao figures evolve without losing detail ("LEAN for the eyes"): every figure is a countable stroke sequence built by one-step alt, where two settled HOME alts at Lₖ carry upward to Lₖ₊₁ while keeping L5 surveys reachable.',
    drawSiteSuperstackLedger),

  mk('site-twelve-knot-project-atlas', 'Twelve Knots on ∞ · The twelve-part site and project architecture',
    36, 11, 'vortex-lightning.js · Overseer R0002:B0179 Synthesis',
    'Anchors the twelve parts of the project — from the L0 bit kernel, four seeds and /dao stage on the upper lobe to the 88-stone precedent ring, Visual Lean compiler and empirical trails on the lower lobe — around Bernoulli’s 3D figure-eight.',
    drawSiteTwelveKnotAtlas),

  mk('site-isomorphism-pentad', 'Five-Field shapeHash Pentad · Five modules sharing proof 2873a7c149bb9d8e',
    25, 4, 'zygote/paper/compile.py · Eureka E-026 (P-0001 ≡ P-0002 ≡ P-0006 ≡ P-0007 ≡ P-0016)',
    'Shows how five seemingly unrelated parts of the project — Acoustics, Vault Clearing, Consensus Failover, Glyph Census and the Small Room — compile to the exact same four-block α-normalized proof hash.',
    drawSiteIsomorphismPentad),

  mk('site-stones-ring-69-home', 'The 88-Stone Precedent Ring · 69 HOME stones and 60 falls back to 1521',
    44, 34, 'geometry-of-nothing-additions/ring · 29 Rounds · Eureka E-025',
    'Visualizes the primary-source citation audit backing /dao’s historical attributions: sixty-nine stones verified three times (一二三) in primary scans and sixty dates knocked earlier back to Wynkyn de Worde’s 1521 quarto.',
    drawSiteStonesRing69Home),

  mk('site-three-magi-beat-spiral', 'Three Magi & Six-Tier Router · 179 autonomous beats building the stack',
    45, 21, 'zygote/ring & overseer/router.py · R0001:B0001 → R0002:B0179',
    'Triple-helical turn-taking trajectory of Fable, Astra and Carbon across 179 ring beats and 25 zero-token Sabbath checkpoints converging four seed repositories into one shared stage.',
    drawSiteThreeMagiSpiral),

  {
    id: 'glyph-symbol-edition-reader',
    title: 'Futuro Symbol Edition Reader · Six-view placed-sign & layer inspector',
    group: 'Site & Process · Visuals about /dao and how it is built',
    period: 6,
    previewTurn: 0,
    source: '/dao/glyphs/reader/',
    details: 'Generic six-view Futuro reader for multi-layer symbol editions and placed-sign inspection across source witnesses.',
    standalone: true,
    sharedPage: 'glyphs/reader',
    previewImage: '/dao/glyph-die/previews/glyph-die.png',
    day: 11,
    draw() {},
  },
];
