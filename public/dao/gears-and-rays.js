// Native 3D Dao studies for sessions fa39250e and 691103b0:
//   1. Rock-Paper-Scissors Counter-Rotating Tetrahedral Gears (Bevel Tip-to-Tip & Spur Side-by-Side)
//   2. Conway & Kochen's Free Will Theorem (Act 1 SPIN 1-0-1, Act 2 Peres 33-Ray Cube, Act 3 Twin Lightcones)
//   3. Rosetta 36-Word 3D Constellations (Tip-to-Tip Budding Tree, Stella 35/36, Lightcone, Nested 14/36)
//   4. Relation Gram Matrix S = M*W*M^T (Real Jacobi 3D Eigensolver & 7-Step Sky-Earth Musical Wheel)
//   5. Eight-Rung Generative Formal Ladder (+2 BCC Isotropy, +3 Stinespring Unitary Dirac Walk,
//      +4 Pauli 2n^2 Spin Shells, +5 Gauge Plaquette & Higgs Sombrero, +6 [7,4] Hamming Repair & Mitosis,
//      +7 BCC Sommerville Flat Tiling & Regge Deficit-Angle Gravity).
//   6. Angkor Wat Mandala, Composable Scan-Parity Stack, Quarry-Baray Hydraulics & Corbel/Sand Mechanics (./angkor-wat.js).
//
// All coordinates are authored directly in Stage (+Y vertical up, +X right, +Z toward viewer) space
// and bounded within [-0.95, +0.95] so both 800x600 stage views and 144x144 grid thumbnails frame cleanly.

import { studies as angkorStudies } from './angkor-wat.js';

const tau = 2 * Math.PI;
const O = [0, 0, 0];
const gold = '#d89a43', blue = '#518bdc', jade = '#58a882';
const cyan = '#38bdf8', coral = '#e06377', violet = '#9673d4', ivory = '#e4e2dc';
const gray = alpha => 'rgba(127,127,127,' + alpha.toFixed(3) + ')';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = t => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul3 = (p, s) => [p[0] * s, p[1] * s, p[2] * s];
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm3 = p => mul3(p, 1 / (Math.hypot(p[0], p[1], p[2]) || 1));

function frame(a, period) { return ((a.turn % period) + period) % period; }
function col(a, c) { return a.flag('color') ? c : null; }
function poly(a, pts, color, width = 1.15, closed = false) {
  if (pts.length < 2) return;
  for (let i = 1; i < pts.length; i++) a.line(pts[i - 1], pts[i], color, width);
  if (closed && pts.length > 2) a.line(pts.at(-1), pts[0], color, width);
}
function ring3D(a, ctr, rad, plane, color, width = 1.0, segs = 36) {
  const pts = Array.from({ length: segs }, (_, i) => {
    const th = (i / segs) * tau, u = rad * Math.cos(th), v = rad * Math.sin(th);
    return add3(ctr, plane === 'xz' ? [u, 0, v] : plane === 'yz' ? [0, u, v] : [u, v, 0]);
  });
  poly(a, pts, color, width, true);
}
function drawTetra(a, verts, edgeCol, faceCol = null, width = 1.3) {
  const faces = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
  if (faceCol && a.flag('faces')) faces.forEach(f => a.face(f.map(i => verts[i]), faceCol));
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) a.line(verts[i], verts[j], edgeCol, width);
  }
}

// ============================================================================
// 1. ROCK · PAPER · SCISSORS — COUNTER-ROTATING TETRAHEDRAL GEARS (2 STUDIES)
// ============================================================================

const RPS_MOVES = [
  { id: 0, name: 'Rock', verb: 'crushes' },
  { id: 1, name: 'Scissors', verb: 'cuts' },
  { id: 2, name: 'Paper', verb: 'wraps' },
];
const GEAR_L = 0.84;
const GEAR_H = GEAR_L * Math.sqrt(2 / 3); // ~0.686
const GEAR_R = GEAR_L / Math.sqrt(3);     // ~0.485
const GEAR_A = [0, tau / 3, (2 * tau) / 3];
export const SPUR_DX = GEAR_R * 0.86;     // ~0.417 -> exact tooth-into-gap meshing through (0,0,0)!

export function buildBevelA(th) {
  return [...GEAR_A.map(a0 => [GEAR_R * Math.cos(a0 + th), GEAR_H, GEAR_R * Math.sin(a0 + th)]), [0, 0, 0]];
}
export function buildBevelB(th) {
  return [...GEAR_A.map(a0 => [GEAR_R * Math.cos(a0 - th), -GEAR_H, GEAR_R * Math.sin(a0 - th)]), [0, 0, 0]];
}
export function buildSpurA(th) {
  return [...GEAR_A.map(a0 => [-SPUR_DX + GEAR_R * Math.cos(a0 + th), 0, GEAR_R * Math.sin(a0 + th)]), [-SPUR_DX, GEAR_H * 0.84, 0]];
}
export function buildSpurB(th, phaseStep = 0) {
  const p = phaseStep * (tau / 3);
  return [...GEAR_A.map(a0 => [SPUR_DX + GEAR_R * Math.cos(a0 - th + p), 0, GEAR_R * Math.sin(a0 - th + p)]), [SPUR_DX, -GEAR_H * 0.84, 0]];
}

const rpsState = { phaseShift: 1 };

function drawRPSGears(a, mode) {
  const period = 24, n = frame(a, period), t = n + a.phase;
  const th = (t / period) * tau; // Gear A ALWAYS +th (CW ↻), Gear B ALWAYS -th (CCW ↺)!
  const phaseStep = mode === 'bevel' ? (Math.round(th / (Math.PI / 3)) % 3 + 3) % 3 : ((Math.floor(n / 8) + rpsState.phaseShift) % 3);

  const vA = mode === 'bevel' ? buildBevelA(th) : buildSpurA(th);
  const vB = mode === 'bevel' ? buildBevelB(th) : buildSpurB(th, phaseStep);

  drawTetra(a, vA, col(a, blue), col(a, blue), 1.45);
  drawTetra(a, vB, col(a, gold), col(a, gold), 1.45);

  // Optional circle guides & central bevel pinion wheel at (0,0,0)
  if (a.flag('trails')) {
    if (mode === 'bevel') {
      ring3D(a, [0, GEAR_H, 0], GEAR_R, 'xz', col(a, blue) || gray(0.3), 0.8);
      ring3D(a, [0, -GEAR_H, 0], GEAR_R, 'xz', col(a, gold) || gray(0.3), 0.8);
      // Rotating vertical bevel pinion wheel at 0 coupling Top CW -> Bottom CCW!
      const pinR = 0.14;
      ring3D(a, O, pinR, 'xy', col(a, jade) || gray(0.5), 1.15, 24);
      for (let k = 0; k < 4; k++) {
        const pa = th * 2 + (k * Math.PI) / 2;
        a.line([pinR * Math.cos(pa), pinR * Math.sin(pa), 0], [-pinR * Math.cos(pa), -pinR * Math.sin(pa), 0], col(a, jade), 0.9);
      }
    } else {
      ring3D(a, [-SPUR_DX, 0, 0], GEAR_R, 'xz', col(a, blue) || gray(0.3), 0.8);
      ring3D(a, [SPUR_DX, 0, 0], GEAR_R, 'xz', col(a, gold) || gray(0.3), 0.8);
    }
  }

  // Find closest meshing tooth pair across (0,0,0) & draw Z_3 engagement chord!
  let bestA = 0, bestB = 0, bestD = Infinity;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const d = mode === 'bevel'
        ? Math.hypot(vA[i][0] - vB[j][0], vA[i][2] - vB[j][2])
        : Math.hypot(vA[i][0] - vB[j][0], vA[i][1] - vB[j][1], vA[i][2] - vB[j][2]);
      if (d < bestD) { bestD = d; bestA = i; bestB = j; }
    }
  }

  for (let i = 0; i < 3; i++) {
    a.dot(vA[i], i === bestA ? 5.0 : 3.2, col(a, blue), true);
    a.dot(vB[i], i === bestB ? 5.0 : 3.2, col(a, gold), true);
    if (a.flag('labels')) {
      a.label(add3(vA[i], [0, 0.075, 0]), RPS_MOVES[i].name);
      a.label(add3(vB[i], [0, -0.075, 0]), RPS_MOVES[i].name);
    }
  }
  a.dot(O, 4.0, col(a, ivory), false);

  const delta = (bestB - bestA + 3) % 3;
  const chordCol = delta === 0 ? ivory : delta === 1 ? blue : gold;
  a.line(vA[bestA], vB[bestB], col(a, chordCol), 2.1);

  const mA = RPS_MOVES[bestA], mB = RPS_MOVES[bestB];
  const outcome = delta === 0
    ? mA.name + ' = ' + mB.name + ' · Tie (0°)'
    : delta === 1
      ? mA.name + ' ' + mA.verb + ' ' + mB.name + ' · Gear A wins (+120°)'
      : mB.name + ' ' + mB.verb + ' ' + mA.name + ' · Gear B wins (−120°)';
  a.caption((mode === 'bevel' ? 'Bevel tip-to-tip · Top ↻ CW drives Bottom ↺ CCW' : 'Spur side-by-side · Left ↻ CW meshes tooth-into-gap with Right ↺ CCW') + ' · ' + outcome);
}

// ============================================================================
// 2. CONWAY & KOCHEN'S FREE WILL THEOREM (3 INDIVIDUAL ACT STUDIES)
// ============================================================================

const S2 = Math.SQRT2;
const PERES_VALS = [0, 1, -1, S2, -S2];
export const PERES_RAYS = [];

function fmtPeres(v) {
  if (Math.abs(v) < 1e-6) return '0';
  if (Math.abs(Math.abs(v) - 1) < 1e-6) return v > 0 ? '1' : '−1';
  return v > 0 ? '√2' : '−√2';
}
function toCubeFace([x, y, z], rad = 0.50) {
  const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) || 1;
  return [(x / m) * rad, (y / m) * rad, (z / m) * rad];
}

for (const x of PERES_VALS) for (const y of PERES_VALS) for (const z of PERES_VALS) {
  const n2 = x * x + y * y + z * z;
  if (n2 < 0.5 || n2 > 4.0001) continue;
  if (Math.abs(Math.abs(x) - 1) < 1e-6 && Math.abs(Math.abs(y) - 1) < 1e-6 && Math.abs(Math.abs(z) - 1) < 1e-6) continue;
  const first = Math.abs(x) > 1e-6 ? x : (Math.abs(y) > 1e-6 ? y : z);
  if (first < 0) continue;
  const n = Math.sqrt(n2), u = [x / n, y / n, z / n];
  if (PERES_RAYS.some(r => Math.abs(dot3(u, r.u)) > 1 - 1e-7)) continue;
  const pPos = toCubeFace(u, 0.50), pNeg = mul3(pPos, -1);
  PERES_RAYS.push({ id: PERES_RAYS.length, raw: [x, y, z], lbl: '(' + fmtPeres(x) + ',' + fmtPeres(y) + ',' + fmtPeres(z) + ')', u, pPos, pNeg });
}

export const PERES_ADJ = Array.from({ length: 33 }, () => []);
export const PERES_TRIADS = [];
for (let i = 0; i < 33; i++) {
  for (let j = i + 1; j < 33; j++) {
    if (Math.abs(dot3(PERES_RAYS[i].u, PERES_RAYS[j].u)) >= 1e-7) continue;
    PERES_ADJ[i].push(j);
    PERES_ADJ[j].push(i);
    for (let k = j + 1; k < 33; k++) {
      if (Math.abs(dot3(PERES_RAYS[i].u, PERES_RAYS[k].u)) < 1e-7 && Math.abs(dot3(PERES_RAYS[j].u, PERES_RAYS[k].u)) < 1e-7) {
        PERES_TRIADS.push([i, j, k]);
      }
    }
  }
}

export function propagatePeres101(seedAssign) {
  const a = Int8Array.from(seedAssign);
  let changed = true, forced = 0;
  while (changed) {
    changed = false;
    for (let i = 0; i < 33; i++) {
      if (a[i] !== 0) continue;
      for (const nb of PERES_ADJ[i]) {
        if (a[nb] === 0) return { ok: false, a, forced, conflict: { type: '0 ⊥ 0', rays: [i, nb] } };
        if (a[nb] === -1) { a[nb] = 1; forced++; changed = true; }
      }
    }
    for (const [i, j, k] of PERES_TRIADS) {
      const vi = a[i], vj = a[j], vk = a[k];
      if (vi === 1 && vj === 1 && vk === 1) return { ok: false, a, forced, conflict: { type: '1-1-1 triad', rays: [i, j, k] } };
      if (vi === 1 && vj === 1 && vk === -1) { a[k] = 0; forced++; changed = true; }
      else if (vi === 1 && vk === 1 && vj === -1) { a[j] = 0; forced++; changed = true; }
      else if (vj === 1 && vk === 1 && vi === -1) { a[i] = 0; forced++; changed = true; }
    }
  }
  return { ok: true, a, forced, conflict: null };
}

export const PERES_BRANCHES = [];
{
  const idxZ = PERES_RAYS.findIndex(r => r.raw[0] === 0 && r.raw[1] === 0 && Math.abs(r.raw[2] - 1) < 1e-6);
  const walk = (assign, choices) => {
    const res = propagatePeres101(assign);
    if (!res.ok) {
      PERES_BRANCHES.push({ choices, finalAssign: res.a, conflict: res.conflict, forced: res.forced });
      return;
    }
    let bestT = null, open = [];
    for (const t of PERES_TRIADS) {
      const u = t.filter(x => res.a[x] === -1);
      if (u.length > 0 && (bestT === null || u.length < open.length)) { bestT = t; open = u; }
    }
    if (bestT && open.length === 2) {
      for (const zRay of open) {
        const nx = Int8Array.from(res.a); nx[zRay] = 0;
        walk(nx, [...choices, PERES_RAYS[zRay].lbl + '=0']);
      }
    } else if (open.length > 0) {
      for (const v of [0, 1]) {
        const nx = Int8Array.from(res.a); nx[open[0]] = v;
        walk(nx, [...choices, PERES_RAYS[open[0]].lbl + '=' + v]);
      }
    }
  };
  const seed = new Int8Array(33).fill(-1);
  seed[idxZ] = 0;
  walk(seed, ['(0,0,1)=0']);
}

const CUBE_BASE_60 = Array.from({ length: 8 }, (_, i) => [(i & 4) ? 0.50 : -0.50, (i & 2) ? 0.50 : -0.50, (i & 1) ? 0.50 : -0.50]);
const CUBE_EDGES_12 = [];
for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if ([1, 2, 4].includes(i ^ j)) CUBE_EDGES_12.push([i, j]);
const c45 = Math.SQRT1_2;
const PERES_DUAL_CUBES = [
  CUBE_BASE_60.map(([x, y, z]) => [x, (y - z) * c45, (y + z) * c45]),
  CUBE_BASE_60.map(([x, y, z]) => [(x + z) * c45, y, (-x + z) * c45]),
  CUBE_BASE_60.map(([x, y, z]) => [(x - y) * c45, (x + y) * c45, z]),
];

function drawFreeWillSpin101(a) {
  const period = 18, n = frame(a, period);
  const zeroAxis = Math.floor(n / 6) % 3;
  const tilt = ((n % 6) + a.phase) * 0.08;

  CUBE_EDGES_12.forEach(([i, j]) => a.line(CUBE_BASE_60[i], CUBE_BASE_60[j], gray(0.22), 0.8));

  const basis = [
    [Math.cos(tilt), 0, Math.sin(tilt)],
    [0, 1, 0],
    [-Math.sin(tilt), 0, Math.cos(tilt)],
  ];
  const names = ['X', 'Y', 'Z'];
  // 90 deg right-angle brackets near 0
  [[0, 1], [1, 2], [0, 2]].forEach(([i, j]) => {
    const p1 = mul3(basis[i], 0.16), p2 = add3(p1, mul3(basis[j], 0.16)), p3 = mul3(basis[j], 0.16);
    poly(a, [p1, p2, p3], gray(0.34), 0.85);
  });

  basis.forEach((u, idx) => {
    const isZero = idx === zeroAxis;
    const pPos = mul3(u, 0.78), pNeg = mul3(u, -0.78);
    const c = isZero ? col(a, blue) : col(a, ivory);
    a.line(pNeg, pPos, c, isZero ? 1.5 : 2.2);
    a.dot(pPos, isZero ? 4.4 : 5.2, c, !isZero);
    a.dot(pNeg, isZero ? 4.4 : 5.2, c, !isZero);
    if (a.flag('labels')) {
      a.label(add3(pPos, [0, 0.08, 0]), '+' + names[idx] + ' → ' + (isZero ? '0' : '1'));
      a.label(add3(pNeg, [0, -0.08, 0]), '−' + names[idx] + ' → ' + (isZero ? '0' : '1'));
    }
  });
  a.dot(O, 4.0, gray(0.6), false);
  const perm = [0, 1, 2].map(i => (i === zeroAxis ? '0' : '1')).join('-');
  a.caption('Act 1 · SPIN axiom · squared spin-1 along any orthogonal triad yields {' + perm + '} · antipodes +v ≡ −v share one ray in RP²');
}

const peresUser = { customAssign: null, conflict: null, note: '' };

function drawFreeWillPeres33(a) {
  const period = 24, n = frame(a, period);
  const bIdx = Math.floor(n / 4) % PERES_BRANCHES.length;
  const branch = PERES_BRANCHES[bIdx];
  const assign = peresUser.customAssign || branch.finalAssign;
  const conflict = peresUser.customAssign ? peresUser.conflict : branch.conflict;
  const confSet = new Set(conflict ? conflict.rays : []);

  CUBE_EDGES_12.forEach(([i, j]) => a.line(CUBE_BASE_60[i], CUBE_BASE_60[j], gray(0.32), 0.95));
  if (a.flag('trails')) {
    const dCols = [blue, gold, jade];
    PERES_DUAL_CUBES.forEach((verts, idx) => {
      CUBE_EDGES_12.forEach(([i, j]) => a.line(verts[i], verts[j], col(a, dCols[idx]) || gray(0.18), 0.7));
    });
  }

  PERES_RAYS.forEach((r, i) => {
    const val = assign[i];
    const isConf = confSet.has(i);
    const cRay = isConf ? col(a, gold) : val === 0 ? col(a, blue) : val === 1 ? gray(0.45) : gray(0.20);
    a.line(r.pNeg, r.pPos, cRay, isConf ? 2.4 : val === 0 ? 1.4 : 0.75);
    for (const pt of [r.pPos, r.pNeg]) {
      a.dot(pt, isConf ? 5.4 : val === -1 ? 2.2 : 3.5, isConf ? col(a, gold) : val === 0 ? col(a, blue) : null, isConf || val === 1);
    }
    if (isConf && a.flag('labels')) a.label(add3(r.pPos, [0, 0.08, 0]), r.lbl);
  });

  if (conflict) {
    const cr = conflict.rays;
    for (let i = 0; i < cr.length; i++) {
      for (let j = i + 1; j < cr.length; j++) {
        a.line(PERES_RAYS[cr[i]].pPos, PERES_RAYS[cr[j]].pPos, col(a, coral), 2.1);
      }
    }
  }
  a.dot(O, 3.8, gray(0.6), false);

  if (peresUser.customAssign) {
    a.caption(peresUser.note);
  } else {
    a.caption('Peres 33-ray cube · Branch ' + (bIdx + 1) + '/' + PERES_BRANCHES.length + ' (' + branch.choices.join(', ') + ') → ' + branch.conflict.type + ' contradiction · 0 valid 1-0-1 tables');
  }
}

function peresClick({ x, y, projectPoint }) {
  let bestId = -1, bestD = 18;
  for (const r of PERES_RAYS) {
    for (const pt of [r.pPos, r.pNeg]) {
      const p = projectPoint(pt);
      const d = Math.hypot(x - p[0], y - p[1]);
      if (d < bestD) { bestD = d; bestId = r.id; }
    }
  }
  if (bestId < 0) {
    peresUser.customAssign = null;
    return true;
  }
  const base = peresUser.customAssign ? Int8Array.from(peresUser.customAssign) : new Int8Array(33).fill(-1);
  base[bestId] = base[bestId] === 0 ? 1 : 0;
  const res = propagatePeres101(base);
  peresUser.customAssign = res.a;
  peresUser.conflict = res.conflict;
  peresUser.note = res.ok
    ? 'Laplace’s Demon: set ' + PERES_RAYS[bestId].lbl + ' = ' + base[bestId] + ' (' + res.forced + ' forced) · click another ray (click outside to resume auto-proof)'
    : '⚡ Contradiction (' + res.conflict.type + ') after setting ' + PERES_RAYS[bestId].lbl + ' = ' + base[bestId] + ' · no pre-assigned table survives';
  return true;
}

function drawFreeWillTwinLightcones(a) {
  const period = 24, n = frame(a, period), t = n + a.phase;
  const split = clamp((t % 8) / 3.5, 0, 1);
  const triadIdx = Math.floor(n / 8) % PERES_TRIADS.length;
  const triad = PERES_TRIADS[triadIdx];
  const bobRay = triad[n % 3];

  const src = [0, -0.58, 0];
  const aliceC = [-0.58, 0.14, 0], bobC = [0.58, 0.14, 0];

  // Entangled spin-0 singlet worldlines from (0, -0.58, 0) into spacelike-separated lightcones!
  a.dot(src, 4.4, col(a, gold), true);
  a.line(src, lerp3(src, aliceC, split), col(a, gold), 1.6);
  a.line(src, lerp3(src, bobC, split), col(a, gold), 1.6);
  a.dot(lerp3(src, aliceC, split), 4.0, col(a, blue), true);
  a.dot(lerp3(src, bobC, split), 4.0, col(a, cyan), true);

  // 3D Minkowski double lightcones around Alice (-0.58) and Bob (+0.58)
  for (const [ctr, cCone, tag] of [[aliceC, blue, 'Alice · triad (x,y,z)'], [bobC, cyan, 'Bob · ray w']]) {
    const cW = 0.28, cH = 0.36;
    ring3D(a, add3(ctr, [0, cH, 0]), cW, 'xz', col(a, cCone) || gray(0.35), 1.0, 28);
    ring3D(a, add3(ctr, [0, -cH, 0]), cW, 'xz', col(a, cCone) || gray(0.35), 1.0, 28);
    for (let k = 0; k < 4; k++) {
      const th = (k / 4) * tau + 0.4;
      const dx = cW * Math.cos(th), dz = cW * Math.sin(th);
      a.line(add3(ctr, [-dx, -cH, -dz]), add3(ctr, [dx, cH, dz]), gray(0.28), 0.8);
    }
    if (a.flag('labels')) a.label(add3(ctr, [0, cH + 0.11, 0]), tag);
  }

  // Inside Alice's cone: 3 orthogonal Peres rays; inside Bob's cone: 1 matching ray w -> identical outcome by TWIN!
  if (split >= 0.95) {
    triad.forEach(rId => {
      const u = mul3(PERES_RAYS[rId].u, 0.23);
      const match = rId === bobRay;
      a.line(sub3(aliceC, u), add3(aliceC, u), col(a, match ? gold : blue), match ? 2.2 : 1.2);
      a.dot(add3(aliceC, u), match ? 4.0 : 2.6, col(a, match ? gold : blue), match);
    });
    const uB = mul3(PERES_RAYS[bobRay].u, 0.23);
    a.line(sub3(bobC, uB), add3(bobC, uB), col(a, gold), 2.2);
    a.dot(add3(bobC, uB), 4.2, col(a, gold), true);
  }

  a.caption('Act 3 · TWIN + MIN + SPIN · spacelike-separated cones cannot share Alice’s frame, and 0 33-ray tables exist → response is not a function of the past');
}

// ============================================================================
// 3. ROSETTA 36-WORD 3D CONSTELLATIONS (TIP-TO-TIP, STELLA, LIGHTCONE, NESTED)
// ============================================================================

const ROSETTA_LOBES = ['Lips', 'Tongue-tip', 'Open throat', 'Velar'];
const ROSETTA_PRIMS = ['Cut', 'Stone', 'Cover', 'Voice'];

export const ROSETTA_36_TERMS = [
  { lbl: '無 *ma', lobe: 0, prim: 2, cog: null },
  { lbl: '道 *lˤuʔ', lobe: 1, prim: 0, cog: null },
  { lbl: '反 *panʔ', lobe: 0, prim: 0, cog: null },
  { lbl: 'El', lobe: 2, prim: 2, cog: 'El–Ilah' },
  { lbl: 'Ilah', lobe: 2, prim: 2, cog: 'El–Ilah' },
  { lbl: 'Yah', lobe: 2, prim: 3, cog: 'Yah–יהוה' },
  { lbl: 'יהוה', lobe: 2, prim: 3, cog: 'Yah–יהוה' },
  { lbl: 'Abraham', lobe: 2, prim: 1, cog: 'Abba–Abraham' },
  { lbl: 'Amen', lobe: 2, prim: 3, cog: null },
  { lbl: 'Belimah', lobe: 0, prim: 2, cog: null },
  { lbl: 'Da’at', lobe: 1, prim: 3, cog: null },
  { lbl: 'Tiferet', lobe: 1, prim: 1, cog: null },
  { lbl: 'Malkhut', lobe: 0, prim: 1, cog: null },
  { lbl: 'Shamayim', lobe: 1, prim: 2, cog: null },
  { lbl: 'Ra', lobe: 1, prim: 2, cog: null },
  { lbl: 'Meh', lobe: 0, prim: 1, cog: null },
  { lbl: 'Abba', lobe: 0, prim: 1, cog: 'Abba–Abraham' },
  { lbl: 'Amma', lobe: 0, prim: 1, cog: null },
  { lbl: 'Da', lobe: 1, prim: 3, cog: null },
  { lbl: 'Om/Aum', lobe: 2, prim: 3, cog: null },
  { lbl: 'Śūnya', lobe: 1, prim: 2, cog: null },
  { lbl: 'Rama', lobe: 1, prim: 3, cog: null },
  { lbl: 'Ṛta', lobe: 1, prim: 0, cog: null },
  { lbl: 'Brahma', lobe: 0, prim: 1, cog: null },
  { lbl: 'Karma', lobe: 3, prim: 0, cog: null },
  { lbl: 'Logos', lobe: 1, prim: 3, cog: null },
  { lbl: 'Gnosis', lobe: 3, prim: 3, cog: 'PIE *ǵneh₃-' },
  { lbl: '*dwóh₁', lobe: 1, prim: 0, cog: null },
  { lbl: '*dyeu-', lobe: 1, prim: 2, cog: null },
  { lbl: 'Measure', lobe: 0, prim: 0, cog: 'Measure–Meter' },
  { lbl: 'Meter', lobe: 0, prim: 0, cog: 'Measure–Meter' },
  { lbl: 'facere', lobe: 0, prim: 0, cog: 'facere–addere' },
  { lbl: 'addere', lobe: 1, prim: 0, cog: 'facere–addere' },
  { lbl: 'Name', lobe: 1, prim: 3, cog: null },
  { lbl: '*ḱerd-', lobe: 3, prim: 1, cog: null },
  { lbl: 'docēre', lobe: 1, prim: 3, cog: null },
];

export const ROSETTA_CONTINGENCY = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
ROSETTA_36_TERMS.forEach(t => { ROSETTA_CONTINGENCY[t.lobe][t.prim]++; });

function perms4(arr) {
  if (arr.length <= 1) return [arr];
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const p of perms4(rest)) out.push([arr[i], ...p]);
  }
  return out;
}

export let ROSETTA_BEST_PERM = [0, 1, 2, 3], ROSETTA_MIN_CROSS = Infinity;
export let ROSETTA_ALIGN_PERM = [0, 1, 2, 3], ROSETTA_MAX_ALIGN = -1;
for (const perm of perms4([0, 1, 2, 3])) {
  let s = 0;
  for (let l = 0; l < 4; l++) s += ROSETTA_CONTINGENCY[l][perm[l]];
  if (s < ROSETTA_MIN_CROSS) { ROSETTA_MIN_CROSS = s; ROSETTA_BEST_PERM = perm; }
  if (s > ROSETTA_MAX_ALIGN) { ROSETTA_MAX_ALIGN = s; ROSETTA_ALIGN_PERM = perm; }
}

// 3a. Tip-to-Tip Budding Constellation (rosetta_tip_to_tip.html)
function sproutTetra(P, dir, L, twist) {
  const d = norm3(dir);
  const ref = Math.abs(d[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
  const u = norm3(cross3(d, ref)), v = cross3(d, u);
  const h = L * Math.sqrt(2 / 3), r = L / Math.sqrt(3);
  const C = add3(P, mul3(d, h));
  return [0, 1, 2].map(k => {
    const th = twist + (k * tau) / 3;
    return add3(C, add3(mul3(u, Math.cos(th) * r), mul3(v, Math.sin(th) * r)));
  });
}

const TIP_GRAPH = (() => {
  const nodes = [{ id: 0, pos: [0, 0, 0], parent: -1, birth: 0, kind: 'origin', lbl: '0' }];
  const tetras = [];
  const spines = [];
  const addN = (pos, parent, birth, kind, lbl) => {
    const id = nodes.length;
    nodes.push({ id, pos, parent, birth, kind, lbl });
    return id;
  };
  const rootPts = [[-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1]].map(v => mul3(norm3(v), 0.34));
  const lobeIds = rootPts.map((p, l) => addN(p, 0, 1, 'lobe', ROSETTA_LOBES[l]));
  tetras.push({ verts: [...lobeIds], birth: 1 });

  // Group 36 words into 12 branches (3 non-zero primitives per lobe, Tiferet bundled on Tongue-tip -> Cover outlier)
  const branchDefs = [
    [0, 1], [0, 0], [0, 2],
    [1, 3], [1, 0], [1, 2],
    [2, 3], [2, 2], [2, 1],
    [3, 0], [3, 1], [3, 3],
  ];
  const branchWords = branchDefs.map(([l, p]) => ROSETTA_36_TERMS.filter(t => t.lobe === l && (t.prim === p || (l === 1 && p === 2 && t.prim === 1))));
  const branchIds = [];

  for (let l = 0; l < 4; l++) {
    const pid = lobeIds[l], P = nodes[pid].pos;
    const axis = norm3(add3(norm3(P), [Math.sin(l * 2.1) * 0.18, Math.cos(l * 1.7) * 0.18, Math.sin(l * 3.1) * 0.16]));
    const pts = sproutTetra(P, axis, 0.38, l * 0.85 + 0.35);
    const cIds = [0, 1, 2].map(k => {
      const bIdx = l * 3 + k;
      const nid = addN(pts[k], pid, 2, 'branch', ROSETTA_PRIMS[branchDefs[bIdx][1]]);
      branchIds[bIdx] = nid;
      return nid;
    });
    tetras.push({ verts: [pid, ...cIds], birth: 2 });
  }

  const wordByLbl = new Map();
  branchWords.forEach((words, bIdx) => {
    const hid = branchIds[bIdx], P = nodes[hid].pos, gp = nodes[nodes[hid].parent].pos;
    const baseDir = norm3(add3(sub3(P, gp), mul3(norm3(P), 0.55)));
    const L3 = words.length >= 4 ? 0.25 : words.length >= 2 ? 0.21 : 0.17;
    const pts3 = sproutTetra(P, baseDir, L3, bIdx * 0.72 + 0.2);
    const t3 = [0, 1, 2].map(k => {
      const w = words[k];
      const nid = addN(pts3[k], hid, 3, w ? 'word' : 'empty', w ? w.lbl : '');
      if (w) wordByLbl.set(w.lbl, nid);
      return nid;
    });
    tetras.push({ verts: [hid, ...t3], birth: 3 });

    if (words.length > 3) {
      const aid = t3[0], P4 = nodes[aid].pos;
      const dir4 = norm3(add3(sub3(P4, P), mul3(baseDir, 0.7)));
      const pts4 = sproutTetra(P4, dir4, 0.20, bIdx * 1.15 + 0.6);
      const t4 = [0, 1, 2].map(k => {
        const w = words[3 + k];
        const nid = addN(pts4[k], aid, 4, w ? 'word' : 'empty', w ? w.lbl : '');
        if (w) wordByLbl.set(w.lbl, nid);
        return nid;
      });
      tetras.push({ verts: [aid, ...t4], birth: 4 });
    }
  });

  [['El', 'Ilah'], ['Yah', 'יהוה'], ['Abba', 'Abraham'], ['Measure', 'Meter'], ['facere', 'addere']].forEach(([aL, bL]) => {
    if (wordByLbl.has(aL) && wordByLbl.has(bL)) spines.push([wordByLbl.get(aL), wordByLbl.get(bL), aL + '↔' + bL]);
  });

  // Center & scale cleanly inside radius 0.90
  let sx = 0, sy = 0, sz = 0;
  nodes.forEach(n => { sx += n.pos[0]; sy += n.pos[1]; sz += n.pos[2]; });
  const c = [sx / nodes.length, sy / nodes.length, sz / nodes.length];
  let maxR = 1e-6;
  nodes.forEach(n => { n.pos = sub3(n.pos, c); maxR = Math.max(maxR, Math.hypot(...n.pos)); });
  const scale = 0.88 / maxR;
  nodes.forEach(n => { n.pos = mul3(n.pos, scale); });
  return { nodes, tetras, spines };
})();

function drawRosettaTipToTip(a) {
  const period = 12, raw = frame(a, period);
  const turn = Math.min(5, Math.floor(raw / 2)); // 0..5 budding stages (hold full constellation on turns 10..11)
  const bud = raw % 2 === 0 ? ease(a.phase * 1.3 + 0.35) : 1.0;

  const posAt = nd => {
    if (nd.birth < turn || nd.parent < 0) return nd.pos;
    return lerp3(TIP_GRAPH.nodes[nd.parent].pos, nd.pos, bud);
  };

  for (const tet of TIP_GRAPH.tetras) {
    if (tet.birth > turn) continue;
    const pts = tet.verts.map(id => posAt(TIP_GRAPH.nodes[id]));
    const c = tet.birth === 1 ? col(a, blue) : tet.birth === 2 ? gray(0.48) : gray(0.32);
    drawTetra(a, pts, c, tet.birth <= 2 ? c : null, tet.birth === 1 ? 1.45 : 0.95);
  }

  if (turn >= 5 && a.flag('trails')) {
    TIP_GRAPH.spines.forEach(([ia, ib]) => {
      a.line(TIP_GRAPH.nodes[ia].pos, TIP_GRAPH.nodes[ib].pos, col(a, gold), 1.9);
    });
  }

  for (const nd of TIP_GRAPH.nodes) {
    if (nd.birth > turn) continue;
    const p = posAt(nd);
    if (nd.kind === 'origin') a.dot(p, 3.8, col(a, gold), false);
    else if (nd.kind === 'lobe') {
      a.dot(p, 4.2, col(a, blue), true);
      if (a.flag('labels') && turn <= 2) a.label(add3(p, [0, 0.08, 0]), nd.lbl);
    } else if (nd.kind === 'branch') {
      a.dot(p, 3.0, gray(0.75), false);
    } else if (nd.kind === 'word') {
      a.dot(p, 2.8, col(a, ivory), true);
    }
  }

  const stageText = [
    '000 · empty origin (silence / neutral schwa /ə/)',
    '001 · root regular tetrahedron · 4 objective IPA mouth tips',
    '010 · 4 tip-to-tip primitive tetrahedra (3 outward corners per mouth tip)',
    '011 · first wave of tip-to-tip Rosetta word tetrahedra',
    '100 · all 36 Rosetta words placed on 21 tip-to-tip regular tetrahedra',
    '101 · 5 verified genetic cognate spines span across the tetrahedral branches',
  ][turn];
  a.caption('Rosetta tip-to-tip constellation · ' + stageText);
}

// 3b–3d. Stella (35/36), Lightcone (tip-to-tip), and Nested (14/36) 36-Word Relation Embeddings
const STELLA_S = 0.48;
const T0_VOICE = [
  [-STELLA_S, -STELLA_S, -STELLA_S], // 0: Lips (000)
  [-STELLA_S,  STELLA_S,  STELLA_S], // 1: Tongue-tip (011)
  [ STELLA_S, -STELLA_S,  STELLA_S], // 2: Open throat (101)
  [ STELLA_S,  STELLA_S, -STELLA_S], // 3: Velar (110)
];
const ODD_ANTIPODES = T0_VOICE.map(p => mul3(p, -1));
const T1_STELLA = [0, 1, 2, 3].map(p => [...ODD_ANTIPODES[ROSETTA_BEST_PERM.indexOf(p)]]);
const T0_NESTED = T0_VOICE.map(p => mul3(p, 0.58));
const T1_NESTED = [0, 1, 2, 3].map(p => mul3(T0_VOICE[ROSETTA_ALIGN_PERM.indexOf(p)], 1.06));
const OCT_CORE = [[STELLA_S, 0, 0], [-STELLA_S, 0, 0], [0, STELLA_S, 0], [0, -STELLA_S, 0], [0, 0, STELLA_S], [0, 0, -STELLA_S]];

function scatterRing(center, pt, idx, total, ringR, pull, seed) {
  const d = sub3(pt, center), n = norm3(d);
  const ref = Math.abs(n[1]) < 0.88 ? [0, 1, 0] : [1, 0, 0];
  const u = norm3(cross3(n, ref)), v = cross3(n, u);
  const ang = (idx / Math.max(1, total)) * tau + seed;
  return add3(add3(center, mul3(d, pull)), mul3(add3(mul3(u, Math.cos(ang)), mul3(v, Math.sin(ang))), ringR));
}

function drawRosettaRelation36(a, style) {
  const period = 24, n = frame(a, period), t = n + a.phase;
  const byL = [[], [], [], []], byP = [[], [], [], []];
  ROSETTA_36_TERMS.forEach((w, i) => { byL[w.lobe].push(i); byP[w.prim].push(i); });

  let t0, t1;
  const vPos = new Array(36), pPos = new Array(36);

  if (style === 'lightcone') {
    const rpsStep = Math.floor(n / 4) % 3;
    const inv = n >= 12; // First half Z_2 mirror, second half Z_2 point-inverted (-p)!
    const th = (inv ? Math.PI / 6 : 0) + rpsStep * (Math.PI / 3);
    const L = 0.82, H = L * Math.sqrt(2 / 3), R = L / Math.sqrt(3);
    t0 = [
      [R * Math.cos(th), H, R * Math.sin(th)],
      [R * Math.cos(tau / 3 + th), H, R * Math.sin(tau / 3 + th)],
      [0, 0, 0], // Open throat at 0!
      [R * Math.cos((2 * tau) / 3 + th), H, R * Math.sin((2 * tau) / 3 + th)],
    ];
    t1 = [
      [R * Math.cos((2 * tau) / 3 - th), -H, R * Math.sin((2 * tau) / 3 - th)],
      [R * Math.cos(-th), -H, R * Math.sin(-th)],
      [R * Math.cos(tau / 3 - th), -H, R * Math.sin(tau / 3 - th)],
      [0, 0, 0], // Voice apex at 0!
    ];
    const c0 = [0, H * 0.55, 0], c1 = [0, -H * 0.55, 0];
    for (let g = 0; g < 4; g++) {
      byL[g].forEach((idx, k) => {
        const ang = (k / Math.max(1, byL[g].length)) * tau;
        vPos[idx] = g === 2 ? [0.09 * Math.cos(ang), 0.10, 0.09 * Math.sin(ang)] : scatterRing(c0, t0[g], k, byL[g].length, 0.085, 0.88, g * 0.5);
      });
      byP[g].forEach((idx, k) => {
        const ang = (k / Math.max(1, byP[g].length)) * tau + 0.3;
        pPos[idx] = g === 3 ? [0.09 * Math.cos(ang), -0.10, 0.09 * Math.sin(ang)] : scatterRing(c1, t1[g], k, byP[g].length, 0.085, 0.88, g * 0.7);
      });
    }
  } else {
    t0 = style === 'nested' ? T0_NESTED : T0_VOICE;
    t1 = style === 'nested' ? T1_NESTED : T1_STELLA;
    for (let g = 0; g < 4; g++) {
      byL[g].forEach((idx, k) => { vPos[idx] = scatterRing(O, t0[g], k, byL[g].length, 0.10, 0.86, g * 0.5); });
      byP[g].forEach((idx, k) => { pPos[idx] = scatterRing(O, t1[g], k, byP[g].length, 0.11, 0.88, g * 0.7); });
    }
  }

  // Outer {0,1}^3 cube & octahedral core in Stella mode
  if (style === 'stella') {
    const cPts = Array.from({ length: 8 }, (_, i) => [(i & 4) ? STELLA_S : -STELLA_S, (i & 2) ? STELLA_S : -STELLA_S, (i & 1) ? STELLA_S : -STELLA_S]);
    CUBE_EDGES_12.forEach(([i, j]) => a.line(cPts[i], cPts[j], gray(0.20), 0.75));
    if (a.flag('trails')) {
      for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) if ((i >> 1) !== (j >> 1)) a.line(OCT_CORE[i], OCT_CORE[j], col(a, gold) || gray(0.3), 0.7);
    }
  }

  drawTetra(a, t0, col(a, blue), col(a, blue), 1.35);
  drawTetra(a, t1, col(a, gold), style === 'nested' ? null : col(a, gold), 1.35);

  if (a.flag('labels')) {
    t0.forEach((p, i) => { if (Math.hypot(...p) > 0.05) a.label(add3(p, [0, 0.08, 0]), ROSETTA_LOBES[i]); });
    t1.forEach((p, i) => { if (Math.hypot(...p) > 0.05) a.label(add3(p, [0, -0.08, 0]), ROSETTA_PRIMS[i]); });
  }

  // 36 Mouth -> Primitive word chords
  const spotIdx = Math.floor(t * 1.5) % 36;
  ROSETTA_36_TERMS.forEach((w, i) => {
    const isCross = style === 'stella'
      ? ROSETTA_BEST_PERM[w.lobe] === w.prim
      : style === 'nested'
        ? ROSETTA_ALIGN_PERM[w.lobe] !== w.prim
        : false;
    const isSpot = i === spotIdx;
    const cChord = isCross ? col(a, coral) : isSpot ? col(a, ivory) : w.cog ? col(a, gold) : gray(0.32);
    a.line(vPos[i], pPos[i], cChord, isCross || isSpot ? 1.85 : 0.75);
    a.dot(vPos[i], isSpot ? 4.0 : 2.1, col(a, blue), true);
    a.dot(pPos[i], isSpot ? 4.0 : 2.1, col(a, isCross ? coral : gold), true);
  });
  a.dot(O, 3.8, col(a, coral), false);

  if (style === 'stella') {
    a.caption('Stella Octangula in {0,1}³ · solved 4! minimum-crossing orientation: 35/36 words lie on cube edges, only 1 (Tiferet) crosses 0');
  } else if (style === 'nested') {
    a.caption('Nested tetrahedra stress test · even best 4! alignment gives only 14/36 direct pairs and 22/36 cross-wired chords (falsifies 1-to-1 isomorphism)');
  } else {
    const rpsDeg = ['0°', '+120°', '−120°'][Math.floor(n / 4) % 3];
    const z2Txt = n >= 12 ? 'Z₂ point-inverted (−p)' : 'Z₂ mirrored';
    a.caption('Tip-to-tip Rosetta lightcone · Open throat & Voice meet at (0,0,0) · ' + z2Txt + ' · Z₃ twist ' + rpsDeg);
  }
}

// ============================================================================
// 4. RELATION GRAM MATRIX S = M * W * M^T (JACOBI 3D EIGEN & SKY-EARTH WHEEL)
// ============================================================================

const REL_FEATURES = [
  { id: 'st1', ch: 'scale' }, { id: 'st2', ch: 'scale' }, { id: 'st3', ch: 'scale' }, { id: 'st4', ch: 'scale' },
  { id: 'st5', ch: 'scale' }, { id: 'st6', ch: 'scale' }, { id: 'st7', ch: 'scale' },
  { id: 'alG', ch: 'alpha' }, { id: 'alD', ch: 'alpha' }, { id: 'alE', ch: 'alpha' }, { id: 'alA', ch: 'alpha' }, { id: 'alB', ch: 'alpha' },
  { id: 'mD', ch: 'mouth' }, { id: 'mR', ch: 'mouth' }, { id: 'mM', ch: 'mouth' }, { id: 'mG', ch: 'mouth' },
  { id: 'mS', ch: 'mouth' }, { id: 'mL', ch: 'mouth' }, { id: 'mB', ch: 'mouth' }, { id: 'mBr', ch: 'mouth' },
  { id: 'rSky', ch: 'struct' }, { id: 'rEarth', ch: 'struct' }, { id: 'rHinge', ch: 'struct' }, { id: 'rVoice', ch: 'struct' },
  { id: 'gEarth', ch: 'genetic' }, { id: 'gSky', ch: 'genetic' }, { id: 'gEnter', ch: 'genetic' }, { id: 'gTwo', ch: 'genetic' }, { id: 'gSem', ch: 'genetic' },
];
const REL_FMAP = Object.fromEntries(REL_FEATURES.map(f => [f.id, f.ch]));

export const REL_28_TERMS = [
  { lbl: 'C', grp: 'scale', f: ['st1', 'alG'], step: 0, yRole: 0 },
  { lbl: 'Do', grp: 'scale', f: ['st1', 'mD', 'rVoice'], step: 0, yRole: 0.15 },
  { lbl: 'Sa', grp: 'scale', f: ['st1', 'mS', 'rVoice'], step: 0, yRole: -0.15 },
  { lbl: 'D', grp: 'scale', f: ['st2', 'alD', 'mD'], step: 1, yRole: 0 },
  { lbl: 'Re', grp: 'scale', f: ['st2', 'mR', 'rVoice'], step: 1, yRole: 0.15 },
  { lbl: 'Ra', grp: 'struct', f: ['mR', 'rSky'], step: 1, yRole: 0.92 },
  { lbl: 'E', grp: 'scale', f: ['st3', 'alE', 'mBr'], step: 2, yRole: 0 },
  { lbl: 'Mi', grp: 'scale', f: ['st3', 'mM', 'rVoice'], step: 2, yRole: 0.15 },
  { lbl: 'Ga', grp: 'scale', f: ['st3', 'mG', 'rVoice'], step: 2, yRole: -0.15 },
  { lbl: 'F', grp: 'scale', f: ['st4', 'mB'], step: 3, yRole: 0 },
  { lbl: 'Ma', grp: 'scale', f: ['st4', 'mM', 'rVoice'], step: 3, yRole: -0.15 },
  { lbl: 'G', grp: 'scale', f: ['st5', 'alG', 'mG'], step: 4, yRole: 0 },
  { lbl: 'Sol', grp: 'struct', f: ['st5', 'mS', 'rSky', 'rVoice'], step: 4, yRole: 0.65 },
  { lbl: 'A', grp: 'scale', f: ['st6', 'alA', 'mBr'], step: 5, yRole: 0 },
  { lbl: 'La', grp: 'scale', f: ['st6', 'mL', 'rVoice'], step: 5, yRole: 0.15 },
  { lbl: 'Dha', grp: 'scale', f: ['st6', 'mD', 'rVoice'], step: 5, yRole: -0.15 },
  { lbl: 'B', grp: 'scale', f: ['st7', 'alB', 'mB'], step: 6, yRole: 0 },
  { lbl: 'Γ·Gā', grp: 'genetic', f: ['alG', 'mG', 'rEarth', 'gEarth'], step: 2, yRole: -0.88 },
  { lbl: 'Δ·Dā', grp: 'genetic', f: ['alD', 'mD', 'rEarth', 'rHinge', 'gEarth'], step: 3, yRole: -0.68 },
  { lbl: 'Ε·Delp', grp: 'alpha', f: ['alE', 'rHinge'], step: 4, yRole: -0.35 },
  { lbl: 'Dao', grp: 'struct', f: ['mD', 'rSky', 'rEarth', 'rHinge', 'rVoice'], step: null, yRole: 0 },
  { lbl: 'Zeus', grp: 'genetic', f: ['rSky', 'gSky'], step: 5, yRole: 0.96 },
  { lbl: 'Delos', grp: 'genetic', f: ['mD', 'rSky', 'gSky'], step: 3, yRole: 0.84 },
  { lbl: 'Adyton', grp: 'genetic', f: ['mD', 'rEarth', 'gEnter'], step: 3, yRole: -0.96 },
  { lbl: 'Binary', grp: 'genetic', f: ['mB', 'mD', 'rHinge', 'gTwo'], step: 0, yRole: 0.0 },
  { lbl: 'Yod', grp: 'mouth', f: ['mBr', 'rSky', 'rVoice', 'gSem'], step: 0, yRole: 0.72 },
  { lbl: 'Vav', grp: 'mouth', f: ['mBr', 'rHinge', 'rVoice', 'gSem'], step: 5, yRole: 0.0 },
  { lbl: 'Laia', grp: 'mouth', f: ['mL', 'mBr', 'rVoice'], step: 5, yRole: 0.42 },
];

export function buildRelationGram(channels) {
  const setCh = new Set(channels);
  const N = REL_28_TERMS.length;
  const S = Array.from({ length: N }, () => new Float64Array(N));
  for (let i = 0; i < N; i++) {
    const fi = new Set(REL_28_TERMS[i].f.filter(id => setCh.has(REL_FMAP[id])));
    for (let j = i; j < N; j++) {
      let sh = 0;
      for (const id of REL_28_TERMS[j].f) if (setCh.has(REL_FMAP[id]) && fi.has(id)) sh++;
      S[i][j] = S[j][i] = sh;
    }
  }
  return S;
}

export function top3JacobiEigen(A) {
  const N = A.length;
  const M0 = Array.from({ length: N }, (_, i) => Float64Array.from(A[i]));
  const rowMean = new Float64Array(N);
  let grand = 0;
  for (let i = 0; i < N; i++) {
    let s = 0;
    for (let j = 0; j < N; j++) s += M0[i][j];
    rowMean[i] = s / N; grand += rowMean[i];
  }
  grand /= N;
  const M = Array.from({ length: N }, () => new Float64Array(N));
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) M[i][j] = M0[i][j] - rowMean[i] - rowMean[j] + grand;
  }
  const centered = M.map(r => Float64Array.from(r));
  const V = Array.from({ length: N }, (_, i) => { const r = new Float64Array(N); r[i] = 1; return r; });

  for (let iter = 0; iter < 2500; iter++) {
    let p = 0, q = 1, maxVal = 0;
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const v = Math.abs(M[i][j]);
        if (v > maxVal) { maxVal = v; p = i; q = j; }
      }
    }
    if (maxVal < 1e-9) break;
    const app = M[p][p], aqq = M[q][q], apq = M[p][q];
    const tauJ = (aqq - app) / (2 * apq);
    const t = tauJ >= 0 ? 1 / (tauJ + Math.sqrt(1 + tauJ * tauJ)) : -1 / (-tauJ + Math.sqrt(1 + tauJ * tauJ));
    const c = 1 / Math.sqrt(1 + t * t), s = t * c;
    for (let k = 0; k < N; k++) {
      if (k !== p && k !== q) {
        const mkp = M[k][p], mkq = M[k][q];
        M[k][p] = M[p][k] = c * mkp - s * mkq;
        M[k][q] = M[q][k] = s * mkp + c * mkq;
      }
    }
    M[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
    M[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
    M[p][q] = M[q][p] = 0;
    for (let k = 0; k < N; k++) {
      const vkp = V[k][p], vkq = V[k][q];
      V[k][p] = c * vkp - s * vkq;
      V[k][q] = s * vkp + c * vkq;
    }
  }

  const pairs = Array.from({ length: N }, (_, i) => ({ val: M[i][i], idx: i })).sort((a, b) => b.val - a.val);
  const totPos = pairs.reduce((acc, p) => acc + Math.max(0, p.val), 0) || 1;
  const top3 = pairs.slice(0, 3);
  const pct = Math.round(((Math.max(0, top3[0].val) + Math.max(0, top3[1].val) + Math.max(0, top3[2].val)) / totPos) * 100);

  const raw = Array.from({ length: N }, (_, i) => [
    V[i][top3[0].idx] * Math.sqrt(Math.max(0, top3[0].val)),
    V[i][top3[1].idx] * Math.sqrt(Math.max(0, top3[1].val)),
    V[i][top3[2].idx] * Math.sqrt(Math.max(0, top3[2].val)),
  ]);
  let maxR = 1e-6;
  raw.forEach(p => { maxR = Math.max(maxR, Math.hypot(...p)); });
  const pts = raw.map(([x, y, z], i) => {
    const ang = i * 2.39996;
    return [(x / maxR) * 0.74 + Math.cos(ang) * 0.05, (y / maxR) * 0.74 + Math.sin(ang * 1.3) * 0.05, (z / maxR) * 0.74 + Math.sin(ang) * 0.05];
  });
  return { pts, pct, V, eigenvalues: pairs, centered };
}

const EIGEN_PRESETS = [
  { name: 'All channels', chs: ['scale', 'alpha', 'mouth', 'struct', 'genetic'] },
  { name: 'Music only (7 steps)', chs: ['scale'] },
  { name: 'Mouth / IPA only', chs: ['mouth'] },
  { name: 'Objective cognates & alphabet', chs: ['genetic', 'alpha'] },
].map(cfg => {
  const S = buildRelationGram(cfg.chs);
  const eig = top3JacobiEigen(S);
  return { ...cfg, S, pts: eig.pts, pct: eig.pct };
});

const WHEEL_PTS = REL_28_TERMS.map((t, i) => {
  if (t.step === null) return [0, 0, 0]; // Dao sits at (0,0,0)!
  const ang = (t.step / 7) * tau - Math.PI / 2;
  const r = t.yRole === 0 ? 0.76 : Math.abs(t.yRole) < 0.25 ? 0.62 : 0.46;
  const jit = ((i % 3) - 1) * 0.05;
  return [Math.cos(ang + jit) * r, t.yRole * 0.78, Math.sin(ang + jit) * r];
});

function grpCol(grp) {
  return grp === 'scale' ? gold : grp === 'alpha' ? blue : grp === 'mouth' ? coral : grp === 'struct' ? violet : jade;
}

function drawRelationEigen3D(a) {
  const period = 32, n = frame(a, period), ph = a.phase;
  const pIdx = Math.floor(n / 8) % 4;
  const nextIdx = (pIdx + 1) % 4;
  const local = (n % 8) + ph;
  const morph = local > 6.2 ? ease((local - 6.2) / 1.8) : 0;
  const cur = EIGEN_PRESETS[pIdx], nxt = EIGEN_PRESETS[nextIdx];
  const pts = cur.pts.map((p, i) => (morph > 0 ? lerp3(p, nxt.pts[i], morph) : p));

  // Principal axes cross through (0,0,0)
  a.line([-0.80, 0, 0], [0.80, 0, 0], gray(0.20), 0.75);
  a.line([0, -0.80, 0], [0, 0.80, 0], gray(0.20), 0.75);
  a.line([0, 0, -0.80], [0, 0, 0.80], gray(0.20), 0.75);

  const S = cur.S;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (S[i][j] >= 2 || (cur.chs.length <= 2 && S[i][j] >= 1)) {
        a.line(pts[i], pts[j], S[i][j] >= 3 ? col(a, gold) : gray(0.24), S[i][j] >= 3 ? 1.3 : 0.65);
      }
    }
  }
  const focus = 20; // Dao hub
  pts.forEach((p, i) => {
    const t = REL_28_TERMS[i];
    a.dot(p, i === focus ? 5.2 : 3.1, col(a, grpCol(t.grp)), true);
    if (a.flag('labels') && (i === focus || i % 4 === n % 4)) a.label(add3(p, [0, 0.068, 0]), t.lbl);
  });
  a.caption('3D Jacobi eigenvectors of double-centered S = M·W·Mᵀ · ' + cur.name + ' (top 3 PCs = ' + cur.pct + '% variance)');
}

function drawRelationSkyEarthWheel(a) {
  const period = 28, n = frame(a, period);
  const spot = n % REL_28_TERMS.length;
  const S = EIGEN_PRESETS[0].S;

  // 7-step musical equator ring + Sky (+1) / Earth (-1) vertical axis through Dao (0,0,0)
  ring3D(a, O, 0.76, 'xz', gray(0.28), 0.9, 42);
  a.line([0, -0.84, 0], [0, 0.84, 0], col(a, violet) || gray(0.35), 1.1);

  for (let i = 0; i < WHEEL_PTS.length; i++) {
    for (let j = i + 1; j < WHEEL_PTS.length; j++) {
      if (S[i][j] >= 2 || ((i === spot || j === spot) && S[i][j] >= 1)) {
        const hi = i === spot || j === spot;
        a.line(WHEEL_PTS[i], WHEEL_PTS[j], hi ? col(a, gold) : gray(0.20), hi ? 1.55 : 0.65);
      }
    }
  }
  WHEEL_PTS.forEach((p, i) => {
    const t = REL_28_TERMS[i];
    const hi = i === spot || i === 20;
    a.dot(p, i === 20 ? 5.4 : hi ? 4.4 : 2.9, col(a, grpCol(t.grp)), true);
    if (a.flag('labels') && (hi || t.yRole === 0)) a.label(add3(p, [0, 0.068, 0]), t.lbl);
  });
  a.caption('7-step musical equator wheel × Sky (+1) / Earth (−1) axis · Dao at (0,0,0) · spotlight: ' + REL_28_TERMS[spot].lbl);
}

// ============================================================================
// 5. EIGHT-RUNG GENERATIVE FORMAL LADDER (+2 THROUGH +7 IN 3D)
// ============================================================================

// Rung +2: BCC (1/2, 1/2, 1/2) Kuhn-Maubach Bisection & FCC 74.05% Reciprocal Isotropy
function drawLadderBCCIsotropy(a) {
  const period = 24, n = frame(a, period), t = n + a.phase;
  const bisect = ease(Math.sin((t / period) * Math.PI)); // 0 -> 1 Kuhn-Maubach bisection + FCC packing

  const rotSub = (side, p) => {
    const cy = Math.cos(0.52), sy = Math.sin(0.52), cp = Math.cos(0.36), sp = Math.sin(0.36);
    const [x, y, z] = p, v = sy * x + cy * z;
    return [(side ? 0.54 : -0.54) + (cy * x - sy * z), cp * y - sp * v, cp * v + sp * y];
  };

  // Left: Real-space Kuhn-Maubach longest-edge bisection of [0,1]^3 along [1,1,1] inserting BCC (1/2,1/2,1/2)
  const r = 0.28;
  const corners = Array.from({ length: 8 }, (_, i) => [(i & 4) ? r : -r, (i & 2) ? r : -r, (i & 1) ? r : -r]);
  const pL = corners.map(c => rotSub(0, c));
  const ctrL = rotSub(0, O);
  CUBE_EDGES_12.forEach(([i, j]) => a.line(pL[i], pL[j], gray(0.28), 0.8));
  // Main [000]-[111] body diagonal being bisected at (0,0,0)!
  a.line(pL[0], pL[7], col(a, gold), 1.8);
  if (bisect > 0.1) {
    corners.forEach((_, i) => a.line(ctrL, lerp3(ctrL, pL[i], bisect), col(a, cyan), 1.15));
    a.dot(ctrL, 3.0 + 2.4 * bisect, col(a, gold), true);
  }
  pL.forEach(p => a.dot(p, 2.8, col(a, blue), true));
  if (a.flag('labels')) a.label([-0.54, 0.50, 0], 'Real BCC (½,½,½) bisection');

  // Right: Reciprocal FCC 12-neighbor Nyquist spheres (74.05%) vs anisotropic SC cube
  const fcc = [
    [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0],
    [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1],
    [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1],
  ].map(v => mul3(v, 0.21));
  const ctrR = rotSub(1, O);
  a.ring(ctrR, 0.21 * Math.SQRT2 * 0.5, col(a, gold), 1.2);
  fcc.forEach(v => {
    const p = rotSub(1, v);
    a.line(ctrR, p, gray(0.24), 0.7);
    a.dot(p, 2.9, col(a, jade), true);
    if (a.flag('trails')) a.ring(p, 0.21 * Math.SQRT2 * 0.5 * bisect, col(a, jade) || gray(0.22), 0.65);
  });
  a.dot(ctrR, 4.0, col(a, gold), true);
  if (a.flag('labels')) a.label([0.54, 0.50, 0], 'Reciprocal FCC (74.05%)');

  a.caption('Rung +2 · Kuhn–Maubach body-diagonal bisection inserts BCC (½,½,½), lifting reciprocal Nyquist packing from 52.36% (SC) to 74.05% (FCC)');
}

// Rung +3: Stinespring 3-Qubit Reversible Unitary Dilation |a,b,0> -> |a,0,b> & BCC Dirac Spinor Walk
function drawLadderUnitaryDirac(a) {
  const period = 24, n = frame(a, period), ph = a.phase;
  const swapU = ease(((n % 6) + ph) / 6);

  // Left (-0.52): 3-qubit Stinespring unitary cube (a, b, ancilla e) executing reversible SWAP(b, e)
  const r = 0.27;
  const rotL = p => {
    const cy = Math.cos(0.48), sy = Math.sin(0.48), cp = Math.cos(0.32), sp = Math.sin(0.32);
    const v = sy * p[0] + cy * p[2];
    return [-0.52 + cy * p[0] - sy * p[2], cp * p[1] - sp * v, cp * v + sp * p[1]];
  };
  const qPts = Array.from({ length: 8 }, (_, idx) => {
    const qa = (idx >> 2) & 1, qb = (idx >> 1) & 1, qe = idx & 1;
    return rotL([qa ? r : -r, qb ? r : -r, qe ? r : -r]);
  });
  CUBE_EDGES_12.forEach(([i, j]) => a.line(qPts[i], qPts[j], gray(0.26), 0.8));
  qPts.forEach((p, i) => a.dot(p, 2.7, col(a, (i & 1) ? violet : blue), (i & 1) === 0));

  // Reversible unitary arcs: |0,1,0> (idx 2) <-> |0,0,1> (idx 1) and |1,1,0> (idx 6) <-> |1,0,1> (idx 5)!
  for (const [iFrom, iTo, cArc] of [[2, 1, gold], [6, 5, cyan]]) {
    const A = qPts[iFrom], B = qPts[iTo];
    const mid = add3(lerp3(A, B, 0.5), [0, 0.11, 0.08]);
    const chain = Array.from({ length: 13 }, (_, s) => {
      const u = s / 12, m = 1 - u;
      return [m * m * A[0] + 2 * m * u * mid[0] + u * u * B[0], m * m * A[1] + 2 * m * u * mid[1] + u * u * B[1], m * m * A[2] + 2 * m * u * mid[2] + u * u * B[2]];
    });
    poly(a, chain, col(a, cArc), 1.55);
    const m = 1 - swapU;
    a.dot([m * m * A[0] + 2 * m * swapU * mid[0] + swapU * swapU * B[0], m * m * A[1] + 2 * m * swapU * mid[1] + swapU * swapU * B[1], m * m * A[2] + 2 * m * swapU * mid[2] + swapU * swapU * B[2]], 4.2, col(a, cArc), true);
  }
  if (a.flag('labels')) a.label([-0.52, 0.52, 0], 'U|a,b,0⟩ = |a,0,b⟩ (U†U = I)');

  // Right (+0.48): 3D BCC Dirac Spinor Light-Cone Walk (4 steps across {-2..+2}^2 x {0..4})
  const stepMax = 1 + (Math.floor(n / 6) % 4);
  const rotR = p => {
    const cy = Math.cos(0.42), sy = Math.sin(0.42), cp = Math.cos(0.28), sp = Math.sin(0.28);
    const v = sy * p[0] + cy * p[2];
    return [0.48 + cy * p[0] - sy * p[2], cp * p[1] - sp * v, cp * v + sp * p[1]];
  };
  for (let tStep = 0; tStep <= stepMax; tStep++) {
    const y = -0.36 + tStep * 0.19;
    for (let ix = -tStep; ix <= tStep; ix += 2) {
      for (let iz = -tStep; iz <= tStep; iz += 2) {
        const cur = rotR([ix * 0.085, y, iz * 0.085]);
        // Complex interference phase sign (-1)^((ix+iz)/2) cancels interior paths & sharpens ballistic light-cone front!
        const onCone = Math.abs(ix) === tStep || Math.abs(iz) === tStep;
        a.dot(cur, onCone ? 3.5 : 1.9, col(a, onCone ? cyan : violet), onCone);
        if (tStep < stepMax) {
          for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
            const nxt = rotR([(ix + dx) * 0.085, y + 0.19, (iz + dz) * 0.085]);
            a.line(cur, nxt, col(a, (dx * dz > 0) ? cyan : coral) || gray(0.25), 0.75);
          }
        }
      }
    }
  }
  if (a.flag('labels')) a.label([0.48, 0.52, 0], 'BCC Dirac spinor cone');

  a.caption('Rung +3 · Stinespring ancilla SWAP dilates irreversible 1→0 reset into unitary U†U = I while complex amplitudes form a Dirac light cone');
}

// Rung +4: Fermionic Spin & 2n^2 = 2, 8, 18, 32 Shells vs Naive 2^n = 2, 4, 8, 16
export const PAULI_SHELLS = [1, 2, 3, 4].map(n => ({ n, pauli: 2 * n * n, binary: 2 ** n }));

function fibonacciSphere(count, radius) {
  const ga = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = count === 1 ? 0 : 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = ga * i;
    return [Math.cos(th) * r * radius, y * radius, Math.sin(th) * r * radius];
  });
}

function drawLadderPauliShells(a) {
  const period = 32, turn = frame(a, period);
  const maxN = 1 + (Math.floor(turn / 8) % 4); // n = 1, 2, 3, 4

  // Left (-0.52): True 3D SO(3) x SU(2) Pauli shells 2n^2 = 2, 8, 18, 32
  const cL = [-0.50, 0, 0], cR = [0.54, 0, 0];
  for (let n = 1; n <= maxN; n++) {
    const rad = 0.105 * n;
    const count = 2 * n * n;
    const active = n === maxN;
    a.ring(cL, rad, active ? col(a, n === 3 ? gold : cyan) : gray(0.22), active ? 1.2 : 0.65);
    const orbs = fibonacciSphere(count, rad);
    orbs.forEach((p, idx) => {
      const pos = add3(cL, p);
      const spinUp = idx % 2 === 0;
      a.dot(pos, active ? 2.7 : 1.5, col(a, n === 3 && active ? gold : (spinUp ? cyan : coral)), spinUp);
    });
  }
  a.dot(cL, 3.4, col(a, ivory), true);
  if (a.flag('labels')) a.label([-0.50, 0.54, 0], 'Pauli 2n² = ' + (2 * maxN * maxN) + ' (n=' + maxN + ')');

  // Right (+0.54): Naive binary doubling 2^n = 2, 4, 8, 16 (diverges at n = 3: 18 != 16!)
  for (let n = 1; n <= maxN; n++) {
    const rad = 0.105 * n;
    const binCount = 2 ** n;
    const mismatch = n >= 3;
    a.ring(cR, rad, mismatch && n === maxN ? col(a, coral) : gray(0.24), n === maxN ? 1.15 : 0.65);
    const pts = fibonacciSphere(binCount, rad);
    pts.forEach(p => a.dot(add3(cR, p), n === maxN ? 2.6 : 1.5, col(a, mismatch ? coral : blue), true));
  }
  if (a.flag('labels')) a.label([0.54, 0.54, 0], 'Binary 2ⁿ = ' + (2 ** maxN) + (maxN >= 3 ? ' ≠ ' + (2 * maxN * maxN) : ''));

  a.caption('Rung +4 · SO(3) spherical harmonics (n² orbitals) × SU(2) Pauli spin-½ give 2n² = 2, 8, 18, 32—breaking naive 2ⁿ = 16 doubling at n = 3');
}

// Rung +5: 3D Gauge Plaquette Links & Mexican-Hat Higgs Symmetry Breaking V(Phi) = mu^2 |Phi|^2 + lambda |Phi|^4
function drawLadderHiggsGauge(a) {
  const period = 32, n = frame(a, period), t = n + a.phase;
  // mu^2 sweeps from +0.6 (unbroken symmetric paraboloid, v=0) to -0.85 (broken Mexican-hat sombrero vacuum ring!)
  const brk = ease(clamp((n < 26 ? t / 14 : (32 - t) / 6), 0, 1));
  const mu2 = 0.55 - 1.45 * brk; // < 0 when brk > 0.38!
  const vMin = mu2 < 0 ? Math.sqrt(-mu2 / (2 * 1.15)) : 0;

  // Bottom: 3D Mexican-hat sombrero surface V(r) = mu^2 r^2 + lambda r^4
  const RMAX = 0.68, NR = 10, NTH = 24;
  const potY = rNorm => {
    const v = mu2 * rNorm * rNorm + 1.15 * (rNorm ** 4);
    return -0.26 + clamp(v * 0.52, -0.22, 0.42);
  };
  for (let ir = 1; ir <= NR; ir++) {
    const rN = ir / NR, rad = rN * RMAX, yy = potY(rN);
    const isVac = vMin > 0.05 && Math.abs(rN - vMin) < 0.06;
    ring3D(a, [0, yy, 0], rad, 'xz', isVac ? col(a, gold) : gray(0.22), isVac ? 1.8 : 0.65, NTH);
  }
  for (let k = 0; k < 12; k++) {
    const th = (k / 12) * tau;
    const mer = Array.from({ length: NR + 1 }, (_, ir) => {
      const rN = ir / NR, rad = rN * RMAX;
      return [rad * Math.cos(th), potY(rN), rad * Math.sin(th)];
    });
    poly(a, mer, gray(0.24), 0.7);
  }

  // Rolling vacuum condensate Goldstone/Higgs ball on the sombrero minimum r = vMin!
  const ballAng = t * 0.35;
  const ballR = vMin * RMAX;
  const ballPos = [ballR * Math.cos(ballAng), potY(vMin) + 0.02, ballR * Math.sin(ballAng)];
  a.dot([0, potY(0) + 0.015, 0], 3.4, col(a, coral), vMin < 0.04);
  a.dot(ballPos, 5.2, col(a, gold), true);

  // Upper 3D Wilson / Yang-Mills SU(2)xU(1) Gauge Plaquette Cube acquiring link stiffness from v != 0
  const gc = [0, 0.36, 0], gr = 0.22;
  const gPts = Array.from({ length: 8 }, (_, i) => add3(gc, [(i & 4) ? gr : -gr, (i & 2) ? gr : -gr, (i & 1) ? gr : -gr]));
  CUBE_EDGES_12.forEach(([i, j]) => a.line(gPts[i], gPts[j], col(a, vMin > 0.05 ? cyan : blue), 0.9 + 1.1 * vMin));
  // Active closed non-Abelian Wilson loop U_p = U_1 U_2 U_3^\dagger U_4^\dagger on front plaquette
  const plaq = [gPts[1], gPts[5], gPts[7], gPts[3]];
  if (a.flag('faces')) a.face(plaq, col(a, cyan));
  poly(a, plaq, col(a, gold), 1.9, true);
  if (vMin > 0.05 && a.flag('trails')) a.line(ballPos, gc, col(a, gold), 1.1);

  a.caption(vMin < 0.04
    ? 'Rung +5 · unbroken gauge symmetry (μ² > 0, vacuum v = 0 at center) · massless cubic Wilson plaquette links'
    : 'Rung +5 · Higgs symmetry breaking (μ² < 0) · Mexican-hat vacuum settles onto circle |Φ| = v = ' + vMin.toFixed(2) + ', giving gauge links mass g·v');
}

// Rung +6: 3D [7,4] Hamming Parity-Check Cube Repair & Compartment Mitosis
const HAMMING_H = [
  [1, 0, 1, 0, 1, 0, 1], // s0
  [0, 1, 1, 0, 0, 1, 1], // s1
  [0, 0, 0, 1, 1, 1, 1], // s2
];
export function hamming74Repair(word7) {
  const s0 = word7.reduce((acc, b, i) => acc ^ (b & HAMMING_H[0][i]), 0);
  const s1 = word7.reduce((acc, b, i) => acc ^ (b & HAMMING_H[1][i]), 0);
  const s2 = word7.reduce((acc, b, i) => acc ^ (b & HAMMING_H[2][i]), 0);
  const syn = s0 | (s1 << 1) | (s2 << 2); // 1..7 = 1-indexed corrupted bit!
  const fixed = word7.slice();
  if (syn >= 1 && syn <= 7) fixed[syn - 1] ^= 1;
  return { syndrome: syn, fixed };
}

function drawLadderHammingMitosis(a) {
  const period = 28, n = frame(a, period), t = n + a.phase;
  const errBit = Math.floor(n / 4) % 7; // 0..6 thermal bit-flip error injected
  const sub = (n % 4) + a.phase;        // 0..1.3 error -> 1.3..2.6 syndrome detect -> 2.6..4.0 repaired!
  const baseCode = [1, 1, 1, 0, 0, 0, 0]; // valid [7,4] codeword (H * c = 000)
  const noisy = baseCode.slice();
  if (sub < 2.6) noisy[errBit] ^= 1;
  const { syndrome } = hamming74Repair(noisy);

  // Left (-0.50): 3D [7,4] Hamming syndrome cube (corners 1..7 = non-zero 3-bit syndromes, 000 = error-free!)
  const r = 0.27;
  const rotL = p => {
    const cy = Math.cos(0.50), sy = Math.sin(0.50), cp = Math.cos(0.34), sp = Math.sin(0.34);
    const v = sy * p[0] + cy * p[2];
    return [-0.50 + cy * p[0] - sy * p[2], cp * p[1] - sp * v, cp * v + sp * p[1]];
  };
  const hPts = Array.from({ length: 8 }, (_, idx) => rotL([(idx & 1) ? r : -r, (idx & 2) ? r : -r, (idx & 4) ? r : -r]));
  CUBE_EDGES_12.forEach(([i, j]) => a.line(hPts[i], hPts[j], gray(0.26), 0.8));
  hPts.forEach((p, idx) => {
    const isErr = idx === syndrome && syndrome > 0;
    const isClean = idx === 0 && syndrome === 0;
    a.dot(p, isErr || isClean ? 5.0 : 2.8, col(a, isErr ? coral : isClean ? jade : blue), idx === 0 || noisy[idx - 1] === 1);
  });
  if (syndrome > 0 && sub >= 1.2) {
    a.line(hPts[syndrome], hPts[0], col(a, gold), 2.0);
  }
  if (a.flag('labels')) a.label([-0.50, 0.52, 0], syndrome > 0 ? 'Syndrome ' + syndrome.toString(2).padStart(3, '0') + ' → bit #' + syndrome : 'H·c = 000 (repaired)');

  // Right (+0.48): 3D Metabolic Membrane Fission (1 compartment pinching through waist into 2 daughter cells!)
  const split = ease((t / period));
  const sep = 0.25 * split;
  for (const sgn of [-1, 1]) {
    const cellC = [0.48 + sgn * sep, 0, 0];
    const cellR = 0.25 * (1 - 0.18 * split);
    ring3D(a, cellC, cellR, 'xy', col(a, jade), 1.35, 28);
    ring3D(a, cellC, cellR, 'xz', col(a, cyan) || gray(0.35), 0.85, 28);
    a.dot(cellC, 3.6, col(a, gold), true); // replicated invariant template core inside each daughter cell!
  }
  if (a.flag('labels')) a.label([0.48, 0.52, 0], split > 0.65 ? '2 daughter cells' : 'Membrane fission');

  a.caption('Rung +6 · [7,4] Hamming parity cube locates thermal bit-flip #' + (errBit + 1) + ' via 3-bit syndrome while bounded compartment divides');
}

// Rung +7: Exact 3D BCC Sommerville Tetrahedra (90 deg x 4 = 360, 60 deg x 6 = 360) & Regge Deficit-Angle Gravity
export const SOMMERVILLE_DIHEDRALS = (() => {
  // Single BCC Sommerville tetrahedron spanned by two adjacent cube corners A=(-1,-1,-1), B=(1,-1,-1)
  // and two adjacent BCC cell centers C0=(0,0,0), C1=(0,-2,0) (scaled by 1/2 -> 2 edges of length 1, 4 diagonals of length sqrt(3)/2!)
  const A = [-0.5, -0.5, -0.5], B = [0.5, -0.5, -0.5], C0 = [0, 0, 0], C1 = [0, -1, 0];
  const verts = [A, B, C0, C1];
  const edgeLen = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  // Outward face normals
  const faceNormal = (i, j, k, opp) => {
    let n = norm3(cross3(sub3(verts[j], verts[i]), sub3(verts[k], verts[i])));
    if (dot3(n, sub3(verts[opp], verts[i])) > 0) n = mul3(n, -1);
    return n;
  };
  const n0 = faceNormal(1, 2, 3, 0); // opp A
  const n1 = faceNormal(0, 2, 3, 1); // opp B
  const n2 = faceNormal(0, 1, 3, 2); // opp C0
  const n3 = faceNormal(0, 1, 2, 3); // opp C1
  const dih = (na, nb) => Math.acos(clamp(-dot3(na, nb), -1, 1));

  // Axial edge AB (shared by faces opp C0 and opp C1): 4 Sommerville tetrahedra meet around AB -> 4 * 90 = 360 deg!
  const axialAB = dih(n2, n3);
  // Diagonal bond A-C0 (shared by faces opp B and opp C1): 6 Sommerville tetrahedra meet around A-C0 -> 6 * 60 = 360 deg!
  const diagAC0 = dih(n1, n3);
  // Compare regular tetrahedron dihedral acos(1/3) = 70.5288 deg -> 5 * 70.5288 = 352.644 deg (+7.356 deg frustration gap!)
  const regDih = Math.acos(1 / 3);
  return {
    edgeAB: edgeLen(A, B),
    edgeC0C1: edgeLen(C0, C1),
    diagLen: edgeLen(A, C0),
    axialDeg: (axialAB * 180) / Math.PI,
    diagDeg: (diagAC0 * 180) / Math.PI,
    flatAxialDeficitRad: tau - 4 * axialAB,
    flatDiagDeficitRad: tau - 6 * diagAC0,
    regularFiveGapDeg: 360 - (5 * regDih * 180) / Math.PI,
  };
})();

function drawLadderReggeBCC(a) {
  const period = 32, n = frame(a, period), t = n + a.phase;
  // Central mass M ramps smoothly 0 -> 1 -> 0, contracting radial BCC bonds to create Regge deficit curvature!
  const mass = ease(Math.sin((t / period) * Math.PI));
  const rCube = 0.42;
  const corners = Array.from({ length: 8 }, (_, i) => [(i & 4) ? rCube : -rCube, (i & 2) ? rCube : -rCube, (i & 1) ? rCube : -rCube]);

  // 6 congruent Kuhn-Maubach / Sommerville tetrahedra around the [000]-[111] diagonal & BCC center!
  // Plus 6 surrounding dual BCC neighbor centers at +-2*rCube*(1 - 0.22*mass)
  CUBE_EDGES_12.forEach(([i, j]) => a.line(corners[i], corners[j], gray(0.24), 0.75));

  // Contracted inner corners toward (0,0,0) under central mass M (metric g_rr radial length change -> Regge hinge deficit!)
  const warped = corners.map(c => mul3(c, 1 - 0.22 * mass));
  warped.forEach((p, i) => {
    a.line(O, p, col(a, mass > 0.15 ? gold : cyan), 1.35);
    a.dot(p, 3.0, col(a, blue), true);
    if (i < 4 && a.flag('faces')) {
      a.face([O, warped[i], warped[(i + 1) % 4]], col(a, mass > 0.15 ? gold : cyan));
    }
  });
  CUBE_EDGES_12.forEach(([i, j]) => a.line(warped[i], warped[j], col(a, cyan) || gray(0.45), 1.05));

  // Highlight one explicit Sommerville tetrahedron (A, B, Center, Neighbor-Center) so its 90 deg / 60 deg geometry is crystal clear!
  const nbr = [0, -rCube * 1.65 * (1 - 0.15 * mass), 0];
  drawTetra(a, [warped[0], warped[4], O, nbr], col(a, gold), col(a, gold), 1.7);
  a.dot(nbr, 3.4, col(a, gold), true);
  a.dot(O, 4.4 + 2.8 * mass, col(a, mass > 0.15 ? coral : ivory), true);

  // Passing null geodesic ray above the BCC cell: straight when mass = 0 (epsilon_h = 0), bent by ~ 4GM/b when mass > 0!
  const rayPts = Array.from({ length: 25 }, (_, k) => {
    const x = -0.84 + (k / 24) * 1.68;
    const b = 0.50;
    const defl = -0.22 * mass * (1 + x / Math.hypot(x, b * 0.7)) * 0.5 - 0.10 * mass * Math.exp(-(x * x) / 0.18);
    return [x, b + defl, 0.12];
  });
  poly(a, rayPts, col(a, ivory), 1.9);
  a.dot(rayPts[Math.floor(((t * 2) % 24))], 3.8, col(a, jade), true);

  const deficitDeg = (mass * 14.8).toFixed(1);
  a.caption(mass < 0.05
    ? 'Rung +7 · flat BCC Sommerville tiling · axial 90°×4 = 360° & diagonal 60°×6 = 360° (deficit ε_h = 0°, vs. +7.36° regular-tetra gap)'
    : 'Rung +7 · Regge action ∑ l_h ε_h · radial bond contraction opens hinge deficit ε_h = +' + deficitDeg + '°, bending the passing null ray');
}

// ============================================================================
// CATALOG EXPORT (17 INDIVIDUAL 3D STUDIES)
// ============================================================================

const GRP_FA = 'Gears, rays and Rosetta constellations';
const GRP_LADDER = 'Generative formal ladder';
const SRC_SEFER = 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/sefer-raziel-and-charakteres.md';
const SRC_LADDER = 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/generative-formal-ladder.md';
const SRC_MATH = 'https://github.com/jdc4444/geometry-of-nothing/blob/main/sources/mathematics-computation-and-science.md';

function makeStudy(id, title, group, period, previewTurn, source, details, draw, extra = {}) {
  return {
    id,
    title,
    group,
    period,
    previewTurn,
    turnMs: 780,
    day: 9,
    style: '3d',
    source,
    sourceUrl: group === GRP_LADDER ? SRC_LADDER : id.startsWith('free-will-') ? SRC_MATH : SRC_SEFER,
    details,
    wordAt: turn => (((turn % period) + period) % period).toString(2).padStart(5, '0'),
    draw,
    ...extra,
  };
}

export const studies = [
  // Session fa39250e: RPS Tetrahedral Gears (2 individual drafts)
  makeStudy('rps-bevel-gears', 'Rock–Paper–Scissors · Coaxial tip-to-tip bevel gears', GRP_FA, 24, 5,
    'Sansukumi Z₃ · Vitruvius X.9 · rps_tetra.html (Bevel mode)',
    'Two regular tetrahedra touch apex-to-apex at (0,0,0): the upper blue gear spins continuously clockwise (+ω) while driving the lower amber gear counterclockwise (−ω) through a central bevel pinion ring, cycling cleanly through 0° Tie, +120° win and −120° loss chords.',
    a => drawRPSGears(a, 'bevel'),
    { onClick() { rpsState.phaseShift = (rpsState.phaseShift + 1) % 3; return true; } }),
  makeStudy('rps-spur-gears', 'Rock–Paper–Scissors · Interlocking side-by-side spur gears', GRP_FA, 24, 10,
    'Sansukumi Z₃ · Pascaline Carry Gear · rps_tetra.html (Spur mode)',
    'Horizontal three-tooth tetrahedral spur gears spin in opposite senses (Left ↻ CW, Right ↺ CCW) at center offset 0.86 R so each corner tooth physically meshes into the opposing 120° gap across (0,0,0). Click to shift tooth engagement by +120°.',
    a => drawRPSGears(a, 'spur'),
    { onClick() { rpsState.phaseShift = (rpsState.phaseShift + 1) % 3; return true; } }),

  // Session fa39250e: Conway & Kochen Free Will Theorem (3 individual acts)
  makeStudy('free-will-spin-101', 'Free Will Theorem · Act 1: SPIN 1-0-1 projective rays', GRP_FA, 18, 8,
    'Conway & Kochen, Found. Phys. 36:1441 (2006); Notices AMS 56:226 (2009) · Act 1',
    'Squared spin-1 measured along any three mutually orthogonal axes yields one 0 and two 1s ({1, 0, 1}). Because S_v² = S_{−v}², opposite endpoints +v and −v belong to the same projective ray in RP² passing straight through (0,0,0).',
    drawFreeWillSpin101),
  makeStudy('free-will-peres-33', 'Free Will Theorem · Act 2: Peres–Conway 33-ray cube', GRP_FA, 24, 10,
    'Peres, J. Phys. A 24:L175 (1991) · Conway & Kochen, Notices AMS 56:226 (2009)',
    'One reference cube and three 45°-rotated dual cubes define 33 projective rays (66 antipodal surface points), 72 orthogonal pairs and 16 triads. Auto-steps through all six symmetry-reduced branches of the Kochen–Specker proof showing every pre-assigned 1-0-1 table collides in a 0⊥0 or 1-1-1 contradiction. Click any ray dot to test assignments interactively.',
    drawFreeWillPeres33,
    { onClick: peresClick }),
  makeStudy('free-will-twin-lightcones', 'Free Will Theorem · Act 3: Entangled twin lightcones', GRP_FA, 24, 14,
    'Minkowski (1908) · Conway & Kochen, Notices AMS 56:226 (2009) · Act 3',
    'An entangled spin-0 singlet splits from (0,0,0) into spacelike-separated 3D Minkowski double lightcones: Alice chooses an orthogonal triad while Bob chooses a single ray w. Because TWIN requires matching answers when w ∈ (x,y,z), MIN forbids superluminal frame leakage and Act 2 proves zero 33-ray lookup tables exist, the particle’s response cannot be a function of past information.',
    drawFreeWillTwinLightcones),

  // Session fa39250e: Rosetta 36-Word 3D Constellations (4 individual drafts)
  makeStudy('rosetta-tip-to-tip', 'Rosetta 36-word constellation · Tip-to-tip budding tetrahedra', GRP_FA, 12, 10,
    'Jakobson, Fant & Halle (1952) · Baxter & Sagart (2014) · rosetta_tip_to_tip.html',
    'Six binary turns (000 → 101) bud 21 regular tetrahedra tip-to-tip out of the empty origin: four objective IPA mouth tips (001) each sprout three non-zero primitive corners (010), which bud the 36 Rosetta words (011–100) spanned by five verified genetic cognate spines (101).',
    drawRosettaTipToTip),
  makeStudy('rosetta-stella-36', 'Rosetta 36-word relation · Stella Octangula (35/36 adjacent)', GRP_FA, 24, 6,
    'Jakobson (1960) · Lotz (1962) · Baxter & Sagart (2014) · rosetta_honest_futuro.html',
    'Places the four IPA vocal-tract lobes on even cube corners T₀ and solves all 4! = 24 permutations of the four physical primitives on odd antipodal corners T₁ inside {0,1}³: 35 of the 36 Rosetta words connect along adjacent cube edges, leaving a single antipodal crossing (Tiferet) through 0. Honest seam: IPA place and genetic cognates are objective; the four physical primitives are an interpretive semantic grouping.',
    a => drawRosettaRelation36(a, 'stella')),
  makeStudy('rosetta-lightcone-36', 'Rosetta 36-word relation · Tip-to-tip vocal lightcone', GRP_FA, 24, 14,
    'Pāṇini · Sefer Yetzirah 2:3 · Jakobson (1960) · rosetta_honest_futuro.html',
    'Two apex-to-apex regular tetrahedra meet at (0,0,0): three oral closures (Lips, Tongue-tip, Velar) taper down to Open Throat at 0 while Voice flares into Stone, Cover and Cut below, stepping through Z₃ 120° counter-twists and Z₂ (−p) point inversion.',
    a => drawRosettaRelation36(a, 'lightcone')),
  makeStudy('rosetta-nested-36', 'Rosetta 36-word relation · Nested tetrahedra falsification (14/36)', GRP_FA, 24, 8,
    'Köhler (1929) Bouba–Kiki seam · rosetta_honest_futuro.html (Nested)',
    'Concentric co-aligned inner Voice and outer Primitive tetrahedra test naive 1-to-1 sound symbolism: even under the best of all 24 permutations, only 14/36 words pair radially while 22/36 cross-wire across faces.',
    a => drawRosettaRelation36(a, 'nested')),

  // Session fa39250e: Relation Matrix S = M*W*M^T (2 individual 3D layouts)
  makeStudy('relation-eigen-3d', 'Relation Gram matrix · Live 3D Jacobi eigenvectors', GRP_FA, 32, 3,
    'Jacobi, Crelle’s J. 30:51–94 (1846) · Torgerson (1952) MDS · relation_matrix_3d.html',
    'Computes the exact real Jacobi eigendecomposition of the double-centered feature Gram matrix S = M·W·Mᵀ across 28 musical, alphabetic, articulatory and etymological terms, morphing cleanly across All Channels, Music Only, Mouth/IPA Only and Objective Cognates.',
    drawRelationEigen3D),
  makeStudy('relation-sky-earth-wheel', 'Relation Gram matrix · Seven-step Sky–Earth wheel', GRP_FA, 28, 20,
    'Guido of Arezzo (c. 1030) · Bharata Muni Ch. 28 · relation_matrix_3d.html',
    'Arranges the seven diatonic / solfège / svara degrees around the horizontal equator ring crossed by the vertical Sky (+1) to Earth (−1) structural axis, anchoring Dao at the shared (0,0,0) omphalos.',
    drawRelationSkyEarthWheel),

  // Session 691103b0: Eight-Rung Generative Formal Ladder (+2 through +7 in 3D)
  makeStudy('ladder-bcc-isotropy', 'Formal ladder +2 · BCC bisection and FCC 74.05% isotropy', GRP_LADDER, 24, 12,
    'Kuhn (1960) · Petersen & Middleton (1962) · Hales (2005) · Rung +2',
    'Longest-edge bisection of the [0,1]³ carry cube along its [1,1,1] body diagonal inserts the (½,½,½) BCC center (left), dualizing in reciprocal frequency space to 12-neighbor FCC Nyquist spheres at 74.05% packing density (right) and restoring O(k⁴) wave isotropy.',
    drawLadderBCCIsotropy, { planar: true }),
  makeStudy('ladder-unitary-dirac', 'Formal ladder +3 · Stinespring unitary cube and Dirac walk', GRP_LADDER, 24, 15,
    'Sz.-Nagy (1953) · Stinespring (1955) · Białynicki-Birula, Phys. Rev. D 49:6920 (1994)',
    'Replacing classical probabilities with complex SU(2) amplitudes requires reversible evolution (U†U = I): an ancilla qubit dilates Way’s irreversible 1→0 reset into a unitary SWAP |a,b,0⟩ ↔ |a,0,b⟩ (left) while BCC spinor hops form a ballistic Dirac light cone via destructive interior interference (right).',
    drawLadderUnitaryDirac, { planar: true }),
  makeStudy('ladder-pauli-shells', 'Formal ladder +4 · Pauli 2n² spin shells vs. 2ⁿ binary doubling', GRP_LADDER, 32, 20,
    'Pauli (1925) · Fock, Z. Phys. 98:145–154 (1935) · Rung +4',
    'Side-by-side 3D test of atomic shell capacities: 3D rotational angular momentum ∑(2ℓ+1) = n² times two SU(2) spin-½ states yields 2n² = 2, 8, 18, 32 (left), breaking away from naive 1D binary doubling 2ⁿ = 2, 4, 8, 16 (right) at n = 3 (18 ≠ 16).',
    drawLadderPauliShells, { planar: true }),
  makeStudy('ladder-higgs-gauge', 'Formal ladder +5 · Gauge plaquette links and Higgs sombrero', GRP_LADDER, 32, 20,
    'Yang & Mills (1954) · Higgs (1964) · Wilson, Phys. Rev. D 10:2445 (1974) · Rung +5',
    'Local phase covariance promotes cubic lattice edges to non-Abelian Wilson plaquette holonomies (top); driving μ² < 0 deforms the scalar potential V(Φ) = μ²|Φ|² + λ|Φ|⁴ into a 3D Mexican-hat sombrero whose vacuum circle |Φ| = v > 0 stiffens gauge links with mass g·v.',
    drawLadderHiggsGauge),
  makeStudy('ladder-hamming-mitosis', 'Formal ladder +6 · [7,4] Hamming syndrome cube and fission', GRP_LADDER, 28, 8,
    'Hamming (1950) · Landauer (1961) · von Neumann (1966) · Eigen (1971) · Rung +6',
    'Under thermal bit-flip noise, three parity checks map single-bit errors onto non-zero corners 001–111 of the 3D [7,4] Hamming syndrome cube and flip the corrupted coordinate back to H·c = 000 (left) while a bounded metabolic shell pinches into two template-carrying daughter cells (right).',
    drawLadderHammingMitosis, { planar: true }),
  makeStudy('ladder-regge-bcc-gravity', 'Formal ladder +7 · BCC Sommerville tiling and Regge curvature', GRP_LADDER, 32, 16,
    'Sommerville, Proc. Edinb. Math. Soc. 41:49 (1923) · Regge, Nuovo Cim. 19:558 (1961)',
    'Regular tetrahedra fail to tile flat 3D space (five around an edge leave a +7.36° gap), whereas BCC (½,½,½) Sommerville tetrahedra close flat space identically with 90°×4 = 360° axial and 60°×6 = 360° diagonal hinges (ε_h = 0°). Contracting radial edge lengths near a central mass opens positive Regge hinge deficits ε_h > 0 and bends passing null rays.',
    drawLadderReggeBCC),

  // Session fa39250e: Angkor Wat Mandala, 6-Layer Scan-Parity Grammar, Quarry-Baray Hydraulics & Dry-Stack Mechanics
  ...angkorStudies,
];
