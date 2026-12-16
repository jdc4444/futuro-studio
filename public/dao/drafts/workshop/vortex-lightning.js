// Native 3D Dao studies for session 0e8babf6:
//   1. Fable of the Eight Shapes (4 button modes: Air-Core Hyperboloid, Robinson/Hopf,
//      Leap (-2)^k & Stella, RP^2 vs RP^3 Antipodal Seam)
//   2. Null-Point Lightning (3 button modes: Back & Forth, {0,1}^3 Carry Strike, Scale Surge)
//   3. Coulomb-Screened 3D Dielectric Breakdown (3 button modes: Forked DBM eta=2.6,
//      Corona Bush eta=1.1, Spine-Fan Magneto-Pinch J x B)
//   4. Two-Bottle Vortex & Conserved Fluid-Lightning (5 button modes: Swirling Water Tornado,
//      Coupled Vortex + Null Lightning, Zero-Swirl Choked Glug, Elastic Bottle Turnover,
//      Two-Way Continuous Waterspout)
//   5. 3D Revolved Bernoulli Lemniscate (Figure-8) Series (6 button modes: Fill & Empty,
//      Pure Zen Bolt, Zen Branched C^infinity, Tesla Coil Tendrils, 26-Stream Standing Flow,
//      Evoked Containerless Integer-Shell Pathhome).
//
// Standalone drafts used (+Z) as vertical up; zUp([x, y, z], sc) applies the exact right-handed
// SO(3) rotation (x, z, -y) * sc (det = +1) into Stage gallery coordinates (+Y vertical up).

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
const norm3 = p => mul3(p, 1 / (Math.hypot(p[0], p[1], p[2]) || 1));
const zUp = (p, sc = 0.78) => [p[0] * sc, p[2] * sc, -p[1] * sc];
const rotY3 = (p, ang) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c];
};
const rotZ3 = (p, ang) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};

function frame(a, period) { return ((a.turn % period) + period) % period; }
function col(a, c) { return a.flag('color') ? c : null; }
function poly(a, pts, color, width = 1.2, closed = false) {
  if (pts.length < 2) return;
  for (let i = 1; i < pts.length; i++) a.line(pts[i - 1], pts[i], color, width);
  if (closed && pts.length > 2) a.line(pts.at(-1), pts[0], color, width);
}
function partialPoly(a, pts, f0, f1, color, width = 1.5) {
  const N = pts.length - 1;
  if (N < 1 || f1 <= f0 + 1e-4) return null;
  const s0 = clamp(f0, 0, 1) * N, s1 = clamp(f1, 0, 1) * N;
  const i0 = Math.floor(s0), i1 = Math.min(N - 1, Math.floor(s1 - 1e-6));
  const chain = [lerp3(pts[i0], pts[i0 + 1], s0 - i0)];
  for (let i = i0 + 1; i <= i1; i++) chain.push(pts[i]);
  const tip = lerp3(pts[i1], pts[i1 + 1], s1 - i1);
  chain.push(tip);
  poly(a, chain, color, width, false);
  return tip;
}

function detHash(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return (x - Math.floor(x)) * 2.0 - 1.0;
}
function mulberry32(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. FABLE OF THE EIGHT SHAPES (4 INDIVIDUAL BUTTON DRAFTS)
// ============================================================================

export function hyperboloidRuling(aWaist, th, z, sign = 1) {
  return [
    aWaist * Math.cos(th) - sign * z * Math.sin(th),
    aWaist * Math.sin(th) + sign * z * Math.cos(th),
    z,
  ];
}

function drawFableHyperboloid(a) {
  const period = 32, n = frame(a, period), t = n + a.phase;
  // Waist breathes smoothly between open throat a = 0.50 and singular pinch a = 0 (at turn 24)
  const wave = 0.5 * (1 + Math.cos((t / period) * tau));
  const waist = wave < 0.06 ? 0 : 0.50 * wave;
  const zMax = 1.05, sc = 0.78;

  a.line([0, -1.16 * sc, 0], [0, 1.16 * sc, 0], gray(0.24), 0.8);

  const N = 16;
  for (let i = 0; i < N; i++) {
    const th = (i / N) * tau;
    a.line(zUp(hyperboloidRuling(waist, th, -zMax, 1), sc), zUp(hyperboloidRuling(waist, th, zMax, 1), sc), col(a, gold), 1.1);
    if (a.flag('trails')) {
      a.line(zUp(hyperboloidRuling(waist, th, -zMax, -1), sc), zUp(hyperboloidRuling(waist, th, zMax, -1), sc), gray(0.24), 0.75);
    }
  }

  // Waist ring r = a at y = 0
  if (waist > 0.02) {
    const ringPts = Array.from({ length: 48 }, (_, i) => zUp([waist * Math.cos((i / 48) * tau), waist * Math.sin((i / 48) * tau), 0], sc));
    poly(a, ringPts, col(a, coral), 1.9, true);

    // Rising inner air core (+Y) & descending outer water swirl (-Y)
    const airPts = Array.from({ length: 45 }, (_, i) => {
      const s = i / 44, z = -1.04 + s * 2.08, r = waist * 0.42, ang = s * 9.0 - t * 0.55;
      return zUp([r * Math.cos(ang), r * Math.sin(ang), z], sc);
    });
    const waterPts = Array.from({ length: 53 }, (_, i) => {
      const s = i / 52, z = 1.02 - s * 2.04, r = Math.sqrt(waist * waist + z * z) * 1.03, ang = s * 8.0 + t * 0.42;
      return zUp([r * Math.cos(ang), r * Math.sin(ang), z], sc);
    });
    poly(a, airPts, col(a, cyan), 2.0);
    poly(a, waterPts, col(a, jade), 1.6);
    a.dot(airPts.at(-1), 3.4, col(a, cyan), true);
    a.dot(waterPts.at(-1), 3.2, col(a, jade), true);
  } else {
    a.dot(O, 5.2, col(a, coral), true);
  }

  a.caption(waist <= 0.02
    ? 'x² + z² − y² = 0 · pinched double cone · a point throat chokes counter-currents at zero'
    : 'x² + z² − y² = ' + waist.toFixed(2) + '² · thirty-two straight lines rule an open throat (air ↑ within, water ↓ around)');
}

export function hopfFiberPoint(eta, phi0, psi) {
  const ce = Math.cos(eta), se = Math.sin(eta);
  const u0 = ce * Math.cos(psi), u1 = ce * Math.sin(psi);
  const u2 = se * Math.cos(phi0 + psi), u3 = se * Math.sin(phi0 + psi);
  const den = 1.55 - u0;
  return [(u1 / den) * 0.72, (u2 / den) * 0.72, (u3 / den) * 0.72];
}

function drawFableHopf(a) {
  const period = 30, n = frame(a, period), t = n + a.phase;
  const shells = 1 + (Math.floor(n / 10) % 3); // 1, 2, 3 nested Hopf tori
  const sc = 0.72;

  a.line([0, -0.94, 0], [0, 0.94, 0], col(a, coral), 2.1);
  const etas = [0.42, 0.72, 1.00].slice(0, shells);
  const palette = [cyan, gold, violet];

  etas.forEach((eta, sIdx) => {
    const nFibers = 8 + sIdx * 2;
    const c = col(a, palette[sIdx]);
    for (let f = 0; f < nFibers; f++) {
      const phi0 = (f / nFibers) * tau;
      const pts = Array.from({ length: 40 }, (_, k) => zUp(hopfFiberPoint(eta, phi0, (k / 40) * tau), sc));
      poly(a, pts, c, sIdx === shells - 1 ? 1.35 : 0.95, true);
      const psiBead = (t * 0.45 + phi0) % tau;
      a.dot(zUp(hopfFiberPoint(eta, phi0, psiBead), sc), 2.4, c, true);
    }
  });

  a.caption('Hopf fibers (S¹ ↪ S³ → S²) · ' + shells + ' nested Villarceau torus shell' + (shells > 1 ? 's' : '') + ' · each ring links every other once');
}

const FABLE_TET_TIPS = [
  [0, 0, 0],
  [0.42, 0.24, 0.38],
  [-0.42, 0.24, 0.38],
  [0, -0.48, 0.38],
];
export function fableLeapPoint(n) {
  let x = 0, y = 0, z = 0;
  for (let k = 0; k < 4; k++) {
    const d = Math.floor(n / (4 ** k)) % 4;
    const w = ((-2) ** k) * 0.125;
    x += w * FABLE_TET_TIPS[d][0];
    y += w * FABLE_TET_TIPS[d][1];
    z += w * FABLE_TET_TIPS[d][2];
  }
  return zUp([x, y, z], 0.80);
}

function drawFableLeapStella(a) {
  const period = 64, n = frame(a, period);
  const maxN = Math.min(255, Math.max(4, (n + 1) * 4 - 1));

  // Centered Stella Octangula reference cage
  const c = 0.22;
  const evenT = [[c, c, c], [c, -c, -c], [-c, c, -c], [-c, -c, c]];
  const oddT = [[-c, -c, -c], [-c, c, c], [c, -c, c], [c, c, -c]];
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      a.line(evenT[i], evenT[j], gray(0.26), 0.85);
      a.line(oddT[i], oddT[j], gray(0.26), 0.85);
    }
  }

  let prev = fableLeapPoint(0);
  for (let i = 1; i <= maxN; i++) {
    const cur = fableLeapPoint(i);
    if (a.flag('trails') || i > maxN - 32) {
      const cLine = i % 16 === 0 ? coral : i % 4 === 0 ? gold : cyan;
      a.line(prev, cur, col(a, cLine), i % 4 === 0 ? 1.45 : 0.85);
    }
    prev = cur;
  }
  for (let i = 0; i <= maxN; i++) {
    const pt = fableLeapPoint(i);
    const lvl = i >= 64 ? 3 : i >= 16 ? 2 : i >= 4 ? 1 : 0;
    a.dot(pt, i === maxN ? 4.4 : 1.7, col(a, lvl % 2 === 0 ? cyan : gold), true);
  }
  a.dot(O, 4.2, col(a, coral), false);
  a.caption('x(n) = ∑ dₖ(−2)ᵏ e_dₖ inside two interlocked tetrahedra · turn ' + maxN + ' of 255 · scales +1, −2, +4, −8 across zero');
}

function drawFableRP2vsRP3(a) {
  const period = 32, t = frame(a, period) + a.phase;
  const passes = (t / period) * 2.0; // 0..2 antipodal passes (= 0..720 deg in SO(3))
  const wraps = Math.floor(passes + 0.5);
  const localS = (passes + 0.5) - wraps;
  const R = 0.36;
  const yPos = -R + localS * 2 * R;
  const sign = wraps % 2 === 0 ? 1 : -1;

  const rotPanel = (side, p) => {
    const cy = Math.cos(0.36), sy = Math.sin(0.36), cp = Math.cos(0.30), sp = Math.sin(0.30);
    const [x, y, z] = p, v = sy * x + cy * z;
    return [(side ? 0.56 : -0.56) + (cy * x - sy * z), cp * y - sp * v, cp * v + sp * y];
  };

  // Left: 2D RP^2 Disk (non-orientable: det = -1 mirror flip on 1st pass!)
  const rim2D = Array.from({ length: 40 }, (_, i) => rotPanel(0, [R * Math.cos((i / 40) * tau), R * Math.sin((i / 40) * tau), 0]));
  poly(a, rim2D, col(a, gold), 1.5, true);
  a.line(rotPanel(0, [0, -R, 0]), rotPanel(0, [0, R, 0]), gray(0.30), 0.9);

  const cL = rotPanel(0, [0, yPos, 0]);
  a.line(cL, rotPanel(0, [0, yPos + 0.15, 0]), col(a, jade), 2.2);         // Forward (+Y)
  a.line(cL, rotPanel(0, [sign * 0.15, yPos, 0]), col(a, coral), 2.2);     // Transverse X flips alone -> mirror!
  a.dot(cL, 3.6, col(a, gold), true);
  if (a.flag('labels')) {
    a.label([-0.56, 0.54, 0], '2D RP² (det = −1)');
    a.label([-0.56, -0.54, 0], sign > 0 ? 'right-handed' : 'mirror-reversed');
  }

  // Right: 3D RP^3 = SO(3) Ball (orientable: both transverse axes flip = 180 deg roll, det = +1!)
  for (let ring = 0; ring < 3; ring++) {
    const pts = Array.from({ length: 40 }, (_, i) => {
      const th = (i / 40) * tau, u = R * Math.cos(th), v = R * Math.sin(th);
      return rotPanel(1, ring === 0 ? [u, v, 0] : ring === 1 ? [0, u, v] : [u, 0, v]);
    });
    poly(a, pts, ring === 0 ? col(a, cyan) : gray(0.25), ring === 0 ? 1.5 : 0.85, true);
  }
  a.line(rotPanel(1, [0, -R, 0]), rotPanel(1, [0, R, 0]), gray(0.30), 0.9);

  const cR = rotPanel(1, [0, yPos, 0]);
  a.line(cR, rotPanel(1, [0, yPos + 0.15, 0]), col(a, jade), 2.2);         // Forward (+Y)
  a.line(cR, rotPanel(1, [sign * 0.15, yPos, 0]), col(a, coral), 2.2);     // Transverse X flips
  a.line(cR, rotPanel(1, [0, yPos, sign * 0.15]), col(a, cyan), 2.2);      // Transverse Z ALSO flips -> det = (-1)(-1) = +1!
  a.dot(cR, 3.6, col(a, cyan), true);
  if (a.flag('labels')) {
    a.label([0.56, 0.54, 0], '3D RP³ ≅ SO(3) (det = +1)');
    a.label([0.56, -0.54, 0], sign > 0 ? 'upright (0° / 720°)' : 'half-turn roll (180°)');
  }

  a.caption('Pass ' + passes.toFixed(2) + ' · crossing the rim in 2D RP² mirrors handedness (det = −1); in 3D RP³ it rolls 180° (det = +1) and returns at 720°');
}

// ============================================================================
// 2. NULL-POINT LIGHTNING (3 INDIVIDUAL BUTTON DRAFTS)
// ============================================================================

export function buildDetBolt(A, B, seed, jag = 0.21, levels = 4) {
  const dir = sub3(B, A);
  const len = Math.hypot(dir[0], dir[1], dir[2]);
  if (len < 1e-5) return { main: [A, B], forks: [] };
  const dHat = norm3(dir);
  const ref = Math.abs(dHat[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
  const u = norm3(cross3(dHat, ref));
  const v = norm3(cross3(dHat, u));

  let pts = [A, B];
  for (let lv = 0; lv < levels; lv++) {
    const next = [pts[0]];
    const amp = len * jag * (0.54 ** lv);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const mid = lerp3(p0, p1, 0.5);
      const pinch = Math.min(1, Math.hypot(mid[0], mid[1], mid[2]) / 0.15);
      const n1 = detHash(seed + lv * 97 + i * 13.37);
      const n2 = detHash(seed + lv * 193 + i * 29.11);
      next.push(add3(mid, add3(mul3(u, n1 * amp * pinch), mul3(v, n2 * amp * pinch))), p1);
    }
    pts = next;
  }
  const forks = [];
  [Math.floor(pts.length * 0.38), Math.floor(pts.length * 0.68)].forEach((idx, fIdx) => {
    if (idx > 0 && idx < pts.length - 1) {
      const base = pts[idx];
      const n1 = detHash(seed + 501 + fIdx * 71), n2 = detHash(seed + 733 + fIdx * 113);
      const tip = add3(base, add3(mul3(dHat, len * 0.20), add3(mul3(u, n1 * len * 0.18), mul3(v, n2 * len * 0.18))));
      forks.push([base, lerp3(base, tip, 0.52), tip]);
    }
  });
  return { main: pts, forks };
}

function drawDoubleConeGuide(a, h = 0.78, r = 0.44) {
  if (!a.flag('trails')) return;
  for (const sy of [1, -1]) {
    const rim = Array.from({ length: 32 }, (_, i) => [r * Math.cos((i / 32) * tau), sy * h, r * Math.sin((i / 32) * tau)]);
    poly(a, rim, gray(0.18), 0.7, true);
    for (let k = 0; k < 4; k++) a.line(O, rim[k * 8], gray(0.15), 0.65);
  }
}

const NULL_LEGS_0 = (() => {
  const out = [];
  const N = 6, sc = 0.78;
  for (let k = 0; k < N; k++) {
    const phi = (k / N) * tau + 0.35;
    const r = (0.44 + 0.13 * Math.sin(k * 2.1)) * sc;
    const y = (0.88 + 0.10 * Math.cos(k * 1.7)) * sc;
    const posTip = [r * Math.cos(phi), y, r * Math.sin(phi)];
    const negTip = [-r * Math.cos(phi + 0.42), -y, -r * Math.sin(phi + 0.42)];
    const prevNeg = k === 0 ? [-0.32 * Math.cos(-0.6), -0.70, -0.32 * Math.sin(-0.6)] : out.at(-1).tip;
    out.push({ pol: 1, tip: posTip, inB: buildDetBolt(prevNeg, O, 100 + k * 2), outB: buildDetBolt(O, posTip, 200 + k * 2) });
    out.push({ pol: -1, tip: negTip, inB: buildDetBolt(posTip, O, 101 + k * 2), outB: buildDetBolt(O, negTip, 201 + k * 2) });
  }
  return out;
})();

function renderStrikePair(a, inB, outB, u, cIn, cOut) {
  const fIn = clamp(u / 0.44, 0, 1);
  const fOut = clamp((u - 0.40) / 0.48, 0, 1);
  const ret = u >= 0.40 && u <= 0.78;
  if (fIn > 0) {
    const tip = partialPoly(a, inB.main, 0, fIn, col(a, cIn), ret ? 2.4 : 1.5);
    if (fIn > 0.55) inB.forks.forEach(fk => poly(a, fk, col(a, cIn), 0.85));
    if (tip && u < 0.44) a.dot(tip, 3.8, col(a, ivory), true);
  }
  if (fOut > 0) {
    const tip = partialPoly(a, outB.main, 0, fOut, col(a, cOut), ret ? 2.6 : 1.65);
    if (fOut > 0.45) outB.forks.forEach(fk => poly(a, fk, col(a, cOut), 0.9));
    if (tip) a.dot(tip, 4.2, col(a, cOut), true);
  }
  a.dot(O, ret ? 5.6 : 3.2, col(a, ret ? coral : gold), ret);
}

function drawNullBackForth(a) {
  const period = 24, t = frame(a, period) + a.phase;
  const idx = Math.floor(t / 2) % 12, u = (t % 2) / 2;
  drawDoubleConeGuide(a);
  // Ghost memory of prior strike
  const prev = NULL_LEGS_0[(idx + 11) % 12];
  if (a.flag('trails')) {
    poly(a, prev.inB.main, gray(0.18), 0.75);
    poly(a, prev.outB.main, gray(0.18), 0.75);
  }
  const cur = NULL_LEGS_0[idx];
  renderStrikePair(a, cur.inB, cur.outB, u, cur.pol > 0 ? gold : cyan, cur.pol > 0 ? cyan : gold);
  a.caption('Strike ' + (idx + 1) + ' of 12 · a repeatable jagged bolt threads straight through zero (' + (cur.pol > 0 ? '−cone → 0 → +cone' : '+cone → 0 → −cone') + ')');
}

const CUBE_C = 0.48;
const NULL_CUBE_PTS = Array.from({ length: 8 }, (_, n) => [
  (n & 1) ? CUBE_C : -CUBE_C,
  (n & 4) ? CUBE_C : -CUBE_C,
  (n & 2) ? CUBE_C : -CUBE_C,
]);
function rulerCarryDepth(nNext) {
  // Kummer (1852) / OEIS A001511 2-adic carry depth v_2(n + 1) on Z / 8Z
  let v = 0, m = nNext === 0 ? 8 : nNext;
  while ((m & 1) === 0 && v < 3) { v++; m >>= 1; }
  return v;
}
const NULL_CARRY_STEPS = Array.from({ length: 8 }, (_, n) => {
  const nxt = (n + 1) % 8;
  const pA = NULL_CUBE_PTS[n], pB = NULL_CUBE_PTS[nxt];
  const carryDepth = rulerCarryDepth(nxt); // 0 = 1-bit cube edge, 1 = 2-bit face diagonal, >=2 = 3-bit antipodal (0,0,0) strike!
  const isNull = carryDepth >= 2;          // 011 -> 100 (v_2=2) and 111 -> 000 (v_2=3)!
  return isNull
    ? { n, nxt, carryDepth, isNull: true, inB: buildDetBolt(pA, O, 400 + n, 0.18, 4), outB: buildDetBolt(O, pB, 500 + n, 0.18, 4) }
    : { n, nxt, carryDepth, isNull: false, edgeB: buildDetBolt(pA, pB, 600 + n, 0.20, 3) };
});

function drawNullCarryStrike(a) {
  const period = 16, t = frame(a, period) + a.phase;
  const stepIdx = Math.floor(t / 2) % 8, u = (t % 2) / 2;
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      const d = i ^ j;
      if (d === 1 || d === 2 || d === 4) a.line(NULL_CUBE_PTS[i], NULL_CUBE_PTS[j], gray(0.24), 0.8);
    }
  }
  const st = NULL_CARRY_STEPS[stepIdx];
  NULL_CUBE_PTS.forEach((p, i) => a.dot(p, i === st.n || i === st.nxt ? 4.4 : 2.6, col(a, i >= 4 ? cyan : gold), i <= st.n));

  if (st.isNull) {
    renderStrikePair(a, st.inB, st.outB, u, gold, cyan);
  } else {
    const cEdge = st.carryDepth === 1 ? coral : (stepIdx < 4 ? gold : cyan);
    const tip = partialPoly(a, st.edgeB.main, 0, clamp(u * 1.25, 0, 1), col(a, cEdge), st.carryDepth === 1 ? 2.05 : 1.75);
    st.edgeB.forks.forEach(fk => poly(a, fk, col(a, cEdge), 0.85));
    if (tip) a.dot(tip, 3.8, col(a, ivory), true);
    a.dot(O, 3.0, gray(0.45), false);
  }
  const b0 = st.n.toString(2).padStart(3, '0'), b1 = st.nxt.toString(2).padStart(3, '0');
  const dH = st.carryDepth + 1;
  a.caption(st.isNull
    ? 'Antipodal carry ' + b0 + ' → 0 → ' + b1 + ' (depth ' + st.carryDepth + ', three places flip) · body-diagonal bolt pierces zero'
    : st.carryDepth === 1
      ? 'Face-diagonal carry ' + b0 + ' → ' + b1 + ' (depth 1, ' + dH + ' places flip) · two-place carry crosses the face'
      : 'Edge tick ' + b0 + ' → ' + b1 + ' (depth 0, one place flips) · stepping toward the carry');
}

// Exact signed dyadic scale-parity homothety s_k = r_0 * (-2)^m: +1x, -2x, +4x, -8x, +4x, -2x!
const NULL_SCALE_BASE = 0.11;
const NULL_SCALE_POWS = [0, 1, 2, 3, 2, 1];
const NULL_SCALE_RADII = NULL_SCALE_POWS.map(m => NULL_SCALE_BASE * ((-2) ** m));
const NULL_SCALE_LEGS = NULL_SCALE_RADII.map((sCur, k) => {
  const sPrev = NULL_SCALE_RADII[(k + NULL_SCALE_RADII.length - 1) % NULL_SCALE_RADII.length];
  const a0 = (k - 1) * 1.15, a1 = k * 1.15;
  const pFrom = [Math.abs(sPrev) * 0.55 * Math.cos(a0), sPrev, Math.abs(sPrev) * 0.55 * Math.sin(a0)];
  const pTo = [Math.abs(sCur) * 0.55 * Math.cos(a1), sCur, Math.abs(sCur) * 0.55 * Math.sin(a1)];
  return { m: NULL_SCALE_POWS[k], mult: (-2) ** NULL_SCALE_POWS[k], sCur, pol: sCur > 0 ? 1 : -1, inB: buildDetBolt(pFrom, O, 800 + k), outB: buildDetBolt(O, pTo, 900 + k) };
});

function drawNullScaleSurge(a) {
  const period = 18, t = frame(a, period) + a.phase;
  const idx = Math.floor(t / 3) % 6, u = (t % 3) / 3;
  if (a.flag('trails')) {
    [1, 2, 4, 8].map(f => f * NULL_SCALE_BASE).forEach(r => {
      const ring = Array.from({ length: 28 }, (_, i) => [r * 0.55 * Math.cos((i / 28) * tau), r, r * 0.55 * Math.sin((i / 28) * tau)]);
      poly(a, ring, gray(0.16), 0.65, true);
      poly(a, ring.map(([x, y, z]) => [x, -y, z]), gray(0.16), 0.65, true);
    });
  }
  const leg = NULL_SCALE_LEGS[idx];
  renderStrikePair(a, leg.inB, leg.outB, u, leg.pol > 0 ? gold : cyan, leg.pol > 0 ? cyan : gold);
  a.caption('Signed scale (−2)^' + leg.m + ' = ' + (leg.mult > 0 ? '+' : '−') + Math.abs(leg.mult) + '× across zero · radius ' + (leg.sCur > 0 ? '+' : '−') + Math.abs(leg.sCur).toFixed(2));
}

// ============================================================================
// 3. COULOMB-SCREENED 3D DIELECTRIC BREAKDOWN (DBM, 3 BUTTON DRAFTS)
// ============================================================================

export function growDBMTree(seed, pol, targetAz, eta, bTwist, maxNodes) {
  const rng = mulberry32(seed);
  const nodes = [{ p: [0, 0, 0], parent: -1, dir: [0, 0, pol], step: 0, children: [], current: 0, normI: 0, onMain: false, sMain: 0 }];
  const tips = [0];
  const ds = 0.056;
  const tR = 0.54, tZ = pol * 0.96;
  const target = [tR * Math.cos(targetAz), tR * Math.sin(targetAz), tZ];
  let maxStep = 1;

  for (let iter = 0; iter < 320 && nodes.length < maxNodes && tips.length > 0; iter++) {
    const weights = new Float64Array(tips.length);
    let wSum = 0;
    for (let ti = 0; ti < tips.length; ti++) {
      const tp = nodes[tips[ti]].p;
      let ex = (target[0] - tp[0]) * 0.72, ey = (target[1] - tp[1]) * 0.72, ez = (target[2] - tp[2]) * 0.92 + pol * 0.52;
      const stride = nodes.length > 80 ? 2 : 1;
      for (let j = 1; j < nodes.length; j += stride) {
        const q = nodes[j].p;
        const dx = tp[0] - q[0], dy = tp[1] - q[1], dz = tp[2] - q[2];
        const r2 = dx * dx + dy * dy + dz * dz + 0.0038;
        const inv = 0.019 / (r2 * Math.sqrt(r2));
        ex += dx * inv; ey += dy * inv; ez += dz * inv;
      }
      const w = Math.max(0.05, Math.hypot(ex, ey, ez)) ** eta;
      weights[ti] = w; wSum += w;
    }
    let pick = rng() * wSum, chosen = 0;
    for (let ti = 0; ti < tips.length; ti++) { pick -= weights[ti]; if (pick <= 0) { chosen = ti; break; } }
    const pIdx = tips[chosen], parent = nodes[pIdx], [px, py, pz] = parent.p;
    tips.splice(chosen, 1);

    const branchProb = eta < 1.5 ? 0.36 : 0.22;
    const nChild = (tips.length < 28 && parent.step >= 2 && rng() < branchProb) ? 2 : 1;
    const gx = target[0] - px, gy = target[1] - py, gz = target[2] - pz;
    const gL = Math.hypot(gx, gy, gz) || 1;

    for (let c = 0; c < nChild; c++) {
      let dx = parent.dir[0] * 0.56 + (gx / gL) * 0.34 + (rng() - 0.5) * 0.74;
      let dy = parent.dir[1] * 0.56 + (gy / gL) * 0.34 + (rng() - 0.5) * 0.74;
      let dz = parent.dir[2] * 0.60 + (gz / gL) * 0.38 + (rng() - 0.5) * 0.42;
      if (nChild === 2) {
        const sgn = c === 0 ? 1 : -1;
        let ux = -parent.dir[1], uy = parent.dir[0];
        const uL = Math.hypot(ux, uy) || 1;
        dx += sgn * (ux / uL) * 0.54; dy += sgn * (uy / uL) * 0.54;
      }
      if (bTwist > 0) {
        // Exact unmutated Lorentz force J x B in divergence-free spine-fan magnetic null B = (-x, -y, 2z) (div B = 0)!
        // Physical current J flows continuously along pol * d from cathode (-cone) through (0,0,0) to anode (+cone).
        const bx = -px, by = -py, bz = 2.0 * pz;
        const jx = pol * dx, jy = pol * dy, jz = pol * dz;
        const lx = jy * bz - jz * by;
        const ly = jz * bx - jx * bz;
        const lz = jx * by - jy * bx;
        dx += lx * bTwist;
        dy += ly * bTwist;
        dz += lz * bTwist;
      }
      if (dz * pol < 0.09) dz = pol * (0.11 + Math.abs(dz) * 0.25);
      const dL = Math.hypot(dx, dy, dz) || 1;
      dx /= dL; dy /= dL; dz /= dL;
      const len = ds * (0.72 + 0.54 * rng());
      const np = [px + dx * len, py + dy * len, pz + dz * len];
      const stp = parent.step + 1;
      if (stp > maxStep) maxStep = stp;
      const idx = nodes.length;
      nodes.push({ p: np, parent: pIdx, dir: [dx, dy, dz], step: stp, children: [], current: 0, normI: 0, onMain: false, sMain: 0, dist: Math.hypot(np[0], np[1], np[2]) });
      parent.children.push(idx);
      if (nodes[idx].dist < 1.08) tips.push(idx);
    }
  }

  // Kirchhoff current conservation from leaves -> (0,0,0) root
  let attachIdx = 0, maxReach = -1;
  for (let i = nodes.length - 1; i >= 0; i--) {
    const nd = nodes[i];
    let sumI = 0.65;
    for (const ch of nd.children) sumI += nodes[ch].current;
    nd.current = sumI;
    if ((nd.dist || 0) > maxReach) { maxReach = nd.dist || 0; attachIdx = i; }
  }
  const rootI = nodes[0].current || 1;
  for (const nd of nodes) nd.normI = (nd.current / rootI) ** 0.52;

  let cur = attachIdx;
  const trunk = [];
  while (cur >= 0) { nodes[cur].onMain = true; trunk.push(cur); cur = nodes[cur].parent; }
  trunk.reverse();
  trunk.forEach((idx, k) => { nodes[idx].sMain = k / Math.max(1, trunk.length - 1); });
  return { nodes, maxStep, attachIdx, pol };
}

const DBM_BANKS = [
  { id: 'forked', eta: 2.6, bTwist: 0.0, maxIn: 52, maxOut: 96, title: 'Forked leader (η = 2.6)' },
  { id: 'corona', eta: 1.1, bTwist: 0.0, maxIn: 76, maxOut: 140, title: 'Corona bush (η = 1.1)' },
  { id: 'pinch',  eta: 2.2, bTwist: 1.45, maxIn: 62, maxOut: 112, title: 'Magnetic null pinch (J × B)' },
].map((cfg, bIdx) => ({
  ...cfg,
  strikes: Array.from({ length: 4 }, (_, k) => {
    const pol = k % 2 === 0 ? 1 : -1;
    const outAz = (k * 2.25 + 0.4 + bIdx * 0.3) % tau;
    const inAz = (outAz + Math.PI * 0.85) % tau;
    return {
      pol,
      inTree: growDBMTree(7001 + bIdx * 97 + k * 313, -pol, inAz, cfg.eta + 0.2, cfg.bTwist * 0.85, cfg.maxIn),
      outTree: growDBMTree(9007 + bIdx * 131 + k * 617, pol, outAz, cfg.eta, cfg.bTwist, cfg.maxOut),
    };
  }),
}));

function drawMagneticNullCage(a, strong) {
  if (!strong && !a.flag('trails')) return;
  const c = strong ? col(a, violet) || gray(0.32) : gray(0.18);
  // Equatorial y = 0 fan ring + vertical +-Y spine + 4 hyperbolic r^2 |y| = const field lines!
  const fan = Array.from({ length: 36 }, (_, i) => [0.58 * Math.cos((i / 36) * tau), 0, 0.58 * Math.sin((i / 36) * tau)]);
  poly(a, fan, c, strong ? 1.0 : 0.65, true);
  a.line([0, -0.84, 0], [0, 0.84, 0], c, strong ? 1.1 : 0.7);
  for (let m = 0; m < 4; m++) {
    const az = (m / 4) * tau + 0.4;
    for (const sy of [1, -1]) {
      const hyp = [];
      for (let s = 0; s <= 18; s++) {
        const r = 0.09 + (s / 18) * 0.48;
        const y = sy * Math.min(0.80, 0.018 / (r * r)); // exact r^2 |y| = 0.018 streamline of B = (-x, 2y, -z)!
        hyp.push([r * Math.cos(az), y, r * Math.sin(az)]);
      }
      poly(a, hyp, c, strong ? 1.05 : 0.7);
    }
  }
}

function drawDBMPreset(a, bankIdx) {
  const bank = DBM_BANKS[bankIdx];
  const period = 24, t = frame(a, period) + a.phase;
  const sIdx = Math.floor(t / 6) % 4, u = (t % 6) / 6;
  const strike = bank.strikes[sIdx];
  const sc = 0.76;

  drawMagneticNullCage(a, bankIdx === 2);

  const inProgress = clamp(u / 0.24, 0, 1);
  const outProgress = clamp((u - 0.16) / 0.52, 0, 1);
  const returnFlash = u >= 0.62 && u <= 0.86;

  const renderTree = (tree, prog, treeColor) => {
    if (prog <= 0.01) return;
    const stepCut = prog * tree.maxStep;
    for (let i = 1; i < tree.nodes.length; i++) {
      const nd = tree.nodes[i];
      if (nd.step > stepCut) continue;
      const par = tree.nodes[nd.parent];
      const p0 = zUp(par.p, sc), p1 = zUp(nd.p, sc);
      const isTrunk = nd.onMain && par.onMain;
      const w = isTrunk ? (returnFlash ? 2.8 : 1.3 + 1.2 * nd.normI) : (0.55 + 0.85 * nd.normI);
      const cSeg = isTrunk && returnFlash ? col(a, ivory) : col(a, isTrunk ? treeColor : (bankIdx === 1 ? cyan : treeColor));
      a.line(p0, p1, cSeg || gray(isTrunk ? 0.85 : 0.42), w);
    }
  };

  renderTree(strike.inTree, inProgress, strike.pol > 0 ? gold : cyan);
  renderTree(strike.outTree, outProgress, strike.pol > 0 ? cyan : gold);
  a.dot(O, returnFlash ? 5.8 : 3.4, col(a, returnFlash ? ivory : coral), true);

  const phaseTxt = u < 0.22 ? 'charge gathers toward zero' : u < 0.62 ? 'stepped leader branches outward' : u < 0.86 ? 'return stroke lights the trunk' : 'channel fades';
  a.caption(bank.title + ' · ' + phaseTxt + (bankIdx === 2 ? ' · field B = (−x, 2y, −z)' : ' · throat at zero'));
}

// ============================================================================
// 4. TWO-BOTTLE VORTEX & FLUID-LIGHTNING SERIES (5 INDIVIDUAL BUTTON DRAFTS)
// ============================================================================

const BOT_ZMAX = 1.12, BOT_THROAT = 0.052;
export function bottleRadius(z) {
  const az = Math.min(BOT_ZMAX, Math.abs(z));
  const shoulder = Math.tanh(az / 0.35) ** 1.12;
  const cap = 1.0 - 0.12 * ((az / BOT_ZMAX) ** 5);
  return BOT_THROAT + 0.56 * shoulder * cap;
}

// Precompute bottle cumulative volume table V(h) = integral_0^h pi R(z)^2 dz for exact volume conservation!
const BOT_VOL_STEPS = 120;
const BOT_VOL_TABLE = (() => {
  const tbl = new Float64Array(BOT_VOL_STEPS + 1);
  let acc = 0;
  const dz = BOT_ZMAX / BOT_VOL_STEPS;
  for (let i = 1; i <= BOT_VOL_STEPS; i++) {
    const zm = (i - 0.5) * dz, r = bottleRadius(zm);
    acc += Math.PI * r * r * dz;
    tbl[i] = acc;
  }
  return tbl;
})();
export const BOTTLE_FULL_VOL = BOT_VOL_TABLE[BOT_VOL_STEPS];

export function heightForBottleFraction(frac) {
  const target = clamp(frac, 0, 1) * BOTTLE_FULL_VOL;
  let lo = 0, hi = BOT_VOL_STEPS;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (BOT_VOL_TABLE[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  if (lo === 0) return 0;
  const v0 = BOT_VOL_TABLE[lo - 1], v1 = BOT_VOL_TABLE[lo];
  const f = (target - v0) / Math.max(1e-9, v1 - v0);
  return ((lo - 1 + f) / BOT_VOL_STEPS) * BOT_ZMAX;
}

function rotBottlePt(pSrc, flipAngle, sc = 0.75) {
  // Flip around horizontal X axis in Stage space when bottle turns over 180 deg!
  const p = zUp(pSrc, sc);
  if (Math.abs(flipAngle) < 1e-5) return p;
  const c = Math.cos(flipAngle), s = Math.sin(flipAngle);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}

function drawBottleGlass(a, flipAngle, sc = 0.75) {
  // 4 meridian ribs + 5 latitude rings + red/coral connector collar at z = 0
  for (let m = 0; m < 4; m++) {
    const az = (m / 4) * Math.PI;
    for (const sgn of [1, -1]) {
      const rib = [];
      for (let k = -24; k <= 24; k++) {
        const z = (k / 24) * BOT_ZMAX, r = bottleRadius(z);
        rib.push(rotBottlePt([sgn * r * Math.cos(az), sgn * r * Math.sin(az), z], flipAngle, sc));
      }
      poly(a, rib, gray(0.22), 0.75);
    }
  }
  for (const z of [-0.96, -0.52, 0, 0.52, 0.96]) {
    const r = bottleRadius(z);
    const ring = Array.from({ length: 32 }, (_, i) => rotBottlePt([r * Math.cos((i / 32) * tau), r * Math.sin((i / 32) * tau), z], flipAngle, sc));
    poly(a, ring, z === 0 ? col(a, coral) : gray(0.16), z === 0 ? 1.5 : 0.65, true);
  }
}

function drawBottleVortex(a, mode) {
  // mode: 'swirl' | 'coupled' | 'glug'
  const period = 36, t = frame(a, period) + a.phase;
  const sc = 0.75;
  const isGlug = mode === 'glug';

  // Turns 0..29 drain top -> bottom; turns 30..35 perform smooth 180 deg hourglass turnover!
  const flipping = !isGlug && t >= 30;
  const flipAngle = flipping ? ease((t - 30) / 6) * Math.PI : 0;
  const rawDrain = clamp(t / 30, 0, 1);

  // Choked glug drains only ~34% in stalled staircase burps; swirling air-core drains 98% smoothly!
  const topFrac = isGlug
    ? 1.0 - 0.34 * (Math.floor(rawDrain * 6) / 6 + 0.16 * ease((rawDrain * 6) % 1))
    : 1.0 - 0.96 * ease(rawDrain);
  const botFrac = 1.0 - topFrac; // Exact volume conservation: topFrac + botFrac === 1.0!
  const zTop = heightForBottleFraction(topFrac);
  const zBot = -BOT_ZMAX + heightForBottleFraction(botFrac);

  drawBottleGlass(a, flipAngle, sc);

  if (!flipping) {
    // Top water surface / Rankine whirlpool funnel
    if (zTop > 0.04) {
      if (isGlug) {
        const rSurf = bottleRadius(zTop) * 0.94;
        const rim = Array.from({ length: 32 }, (_, i) => zUp([rSurf * Math.cos((i / 32) * tau), rSurf * Math.sin((i / 32) * tau), zTop], sc));
        poly(a, rim, col(a, blue), 1.4, true);
      } else {
        // 6 helical Rankine whirlpool streamlines + central hollow air-core funnel!
        for (let s = 0; s < 6; s++) {
          const az0 = (s / 6) * tau + t * 0.75;
          const stream = [];
          for (let k = 0; k <= 22; k++) {
            const u = k / 22;
            const z = zTop * (1 - u);
            const rOuter = bottleRadius(z) * 0.90;
            const rCore = BOT_THROAT * 0.62;
            const r = rCore + (rOuter - rCore) * ((1 - u) ** 0.72);
            const ang = az0 + u * 5.2;
            stream.push(zUp([r * Math.cos(ang), r * Math.sin(ang), z], sc));
          }
          poly(a, stream, col(a, s % 2 === 0 ? cyan : blue), 1.35);
        }
        // Falling Savart liquid bell in lower bottle (0 -> zBot) + rising central air-core helix
        for (let s = 0; s < 6; s++) {
          const az0 = (s / 6) * tau - t * 0.85;
          const bell = [];
          for (let k = 0; k <= 16; k++) {
            const u = k / 16, z = zBot * u;
            const bellR = Math.min(bottleRadius(z) * 0.82, BOT_THROAT * 0.78 + 0.26 * (u ** 0.72));
            const ang = az0 + u * 3.1;
            bell.push(zUp([bellR * Math.cos(ang), bellR * Math.sin(ang), z], sc));
          }
          poly(a, bell, col(a, jade), 1.15);
        }
        const airHelix = Array.from({ length: 28 }, (_, k) => {
          const u = k / 27, z = zBot * 0.65 + u * (zTop + 0.08 - zBot * 0.65), r = BOT_THROAT * 0.34, ang = u * 8.5 - t * 1.1;
          return zUp([r * Math.cos(ang), r * Math.sin(ang), z], sc);
        });
        poly(a, airHelix, col(a, ivory), 1.6);
      }
    }

    // Bottom pool surface ring
    if (botFrac > 0.03) {
      const rBot = bottleRadius(zBot) * 0.94;
      const pool = Array.from({ length: 32 }, (_, i) => zUp([rBot * Math.cos((i / 32) * tau), rBot * Math.sin((i / 32) * tau), zBot], sc));
      poly(a, pool, col(a, blue), 1.35, true);
    }

    // Choked glug burping air bubble vs Coupled triaxial null-point lightning bolt!
    if (isGlug) {
      const burp = (t * 0.85) % 1;
      const bZ = -0.10 + burp * (zTop * 0.82 + 0.10);
      const bR = 0.045 + 0.035 * Math.sin(burp * Math.PI);
      a.ring(zUp([0, 0, bZ], sc), bR * sc, col(a, ivory), 1.5);
      for (let d = 0; d < 3; d++) {
        const dropZ = zBot + (1 - ((t * 0.85 + d * 0.33) % 1)) * (-zBot);
        a.dot(zUp([0, 0, dropZ], sc), 2.5, col(a, cyan), true);
      }
    } else if (mode === 'coupled') {
      const bIdx = Math.floor(t) % 12;
      const leg = NULL_LEGS_0[bIdx];
      renderStrikePair(a, leg.inB, leg.outB, (t % 1), gold, ivory);
    }
  }

  if (isGlug) {
    a.caption('No spin (waist a → 0) · rising air and falling water meet head-on at zero and stall (' + Math.round(topFrac * 100) + '% held above)');
  } else if (mode === 'coupled') {
    a.caption(flipping
      ? 'Half-turn inversion · exchanging full and empty vessels to begin again'
      : 'Vortex and bolt · an open air core lets rising air ↑, falling water ↓, and lightning share zero');
  } else {
    a.caption(flipping
      ? 'Half-turn inversion · conserved volume exchanges upper and lower vessels across zero'
      : 'Two-vessel vortex · upper ' + Math.round(topFrac * 100) + '% + lower ' + Math.round(botFrac * 100) + '% = 100% · open core vents ↑ while bell drains ↓');
  }
}

function drawFluidLightningBottles(a, twoWay) {
  const period = 32, t = frame(a, period) + a.phase;
  const sc = 0.75;
  const flipping = !twoWay && t >= 26;
  const flipAngle = flipping ? ease((t - 26) / 6) * Math.PI : 0;

  // In twoWay mode, first half drains down (Savart curtain), second half rebounds up as a central waterspout!
  const drainingDown = twoWay ? (t < 16) : true;
  const phaseFrac = twoWay ? ((t % 16) / 16) : clamp(t / 26, 0, 1);
  const topFrac = drainingDown ? (1.0 - 0.92 * ease(phaseFrac)) : (0.08 + 0.92 * ease(phaseFrac));
  const zTop = heightForBottleFraction(topFrac);
  const zBot = -BOT_ZMAX + heightForBottleFraction(1.0 - topFrac);

  drawBottleGlass(a, flipAngle, sc);

  const nStreams = 14;
  for (let s = 0; s < nStreams; s++) {
    const az0 = (s / nStreams) * tau + t * (s % 2 === 0 ? 0.65 : 0.48);
    const pts = [];
    const steps = 26;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      if (flipping) {
        // Unbroken rotating-frame slosh throughout the 180° turnover (never blanks out during turns 26..31!)
        const flipU = (t - 26) / 6;
        const cosPhi = Math.cos(flipAngle), sinPhi = Math.sin(flipAngle);
        const zPoolStart = -BOT_ZMAX * 0.92 + 0.72 * u;
        const zPour = lerpNum(-BOT_ZMAX * 0.85, BOT_ZMAX * 0.65 * Math.max(0, flipU - 0.45) * 1.8, u);
        const z = cosPhi >= 0 ? zPoolStart : zPour;
        const wR = bottleRadius(z) * 0.92;
        const r = Math.abs(z) < 0.08 ? Math.min(wR, BOT_THROAT * 0.78) : wR * (0.30 + 0.64 * Math.abs(Math.cos(u * Math.PI * 2.0 + s * 0.45 - t * 0.7)));
        const ang = az0 + u * 4.8;
        const sloshY = -0.16 * sinPhi * Math.min(1, Math.abs(z) / 0.35);
        let x = r * Math.cos(ang);
        let y = r * Math.sin(ang) + sloshY;
        const rr = Math.hypot(x, y);
        if (rr > wR && rr > 1e-6) { x *= wR / rr; y *= wR / rr; }
        pts.push(rotBottlePt([x, y, z], flipAngle, sc));
      } else {
        const z = drainingDown
          ? lerpNum(Math.max(0.06, zTop), zBot, u)
          : lerpNum(Math.min(-0.06, zBot), Math.max(0.12, zTop + 0.14 * Math.sin(u * Math.PI)), u);
        const wR = bottleRadius(z) * 0.93;
        const bounce = Math.abs(Math.cos(u * Math.PI * 2.5 + s * 0.45 - t * 0.7));
        const rRaw = z >= 0 && !drainingDown
          ? wR * (0.14 + 0.78 * u * bounce)
          : z < 0 && !drainingDown
            ? Math.min(wR, BOT_THROAT * 0.85 + 0.08 * Math.abs(z) + 0.04 * bounce)
            : wR * (0.18 + 0.80 * bounce);
        const r = Math.min(wR, rRaw);
        const kink = Math.min(wR * 0.16, 0.025) * detHash(s * 97 + k * 13);
        const ang = az0 + (drainingDown ? 1 : -1) * u * 5.6;
        let x = r * Math.cos(ang) + kink;
        let y = r * Math.sin(ang) - kink;
        const rr = Math.hypot(x, y);
        if (rr > wR && rr > 1e-6) { x *= wR / rr; y *= wR / rr; }
        pts.push(zUp([x, y, z], sc));
      }
    }
    poly(a, pts, col(a, drainingDown ? (s % 3 === 0 ? ivory : cyan) : (s % 3 === 0 ? gold : cyan)), s % 3 === 0 ? 1.55 : 1.05);
  }
  a.dot(O, 4.0, col(a, drainingDown ? cyan : gold), true);

  a.caption(twoWay
    ? (drainingDown
      ? 'Two-way vortex · I. Swirling filaments rebound off the glass walls and drain through zero ↓'
      : 'Two-way vortex · II. A tight central spout climbs back through zero into an upper fountain ↑')
    : (flipping
      ? 'Half-turn of the vessel · gravity turns through 180° to renew the fall'
      : 'Fourteen filaments rebound off the curved walls and thread through zero'));
}

function lerpNum(a, b, t) { return a + (b - a) * t; }

// ============================================================================
// 5. 3D REVOLVED BERNOULLI LEMNISCATE (FIGURE-8 ∞) SERIES (6 BUTTON DRAFTS)
//    Exact stretched revolved Bernoulli surface (W = √2): (x² + z² + 2y²)² = 2A²(2y² − x² − z²)
// ============================================================================

const EIGHT_H = 1.12;
const EIGHT_W = Math.SQRT2;

export function eightZ(s) {
  const c = Math.cos(s);
  return (EIGHT_H * Math.sin(s)) / (1.0 + c * c);
}
export function eightWallRFromS(s) {
  const c = Math.cos(s);
  return (EIGHT_H * EIGHT_W * Math.abs(Math.sin(s) * c)) / (1.0 + c * c);
}
export function eightWallRAtZ(z) {
  const az = Math.abs(z);
  if (az >= EIGHT_H) return 0.0;
  const zt = az / EIGHT_H;
  const u = (4.0 * zt) / (1.0 + Math.sqrt(1.0 + 8.0 * zt * zt));
  return EIGHT_W * az * Math.sqrt(Math.max(0.0, 1.0 - u * u));
}
export function clampToEight([x, y, z]) {
  const cz = clamp(z, -EIGHT_H * 0.992, EIGHT_H * 0.992);
  const wR = eightWallRAtZ(cz) * 0.99;
  const r = Math.hypot(x, y);
  if (r > wR && r > 1e-7) return [(x * wR) / r, (y * wR) / r, cz];
  return [x, y, cz];
}

function drawEightShellGuide(a, sc = 0.78) {
  if (!a.flag('trails')) return;
  // 2 orthogonal figure-8 meridians + 4 latitude rings
  for (const az of [0, Math.PI / 2]) {
    const mer = Array.from({ length: 64 }, (_, i) => {
      const s = (i / 64) * tau, z = eightZ(s), r = eightWallRFromS(s) * (i < 32 ? 1 : -1);
      return zUp([r * Math.cos(az), r * Math.sin(az), z], sc);
    });
    poly(a, mer, gray(0.18), 0.7, true);
  }
  for (const s of [0.45, 0.95, Math.PI + 0.45, Math.PI + 0.95]) {
    const z = eightZ(s), r = eightWallRFromS(s);
    const ring = Array.from({ length: 28 }, (_, i) => zUp([r * Math.cos((i / 28) * tau), r * Math.sin((i / 28) * tau), z], sc));
    poly(a, ring, gray(0.15), 0.6, true);
  }
}

function smoothKink(seed, t, rate = 1.8) {
  return 0.74 * detHash(seed) + 0.26 * Math.sin(t * rate + seed * 3.17);
}

function ricochetRadius(s, nBounces, bPhase, rFloor) {
  const wR = eightWallRFromS(s);
  if (wR < 1e-6) return 0.0;
  const raw = (nBounces * s) / tau + bPhase;
  const q = 2.0 * (raw - Math.floor(raw)) - 1.0;
  return wR * (rFloor + (1.0 - rFloor) * (q * q));
}

function zenLatticePt(s, cfg, t, sc = 0.78) {
  const z = eightZ(s), wR = eightWallRFromS(s);
  const r = ricochetRadius(s, cfg.nBounces, cfg.bPhase, cfg.rFloor);
  const theta = cfg.az0 + t * cfg.precess + cfg.nTurns * (s - 0.38 * Math.sin(2.0 * s));
  let x = r * Math.cos(theta), y = r * Math.sin(theta);
  const kinkScale = Math.min(wR * 0.24, 0.036) * cfg.kinkAmp;
  if (kinkScale > 1e-5) {
    const st = s * 36.0, idx = Math.floor(st), f = st - idx;
    const sd0 = idx + cfg.id * 131, sd1 = sd0 + 1;
    x += (smoothKink(sd0, t, 1.5) * (1 - f) + smoothKink(sd1, t, 1.5) * f) * kinkScale;
    y += (smoothKink(sd0 + 503, t, 1.5) * (1 - f) + smoothKink(sd1 + 503, t, 1.5) * f) * kinkScale;
    const kz = (smoothKink(sd0 + 991, t, 1.5) * (1 - f) + smoothKink(sd1 + 991, t, 1.5) * f) * kinkScale * 0.45;
    return zUp(clampToEight([x, y, z + kz]), sc);
  }
  return zUp(clampToEight([x, y, z]), sc);
}

function buildLatticeLockedChain(sTail, sHead, cfg, t, sc = 0.78) {
  const GRID = 36.0;
  const pts = [zenLatticePt(sTail, cfg, t, sc)];
  const m0 = Math.floor(sTail * GRID) + 1, m1 = Math.ceil(sHead * GRID) - 1;
  for (let m = m0; m <= m1; m++) pts.push(zenLatticePt(m / GRID, cfg, t, sc));
  pts.push(zenLatticePt(sHead, cfg, t, sc));
  return pts;
}

// 5a. Fill & Empty Figure-8 Relaxation Oscillator (coherent wave packet empties +lobe 100% -> 0% into -lobe and back!)
function drawEightFillEmpty(a) {
  const period = 32, t = frame(a, period) + a.phase;
  const sCenter = (t / period) * tau;
  const sc = 0.78;
  drawEightShellGuide(a, sc);

  let posCount = 0;
  for (let i = 0; i < 24; i++) {
    const cfg = {
      id: 40 + i,
      az0: (i / 24) * tau,
      nTurns: i % 2 === 0 ? 5.0 : -5.0,
      nBounces: 10,
      bPhase: (i * 0.17) % 1,
      rFloor: 0.20 + (i % 3) * 0.08,
      precess: 0.35,
      kinkAmp: 0.9,
    };
    // Coherent wave-packet pulse (width +-0.32 rad) so one lobe visibly empties while the opposite lobe fills!
    const off = ((i / 24) - 0.5) * 0.64;
    const sMid = sCenter + off;
    const sH = sMid + 0.36, sT = sMid - 0.36;
    const pts = buildLatticeLockedChain(sT, sH, cfg, t * 0.25, sc);
    const inPos = Math.sin(sMid) >= 0;
    if (inPos) posCount++;
    poly(a, pts, col(a, inPos ? cyan : gold), i % 4 === 0 ? 1.55 : 0.95);
    if (i % 4 === 0) a.dot(pts.at(-1), 2.4, col(a, ivory), true);
  }
  const posPct = Math.round((posCount / 24) * 100);
  // Live lobe-occupancy meniscus rings showing +lobe vs -lobe fill level!
  for (const [sgn, frac, cRing] of [[1, posCount / 24, cyan], [-1, 1 - posCount / 24, gold]]) {
    if (frac > 0.04) {
      const zM = sgn * EIGHT_H * (0.12 + 0.78 * frac);
      const rM = eightWallRAtZ(zM) * 0.96;
      if (rM > 0.02) {
        const ring = Array.from({ length: 28 }, (_, k) => zUp([rM * Math.cos((k / 28) * tau), rM * Math.sin((k / 28) * tau), zM], sc));
        poly(a, ring, col(a, cRing), 1.35, true);
      }
    }
  }
  a.dot(O, 4.0, col(a, coral), true);
  a.caption('Travelling pulse · upper lobe ' + posPct + '% / lower lobe ' + (100 - posPct) + '% · one lobe of ∞ empties into the other across zero');
}

// 5b. Pure Zen Bolt (Mode 1 of zen_figure_eight_lightning.html)
const PURE_ZEN_CFG = { id: 777, az0: 0.3, nTurns: 6.0, nBounces: 12, bPhase: 0.0, rFloor: 0.22, precess: 0.22, kinkAmp: 1.15 };

function drawZenPureBolt(a) {
  const period = 32, t = frame(a, period) + a.phase;
  const sHead = (t / period) * tau * 2;
  const sTail = sHead - 2.35;
  drawEightShellGuide(a);
  const pts = buildLatticeLockedChain(sTail, sHead, PURE_ZEN_CFG, t * 0.3);
  poly(a, pts, col(a, Math.sin(sHead) >= 0 ? cyan : gold), 2.1);
  a.dot(pts.at(-1), 4.4, col(a, ivory), true);
  a.dot(O, Math.abs(Math.sin(sHead)) < 0.22 ? 5.2 : 3.2, col(a, coral), Math.abs(Math.sin(sHead)) < 0.22);
  a.caption('Single bolt on ∞ · fixed 1/36-radian stations rebound off the curved wall and thread zero at every half-turn');
}

// 5c. Zen Branched C^infinity Lightning (Mode 2 of zen_figure_eight_lightning.html)
function buildSmoothSpanEight(A, B, seed, t, depth = 3) {
  const dir = sub3(B, A), len = Math.hypot(dir[0], dir[1], dir[2]);
  if (len < 1e-5) return [A, B];
  const dHat = norm3(dir), ref = Math.abs(dHat[2]) < 0.85 ? [0, 0, 1] : [1, 0, 0];
  const u = norm3(cross3(dHat, ref)), v = norm3(cross3(dHat, u));
  let pts = [A, B];
  for (let lv = 0; lv < depth; lv++) {
    const nxt = [pts[0]], amp = len * 0.24 * (0.54 ** lv);
    for (let i = 0; i < pts.length - 1; i++) {
      const mid = lerp3(pts[i], pts[i + 1], 0.5);
      const pinch = Math.min(1, Math.hypot(mid[0], mid[1], mid[2]) / 0.14);
      const n1 = smoothKink(seed + lv * 103 + i * 19, t, 1.8);
      const n2 = smoothKink(seed + lv * 227 + i * 37, t, 2.0);
      nxt.push(clampToEight(add3(mid, add3(mul3(u, n1 * amp * pinch), mul3(v, n2 * amp * pinch)))), pts[i + 1]);
    }
    pts = nxt;
  }
  return pts;
}

function fixedEightKnot(m, t) {
  if (m % 6 === 0) return [0, 0, 0]; // Exact (0,0,0) null crossing every 6 knots (s = k * pi)!
  const s = m * (Math.PI / 6);
  const z = eightZ(s), wR = eightWallRFromS(s);
  const hitWall = m % 2 === 1;
  const r = wR * (hitWall ? 0.95 : 0.42);
  const th = m * 1.08 + t * 0.15;
  return clampToEight([r * Math.cos(th), r * Math.sin(th), z]);
}

function drawZenBranchedEight(a) {
  const period = 24, t = frame(a, period) + a.phase;
  const sc = 0.78;
  drawEightShellGuide(a, sc);
  const headM = (t / period) * 12 + 6;
  const tailM = headM - 5.2;
  const mMin = Math.floor(tailM), mMax = Math.floor(headM);

  for (let m = mMin; m <= mMax; m++) {
    const pA = fixedEightKnot(m, t * 0.3), pB = fixedEightKnot(m + 1, t * 0.3);
    const span = buildSmoothSpanEight(pA, pB, 300 + m * 41, t * 0.35, 3).map(p => zUp(p, sc));
    const f0 = clamp(tailM - m, 0, 1), f1 = clamp(headM - m, 0, 1);
    const tip = partialPoly(a, span, f0, f1, col(a, pB[2] >= 0 ? cyan : gold), 2.0);
    if (tip && m === mMax) a.dot(tip, 4.2, col(a, ivory), true);

    // Progressive root-to-tip dendritic branch + curved glass-skating corona feet!
    if (m % 6 !== 0 && f1 > 0.25) {
      const bGrow = clamp((headM - m - 0.2) / 1.4, 0, 1) * (1 - clamp((tailM - m) / 1.2, 0, 1));
      if (bGrow > 0.05) {
        const az = Math.atan2(pB[1], pB[0]) + (detHash(m * 17) >= 0 ? 0.65 : -0.65);
        const zBr = clamp(pB[2] + 0.16 * Math.sign(pB[2] || 1), -EIGHT_H * 0.96, EIGHT_H * 0.96);
        const wR = eightWallRAtZ(zBr) * 0.98;
        const bTip = [wR * Math.cos(az), wR * Math.sin(az), zBr];
        const bPts = buildSmoothSpanEight(pB, bTip, 900 + m * 59, t * 0.35, 2).map(p => zUp(p, sc));
        partialPoly(a, bPts, 0, bGrow, col(a, pB[2] >= 0 ? blue : gold), 1.15);
        if (bGrow > 0.65 && wR > 0.08) {
          for (const sp of [-1, 1]) {
            const footAz = az + sp * 0.48 * ((bGrow - 0.65) / 0.35);
            const fPt = zUp([wR * Math.cos(footAz), wR * Math.sin(footAz), zBr], sc);
            a.line(bPts.at(-1), fPt, col(a, ivory), 0.95);
          }
        }
      }
    }
  }
  a.dot(O, 4.0, col(a, coral), true);
  a.caption('Branched ∞ · forks grow from root to tip and skate tangentially where they meet the curved boundary');
}

// 5d. Tesla Coil Plasma-Globe Tendrils (Mode 3 of zen_figure_eight_lightning.html)
function drawZenTeslaEight(a) {
  const period = 24, t = frame(a, period) + a.phase;
  const sc = 0.78;
  drawEightShellGuide(a, sc);
  // 10 living plasma tendrils (5 in +Y lobe spinning CW, 5 in -Y lobe spinning CCW) anchored permanently at (0,0,0)!
  for (let lobe = 0; lobe < 2; lobe++) {
    const sgn = lobe === 0 ? 1 : -1;
    for (let k = 0; k < 5; k++) {
      const sWall = (lobe === 0 ? 0 : Math.PI) + 0.42 + (k / 5) * 2.15;
      const z = eightZ(sWall), wR = eightWallRFromS(sWall) * 0.985;
      const az = (k / 5) * tau + sgn * t * 0.28;
      const anchor = [wR * Math.cos(az), wR * Math.sin(az), z];
      const tendril = buildSmoothSpanEight([0, 0, 0], anchor, 1200 + lobe * 97 + k * 31, t * 0.45, 3).map(p => zUp(p, sc));
      poly(a, tendril, col(a, sgn > 0 ? cyan : gold), 1.65);
      // Bifurcating delta-corona feet skating the unseen curved glass bulb!
      for (const sp of [-1, 1]) {
        const fAz = az + sp * 0.38;
        const zF = clamp(z + sp * 0.08, -EIGHT_H * 0.98, EIGHT_H * 0.98);
        const rF = eightWallRAtZ(zF) * 0.985;
        const foot = zUp([rF * Math.cos(fAz), rF * Math.sin(fAz), zF], sc);
        a.line(tendril.at(-1), foot, col(a, violet), 1.1);
        a.dot(foot, 2.0, col(a, ivory), true);
      }
    }
  }
  a.dot(O, 5.2, col(a, ivory), true);
  a.caption('Star on ∞ · ten counter-turning tendrils stay rooted at zero, five in each lobe');
}

// 5e. 26-Stream Standing Flow (Mode 4 of zen_figure_eight_lightning.html)
const STANDING_CFGS = Array.from({ length: 26 }, (_, i) => ({
  id: 200 + i,
  az0: (i / 26) * tau,
  sOff: (i / 26) * tau,
  nTurns: i % 2 === 0 ? 6.0 : -6.0,
  nBounces: 12,
  bPhase: (i * 0.29) % 1.0,
  rFloor: 0.28 + (i % 4) * 0.09,
  precess: i % 2 === 0 ? 0.24 : -0.24,
  kinkAmp: 0.85,
}));

function drawZenStandingFlow(a) {
  const period = 26, t = frame(a, period) + a.phase;
  const sBase = (t / period) * tau;
  drawEightShellGuide(a);
  for (let i = 0; i < STANDING_CFGS.length; i++) {
    const cfg = STANDING_CFGS[i];
    const sH = sBase + cfg.sOff + 0.42, sT = sBase + cfg.sOff - 0.42;
    const pts = buildLatticeLockedChain(sT, sH, cfg, t * 0.25);
    poly(a, pts, col(a, i % 2 === 0 ? cyan : gold), 1.15);
    a.dot(pts.at(-1), 1.9, col(a, i % 2 === 0 ? cyan : gold), true);
  }
  a.dot(O, 4.2, col(a, coral), true);
  a.caption('Standing balance (L_y = 0) · twenty-six counter-turning streams hold both lobes of ∞ half full across zero');
}

// 5f. Evoked Containerless Integer-Shell Pathhome (evoked_figure_eight_pathhome.html Mode 1)
// Exact quartic surface (x² + y² + 2z²)² = 2A²(2z² − x² − y²) across earned dyadic radii A ∈ {0, 1, 2, 4, 8, 16}!
const EVOKED_SCALES = [0, 1, 2, 4, 8, 16];
export const EVOKED_INT_SHELLS = EVOKED_SCALES.map(A => {
  if (A === 0) return { A: 0, pts: [[0, 0, 0]], tour: [[0, 0, 0]] };
  const pos = [], neg = [];
  for (let x = -A; x <= A; x++) {
    for (let y = -A; y <= A; y++) {
      for (let z = -A; z <= A; z++) {
        const r2 = x * x + y * y;
        const cone = 2 * z * z - r2;
        if (cone <= 0) continue;
        const lhs = r2 + 2 * z * z;
        const aEff = lhs / Math.sqrt(2 * cone);
        if (Math.abs(aEff - A) <= 0.48) (z > 0 ? pos : neg).push([x, y, z]);
      }
    }
  }
  const nnOrder = arr => {
    if (!arr.length) return [];
    const used = new Uint8Array(arr.length);
    let cur = 0, best0 = Infinity;
    arr.forEach((p, i) => { const d = p[0] ** 2 + p[1] ** 2 + p[2] ** 2; if (d < best0) { best0 = d; cur = i; } });
    const out = [arr[cur]]; used[cur] = 1;
    for (let step = 1; step < arr.length; step++) {
      const p = arr[cur]; let nxt = 0, best = Infinity;
      for (let j = 0; j < arr.length; j++) {
        if (used[j]) continue;
        const q = arr[j], d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
        if (d < best) { best = d; nxt = j; }
      }
      used[nxt] = 1; cur = nxt; out.push(arr[cur]);
    }
    return out;
  };
  const pOrd = nnOrder(pos), nOrd = nnOrder(neg);
  return { A, pts: [...pOrd, ...nOrd], tour: [[0, 0, 0], ...pOrd, [0, 0, 0], ...nOrd, [0, 0, 0]] };
});

function drawEvokedEightPathhome(a) {
  // Zero container lines drawn! Exact Z^3 dyadic shells A = 0, 1, 2, 4, 8, 16 (6 shells x 9 turns = 54 turns + 10-turn return home = 64 turns)
  const period = 64, n = frame(a, period);
  const inReturn = n >= 54;
  const k = inReturn ? 6 : Math.floor(n / 9);
  const ph = inReturn ? ((n - 54 + a.phase) / 10) : (((n % 9) + a.phase) / 9);
  const activeIdx = Math.min(k, 5);
  const prevA = activeIdx > 0 ? Math.max(1, EVOKED_INT_SHELLS[activeIdx - 1].A) : 1;
  const curA = Math.max(1, EVOKED_INT_SHELLS[activeIdx].A);
  const camA = a.flag('camera') ? (inReturn ? 16 : lerpNum(prevA, curA, ease(clamp(ph * 3.2, 0, 1)))) : 16;
  const sc = 0.84 / camA;

  for (let j = 0; j <= activeIdx; j++) {
    const sh = EVOKED_INT_SHELLS[j];
    const fold = inReturn ? 1 - ease(ph) : 1;
    const spin = inReturn ? ease(ph) * tau : 0;
    const mapPt = p => rotY3(zUp(p, sc * fold), spin);
    const pts = sh.pts.map(mapPt);
    const lim = j === k ? Math.max(1, Math.floor(ph * sh.tour.length)) : sh.tour.length;
    pts.forEach(p => a.dot(p, j === k ? 2.2 : 1.35, col(a, p[1] >= 0 ? cyan : gold), j <= k));
    if (a.flag('trails') && (j === k || inReturn)) {
      const tourPts = sh.tour.slice(0, j === k ? lim + 1 : Math.max(2, Math.floor((1 - ph) * sh.tour.length))).map(mapPt);
      poly(a, tourPts, col(a, j % 2 === 0 ? cyan : gold), j === k ? 1.45 : 0.85);
      if (tourPts.length) a.dot(tourPts.at(-1), 4.2, col(a, ivory), true);
    }
  }
  a.dot(O, inReturn ? 4.2 + 2.5 * ph : 3.2, col(a, coral), true);
  a.caption(inReturn
    ? 'Carry overflow · all six figure-eight integer shells (907 points) fold back into zero'
    : 'Unwalled Z³ lemniscate (x²+z²+2y²)² ≈ 2·' + EVOKED_INT_SHELLS[activeIdx].A + '²(2y²−x²−z²) · scale A = ' + EVOKED_INT_SHELLS[activeIdx].A + ' (' + EVOKED_INT_SHELLS[activeIdx].pts.length + ' integer points)');
}

// ============================================================================
// 6. EARNED 2^k BINARY-CARRY CUBE EMERGENCE (null_point_anthology.html Study IV)
//    {(0,0,0)} (1) -> {±1}^3 (8) -> {±1,±3}^3 (64) -> {±1..±7}^3 (512) -> Swirl Home
//    Camera scale doubles ONLY when the 3-bit, 6-bit, or 9-bit Morton register overflows!
// ============================================================================

export function mortonOddCubePoint(idx, bitsPerAxis) {
  let ix = 0, iy = 0, iz = 0;
  for (let b = 0; b < bitsPerAxis; b++) {
    ix |= ((idx >> (3 * b)) & 1) << b;
    iz |= ((idx >> (3 * b + 1)) & 1) << b;
    iy |= ((idx >> (3 * b + 2)) & 1) << b;
  }
  const half = (1 << bitsPerAxis) - 1;
  return [2 * ix - half, 2 * iy - half, 2 * iz - half];
}

const EARNED_PTS_8   = Array.from({ length: 8 }, (_, i) => mortonOddCubePoint(i, 1));
const EARNED_PTS_64  = Array.from({ length: 64 }, (_, i) => mortonOddCubePoint(i, 2));
const EARNED_PTS_512 = Array.from({ length: 512 }, (_, i) => mortonOddCubePoint(i, 3));

function earnedCarryWordAt(turn) {
  const n = ((turn % 64) + 64) % 64;
  if (n < 2) return '0';
  if (n < 10) return (n - 2).toString(2).padStart(3, '0');
  if (n < 26) return Math.min(63, (n - 10) * 4 + 3).toString(2).padStart(6, '0');
  if (n < 54) return Math.min(511, Math.floor(((n - 26 + 1) / 28) * 512) - 1).toString(2).padStart(9, '0');
  return '000000000';
}

function drawEarnedCarryCubes(a) {
  const period = 64, n = frame(a, period), t = n + a.phase;
  if (n < 2) {
    a.dot(O, 5.2, col(a, coral), true);
    a.caption('Scale 0 · {(0,0,0)} · one point waiting for the first three-place count');
    return;
  }

  // Turn 2..9: 3-bit {+-1}^3 (8 pts, maxCoord = 1)
  // Turn 10..25: 111_2 + 1 = 1000_2 OVERFLOW earns pullback to 6-bit {+-1,+-3}^3 (64 pts, maxCoord = 3)!
  // Turn 26..53: 111111_2 + 1 = 1000000_2 OVERFLOW earns pullback to 9-bit {+-1..+-7}^3 (512 pts, maxCoord = 7)!
  // Turn 54..63: 111111111_2 + 1 OVERFLOW swirls all 512 points back into (0,0,0)!
  if (n >= 54) {
    const u = clamp((t - 54) / 10, 0, 1), fold = 1 - ease(u), spin = ease(u) * tau * 0.85;
    const sc = (0.76 / 7) * fold;
    for (let i = 0; i < 512; i++) {
      const p = rotY3(mul3(EARNED_PTS_512[i], sc), spin + (i % 8) * 0.08 * u);
      a.dot(p, 1.35, col(a, i >= 256 ? cyan : gold), true);
    }
    a.dot(O, 4.4 + 2.6 * ease(u), col(a, coral), true);
    a.caption('Nine-place carry 111111111₂ + 1 · all 512 unwalled corners return to zero');
    return;
  }

  const gen = n < 10 ? 1 : n < 26 ? 2 : 3;
  const pts = gen === 1 ? EARNED_PTS_8 : gen === 2 ? EARNED_PTS_64 : EARNED_PTS_512;
  const prevMax = gen === 1 ? 1 : gen === 2 ? 1 : 3;
  const targetMax = gen === 1 ? 1 : gen === 2 ? 3 : 7;
  const genProgress = gen === 1 ? (t - 2) / 8 : gen === 2 ? (t - 10) / 16 : (t - 26) / 28;
  // Scale ONLY transitions during the first 1.2 turns right after the 111+1 or 111111+1 carry overflow!
  const pullProgress = gen === 1 ? 1 : ease(clamp((t - (gen === 2 ? 10 : 26)) / 1.25, 0, 1));
  const maxC = a.flag('camera') ? lerpNum(prevMax, targetMax, pullProgress) : 7;
  const sc = 0.76 / maxC;

  const activeCount = clamp(Math.floor(genProgress * pts.length) + 1, 1, pts.length);
  const curIdx = activeCount - 1;

  // Faint completed inner generation sub-centers (8 or 64) showing nested 8 -> 1 condensation
  if (gen >= 2) {
    EARNED_PTS_8.forEach(p => a.dot(mul3(p, sc), 2.1, gray(0.32), true));
  }
  if (gen === 3) {
    for (let i = 0; i < 64; i += 2) a.dot(mul3(EARNED_PTS_64[i], sc), 1.4, gray(0.22), true);
  }

  // Draw active generation lattice points (zero container box lines!)
  const stride = gen === 3 ? 1 : 1;
  for (let i = 0; i < activeCount; i += stride) {
    const p = mul3(pts[i], sc);
    const isUpper = i >= (pts.length >> 1);
    const rDot = i === curIdx ? 4.2 : gen === 1 ? 3.2 : gen === 2 ? 2.2 : 1.35;
    a.dot(p, rDot, col(a, i === curIdx ? ivory : isUpper ? cyan : gold), true);
  }

  // Morton Z-order carry trail window + antipodal null-point lightning strike on mid-register carry (011..1 -> 100..0)!
  if (a.flag('trails') && activeCount > 1) {
    const win = gen === 1 ? 8 : gen === 2 ? 20 : 36;
    const i0 = Math.max(1, activeCount - win);
    const midCarry = pts.length >> 1; // 4, 32, or 256!
    for (let i = i0; i < activeCount; i++) {
      const pA = mul3(pts[i - 1], sc), pB = mul3(pts[i], sc);
      if (i === midCarry) {
        const boltIn = buildDetBolt(pA, O, 1400 + gen * 31, 0.16, 3);
        const boltOut = buildDetBolt(O, pB, 1500 + gen * 31, 0.16, 3);
        poly(a, boltIn.main, col(a, coral), 2.1);
        poly(a, boltOut.main, col(a, ivory), 2.2);
      } else {
        const isOctantCarry = (i & 7) === 0;
        a.line(pA, pB, col(a, isOctantCarry ? coral : (i >= midCarry ? cyan : gold)), isOctantCarry ? 1.5 : 0.95);
      }
    }
  }

  const midCarry = pts.length >> 1;
  const atNullCarry = Math.abs(curIdx - midCarry) <= (gen === 3 ? 8 : gen === 2 ? 2 : 0);
  a.dot(O, atNullCarry ? 5.4 : 3.2, col(a, atNullCarry ? ivory : coral), atNullCarry);

  const bits = gen * 3;
  const binStr = curIdx.toString(2).padStart(bits, '0');
  const overflowNote = pullProgress < 0.98
    ? (gen === 2 ? 'Carry 111₂ + 1 = 1000₂ earns the next scale → {±1,±3}³ (64 points)' : 'Carry 111111₂ + 1 = 1000000₂ earns the next scale → {±1..±7}³ (512 points)')
    : 'Unwalled {±1..' + targetMax + '}³ · word ' + binStr + ' (' + activeCount + ' of ' + pts.length + ') · scale holds until ' + '1'.repeat(bits) + '₂ + 1';
  a.caption(overflowNote);
}

// ============================================================================
// 7. SMOKED-QUARTZ FLUID-PLASMA ENGINE (5 PRAISED STUDIES FROM fluid_lightning_tornado.html & webgl_crt_plasma_vortex.html)
//    Real 2-substep Newtonian Lagrangian fluid-plasma filaments (zero floating polygon debris,
//    exact z = 0 throat-pinch threading, and live rotating-frame gravity g(phi) = (0, -g sin phi, -g cos phi))
// ============================================================================

const PLASMA_ZMAX = 1.14;
const PLASMA_THROAT = 0.054;
const PLASMA_CHAINS = 168;
const PLASMA_NODES = 18;

export function plasmaRadiusForKind(kind, z) {
  const az = Math.min(PLASMA_ZMAX, Math.abs(z));
  if (kind === 'galaxy') {
    const saucer = (Math.tanh(az / 0.34) ** 1.15) * (1.0 - 0.32 * ((az / PLASMA_ZMAX) ** 2.4));
    return PLASMA_THROAT + 0.86 * saucer;
  }
  if (kind === 'cone') {
    return PLASMA_THROAT * 0.85 + 0.57 * az;
  }
  const shoulder = Math.tanh(az / 0.36) ** 1.12;
  const cap = 1.0 - 0.12 * ((az / PLASMA_ZMAX) ** 5);
  return PLASMA_THROAT + 0.61 * shoulder * cap;
}

function plasmaCollideWall(kind, x, y, z, vx, vy, throatMask, swirlGain = 1.25) {
  let bounced = false;
  if (kind === 'tetra') {
    const rIn = PLASMA_THROAT * 0.52 + 0.365 * Math.abs(z);
    const rot0 = z >= 0 ? 0.0 : Math.PI;
    for (let side = 0; side < 3; side++) {
      const angN = rot0 + (side * tau) / 3;
      const nx = Math.cos(angN), ny = Math.sin(angN);
      const dot = x * nx + y * ny;
      if (dot > rIn) {
        x -= (dot - rIn) * nx;
        y -= (dot - rIn) * ny;
        const vn = vx * nx + vy * ny;
        if (vn > 0) {
          const e = 0.76 * throatMask;
          const kick = Math.max(vn * (1.0 + e), 1.20 * swirlGain * throatMask);
          vx -= kick * nx;
          vy -= kick * ny;
          if (throatMask > 0.3) bounced = true;
        }
      }
    }
    const rMax = 1.98 * rIn, rCur = Math.hypot(x, y);
    if (rCur > rMax && rCur > 1e-5) { x *= rMax / rCur; y *= rMax / rCur; }
    return [x, y, vx, vy, bounced];
  }

  const wR = plasmaRadiusForKind(kind, z) * 0.94;
  const rN = Math.hypot(x, y);
  if (rN >= wR && rN > 1e-5) {
    const nx = x / rN, ny = y / rN;
    x = nx * wR;
    y = ny * wR;
    const vn = vx * nx + vy * ny;
    if (vn > 0) {
      const isGal = kind === 'galaxy';
      const e = (isGal ? 0.45 : 0.76) * throatMask;
      const kick = Math.max(vn * (1.0 + e), (isGal ? 0.62 : 1.18) * swirlGain * throatMask);
      vx -= kick * nx;
      vy -= kick * ny;
      if (throatMask > 0.3) bounced = true;
    }
  }
  return [x, y, vx, vy, bounced];
}

function plasmaCurlEddy(x, y, z, t) {
  const k = 6.8, w1 = t * 2.6, w2 = t * 4.1;
  return [
    -Math.sin(k * x + w1) * Math.sin(k * y - w2) - Math.cos(k * z + w1) * Math.cos(k * x - w2),
    -Math.sin(k * y + w1) * Math.sin(k * z - w2) - Math.cos(k * x + w1) * Math.cos(k * y - w2),
    -Math.sin(k * z + w1) * Math.sin(k * x - w2) - Math.cos(k * y + w1) * Math.cos(k * z - w2),
  ];
}

function plasmaSloshSurfaceZ(x, y, baseZ, t, swirlGain = 1.25) {
  const r = Math.hypot(x, y);
  const dish = 0.12 * swirlGain * ((r / 0.60) ** 2) - 0.04 * swirlGain;
  const wave = 0.045 * swirlGain * ((x * Math.cos(t * 4.6) + y * Math.sin(t * 4.6)) / 0.60);
  return baseZ + dish + wave;
}

// 3D Fresnel Smoked-Quartz Vertex/Normal Meshes (cached Float32Array [x, y, z, nx, ny, nz])
const PLASMA_MESH_CACHE = new Map();

function getPlasmaShellMesh(kind) {
  if (PLASMA_MESH_CACHE.has(kind)) return PLASMA_MESH_CACHE.get(kind);
  const arr = [];

  if (kind === 'tetra') {
    // Subdivided bevel-cut point-reflected dual regular tetrahedra (T_+ = -T_-):
    // Optically flat simplex interior + smooth dihedral crystal edge bevels at 120° corners!
    const pushV = (p, n) => {
      const nl = Math.hypot(n[0], n[1], n[2]) || 1;
      arr.push(p[0], p[1], p[2], n[0] / nl, n[1] / nl, n[2] / nl);
    };
    const faceNormal = (A, B, C, inside) => {
      const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
      const vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      const cx = (A[0] + B[0] + C[0]) / 3 - inside[0];
      const cy = (A[1] + B[1] + C[1]) / 3 - inside[1];
      const cz = (A[2] + B[2] + C[2]) / 3 - inside[2];
      return (nx * cx + ny * cy + nz * cz < 0) ? [-nx, -ny, -nz, true] : [nx, ny, nz, false];
    };

    for (const sg of [1, -1]) {
      const rot0 = (sg > 0 ? 0.0 : Math.PI) + Math.PI / 3;
      const rTip = 2.0 * (PLASMA_THROAT * 0.55);
      const rBase = 2.0 * (PLASMA_THROAT * 0.55 + 0.37 * PLASMA_ZMAX);
      const tipV = [0, 1, 2].map(k => [rTip * Math.cos(rot0 + (k * tau) / 3), rTip * Math.sin(rot0 + (k * tau) / 3), 0]);
      const baseV = [0, 1, 2].map(k => [rBase * Math.cos(rot0 + (k * tau) / 3), rBase * Math.sin(rot0 + (k * tau) / 3), sg * PLASMA_ZMAX]);
      const inside = [0, 0, sg * PLASMA_ZMAX * 0.5];

      const sideN = [0, 1, 2].map(k => faceNormal(tipV[k], baseV[k], baseV[(k + 1) % 3], inside));
      const capN = [0, 0, sg];

      const NU = 10, NV = 12;
      for (let k = 0; k < 3; k++) {
        const kn = (k + 1) % 3, kp = (k + 2) % 3;
        const [fnx, fny, fnz, flip] = sideN[k];
        const nPrev = sideN[kp], nNext = sideN[kn];
        const edgeL = norm3([fnx + nPrev[0], fny + nPrev[1], fnz + nPrev[2]]);
        const edgeR = norm3([fnx + nNext[0], fny + nNext[1], fnz + nNext[2]]);
        const edgeCap = norm3([fnx + capN[0] * 0.85, fny + capN[1] * 0.85, fnz + capN[2] * 0.85]);

        const evalSide = (u, v) => {
          const topP = lerp3(tipV[k], tipV[kn], u);
          const botP = lerp3(baseV[k], baseV[kn], u);
          const P = lerp3(topP, botP, v);
          const wL = ease(clamp((0.17 - u) / 0.17, 0, 1)) * 0.52;
          const wR = ease(clamp((u - 0.83) / 0.17, 0, 1)) * 0.52;
          const wC = ease(clamp((v - 0.86) / 0.14, 0, 1)) * 0.45;
          const wF = Math.max(0.1, 1 - wL - wR - wC);
          const N = [
            fnx * wF + edgeL[0] * wL + edgeR[0] * wR + edgeCap[0] * wC,
            fny * wF + edgeL[1] * wL + edgeR[1] * wR + edgeCap[1] * wC,
            fnz * wF + edgeL[2] * wL + edgeR[2] * wR + edgeCap[2] * wC,
          ];
          return [P, N];
        };

        for (let iv = 0; iv < NV; iv++) {
          const v0 = iv / NV, v1 = (iv + 1) / NV;
          for (let iu = 0; iu < NU; iu++) {
            const u0 = iu / NU, u1 = (iu + 1) / NU;
            const [p00, n00] = evalSide(u0, v0), [p10, n10] = evalSide(u1, v0);
            const [p11, n11] = evalSide(u1, v1), [p01, n01] = evalSide(u0, v1);
            if (flip) {
              pushV(p00, n00); pushV(p11, n11); pushV(p10, n10);
              pushV(p00, n00); pushV(p01, n01); pushV(p11, n11);
            } else {
              pushV(p00, n00); pushV(p10, n10); pushV(p11, n11);
              pushV(p00, n00); pushV(p11, n11); pushV(p01, n01);
            }
          }
        }
      }

      // Base cap triangle with beveled rim normal
      const [, , , capFlip] = faceNormal(baseV[0], baseV[1], baseV[2], inside);
      const emitCapTri = (A, B, C) => {
        const capNrm = P => {
          const rl = Math.hypot(P[0], P[1]) || 1;
          const rim = ease(clamp((rl - rBase * 0.36) / (rBase * 0.64), 0, 1)) * 0.36;
          return [ (P[0] / rl) * rim, (P[1] / rl) * rim, sg * (1 - rim * 0.4) ];
        };
        if (capFlip) {
          pushV(A, capNrm(A)); pushV(C, capNrm(C)); pushV(B, capNrm(B));
        } else {
          pushV(A, capNrm(A)); pushV(B, capNrm(B)); pushV(C, capNrm(C));
        }
      };
      const centerCap = [0, 0, sg * PLASMA_ZMAX];
      for (let k = 0; k < 3; k++) {
        const kn = (k + 1) % 3;
        const m0 = lerp3(centerCap, baseV[k], 0.55), m1 = lerp3(centerCap, baseV[kn], 0.55);
        emitCapTri(centerCap, m0, m1);
        emitCapTri(m0, baseV[k], baseV[kn]);
        emitCapTri(m0, baseV[kn], m1);
      }
    }
  } else {
    const NZ = 42, NA = 36;
    const radFn = z => plasmaRadiusForKind(kind, z);
    for (let iz = 0; iz < NZ; iz++) {
      const z0 = -PLASMA_ZMAX + (iz / NZ) * (2 * PLASMA_ZMAX);
      const z1 = -PLASMA_ZMAX + ((iz + 1) / NZ) * (2 * PLASMA_ZMAX);
      const r0 = radFn(z0), r1 = radFn(z1);
      const dr0 = (radFn(z0 + 0.01) - radFn(z0 - 0.01)) / 0.02;
      const dr1 = (radFn(z1 + 0.01) - radFn(z1 - 0.01)) / 0.02;
      for (let ia = 0; ia < NA; ia++) {
        const a0 = (ia / NA) * tau, a1 = ((ia + 1) / NA) * tau;
        const vtx = (r, z, dr, ang) => {
          const ca = Math.cos(ang), sa = Math.sin(ang), nl = Math.hypot(1, dr);
          return [r * ca, r * sa, z, ca / nl, sa / nl, -dr / nl];
        };
        const p00 = vtx(r0, z0, dr0, a0), p10 = vtx(r0, z0, dr0, a1);
        const p01 = vtx(r1, z1, dr1, a0), p11 = vtx(r1, z1, dr1, a1);
        arr.push(...p00, ...p10, ...p11, ...p00, ...p11, ...p01);
      }
    }
  }

  const out = new Float32Array(arr);
  PLASMA_MESH_CACHE.set(kind, out);
  return out;
}

function createPlasmaState(kind, swirlGain = 1.25) {
  const isGalaxy = kind === 'galaxy';
  const chains = Array.from({ length: PLASMA_CHAINS }, (_, i) => {
    const z0 = 0.08 + (PLASMA_ZMAX - 0.16) * ((i + 0.5) / PLASMA_CHAINS);
    const maxR = kind === 'tetra' ? (0.35 * z0) : (plasmaRadiusForKind(kind, z0) * 0.90);
    const r0 = 0.07 + Math.sqrt(((i * 0.618034) % 1)) * Math.max(0.04, maxR - 0.07);
    const a0 = i * 2.39996;
    const vt0 = 3.1 * swirlGain;
    const c = {
      x: new Float32Array(PLASMA_NODES), y: new Float32Array(PLASMA_NODES), z: new Float32Array(PLASMA_NODES),
      vx: new Float32Array(PLASMA_NODES), vy: new Float32Array(PLASMA_NODES), vz: new Float32Array(PLASMA_NODES),
      flash: 0.15,
      seed: i * 13.7 + 1.1,
    };
    for (let j = 0; j < PLASMA_NODES; j++) {
      const ang = a0 - j * (isGalaxy ? 0.082 : 0.055);
      const rj = Math.min(maxR, r0 * (isGalaxy ? (1.0 + j * 0.011) : 1.0));
      const zj = clamp(z0 - j * 0.0055, 0.03, PLASMA_ZMAX - 0.04);
      c.x[j] = rj * Math.cos(ang);
      c.y[j] = rj * Math.sin(ang);
      c.z[j] = zj;
      c.vx[j] = -vt0 * Math.sin(ang);
      c.vy[j] = vt0 * Math.cos(ang);
      c.vz[j] = -0.12;
    }
    return c;
  });

  return {
    chains,
    simTime: 0,
    yawSpin: 0,
    flipping: false,
    flipProg: 0,
    flipAngleX: 0,
    pumpingUp: false,
    topPct: 100,
    zTop: PLASMA_ZMAX * 0.9,
    zPool: -PLASMA_ZMAX * 0.9,
    drainingDown: true,
  };
}

function clonePlasmaState(st) {
  return {
    simTime: st.simTime,
    yawSpin: st.yawSpin,
    flipping: st.flipping,
    flipProg: st.flipProg,
    flipAngleX: st.flipAngleX,
    pumpingUp: st.pumpingUp,
    topPct: st.topPct,
    zTop: st.zTop,
    zPool: st.zPool,
    drainingDown: st.drainingDown,
    chains: st.chains.map(c => ({
      x: new Float32Array(c.x), y: new Float32Array(c.y), z: new Float32Array(c.z),
      vx: new Float32Array(c.vx), vy: new Float32Array(c.vy), vz: new Float32Array(c.vz),
      flash: c.flash, seed: c.seed,
    })),
  };
}

function restorePlasmaState(dst, src) {
  dst.simTime = src.simTime;
  dst.yawSpin = src.yawSpin;
  dst.flipping = src.flipping;
  dst.flipProg = src.flipProg;
  dst.flipAngleX = src.flipAngleX;
  dst.pumpingUp = src.pumpingUp;
  dst.topPct = src.topPct;
  dst.zTop = src.zTop;
  dst.zPool = src.zPool;
  dst.drainingDown = src.drainingDown;
  for (let i = 0; i < PLASMA_CHAINS; i++) {
    const d = dst.chains[i], s = src.chains[i];
    d.x.set(s.x); d.y.set(s.y); d.z.set(s.z);
    d.vx.set(s.vx); d.vy.set(s.vy); d.vz.set(s.vz);
    d.flash = s.flash;
  }
}

function stepPlasmaPhysics(st, kind, isTurnover, dt, swirlGain = 1.25) {
  const isGalaxy = kind === 'galaxy';
  const chains = st.chains;
  let topNodes = 0;
  const totalNodes = PLASMA_CHAINS * PLASMA_NODES;
  for (let i = 0; i < PLASMA_CHAINS; i++) {
    const c = chains[i];
    for (let j = 0; j < PLASMA_NODES; j++) if (c.z[j] >= 0) topNodes++;
  }
  const topFrac = topNodes / totalNodes;
  const botFrac = 1.0 - topFrac;
  st.topPct = Math.round(topFrac * 100);

  if (isTurnover) {
    if (!st.flipping && topFrac < 0.065) {
      st.flipping = true;
      st.flipProg = 0;
    }
    if (st.flipping) {
      st.flipProg += dt * 1.05;
      const s = 0.5 - 0.5 * Math.cos(Math.min(1.0, st.flipProg) * Math.PI);
      st.flipAngleX = s * Math.PI;
      if (st.flipProg >= 1.0) {
        st.flipping = false;
        st.flipProg = 0;
        st.flipAngleX = 0;
        for (let i = 0; i < PLASMA_CHAINS; i++) {
          const c = chains[i];
          for (let j = 0; j < PLASMA_NODES; j++) {
            c.y[j] = -c.y[j]; c.z[j] = -c.z[j];
            c.vy[j] = -c.vy[j]; c.vz[j] = -c.vz[j];
          }
        }
        return;
      }
    }
  } else {
    if (!st.pumpingUp && topFrac < 0.03) st.pumpingUp = true;
    else if (st.pumpingUp && botFrac < 0.03) st.pumpingUp = false;
  }

  const cosPhi = Math.cos(st.flipAngleX);
  const sinPhi = Math.sin(st.flipAngleX);
  const gravY = -2.85 * sinPhi;
  const gravZ = -2.85 * cosPhi;

  const drainingDown = isTurnover ? (cosPhi >= 0) : !st.pumpingUp;
  const zTop = 0.045 + (PLASMA_ZMAX - 0.09) * (topFrac ** 0.74);
  const zPool = -PLASMA_ZMAX + 0.045 + (PLASMA_ZMAX - 0.09) * (botFrac ** 0.78);
  st.zTop = zTop;
  st.zPool = zPool;
  st.drainingDown = drainingDown;

  for (let i = 0; i < PLASMA_CHAINS; i++) {
    const c = chains[i];
    c.flash = Math.max(0, c.flash - dt * 2.4);
    let chainBounced = false;
    const wasTop = c.z[8] >= 0;

    for (let j = 0; j < PLASMA_NODES; j++) {
      let x = c.x[j], y = c.y[j], z = c.z[j];
      let vx = c.vx[j], vy = c.vy[j], vz = c.vz[j];

      const r = Math.hypot(x, y) + 1e-5;
      const rx = x / r, ry = y / r;
      const tx = -ry, ty = rx;
      const vt = vx * tx + vy * ty;
      const eddy = plasmaCurlEddy(x, y, z, st.simTime);
      const eddyGain = isGalaxy ? 0.14 : 0.42;

      if (st.flipping) {
        const zPrev = z;
        const targetVt = (isGalaxy ? (2.45 + 1.05 / ((r + 0.12) ** 0.85)) : (2.95 + 0.65 / (r + 0.16))) * swirlGain;
        const aTheta = (targetVt - vt) * 3.4;
        const pull = (vt * vt / Math.max(0.11, r)) * (isGalaxy ? 0.68 : 0.74) * Math.min(1, r / 0.08);

        vx += (tx * aTheta - rx * pull + eddy[0] * eddyGain) * dt;
        vy += (ty * aTheta - ry * pull + gravY * 0.94 + eddy[1] * eddyGain) * dt;
        vz += (gravZ * 0.78 + eddy[2] * eddyGain) * dt;

        x += vx * dt; y += vy * dt; z += vz * dt;

        if (z > PLASMA_ZMAX - 0.03) { z = PLASMA_ZMAX - 0.03; if (vz > 0) vz *= -0.45; }
        if (z < -PLASMA_ZMAX + 0.03) { z = -PLASMA_ZMAX + 0.03; if (vz < 0) vz *= -0.45; }
        const neckGate = PLASMA_THROAT * 0.78;
        if ((zPrev < 0 && z >= 0) && Math.hypot(x, y) > neckGate) {
          z = -0.006; if (vz > 0) vz *= -0.35;
        } else if ((zPrev >= 0 && z < 0) && Math.hypot(x, y) > neckGate) {
          z = 0.006; if (vz < 0) vz *= -0.35;
        }
      } else if (drainingDown) {
        if (z >= 0) {
          const inNozzle = z < 0.17 ? (1.0 - z / 0.17) : 0.0;
          const targetVt = (isGalaxy
            ? (2.20 + 1.05 / ((r + 0.10) ** 0.88))
            : (3.05 + 0.85 / (r + 0.16))) * swirlGain * (1.0 - (isGalaxy ? 0.25 : 0.40) * inNozzle);
          const aTheta = (targetVt - vt) * 3.8;
          const funnelW = (isGalaxy ? 0.98 : 0.78) + 0.54 * (1.0 - z / Math.max(0.14, zTop)) + 0.75 * inNozzle;
          const pull = (vt * vt / Math.max(0.095, r)) * funnelW * Math.min(1.0, r / 0.08) + (isGalaxy ? 0.48 * r : 0) + inNozzle * 1.85 * r;
          const targetVz = -0.10 - (isGalaxy ? 1.55 : 1.95) * Math.exp(-(r * r) / (0.125 * 0.125));

          vx += (tx * aTheta - rx * pull + eddy[0] * eddyGain) * dt;
          vy += (ty * aTheta - ry * pull + eddy[1] * eddyGain) * dt;
          vz += ((targetVz - vz) * 4.8 + eddy[2] * 0.28) * dt;

          x += vx * dt; y += vy * dt; z += vz * dt;

          const surfTop = isGalaxy ? zTop : plasmaSloshSurfaceZ(x, y, zTop, st.simTime, swirlGain);
          if (z > surfTop) { z = surfTop; if (vz > 0) vz *= -0.45; }
          if (z < 0.002 && Math.hypot(x, y) > PLASMA_THROAT * 0.96) {
            const sc = (PLASMA_THROAT * 0.92) / Math.hypot(x, y);
            x *= 0.85 + 0.15 * sc; y *= 0.85 + 0.15 * sc;
            z = 0.003;
          }
        } else {
          const surfBot = isGalaxy ? zPool : plasmaSloshSurfaceZ(x, y, zPool, st.simTime, swirlGain);
          const inPool = z <= surfBot;
          const targetVt = (isGalaxy
            ? (2.2 + 1.1 / ((r + 0.10) ** 0.85))
            : (inPool ? (2.6 + 0.45 / (r + 0.18)) : 3.55)) * swirlGain;
          const aTheta = (targetVt - vt) * (inPool ? 2.8 : 3.2);

          vx += (tx * aTheta + eddy[0] * (inPool ? eddyGain * 1.6 : eddyGain * 0.6)) * dt;
          vy += (ty * aTheta + eddy[1] * (inPool ? eddyGain * 1.6 : eddyGain * 0.6)) * dt;

          if (!inPool) {
            vz += (isGalaxy ? -1.95 : -2.95) * dt;
            if (isGalaxy) {
              const expand = 0.85 * Math.exp(-(r * r) / 0.12);
              vx += rx * expand * dt; vy += ry * expand * dt;
            }
          } else {
            vz += (-1.15 + eddy[2] * (isGalaxy ? 0.35 : 0.9)) * dt;
            if (!isGalaxy) {
              const sloshPush = 1.9 * swirlGain * Math.sin(st.simTime * 5.2 + Math.atan2(y, x) * 2.0);
              vx += rx * sloshPush * dt; vy += ry * sloshPush * dt;
            }
          }

          x += vx * dt; y += vy * dt; z += vz * dt;
          if (inPool && z > surfBot) { z = surfBot; if (vz > 0) vz *= -0.55; }
          if (z < -PLASMA_ZMAX + 0.03) { z = -PLASMA_ZMAX + 0.03; vz = Math.abs(vz) * (inPool ? 0.45 : 0.72); }
        }
      } else {
        if (z < 0) {
          const inNozzle = z > -0.18 ? (1.0 - Math.abs(z) / 0.18) : 0.0;
          const targetVt = (3.0 * swirlGain + 0.85 * swirlGain / (r + 0.16)) * (1.0 - 0.45 * inNozzle);
          const aTheta = (targetVt - vt) * 3.8;
          const funnelW = 1.28 + 0.60 * (1.0 - botFrac) + 0.85 * inNozzle;
          const pull = (vt * vt / Math.max(0.09, r)) * funnelW * Math.min(1.0, r / 0.08) + 1.35 * r + inNozzle * 2.0 * r;
          const targetVz = 0.24 + 2.15 * Math.exp(-(r * r) / (0.135 * 0.135));

          vx += (tx * aTheta - rx * pull + eddy[0] * 0.42) * dt;
          vy += (ty * aTheta - ry * pull + eddy[1] * 0.42) * dt;
          vz += ((targetVz - vz) * 4.8 + eddy[2] * 0.32) * dt;
          x += vx * dt; y += vy * dt; z += vz * dt;

          if (z < -PLASMA_ZMAX + 0.03) { z = -PLASMA_ZMAX + 0.03; if (vz < 0) vz *= -0.5; }
          if (z > -0.002 && Math.hypot(x, y) > PLASMA_THROAT * 0.96) {
            const sc = (PLASMA_THROAT * 0.92) / Math.hypot(x, y);
            x *= 0.84 + 0.16 * sc; y *= 0.84 + 0.16 * sc; z = -0.003;
          }
        } else {
          const surfTop = plasmaSloshSurfaceZ(x, y, zTop, st.simTime, swirlGain);
          const inPool = z <= surfTop;
          const targetVt = (inPool ? 2.65 : 3.55) * swirlGain;
          vx += (tx * (targetVt - vt) * 3.0 + eddy[0] * 0.8) * dt;
          vy += (ty * (targetVt - vt) * 3.0 + eddy[1] * 0.8) * dt;
          const jetBoost = (r < 0.135 && z < surfTop + 0.35) ? 3.8 : -2.6;
          vz += (jetBoost + eddy[2] * 0.85) * dt;
          if (inPool) {
            const sloshPush = 1.9 * swirlGain * Math.sin(st.simTime * 5.2 + Math.atan2(y, x) * 2.0);
            vx += rx * sloshPush * dt; vy += ry * sloshPush * dt;
          }
          x += vx * dt; y += vy * dt; z += vz * dt;
          if (z > PLASMA_ZMAX - 0.035) { z = PLASMA_ZMAX - 0.035; vz = -Math.abs(vz) * 0.65; }
          if (z < 0.025) { z = 0.025; if (vz < 0) vz = Math.abs(vz) * 0.55 + 0.35; }
        }
      }

      const throatMask = clamp((Math.abs(z) - 0.11) / 0.15, 0, 1);
      let hitW = false;
      [x, y, vx, vy, hitW] = plasmaCollideWall(kind, x, y, z, vx, vy, throatMask, swirlGain);
      if (hitW) chainBounced = true;

      const vxy = Math.hypot(vx, vy);
      if (vxy > 7.5) { vx *= 7.5 / vxy; vy *= 7.5 / vxy; }
      vz = clamp(vz, -4.5, 4.5);

      c.x[j] = x; c.y[j] = y; c.z[j] = z;
      c.vx[j] = vx; c.vy[j] = vy; c.vz[j] = vz;
    }

    if (chainBounced) c.flash = Math.min(0.85, c.flash + 0.24);
    if ((c.z[8] >= 0) !== wasTop) c.flash = 1.05;

    const maxAng = isGalaxy ? 0.18 : 0.14;
    for (let j = 1; j < PLASMA_NODES; j++) {
      if ((c.z[j] >= 0) !== (c.z[j - 1] >= 0)) {
        if (st.flipping) {
          const rJ = Math.hypot(c.x[j], c.y[j]), rP = Math.hypot(c.x[j - 1], c.y[j - 1]);
          if (rJ > PLASMA_THROAT * 0.95 || rP > PLASMA_THROAT * 0.95 || Math.abs(c.z[j] - c.z[j - 1]) > 0.14) {
            c.z[j] = c.z[j - 1] >= 0 ? Math.max(0.006, Math.abs(c.z[j]) * 0.35) : -Math.max(0.006, Math.abs(c.z[j]) * 0.35);
            c.vz[j] = c.vz[j - 1];
          }
        } else {
          c.x[j] *= 0.70; c.y[j] *= 0.70;
          c.z[j] = c.z[j] * 0.64 + c.z[j - 1] * 0.36;
          const rJ = Math.hypot(c.x[j], c.y[j]);
          if (rJ > PLASMA_THROAT * 0.84) {
            const sc = (PLASMA_THROAT * 0.80) / rJ;
            c.x[j] *= sc; c.y[j] *= sc;
          }
          continue;
        }
      }

      const rPrev = Math.hypot(c.x[j - 1], c.y[j - 1]) + 1e-5;
      let rCur = Math.hypot(c.x[j], c.y[j]) + 1e-5;
      const aPrev = Math.atan2(c.y[j - 1], c.x[j - 1]);
      let aCur = Math.atan2(c.y[j], c.x[j]);

      let dA = aCur - aPrev;
      if (dA > Math.PI) dA -= tau;
      if (dA < -Math.PI) dA += tau;
      if (Math.abs(dA) > maxAng) aCur = aPrev + Math.sign(dA) * (maxAng + (Math.abs(dA) - maxAng) * 0.35);

      const dz = c.z[j] - c.z[j - 1];
      if (Math.abs(dz) > 0.050) c.z[j] = c.z[j - 1] + Math.sign(dz) * (0.050 + (Math.abs(dz) - 0.050) * 0.4);

      const dr = rCur - rPrev;
      if (Math.abs(dr) > 0.066) rCur = rPrev + Math.sign(dr) * (0.066 + (Math.abs(dr) - 0.066) * 0.45);

      let nx = rCur * Math.cos(aCur), ny = rCur * Math.sin(aCur);
      [nx, ny] = plasmaCollideWall(kind, nx, ny, c.z[j], 0, 0, 0, swirlGain);
      c.x[j] = nx; c.y[j] = ny;
    }
  }
}

const PLASMA_CACHE = new Map();

function getPlasmaEngine(modeKey) {
  if (PLASMA_CACHE.has(modeKey)) return PLASMA_CACHE.get(modeKey);
  const isTurnover = modeKey === 'bottle-180' || modeKey === 'galaxy-180';
  const kind = modeKey.startsWith('galaxy') ? 'galaxy' : modeKey.startsWith('tetra') ? 'tetra' : modeKey.startsWith('cone') ? 'cone' : 'bottle';

  const live = createPlasmaState(kind);
  // Warm 96 substeps (~10 ms once on first open) so frame 0 opens mid-vortex with active upper swirl,
  // white-hot (0,0,0) throat stream, and crisp lower-chamber rebounds!
  const initWarm = modeKey === 'tetra-spout' ? 88 : 54;
  for (let w = 0; w < initWarm; w++) {
    live.simTime += 0.016;
    stepPlasmaPhysics(live, kind, isTurnover, 0.008);
    stepPlasmaPhysics(live, kind, isTurnover, 0.008);
  }
  const initialSnap = clonePlasmaState(live);
  const checkpoints = new Array(36).fill(null);
  checkpoints[0] = clonePlasmaState(live);

  const engine = {
    kind,
    isTurnover,
    mesh: getPlasmaShellMesh(kind),
    live,
    thumbState: null,
    checkpoints,
    lastWallMs: 0,
    lastTurn: -1,
    lastPhase: -1,
    reset() {
      restorePlasmaState(this.live, initialSnap);
      this.lastWallMs = 0;
      this.lastTurn = 0;
      this.lastPhase = 0;
    },
    getThumb() {
      if (!this.thumbState) {
        const ts = clonePlasmaState(initialSnap);
        const warmSteps = modeKey === 'bottle-spout' ? 230 : 92;
        for (let s = 0; s < warmSteps; s++) {
          ts.simTime += 0.016;
          stepPlasmaPhysics(ts, kind, isTurnover, 0.008);
          stepPlasmaPhysics(ts, kind, isTurnover, 0.008);
        }
        this.thumbState = ts;
      }
      return this.thumbState;
    },
  };
  PLASMA_CACHE.set(modeKey, engine);
  return engine;
}

function drawPlasmaFallbackWire(a, kind, flipAngle, sc = 0.74) {
  if (kind === 'tetra') {
    for (const sg of [1, -1]) {
      const rot0 = (sg > 0 ? 0.0 : Math.PI) + Math.PI / 3;
      const rTip = 2.0 * (PLASMA_THROAT * 0.55);
      const rBase = 2.0 * (PLASMA_THROAT * 0.55 + 0.37 * PLASMA_ZMAX);
      const tipV = [0, 1, 2].map(k => rotBottlePt([rTip * Math.cos(rot0 + (k * tau) / 3), rTip * Math.sin(rot0 + (k * tau) / 3), 0], flipAngle, sc));
      const baseV = [0, 1, 2].map(k => rotBottlePt([rBase * Math.cos(rot0 + (k * tau) / 3), rBase * Math.sin(rot0 + (k * tau) / 3), sg * PLASMA_ZMAX], flipAngle, sc));
      for (let k = 0; k < 3; k++) {
        const kn = (k + 1) % 3;
        a.line(tipV[k], baseV[k], gray(0.34), 1.0);
        a.line(baseV[k], baseV[kn], gray(0.28), 0.85);
      }
    }
    return;
  }
  for (let m = 0; m < 4; m++) {
    const az = (m / 4) * Math.PI;
    for (const sgn of [1, -1]) {
      const rib = [];
      for (let k = -20; k <= 20; k++) {
        const z = (k / 20) * PLASMA_ZMAX, r = plasmaRadiusForKind(kind, z);
        rib.push(rotBottlePt([sgn * r * Math.cos(az), sgn * r * Math.sin(az), z], flipAngle, sc));
      }
      poly(a, rib, gray(0.24), 0.8);
    }
  }
  for (const z of [-PLASMA_ZMAX * 0.86, 0, PLASMA_ZMAX * 0.86]) {
    const r = plasmaRadiusForKind(kind, z);
    const ring = Array.from({ length: 32 }, (_, i) => rotBottlePt([r * Math.cos((i / 32) * tau), r * Math.sin((i / 32) * tau), z], flipAngle, sc));
    poly(a, ring, z === 0 ? col(a, cyan) : gray(0.18), z === 0 ? 1.4 : 0.7, true);
  }
}

function drawSmokedQuartzPlasma(a, modeKey) {
  const eng = getPlasmaEngine(modeKey);
  const period = 36;
  const curTurn = frame(a, period);
  let st;

  if (a.isThumbnail) {
    st = eng.getThumb();
  } else {
    st = eng.live;
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    if (a.firstTurn && a.turnPhase === 0 && eng.lastTurn > 0) {
      eng.reset();
    } else if (eng.lastTurn >= 0) {
      const turnChanged = curTurn !== eng.lastTurn;
      const phaseMoved = Math.abs(a.turnPhase - eng.lastPhase) > 1e-5;
      const isNaturalTick = turnChanged && curTurn === (eng.lastTurn + 1) % period && phaseMoved;

      if (phaseMoved || isNaturalTick) {
        // Live 60 FPS continuous Newtonian integration while playing!
        const rawDt = eng.lastWallMs > 0 ? Math.min(0.030, Math.max(0.004, (now - eng.lastWallMs) / 1000)) : 0.016;
        const dt = rawDt * 0.5;
        st.simTime += dt * 2;
        st.yawSpin -= rawDt * 0.16;
        stepPlasmaPhysics(st, eng.kind, eng.isTurnover, dt);
        stepPlasmaPhysics(st, eng.kind, eng.isTurnover, dt);
        if (turnChanged) eng.checkpoints[curTurn] = clonePlasmaState(st);
      } else if (turnChanged) {
        // User stepped discrete turns (<- / -> / +8) while paused: restore or advance deterministically!
        if (eng.checkpoints[curTurn]) {
          restorePlasmaState(st, eng.checkpoints[curTurn]);
        } else {
          const steps = (((curTurn - eng.lastTurn) % period) + period) % period;
          const nSub = Math.min(180, Math.max(14, steps * 14));
          for (let s = 0; s < nSub; s++) {
            st.simTime += 0.016;
            stepPlasmaPhysics(st, eng.kind, eng.isTurnover, 0.008);
            stepPlasmaPhysics(st, eng.kind, eng.isTurnover, 0.008);
          }
          eng.checkpoints[curTurn] = clonePlasmaState(st);
        }
      }
    }
    eng.lastWallMs = now;
    eng.lastTurn = curTurn;
    eng.lastPhase = a.turnPhase;
  }

  const isGalaxy = eng.kind === 'galaxy';
  const useHDR = a.flag('shading');
  const baseDist = isGalaxy ? 5.15 : (eng.kind === 'tetra' ? 5.05 : 4.85);
  const fallbackScale = isGalaxy ? 0.64 : 0.70;

  // Layer 3 · Dielectric Fresnel Smoked-Quartz Crystal Shell (or Layer 1/2 wireframe if Light/shading is off)
  if (a.shell) {
    a.shell(eng.mesh, {
      flipX: st.flipAngleX,
      baseDist,
      yawSpin: a.flag('camera') ? st.yawSpin : 0,
      fallbackScale,
      fallbackWire: api => drawPlasmaFallbackWire(api, eng.kind, st.flipAngleX, fallbackScale),
    });
  } else {
    drawPlasmaFallbackWire(a, eng.kind, st.flipAngleX, fallbackScale);
  }

  // Layer 4 · All 168 Unbroken 18-Node Plasma Streamers (5,712 live HDR SDF capsules; or Layer-1 vector lines if Light is off)
  const recvZ = st.drainingDown ? st.zPool : st.zTop;
  const chainStep = useHDR ? 1 : 2;
  const chains = st.chains;

  for (let i = 0; i < PLASMA_CHAINS; i += chainStep) {
    const c = chains[i];
    for (let j = 0; j < PLASMA_NODES - 1; j++) {
      const ax = c.x[j], ay = c.y[j], az = c.z[j];
      const bx = c.x[j + 1], by = c.y[j + 1], bz = c.z[j + 1];

      const endTaper = Math.sin(((j + 0.5) / (PLASMA_NODES - 1)) * Math.PI);
      const nearThroat = Math.exp(-(ax * ax + ay * ay + az * az * 1.8) / 0.026);
      const speed = Math.hypot(c.vx[j], c.vy[j], c.vz[j]);
      const speedBoost = Math.min(0.62, speed * 0.13);

      const segLen = Math.hypot(bx - ax, by - ay, bz - az);
      const ph = st.simTime * (isGalaxy ? 19.0 : 28.0) + j * 2.4 + c.seed;
      const kAmp = Math.min(isGalaxy ? 0.005 : 0.012, segLen * (isGalaxy ? 0.09 : 0.22));
      let mx, my, mz;

      if ((az >= 0) !== (bz >= 0)) {
        const t0 = Math.abs(az) / (Math.abs(az - bz) + 1e-6);
        mx = ax + (bx - ax) * t0 + Math.sin(ph) * 0.004;
        my = ay + (by - ay) * t0 + Math.cos(ph * 1.3) * 0.004;
        mz = 0.0;
        const rm = Math.hypot(mx, my), maxNeck = PLASMA_THROAT * 0.76;
        if (rm > maxNeck) { mx *= maxNeck / rm; my *= maxNeck / rm; }
      } else {
        mx = 0.5 * (ax + bx) + Math.sin(ph) * kAmp;
        my = 0.5 * (ay + by) + Math.cos(ph * 1.3) * kAmp;
        mz = 0.5 * (az + bz) + Math.sin(ph * 0.9) * kAmp * 0.4;
        [mx, my] = plasmaCollideWall(eng.kind, mx, my, mz, 0, 0, 0);
      }

      const inJet = (!st.flipping && az < 0 && az > st.zPool + 0.05 && st.drainingDown) ||
                    (!st.flipping && az > 0 && az < st.zTop + 0.22 && !st.drainingDown) ? 1.0 : 0.0;
      const inSurf = !st.flipping && Math.abs(az - recvZ) < 0.095 ? 1.0 : 0.0;
      const deepSubmerged = !st.flipping && (
        (az < st.zPool - 0.13) ||
        (az > 0.10 && az < st.zTop - 0.16 && !st.drainingDown)
      );

      let intensity = 0.52 + 0.98 * nearThroat + 0.52 * inJet + 0.48 * inSurf + speedBoost * 0.55 + c.flash * 0.72;
      if (deepSubmerged) {
        const depth = az < 0 ? (st.zPool - az) : (st.zTop - az);
        intensity *= Math.max(0.36, 1.0 - depth * 0.48) * 0.90;
      }
      intensity *= 0.42 + 0.68 * endTaper;

      const hue = deepSubmerged
        ? (0.14 + 0.10 * speedBoost)
        : Math.min(1.0, 0.28 + 0.46 * nearThroat + 0.26 * inSurf + speedBoost * 0.34 + c.flash * 0.36);
      const radPx = (isGalaxy ? 2.1 : 2.22) + 3.15 * endTaper + 2.05 * nearThroat;

      if (a.capsule) {
        if (useHDR) {
          a.capsule(ax, ay, az, mx, my, mz, radPx, intensity, hue);
          a.capsule(mx, my, mz, bx, by, bz, radPx, intensity, hue);
        } else {
          a.capsule(ax, ay, az, bx, by, bz, radPx, intensity, hue);
        }
      } else {
        const pA = rotBottlePt([ax, ay, az], st.flipAngleX, fallbackScale);
        const pB = rotBottlePt([bx, by, bz], st.flipAngleX, fallbackScale);
        a.line(pA, pB, col(a, hue > 0.65 ? ivory : cyan), 1.15);
      }
    }
  }

  const dispTop = st.flipping && st.flipProg > 0.5 ? (100 - st.topPct) : st.topPct;
  const bal = 'Upper ' + dispTop + '% · Lower ' + (100 - dispTop) + '%';
  if (modeKey === 'bottle-180') {
    a.caption(st.flipping
      ? 'Half-turn under live gravity (' + Math.round((st.flipAngleX * 180) / Math.PI) + '°) · streamers climb the wall and pour across zero'
      : 'Turned quartz vessel · ' + bal + ' · 168 unbroken streamers thread zero');
  } else if (modeKey === 'galaxy-180') {
    a.caption(st.flipping
      ? 'Half-turn of the wide lens (' + Math.round((st.flipAngleX * 180) / Math.PI) + '°) · spiral arms pour across zero without pause'
      : 'Spiral shear in an oblate lens · ' + bal + ' · differential turn rate Ω(r) winds arms into zero');
  } else if (modeKey === 'tetra-spout') {
    a.caption('Dual tetrahedra tip to tip (T₊ = −T₋) · ' + bal + ' · sharp 120° rebounds off flat faces');
  } else if (modeKey === 'cone-spout') {
    a.caption('45° double cone · ' + bal + ' · round walls restore smooth helical flow through zero');
  } else {
    a.caption('Two-way quartz vessel · ' + bal + (st.drainingDown ? ' · I. Swirling drain ↓' : ' · II. Central spout ↑'));
  }
}

// ============================================================================
// CATALOG EXPORT (27 INDIVIDUAL 3D STUDIES WITH VERIFIED CITATIONS & DRAFT LINKS)
// ============================================================================

const GROUP = 'Vortex, vessel, and lightning';
const SRC_URL = 'https://github.com/jdc4444/geometry-of-nothing/blob/main/sources/mathematics-computation-and-science.md';

function draftHref(file, query, id) {
  const sep = query ? '&' : '';
  return '/dao/drafts/' + file + '?' + (query || '') + sep + 'from=' + id;
}

function make(id, title, period, previewTurn, source, draftFile, draftQuery, draftLabel, details, draw, extra = {}) {
  return {
    id,
    title,
    group: GROUP,
    period,
    previewTurn,
    turnMs: 740,
    day: 9,
    style: '3d',
    source,
    sourceUrl: SRC_URL,
    draftUrl: draftHref(draftFile, draftQuery, id),
    draftLabel,
    details,
    wordAt: turn => (((turn % period) + period) % period).toString(2).padStart(5, '0'),
    draw,
    ...extra,
  };
}

export const studies = [
  make('fable-air-core-hyperboloid', 'Open throat · Straight lines rule a waist', 32, 6,
    'Wren, Phil. Trans. 4:961 (1669) · Monge (1795) · Rankine (1858)',
    'fable_eight_shapes.html', 'mode=0', 'Plate · Air-core hyperboloid',
    'Two counter-slanted families of sixteen straight lines rule the one-sheet hyperboloid x² + z² − y² = a². So long as the waist a stays open, rising air within and falling water around pass each other without clash; when a narrows to zero on turn 24, the throat pinches to a double cone and chokes the passage.',
    drawFableHyperboloid),
  make('fable-robinson-hopf', 'Linked rings · Nested Hopf tori', 30, 22,
    'Villarceau (1848) · Hopf, Math. Ann. 104:637 (1931) · Penrose, J. Math. Phys. 8:345 (1967)',
    'fable_eight_shapes.html', 'mode=1', 'Plate · Hopf tori',
    'Shift a light cone by an imaginary step and its sharp apex opens into Robinson and Penrose’s twisting congruence: Hopf circles S¹ ↪ S³ → S² weaving nested torus shells in which every Villarceau ring links every other exactly once.',
    drawFableHopf),
  make('fable-leap-stella', 'Signed leap (−2)ᵏ · Inside two interlocked tetrahedra', 64, 48,
    'Kepler (1619) · Grünwald, Giorn. Mat. 23:203 (1885) · Hutchinson (1981)',
    'fable_eight_shapes.html', 'mode=2', 'Plate · Leap in Stella Octangula',
    'Set the 256-step signed walk x(n) = ∑ dₖ(−2)ᵏ e_dₖ directly inside the Stella Octangula parity cage: each carry leaps across zero to the opposite side at twice the scale (+1, −2, +4, −8), filling a self-similar set of dimension 2.',
    drawFableLeapStella),
  make('fable-rp2-vs-rp3', 'Across the rim · Disk mirror vs. sphere half-turn', 32, 16,
    'Newman (1942) · Dirac belt trick · SO(3) ≅ RP³',
    'fable_eight_shapes.html', 'mode=3', 'Plate · Disk RP² vs. ball RP³',
    'Identify antipodal boundary points in two dimensions and in three: crossing the rim of a 2D projective disk RP² flips one transverse axis and mirror-reverses handedness (det = −1), whereas crossing a 3D projective ball RP³ ≅ SO(3) flips two transverse axes—a proper 180° roll (det = +1) that returns upright after two crossings (720°).',
    drawFableRP2vsRP3, { planar: true }),

  make('null-lightning-back-forth', 'Bolt through zero · Twelve strikes across the apex', 24, 9,
    'Lichtenberg (1778) · Niemeyer, Pietronero & Wiesmann, Phys. Rev. Lett. 52:1033 (1984)',
    'null_point_lightning.html', 'mode=0', 'Plate · Twelve strikes through zero',
    'Twelve branched lightning strokes gather from one cone into zero and break out the opposite cone. Every bend is fixed by its turn number alone, so stepping backward or forward retraces the exact same path.',
    drawNullBackForth),
  make('null-lightning-carry-strike', 'Bolt through zero · Cube carry depth', 16, 7,
    'Kummer, Crelle 44:93 (1852) · Hamming, Bell Syst. Tech. J. 29:147 (1950)',
    'null_point_lightning.html', 'mode=1', 'Plate · Cube carry strike',
    'Walk the eight corners of {0,1}³ and read each step by its 2-adic carry depth: depth 0 creeps along one cube edge, depth 1 arcs across a face diagonal, and the antipodal carries 011 → 100 (depth 2) and 111 → 000 (depth 3) strike straight through zero.',
    drawNullCarryStrike,
    { wordAt: turn => (Math.floor((((turn % 16) + 16) % 16) / 2) % 8).toString(2).padStart(3, '0') }),
  make('null-lightning-scale-surge', 'Bolt through zero · Signed (−2)ᵏ scale leaps', 18, 10,
    'Grünwald (1885) · Niemeyer, Pietronero & Wiesmann, Phys. Rev. Lett. 52:1033 (1984)',
    'null_point_lightning.html', 'mode=2', 'Plate · Signed (−2)ᵏ surge',
    'Each discharge gathers inward to zero and emerges on the opposite side at the next dyadic power r_m = r₀(−2)ᵐ (+1×, −2×, +4×, −8× and back), binding parity inversion across zero to doubling of scale.',
    drawNullScaleSurge),

  make('dbm-forked-lightning', 'Dielectric tree · Forked leader and return stroke (η = 2.6)', 24, 16,
    'Niemeyer, Pietronero & Wiesmann, Phys. Rev. Lett. 52:1033–1036 (1984)',
    'null_point_lightning_hd.html', 'preset=0', 'Plate · Forked breakdown',
    'Under field-weighted growth pᵢ ∝ |Eᵢ|^η with η = 2.6, sharp tips outrun their neighbors: an inbound collector drains charge into zero, a narrow forked leader crosses the opposite cone, and conserved current from leaves to root lights the main trunk.',
    a => drawDBMPreset(a, 0)),
  make('dbm-corona-bush', 'Dielectric tree · Corona bush (η = 1.1)', 24, 15,
    'Niemeyer, Pietronero & Wiesmann, Phys. Rev. Lett. 52:1033–1036 (1984)',
    'null_point_lightning_hd.html', 'preset=1', 'Plate · Corona bush',
    'Lower the growth exponent to η = 1.1 and tip competition softens: instead of choosing one trunk, the field opens a wide branching corona bush around zero.',
    a => drawDBMPreset(a, 1)),
  make('dbm-magneto-pinch', 'Dielectric tree · Magnetic spine-fan twist (J × B)', 24, 16,
    'Priest & Titov, Phil. Trans. R. Soc. A 354:2951–2992 (1996)',
    'null_point_lightning_hd.html', 'preset=2', 'Plate · Magnetic null pinch',
    'Place the growing leader inside a divergence-free magnetic null B = (−x, 2y, −z) whose spine and equatorial fan meet at zero: Lorentz forces J × B twist the current helically around the axis as it crosses.',
    a => drawDBMPreset(a, 2)),

  make('bottle-swirling-vortex', 'Two vessels · Air-core vortex and turnover', 36, 12,
    'Savart, Ann. Chim. Phys. 54:56 (1833) · Rankine, Applied Mechanics p. 417 (1858)',
    'water_tornado_bottles.html', 'mode=0', 'Plate · Two-bottle vortex',
    'Spin the upper vessel and angular momentum carves an open air chimney down the axis inside zero: air rises cleanly within while a bell of water falls around it, conserving total volume before the vessel turns 180° to begin again.',
    a => drawBottleVortex(a, 'swirl')),
  make('bottle-null-vortex-lightning', 'Two vessels · Vortex and axial bolt', 36, 15,
    'Rankine (1858) · Niemeyer, Pietronero & Wiesmann (1984)',
    'water_tornado_bottles.html', 'mode=1', 'Plate · Vortex and bolt',
    'Thread the branched lightning stroke through the open air chimney of a spinning two-vessel vortex so rising air, falling water, and axial discharge share the throat at zero.',
    a => drawBottleVortex(a, 'coupled')),
  make('bottle-choked-glug', 'Two vessels · Without spin, the throat stalls', 36, 14,
    'Rayleigh (1883) · G. I. Taylor, Proc. R. Soc. A 201:192 (1950)',
    'water_tornado_bottles.html', 'mode=2', 'Plate · Unswirled throat',
    'Remove the spin (L_z = 0) and the inner air core vanishes: rising air and falling water meet head-on in the narrow neck, choking the flow into hesitant glug bubbles that leave two thirds of the upper vessel stranded.',
    a => drawBottleVortex(a, 'glug')),
  make('fluid-lightning-turnover', 'Filaments in glass · Wall ricochet and turnover', 32, 11,
    'Savart (1833) · Alfvén, Nature 150:405 (1942) · Bridson et al. (2007)',
    'fluid_lightning_lines.html', 'mode=0', 'Plate · Wall ricochet and turnover',
    'Fourteen elastic filaments spiral down the upper bulb, ricocheting off its curved walls through zero and continuing to slosh inside the turning frame throughout the 180° turnover.',
    a => drawFluidLightningBottles(a, false)),
  make('fluid-lightning-waterspout', 'Filaments in glass · Drain and returning waterspout', 32, 22,
    'Savart (1833) · Rankine (1858) · Alfvén, Nature 150:405 (1942)',
    'fluid_lightning_lines.html', 'mode=1', 'Plate · Two-way waterspout',
    'Hold the two vessels upright in a two-beat cycle: first the upper pool drains in a wide swirling curtain; then a tight central waterspout climbs back up through zero and opens like a canopy.',
    a => drawFluidLightningBottles(a, true)),

  make('plasma-smoked-quartz-turnover', 'The turned vessel · Live gravity across zero', 36, 10,
    'Alfvén, Nature 150:405–406 (1942) · Rankine (1858) · Savart (1833)',
    'webgl_crt_plasma_vortex.html', 'mode=0', 'Plate · Turned quartz vessel',
    'One hundred and sixty-eight unbroken plasma streamers spiral from the upper chamber through the narrow quartz throat at zero into the lower pool; when the upper chamber empties, the vessel turns 180° under live rotating gravity and the pool climbs the wall to pour back through zero without a seam.',
    a => drawSmokedQuartzPlasma(a, 'bottle-180'), { day: 10, turnMs: 320, activeMotion: () => true }),
  make('plasma-spiral-galaxy-turnover', 'The turned lens · Differential spiral shear', 36, 9,
    'Lin & Shu, Astrophys. J. 140:646–655 (1964) · Alfvén, Nature 150:405 (1942)',
    'webgl_crt_plasma_vortex.html', 'mode=1', 'Plate · Spiral shear turnover',
    'Widen the vessel into an oblate lens where inner radii turn faster than outer ones: differential shear winds the plasma into multi-arm spirals feeding zero, holding an open eye inside the throat even as the lens turns 180°.',
    a => drawSmokedQuartzPlasma(a, 'galaxy-180'), { day: 10, turnMs: 320, activeMotion: () => true }),
  make('plasma-smoked-quartz-spout', 'Quartz hourglass · Drain and returning spout', 36, 22,
    'Savart (1833) · Rankine (1858) · Alfvén, Nature 150:405 (1942)',
    'webgl_crt_plasma_vortex.html', 'mode=2', 'Plate · Two-way quartz spout',
    'Hold the curved quartz vessel still while 168 plasma streamers alternate between a wide downward vortex drain and a tight counter-wound waterspout climbing back up through zero.',
    a => drawSmokedQuartzPlasma(a, 'bottle-spout'), { day: 10, turnMs: 320, activeMotion: () => true }),
  make('plasma-dual-tetra-spout', 'Dual tetrahedra · Flat-wall rebounds through zero', 36, 14,
    'Kepler, Harmonices Mundi (1619) · Savart (1833) · Alfvén (1942)',
    'webgl_crt_plasma_vortex.html', 'mode=3', 'Plate · Dual-tetrahedron spout',
    'Replace the round glass bulb with two point-reflected regular tetrahedra (T₊ = −T₋) meeting tip to tip at zero: without smooth circular walls, swirling plasma ricochets sharply off three flat faces at 120° angles before threading the apex.',
    a => drawSmokedQuartzPlasma(a, 'tetra-spout'), { day: 10, turnMs: 320, activeMotion: () => true }),
  make('plasma-double-cone-spout', 'Double cone · Smooth helices restored', 36, 14,
    'Minkowski (1908) · Rankine (1858) · Alfvén, Nature 150:405 (1942)',
    'webgl_crt_plasma_vortex.html', 'mode=4', 'Plate · Double-cone spout',
    'Restore circular symmetry around the axis on a 45° double cone (x² + z² = c²y²) beside the dual-tetrahedron vessel: flat-face ricochets give way at once to smooth conserved-momentum helices funneling through zero.',
    a => drawSmokedQuartzPlasma(a, 'cone-spout'), { day: 10, turnMs: 320, activeMotion: () => true }),

  make('eight-fill-and-empty', 'Revolved lemniscate · One lobe empties into the other', 32, 10,
    'Jacob Bernoulli, Acta Eruditorum (Sept. 1694): 336–339',
    'figure_eight_null_lightning.html', 'mode=0', 'Plate · Figure-eight pulse',
    'Revolve Jacob Bernoulli’s 1694 figure-eight ((x²+z²+2y²)² = 2A²(2y²−x²−z²)) to join two chambers into one continuous ∞ loop. Twenty-four streams travel together as a single pulse, emptying one lobe completely through zero into the opposite lobe and back without turning the vessel.',
    drawEightFillEmpty),
  make('zen-eight-pure-bolt', 'Figure-eight · One bolt on fixed stations', 32, 11,
    'Jacob Bernoulli, Acta Eruditorum (Sept. 1694): 336–339',
    'zen_figure_eight_lightning.html', 'mode=0', 'Plate · Single bolt on ∞',
    'Reduce the revolved lemniscate to a single travelling stroke pinned to fixed 1/36-radian stations so its bends never slip: twelve wall ricochets carry it around ∞, piercing zero at every half-turn.',
    drawZenPureBolt),
  make('zen-eight-branched', 'Figure-eight · Travelling branches and wall feet', 24, 15,
    'Jacob Bernoulli (1694) · Niemeyer, Pietronero & Wiesmann (1984)',
    'zen_figure_eight_lightning.html', 'mode=1', 'Plate · Branched ∞',
    'Anchor a travelling tree to twelve fixed knots around the lemniscate (crossing zero at every sixth knot): forks bud from root to tip and skate tangentially wherever they touch the unseen curved shell.',
    drawZenBranchedEight),
  make('zen-eight-tesla-coil', 'Figure-eight · Ten tendrils rooted at zero', 24, 10,
    'Jacob Bernoulli (1694) · Tesla, U.S. Patents 454,622 (1891) & 514,170 (1894)',
    'zen_figure_eight_lightning.html', 'mode=2', 'Plate · Star tendrils on ∞',
    'Root ten live plasma tendrils permanently at zero—five turning clockwise in the upper lobe and five counterclockwise in the lower lobe—each splitting into twin feet against the curved boundary of ∞.',
    drawZenTeslaEight),
  make('zen-eight-standing-flow', 'Figure-eight · Twenty-six streams in standing balance', 26, 12,
    'Jacob Bernoulli, Acta Eruditorum (Sept. 1694): 336–339',
    'zen_figure_eight_lightning.html', 'mode=3', 'Plate · Standing balance on ∞',
    'Thirteen clockwise and thirteen counterclockwise streams fill both lobes of the revolved lemniscate at once, holding fifty-fifty balance and zero net spin while every filament keeps crossing zero.',
    drawZenStandingFlow),
  make('evoked-eight-pathhome', 'Unwalled figure-eight · Integer shells and return', 64, 44,
    'Jacob Bernoulli (1694) · Kummer (1852) · Linnik (1957)',
    'evoked_figure_eight_pathhome.html', 'mode=0', 'Plate · Integer shells on ∞',
    'Draw no vessel wall: integer lattice points (x, y, z) ∈ Z³ satisfying the lemniscate quartic across dyadic scales A = 0, 1, 2, 4, 8, and 16 (1 → 2 → 18 → 42 → 138 → 706 points) evoke the figure-eight shells by nearest-neighbor walks before folding back to zero on carry.',
    drawEvokedEightPathhome,
    { wordAt: turn => { const n = ((turn % 64) + 64) % 64; return n >= 54 ? '00000' : (1 << Math.min(4, Math.max(0, Math.floor(n / 9) - 1))).toString(2).padStart(5, '0'); } }),
  make('evoked-earned-carry-cubes', 'Unwalled cubes · Scale earned only on carry', 64, 28,
    'Morton (1966) · Kummer, Crelle 44:93 (1852) · Hensel (1897)',
    'null_point_anthology.html', 'grp=3', 'Plate · Earned 2ᵏ cubes',
    'Forbid arbitrary camera zoom—let scale step outward only when a binary register overflows. Starting from {(0,0,0)}, eight points fill {±1}³ at fixed scale until 111₂ + 1 = 1000₂ earns the 2ᵏ pullback to sixty-four points in {±1,±3}³, and 111111₂ + 1 earns 512 points in {±1..±7}³ before 111111111₂ + 1 folds all shells home to zero.',
    drawEarnedCarryCubes,
    { day: 10, wordAt: earnedCarryWordAt }),
];
