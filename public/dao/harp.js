// Native 3D/4D Dao vector studies:
// 1. plexus-vector-loom      — Gabriel Dawe-inspired ruled hyperbolic RoPE vector sheets in 4D.
// 2. shi-sticks-harp         — The 50 Dayan stalks (Xici I.9: 49 active + 1 observer forepillar)
//                              transforming from 3D Shì / Mikado pick-up sticks (L0) through
//                              mod-4 remainder fans (L14) to an exponential RoPE Concert Harp (L28).
// 3. thought-shell-loom-bolt — Reconciling nearest-neighbor shell walk (Z³), ruled Rank-1 loom
//                              waist at zero, and forked null-point carry lightning into next scale.
// 4. tokyoness-and-fork-space — Diagonal ray rulers ("Tokyoness"), nested local tool rooms
//                              ("Dive: Scoop × Fork × Slice"), and zero-waist universal axes ("1 → N Fork").
import { stalkFrequencyHz } from './sound.js';

const tau = 2 * Math.PI;
const gold = '#d89a43';
const gray = alpha => 'rgba(127,127,127,' + alpha.toFixed(3) + ')';
const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (p, s) => [p[0] * s, p[1] * s, p[2] * s];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const SPECTRAL_STOPS = [
  [222, 34, 76],   // 0.00 Crimson (longest RoPE wavelength / bass C1 = 32 Hz)
  [245, 112, 24],  // 0.18 Vermilion
  [238, 190, 24],  // 0.34 Solar Gold
  [36, 188, 96],   // 0.50 Emerald
  [14, 178, 214],  // 0.68 Prismatic Cyan
  [52, 110, 240],  // 0.84 Ultramarine
  [156, 68, 238],  // 1.00 Spectral Violet (shortest RoPE wavelength / treble B7 = 3888 Hz)
];

function spectralHex(u, alpha = 1) {
  const x = Math.max(0, Math.min(1, u)) * (SPECTRAL_STOPS.length - 1);
  const i = Math.min(SPECTRAL_STOPS.length - 2, Math.floor(x));
  const f = x - i;
  const A = SPECTRAL_STOPS[i], B = SPECTRAL_STOPS[i + 1];
  const r = Math.round(A[0] + (B[0] - A[0]) * f);
  const g = Math.round(A[1] + (B[1] - A[1]) * f);
  const b = Math.round(A[2] + (B[2] - A[2]) * f);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')';
}

function mulberry32(seed) {
  let a = seed;
  return () => {
    a += 0x6D2B79F5;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2D segment intersection returning [u_on_AB, v_on_CD] if interior crossing occurs
function segCross2D(ax, ay, bx, by, cx, cy, dx, dy, margin = 0.03) {
  const rx = bx - ax, ry = by - ay;
  const sx = dx - cx, sy = dy - cy;
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-6) return null;
  const qpx = cx - ax, qpy = cy - ay;
  const u = (qpx * sy - qpy * sx) / den;
  const v = (qpx * ry - qpy * rx) / den;
  if (u >= margin && u <= 1 - margin && v >= margin && v <= 1 - margin) return [u, v];
  return null;
}

function pointSegDist2D(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const l2 = vx * vx + vy * vy;
  if (l2 < 1e-4) return [Math.hypot(px - ax, py - ay), 0.5];
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2));
  return [Math.hypot(px - (ax + t * vx), py - (ay + t * vy)), t];
}

// ---------------------------------------------------------------------------
// Study 1: The Plexus vector loom · 4D hyperbolic RoPE sheets
// 4 intersecting ruled fans x 28 threads = 112 straight spectral filaments.
// Cycles across: Atrium Prism (0..7) -> 4D Shaftway (8..15) ->
//                Rank-1 Pinch Cone (16..23) -> Horizon Saddle (24..31).
// ---------------------------------------------------------------------------
const LOOM_FANS = 4;
const LOOM_N = 28;
const LOOM_TOTAL = LOOM_FANS * LOOM_N;

const loomThreads = Array.from({ length: LOOM_TOTAL }, (_, idx) => ({
  fan: Math.floor(idx / LOOM_N),
  k: idx % LOOM_N,
  u: (idx % LOOM_N) / (LOOM_N - 1),
  amp: 0,
  vel: 0,
  endA: [0, 0, 0],
  endB: [0, 0, 0],
}));
let loomLastMs = 0;

function loomPose(mode, fan, u, twist) {
  const s = u * 2 - 1;
  if (mode === 0) {
    // Crossed Atrium Prism (4 hyperbolic ceiling-to-wall fans)
    if (fan === 0) return [[s * 0.98, 0.94, -0.68], [0.88, -0.92 + u * 0.72, s * 0.88 * Math.cos(twist * 0.3)]];
    if (fan === 1) return [[-0.88, 0.90 - u * 0.68, s * 0.86], [-s * 0.96, -0.94, 0.68]];
    if (fan === 2) return [[0.76 * Math.cos(twist * 0.4), 0.94, s * 0.92], [-s * 0.92, -0.94, -0.78]];
    return [[-s * 0.88, 0.84, 0.82], [0.92, -0.88 + (1 - u) * 0.55, -s * 0.84]];
  }
  if (mode === 1) {
    // 4D Hypercube Shaftway: stereographic (x, y, z, w) rotation down square atrium
    const ang = fan * (Math.PI / 2);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot2 = (x, y) => [x * ca - y * sa, x * sa + y * ca];
    const pOuter = rot2(s * 0.96, 0.96);
    const pInner = rot2(-s * 0.46, -0.46);
    const wRot = twist * 0.75 + u * 1.1;
    const zA = 0.72 * Math.cos(wRot), zB = -0.78 * Math.sin(wRot);
    return [[pOuter[0], pOuter[1], zA], [pInner[0], pInner[1], zB]];
  }
  if (mode === 2) {
    // Rank-1 Singular Bottleneck Cone (U * Sigma * V^T waist pinch at center)
    const thetaTop = fan * (Math.PI / 2) + u * 1.75 + twist * 0.45;
    const thetaBot = thetaTop + Math.PI * 0.86;
    return [
      [Math.cos(thetaTop) * 0.96, 0.96, Math.sin(thetaTop) * 0.96],
      [Math.cos(thetaBot) * 0.82, -0.96, Math.sin(thetaBot) * 0.82],
    ];
  }
  // Mode 3: Horizon Saddle Loom (wide mirrored hyperbolic paraboloid)
  const sign = fan % 2 === 0 ? 1 : -1;
  const wing = fan < 2 ? 1 : -1;
  return [
    [s * 1.06, sign * (0.14 + 0.78 * (u ** 1.15)), wing * (0.86 - u * 1.45)],
    [-s * 1.02, -sign * (0.12 + 0.76 * ((1 - u) ** 1.15)), -wing * (0.82 - (1 - u) * 1.42)],
  ];
}

function stepLoomPhysics() {
  const now = performance.now();
  const dt = loomLastMs ? Math.min(0.04, (now - loomLastMs) * 0.001) : 0.016;
  loomLastMs = now;
  for (const th of loomThreads) {
    if (Math.abs(th.amp) > 1e-4 || Math.abs(th.vel) > 1e-4) {
      const kStiff = 150 + th.u * 240;
      th.vel += (-kStiff * th.amp - 4.0 * th.vel) * dt;
      th.amp += th.vel * dt;
    }
  }
}

function hasLoomMotion() {
  return loomThreads.some(th => Math.abs(th.amp) > 0.002 || Math.abs(th.vel) > 0.01);
}

function drawPlexusLoom(a, fixedMode = null) {
  stepLoomPhysics();
  const period = fixedMode !== null ? 16 : 32;
  const turn = ((a.turn % period) + period) % period;
  const t = turn + a.phase;
  const mode = fixedMode !== null ? fixedMode : (Math.floor(turn / 8) % 4);
  const nextMode = fixedMode !== null ? fixedMode : ((mode + 1) % 4);
  const localT = (t % 8);
  const morph = fixedMode !== null ? 0 : (localT > 6.4 ? ease((localT - 6.4) / 1.6) : 0);
  const twist = (t / period) * tau;

  for (const th of loomThreads) {
    const [a0, b0] = loomPose(mode, th.fan, th.u, twist);
    const [a1, b1] = morph > 0 ? loomPose(nextMode, th.fan, th.u, twist) : [a0, b0];
    const A = morph > 0 ? mix(a0, a1, morph) : a0;
    const B = morph > 0 ? mix(b0, b1, morph) : b0;
    th.endA = A;
    th.endB = B;

    const vib = Math.min(1, Math.abs(th.amp) * 2.4);
    const col = a.flag('color') ? spectralHex(th.u, 0.56 + 0.42 * vib) : gray(0.45 + 0.5 * vib);
    const width = 0.95 + vib * 1.45;

    if (vib < 0.02) {
      a.line(A, B, col, width);
    } else {
      // Standing wave fundamental transverse displacement
      const segs = 6;
      let prev = A;
      for (let s = 1; s <= segs; s++) {
        const q = s / segs;
        const base = mix(A, B, q);
        const disp = Math.sin(Math.PI * q) * th.amp * 0.13;
        const cur = [base[0] + disp, base[1], base[2] - disp * 0.5];
        a.line(prev, cur, col, width);
        prev = cur;
      }
    }

    if (a.flag('trails') && (th.k === 0 || th.k === LOOM_N - 1)) {
      a.dot(A, 1.8, col, true);
      a.dot(B, 1.8, col, true);
    }
  }

  // Highlight Rank-1 singular pinch ring during mode 2
  const pinchStrength = mode === 2 ? 1 - morph : nextMode === 2 ? morph : 0;
  if (pinchStrength > 0.08 && a.flag('trails')) {
    a.ring([0, 0.04, 0], 0.085 * pinchStrength, a.flag('color') ? gold : null, 1.2);
  }

  const layerNum = Math.min(28, Math.round((t / period) * 28));
  const names = [
    'Crossed prism · four curved sheets ruled by straight lines alone',
    'Four-axis shaft · straight threads turning through depth',
    'Shared waist · all 112 straight threads pinch through one ring near zero',
    'Horizon saddle · mirrored hyperbolic sheets · sweep across threads to pluck',
  ];
  a.caption('Step ' + String(layerNum).padStart(2, '0') + ' of 28 · ' + names[mode]);
}

function loomPointerMove({ x, y, px, py, dragging, projectPoint }, sound) {
  if (dragging || px === null) return false;
  const speed = Math.hypot(x - px, y - py);
  if (speed < 1.5) return false;
  let hitAny = false;
  for (const th of loomThreads) {
    const pA = projectPoint(th.endA);
    const pB = projectPoint(th.endB);
    const hit = segCross2D(px, py, x, y, pA[0], pA[1], pB[0], pB[1], 0.02);
    if (hit) {
      const imp = Math.min(1.2, 0.25 + speed * 0.02);
      th.vel += imp;
      hitAny = true;
      if (sound?.enabled) {
        const idx = 1 + Math.round(th.u * 48);
        sound.pluckStalk(idx, { tensionMix: 0.92, pluckPos: hit[1], velocity: imp });
      }
    }
  }
  return hitAny;
}

// ---------------------------------------------------------------------------
// Study 2: Shì · Pick-up sticks to harmonic harp
// 50 Dayan stalks (Xici I.9: 大衍之數五十，其用四十有九):
//   Stalk #0    = untouched observer stalk (其一不用) -> Concert Harp Forepillar (64 Hz)
//   Stalks 1..49 = 49 active RoPE vector stalks (7 octaves x 7 Sanfen sunyi degrees,
//                  32 Hz -> 3888 Hz) morphing across:
//     Turns 0..13  (L0):  3D Shì / Mikado pick-up sticks with exact over/under crossings
//     Turns 14..25 (L14): Mod-4 Dayan remainder fans (揲之以四)
//     Turns 26..41 (L28): Exponential RoPE Concert Harp + 49-string harmonic sweep
// ---------------------------------------------------------------------------
const N_TOTAL = 50;
const N_ACTIVE = 49;
const SUBDIV = 12; // 12 depth-sorted 3D micro-segments per stalk -> exact over/under crossings

const stalks = Array.from({ length: N_TOTAL }, (_, i) => {
  const u = i === 0 ? 0 : (i - 1) / (N_ACTIVE - 1);
  return {
    id: i,
    u,
    s0A: [0, 0, 0],
    s0B: [0, 0, 0],
    s1A: [0, 0, 0],
    s1B: [0, 0, 0],
    s2A: [0, 0, 0],
    s2B: [0, 0, 0],
    curA: [0, 0, 0],
    curB: [0, 0, 0],
    amp: 0,
    vel: 0,
    harm2: 0,
    lift: 0,
    liftVel: 0,
    fault: 0,
    pinnedBy: [],
  };
});

function buildShiTargets(seed = 108) {
  const rand = mulberry32(seed);
  for (let i = 0; i < N_TOTAL; i++) {
    const sk = stalks[i];
    if (i === 0) {
      // Stalk #0: Observer stalk set aside at L0 -> upright Forepillar at L28
      sk.s0A = [-1.06, -0.74, -0.18];
      sk.s0B = [-0.96, 0.74, 0.18];
      sk.s1A = [-1.02, -0.84, -0.08];
      sk.s1B = [-0.98, 0.86, 0.08];
      sk.s2A = [-0.98, 0.94, 0.02];
      sk.s2B = [-0.98, -0.84, 0.02];
      continue;
    }

    const k = i - 1;
    const u = sk.u;

    // L0: Stratified 3D Mikado jackstraw cast so clear over/under free-stick hierarchy emerges
    const stratum = (k * 19 + Math.floor(rand() * 5)) % N_ACTIVE;
    const depthRank = (stratum / (N_ACTIVE - 1)) * 2 - 1; // -1 bottom .. +1 free top sticks
    const cx = (rand() - 0.5) * 0.72 + 0.05;
    const cy = (rand() - 0.5) * 0.62;
    const cz = depthRank * 0.44;
    const az = rand() * Math.PI;
    const dzTilt = (rand() - 0.5) * 0.34;
    const halfL = 0.74 + (1 - u) * 0.16;

    const dx = Math.cos(az) * halfL;
    const dy = Math.sin(az) * halfL;
    const dz = dzTilt * halfL;
    sk.s0A = [cx - dx, cy - dy, cz - dz];
    sk.s0B = [cx + dx, cy + dy, cz + dz];

    // L14: Shì division by fours (k mod 4 -> 4 crossed hyperbolic saddle fans)
    const bundle = k % 4;
    const bFrac = Math.floor(k / 4) / 12;
    const s = bFrac * 2 - 1;
    if (bundle % 2 === 0) {
      const sgn = bundle === 0 ? 1 : -1;
      sk.s1A = [s * 0.96, 0.86, sgn * 0.68 * Math.cos(bFrac * 1.35)];
      sk.s1B = [sgn * 0.74 * Math.cos(bFrac * 2.0), -0.86, -s * 0.92];
    } else {
      const sgn = bundle === 1 ? 1 : -1;
      sk.s1A = [sgn * 0.82, 0.80 - bFrac * 0.28, s * 0.92];
      sk.s1B = [-s * 0.95, -0.82, -sgn * 0.76];
    }

    // L28: Exponential Mersenne / RoPE Concert Harp (49 strings graded from bass to treble)
    const hx = -0.86 + u * 1.88;
    const neckY = -0.12 + 1.04 * Math.exp(-2.15 * u) + 0.12 * Math.sin(Math.PI * u * 1.15);
    const neckZ = 0.15 * Math.sin(u * Math.PI * 1.25 - 0.28);
    const boardY = -0.84 + 0.92 * (u ** 0.86);
    const boardZ = -0.12 * Math.sin(u * Math.PI);
    sk.s2A = [hx, neckY, neckZ];
    sk.s2B = [hx, boardY, boardZ];
  }
}
buildShiTargets(108);

const shiState = {
  hoveredId: -1,
  note: '',
  noteUntil: 0,
  lastMs: 0,
  lastAutoTurn: -1,
};

// Map turn t in [0, 42) to continuous normalized 4D depth w in [0, 1] (0=L0, 0.5=L14, 1=L28)
function shiDepthAt(t) {
  if (t < 11) return 0;
  if (t < 15) return ease((t - 11) / 4) * 0.5;
  if (t < 23) return 0.5;
  if (t < 27) return 0.5 + ease((t - 23) / 4) * 0.5;
  if (t < 39) return 1.0;
  return 1.0 - ease((t - 39) / 3);
}

function evalShiEnds(sk, w) {
  if (w <= 0.5) {
    const q = ease(w * 2);
    return [mix(sk.s0A, sk.s1A, q), mix(sk.s0B, sk.s1B, q)];
  }
  const q = ease((w - 0.5) * 2);
  return [mix(sk.s1A, sk.s2A, q), mix(sk.s1B, sk.s2B, q)];
}

function stepShiPhysics() {
  const now = performance.now();
  const dt = shiState.lastMs ? Math.min(0.04, (now - shiState.lastMs) * 0.001) : 0.016;
  shiState.lastMs = now;
  for (const sk of stalks) {
    const stiff = 140 + sk.u * 280;
    sk.vel += (-stiff * sk.amp - 3.8 * sk.vel) * dt;
    sk.amp += sk.vel * dt;
    sk.harm2 *= Math.exp(-5.0 * dt);
    sk.fault *= Math.exp(-4.0 * dt);
    sk.liftVel += (-92 * sk.lift - 9.2 * sk.liftVel) * dt;
    sk.lift += sk.liftVel * dt;
  }
}

function hasShiMotion() {
  return stalks.some(sk => Math.abs(sk.amp) > 0.002 || Math.abs(sk.vel) > 0.01 || Math.abs(sk.lift) > 0.002 || sk.fault > 0.02);
}

function computePinnedTopology(projectPoint) {
  const projA = stalks.map(sk => projectPoint(sk.curA));
  const projB = stalks.map(sk => projectPoint(sk.curB));
  const crossings = [];
  for (const sk of stalks) sk.pinnedBy.length = 0;

  for (let i = 1; i < N_TOTAL; i++) {
    const a0 = projA[i], b0 = projB[i];
    for (let j = i + 1; j < N_TOTAL; j++) {
      const a1 = projA[j], b1 = projB[j];
      const hit = segCross2D(a0[0], a0[1], b0[0], b0[1], a1[0], a1[1], b1[0], b1[1], 0.03);
      if (!hit) continue;
      // In Stage.project, larger z is closer to the orthographic camera!
      const zi = a0[2] + (b0[2] - a0[2]) * hit[0];
      const zj = a1[2] + (b1[2] - a1[2]) * hit[1];
      const dz = Math.abs(zi - zj);
      if (dz < 0.78) {
        if (zi > zj + 0.003) stalks[j].pinnedBy.push(i);
        else if (zj > zi + 0.003) stalks[i].pinnedBy.push(j);
        if (dz < 0.30) {
          crossings.push({ i, j, u: hit[0], p: mix(stalks[i].curA, stalks[i].curB, hit[0]) });
        }
      }
    }
  }
  return crossings;
}

function drawShiHarp(a, fixedW = null) {
  stepShiPhysics();
  const period = fixedW !== null ? 14 : 42;
  const turn = ((a.turn % period) + period) % period;
  const t = turn + a.phase;
  const w = fixedW !== null ? fixedW : shiDepthAt(t); // 0 = L0 Shì Sticks, 0.5 = L14 Mod-4 Loom, 1.0 = L28 RoPE Harp
  const stickAlpha = 1 - ease(w * 2.2);
  const harpAlpha = ease((w - 0.55) / 0.45);

  // Camera forward unit vector so picked L0 stalks lift straight toward viewer
  const cy = Math.cos(a.orbitYaw), sy = Math.sin(a.orbitYaw);
  const cp = Math.cos(a.orbitPitch), sp = Math.sin(a.orbitPitch);
  const camNormal = [sy * cp, sp, cy * cp];
  const camRight = [cy, 0, -sy];

  for (let i = 0; i < N_TOTAL; i++) {
    const sk = stalks[i];
    const [A0, B0] = evalShiEnds(sk, w);
    const liftOff = mul(camNormal, sk.lift * 0.16);
    sk.curA = add(A0, liftOff);
    sk.curB = add(B0, liftOff);
  }

  // Approximate screen projection in study coordinates for topological crossing check
  const localProject = p => {
    const v = sy * p[0] + cy * p[2];
    return [cy * p[0] - sy * p[2], cp * p[1] - sp * v, cp * v + sp * p[1]];
  };
  const crossings = stickAlpha > 0.15 ? computePinnedTopology(localProject) : [];
  let freeCount = 0;
  if (stickAlpha > 0.15) {
    for (let i = 1; i < N_TOTAL; i++) if (stalks[i].pinnedBy.length === 0) freeCount++;
  }

  // Subtle automated physical gestures tied cleanly to turn progression
  if (turn !== shiState.lastAutoTurn) {
    shiState.lastAutoTurn = turn;
    if (turn >= 2 && turn <= 10 && stickAlpha > 0.8) {
      // Gently test-lift a free top stalk during L0 inspection turns
      const freeStalks = stalks.slice(1).filter(s => s.pinnedBy.length === 0);
      if (freeStalks.length > 0) {
        const pick = freeStalks[turn % freeStalks.length];
        pick.liftVel += 0.72;
        pick.vel += 0.55;
      }
    } else if (turn >= 29 && turn <= 38 && harpAlpha > 0.85) {
      // Cascading 49-string harmonic glissando across the 7 Sanfen sunyi octaves
      const startIdx = 1 + (turn - 29) * 5;
      for (let j = startIdx; j < Math.min(N_TOTAL, startIdx + 5); j++) {
        stalks[j].vel += 0.85;
        stalks[j].harm2 = 0.36;
      }
    }
  }

  // 1. Concert Harp Harmonic S-Neck & Soundboard Arch as w -> 1 (L28)
  if (harpAlpha > 0.03) {
    const frameCol = a.flag('color')
      ? 'rgba(216,154,67,' + (0.58 * harpAlpha).toFixed(3) + ')'
      : gray(0.52 * harpAlpha);
    const frameW = 2.6 * harpAlpha;
    for (let i = 1; i < N_TOTAL; i++) {
      a.line(stalks[i - 1].curA, stalks[i].curA, frameCol, frameW);
      a.line(stalks[i - 1].curB, stalks[i].curB, frameCol, frameW * 1.15);
    }
  }

  // 2. Emit 12 depth-sorted 3D micro-segments per stalk with 'paper' occlusion gap
  const nowSec = performance.now() * 0.04;
  for (let i = 0; i < N_TOTAL; i++) {
    const sk = stalks[i];
    const isHov = shiState.hoveredId === i;
    const isFree = stickAlpha > 0.35 && i > 0 && sk.pinnedBy.length === 0;
    const vib = Math.min(1, Math.abs(sk.amp) * 2.2);

    const coreCol = i === 0
      ? (a.flag('color') ? gold : null)
      : sk.fault > 0.1
        ? (a.flag('color') ? '#ff4d6d' : null)
        : a.flag('color')
          ? spectralHex(sk.u, stickAlpha > 0.4 ? (isFree || isHov ? 0.98 : 0.76) : (0.78 + 0.22 * Math.min(1, vib + (isHov ? 1 : 0))))
          : (isFree || isHov || harpAlpha > 0.4 ? null : gray(0.68));

    const baseW = i === 0
      ? 2.8 + 1.1 * harpAlpha
      : 2.35 * stickAlpha + 1.25 * (1 - stickAlpha);
    const strokeW = baseW + (isHov ? 1.3 : 0) + (isFree ? 0.35 : 0) + vib * 0.85;
    const gapBack = mul(camNormal, -0.004);

    let prevPt = null;
    for (let m = 0; m <= SUBDIV; m++) {
      const s = m / SUBDIV;
      // Continuous modal morph: free-free rigid Euler-Bernoulli rod rock/flex (L0) -> pinned harp standing wave sin(pi*s) (L28)
      const pinnedDisp = Math.sin(Math.PI * s) * sk.amp * 0.11 + Math.sin(2 * Math.PI * s) * sk.harm2 * 0.045 * Math.sin(nowSec + i);
      const freeRodDisp = (Math.sin(Math.PI * s) * 0.6 + (s - 0.5) * 0.48) * sk.amp * 0.11 * stickAlpha;
      const disp = pinnedDisp * (1 - 0.35 * stickAlpha) + freeRodDisp;
      const pt = add(mix(sk.curA, sk.curB, s), mul(camRight, disp));

      if (prevPt) {
        // Architectural 'paper' gap halo slightly behind each rod segment -> razor-sharp over/under crossings!
        if (stickAlpha > 0.06 || isHov || i === 0) {
          a.line(add(prevPt, gapBack), add(pt, gapBack), 'paper', strokeW + 2.1 * Math.max(stickAlpha, isHov ? 0.85 : 0.25));
        }
        a.line(prevPt, pt, coreCol, strokeW);
      }
      prevPt = pt;
    }

    // Stalk end-ferrules & harp tuning pins
    const pinR = i === 0 ? 3.0 : isHov ? 2.8 : isFree ? 2.1 : 1.35;
    a.dot(sk.curA, pinR, coreCol, i === 0 || isFree || isHov || harpAlpha > 0.5);
    a.dot(sk.curB, pinR, coreCol, i === 0 || isFree || isHov || harpAlpha > 0.5);
  }

  // 3. Optional 3D crossing tension rings (勢 shì) on hovered stalk or Trails layer
  if (a.flag('trails') && crossings.length > 0) {
    for (let c = 0; c < crossings.length; c++) {
      const cr = crossings[c];
      const highlight = shiState.hoveredId > 0 && (cr.i === shiState.hoveredId || cr.j === shiState.hoveredId);
      if (!highlight && c % 4 !== 0) continue;
      a.ring(cr.p, highlight ? 0.036 : 0.022, highlight ? (a.flag('color') ? gold : null) : gray(0.32), highlight ? 1.3 : 0.75);
    }
  }

  if (a.flag('labels') && harpAlpha > 0.75) {
    a.label([-0.98, 1.06, 0], '其一 · 64 Hz');
    a.label([-0.80, -0.96, 0], '32 Hz');
    a.label([0.96, 0.22, 0], '3888 Hz');
  }

  if (shiState.note && performance.now() < shiState.noteUntil) {
    a.caption(shiState.note);
    return;
  }

  const layerNum = Math.round(w * 28);
  if (w < 0.18) {
    a.caption('筮 Shì · Fifty yarrow stalks (forty-nine cast, one set aside) · ' + freeCount + ' free on top · click a stalk to lift');
  } else if (w < 0.72) {
    a.caption('揲之以四 · Step ' + String(layerNum).padStart(2, '0') + ' · sorting by fours weaves four remainder fans');
  } else {
    a.caption('Forty-nine strings (32–3888 Hz) beside the fiftieth pillar (64 Hz) · sweep to sound');
  }
}

function shiWordAt(turn) {
  const t = ((turn % 42) + 42) % 42;
  const w = shiDepthAt(t);
  const layer = Math.round(w * 28);
  // 6-bit binary word encoding layer index 0..28 + Dayan active parity bit
  return ((layer << 1) | (t % 2)).toString(2).padStart(6, '0');
}

function shiSoundTurn(turn, _clockVal, sound) {
  const t = ((turn % 42) + 42) % 42;
  if (t === 0) {
    // Forepillar 64 Hz ground + wooden stalk cast triad
    sound.pluckStalk(0, { tensionMix: 0.15, pluckPos: 0.5, velocity: 0.7 });
    setTimeout(() => sound.pluckStalk(15, { tensionMix: 0.05, pluckPos: 0.27, velocity: 0.65 }), 40);
    return;
  }
  if (t >= 2 && t <= 10) {
    // Euler-Bernoulli free-free wooden yarrow rod plucks (tensionMix = 0)
    const idx = 1 + ((t * 5) % 49);
    sound.pluckStalk(idx, { tensionMix: 0.04, pluckPos: 0.24, velocity: 0.7 });
  } else if (t >= 15 && t <= 22) {
    // Mod-4 remainder bundle harmonic intervals (partial tension w = 0.5)
    const bundle = (t - 15) % 4;
    sound.pluckStalk(8 + bundle * 7, { tensionMix: 0.52, pluckPos: 0.31, velocity: 0.72 });
    setTimeout(() => sound.pluckStalk(12 + bundle * 7, { tensionMix: 0.52, pluckPos: 0.31, velocity: 0.55 }), 45);
  } else if (t === 27) {
    // Arrival on L28 Harp: 64 Hz Forepillar + 128/192/256 Hz Gong-Zhi anchor
    sound.pluckStalk(0, { tensionMix: 1.0, pluckPos: 0.5, velocity: 0.85 });
    setTimeout(() => sound.pluckStalk(15, { tensionMix: 1.0, pluckPos: 0.33, velocity: 0.75 }), 50);
  } else if (t >= 29 && t <= 38) {
    // 7-octave Sanfen sunyi concert harp glissando!
    const startIdx = 1 + (t - 29) * 5;
    for (let k = 0; k < 5; k++) {
      const idx = startIdx + k;
      if (idx < N_TOTAL) {
        setTimeout(() => {
          sound.pluckStalk(idx, { tensionMix: 1.0, pluckPos: 0.28, velocity: 0.68 });
        }, k * 42);
      }
    }
  }
}

function shiPointerMove({ x, y, px, py, dragging, projectPoint, turn, phase }, sound) {
  if (dragging) return false;
  const w = shiDepthAt(((turn % 42) + 42) % 42 + phase);

  // Update hovered stalk (favoring stalks closer to camera at cursor)
  let bestId = -1;
  let bestScore = 13;
  const pA = stalks.map(sk => projectPoint(sk.curA));
  const pB = stalks.map(sk => projectPoint(sk.curB));

  for (let i = 0; i < N_TOTAL; i++) {
    const [d, s] = pointSegDist2D(x, y, pA[i][0], pA[i][1], pB[i][0], pB[i][1]);
    const zAt = pA[i][2] + (pB[i][2] - pA[i][2]) * s;
    const score = d - zAt * 0.9; // larger zAt = closer to camera = wins tie-break!
    if (d < 11 && score < bestScore) {
      bestScore = score;
      bestId = i;
    }
  }
  const changedHover = bestId !== shiState.hoveredId;
  shiState.hoveredId = bestId;

  // Check real pointer-sweep string/stalk crossings (Young-Fourier position-sensitive strumming!)
  let hitAny = false;
  if (px !== null) {
    const speed = Math.hypot(x - px, y - py);
    if (speed > 1.4) {
      for (let i = 0; i < N_TOTAL; i++) {
        const hit = segCross2D(px, py, x, y, pA[i][0], pA[i][1], pB[i][0], pB[i][1], 0.02);
        if (hit) {
          const s0 = hit[1]; // exact fractional pluck position along stalk/string!
          const imp = Math.min(1.3, 0.28 + speed * 0.022);
          stalks[i].vel += imp;
          stalks[i].harm2 = imp * 0.42 * Math.abs(Math.sin(2 * Math.PI * s0));
          hitAny = true;
          if (sound?.enabled) {
            sound.pluckStalk(i, { tensionMix: w, pluckPos: s0, velocity: imp });
          }
        }
      }
    }
  }
  return changedHover || hitAny;
}

function shiClick({ x, y, projectPoint, turn, phase }, sound) {
  const w = shiDepthAt(((turn % 42) + 42) % 42 + phase);
  const pA = stalks.map(sk => projectPoint(sk.curA));
  const pB = stalks.map(sk => projectPoint(sk.curB));

  let bestId = -1;
  let bestScore = 15;
  let bestS0 = 0.35;

  for (let i = 0; i < N_TOTAL; i++) {
    const [d, s] = pointSegDist2D(x, y, pA[i][0], pA[i][1], pB[i][0], pB[i][1]);
    const zAt = pA[i][2] + (pB[i][2] - pA[i][2]) * s;
    const score = d - zAt * 0.9;
    if (d < 13 && score < bestScore) {
      bestScore = score;
      bestId = i;
      bestS0 = s;
    }
  }

  if (bestId < 0) return false;
  const sk = stalks[bestId];

  if (w < 0.22 && bestId > 0) {
    // Recompute exact current camera-space crossings before testing Mikado pick
    computePinnedTopology(projectPoint);
    if (sk.pinnedBy.length === 0) {
      sk.liftVel = 1.45;
      sk.vel += 0.95;
      shiState.note = 'Stalk ' + sk.id + ' lies free on top · lifts clear (' + Math.round(stalkFrequencyHz(sk.id)) + ' Hz)';
      shiState.noteUntil = performance.now() + 2800;
      if (sound?.enabled) sound.pluckStalk(sk.id, { tensionMix: 0.04, pluckPos: bestS0, velocity: 1.0 });
    } else {
      sk.liftVel = 0.5;
      sk.fault = 1.0;
      for (let p = 0; p < sk.pinnedBy.length; p++) {
        const pin = stalks[sk.pinnedBy[p]];
        pin.vel += 0.85;
        pin.fault = 1.0;
        if (sound?.enabled && p < 3) {
          setTimeout(() => sound.pluckStalk(pin.id, { tensionMix: 0.02, pluckPos: 0.15, velocity: 0.6, fault: true }), 30 * (p + 1));
        }
      }
      shiState.note = 'Stalk ' + sk.id + ' lies beneath ' + sk.pinnedBy.length + ' crossing stalk' + (sk.pinnedBy.length > 1 ? 's' : '');
      shiState.noteUntil = performance.now() + 2800;
      if (sound?.enabled) sound.pluckStalk(sk.id, { tensionMix: 0.02, pluckPos: bestS0, velocity: 0.85, fault: true });
    }
  } else {
    sk.vel += 1.2;
    sk.harm2 = 0.48 * Math.abs(Math.sin(2 * Math.PI * bestS0));
    const hz = Math.round(stalkFrequencyHz(sk.id) * 10) / 10;
    shiState.note = (sk.id === 0 ? 'Fiftieth stalk · pillar · ' : 'String ' + sk.id + ' · ') +
      hz + ' Hz · plucked at ' + bestS0.toFixed(2);
    shiState.noteUntil = performance.now() + 2600;
    if (sound?.enabled) sound.pluckStalk(sk.id, { tensionMix: w, pluckPos: bestS0, velocity: 1.0 });
  }
  return true;
}

// ---------------------------------------------------------------------------
// Study 3: One thought · Shell walk, loom waist, and bolt through zero
// Unites nearest-neighbor Z^3 shell tour (x^2+y^2+z^2 = 41), 28 straight ruled
// loom threads pinching through one Rank-1 waist at (0,0,0), and multi-forked
// Lichtenberg carry lightning draining into zero and bursting out into a new
// (-2)^k scale ring.
// ---------------------------------------------------------------------------
const THOUGHT_SHELL = (() => {
  const m = 41, lim = Math.floor(Math.sqrt(m)), raw = [];
  for (let x = -lim; x <= lim; x++) {
    for (let y = -lim; y <= lim; y++) {
      for (let z = -lim; z <= lim; z++) {
        if (x * x + y * y + z * z === m) {
          raw.push([(x / lim) * 0.80, 0.36 + Math.abs(y / lim) * 0.48, (z / lim) * 0.80]);
        }
      }
    }
  }
  let cur = 0;
  const path = [];
  while (raw.length) {
    const p = raw.splice(cur, 1)[0];
    path.push(p);
    let best = Infinity;
    cur = 0;
    for (let i = 0; i < raw.length; i++) {
      const q = raw[i];
      const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
      if (d < best) { best = d; cur = i; }
    }
  }
  return path;
})();

function makeBoltChain(A, B, steps, jitter, seed) {
  const rnd = mulberry32(seed);
  const pts = [A];
  for (let k = 1; k < steps; k++) {
    const f = k / steps;
    const env = Math.sin(f * Math.PI);
    pts.push([
      A[0] + (B[0] - A[0]) * f + (rnd() - 0.5) * jitter * env,
      A[1] + (B[1] - A[1]) * f + (rnd() - 0.5) * jitter * 0.35 * env,
      A[2] + (B[2] - A[2]) * f + (rnd() - 0.5) * jitter * env,
    ]);
  }
  pts.push(B);
  return pts;
}

const THOUGHT_BOLTS_IN = [];
const THOUGHT_BOLTS_OUT = [];
for (let b = 0; b < 6; b++) {
  const ang = (b / 6) * tau + 0.32;
  const topPt = [Math.cos(ang) * 0.74, 0.80, Math.sin(ang) * 0.74];
  const trunk = makeBoltChain(topPt, [0, 0, 0], 11, 0.21, 1101 + b * 41);
  THOUGHT_BOLTS_IN.push({ pts: trunk, main: b % 2 === 0 });
  const mid = trunk[4];
  const side = [
    mid[0] + Math.cos(ang + 1.08) * 0.30,
    Math.min(0.86, mid[1] + 0.24),
    mid[2] + Math.sin(ang + 1.08) * 0.30,
  ];
  THOUGHT_BOLTS_IN.push({ pts: makeBoltChain(side, mid, 6, 0.13, 1503 + b * 23), main: false });
}
const THOUGHT_MAIN_OUT = makeBoltChain([0, 0, 0], [0.06, -0.84, -0.04], 12, 0.22, 1999);
THOUGHT_BOLTS_OUT.push({ pts: THOUGHT_MAIN_OUT, main: true });
for (let f = 0; f < 5; f++) {
  const forkStart = THOUGHT_MAIN_OUT[3 + (f % 6)];
  const fang = (f / 5) * tau + 0.62;
  const forkEnd = [Math.cos(fang) * 0.66, -0.82 - (f % 2) * 0.05, Math.sin(fang) * 0.66];
  THOUGHT_BOLTS_OUT.push({ pts: makeBoltChain(forkStart, forkEnd, 8, 0.17, 2400 + f * 73), main: f === 0 });
}

const THOUGHT_THREADS = Array.from({ length: 28 }, (_, k) => ({
  k,
  u: k / 27,
  amp: 0,
  vel: 0,
  endA: [0, 0, 0],
  endB: [0, 0, 0],
}));
let thoughtLastMs = 0;

function stepThoughtThreads() {
  const now = performance.now();
  const dt = thoughtLastMs ? Math.min(0.04, (now - thoughtLastMs) * 0.001) : 0.016;
  thoughtLastMs = now;
  for (const th of THOUGHT_THREADS) {
    if (Math.abs(th.amp) > 1e-4 || Math.abs(th.vel) > 1e-4) {
      const kStiff = 160 + th.u * 220;
      th.vel += (-kStiff * th.amp - 4.2 * th.vel) * dt;
      th.amp += th.vel * dt;
    }
  }
}

function hasThoughtMotion() {
  return THOUGHT_THREADS.some(th => Math.abs(th.amp) > 0.002 || Math.abs(th.vel) > 0.01);
}

function drawBoltPartial(a, pts, progress, col, width) {
  if (progress <= 0.01) return;
  const maxSeg = (pts.length - 1) * Math.min(1, progress);
  const full = Math.floor(maxSeg);
  const rem = maxSeg - full;
  for (let i = 0; i < full && i < pts.length - 1; i++) {
    a.line(pts[i], pts[i + 1], col, width);
  }
  if (full < pts.length - 1 && rem > 0.01) {
    a.line(pts[full], mix(pts[full], pts[full + 1], rem), col, width);
  }
}

function drawThoughtShellLoomBolt(a) {
  stepThoughtThreads();
  const period = 32;
  const turn = ((a.turn % period) + period) % period;
  const t = turn + a.phase;

  // Act progression across 32 turns:
  //   0..9   : Act I  — Nearest-neighbor walk builds across Z^3 shell
  //   8..19  : Act II — 28 straight loom threads draw taut and pinch into Rank-1 waist at 0
  //   18..31 : Act III — Collector lightning drains into 0 and return bolt blasts out lower cone
  const walkU = Math.min(1, Math.max(0.12, t / 10.5));
  const loomU = ease((t - 6.0) / 8.0);
  const inBoltU = ease((t - 16.5) / 4.2);
  const outBoltU = ease((t - 19.5) / 4.8);

  // Subtle Z^3 coordinate axes
  const axCol = gray(0.18);
  a.line([-0.92, 0, 0], [0.92, 0, 0], axCol, 0.7);
  a.line([0, -0.90, 0], [0, 0.90, 0], axCol, 0.7);
  a.line([0, 0, -0.92], [0, 0, 0.92], axCol, 0.7);

  // 1. Nearest-neighbor Z^3 shell walk (upper canopy)
  const walkLim = Math.max(2, Math.floor(walkU * THOUGHT_SHELL.length));
  const shellCol = a.flag('color') ? '#34d399' : gray(0.68);
  for (let i = 0; i < walkLim - 1; i++) {
    a.line(THOUGHT_SHELL[i], THOUGHT_SHELL[i + 1], shellCol, 1.35);
  }
  for (let i = 0; i < THOUGHT_SHELL.length; i += 2) {
    const visited = i < walkLim;
    const isHead = i === walkLim - 1 || i === walkLim - 2;
    const dCol = isHead ? (a.flag('color') ? gold : null) : (visited ? shellCol : gray(0.24));
    a.dot(THOUGHT_SHELL[i], isHead ? 3.8 : (visited ? 2.1 : 1.3), dCol, visited);
  }

  // 2. Ruled vector loom — 28 straight threads pinching through shared Rank-1 waist at (0, 0, 0)
  if (loomU > 0.01) {
    const twist = (0.42 + 0.44 * loomU) * Math.PI + (t / period) * 0.55;
    for (const th of THOUGHT_THREADS) {
      const thTop = (th.k / 28) * tau + (t / period) * tau * 0.35;
      const thBot = thTop + twist;
      const A = [Math.cos(thTop) * 0.80, 0.80, Math.sin(thTop) * 0.80];
      const Bfull = [Math.cos(thBot) * 0.76, -0.82, Math.sin(thBot) * 0.76];
      const B = loomU < 1 ? mix(A, Bfull, loomU) : Bfull;
      th.endA = A;
      th.endB = B;

      const vib = Math.min(1, Math.abs(th.amp) * 2.4);
      const col = a.flag('color')
        ? spectralHex(0.56 + 0.40 * th.u, (0.34 + 0.45 * vib) * loomU)
        : gray((0.30 + 0.40 * vib) * loomU);
      const width = 0.85 + vib * 1.25;
      if (vib < 0.02) {
        a.line(A, B, col, width);
      } else {
        let prev = A;
        for (let s = 1; s <= 6; s++) {
          const q = s / 6;
          const base = mix(A, B, q);
          const disp = Math.sin(Math.PI * q) * th.amp * 0.12;
          const cur = [base[0] + disp, base[1], base[2] - disp * 0.5];
          a.line(prev, cur, col, width);
          prev = cur;
        }
      }
    }

    // Shared Rank-1 waist ring around zero
    const waistR = 0.24 - 0.09 * loomU;
    const ringPts = 32;
    const wCol = a.flag('color') ? gold : gray(0.75);
    for (let i = 0; i < ringPts; i++) {
      const a0 = (i / ringPts) * tau, a1 = ((i + 1) / ringPts) * tau;
      a.line([Math.cos(a0) * waistR, 0, Math.sin(a0) * waistR], [Math.cos(a1) * waistR, 0, Math.sin(a1) * waistR], wCol, 1.5);
    }
  }

  // 3. Multi-forked Null-Point Carry Lightning draining into 0 and firing out lower cone
  if (inBoltU > 0.01) {
    const sheathIn = a.flag('color') ? 'rgba(56,189,248,0.46)' : gray(0.36);
    const coreIn = a.flag('color') ? '#e0f2fe' : null;
    for (const b of THOUGHT_BOLTS_IN) {
      drawBoltPartial(a, b.pts, inBoltU, sheathIn, b.main ? 2.6 : 1.7);
      drawBoltPartial(a, b.pts, inBoltU, coreIn, b.main ? 1.35 : 0.9);
    }
  }
  if (outBoltU > 0.01) {
    const sheathOut = a.flag('color') ? 'rgba(245,158,11,0.50)' : gray(0.42);
    const coreOut = a.flag('color') ? '#fef3c7' : null;
    for (const b of THOUGHT_BOLTS_OUT) {
      drawBoltPartial(a, b.pts, outBoltU, sheathOut, b.main ? 2.7 : 1.8);
      drawBoltPartial(a, b.pts, outBoltU, coreOut, b.main ? 1.45 : 0.95);
    }
    if (outBoltU > 0.45) {
      const grow = ease((outBoltU - 0.45) / 0.55);
      const rExit = 0.18 + 0.48 * grow;
      const eCol = a.flag('color') ? gold : gray(0.8);
      for (let i = 0; i < 32; i++) {
        const a0 = (i / 32) * tau, a1 = ((i + 1) / 32) * tau;
        a.line([Math.cos(a0) * rExit, -0.82, Math.sin(a0) * rExit], [Math.cos(a1) * rExit, -0.82, Math.sin(a1) * rExit], eCol, 1.6);
      }
    }
  }

  // Zero-throat origin pearl
  a.dot([0, 0, 0], outBoltU > 0.05 ? 4.4 : 3.1, a.flag('color') ? gold : null, true);

  if (a.flag('trails')) {
    a.label([0, 0.90, 0], '1 · Shell walk');
    if (loomU > 0.4) a.label([0.44, 0.02, 0], '2 · Shared waist at zero');
    if (outBoltU > 0.35) a.label([0, -0.94, 0], '3 · Carry bolt → next scale');
  }

  const cap = turn < 8
    ? 'Act I · Nearest-neighbor walk across whole-number shell points (x² + y² + z² = 41)'
    : turn < 17
      ? 'Act II · Twenty-eight straight loom threads cross in depth and pinch through one shared waist at zero'
      : 'Act III · Forked collector drains the shell into zero and fires a return bolt into the next scale';
  a.caption(cap);
}

function thoughtPointerMove({ x, y, px, py, dragging, projectPoint }, sound) {
  if (dragging || px === null) return false;
  const speed = Math.hypot(x - px, y - py);
  if (speed < 1.5) return false;
  let hitAny = false;
  for (const th of THOUGHT_THREADS) {
    const pA = projectPoint(th.endA);
    const pB = projectPoint(th.endB);
    const hit = segCross2D(px, py, x, y, pA[0], pA[1], pB[0], pB[1], 0.02);
    if (hit) {
      const imp = Math.min(1.2, 0.25 + speed * 0.02);
      th.vel += imp;
      hitAny = true;
      if (sound?.enabled) {
        const idx = 1 + Math.round(th.u * 48);
        sound.pluckStalk(idx, { tensionMix: 0.92, pluckPos: hit[1], velocity: imp });
      }
    }
  }
  return hitAny;
}

// ---------------------------------------------------------------------------
// Study 4: Ruler, room, and waist · Tokyoness and the two kinds of fork
// Shows all three ways composite or local dimensions exist inside a 3-axis
// nested space without 10,000-axis bloat:
//   Act I   (mode 0): Diagonal ray ("Tokyoness") rotated smoothly by rigid 3D
//                     SO(3) turn onto the horizontal screen ruler on demand.
//   Act II  (mode 1): Diving inside one outer point ("Hand Tools") to open
//                     local Scoop × Fork × Slice axes (Spork = 1,1,0) while
//                     Galaxies and Primes outside carry no tine coordinate.
//   Act III (mode 2): Six domains named "fork" pinching straight threads
//                     through the zero waist into universal 1 → N branching.
// ---------------------------------------------------------------------------
const TOKYO_RAW = [0.86, 0.80, 0.88];
const TOKYO_NORM = Math.hypot(...TOKYO_RAW);
const TOKYO_DIR = TOKYO_RAW.map(v => v / TOKYO_NORM);

const VIBE_CITIES = [
  { name: 'Tokyo · 100%', p: [0.86, 0.80, 0.88], col: gold, r: 4.0 },
  { name: 'Seoul · 83%', p: [0.76, 0.55, 0.80], col: '#60a5fa', r: 3.1 },
  { name: 'Paris · 55%', p: [0.41, 0.26, 0.72], col: '#38bdf8', r: 3.0 },
  { name: 'Zurich · 48%', p: [-0.26, 0.84, 0.66], col: '#34d399', r: 3.0 },
  { name: 'LA 2019 · 18%', p: [0.80, -0.50, 0.14], col: '#fb7185', r: 3.1 },
  { name: 'Phoenix · −51%', p: [-0.64, 0.08, -0.70], col: '#a78bfa', r: 2.9 },
];

const WORLD_OUTER = [
  { name: 'Galaxies', p: [-0.70, 0.60, -0.42] },
  { name: 'Primes', p: [0.66, 0.64, -0.36] },
  { name: 'Tokyo', p: [-0.58, -0.52, 0.46] },
  { name: 'Oak trees', p: [0.62, -0.48, -0.50] },
];

const TOOL_INNER = [
  { name: 'Spoon (1,0,0)', p: [0.74, -0.54, -0.54], col: '#60a5fa', r: 3.2 },
  { name: 'Dinner fork (0,1,0)', p: [-0.54, 0.74, -0.54], col: gold, r: 3.9 },
  { name: 'Knife (0,0,1)', p: [-0.54, -0.54, 0.74], col: '#fb7185', r: 3.2 },
  { name: 'Spork (1,1,0)', p: [0.70, 0.70, -0.54], col: '#34d399', r: 4.1 },
  { name: 'Splayd (1,1,1)', p: [0.66, 0.66, 0.66], col: '#a78bfa', r: 3.6 },
  { name: 'Handle (0,0,0)', p: [-0.54, -0.54, -0.54], col: null, r: 2.4 },
];

const SIX_FORK_DOMAINS = [
  'Dinner fork',
  'Road fork',
  'River delta',
  'Git fork',
  'Tuning fork',
  'Forked bolt',
];

// Rigid SO(3) rotation sending unit vector u partially (frac in [0,1]) onto unit vector v
function rotateBetween(pt, u, v, frac) {
  if (frac <= 1e-4) return pt;
  const dotUV = Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]));
  const kx = u[1] * v[2] - u[2] * v[1];
  const ky = u[2] * v[0] - u[0] * v[2];
  const kz = u[0] * v[1] - u[1] * v[0];
  const kLen = Math.hypot(kx, ky, kz);
  if (kLen < 1e-6) return pt;
  const ax = kx / kLen, ay = ky / kLen, az = kz / kLen;
  const theta = Math.acos(dotUV) * frac;
  const ct = Math.cos(theta), st = Math.sin(theta);
  const kDotP = ax * pt[0] + ay * pt[1] + az * pt[2];
  return [
    pt[0] * ct + (ay * pt[2] - az * pt[1]) * st + ax * kDotP * (1 - ct),
    pt[1] * ct + (az * pt[0] - ax * pt[2]) * st + ay * kDotP * (1 - ct),
    pt[2] * ct + (ax * pt[1] - ay * pt[0]) * st + az * kDotP * (1 - ct),
  ];
}

function drawWireCube3D(a, r, xform, col, width) {
  for (let v = 0; v < 8; v++) {
    for (let b = 0; b < 3; b++) {
      const u = v ^ (1 << b);
      if (u <= v) continue;
      const pA = xform([(v & 1 ? r : -r), (v & 2 ? r : -r), (v & 4 ? r : -r)]);
      const pB = xform([(u & 1 ? r : -r), (u & 2 ? r : -r), (u & 4 ? r : -r)]);
      a.line(pA, pB, col, width);
    }
  }
}

function drawForkSpaceAct(a, fixedAct = null) {
  const period = fixedAct !== null ? 12 : 36;
  const turn = ((a.turn % period) + period) % period;
  const t = turn + a.phase;
  const act = fixedAct !== null ? fixedAct : (Math.floor(turn / 12) % 3);
  const localT = fixedAct !== null ? t : (t % 12);

  if (act === 0) {
    // Act I: Tokyoness diagonal ray smoothly aligned onto horizontal screen ruler
    const alignU = localT < 3.0 ? 0
      : localT < 5.5 ? ease((localT - 3.0) / 2.5)
        : localT < 9.5 ? 1
          : 1 - ease((localT - 9.5) / 2.5);
    const eRight = [Math.cos(a.orbitYaw), 0, -Math.sin(a.orbitYaw)];
    const xf = p => rotateBetween(p, TOKYO_DIR, eRight, alignU);

    drawWireCube3D(a, 0.86, xf, gray(0.22 * (1 - 0.45 * alignU)), 0.85);

    // 3 base urban axes
    const baseAxes = [
      [[0.94, 0, 0], '+Neon', '#60a5fa'],
      [[0, 0.94, 0], '+Order', '#34d399'],
      [[0, 0, 0.94], '+Rail', '#a78bfa'],
    ];
    for (const [tip, lbl, ac] of baseAxes) {
      const pTip = xf(tip);
      a.line([0, 0, 0], pTip, a.flag('color') ? ac : gray(0.4), 1.05);
      if (alignU < 0.35 && a.flag('trails')) a.label(pTip, lbl);
    }

    // Diagonal Tokyoness Ray (becomes horizontal ruler when alignU = 1)
    const rStart = xf(mul(TOKYO_DIR, -0.92));
    const rEnd = xf(mul(TOKYO_DIR, 1.06));
    const rCol = a.flag('color') ? gold : null;
    a.line(rStart, rEnd, rCol, 2.0);
    if (a.flag('trails')) a.label(rEnd, alignU > 0.6 ? 'Tokyoness ruler →' : 'Tokyoness ray');

    for (const city of VIBE_CITIES) {
      const dotT = city.p[0] * TOKYO_DIR[0] + city.p[1] * TOKYO_DIR[1] + city.p[2] * TOKYO_DIR[2];
      const foot = xf(mul(TOKYO_DIR, dotT));
      const pos = xf(city.p);
      a.line(pos, foot, gray(0.28 + 0.38 * alignU), 0.95);
      a.dot(foot, 2.0, rCol, true);
      a.dot(pos, city.r, a.flag('color') ? city.col : null, true);
      if (a.flag('trails')) a.label(pos, city.name);
    }

    a.caption(alignU > 0.55
      ? 'Act I · Camera turned onto the Tokyoness ray — one horizontal 0–100% ruler, still only three axes'
      : 'Act I · Three-axis urban room (Neon × Order × Rail) · Tokyo is a diagonal direction, not a fourth axis');
    return;
  }

  if (act === 1) {
    // Act II: Dive from Outer World (L0) inside Hand Tools (L+1: Scoop × Fork × Slice)
    const diveU = localT < 2.2 ? 0
      : localT < 5.2 ? ease((localT - 2.2) / 3.0)
        : localT < 9.4 ? 1
          : 1 - ease((localT - 9.4) / 2.6);

    const outerMul = 1 + diveU * 2.4;
    if (diveU < 0.72) {
      const oFade = Math.max(0.08, (1 - diveU / 0.72) * 0.30);
      drawWireCube3D(a, 0.86 * outerMul, p => p, gray(oFade), 0.85);
      for (const n of WORLD_OUTER) {
        const pOut = mul(n.p, outerMul);
        if (Math.max(Math.abs(pOut[0]), Math.abs(pOut[1]), Math.abs(pOut[2])) < 1.35) {
          a.dot(pOut, 2.8, a.flag('color') ? '#60a5fa' : gray(0.55), true);
          if (diveU < 0.35 && a.flag('trails')) a.label(pOut, n.name);
        }
      }
      if (diveU < 0.45) {
        a.dot([0, 0, 0], 4.2, a.flag('color') ? gold : null, true);
        if (a.flag('trails')) a.label([0, 0.14, 0], 'Hand tools (dive ↓)');
      }
    }

    const innerR = 0.14 + diveU * 0.66;
    drawWireCube3D(a, innerR, p => p, a.flag('color') ? gold : gray(0.62), diveU > 0.4 ? 1.25 : 0.95);

    if (diveU > 0.28) {
      const sc = innerR / 0.74;
      const base = mul([-0.54, -0.54, -0.54], sc);
      a.line(base, mul([0.84, -0.54, -0.54], sc), a.flag('color') ? '#60a5fa' : gray(0.5), 1.3);
      a.line(base, mul([-0.54, 0.84, -0.54], sc), a.flag('color') ? gold : gray(0.5), 1.45);
      a.line(base, mul([-0.54, -0.54, 0.84], sc), a.flag('color') ? '#fb7185' : gray(0.5), 1.3);

      for (const item of TOOL_INNER) {
        const pt = mul(item.p, sc);
        a.dot(pt, item.r * (0.65 + 0.35 * diveU), a.flag('color') && item.col ? item.col : null, true);
        if (diveU > 0.58 && a.flag('trails')) a.label(pt, item.name);
      }
    }

    a.caption(diveU > 0.55
      ? 'Act II · Inside Hand tools (L+1): Scoop × Fork × Slice — Spork sits at (1,1,0) without cluttering L0'
      : 'Act II · Outer world (L0): Galaxies, Primes, and Tokyo carry no tine coordinate — dive inside Hand tools');
    return;
  }

  // Act III: Six domains named "fork" pinch through Zero Waist into universal 1 -> N branching
  const spin = (localT / 12) * tau * 0.5;
  const prongs = localT < 3 ? 1 : localT < 6 ? 2 : localT < 9 ? 4 : 3;
  const deepTree = localT >= 9;

  for (let i = 0; i < SIX_FORK_DOMAINS.length; i++) {
    const ang = (i / SIX_FORK_DOMAINS.length) * tau + spin;
    const top = [Math.cos(ang) * 0.78, 0.76, Math.sin(ang) * 0.78];
    const tCol = a.flag('color') ? spectralHex(0.55 + (i / 6) * 0.42, 0.62) : gray(0.45);
    a.line(top, [0, 0.06, 0], tCol, 1.1);
    a.dot(top, 3.0, tCol, true);
    if (a.flag('trails')) a.label(top, SIX_FORK_DOMAINS[i]);
  }

  // Shared Zero Waist ring
  const wCol = a.flag('color') ? gold : gray(0.78);
  for (let k = 0; k < 32; k++) {
    const a0 = (k / 32) * tau, a1 = ((k + 1) / 32) * tau;
    a.line([Math.cos(a0) * 0.16, 0.06, Math.sin(a0) * 0.16], [Math.cos(a1) * 0.16, 0.06, Math.sin(a1) * 0.16], wCol, 1.6);
  }
  a.dot([0, 0.06, 0], 3.8, wCol, true);
  if (a.flag('trails')) a.label([0.46, 0.06, 0], 'Zero waist (forgets material)');

  // Universal 1 -> N branching emerging below the zero waist
  const bCol = a.flag('color') ? '#34d399' : null;
  const stemEnd = [0, -0.26, 0];
  a.line([0, 0.06, 0], stemEnd, bCol, 2.1);

  if (prongs === 1) {
    a.line(stemEnd, [0, -0.82, 0], bCol, 1.9);
    a.dot([0, -0.82, 0], 3.2, bCol, true);
  } else {
    for (let i = 0; i < prongs; i++) {
      const f = (i / (prongs - 1)) * 2 - 1;
      const mid = [f * 0.34, -0.56, ((i % 2 === 0 ? 1 : -1) * 0.10)];
      a.line(stemEnd, mid, bCol, 1.75);
      if (deepTree) {
        for (const sgn of [-1, 1]) {
          const leaf = [mid[0] + sgn * 0.13, -0.84, mid[2] - sgn * 0.09];
          a.line(mid, leaf, bCol, 1.35);
          a.dot(leaf, 2.5, bCol, true);
        }
      } else {
        const tip = [mid[0] * 1.12, -0.82, mid[2]];
        a.line(mid, tip, bCol, 1.55);
        a.dot(tip, 2.9, bCol, true);
      }
    }
  }
  if (a.flag('trails')) {
    const tag = prongs === 1 ? '1 → 1 unbranched stem'
      : prongs === 2 ? '1 → 2 road / git / tuning fork'
        : deepTree ? '1 → 2ᵏ river / lightning tree'
          : '1 → 4 dinner fork tines';
    a.label([0, -0.92, 0], tag);
  }

  a.caption('Act III · Six unrelated "forks" shed metal, water, and code at zero, leaving universal 1 → N branching');
}

export const studies = [{
  id: 'plexus-vector-loom',
  title: 'Ruled loom · Curved sheets from straight lines',
  group: 'Ruled sheets and strings',
  period: 32,
  previewTurn: 8,
  turnMs: 840,
  day: 9,
  style: '3d',
  source: 'Gabriel Dawe · Plexus · Su et al. 2021 (RoPE)',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'One hundred and twelve straight threads weave four intersecting hyperbolic saddle sheets across twenty-eight steps. No curved stroke is drawn: skew straight lines alone rule the crossed prism, the four-axis shaft, the single waist ring near zero, and the mirrored horizon saddle. Sweep across the loom to pluck individual threads.',
  wordAt: turn => (((turn % 32) + 32) % 32).toString(2).padStart(5, '0'),
  onSoundTurn(turn, _clockVal, sound) {
    const t = ((turn % 32) + 32) % 32;
    if (t === 20) {
      // Rank-1 singular pinch: phase-locked unison harmonic chord (128, 192, 256, 384, 512 Hz)
      [8, 12, 15, 19, 22].forEach((idx, i) => {
        setTimeout(() => sound.pluckStalk(idx, { tensionMix: 0.96, pluckPos: 0.5, velocity: 0.72 }), i * 18);
      });
    } else {
      const idx = 1 + ((t * 3) % 49);
      sound.pluckStalk(idx, { tensionMix: 0.88, pluckPos: 0.30, velocity: 0.55 });
    }
  },
  activeMotion: hasLoomMotion,
  onPointerMove: loomPointerMove,
  draw: a => drawPlexusLoom(a, null),
}, ...[
  ['plexus-atrium-prism', 'Ruled loom · Crossed prism', 0, 'Four hyperbolic saddle sheets meeting from ceiling to wall, woven wholly from one hundred and twelve straight spectral threads on the loom.'],
  ['plexus-rank1-pinch', 'Ruled loom · One shared waist', 2, 'All one hundred and twelve straight loom threads gather through one narrow waist ring near zero before fanning outward into the opposite cone.'],
  ['plexus-horizon-saddle', 'Ruled loom · Mirrored horizon saddle', 3, 'Mirrored saddle sheets stretched across the horizontal plane from straight loom lines alone. Sweep across the threads to sound their pitches.'],
].map(([id, title, modeIdx, details]) => ({
  id,
  title,
  group: 'Ruled sheets and strings',
  period: 16,
  previewTurn: 4,
  turnMs: 840,
  day: 9,
  style: '3d',
  source: 'Gabriel Dawe · Plexus · Su et al. 2021 (RoPE)',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details,
  wordAt: turn => (((turn % 16) + 16) % 16).toString(2).padStart(4, '0'),
  activeMotion: hasLoomMotion,
  onPointerMove: loomPointerMove,
  draw: a => drawPlexusLoom(a, modeIdx),
})), {
  id: 'shi-sticks-harp',
  title: 'Shì · Fifty stalks to forty-nine strings',
  group: 'Ruled sheets and strings',
  period: 42,
  previewTurn: 31,
  turnMs: 780,
  day: 9,
  style: '3d',
  source: '周易 · 繫辭上 9 (大衍之數五十) · Sauveur 1701 · 三分損益',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: '“The number of the Great Expansion is fifty; forty-nine are used, and one is set aside.” Cast first in a tangled pile where only unpinned top stalks lift free, the forty-nine stalks sort by fours (揲之以四) into four ruled loom fans, then draw taut beside the fiftieth pillar (64 Hz) as forty-nine harp strings tuned across seven octaves of three-part fifths and fourths (三分損益, 32–3888 Hz).',
  wordAt: shiWordAt,
  onSoundTurn: shiSoundTurn,
  activeMotion: hasShiMotion,
  onPointerMove: shiPointerMove,
  onClick: shiClick,
  draw: a => drawShiHarp(a, null),
}, {
  id: 'shi-mikado-sticks',
  title: 'Shì · Fifty stalks cast',
  group: 'Ruled sheets and strings',
  period: 14,
  previewTurn: 4,
  turnMs: 780,
  day: 9,
  style: '3d',
  source: '周易 · 繫辭上 9 (大衍之數五十) · 筮 Shì',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'Forty-nine yarrow stalks lie cast in depth beside the single untouched fiftieth stalk on the harp table. Click any stalk that rests free on top to lift it cleanly; touch one pinned beneath others and the crossing stalks rattle above it.',
  wordAt: turn => (((turn % 14) + 14) % 14).toString(2).padStart(6, '0'),
  onSoundTurn: (turn, cv, sound) => shiSoundTurn(((turn % 14) + 14) % 14, cv, sound),
  activeMotion: hasShiMotion,
  onPointerMove: (info, sound) => shiPointerMove({ ...info, turn: 4, phase: 0 }, sound),
  onClick: (info, sound) => shiClick({ ...info, turn: 4, phase: 0 }, sound),
  draw: a => drawShiHarp(a, 0),
}, {
  id: 'shi-mod4-loom',
  title: 'Shì · Sorted by fours',
  group: 'Ruled sheets and strings',
  period: 14,
  previewTurn: 5,
  turnMs: 780,
  day: 9,
  style: '3d',
  source: '周易 · 繫辭上 9 (揲之以四)',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'Counting off the forty-nine stalks by fours (揲之以四) parts the tangle into four remainder fans—four ruled hyperbolic loom sheets turning beside the upright fiftieth stalk.',
  wordAt: turn => ((14 << 1) | (turn & 1)).toString(2).padStart(6, '0'),
  onSoundTurn: (turn, cv, sound) => shiSoundTurn(15 + ((((turn % 8) + 8) % 8)), cv, sound),
  activeMotion: hasShiMotion,
  onPointerMove: (info, sound) => shiPointerMove({ ...info, turn: 18, phase: 0 }, sound),
  onClick: (info, sound) => shiClick({ ...info, turn: 18, phase: 0 }, sound),
  draw: a => drawShiHarp(a, 0.5),
}, {
  id: 'thought-shell-loom-bolt',
  title: 'One thought · Shell walk, loom waist, and bolt through zero',
  group: 'Ruled sheets and strings',
  period: 32,
  previewTurn: 24,
  turnMs: 800,
  day: 10,
  style: '3d',
  source: 'Gauss (1798) · Monge (1795) · Kummer (1852) · Niemeyer, Pietronero & Wiesmann (1984)',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/archive/paper-towards-alignment/README.md',
  details: 'Three movements of one thought inside one three-axis room: first, a nearest-neighbor walk explores whole-number lattice points on the shell x² + y² + z² = 41 without adding dimensions; second, twenty-eight straight ruled loom threads connect upper and lower shells and pinch through one shared Rank-1 waist ring at zero; third, forked collector lightning drains the walked shell into zero and fires a return stroke out the opposite cone into a new scale ring. Sweep across the threads to sound their pitches.',
  wordAt: turn => (((turn % 32) + 32) % 32).toString(2).padStart(5, '0'),
  onSoundTurn(turn, _clockVal, sound) {
    const t = ((turn % 32) + 32) % 32;
    if (t === 20) {
      [8, 12, 15, 19, 22].forEach((idx, i) => {
        setTimeout(() => sound.pluckStalk(idx, { tensionMix: 0.96, pluckPos: 0.5, velocity: 0.78 }), i * 16);
      });
    } else {
      const idx = 1 + ((t * 5) % 49);
      sound.pluckStalk(idx, { tensionMix: 0.88, pluckPos: 0.34, velocity: 0.50 });
    }
  },
  activeMotion: hasThoughtMotion,
  onPointerMove: thoughtPointerMove,
  draw: drawThoughtShellLoomBolt,
}, {
  id: 'tokyoness-and-fork-space',
  title: 'Ruler, room, and waist · Tokyoness and the two kinds of fork',
  group: 'Ruled sheets and strings',
  period: 36,
  previewTurn: 5,
  turnMs: 820,
  day: 10,
  style: '3d',
  source: 'Harris (1954) · Myhill–Nerode (1958) · Paper 43 & 44',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/archive/paper-towards-alignment/README.md',
  details: 'Three ways composite qualities and domain features live inside a three-axis nested space without bloating the universe to ten thousand axes: first, turning the sightline onto a diagonal ray turns "Tokyoness" into a horizontal 0–100% ruler on demand; second, diving inside one outer point ("Hand tools") opens a local Scoop × Fork × Slice cube where a spork sits at (1,1,0) without forcing galaxies to carry a tine coordinate; third, passing six unrelated "forks" through the zero waist strips away metal, asphalt, water, and code to promote 1 → N branching into a universal axis.',
  wordAt: turn => (((turn % 36) + 36) % 36).toString(2).padStart(6, '0'),
  onSoundTurn(turn, _cv, sound) {
    const t = ((turn % 36) + 36) % 36;
    const idx = 1 + ((t * 4) % 49);
    sound.pluckStalk(idx, { tensionMix: 0.86, pluckPos: 0.36, velocity: 0.48 });
  },
  draw: a => drawForkSpaceAct(a, null),
}, ...[
  ['tokyoness-diagonal-ruler', 'Ruler on demand · Turning onto the Tokyoness ray', 0, 'Rotate a three-axis urban room (Neon × Order × Rail) until the diagonal ray through Tokyo lies flat across the sightline as a one-dimensional 0–100% ruler—no fourth axis required.'],
  ['fork-nested-tool-room', 'Local axis · Diving inside the hand-tools room', 1, 'At the outer world scale, galaxies and primes carry no tine coordinate; diving inside the Hand-tools point opens its local Scoop × Fork × Slice cube, placing a spork at (1,1,0).'],
  ['fork-universal-waist', 'Promoted axis · Six forks through the zero waist', 2, 'Dinner fork, road fork, river delta, git fork, tuning fork, and forked lightning shed their materials at the zero waist and emerge below as one universal 1 → N branching axis.'],
].map(([id, title, actIdx, details]) => ({
  id,
  title,
  group: 'Ruled sheets and strings',
  period: 12,
  previewTurn: 6,
  turnMs: 840,
  day: 10,
  style: '3d',
  source: 'Harris (1954) · Myhill–Nerode (1958) · Paper 43 & 44',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/archive/paper-towards-alignment/README.md',
  details,
  wordAt: turn => (((turn % 12) + 12) % 12).toString(2).padStart(4, '0'),
  draw: a => drawForkSpaceAct(a, actIdx),
}))];
