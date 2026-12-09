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
    ? 'x² + z² − y² = 0 · pinched double cone · 0D singular apex chokes counter-current at (0,0,0)'
    : 'x² + z² − y² = ' + waist.toFixed(2) + '² · 32 straight skew lines weave an open air-core throat (air ↑ inside, water ↓ outside)');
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

  a.caption('Robinson / Penrose Hopf congruence (S¹ ↪ S³ → S²) · ' + shells + ' nested Villarceau torus shell' + (shells > 1 ? 's' : '') + ' · linking number = 1');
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
  a.caption('x(n) = ∑ dₖ(−2)ᵏ e_dₖ inside Stella Octangula · turn ' + maxN + ' / 255 · alternating +1, −2, +4, −8 homothety');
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
    a.label([-0.56, -0.54, 0], sign > 0 ? 'right-2D' : 'MIRROR-FLIPPED');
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
    a.label([0.56, -0.54, 0], sign > 0 ? 'right-3D (0° / 720°)' : 'right-3D (180° roll)');
  }

  a.caption('Antipodal passes = ' + passes.toFixed(2) + ' · 2D RP² mirror-flips handedness (det = −1), whereas 3D RP³ rolls 180° (det = +1) and resets at 720°');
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
  a.caption('Strike ' + (idx + 1) + ' / 12 · deterministic fractal bolt threads dead-center through (0,0,0) (' + (cur.pol > 0 ? '−cone → 0 → +cone' : '+cone → 0 → −cone') + ')');
}

const CUBE_C = 0.48;
const NULL_CUBE_PTS = Array.from({ length: 8 }, (_, n) => [
  (n & 1) ? CUBE_C : -CUBE_C,
  (n & 4) ? CUBE_C : -CUBE_C,
  (n & 2) ? CUBE_C : -CUBE_C,
]);
const NULL_CARRY_STEPS = Array.from({ length: 8 }, (_, n) => {
  const nxt = (n + 1) % 8;
  const pA = NULL_CUBE_PTS[n], pB = NULL_CUBE_PTS[nxt];
  const isNull = n === 3 || n === 7; // 011 -> 100 and 111 -> 000!
  return isNull
    ? { n, nxt, isNull: true, inB: buildDetBolt(pA, O, 400 + n, 0.18, 4), outB: buildDetBolt(O, pB, 500 + n, 0.18, 4) }
    : { n, nxt, isNull: false, edgeB: buildDetBolt(pA, pB, 600 + n, 0.20, 3) };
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
    const tip = partialPoly(a, st.edgeB.main, 0, clamp(u * 1.25, 0, 1), col(a, stepIdx < 4 ? gold : cyan), 1.8);
    st.edgeB.forks.forEach(fk => poly(a, fk, col(a, stepIdx < 4 ? gold : cyan), 0.85));
    if (tip) a.dot(tip, 3.8, col(a, ivory), true);
    a.dot(O, 3.0, gray(0.45), false);
  }
  const b0 = st.n.toString(2).padStart(3, '0'), b1 = st.nxt.toString(2).padStart(3, '0');
  a.caption(st.isNull
    ? '⚡ antipodal ripple carry ' + b0 + ' → (0,0,0) → ' + b1 + ' · bolt discharges dead-center through the null origin'
    : 'stepped leader ' + b0 + ' → ' + b1 + ' along {0,1}³ perimeter · accumulating toward 011 / 111 carry');
}

const NULL_SCALE_RADII = [0.16, -0.30, 0.54, -0.86, 0.54, -0.30];
const NULL_SCALE_LEGS = NULL_SCALE_RADII.map((sCur, k) => {
  const sPrev = NULL_SCALE_RADII[(k + NULL_SCALE_RADII.length - 1) % NULL_SCALE_RADII.length];
  const a0 = (k - 1) * 1.15, a1 = k * 1.15;
  const pFrom = [Math.abs(sPrev) * 0.55 * Math.cos(a0), sPrev, Math.abs(sPrev) * 0.55 * Math.sin(a0)];
  const pTo = [Math.abs(sCur) * 0.55 * Math.cos(a1), sCur, Math.abs(sCur) * 0.55 * Math.sin(a1)];
  return { sCur, pol: sCur > 0 ? 1 : -1, inB: buildDetBolt(pFrom, O, 800 + k), outB: buildDetBolt(O, pTo, 900 + k) };
});

function drawNullScaleSurge(a) {
  const period = 18, t = frame(a, period) + a.phase;
  const idx = Math.floor(t / 3) % 6, u = (t % 3) / 3;
  if (a.flag('trails')) {
    [0.16, 0.30, 0.54, 0.86].forEach(r => {
      const ring = Array.from({ length: 28 }, (_, i) => [r * 0.55 * Math.cos((i / 28) * tau), r, r * 0.55 * Math.sin((i / 28) * tau)]);
      poly(a, ring, gray(0.16), 0.65, true);
      poly(a, ring.map(([x, y, z]) => [x, -y, z]), gray(0.16), 0.65, true);
    });
  }
  const leg = NULL_SCALE_LEGS[idx];
  renderStrikePair(a, leg.inB, leg.outB, u, leg.pol > 0 ? gold : cyan, leg.pol > 0 ? cyan : gold);
  a.caption('Multi-scale null surge · collapse into (0,0,0) and erupt to scale ' + (leg.sCur > 0 ? '+' : '−') + Math.abs(leg.sCur).toFixed(2));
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
        // 3D Spine-Fan Magnetic Null B = (-x, -y, 2z) => div(B) = -1 - 1 + 2 = 0!
        const bx = -px, by = -py, bz = 2.0 * pz;
        dx += (dy * bz - dz * by) * bTwist;
        dy += (dz * bx - dx * bz) * bTwist;
        dz += (dx * by - dy * bx) * bTwist;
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
  { id: 'forked', eta: 2.6, bTwist: 0.0, maxIn: 52, maxOut: 96, title: 'Forked DBM (η = 2.6)' },
  { id: 'corona', eta: 1.1, bTwist: 0.0, maxIn: 76, maxOut: 140, title: 'Corona Bush (η = 1.1)' },
  { id: 'pinch',  eta: 2.2, bTwist: 1.45, maxIn: 62, maxOut: 112, title: 'Magneto-Pinch (J × B)' },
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

  const phaseTxt = u < 0.22 ? 'collector convergence → (0,0,0)' : u < 0.62 ? 'stepped leader & space-charge branches' : u < 0.86 ? '⚡ 30,400 K Kirchhoff return stroke' : 'Rayleigh–Plateau plasma decay';
  a.caption(bank.title + ' · ' + phaseTxt + (bankIdx === 2 ? ' · spine-fan null B = (−x, 2y, −z)' : ' · waist a = 0'));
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
    a.caption('Zero swirl (Lz = 0, waist a → 0) · air and water collide head-on at (0,0,0), stalling into Rayleigh–Taylor glug burps (' + Math.round(topFrac * 100) + '% stuck above)');
  } else if (mode === 'coupled') {
    a.caption(flipping
      ? '180° hourglass turnover · swapping full and empty chambers to restart the coupled cycle'
      : 'Coupled vortex + null lightning · open Rankine air-core throat lets counter-current air ↑ and dielectric bolt ⚡ share (0,0,0)');
  } else {
    a.caption(flipping
      ? '180° hourglass turnover · conserved volume V_top + V_bot = 100% flips across (0,0,0)'
      : 'Two-bottle Rankine tornado · V_top ' + Math.round(topFrac * 100) + '% + V_bot ' + Math.round(botFrac * 100) + '% = 100% · hollow air core vents ↑ while Savart bell drains ↓');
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

  if (!flipping) {
    const nStreams = 14;
    for (let s = 0; s < nStreams; s++) {
      const az0 = (s / nStreams) * tau + t * (s % 2 === 0 ? 0.65 : 0.48);
      const pts = [];
      const steps = 26;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const z = drainingDown
          ? lerpNum(Math.max(0.06, zTop), zBot, u)
          : lerpNum(Math.min(-0.06, zBot), Math.max(0.12, zTop + 0.14 * Math.sin(u * Math.PI)), u);
        const wR = bottleRadius(z) * 0.93;
        // Elastic wall-ricochet radial envelope |cos(...)| clamped strictly inside curved bottle wall!
        const bounce = Math.abs(Math.cos(u * Math.PI * 2.5 + s * 0.45 - t * 0.7));
        const rRaw = z >= 0 && !drainingDown
          ? wR * (0.14 + 0.78 * u * bounce) // upward waterspout flares into frothing umbrella fountain!
          : z < 0 && !drainingDown
            ? Math.min(wR, BOT_THROAT * 0.85 + 0.08 * Math.abs(z) + 0.04 * bounce) // tight roaring upward tornado core!
            : wR * (0.18 + 0.80 * bounce);
        const r = Math.min(wR, rRaw);
        const kink = Math.min(wR * 0.16, 0.025) * detHash(s * 97 + k * 13);
        const ang = az0 + (drainingDown ? 1 : -1) * u * 5.6;
        const x = clamp(r * Math.cos(ang) + kink, -wR, wR);
        const y = clamp(r * Math.sin(ang) - kink, -wR, wR);
        pts.push(zUp([x, y, z], sc));
      }
      poly(a, pts, col(a, drainingDown ? (s % 3 === 0 ? ivory : cyan) : (s % 3 === 0 ? gold : cyan)), s % 3 === 0 ? 1.55 : 1.05);
    }
    a.dot(O, 4.0, col(a, drainingDown ? cyan : gold), true);
  }

  a.caption(twoWay
    ? (drainingDown
      ? 'Two-way fluid-lightning vortex · Act I: draining Rankine whirlpool & elastic wall-bouncing Savart filaments ↓'
      : 'Two-way fluid-lightning vortex · Act II: upward waterspout tornado rebounds through (0,0,0) into umbrella fountain ↑')
    : (flipping
      ? 'Pure-line fluid-lightning · 180° physical bottle turnover resets gravitational head'
      : 'Pure-line fluid-lightning · 14 Newtonian filaments ricochet elastically off curved glass walls through (0,0,0)'));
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

// 5a. Fill & Empty Figure-8 (36 swirling wall-bouncing streams + frothing wall curls)
function drawEightFillEmpty(a) {
  const period = 32, t = frame(a, period) + a.phase;
  const sCenter = (t / period) * tau;
  drawEightShellGuide(a);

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
    const off = ((i / 24) - 0.5) * 0.85;
    const sH = sCenter + off + 0.55, sT = sCenter + off - 0.55;
    const pts = buildLatticeLockedChain(sT, sH, cfg, t * 0.25);
    const inPos = Math.sin(sCenter + off) >= 0;
    poly(a, pts, col(a, inPos ? cyan : gold), i % 4 === 0 ? 1.5 : 0.95);
    if (i % 4 === 0) a.dot(pts.at(-1), 2.4, col(a, ivory), true);
  }
  a.dot(O, 4.0, col(a, coral), true);
  a.caption('3D Bernoulli lemniscate (x²+z²+2y²)² = 2A²(2y²−x²−z²) · 24 swirling streams fill +lobe and empty into −lobe with zero turnover pause');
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
  a.caption('1 · Pure Zen Bolt · lattice-locked 1/36 rad corners ricochet around ∞ and thread (0,0,0) at s = kπ with zero aliasing');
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
  a.caption('2 · Zen Branched ∞ · C^∞ fixed-knot dendritic branches grow root-to-tip and skate tangentially along the curved ∞ wall');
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
  a.caption('3 · Tesla Coil ∞ · ten counter-rotating plasma tendrils stay anchored at (0,0,0) with glass-skating delta corona feet');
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
  a.caption('4 · Standing Flow · 26 counter-rotating chiral streams span both lobes of ∞ simultaneously through (0,0,0)');
}

// 5f. Evoked Containerless Integer-Shell Pathhome (evoked_figure_eight_pathhome.html Mode 1)
const EVOKED_SCALES = [0, 1, 3, 5, 8, 12, 17];
export const EVOKED_INT_SHELLS = EVOKED_SCALES.map(A => {
  if (A === 0) return { A: 0, pts: [[0, 0, 0]], tour: [[0, 0, 0]] };
  const pos = [], neg = [];
  for (let x = -A; x <= A; x++) {
    for (let y = -A; y <= A; y++) {
      for (let z = -A; z <= A; z++) {
        const cone = 2 * z * z - (x * x + y * y);
        if (cone <= 0) continue;
        const r2 = x * x + y * y + z * z;
        const aEff = Math.sqrt((2 * r2 * r2) / cone);
        if (Math.abs(aEff - A) <= 0.45) (z > 0 ? pos : neg).push([x, y, z]);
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
  // Zero container lines drawn! The unseen figure-8 is evoked solely by Z^3 integer shells & nearest-neighbor tours!
  const period = 64, n = frame(a, period), k = Math.floor(n / 8), ph = ((n % 8) + a.phase) / 8;
  const activeIdx = Math.min(k, 6);
  const maxA = a.flag('camera') ? Math.max(1, EVOKED_INT_SHELLS[activeIdx].A) : 17;
  const sc = 0.84 / maxA;

  for (let j = 0; j <= activeIdx; j++) {
    const sh = EVOKED_INT_SHELLS[j];
    const fold = k === 7 ? 1 - ph : 1;
    const spin = k === 7 ? ph * tau : 0;
    const mapPt = p => rotY3(zUp(p, sc * fold), spin);
    const pts = sh.pts.map(mapPt);
    const lim = j === k ? Math.max(1, Math.floor(ph * sh.tour.length)) : sh.tour.length;
    pts.forEach(p => a.dot(p, j === k ? 2.1 : 1.35, col(a, p[1] >= 0 ? cyan : gold), j <= k));
    if (a.flag('trails') && (j === k || k === 7)) {
      const tourPts = sh.tour.slice(0, j === k ? lim + 1 : Math.max(2, Math.floor((1 - ph) * sh.tour.length))).map(mapPt);
      poly(a, tourPts, col(a, j % 2 === 0 ? cyan : gold), j === k ? 1.45 : 0.85);
      if (tourPts.length) a.dot(tourPts.at(-1), 4.2, col(a, ivory), true);
    }
  }
  a.dot(O, k === 7 ? 4.2 + 2.5 * ph : 3.2, col(a, coral), true);
  a.caption(k === 7
    ? 'All seven Z³ integer figure-8 shells swirl back into the empty origin (0,0,0)'
    : 'Containerless Z³ lemniscate 2(x²+y²+z²)² ≈ ' + EVOKED_INT_SHELLS[k].A + '²(2y²−x²−z²) · ' + EVOKED_INT_SHELLS[k].pts.length + ' integer points');
}

// ============================================================================
// CATALOG EXPORT (21 INDIVIDUAL 3D STUDIES)
// ============================================================================

const GROUP = 'Vortices, bottles and null lightning';
const SRC_URL = 'https://github.com/jdc4444/geometry-of-nothing/blob/main/sources/mathematics-computation-and-science.md';

function make(id, title, period, previewTurn, source, details, draw, extra = {}) {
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
    details,
    wordAt: turn => (((turn % period) + period) % period).toString(2).padStart(5, '0'),
    draw,
    ...extra,
  };
}

export const studies = [
  make('fable-air-core-hyperboloid', 'Air-core hyperboloid · Straight lines weave an open throat', 32, 6,
    'Monge (1795) · Rankine (1858) · fable_eight_shapes.html (Mode 1)',
    'Two chiral families of 16 straight lines sweep the one-sheet hyperboloid x² + z² − y² = a². While waist a > 0, rising inner air (+Y) and descending outer water (−Y) pass simultaneously without collision; at turn 24 (a = 0) the surface pinches into a singular double cone and chokes flow at (0,0,0).',
    drawFableHyperboloid),
  make('fable-robinson-hopf', 'Robinson–Penrose Hopf congruence · Linked Villarceau tori', 30, 22,
    'Villarceau (1848) · Hopf (1931) · Penrose (1967) · fable_eight_shapes.html (Mode 2)',
    'Complex-shifting a null light cone (zᵃ → zᵃ + i bᵃ) opens its singular apex into Ivor Robinson and Roger Penrose’s twisting ray congruence: stereographic Hopf fibers S¹ ↪ S³ → S² forming nested tori of linked Villarceau circles (linking number = 1) around the central axis fiber.',
    drawFableHopf),
  make('fable-leap-stella', 'Leap (−2)ᵏ trajectory inside the Stella Octangula', 64, 48,
    'Grünwald (1885) · Hutchinson (1981) · Kepler (1619) · fable_eight_shapes.html (Mode 3)',
    'Overlays the 256-step geometric homothety x(n) = ∑ dₖ(−2)ᵏ e_dₖ (Hausdorff dimension log 4 / log 2 = 2 via open-set condition) directly inside the centered Stella Octangula parity cage, contrasting geometric (−2)ᵏ sign-inversion across (0,0,0) with carry-subtracting base −4.',
    drawFableLeapStella),
  make('fable-rp2-vs-rp3', 'Antipodal seam · 2D RP² mirror flip vs. 3D RP³ 180° roll', 32, 16,
    'Dirac (1942) · SO(3) ≅ RP³ · fable_eight_shapes.html (Mode 4)',
    'Side-by-side 3D test of orientation across an antipodal boundary identification: on a 2D projective disk RP², one pass flips one transverse axis (det = −1, mirror-reversing right to left); on a 3D projective ball RP³ ≅ SO(3), one pass flips both transverse axes (det = +1, a proper 180° roll) and two passes (720°) restore the frame.',
    drawFableRP2vsRP3, { planar: true }),

  make('null-lightning-back-forth', 'Null-point lightning · Twelve deterministic strikes across 0', 24, 9,
    'Niemeyer, Pietronero & Wiesmann (1984) · null_point_lightning.html (Mode 1)',
    'Twelve bipolar fractal lightning bolts with Lichtenberg twigs converge into the singular pinch (0,0,0) and erupt out the opposite cone. Because every vertex is a pure deterministic hash of its stroke index, scrubbing forward or backward recalls the exact same jagged 3D trajectory.',
    drawNullBackForth),
  make('null-lightning-carry-strike', 'Null-point lightning · Binary {0,1}³ carry discharge', 16, 7,
    'Hamming (1950) · Kummer (1852) · null_point_lightning.html (Mode 2)',
    'A stepped leader walks the perimeter of the centered {0,1}³ cube; on the antipodal ripple carries 011 → 100 and 111 → 000, the potential difference spans opposite corners and fires dead-center through the empty origin (0,0,0).',
    drawNullCarryStrike),
  make('null-lightning-scale-surge', 'Null-point lightning · Multi-scale cone surge', 18, 10,
    'Niemeyer, Pietronero & Wiesmann (1984) · null_point_lightning.html (Mode 3)',
    'Multi-scale dielectric surges collapse inward to (0,0,0) and re-emerge at alternating positive and negative cone scales (+0.16, −0.30, +0.54, −0.86), turning the dimensionless origin into a scale-handoff pivot.',
    drawNullScaleSurge),

  make('dbm-forked-lightning', '3D dielectric breakdown · Forked leader and return stroke (η = 2.6)', 24, 16,
    'Niemeyer, Pietronero & Wiesmann, Phys. Rev. Lett. 52:1033 (1984) · Mode 1',
    'Three-dimensional Coulomb-screened Dielectric Breakdown Model (growth probability p ∝ |E|^η with η = 2.6): an inbound collector tree drains space charge into (0,0,0), an outbound forked leader races across the opposite cone, and leaf-to-root Kirchhoff current conservation lights the 30,400 K return-stroke trunk.',
    a => drawDBMPreset(a, 0)),
  make('dbm-corona-bush', '3D dielectric breakdown · Corona streamer bush (η = 1.1)', 24, 15,
    'Niemeyer, Pietronero & Wiesmann, Phys. Rev. Lett. 52:1033 (1984) · Mode 2',
    'Lowering the dielectric exponent to η = 1.1 weakens electrostatic tip competition, replacing single-channel lightning selection with a broad 3D space-charge corona streamer bush around the (0,0,0) waist.',
    a => drawDBMPreset(a, 1)),
  make('dbm-magneto-pinch', '3D dielectric breakdown · Spine-fan magnetic null pinch (J × B)', 24, 16,
    'Priest & Titov, Phil. Trans. R. Soc. A 354:2951 (1996) · Mode 3',
    'Embeds the 3D dielectric breakdown leader inside a divergence-free spine-fan magnetic null B = (−x, 2y, −z) (streamlines r²|y| = const meeting at 0): Lorentz J × B forces twist the converging and diverging plasma leaders helically around the vertical spine.',
    a => drawDBMPreset(a, 2)),

  make('bottle-swirling-vortex', 'Two-bottle water tornado · Rankine air-core counter-current', 36, 12,
    'Savart (1833) · Rankine (1858) · water_tornado_bottles.html (Mode 1)',
    'Conserved angular momentum spins the upper chamber into a Rankine whirlpool whose centrifugal pressure drop opens a hollow air-core chimney through (0,0,0): air vents continuously upward inside while a Savart liquid bell drains smoothly downward, followed by a 180° hourglass turnover.',
    a => drawBottleVortex(a, 'swirl')),
  make('bottle-null-vortex-lightning', 'Two-bottle tornado + triaxial null-point lightning', 36, 15,
    'Rankine (1858) · Niemeyer et al. (1984) · water_tornado_bottles.html (Mode 2)',
    'Couples the hydrodynamic Rankine whirlpool and its open air-core throat directly with the triaxial dielectric null-point lightning bolt, threading rising air, falling water and return-stroke plasma simultaneously through (0,0,0).',
    a => drawBottleVortex(a, 'coupled')),
  make('bottle-choked-glug', 'Two-bottle control · Zero-swirl choked glugging', 36, 14,
    'Rayleigh (1882) · Taylor (1950) · water_tornado_bottles.html (Mode 3)',
    'Control draft with zero angular momentum (Lz = 0): without a centrifugal air core, waist radius a collapses to 0, water and rising air collide head-on at the neck, and drainage stalls into intermittent Rayleigh–Taylor burping air slugs.',
    a => drawBottleVortex(a, 'glug')),
  make('fluid-lightning-turnover', 'Pure-line fluid lightning · Elastic bottle-wall ricochet and flip', 32, 11,
    'Savart (1833) · Bridson et al. (2007) · fluid_lightning_lines.html (Mode 1)',
    'Fourteen Newtonian conserved fluid-lightning filaments spiral down the upper glass bulb, ricocheting elastically off the curved wall envelope into (0,0,0) and flaring into a lower Savart curtain before a 180° physical bottle turnover.',
    a => drawFluidLightningBottles(a, false)),
  make('fluid-lightning-waterspout', 'Pure-line fluid lightning · Two-way rebounding waterspout', 32, 22,
    'Rankine (1858) · Bridson et al. (2007) · fluid_lightning_lines.html (Mode 2)',
    'Continuous two-way MHD fluid-lightning cycle without flipping the bottles: Act I drains downward as a swirling Savart curtain; Act II sucks a tight upward waterspout tornado back through (0,0,0) that erupts into an umbrella fountain.',
    a => drawFluidLightningBottles(a, true)),

  make('eight-fill-and-empty', 'Figure-eight lemniscate · Continuous fill and empty around ∞', 32, 10,
    'Jacob Bernoulli, Acta Eruditorum 336–340 (1694) · figure_eight_null_lightning.html',
    'Revolving Jacob Bernoulli’s 1694 lemniscate with √2 radial width ((x²+z²+2y²)² = 2A²(2y²−x²−z²)) closes the two bottles into a single topological ∞ loop: 24 swirling wall-bouncing streams sweep continuously from +lobe through (0,0,0) into −lobe and back with zero turnover pause.',
    drawEightFillEmpty),
  make('zen-eight-pure-bolt', 'Zen figure-eight · Lattice-locked zero-aliasing single bolt', 32, 11,
    'Jacob Bernoulli (1694) · zen_figure_eight_lightning.html (Mode 1)',
    'A single Zen bolt samples fixed 1/36-radian lattice corners along the 3D Bernoulli lemniscate so fractal kinks never slide or alias, ricocheting twelve times off the curved ∞ wall and piercing (0,0,0) at every s = kπ.',
    drawZenPureBolt),
  make('zen-eight-branched', 'Zen figure-eight · C^∞ root-to-tip dendritic branches', 24, 15,
    'Jacob Bernoulli (1694) · Niemeyer et al. (1984) · zen_figure_eight_lightning.html (Mode 2)',
    'Progressive root-to-tip dendritic fractal lightning anchored on fixed s_m = m(π/6) lemniscate knots (crossing 0 at every 6th knot), sprouting secondary forks and tangential glass-skating corona feet wherever leaders touch the ∞ boundary.',
    drawZenBranchedEight),
  make('zen-eight-tesla-coil', 'Zen figure-eight · Counter-rotating Tesla plasma tendrils', 24, 10,
    'Jacob Bernoulli (1694) · Tesla, U.S. Patent 454,622 (1891) · Mode 3',
    'Ten living plasma-globe tendrils stay permanently rooted at the central null electrode (0,0,0)—five precessing clockwise in the upper lobe and five counterclockwise in the lower lobe—terminating in bifurcating delta-corona feet on the ∞ shell.',
    drawZenTeslaEight),
  make('zen-eight-standing-flow', 'Zen figure-eight · 26-stream chiral standing flow', 26, 12,
    'Jacob Bernoulli (1694) · zen_figure_eight_lightning.html (Mode 4)',
    'Twenty-six counter-rotating chiral streams populate the entire 3D figure-eight lemniscate at once, crossing smoothly through (0,0,0) in steady counter-precession with zero net torque.',
    drawZenStandingFlow),
  make('evoked-eight-pathhome', 'Containerless figure-eight · Integer Z³ shells and return home', 64, 44,
    'Jacob Bernoulli (1694) · Linnik (1957) · evoked_figure_eight_pathhome.html',
    'Draws zero container lines: exact integer triples (x, y, z) ∈ Z³ satisfying 2(x²+y²+z²)² ≈ A²(2y²−x²−z²) across seven shells A ∈ {0, 1, 3, 5, 8, 12, 17} are visited by a nearest-neighbor figure-eight tour (0 → +lobe → 0 → −lobe → 0) before folding back into the origin.',
    drawEvokedEightPathhome),
];
