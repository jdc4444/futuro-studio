// Native 3D Dao Stage visualizations for Calendars, Clocks, Games, Engines & Surveyed Worlds.
// Adheres strictly to the /dao Visual Standard: <2.2px spectral hairlines, hollow jewel beads,
// zero canvas text clutter, mathematical One-Shot continuity, and coordinates in [-0.95, +0.95].

const tau = Math.PI * 2;
const gold = '#d89a43', blue = '#518bdc', cyan = '#38bdf8', jade = '#58a882', coral = '#e06377', violet = '#9673d4', ivory = '#f4f5f1';
const quiet = 'rgba(127,127,127,.22)';

const SPECTRAL = ['#de224c', '#f57018', '#eebe18', '#24bc60', '#0eb2d6', '#346ef0', '#9c44ee'];
const spec = i => SPECTRAL[((i % SPECTRAL.length) + SPECTRAL.length) % SPECTRAL.length];
const rgb = (a, c) => (a.flag('color') ? c : null);
const frame = (a, p) => ((a.turn % p) + p) % p;

function poly(a, pts, closed = false, color = null, width = 0.95) {
  if (!a.flag('edges') || pts.length < 2) return;
  const c = rgb(a, color);
  for (let i = 1; i < pts.length; i++) a.line(pts[i - 1], pts[i], c, width);
  if (closed && pts.length > 2) a.line(pts.at(-1), pts[0], c, width);
}

function ringXZ(a, y, r, segs = 48, color = quiet, width = 0.75) {
  const pts = Array.from({length: segs}, (_, i) => {
    const th = (i / segs) * tau;
    return [r * Math.cos(th), y, r * Math.sin(th)];
  });
  poly(a, pts, true, color, width);
}

// ── 1. CALENDARS & CLOCKS ────────────────────────────────────────────────────

function drawGreatYearPrecession(a) {
  const period = 48, n = frame(a, period), t = n + a.phase;
  const ang = (t / period) * tau;
  const tilt = 23.44 * (Math.PI / 180);

  // Outer Shao Yong 129,600-yr Yuan (12 Hui) & 12 Zodiacal Precession Stations
  ringXZ(a, 0, 0.88, 72, quiet, 0.7);
  for (let k = 0; k < 12; k++) {
    const th = (k / 12) * tau;
    const active = k === Math.floor((n / period) * 12);
    const p = [0.88 * Math.cos(th), 0, 0.88 * Math.sin(th)];
    a.dot(p, active ? 3.8 : 2.2, rgb(a, active ? gold : spec(k)), active);
  }

  // Maya 260 Tzolkin (13x20) inner gear meshing with 365 Haab / 360 Tun wheel
  const rMaya1 = 0.34, rMaya2 = 0.52;
  ringXZ(a, -0.28, rMaya1, 40, cyan, 0.75);
  ringXZ(a, -0.28, rMaya2, 52, jade, 0.75);
  for (let k = 0; k < 13; k++) {
    const th = (k / 13) * tau + ang * (365 / 260);
    a.dot([rMaya1 * Math.cos(th), -0.28, rMaya1 * Math.sin(th)], 1.9, rgb(a, cyan), false);
  }
  for (let k = 0; k < 18; k++) {
    const th = (k / 18) * tau - ang;
    a.dot([rMaya2 * Math.cos(th), -0.28, rMaya2 * Math.sin(th)], 1.9, rgb(a, jade), false);
  }

  // 25,772-year Axial Precession Double Cone (23.44 deg obliquity)
  const rCone = 0.82 * Math.sin(tilt), yCone = 0.82 * Math.cos(tilt);
  ringXZ(a, yCone, rCone, 40, gold, 0.85);
  ringXZ(a, -yCone, rCone, 40, blue, 0.7);
  for (let k = 0; k < 24; k++) {
    const th = (k / 24) * tau;
    a.line([rCone * Math.cos(th), -yCone, rCone * Math.sin(th)], [rCone * Math.cos(th + Math.PI), yCone, rCone * Math.sin(th + Math.PI)], rgb(a, spec(k)), 0.55);
  }
  const pole = [rCone * Math.cos(ang), yCone, rCone * Math.sin(ang)];
  a.line([-pole[0], -pole[1], -pole[2]], pole, rgb(a, ivory), 1.45);
  a.dot(pole, 3.6, rgb(a, gold), true);
  a.dot([0, 0, 0], 3.4, rgb(a, ivory), true);
  const age = Math.floor((n / period) * 12) + 1;
  a.caption('Great Year precession (25,772 yr, age ' + age + ' of 12) · Maya 260×365 Calendar Round & Shao Yong 129,600-yr Yuan');
}

function drawRosaryDecadeCarry(a) {
  const period = 55, n = frame(a, period), t = n + a.phase;
  const activeIdx = n % 55;
  const decade = Math.floor(activeIdx / 11) + 1;
  const inDecade = activeIdx % 11;

  // 55 beads around a 3D suspended catenary loop (5 decades x (1 Paternoster carry + 10 Ave beads))
  const pts = [];
  for (let i = 0; i < 55; i++) {
    const u = (i / 55) * tau - Math.PI * 0.5;
    const x = 0.76 * Math.cos(u);
    const y = 0.68 * Math.sin(u) + 0.12 * Math.cos(2 * u);
    const z = 0.24 * Math.sin(3 * u + t * 0.08);
    pts.push([x, y, z]);
  }
  poly(a, pts, true, quiet, 0.8);

  for (let i = 0; i < 55; i++) {
    const isCarry = i % 11 === 0;
    const cur = i === activeIdx;
    const lit = i <= activeIdx;
    const dIdx = Math.floor(i / 11);
    const col = isCarry ? gold : spec(dIdx + 1);
    a.dot(pts[i], isCarry ? (cur ? 4.4 : 3.2) : (cur ? 3.4 : 1.9), rgb(a, lit ? col : quiet), isCarry || cur);
    if (isCarry) a.line([0, 0, 0], pts[i], rgb(a, cur ? ivory : quiet), cur ? 1.15 : 0.55);
  }
  a.dot([0, 0, 0], 3.6, rgb(a, ivory), true);
  a.caption('Rosary carry · decade ' + decade + ' of 5 · ' + (inDecade === 0 ? 'Paternoster carry knot' : 'bead ' + inDecade + ' of 10') + ' · ten small turns carry into one');
}

function drawSwitchTwelveFaceClock(a) {
  const period = 64, n = frame(a, period), t = n + a.phase;
  // Outer 64-station Shao Yong binary clock ring
  ringXZ(a, 0, 0.88, 64, quiet, 0.65);
  for (let k = 0; k < 64; k++) {
    const th = (k / 64) * tau - Math.PI * 0.5;
    const p = [0.88 * Math.cos(th), 0, 0.88 * Math.sin(th)];
    const cur = k === n;
    a.dot(p, cur ? 3.8 : 1.6, rgb(a, cur ? ivory : spec(k % 7)), cur);
  }
  // 6 coaxial binary bit rings (C = 256 Hz Sauveur octaves: 1, 2, 4, 8, 16, 32)
  for (let b = 0; b < 6; b++) {
    const on = Boolean((n >> b) & 1);
    const r = 0.22 + b * 0.095;
    const y = (b - 2.5) * 0.09;
    ringXZ(a, y, r, 36, on ? spec(b) : quiet, on ? 1.25 : 0.55);
    const ang = (t / (1 << (b + 1))) * tau - Math.PI * 0.5;
    a.dot([r * Math.cos(ang), y, r * Math.sin(ang)], on ? 3.0 : 1.8, rgb(a, on ? spec(b) : quiet), on);
  }
  // 7-slot Audible-Zero clap bar across center (slot 0 downbeat + 6 bit-slots)
  for (let s = 0; s < 7; s++) {
    const x = (s - 3) * 0.11;
    const clap = s === 0 || Boolean((n >> (s - 1)) & 1);
    a.line([x, -0.14, 0], [x, clap ? 0.14 : -0.04, 0], rgb(a, s === 0 ? gold : (clap ? cyan : quiet)), clap ? 1.35 : 0.65);
  }
  const bits = n.toString(2).padStart(6, '0');
  a.caption('The Switch · count ' + n + ' of 64 (' + bits + ') · twelve faces & C = 256 Hz audible-zero clap bar');
}

function drawSabbathBigCountClock(a) {
  const period = 64, n = frame(a, period), t = n + a.phase;
  const isSabbath = (n + 1) % 7 === 0;
  const sabbathNum = Math.floor((n + 1) / 7);
  // 64-beat whole-turn torus/wheel laced with 7-beat (6 work + 1 zero-token Sabbath) chords
  const pts = Array.from({length: 64}, (_, k) => {
    const u = (k / 64) * tau;
    const v = ((k * 7) / 64) * tau + t * 0.04;
    const R = 0.68 + 0.18 * Math.cos(v);
    return [R * Math.cos(u), 0.24 * Math.sin(v), R * Math.sin(u)];
  });
  poly(a, pts, true, quiet, 0.7);
  for (let k = 0; k < 64; k++) {
    const sab = (k + 1) % 7 === 0;
    const cur = k === n;
    a.dot(pts[k], cur ? 4.0 : (sab ? 2.8 : 1.6), rgb(a, sab ? gold : (cur ? ivory : cyan)), sab || cur);
    if (sab) a.line([0, 0, 0], pts[k], rgb(a, cur ? ivory : gold), cur ? 1.3 : 0.62);
  }
  a.dot([0, 0, 0], 3.5, rgb(a, isSabbath ? gold : ivory), true);
  a.caption('Big-Count Sabbath Clock · beat ' + (n + 1) + ' of 64 · ' + (isSabbath ? 'Sabbath S' + sabbathNum + ' (zero-token verification rest)' : 'work beat ' + ((n + 1) % 7) + ' of 6 before rest'));
}

// ── 2. GAMES & SOCIAL ROOMS ──────────────────────────────────────────────────

function drawAlwaysBlueBall(a) {
  const period = 28, n = frame(a, period), t = n + a.phase;
  const sq2 = Math.sqrt(2), sq3 = Math.sqrt(3), sq6 = Math.sqrt(6);
  const allBlue = n % 7 === 6;
  const litLevel = (n % 7) + 1;
  const pts = [];
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      for (let k = -1; k <= 1; k++) {
        const lv = i + j + k + 4; // 1..7 with counts 1,3,6,7,6,3,1
        const x = ((i - j) / sq2) * 0.44;
        const y = ((i + j + k) / sq3) * 0.44;
        const z = ((i + j - 2 * k) / sq6) * 0.44;
        pts.push({raw: [i, j, k], lv, p: [x, y, z]});
      }
    }
  }
  // Connect Manhattan-1 neighbors in {-1,0,1}^3 (54 straight 0.6px ruled lattice rods)
  for (let u = 0; u < pts.length; u++) {
    for (let v = u + 1; v < pts.length; v++) {
      const A = pts[u].raw, B = pts[v].raw;
      if (Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2]) === 1) {
        a.line(pts[u].p, pts[v].p, rgb(a, allBlue ? cyan : spec(pts[u].lv - 1)), allBlue ? 0.95 : 0.58);
      }
    }
  }
  for (const b of pts) {
    const active = allBlue || b.lv <= litLevel;
    a.dot(b.p, b.lv === 4 && b.raw.every(v => v === 0) ? 3.8 : (active ? 2.8 : 1.8),
      rgb(a, allBlue ? cyan : (active ? spec(b.lv - 1) : quiet)), active);
  }
  const rotA = t * 0.15;
  ringXZ(a, 0, 0.78 + 0.03 * Math.sin(rotA), 48, allBlue ? cyan : quiet, allBlue ? 1.15 : 0.55);
  a.caption('Always Blue (3×3×3 = 27 beads · planes 1, 3, 6, 7, 6, 3, 1) · ' + (allBlue ? 'laugh 7! all seven planes turn blue on carry' : 'filling rainbow plane ' + litLevel + ' of 7'));
}

function drawCoinSO4PascalHorizon(a, draftCap = 8) {
  const period = 32, n = frame(a, period), t = (n + a.phase) / period;
  const u = t <= 0.5 ? t * 2 : (1 - t) * 2; // smooth 0 -> 1 -> 0 SO(4) half-turn
  const ang = Math.PI * u;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const sq2 = Math.sqrt(2), sq3 = Math.sqrt(3), sq6 = Math.sqrt(6);

  if (draftCap <= 3) {
    // 1-coin rigid turnover (drafts 00..03)
    const pW = [0.58 * sa, 0, 0.58 * ca], pB = [-0.58 * sa, 0, -0.58 * ca];
    ringXZ(a, 0, 0.58, 48, quiet, 0.75);
    a.line(pB, pW, rgb(a, ivory), 1.15);
    a.dot(pW, 4.0, rgb(a, ivory), true);
    a.dot(pB, 3.6, rgb(a, gold), false);
    a.caption('One coin · rigid half-turn swaps white and black directly (stepped draft ' + draftCap + ' of 8)');
    return;
  }

  const corners = [];
  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        const q0 = (2 * x - y - z) / sq6, q1 = (y - z) / sq2, q2 = (x + y + z) / sq3;
        // Exact SO(4) double-plane shadow from coin-figure/turns.py
        const p = [(q0 * ca + q2 * sa) * 0.44, (q1 * ca) * 0.44, (-q0 * sa + q2 * ca) * 0.44];
        corners.push({raw: [x, y, z], p});
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      const A = corners[i].raw, B = corners[j].raw;
      const d = Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2]);
      if (d === 2 || (draftCap >= 6 && d === 4)) {
        a.line(corners[i].p, corners[j].p, rgb(a, spec((i + j) % 7)), d === 2 ? 1.25 : 0.72);
      }
    }
  }
  // Pascal 1-3-3-1 horizontal horizon line when near u = 0.5
  a.line([-0.86, 0, 0], [0.86, 0, 0], rgb(a, Math.abs(u - 0.5) < 0.14 ? gold : quiet), Math.abs(u - 0.5) < 0.14 ? 1.1 : 0.55);
  corners.forEach((c, idx) => a.dot(c.p, c.raw[0] === c.raw[1] && c.raw[1] === c.raw[2] ? 3.5 : 2.5, rgb(a, spec(idx)), false));
  a.dot([0, 0, 0], 3.8, rgb(a, ivory), u < 0.5);
  a.caption(Math.abs(u - 0.5) < 0.12
    ? 'SO(4) half-turn at t = 1/2 · all 8 corners stand flat on y = 0 in Pascal counts 1 · 3 · 3 · 1'
    : 'Three coins in SO(4) · 28 straight chords turn through the flat 1-3-3-1 horizon onto exact −c afterimage');
}

function drawKindMoveGame(a) {
  const period = 36, n = frame(a, period), t = n + a.phase;
  // Compare two helical iterated-game trajectories under noise:
  // Strict Tit-for-Tat falls into 01/10 vendetta; Generous Kind Move climbs back to 11 cooperation!
  const genPts = [], strictPts = [];
  for (let k = 0; k <= 36; k++) {
    const th = (k / 18) * tau + t * 0.05;
    const shock = k >= 10 && k <= 14 ? -0.35 * Math.sin(((k - 10) / 4) * Math.PI) : 0;
    const yGen = -0.58 + (k / 36) * 1.16 + shock * 0.45;
    const yStrict = k < 10 ? yGen : (-0.26 + 0.14 * Math.sin(k * Math.PI));
    const rG = 0.34 + 0.08 * Math.cos(k * 0.4);
    const rS = 0.68;
    genPts.push([rG * Math.cos(th), yGen, rG * Math.sin(th)]);
    strictPts.push([rS * Math.cos(-th), yStrict, rS * Math.sin(-th)]);
  }
  poly(a, strictPts, false, coral, 0.85);
  poly(a, genPts, false, jade, 1.35);
  const idx = Math.min(36, n);
  a.dot(strictPts[idx], 3.0, rgb(a, coral), false);
  a.dot(genPts[idx], 3.8, rgb(a, jade), true);
  a.line(strictPts[idx], genPts[idx], rgb(a, gold), 0.75);
  ringXZ(a, 0.58, 0.34, 36, gold, 0.7);
  a.caption('The Kind Move · noisy turn ' + (n + 1) + ' of 36 · strict retaliation locks in vendetta (coral) while 1/3 forgiveness climbs back to cooperation');
}

function drawBabelMarkovCut(a) {
  const period = 32, n = frame(a, period), t = n + a.phase;
  const kCut = (Math.floor(n / 4) % 6) + 1; // binary cut place k = 1..6
  const crossNow = n % (1 << Math.min(3, kCut)) === 0;
  // Two 8-mark community rings separated by a vertical Markov-blanket veil of height proportional to k
  const sep = 0.44 + kCut * 0.04;
  for (const sgn of [-1, 1]) {
    const ring = Array.from({length: 32}, (_, i) => {
      const th = (i / 32) * tau + sgn * t * 0.06;
      return [sgn * sep + 0.16 * Math.cos(th), 0.48 * Math.sin(th), 0.48 * Math.cos(th)];
    });
    poly(a, ring, true, sgn < 0 ? cyan : gold, 1.05);
    for (let m = 0; m < 8; m++) {
      const th = (m / 8) * tau + sgn * t * 0.06;
      const p = [sgn * sep + 0.16 * Math.cos(th), 0.48 * Math.sin(th), 0.48 * Math.cos(th)];
      a.dot(p, 2.5, rgb(a, sgn < 0 ? cyan : gold), m % 2 === 0);
    }
  }
  // Markov-blanket cut rings at x = 0
  for (let r = 1; r <= kCut; r++) {
    const pts = Array.from({length: 28}, (_, i) => [0, (r * 0.11) * Math.sin((i / 28) * tau), (r * 0.11) * Math.cos((i / 28) * tau)]);
    poly(a, pts, true, quiet, 0.6);
  }
  if (crossNow) {
    a.line([-sep, 0, 0], [sep, 0, 0], rgb(a, ivory), 1.35);
    a.dot([0, 0, 0], 3.8, rgb(a, ivory), true);
  } else {
    a.dot([0, 0, 0], 2.2, rgb(a, quiet), false);
  }
  a.caption('Tower of Babel · cut at binary place k = ' + kCut + ' · 1 mark crosses every 2^' + kCut + ' ticks (likeness 1/' + (1 << (kCut + 1)) + ') · 1-in-8 soft answer settles runaway');
}

function drawSmallRoomHyperoctahedral(a) {
  const period = 28, n = frame(a, period), t = n + a.phase;
  const mask = (n % 15) + 1; // 1..15 = 0001..1111_2 even-handed forms of {-1,0,+1}^3!
  const sq2 = Math.sqrt(2), sq3 = Math.sqrt(3), sq6 = Math.sqrt(6);
  // Equatorial cut ring (d=3 -> d=2 square room of 7 forms)
  ringXZ(a, 0, 0.72, 48, quiet, 0.65);
  const pts = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const w = (x !== 0 ? 1 : 0) + (y !== 0 ? 1 : 0) + (z !== 0 ? 1 : 0); // orbit weight 0,1,2,3
        const p = [((x - y) / sq2) * 0.42, ((x + y + z) / sq3) * 0.42, ((x + y - 2 * z) / sq6) * 0.42];
        pts.push({raw: [x, y, z], w, p});
      }
    }
  }
  const corners = pts.filter(q => q.w === 3);
  for (let i = 0; i < corners.length; i++) {
    for (let j = i + 1; j < corners.length; j++) {
      const A = corners[i].raw, B = corners[j].raw;
      if (Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2]) === 2) {
        a.line(corners[i].p, corners[j].p, quiet, 0.65);
      }
    }
  }
  let countSigns = 0;
  for (const q of pts) {
    const on = Boolean((mask >> q.w) & 1);
    if (on) countSigns++;
    a.dot(q.p, on ? (q.w === 0 ? 4.0 : 2.9) : 1.4, rgb(a, on ? spec(q.w * 2) : quiet), on && (q.w === 0 || mask === 9));
  }
  const bin = mask.toString(2).padStart(4, '0');
  a.caption('The Inevitable Small Room · even-handed cube form ' + mask + ' of 15 (' + bin + '₂ · ' + countSigns + ' signs) out of 134,217,727 sets · rungs 1, 3, 7, 15, 31, 63, 127');
}

// ── 3. ENGINES & SURVEYED PRECINCTS ──────────────────────────────────────────

function drawVisualLeanProofEngine(a) {
  const period = 36, n = frame(a, period), t = n + a.phase;
  const pIdx = n % 18;
  const h3Drop = n >= 18;
  // 72 straight ruled spectral loom threads pinching through the r = 2 S^3 throat
  for (let i = 0; i < 48; i++) {
    const u = i / 48, th = u * tau + t * 0.02;
    const twist = 0.86 * Math.PI;
    a.line([0.78 * Math.cos(th), 0.78, 0.78 * Math.sin(th)],
           [0.78 * Math.cos(th + twist), -0.78, 0.78 * Math.sin(th + twist)],
           rgb(a, spec(i)), 0.55);
  }
  // 5-pointed shapeHash Pentad (2873a7c149bb9d8e: P-0001, P-0002, P-0006, P-0007, P-0016) on waist y=0
  const rW = 0.34;
  const pent = Array.from({length: 5}, (_, k) => {
    const th = (k / 5) * tau - Math.PI * 0.5 + t * 0.03;
    return [rW * Math.cos(th), 0, rW * Math.sin(th)];
  });
  poly(a, [pent[0], pent[2], pent[4], pent[1], pent[3]], true, h3Drop ? coral : gold, 1.15);
  // All 18 QED paper nodes on inner (r=0.34), middle (r=0.58), and outer (r=0.84) shells
  for (let k = 0; k < 18; k++) {
    const shellR = k < 5 ? rW : (k < 12 ? 0.58 : 0.84);
    const y = k < 5 ? 0 : ((k % 2 === 0 ? 1 : -1) * (k < 12 ? 0.28 : 0.52));
    const th = (k / (k < 5 ? 5 : 7)) * tau + t * 0.03;
    const p = [shellR * Math.cos(th), y, shellR * Math.sin(th)];
    const cur = k === pIdx;
    a.dot(p, cur ? 4.2 : 2.3, rgb(a, cur ? (h3Drop ? coral : ivory) : spec(k)), cur);
    if (cur) a.line([0, 0, 0], p, rgb(a, h3Drop ? coral : cyan), 1.3);
  }
  a.dot([0, 0, 0], 3.6, rgb(a, h3Drop ? coral : ivory), true);
  const pid = 'P-' + String(pIdx + 1).padStart(4, '0');
  a.caption('Visual Lean Engine · ' + pid + ' of 18 (' + (h3Drop ? 'H3 guard OFF → live counterexample breaks diagram' : 'H3 guard ON → Python ↔ JS code-switched QED') + ')');
}

function drawKleeneStarNothingNew(a) {
  const period = 28, n = frame(a, period), t = n + a.phase;
  const isZero = n % 7 === 0;
  // 7 base pieces ['', 'a', 'b', 'aa', 'ab', 'ba', 'bb'] -> 2^7 = 128 subsets, (A*)* = A*, unique 0* = 1
  ringXZ(a, 0, 0.82, 56, quiet, 0.65);
  const pieces = Array.from({length: 7}, (_, k) => {
    const th = (k / 7) * tau - Math.PI * 0.5 + t * 0.04;
    return [0.56 * Math.cos(th), (k === 0 ? 0 : (k % 2 ? 0.18 : -0.18)), 0.56 * Math.sin(th)];
  });
  for (let i = 0; i < 7; i++) {
    for (let j = i + 1; j < 7; j++) {
      a.line(pieces[i], pieces[j], rgb(a, isZero ? quiet : spec(i + j)), isZero ? 0.45 : 0.72);
    }
    a.dot(pieces[i], i === 0 ? 3.8 : 2.4, rgb(a, i === 0 ? ivory : (isZero ? quiet : spec(i))), i === 0);
  }
  // Central 0* = 1 star burst
  for (let r = 0; r < 8; r++) {
    const th = (r / 8) * tau + t * 0.06;
    const len = isZero ? 0.28 : 0.82;
    a.line([0, 0, 0], [len * Math.cos(th), 0, len * Math.sin(th)], rgb(a, isZero ? gold : quiet), isZero ? 1.25 : 0.5);
  }
  a.dot([0, 0, 0], 4.2, rgb(a, gold), true);
  a.caption(isZero
    ? 'Nothing New Under the Sun (0 1 *) · 0* = 1 · nought is the unique ε-free set whose star holds one word and nothing else'
    : 'Kleene Star Closure · (A*)* = A* across 128 of 128 sets · all 8,416 starred words cut back into old pieces');
}

function drawWormholeFalconFlyLoop(a) {
  const period = 32, n = frame(a, period), t = n + a.phase;
  const psi = (t / period) * Math.PI; // S^3 rotation everting interior r<2 and exterior r>2
  // 16 coaxial depth rings streaming past the r=2 Reversi throat
  for (let k = 0; k < 14; k++) {
    const u = ((k / 14 + t / period) % 1) * 2 - 1; // -1..+1 along flight tunnel
    const z = u * 0.88;
    const r = 0.20 + 0.68 * (u * u);
    const pts = Array.from({length: 32}, (_, i) => {
      const th = (i / 32) * tau + u * 0.8;
      return [r * Math.cos(th), r * Math.sin(th), z];
    });
    const isThroat = Math.abs(u) < 0.12;
    poly(a, pts, true, isThroat ? gold : (u < 0 ? cyan : violet), isThroat ? 1.35 : 0.68);
  }
  // 24 ruled hyperbolic trajectories threading the throat
  for (let i = 0; i < 24; i++) {
    const th = (i / 24) * tau + psi;
    a.line([0.86 * Math.cos(th), 0.86 * Math.sin(th), -0.88],
           [0.86 * Math.cos(th + 2.5), 0.86 * Math.sin(th + 2.5), 0.88],
           rgb(a, spec(i)), 0.58);
  }
  a.dot([0, 0, 0], 3.4, rgb(a, gold), false);
  a.caption('S³ Wormhole Fly-Loop · first-person flight through the fixed J(2) = 2 Reversi crease · inside <> and outside >< evert cleanly');
}

function drawGizaPetrie210Survey(a) {
  const period = 42, n = frame(a, period);
  const builtCourses = Math.min(70, (n + 1) * 2); // 3:1 visual sampling of Petrie's 210 extant courses
  const H = 0.78, B = 0.82;
  for (let c = 0; c < builtCourses; c++) {
    const frac = c / 70;
    const y = -0.52 + frac * (H * 1.35);
    const s = B * (1 - frac * 0.96);
    const thick = (c === 12 || c === 30 || c === 45) ? 1.25 : 0.55; // Petrie thick anomaly beds (35th, 90th, 135th)!
    const col = (c === 12 || c === 30 || c === 45) ? gold : spec(Math.floor(frac * 7));
    poly(a, [[-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]], true, col, thick);
  }
  // 4 straight arrises + King's Chamber 1:2:sqrt(5) inner vault at 50th course
  const apex = [0, -0.52 + H * 1.35, 0];
  for (const [sx, sz] of [[-B, -B], [B, -B], [B, B], [-B, B]]) {
    a.line([sx, -0.52, sz], apex, quiet, 0.72);
  }
  const ky = -0.52 + (17 / 70) * H * 1.35;
  poly(a, [[-0.14, ky, -0.07], [0.14, ky, -0.07], [0.14, ky, 0.07], [-0.14, ky, 0.07]], true, ivory, 1.2);
  a.dot([0, ky, 0], 3.2, rgb(a, gold), true);
  a.caption('Great Pyramid of Giza (L5 Petrie survey · course ' + Math.min(210, builtCourses * 3) + ' of 210) · thick reset beds & 1:2 King’s Chamber');
}

function drawCaralTeotihuacanDelphi(a) {
  const period = 36, n = frame(a, period), site = Math.floor(n / 12) % 3;
  if (site === 0) {
    // Caral sunken circular amphitheatre + Piramide Mayor stepped terraces (Supe Valley, ~2600 BCE)
    for (let r = 1; r <= 5; r++) ringXZ(a, -0.35 + r * 0.04, 0.14 + r * 0.06, 40, cyan, r === 1 ? 1.2 : 0.68);
    for (let lv = 0; lv < 6; lv++) {
      const s = 0.44 - lv * 0.055, y = -0.15 + lv * 0.11;
      poly(a, [[-s, y, -s - 0.25], [s, y, -s - 0.25], [s, y, s - 0.25], [-s, y, s - 0.25]], true, gold, 0.85);
    }
    a.dot([0, -0.31, 0.32], 3.4, rgb(a, ivory), true);
    a.caption('Caral-Supe (~2600 BCE) · sunken circular plaza >< paired with six-terrace Pirámide Mayor <> on one processional axis');
  } else if (site === 1) {
    // Teotihuacan 15.5 deg E of N Avenue of the Dead + Sun, Moon & Feathered Serpent stepped pyramids
    a.line([0, -0.3, -0.88], [0, -0.3, 0.88], rgb(a, ivory), 1.1);
    const monuments = [[0, -0.72, 0.28, 4, cyan], [0.32, -0.12, 0.42, 5, gold], [0.22, 0.54, 0.24, 4, jade]];
    for (const [cx, cz, bs, tiers, c] of monuments) {
      for (let lv = 0; lv < tiers; lv++) {
        const s = bs * (1 - lv * 0.18), y = -0.3 + lv * 0.11;
        poly(a, [[cx - s, y, cz - s], [cx + s, y, cz - s], [cx + s, y, cz + s], [cx - s, y, cz + s]], true, c, 0.85);
      }
    }
    a.caption('Teotihuacan · Avenue of the Dead (15.5° E of N) linking Moon, 5-tier Sun Pyramid and Ciudadela');
  } else {
    // Delphi Sacred Way switchback ascending past Omphalos to the 6x15 Doric Temple of Apollo & Theatre
    const way = [[-0.6, -0.45, 0.6], [0.45, -0.25, 0.35], [-0.4, -0.05, 0.05], [0.0, 0.12, -0.15]];
    poly(a, way, false, gold, 1.15);
    poly(a, [[-0.42, 0.12, -0.32], [0.42, 0.12, -0.32], [0.42, 0.12, -0.02], [-0.42, 0.12, -0.02]], true, ivory, 1.1);
    for (let r = 1; r <= 4; r++) {
      const th0 = Math.PI * 1.1, th1 = Math.PI * 1.9;
      const arc = Array.from({length: 18}, (_, i) => {
        const th = th0 + (i / 17) * (th1 - th0);
        return [-0.25 + r * 0.08 * Math.cos(th), 0.24 + r * 0.04, -0.48 + r * 0.08 * Math.sin(th)];
      });
      poly(a, arc, false, cyan, 0.72);
    }
    a.dot([0, 0.12, -0.17], 3.6, rgb(a, gold), true);
    a.caption('Delphi · Sacred Way switchback, Omphalos stone, Temple of Apollo and semicircular theatre overlooking the valley');
  }
}

function mk(id, title, group, period, previewTurn, source, details, draw, extra = {}) {
  return {id, title, group, period, previewTurn, source, details, draw, day: 11, ...extra};
}

// Stepped coin-figure drafts (draft-00..07) kept behind coin-so4-pascal-horizon
const COIN_DRAFT_TITLES = [
  'Coin study · Draft 00 (base hexagon & grey axis)',
  'Coin study · Draft 01 (one study across layers)',
  'Coin study · Draft 02 (dot and ground as one choice)',
  'Coin study · Draft 03 (the click as a rigid 1-coin turn)',
  'Coin study · Draft 04 (three coins in 4D)',
  'Coin study · Draft 05 (next layer and all layers)',
  'Coin study · Draft 06 (two players across the cube)',
  'Coin study · Draft 07 (players nearer the horizon)',
];

export const coinDraftParents = Object.fromEntries(
  COIN_DRAFT_TITLES.map((_, idx) => ['coin-so4-draft-0' + idx, 'coin-so4-pascal-horizon'])
);

export const studies = [
  // Calendars & Clocks
  mk('great-year-precession-wheel', 'Great Year · 25,772-year precession, Maya Long Count and Shao Yong’s Yuan',
    'Calendars and celestial rounds', 48, 12, 'Hipparchus (~129 BCE) · Dresden Codex · Shao Yong (1077)',
    'Couples Earth’s 23.44° axial precession cone (25,772 years across twelve ages) with the meshing 260-day Tzolk’in and 365-day Haab’ Calendar Round and Shao Yong’s 129,600-year Yuan-Hui-Yun-Shi clock.',
    drawGreatYearPrecession),

  mk('rosary-decade-carry', 'Rosary & Mala · One count five ways across the decade carry loop',
    'Clocks and carry counters', 55, 11, 'Trail 3 · one_count.py · rosary_spectral_carry.html',
    'Fifty-five beads suspended along a three-dimensional catenary loop: every ten small beads return to zero and carry into one Paternoster knot — the exact same positional carry as song, joke, shape and game.',
    drawRosaryDecadeCarry),

  mk('switch-twelve-face-clock', 'The Switch · Twelve-face binary clock and C = 256 Hz audible-zero round',
    'Clocks and carry counters', 64, 42, 'Sauveur (1701) C = 256 Hz · Rademacher (1922) · zygote/switch',
    'Six coaxial dyadic octave rings (1, 2, 4, 8, 16, 32) and the seven-slot audible-zero clap bar count 0..63 in lockstep with Shao Yong’s sixty-four-station perimeter.',
    drawSwitchTwelveFaceClock),

  mk('sabbath-big-count-clock', 'Big-Count Sabbath Clock · Seven-beat rest wheel inside the sixty-four-beat turn',
    'Clocks and carry counters', 64, 41, 'Exodus 20:8–11 · READMEDHARMA · R0002:B0179',
    'Laces the seven-beat Sabbath cadence (six work beats followed by one zero-token verification rest) around the sixty-four-beat whole-turn torus.',
    drawSabbathBigCountClock),

  // Games & Social Rooms
  mk('always-blue-carry-ball', 'Always Blue · Three-Magi 3×3×3 rainbow carry ball (1 · 3 · 6 · 7 · 6 · 3 · 1)',
    'Games and symmetric rooms', 28, 13, 'Sefer Yetzirah 5:1 · always_blue.py · Paper P-0011',
    'Twenty-seven ternary beads {-1, 0, +1}³ tilted onto [1,1,1] form seven rainbow planes [1, 3, 6, 7, 6, 3, 1]; tossing every open level plus level 1 triggers the laugh-7 all-blue octave carry.',
    drawAlwaysBlueBall),

  mk('coin-so4-pascal-horizon', 'Three coins in 4D · SO(4) half-turn through the flat 1-3-3-1 Pascal horizon',
    'Games and symmetric rooms', 32, 8, 'Schläfli (1852) · Pascal (1654) · coin-figure/turns.py (P-0017)',
    'Zero of the twenty-four proper 3D cube turns send every corner to its opposite; one rigid double-plane turn in SO(4) keeps all twenty-eight chords straight, flattens all eight corners onto y = 0 in Pascal counts 1 · 3 · 3 · 1, and lands on the exact afterimage.',
    a => drawCoinSO4PascalHorizon(a, 8)),

  ...COIN_DRAFT_TITLES.map((title, idx) =>
    mk('coin-so4-draft-0' + idx, title, 'Games and symmetric rooms', 32, 8,
      '/dao/coin-figure/drafts/draft-0' + idx + '.html',
      'Stepped one-change-at-a-time working plate ' + idx + ' of 8 behind Three coins in 4D (coin-figure/turns.py, 10/10 /dao standard PASS).',
      a => drawCoinSO4PascalHorizon(a, idx))
  ),

  mk('kind-move-prisoners-dilemma', 'The Kind Move · Generous Tit-for-Tat vs noisy defection spiral',
    'Games and symmetric rooms', 36, 22, 'Axelrod (1984) · Nowak & Sigmund (1992) · kind_move.py',
    'Under a single bit-flip noise shock, strict retaliation locks two players into an alternating vendetta ring while a generous 1-in-3 kind move restores the cooperative helix.',
    drawKindMoveGame),

  mk('babel-markov-blanket-cut', 'Tower of Babel · Two communities across a 2⁻ᵏ Markov-blanket cut',
    'Games and symmetric rooms', 32, 16, 'Genesis 11 · Bateson (1935) · Girard (1972) · babel.py (24/24)',
    'Two eight-mark communities separated by a cut at binary place k exchange one mark every 2ᵏ ticks (holding long-run likeness 1/2ᵏ⁺¹ regardless of word size), while one soft 1/2 answer in eight meetings tames runaway schismogenesis.',
    drawBabelMarkovCut),

  mk('small-room-hyperoctahedral', 'The Inevitable Small Room · 1, 3, 7, 15 (1111₂) even-handed forms across rungs',
    'Games and symmetric rooms', 28, 8, 'Abbott (1884) Flatland · Coxeter (1948) · ladder.py & Paper P-0016',
    'Swapping marks and flipping sides collapses 134,217,727 non-empty ternary cube sign sets down to exact fifteen (1111₂) even-handed forms, cutting two-to-one onto the seven forms of the square.',
    drawSmallRoomHyperoctahedral),

  // Engines & Surveyed Temples
  mk('visual-lean-proof-engine', 'Visual Lean Engine · Eighteen code-switched QED papers and H3 falsifier',
    'Proof and carry engines', 36, 5, 'Lawvere (1963) · Oliver Byrne (1847) · zygote/paper (18/18 QED)',
    'Compiles eighteen α-normalized Proof IRs across Python and JavaScript onto three nested S³ shells, uniting five fields on the r = 2 Pentad waist and breaking live when hypothesis H3 is dropped.',
    drawVisualLeanProofEngine),

  mk('kleene-star-nothing-new-engine', 'Nothing New Under the Sun · Kleene star 0* = 1 and (A*)* = A* engine',
    'Proof and carry engines', 28, 0, 'Ecclesiastes 1:9 · McNaughton & Yamada (1960) · no_new_thing.py (P-0018)',
    'Across all 128 subsets of seven base pieces, (A*)* = A* adds nothing new and all 8,416 starred words factor into old pieces, while nought (0) is the unique ε-free set whose star is one (0* = 1).',
    drawKleeneStarNothingNew),

  mk('wormhole-falcon-fly-loop', 'S³ Wormhole Fly-Loop · First-person flight through the r = 2 Reversi crease',
    'Proof and carry engines', 32, 10, 'Kelvin (1845) · Clifford (1873) · zygote/switch/fly-loop.html (P-0003)',
    'Fly first-person along twenty-four ruled hyperbolic filaments through the fixed r = 2 stereographic S³ throat, turning closed <> interior vessels smoothly inside-out into flared >< bells.',
    drawWormholeFalconFlyLoop),

  mk('giza-petrie-210-survey', 'Great Pyramid of Giza · Petrie’s 210 surveyed stone courses and 1:2 chamber',
    'Temples and surveyed worlds', 42, 35, 'W. M. Flinders Petrie (1883) · Superstack 0002 L5 Ledger',
    'Constructive course-by-course elevation preserving Petrie’s thick anomaly reset beds (courses 35, 90, 135) and the 1:2:√5 granite King’s Chamber octave at the fiftieth course.',
    drawGizaPetrie210Survey),

  mk('caral-teotihuacan-delphi-axes', 'Sacred Precincts · Caral amphitheatre, Teotihuacan avenue and Delphi way',
    'Temples and surveyed worlds', 36, 6, 'Shady Solís (2001) · Millon (1973) · Trail 1 Gaia Atlas (14/20)',
    'Three surveyed ceremonial axes from the Migration Globe trail: Caral’s sunken circular plaza beside Pirámide Mayor, Teotihuacan’s 15.5° Avenue of the Dead, and Delphi’s switchback Sacred Way.',
    drawCaralTeotihuacanDelphi),
];
