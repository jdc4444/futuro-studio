// Native 3D Stage studies for Jacob’s Ladder, calculus & Regge domes,
// Connes’s spectral triple, Ankh/Rosary carry loops, Wampum belts, and Inca Khipu & Yupana.
const tau = 2 * Math.PI, origin = [0, 0, 0];
const blue = '#518bdc', gold = '#d89a43', gray = '#82919d';
const violet = '#9673d4', jade = '#58a882', coral = '#d46a6a', ivory = '#f4f5f1';
const quiet = 'rgba(127,127,127,.24)';

const seq = n => Array.from({ length: n }, (_, i) => i);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (p, s) => [p[0] * s, p[1] * s, p[2] * s];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const unit = p => mul(p, 1 / (Math.hypot(p[0], p[1], p[2]) || 1));
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rotY = (p, ang) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};
const rotZ = (p, ang) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};

const axes = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const cube = seq(8).map(i => [1, 2, 4].map(mask => (i & mask ? 1 : -1)));
const even = [0, 3, 5, 6], odd = [1, 2, 4, 7];
const isEven = i => even.includes(i);

const frame = (a, period) => ((a.turn % period) + period) % period;
const rgb = (a, c) => (a.flag('color') ? c : null);
const caption = (a, text) => { if (a.flag('labels')) a.caption(text); };

function lines(a, pts, loop = false, color = null, width = 1) {
  if (!a.flag('edges') || pts.length < 2) return;
  const col = rgb(a, color);
  for (let i = 1; i < pts.length; i++) a.line(pts[i - 1], pts[i], col, width);
  if (loop && pts.length > 2) a.line(pts.at(-1), pts[0], col, width);
}

function quad(a, p0, p1, p2, p3, faceCol = null, edgeCol = null, width = 0.8) {
  if (faceCol && a.flag('faces')) a.face([p0, p1, p2, p3], rgb(a, faceCol));
  if (edgeCol) lines(a, [p0, p1, p2, p3], true, edgeCol, width);
}

function box3D(a, ctr, half, faceCol = null, edgeCol = gray, width = 0.85) {
  const [hx, hy, hz] = half;
  const v = [
    [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz],
    [-hx, hy, -hz], [hx, hy, -hz], [hx, hy, hz], [-hx, hy, hz],
  ].map(p => add(ctr, p));
  if (faceCol && a.flag('faces')) {
    const fc = rgb(a, faceCol);
    a.face([v[4], v[5], v[6], v[7]], fc);
    a.face([v[0], v[1], v[5], v[4]], fc);
    a.face([v[1], v[2], v[6], v[5]], fc);
    a.face([v[2], v[3], v[7], v[6]], fc);
    a.face([v[3], v[0], v[4], v[7]], fc);
  }
  if (edgeCol && a.flag('edges')) {
    lines(a, [v[0], v[1], v[2], v[3]], true, edgeCol, width);
    lines(a, [v[4], v[5], v[6], v[7]], true, edgeCol, width);
    for (let i = 0; i < 4; i++) a.line(v[i], v[i + 4], rgb(a, edgeCol), width);
  }
}

function polygon3D(a, ctr, r, n, ang = 0, color = gray, plane = 1, width = 0.9) {
  const pts = seq(n).map(i => {
    const u = r * Math.cos(ang + (tau * i) / n), v = r * Math.sin(ang + (tau * i) / n);
    return add(ctr, plane === 0 ? [u, v, 0] : plane === 1 ? [u, 0, v] : [0, u, v]);
  });
  if (color) lines(a, pts, true, color, width);
  return pts;
}

function sphereWire(a, ctr, r, color = gray, segs = 32) {
  if (!a.flag('edges')) return;
  a.ring(ctr, r, rgb(a, color), 0.75);
  polygon3D(a, ctr, r, segs, 0, color, 1, 0.75);
  polygon3D(a, ctr, r, segs, 0, color, 2, 0.55);
}

function discTier3D(a, ctr, y0, y1, r0, r1, sides, faceCol = blue, edgeCol = gray, ang = 0) {
  const bot = seq(sides).map(i => {
    const th = ang + (tau * i) / sides;
    return add(ctr, [r0 * Math.cos(th), y0, r0 * Math.sin(th)]);
  });
  const top = seq(sides).map(i => {
    const th = ang + (tau * i) / sides;
    return add(ctr, [r1 * Math.cos(th), y1, r1 * Math.sin(th)]);
  });
  if (faceCol && a.flag('faces')) {
    const fc = rgb(a, faceCol);
    if (r1 > 1e-4) a.face(top, fc);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      a.face([bot[i], bot[j], top[j], top[i]], fc);
    }
  }
  if (edgeCol) {
    lines(a, top, true, edgeCol, 0.85);
    lines(a, bot, true, edgeCol, 0.65);
    const stride = Math.max(1, Math.floor(sides / 8));
    for (let i = 0; i < sides; i += stride) lines(a, [bot[i], top[i]], false, edgeCol, 0.65);
  }
}

// True 3D cylindrical bead / collar / knot tube oriented along `axisDir`
function tubeBead3D(a, ctr, axisDir, radius, halfLen, faceCol, edgeCol = null, segs = 8) {
  const t = unit(axisDir);
  const ref = Math.abs(t[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
  const n1 = unit(cross3(t, ref));
  const n2 = cross3(t, n1);
  const endA = add(ctr, mul(t, -halfLen)), endB = add(ctr, mul(t, halfLen));
  const ringA = [], ringB = [];
  for (let i = 0; i < segs; i++) {
    const th = (tau * i) / segs;
    const radial = add(mul(n1, Math.cos(th) * radius), mul(n2, Math.sin(th) * radius));
    ringA.push(add(endA, radial));
    ringB.push(add(endB, radial));
  }
  if (faceCol && a.flag('faces')) {
    const fc = rgb(a, faceCol);
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      a.face([ringA[i], ringA[j], ringB[j], ringB[i]], fc);
    }
    a.face(ringB, fc);
  }
  const ec = edgeCol || faceCol;
  if (ec && a.flag('edges')) {
    lines(a, ringA, true, ec, 0.85);
    lines(a, ringB, true, ec, 0.85);
    for (let i = 0; i < segs; i += 2) a.line(ringA[i], ringB[i], rgb(a, ec), 0.75);
  }
}

function parityCell3D(a, ctr, scale, opts = {}) {
  const pts = cube.map(c => add(ctr, mul(c, scale)));
  if (opts.cubeEdges !== false) {
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < i; j++) {
        if (a.hamming(i, j) === 1) lines(a, [pts[j], pts[i]], false, opts.cubeColor || quiet, 0.7);
      }
    }
  }
  for (const [gIdx, grp] of [even, odd].entries()) {
    const col = gIdx === 0 ? (opts.evenColor || blue) : (opts.oddColor || gold);
    const v = grp.map(i => pts[i]);
    if (opts.tetEdges !== false) {
      for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) lines(a, [v[j], v[i]], false, col, 1.15);
    }
    if (opts.faces && a.flag('faces')) {
      for (let j = 0; j < 4; j++) a.face(v.filter((_, k) => k !== j), rgb(a, col));
    }
  }
  if (opts.dots !== false) {
    pts.forEach((p, i) => {
      const col = isEven(i) ? (opts.evenColor || blue) : (opts.oddColor || gold);
      const act = opts.active === i;
      a.dot(p, act ? 4.8 : (opts.dotSize || 2.8), rgb(a, col), opts.lit ? opts.lit(i) : true);
    });
  }
  return pts;
}

function flammWell3D(a, ctr, rMax, depth, yBase, rings = 6, spokes = 16, col = gray) {
  const rMin = rMax * 0.16;
  const wellY = r => yBase - depth * Math.sqrt(Math.max(0, rMax / Math.max(r, rMin) - 0.95)) * 0.48;
  for (let k = 0; k <= rings; k++) {
    const r = rMin + ((rMax - rMin) * k) / rings;
    const y = wellY(r);
    polygon3D(a, [ctr[0], y, ctr[2]], r, 32, 0, k === rings ? col : quiet, 1, 0.75);
  }
  for (let s = 0; s < spokes; s++) {
    const th = (tau * s) / spokes;
    const pts = seq(rings + 1).map(k => {
      const r = rMin + ((rMax - rMin) * k) / rings;
      return [ctr[0] + r * Math.cos(th), wellY(r), ctr[2] + r * Math.sin(th)];
    });
    lines(a, pts, false, s % 4 === 0 ? col : quiet, 0.7);
  }
  return wellY;
}

function ziggurat3D(a, ctr, yBase, height, rBase, rTop, tiers = 7, faceCol = gold, edgeCol = gray) {
  const dh = height / tiers;
  for (let k = 0; k < tiers; k++) {
    const u0 = k / tiers, u1 = (k + 0.88) / tiers;
    const hw = rBase + (rTop - rBase) * u0;
    const yc = yBase + (u0 + u1) * 0.5 * height;
    box3D(a, [ctr[0], yc, ctr[2]], [hw, dh * 0.46, hw], faceCol, edgeCol, 0.8);
  }
}

// Precompute integer shells for nearest-neighbor pathseeker (exact whole numbers in Z^3)
const pathShells = [0, 1, 3, 9, 41, 81, 225].map(m => {
  const lim = Math.floor(Math.sqrt(m)), v = [];
  for (let x = -lim; x <= lim; x++) {
    for (let y = -lim; y <= lim; y++) {
      for (let z = -lim; z <= lim; z++) if (x * x + y * y + z * z === m) v.push([x, y, z]);
    }
  }
  let curr = v.reduce((best, p, i) => (p[0] > v[best][0] ? i : best), 0);
  const path = [];
  while (v.length) {
    const p = v.splice(curr, 1)[0];
    path.push(p);
    let best = Infinity;
    curr = 0;
    v.forEach((q, i) => {
      const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
      if (d < best) { best = d; curr = i; }
    });
  }
  return { m, r: Math.sqrt(m), path };
});

// ============================================================================
// GROUP 1 · LADDERS AND RETURNING PATHS
// ============================================================================

function jacobsStairway(a) {
  const n = frame(a, 48), u = n + a.phase;
  const y0 = -0.54, h = 0.84, tiers = 7;
  ziggurat3D(a, origin, y0, h, 0.48, 0.12, tiers, quiet, gray);

  // Stepped front stairway ramp projecting in +Z
  const steps = [];
  for (let k = 0; k <= tiers; k++) {
    const f = k / tiers;
    const y = y0 + f * h, z = 0.54 - f * 0.40;
    steps.push([0, y, z]);
    lines(a, [[-0.08, y, z], [0.08, y, z]], false, gold, 1.2);
  }
  lines(a, steps.map(p => add(p, [-0.08, 0, 0])), false, gold, 1);
  lines(a, steps.map(p => add(p, [0.08, 0, 0])), false, gold, 1);

  // 0D Stone pillow (Ha-Maqom) & Heaven gate ring
  a.dot([0, y0, 0.54], 4.8, rgb(a, gold));
  polygon3D(a, [0, y0 + h + 0.08, 0], 0.16, 24, u * 0.04, blue, 1, 1.2);

  // Bidirectional Z travelers: one ascending, one descending simultaneously
  const prog = (u % 16) / 16;
  const ascIdx = prog * tiers, descIdx = (1 - prog) * tiers;
  const sampleStep = s => {
    const i = Math.min(tiers - 1, Math.floor(s));
    return mix(steps[i], steps[i + 1], s - i);
  };
  a.dot(add(sampleStep(ascIdx), [-0.045, 0.03, 0]), 4.4, rgb(a, gold));
  a.dot(add(sampleStep(descIdx), [0.045, 0.03, 0]), 4.4, rgb(a, blue));

  // W/E & N/S cardinal axes + outward dust + returning shuv loop
  if (n >= 16) {
    const spread = Math.min(1, (u - 16) / 12);
    const r = 0.78 * spread;
    lines(a, [[-r, y0, 0], [r, y0, 0]], false, blue, 1.3);
    lines(a, [[0, y0, -r], [0, y0, r]], false, blue, 1.3);
    if (a.flag('labels') && spread > 0.8) {
      a.label([r + 0.08, y0, 0], 'E'); a.label([-r - 0.08, y0, 0], 'W');
      a.label([0, y0, r + 0.08], 'S'); a.label([0, y0, -r - 0.08], 'N');
    }
    for (let i = 0; i < 24; i++) {
      const th = i * 2.39996, rad = (0.22 + 0.54 * ((i + 1) / 24)) * spread;
      a.dot([rad * Math.cos(th), y0 + 0.02 * (i % 3), rad * Math.sin(th)], 1.8, rgb(a, gray));
    }
  }
  if (n >= 32) {
    const ret = (u - 32) / 16;
    const arc = seq(28).map(i => {
      const s = (i / 27) * ret;
      const ang = s * tau, rad = 0.72 * Math.sin(s * Math.PI);
      return [rad * Math.cos(ang), y0 + Math.sin(s * Math.PI) * 0.76, rad * Math.sin(ang) + 0.54 * (1 - Math.sin(s * Math.PI))];
    });
    if (a.flag('trails')) lines(a, arc, false, jade, 2);
    a.dot(arc.at(-1), 4.6, rgb(a, jade));
  }
  caption(a, n < 16
    ? 'Genesis 28 sullām · stepped ramp with ascending and descending paths'
    : n < 32
      ? 'West, east, north and south open from the foundation stone'
      : 'Outward dispersion closes home along the returning loop');
}

function diotimaLadder(a) {
  const n = frame(a, 36), stage = Math.min(5, Math.floor(n / 6));
  const climb = (n + a.phase) / 6;
  const spine = [];
  for (let k = 0; k < 6; k++) {
    const y = -0.62 + k * 0.23, ang = k * 0.42 - 0.9;
    const ctr = [0.22 * Math.cos(ang), y, 0.22 * Math.sin(ang)];
    spine.push(ctr);
    const active = k <= stage, focus = k === stage;
    const col = focus ? gold : active ? blue : quiet;
    box3D(a, [ctr[0], y - 0.035, ctr[2]], [0.17 - k * 0.012, 0.018, 0.17 - k * 0.012], active ? quiet : null, col, 0.8);

    if (k === 0) a.dot([ctr[0], y + 0.03, ctr[2]], focus ? 4.8 : 3.2, rgb(a, col), active);
    else if (k === 1) {
      const p1 = add(ctr, [-0.09, 0.03, 0]), p2 = add(ctr, [0.09, 0.03, 0]);
      lines(a, [p1, p2], false, col, 1.2);
      a.dot(p1, 3.2, rgb(a, col), active); a.dot(p2, 3.2, rgb(a, col), active);
    } else if (k === 2) {
      const pts = polygon3D(a, add(ctr, [0, 0.03, 0]), 0.11, 8, a.t * 0.04, col, 1);
      pts.forEach(p => a.dot(p, 2.1, rgb(a, col), active));
    } else if (k === 3) {
      const oc = axes.map(v => add(ctr, add([0, 0.05, 0], mul(v, 0.09))));
      for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) if ((i >> 1) !== (j >> 1)) lines(a, [oc[i], oc[j]], false, col, 0.85);
    } else if (k === 4) {
      parityCell3D(a, add(ctr, [0, 0.06, 0]), 0.065, { cubeEdges: false, dots: false, evenColor: col, oddColor: active ? gold : quiet });
    } else {
      const crown = [0, y + 0.13, 0];
      sphereWire(a, crown, 0.16, focus ? gold : col, 28);
      a.dot(crown, focus ? 5.2 : 3.4, rgb(a, gold), active);
    }
  }
  lines(a, spine, false, gray, 1.1);
  const idx = Math.min(4, Math.floor(Math.min(5, climb)));
  const head = mix(spine[idx], spine[Math.min(5, idx + 1)], Math.min(1, climb - idx));
  a.dot(head, 4.2, rgb(a, gold));

  const titles = [
    'Step 1 · one particular body',
    'Step 2 · two bodies share one form',
    'Step 3 · invariance across all bodies',
    'Step 4 · practices and institutions',
    'Step 5 · invariant sciences (mathēmata)',
    'Step 6 · single form (mono-eidēs), invariant under viewpoint',
  ];
  caption(a, 'Symposium 211a–e · ' + titles[stage]);
}

function pathseekerOriginal(a) {
  const n = frame(a, 64), k = Math.floor(n / 8), phase = (n % 8 + a.phase) / 8;
  const activeShell = pathShells[Math.min(k, 6)];
  const sc = 0.88 / (a.flag('camera') ? Math.max(1.2, activeShell.r) : 15);
  for (let i = 0; i < 6; i += 2) lines(a, [mul(axes[i], 0.88), mul(axes[i + 1], 0.88)], false, quiet, 0.7);
  if (k < 7 && activeShell.r > 0) sphereWire(a, origin, activeShell.r * sc, quiet, 28);

  for (let j = 0; j <= Math.min(k, 6); j++) {
    const sh = pathShells[j];
    const lim = k === j ? Math.min(sh.path.length, 1 + Math.floor(phase * sh.path.length)) : sh.path.length;
    const pts = sh.path.map(p => {
      const v = mul(p, sc * (k === 7 ? 1 - phase : 1));
      return k === 7 ? rotY(v, phase * tau) : v;
    });
    pts.forEach((p, i) => a.dot(p, j === k && i === lim - 1 ? 4.4 : 1.75, rgb(a, i < lim ? (j === k ? gold : blue) : gray), i < lim));
    if (a.flag('trails') && (j === k || k === 7)) lines(a, pts.slice(0, lim), lim === pts.length && sh.m > 0, j === k ? gold : blue, 1.15);
  }
  a.dot(origin, k === 7 ? 4 + 3 * phase : 2.6, rgb(a, gold), true);
  caption(a, k === 7
    ? 'All seven integer shells fold back into the origin'
    : 'Whole-number shell x² + y² + z² = ' + activeShell.m + ' · ' + activeShell.path.length + ' points');
}

function teardropLocal(u, len, halfW, zBow = 0) {
  const th = u * tau, s = (1 - Math.cos(th)) * 0.5;
  return [len * Math.pow(s, 0.78), halfW * Math.sin(th) * Math.pow(s, 0.32), zBow * Math.sin(u * Math.PI)];
}

function draw3DAnkh(a, ctr, scale, col = gold) {
  const N = 24, segs = 6, rTube = 0.030 * scale;
  const spine = seq(N + 1).map(i => {
    const loc = teardropLocal(i / N, 0.56 * scale, 0.25 * scale, 0);
    return add(ctr, [-loc[1], loc[0], 0]);
  });
  // Continuous swept 3D tubular teardrop loop
  const rings = spine.map((pt, i) => {
    const prev = spine[Math.max(0, i - 1)], next = spine[Math.min(N, i + 1)];
    const t = unit(sub(next, prev));
    const n1 = [0, 0, 1];
    const n2 = unit(cross3(n1, t));
    return seq(segs).map(k => {
      const th = (tau * k) / segs;
      return add(pt, add(mul(n2, Math.cos(th) * rTube), mul(n1, Math.sin(th) * rTube)));
    });
  });
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < segs; k++) {
      const kn = (k + 1) % segs;
      if (a.flag('faces')) a.face([rings[i][k], rings[i][kn], rings[i + 1][kn], rings[i + 1][k]], rgb(a, col));
    }
    if (i % 2 === 0) lines(a, rings[i], true, col, 0.7);
  }
  for (let k = 0; k < segs; k += 2) lines(a, rings.map(r => r[k]), false, col, 0.85);

  // Continuous flaring horizontal arms & vertical shaft + ivory tied cord collar
  tubeBead3D(a, add(ctr, [-0.17 * scale, 0, 0]), [1, 0, 0], 0.028 * scale, 0.14 * scale, col, col, 6);
  tubeBead3D(a, add(ctr, [0.17 * scale, 0, 0]), [1, 0, 0], 0.028 * scale, 0.14 * scale, col, col, 6);
  tubeBead3D(a, add(ctr, [0, -0.28 * scale, 0]), [0, 1, 0], 0.031 * scale, 0.25 * scale, col, col, 6);
  tubeBead3D(a, ctr, [0, 1, 0], 0.054 * scale, 0.042 * scale, ivory, ivory, 8);
}

function draw3DRosary(a, ctr, rotAng, scale, activeBead) {
  const loopN = 55;
  const xfrm = p => add(ctr, rotZ(p, rotAng));
  const pts = seq(loopN).map(k => xfrm(teardropLocal(k / loopN, 0.56 * scale, 0.27 * scale, 0.06 * scale)));
  lines(a, pts, true, gray, 1.1);

  const stemEnd = xfrm([-0.48 * scale, 0, 0]);
  lines(a, [pts[0], stemEnd], false, gray, 1.2);
  [0.18, 0.34, 0.48, 0.62, 0.78].forEach((f, idx) => {
    const bp = xfrm([-0.48 * scale * f, 0, 0]);
    const big = idx === 0 || idx === 4;
    a.dot(bp, big ? 3.5 : 2.1, rgb(a, big ? gold : gray), true);
  });
  // 3D + Cross at tip of pendant stem
  const c0 = xfrm([-0.54 * scale, 0, 0]);
  lines(a, [xfrm([-0.46 * scale, 0, 0]), xfrm([-0.63 * scale, 0, 0])], false, gold, 2.2);
  lines(a, [xfrm([-0.54 * scale, -0.075 * scale, 0]), xfrm([-0.54 * scale, 0.075 * scale, 0])], false, gold, 2.2);
  a.dot(c0, 2.4, rgb(a, gold));

  pts.forEach((p, k) => {
    const hub = k === 0, pater = k > 0 && k % 11 === 0, now = k === activeBead;
    const col = hub ? blue : pater ? gold : now ? jade : (k <= activeBead ? blue : gray);
    a.dot(p, hub ? 5.2 : pater ? (now ? 5.2 : 3.9) : (now ? 4.2 : 2.1), rgb(a, col), k <= activeBead || hub || pater);
  });
}

function ankhCarryLoop(a) {
  const n = frame(a, 60), u = n + a.phase;
  if (n < 20) {
    const frac = Math.min(1, u / 16);
    const ang = frac * (Math.PI / 2);
    const bead = Math.floor((u * 3) % 55);
    draw3DRosary(a, [0, -0.04, 0], ang, 1.05, bead);
    caption(a, 'Decade carry loop turned ' + Math.round(frac * 90) + '° upright in 3D');
  } else if (n < 40) {
    const bead = Math.floor((u * 3) % 55);
    draw3DRosary(a, [-0.42, -0.02, 0], Math.PI / 2, 0.92, bead);
    draw3DAnkh(a, [0.42, -0.02, 0], 0.92, gold);
    if (a.flag('trails')) {
      lines(a, [[-0.42, 0.49, 0], [0.42, 0.49, 0]], false, quiet, 0.9);
      lines(a, [[-0.42, -0.02, 0], [0.42, -0.02, 0]], false, quiet, 0.9);
    }
    caption(a, 'Upright 55-bead carry loop beside the Egyptian Ankh (Gardiner S34 cord knot)');
  } else {
    const s = 0.5 - 0.5 * Math.cos(((u - 40) / 20) * tau);
    lines(a, [[-0.38, -0.05, 0], [0.38, -0.05, 0]], false, blue, 2.6);
    lines(a, [[0, -0.05, 0], [0, -0.62, 0]], false, jade, 2.6);
    polygon3D(a, [0, -0.05, 0], 0.12, 24, 0, quiet, 1, 0.8);
    for (const side of [-1, 1]) {
      const branch = seq(25).map(i => {
        const f = i / 24;
        const straight = [0, -0.05 + f * 0.58, 0];
        const loc = teardropLocal(side > 0 ? f * 0.5 : 1 - f * 0.5, 0.58, 0.26, side * 0.05 * Math.sin(f * Math.PI));
        const looped = [-loc[1], -0.05 + loc[0], loc[2]];
        return mix(straight, looped, s);
      });
      lines(a, branch, false, gold, 2.6);
    }
    a.dot([0, -0.05, 0], 5.2, rgb(a, ivory));
    caption(a, 'A 3D cross whose upper ray opens into a returning S¹ loop forms ☥');
  }
}

function connectedDotsCircle(a) {
  const counts = [1, 2, 3, 4, 5, 6, 8, 12, 16, 24, 32, 48];
  const idx = Math.floor(frame(a, 36) / 3), count = counts[idx];
  const r = 0.62;
  a.dot(origin, 3.2, rgb(a, gold));
  if (count === 1) {
    a.dot(origin, 5.5, rgb(a, gold));
  } else {
    for (const [plane, col] of [[0, blue], [1, gold], [2, gray]]) {
      if (plane > 0 && idx < 4) continue;
      const pts = polygon3D(a, origin, r, count, 0, col, plane, plane === 0 ? 1.5 : 0.9);
      if (plane === 0 || count <= 16) pts.forEach(p => a.dot(p, count <= 8 ? 3.4 : 2.0, rgb(a, col)));
    }
  }
  caption(a, count === 1
    ? 'Origin point before the first step'
    : count + ' vertices per great circle · orthogonal returning loops span the sphere');
}

function newtonOrbitLayer(a, yPlane, r, stepIdx, sides = 12) {
  const pts = seq(sides).map(i => {
    const th = (tau * i) / sides;
    return [r * (Math.cos(th) * 1.08 - 0.14), yPlane, r * Math.sin(th) * 0.88];
  });
  const sun = [-0.14 * r, yPlane, 0];
  a.dot(sun, 4.8, rgb(a, gold));
  const cur = stepIdx % sides, prev = (cur + sides - 1) % sides, nxt = (cur + 1) % sides;
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    if (a.flag('faces') && (i === prev || i === cur)) a.face([sun, pts[i], pts[j]], rgb(a, i === cur ? gold : blue));
    lines(a, [pts[i], pts[j]], false, i <= cur ? blue : gray, i === cur ? 1.8 : 0.9);
  }
  // Inertial straight coast Bc + inward central impulse c -> C parallel to SB
  const coast = add(pts[cur], sub(pts[cur], pts[prev]));
  lines(a, [pts[cur], coast], false, gray, 1.1);
  lines(a, [coast, pts[nxt]], false, coral, 1.6);
  lines(a, [pts[cur], sun], false, gold, 1.2);
  a.dot(coast, 2.6, rgb(a, gray), false);
  a.dot(pts[nxt], 4.4, rgb(a, blue));
}

function coherentNewtonLeibniz(a) {
  const n = frame(a, 48), u = n + a.phase;
  ziggurat3D(a, origin, -0.34, 0.56, 0.24, 0.07, 5, quiet, gray);
  newtonOrbitLayer(a, -0.06, 0.60, Math.floor(n / 2), 12);

  // Outer Leibniz smooth differential ribbon (dx, dy, dz)
  const rib = seq(64).map(i => {
    const th = (tau * i) / 64;
    return [0.76 * Math.cos(th), 0.16 + 0.10 * Math.sin(2 * th), 0.76 * Math.sin(th)];
  });
  lines(a, rib, true, jade, 1.3);
  const k = Math.floor(((u / 48) * 64) % 64), p = rib[k], q = rib[(k + 1) % 64];
  const tang = mul(unit(sub(q, p)), 0.24);
  lines(a, [p, add(p, tang)], false, gold, 2.0);
  a.dot(p, 4.2, rgb(a, jade));
  caption(a, 'Inner stepped ramp · Newton equal-area polygon · Leibniz smooth differential curve');
}

function coherentAllFour(a) {
  flammWell3D(a, origin, 0.82, 0.42, -0.24, 6, 16, blue);
  coherentNewtonLeibniz(a);
  caption(a, 'Stepped ziggurat · Newton central impulses · Leibniz differential · Einstein curved spacetime');
}

function unifiedMasterFramework(a) {
  const n = frame(a, 54), focus = Math.floor(n / 6);
  // Central Regime 0: {0,1}^3 dual-parity tetrahedra
  parityCell3D(a, origin, 0.19, { faces: true, active: n % 8 });

  const names = [
    '1 · Binary carry {0,1}³',
    '2 · Integer shells Z³',
    '3 · Jacob’s stepped sullām',
    '4 · Diotima’s invariance crown',
    '5 · Stepped calculus dome (∆ · ∑ · ∂ · ∫)',
    '6 · Newton discrete area orbit',
    '7 · Regge hinged curvature triangles',
    '8 · Connes taut D-chain & spectral triple',
    '9 · Quantum Hilbert unit sphere',
  ];

  for (let k = 0; k < 9; k++) {
    const th = (tau * k) / 9 + a.t * 0.012;
    const ctr = [0.68 * Math.cos(th), 0.18 * Math.sin(th * 2), 0.68 * Math.sin(th)];
    const hi = k === focus, col = hi ? gold : gray;
    lines(a, [origin, ctr], false, hi ? gold : quiet, hi ? 1.4 : 0.7);
    if (k === 0) parityCell3D(a, ctr, 0.075, { cubeEdges: false, dots: false, evenColor: col, oddColor: hi ? blue : quiet });
    else if (k === 1) { sphereWire(a, ctr, 0.10, col, 16); a.dot(ctr, 2.8, rgb(a, col)); }
    else if (k === 2) ziggurat3D(a, ctr, ctr[1] - 0.07, 0.14, 0.09, 0.03, 4, hi ? gold : null, col);
    else if (k === 3) { polygon3D(a, ctr, 0.10, 12, 0, col, 1); a.dot(add(ctr, [0, 0.08, 0]), 3.2, rgb(a, col)); }
    else if (k === 4) discTier3D(a, ctr, -0.05, 0.05, 0.10, 0.05, 8, hi ? blue : null, col);
    else if (k === 5) polygon3D(a, ctr, 0.11, 6, 0, col, 1, 1.2);
    else if (k === 6) {
      const apex = add(ctr, [0, 0.08, 0]), base = polygon3D(a, add(ctr, [0, -0.04, 0]), 0.10, 5, 0, col, 1);
      base.forEach(b => lines(a, [apex, b], false, col, 0.85));
    } else if (k === 7) {
      lines(a, [add(ctr, [-0.10, 0, 0]), add(ctr, [0.10, 0, 0])], false, hi ? jade : col, 2);
      a.dot(add(ctr, [-0.10, 0, 0]), 2.6, rgb(a, col)); a.dot(add(ctr, [0.10, 0, 0]), 2.6, rgb(a, col));
    } else {
      sphereWire(a, ctr, 0.10, hi ? violet : col, 16);
      lines(a, [ctr, add(ctr, [0.06, 0.07, 0.03])], false, hi ? violet : col, 1.5);
    }
  }
  caption(a, 'Nine regimes around the {0,1}³ parity core · ' + names[focus]);
}

// ============================================================================
// GROUP 2 · CURVES AND GRAVITY
// ============================================================================

function sixErasCurve(a) {
  const n = frame(a, 48), era = Math.floor(n / 8), subU = (n % 8 + a.phase) / 8;
  if (era === 0) {
    // Era 1: Egyptian Rhind Papyrus Problem 48 (9x9 grid & 8/9 octagon prism)
    for (let i = -3; i <= 3; i += 2) {
      lines(a, [[i * 0.18, -0.15, -0.54], [i * 0.18, -0.15, 0.54]], false, quiet, 0.8);
      lines(a, [[-0.54, -0.15, i * 0.18], [0.54, -0.15, i * 0.18]], false, quiet, 0.8);
    }
    const o = 0.54, t = 0.18;
    const oct = [[o, 0, t], [t, 0, o], [-t, 0, o], [-o, 0, t], [-o, 0, -t], [-t, 0, -o], [t, 0, -o], [o, 0, -t]];
    const bot = oct.map(p => [p[0], -0.15, p[2]]), top = oct.map(p => [p[0], 0.12, p[2]]);
    if (a.flag('faces')) a.face(top, rgb(a, gold));
    lines(a, bot, true, gold, 1.1); lines(a, top, true, gold, 1.4);
    for (let i = 0; i < 8; i++) lines(a, [bot[i], top[i]], false, gold, 0.9);
    polygon3D(a, [0, 0.12, 0], 0.54, 48, 0, blue, 1, 1.0);
    caption(a, '1 · Rhind Papyrus (c. 1650 BCE) · 8/9-diameter octagonal slab on a 9×9 grid');
  } else if (era === 1) {
    const sides = [6, 8, 12, 16, 24][Math.min(4, Math.floor(subU * 5))];
    discTier3D(a, origin, -0.28, 0.28, 0.50 * Math.cos(Math.PI / sides), 0.50 * Math.cos(Math.PI / sides), sides, blue, blue);
    discTier3D(a, origin, -0.28, 0.28, 0.50 / Math.cos(Math.PI / sides), 0.50 / Math.cos(Math.PI / sides), sides, null, gold);
    polygon3D(a, [0, 0.28, 0], 0.50, 48, 0, ivory, 1, 1.0);
    caption(a, '2 · Archimedes & Liu Hui · inscribed and circumscribed ' + sides + '-gon cylinders');
  } else if (era === 2) {
    const sun = [-0.22, 0, 0];
    a.dot(sun, 5.2, rgb(a, gold));
    const ell = seq(48).map(i => [0.68 * Math.cos((tau * i) / 48), 0.08 * Math.sin((tau * i) / 48), 0.50 * Math.sin((tau * i) / 48)]);
    lines(a, ell, true, blue, 1.3);
    for (const base of [0, 22]) {
      const tri = [sun, ell[base], ell[(base + 2) % 48], ell[(base + 4) % 48]];
      if (a.flag('faces')) a.face(tri, rgb(a, gold));
      lines(a, [sun, ell[base]], false, gold, 1); lines(a, [sun, ell[(base + 4) % 48]], false, gold, 1);
    }
    a.dot(ell[Math.floor(subU * 48) % 48], 4.4, rgb(a, blue));
    caption(a, '3 · Kepler (1609) · elliptical focus and equal swept-area sectors');
  } else if (era === 3) {
    newtonOrbitLayer(a, 0, 0.62, Math.floor(subU * 12), 12);
    caption(a, '4 · Newton Principia Prop. 1 (1687) · inertial coast plus central radial impulse');
  } else if (era === 4) {
    const curve = seq(56).map(i => {
      const th = (tau * i) / 55;
      return [0.58 * Math.cos(th), -0.32 + 0.64 * (i / 55), 0.58 * Math.sin(th)];
    });
    lines(a, curve, false, blue, 1.5);
    const idx = Math.min(53, 2 + Math.floor(subU * 50));
    const p = curve[idx], dp = mul(unit(sub(curve[idx + 1], p)), 0.28);
    lines(a, [p, [p[0] + dp[0], p[1], p[2]]], false, gold, 1.8);
    lines(a, [[p[0] + dp[0], p[1], p[2]], [p[0] + dp[0], p[1] + dp[1], p[2]]], false, jade, 1.8);
    lines(a, [[p[0] + dp[0], p[1] + dp[1], p[2]], add(p, dp)], false, coral, 1.8);
    lines(a, [p, add(p, dp)], false, ivory, 2.2);
    a.dot(p, 4.4, rgb(a, gold));
    caption(a, '5 · Leibniz & Noether · local 3D differential triad (dx, dy, dz) and tangent');
  } else {
    const wellY = flammWell3D(a, origin, 0.80, 0.52, 0.16, 7, 18, blue);
    a.dot([0, wellY(0.12), 0], 5.5, rgb(a, gold));
    const geo = seq(40).map(i => {
      const x = -0.74 + (1.48 * i) / 39;
      const b = 0.28 + 0.12 * (1 / (1 + x * x * 3));
      const r = Math.hypot(x, b);
      return [x, wellY(r) + 0.02, b];
    });
    lines(a, geo, false, jade, 2.0);
    a.dot(geo[Math.floor(subU * 39)], 4.4, rgb(a, jade));
    caption(a, '6 · Einstein (1915) · free geodesic riding curved 3D spacetime geometry');
  }
}

function steppedDomeCore(a, tiers, sides, showSymbols = false) {
  const yBase = -0.44, R = 0.66;
  for (let k = 0; k < tiers; k++) {
    const u0 = k / tiers, u1 = (k + 1) / tiers;
    const y0 = yBase + u0 * R, y1 = yBase + u1 * R;
    const r = R * Math.sqrt(Math.max(0, 1 - u0 * u0));
    const hi = showSymbols && k === Math.floor(tiers * 0.45);
    discTier3D(a, origin, y0, y1, r, r, sides, hi ? gold : blue, hi ? gold : gray);
  }
  // Smooth continuous limit envelope
  for (const ang of [0, Math.PI / 2]) {
    const arch = seq(33).map(i => {
      const th = (Math.PI * i) / 32;
      const x = R * Math.cos(th), y = yBase + R * Math.sin(th);
      return ang === 0 ? [x, y, 0] : [0, y, x];
    });
    lines(a, arch, false, gold, 1.1);
  }
}

function simpleDeltaSigma(a) {
  const tiersList = [3, 4, 5, 6, 8, 10, 14, 18];
  const idx = Math.floor(frame(a, 32) / 4), tiers = tiersList[idx];
  steppedDomeCore(a, tiers, Math.max(8, tiers * 2), true);
  caption(a, tiers + ' horizontal stone terraces · step height ∆y = 1/' + tiers + ' approaches smooth hill');
}

function deltaSigmaPartial(a) {
  const n = frame(a, 36), u = (n + a.phase) / 36;
  const surf = (x, z) => 0.34 - 0.68 * (x * x + z * z);
  // Base discrete Riemann columns
  for (let ix = -2; ix <= 2; ix++) {
    for (let iz = -2; iz <= 2; iz++) {
      const x = ix * 0.22, z = iz * 0.22, topY = surf(x, z);
      if (topY > -0.44) box3D(a, [x, (topY - 0.46) * 0.5, z], [0.095, (topY + 0.46) * 0.5, 0.095], null, quiet, 0.65);
    }
  }
  const x0 = 0.26 * Math.cos(u * tau), z0 = 0.26 * Math.sin(u * tau), y0 = surf(x0, z0);
  // Slice z = z0 (∂f/∂x in blue) and slice x = x0 (∂f/∂z in gold)
  const sliceX = seq(25).map(i => { const x = -0.60 + (1.20 * i) / 24; return [x, surf(x, z0), z0]; });
  const sliceZ = seq(25).map(i => { const z = -0.60 + (1.20 * i) / 24; return [x0, surf(x0, z), z]; });
  lines(a, sliceX, false, blue, 2.0);
  lines(a, sliceZ, false, gold, 2.0);

  // 3D Tangent plane patch spanned by ∂/∂x and ∂/∂z at (x0, y0, z0)
  const dfdx = -1.36 * x0, dfdz = -1.36 * z0, d = 0.22;
  const tp = [
    [x0 - d, y0 - dfdx * d - dfdz * d, z0 - d],
    [x0 + d, y0 + dfdx * d - dfdz * d, z0 - d],
    [x0 + d, y0 + dfdx * d + dfdz * d, z0 + d],
    [x0 - d, y0 - dfdx * d + dfdz * d, z0 + d],
  ];
  quad(a, tp[0], tp[1], tp[2], tp[3], jade, jade, 1.3);
  a.dot([x0, y0, z0], 4.8, rgb(a, ivory));
  caption(a, 'Orthogonal 3D slices ∂y/∂x and ∂y/∂z span the local tangent plane above stacked ∑ columns');
}

function sigmaSumShape(a) {
  const total = 10, filled = 1 + (frame(a, 24) % total);
  const yBase = -0.46, R = 0.68;
  sphereWire(a, [0, yBase, 0], 0.02, quiet, 8);
  for (let k = 0; k < filled; k++) {
    const u0 = k / total, u1 = (k + 0.92) / total;
    const r = R * Math.sqrt(Math.max(0, 1 - u0 * u0));
    discTier3D(a, origin, yBase + u0 * R, yBase + u1 * R, r, r, 16, k === filled - 1 ? gold : blue, gray);
  }
  const arch = seq(25).map(i => [R * Math.cos((Math.PI * i) / 24), yBase + R * Math.sin((Math.PI * i) / 24), 0]);
  lines(a, arch, false, quiet, 1);
  caption(a, '∑ accumulation · ' + filled + ' of ' + total + ' 3D cylindrical slabs stacked toward ∫ volume');
}

function unifiedDomeSymbols(a) {
  const steps = [4, 5, 6, 8, 12, 18];
  const m = steps[Math.floor(frame(a, 36) / 6)];
  const tiers = Math.max(3, Math.floor(m * 0.65));
  steppedDomeCore(a, tiers, m, false);
  // Base shadow polygon (Top View projection) + Side staircase shadow
  polygon3D(a, [0, -0.56, 0], 0.66, m, 0, blue, 1, 1.4);
  caption(a, m + '-gon ziggurat dome · orbit overhead for polygon→circle, side-on for staircase→arch');
}

function calculusSlider(a) {
  const s = 0.5 - 0.5 * Math.cos(((frame(a, 32) + a.phase) / 32) * tau);
  const sides = Math.round(4 + s * 24), tiers = Math.round(3 + s * 13);
  steppedDomeCore(a, tiers, sides, false);
  caption(a, sides + ' sides × ' + tiers + ' tiers · discrete ∆/∑ blocks refine continuously into ∂/∫ hemisphere');
}

function newtonVsEinstein(a) {
  const n = frame(a, 48), u = (n + a.phase) / 48, ang = u * tau;
  // Left (-X): Newton flat Euclidean grid + central force spoke
  const lc = [-0.48, 0.04, 0], rc = [0.48, 0.14, 0];
  for (let i = -2; i <= 2; i++) {
    lines(a, [add(lc, [i * 0.16, 0, -0.34]), add(lc, [i * 0.16, 0, 0.34])], false, quiet, 0.7);
    lines(a, [add(lc, [-0.34, 0, i * 0.16]), add(lc, [0.34, 0, i * 0.16])], false, quiet, 0.7);
  }
  a.dot(lc, 4.8, rgb(a, gold));
  polygon3D(a, lc, 0.30, 12, 0, blue, 1, 1.1);
  const np = add(lc, [0.30 * Math.cos(ang), 0, 0.30 * Math.sin(ang)]);
  const tang = add(np, [-0.14 * Math.sin(ang), 0, 0.14 * Math.cos(ang)]);
  lines(a, [np, lc], false, coral, 1.7);
  lines(a, [np, tang], false, gray, 1.1);
  a.dot(np, 4.2, rgb(a, blue));

  // Right (+X): Einstein curved 3D Flamm well with free geodesic orbit
  const wellY = flammWell3D(a, rc, 0.38, 0.34, 0.14, 5, 14, blue);
  a.dot([rc[0], wellY(0.06), rc[2]], 4.8, rgb(a, gold));
  const yOrb = wellY(0.28);
  polygon3D(a, [rc[0], yOrb, rc[2]], 0.28, 36, 0, jade, 1, 1.4);
  a.dot([rc[0] + 0.28 * Math.cos(ang), yOrb, rc[2] + 0.28 * Math.sin(ang)], 4.2, rgb(a, jade));
  caption(a, 'Newton force spokes on flat space (left) · Einstein free geodesic on curved spacetime (right)');
}

function monument3D(a, withInnerZiggurat) {
  const n = frame(a, 56), u = (n + a.phase) / 56;
  // Sub-foundation: Einstein curved gravity well
  flammWell3D(a, origin, 0.76, 0.36, -0.28, 5, 16, blue);

  // Inner 7-tier square Mesopotamian ziggurat core (when enabled)
  if (withInnerZiggurat) ziggurat3D(a, origin, -0.28, 0.68, 0.34, 0.08, 7, gold, gold);

  // Outer polygonal -> circular calculus shells (Rhind 8-gon, Archimedes 12-gon, 24-gon)
  discTier3D(a, origin, -0.28, -0.10, 0.56, 0.52, 8, withInnerZiggurat ? null : blue, gray);
  discTier3D(a, origin, -0.10, 0.08, 0.48, 0.42, 12, null, blue);
  discTier3D(a, origin, 0.08, 0.24, 0.38, 0.30, 24, null, jade);

  // Tilted Kepler-Newton equal-area orbital ring + planet
  const orb = seq(36).map(i => {
    const th = (tau * i) / 36;
    return [0.70 * Math.cos(th), 0.04 + 0.18 * Math.sin(th), 0.62 * Math.sin(th)];
  });
  lines(a, orb, true, gold, 1.3);
  a.dot(orb[Math.floor(u * 36) % 36], 4.5, rgb(a, gold));

  // Spherical geodesic crown
  sphereWire(a, [0, 0.44, 0], 0.18, ivory, 24);
  lines(a, [[0, -0.52, 0], [0, 0.66, 0]], false, quiet, 0.9);
  caption(a, withInnerZiggurat
    ? 'Seven eras united around the inner 7-tier square Mesopotamian ziggurat'
    : 'Seven eras of curve and gravity layered along one vertical axis');
}

function reggePaperDome(a) {
  const s = 0.5 - 0.5 * Math.cos(((frame(a, 40) + a.phase) / 40) * tau);
  const petals = 7, r1 = 0.36, r2 = 0.68;
  // Snip deficit angle epsilon_h -> fold flat Euclidean triangles up in 3D!
  const lift1 = 0.22 * s, lift2 = 0.46 * s;
  const apex = [0, lift2 * 0.55 - 0.12, 0];
  const gap = (1 - s) * 0.11;

  for (let k = 0; k < petals; k++) {
    const a0 = (tau * k) / petals + gap * 0.5;
    const a1 = (tau * (k + 1)) / petals - gap * 0.5;
    const p0 = [r1 * (1 - 0.14 * s) * Math.cos(a0), apex[1] - lift1, r1 * (1 - 0.14 * s) * Math.sin(a0)];
    const p1 = [r1 * (1 - 0.14 * s) * Math.cos(a1), apex[1] - lift1, r1 * (1 - 0.14 * s) * Math.sin(a1)];
    if (a.flag('faces')) a.face([apex, p0, p1], rgb(a, blue));
    lines(a, [apex, p0, p1], true, blue, 1.1);

    // Outer simplicial ring
    const q0 = [r2 * (1 - 0.18 * s) * Math.cos(a0), apex[1] - lift2, r2 * (1 - 0.18 * s) * Math.sin(a0)];
    const q1 = [r2 * (1 - 0.18 * s) * Math.cos(a1), apex[1] - lift2, r2 * (1 - 0.18 * s) * Math.sin(a1)];
    const qm = mix(q0, q1, 0.5);
    if (a.flag('faces')) {
      a.face([p0, q0, qm], rgb(a, quiet));
      a.face([p0, qm, p1], rgb(a, blue));
      a.face([p1, qm, q1], rgb(a, quiet));
    }
    lines(a, [p0, q0, qm, q1, p1], false, gray, 0.9);
    lines(a, [p0, qm, p1], false, gray, 0.8);
    if (gap > 0.01) lines(a, [apex, p1], false, coral, 1.6);
  }
  a.dot(apex, 4.5, rgb(a, gold));
  caption(a, 'Regge calculus (1961) · closing hinge deficit angles ε_h folds flat triangles into 3D curvature (' + Math.round(s * 100) + '%)');
}

// ============================================================================
// GROUP 3 · COUNTING, CORDS AND SPECTRAL GEOMETRY
// ============================================================================

function fourDialsMachine(a) {
  const n = frame(a, 32), dial = Math.floor(n / 8);
  // H_d: 3D state lattice
  parityCell3D(a, origin, 0.30, { faces: dial === 0, active: n % 8 });
  // Delta: resolution shell
  const segs = [8, 14, 24, 36][n % 4];
  sphereWire(a, origin, 0.58, dial === 1 ? gold : quiet, dial === 1 ? segs : 24);
  // Q: symmetry invariant ring
  polygon3D(a, origin, 0.72, 36, a.t * 0.03, dial === 2 ? blue : quiet, 1, dial === 2 ? 1.8 : 0.8);
  // S: least-action 3D geodesic vs. detour
  const pA = mul(cube[0], 0.30), pB = mul(cube[7], 0.30);
  lines(a, [pA, origin, pB], false, dial === 3 ? jade : gray, dial === 3 ? 2.4 : 1.0);
  if (dial === 3) lines(a, [pA, mul(cube[1], 0.30), mul(cube[3], 0.30), pB], false, coral, 1.3);
  const labels = [
    'H_d · discrete 3D state space ({0,1}³ dual tetrahedra)',
    'Δ · mesh scale and continuum refinement',
    'Q · Noether / parity invariant preserved across steps',
    'S · variational action selecting the minimal 3D path',
  ];
  caption(a, 'M = (H_d, Δ, Q, S) · ' + labels[dial]);
}

function tuplePrecedents(a) {
  const n = frame(a, 40), focus = Math.floor(n / 10);
  const ctrs = [[-0.44, 0.16, -0.22], [0.44, 0.16, -0.22], [-0.44, -0.20, 0.22], [0.44, -0.20, 0.22]];

  // 1. Regge simplicial cluster
  const c0 = ctrs[0], ap = add(c0, [0, 0.14, 0]);
  const b0 = polygon3D(a, add(c0, [0, -0.05, 0]), 0.20, 5, 0, focus === 0 ? gold : gray, 1);
  b0.forEach((p, i) => {
    if (focus === 0 && a.flag('faces')) a.face([ap, p, b0[(i + 1) % 5]], rgb(a, gold));
    lines(a, [ap, p], false, focus === 0 ? gold : gray, 1);
  });

  // 2. Wilson 3D cubic lattice gauge plaquette U_□
  const c1 = ctrs[1], s = 0.15;
  box3D(a, c1, [s, s, s], null, focus === 1 ? blue : gray, 1);
  const plaq = [[-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]].map(p => add(c1, p));
  quad(a, plaq[0], plaq[1], plaq[2], plaq[3], focus === 1 ? gold : null, focus === 1 ? gold : quiet, 1.8);

  // 3. Marsden & West discrete symplectic orbit
  const c2 = ctrs[2];
  a.dot(c2, 3.6, rgb(a, gold));
  const orb = polygon3D(a, c2, 0.21, 8, a.t * 0.03, focus === 2 ? jade : gray, 1, 1.3);
  if (focus === 2 && a.flag('faces')) a.face([c2, orb[0], orb[1]], rgb(a, jade));

  // 4. Connes spectral triple {0,1}^3 parity core
  parityCell3D(a, ctrs[3], 0.14, { faces: focus === 3, evenColor: focus === 3 ? blue : gray, oddColor: focus === 3 ? gold : quiet });

  const titles = [
    'Regge (1961) · simplicial hinge deficit action',
    'Wilson (1974) · 3D lattice gauge plaquettes U_□',
    'Marsden & West (2001) · discrete variational Noether mechanics',
    'Connes (1994–1997) · spectral triple (A, H, D, J, γ)',
  ];
  caption(a, titles[focus]);
}

function connesFiveLetters(a) {
  const n = frame(a, 40), letter = Math.floor(n / 8);
  const pts = parityCell3D(a, origin, 0.44, {
    faces: letter === 4 || letter === 2,
    cubeEdges: true,
    cubeColor: letter === 2 ? coral : quiet,
    dotSize: 3.4,
  });

  // 12 directed 1-bit cube edges for D (every hop crosses Even <-> Odd tetrahedron!)
  const edges = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < i; j++) if (a.hamming(i, j) === 1) edges.push([j, i]);

  if (letter === 0 && a.flag('labels')) {
    pts.forEach((p, i) => a.label(mul(p, 1.18), i.toString(2).padStart(3, '0')));
  } else if (letter === 1) {
    pts.forEach((p, i) => a.ring(p, 0.06 + 0.03 * Math.sin(a.t * 0.4 + i), rgb(a, violet), 1.4));
  } else if (letter === 2) {
    const [u, v] = edges[n % edges.length];
    const head = mix(pts[u], pts[v], a.phase);
    lines(a, [pts[u], pts[v]], false, jade, 2.6);
    a.dot(head, 5.2, rgb(a, jade));
  } else if (letter === 3) {
    a.dot(origin, 5.0, rgb(a, ivory));
    for (let i = 0; i < 4; i++) lines(a, [pts[i], pts[7 - i]], false, gold, 1.8);
  }

  const desc = [
    'A · algebra of 3D corner addresses 000–111',
    'H · complex Hilbert amplitudes ℂ⁸ across the 8 corners',
    'D · Dirac 1-bit edge hops (every hop flips Blue ↔ Gold pyramid)',
    'J · real structure antipodal inversion through the origin',
    'γ · chirality grading splitting {0,1}³ into Even (+1) and Odd (−1) tetrahedra',
  ];
  caption(a, '(A, H, D, J, γ) · ' + desc[letter]);
}

function whatIsDChain(a) {
  const N = 28, qIdx = 4 + (frame(a, 36) % 11); // 4..14
  const shortHops = qIdx, longHops = N - qIdx;
  const unitLen = 0.082, span = shortHops * unitLen;
  const p0 = [-span * 0.5, 0.20, 0], q0 = [span * 0.5, 0.20, 0];

  // Taut upper geodesic chain (|[D, f]| = 1 on every link)
  const taut = seq(shortHops + 1).map(i => mix(p0, q0, i / shortHops));
  lines(a, taut, false, jade, 2.4);
  taut.forEach((p, i) => a.dot(p, i === 0 || i === shortHops ? 5.0 : 3.0, rgb(a, i === 0 ? blue : i === shortHops ? gold : jade)));

  // Slack 3D hanging catenary on the long side (drapes in -Y and bows in +Z)
  const sag = Math.min(0.68, 0.12 + (longHops - shortHops) * 0.032);
  const slack = seq(longHops + 1).map(i => {
    const u = i / longHops;
    return [p0[0] + u * span, p0[1] - Math.sin(u * Math.PI) * sag, 0.16 * Math.sin(u * Math.PI)];
  });
  lines(a, slack, false, gray, 1.2);
  slack.slice(1, -1).forEach(p => a.dot(p, 2.2, rgb(a, gray)));

  caption(a, 'Connes distance d(p, q) = ' + shortHops + ' taut links · long side (' + longHops + ' links) hangs slack in 3D');
}

function originSpectralMath(a) {
  const n = frame(a, 40), stage = Math.floor(n / 8), u = (n % 8 + a.phase) / 8;
  if (stage === 0) {
    const h = [0.42, 0.28, 0.32];
    box3D(a, origin, h, null, gray, 0.9);
    const p0 = [-h[0], -h[1], -h[2]], p1 = [h[0], h[1], h[2]];
    lines(a, [p0, [h[0], -h[1], -h[2]], [h[0], h[1], -h[2]], p1], false, blue, 1.8);
    lines(a, [p0, p1], false, gold, 2.4);
    a.dot(p0, 4, rgb(a, gold)); a.dot(p1, 4, rgb(a, gold));
    caption(a, '1 · Pythagoras in 3D · ds² = dx² + dy² + dz² along the box diagonal');
  } else if (stage === 1) {
    parityCell3D(a, origin, 0.28, { faces: false });
    polygon3D(a, origin, 0.56, 36, u * tau, blue, 0, 1.5);
    polygon3D(a, origin, 0.56, 36, u * tau, gold, 1, 1.5);
    polygon3D(a, origin, 0.56, 36, u * tau, violet, 2, 1.5);
    caption(a, '2 · Clifford & Dirac (1928) · D = γ¹∂_x + γ²∂_y + γ³∂_z takes the square root of Pythagoras');
  } else if (stage === 2) {
    for (let lat = -3; lat <= 3; lat++) {
      const phi = (lat * Math.PI) / 8;
      const r = 0.56 * Math.cos(phi) * (1 + 0.14 * Math.cos(3 * phi + u * tau));
      polygon3D(a, [0, 0.56 * Math.sin(phi), 0], Math.abs(r), 32, 0, lat % 2 ? gold : blue, 1, 1.1);
    }
    caption(a, '3 · Weyl & Kac (1966) · resonant eigenvalue spectrum of D encodes geometric shape');
  } else if (stage === 3) {
    parityCell3D(a, [-0.44, 0, 0], 0.22, { faces: true });
    sphereWire(a, [0.44, 0, 0], 0.32, blue, 24);
    lines(a, [[-0.16, 0, 0], [0.10, 0, 0]], false, gold, 1.8);
    caption(a, '4 · Gelfand & Naimark (1943) · commutative wave algebras reconstruct point spaces');
  } else {
    sphereWire(a, origin, 0.64, blue, 32);
    parityCell3D(a, origin, 0.26, { faces: true, active: n % 8 });
    caption(a, '5 · Chamseddine & Connes (1997) · Tr f(D/Λ) unites smooth manifold and discrete finite core');
  }
}

function rosarySpectralCarry(a) {
  const n = frame(a, 55), wave = (n + a.phase);
  // 3D draped Rosary loop tilted in (X, Y, Z)
  const pts = seq(55).map(k => {
    const th = (tau * k) / 55;
    return [0.58 * Math.sin(th), 0.12 - 0.50 * Math.cos(th), 0.14 * Math.sin(2 * th)];
  });
  lines(a, pts, true, gray, 1.1);

  // Hub at bottom (k = 0 -> [0, -0.38, 0]) + hanging 3D pendant stem & + cross
  const hub = pts[0];
  lines(a, [hub, [0, -0.74, 0.14]], false, gray, 1.3);
  [0.25, 0.45, 0.60, 0.75].forEach((f, idx) => {
    a.dot(mix(hub, [0, -0.70, 0.12], f), idx === 0 ? 3.4 : 2.1, rgb(a, idx === 0 ? gold : gray));
  });
  lines(a, [[-0.07, -0.73, 0.14], [0.07, -0.73, 0.14]], false, gold, 2.2);
  lines(a, [[0, -0.67, 0.12], [0, -0.80, 0.16]], false, gold, 2.2);

  pts.forEach((p, k) => {
    const isHub = k === 0, pater = k > 0 && k % 11 === 0, now = k === n;
    // Counter-propagating quantum walk amplitude around the 55-cycle
    const d1 = Math.min(Math.abs(k - wave), 55 - Math.abs(k - wave));
    const c2 = (55 - wave) % 55;
    const d2 = Math.min(Math.abs(k - c2), 55 - Math.abs(k - c2));
    const qAmp = Math.exp(-(d1 * d1) / 9) + Math.exp(-(d2 * d2) / 9);

    if (qAmp > 0.35 && a.flag('trails')) a.ring(p, 0.028 * qAmp, rgb(a, violet), 1.0);
    const col = isHub ? blue : pater ? gold : now ? jade : (k <= n ? blue : gray);
    a.dot(p, isHub ? 5.4 : pater ? (now ? 5.6 : 4.0) : (now ? 4.4 : 2.2), rgb(a, col), k <= n || isHub || pater);
  });

  const dec = Math.min(5, Math.floor(n / 11) + 1), rem = n % 11;
  caption(a, n === 0
    ? 'Hub closed · 55-bead 3D carry loop and refocusing Hilbert wave'
    : rem === 0
      ? 'Carry bead ' + (n / 11) + ' of 4 · 10 small steps promote to 1 decade'
      : 'Decade ' + dec + ' · bead ' + rem + ' of 10');
}

function fiveCountingMachines(a) {
  const n = frame(a, 50), mach = Math.floor(n / 10), val = 14 + (n % 10) * 3;
  if (mach === 0) {
    draw3DRosary(a, [0, 0.04, 0], Math.PI / 2, 0.95, (val * 2) % 55);
    caption(a, '1 · 1D prayer-bead carry loop (mālā & Rosary) · serial tactile hops');
  } else if (mach === 1) {
    // 2. 3D Dual-Deck Suanpan Abacus (wooden frame + reckoning beam + 5 rods + 3D bi-conical beads!)
    box3D(a, origin, [0.62, 0.44, 0.05], null, gold, 1.3);
    box3D(a, [0, 0.14, 0], [0.62, 0.022, 0.055], gold, gold, 1.1);
    const digits = String(val).padStart(5, '0').split('').map(Number);
    for (let c = 0; c < 5; c++) {
      const x = -0.44 + c * 0.22, d = digits[c];
      lines(a, [[x, -0.42, 0], [x, 0.42, 0]], false, gray, 1.2);
      // Binary Heaven bead (0/1, weight 5)
      const hy = d >= 5 ? 0.22 : 0.35;
      tubeBead3D(a, [x, hy, 0], [0, 1, 0], 0.062, 0.032, d >= 5 ? gold : gray, null, 8);
      // 4 Unary Earth beads (weight 1 each)
      const ones = d % 5;
      for (let b = 0; b < 4; b++) {
        const active = b < ones;
        const ey = active ? (0.05 - b * 0.085) : (-0.11 - b * 0.085);
        tubeBead3D(a, [x, ey, 0], [0, 1, 0], 0.062, 0.030, active ? blue : quiet, gray, 8);
      }
    }
    caption(a, '2 · 2D Suanpan abacus · 1 binary Heaven bead (5) + 4 Earth beads per rod · register ' + val);
  } else if (mach === 2) {
    // 3. 3D Pascaline meshing carry gears (1642)
    for (let g = 0; g < 3; g++) {
      const x = (g - 1) * 0.46, ang = (a.t * (g === 0 ? 0.5 : g === 1 ? 0.12 : 0.03));
      discTier3D(a, [x, -0.04, 0], -0.08, 0.08, 0.20, 0.20, 10, g === 0 ? blue : gold, gray, ang);
      // Sautoir gravity carry pawl bridging wheels
      if (g < 2) {
        const lift = g === 0 && (n % 5 === 4) ? 0.12 : 0.03;
        lines(a, [[x + 0.16, 0.12 + lift, 0.06], [x + 0.30, 0.08, 0.06]], false, coral, 2.2);
        a.dot([x + 0.16, 0.12 + lift, 0.06], 3.4, rgb(a, coral));
      }
    }
    caption(a, '3 · Pascaline (1642) · mechanical toothed wheels and sautoir gravity carry pawl');
  } else if (mach === 3) {
    // 4. 3D von Neumann binary ripple-carry adder cubes
    for (let b = 0; b < 4; b++) {
      const x = -0.48 + b * 0.32, bitOn = Boolean((val >> (3 - b)) & 1);
      box3D(a, [x, 0, 0], [0.11, 0.11, 0.11], bitOn ? blue : null, bitOn ? blue : gray, 1.1);
      a.dot([x, 0, 0], bitOn ? 4.8 : 2.4, rgb(a, bitOn ? gold : gray), bitOn);
      if (b < 3) lines(a, [[x + 0.11, 0, 0], [x + 0.21, 0, 0]], false, jade, 1.8);
    }
    caption(a, '4 · Stored-program binary ripple-carry register · ' + val.toString(2).padStart(6, '0'));
  } else {
    // 5. 3D Feynman/Deutsch multi-qubit Bloch spheres
    for (let q = 0; q < 3; q++) {
      const ctr = [(q - 1) * 0.52, 0, 0];
      sphereWire(a, ctr, 0.21, violet, 20);
      const th = a.t * 0.35 + q * 1.3, ph = a.t * 0.22 + q;
      const tip = add(ctr, [0.21 * Math.sin(th) * Math.cos(ph), 0.21 * Math.cos(th), 0.21 * Math.sin(th) * Math.sin(ph)]);
      lines(a, [ctr, tip], false, gold, 2.0);
      a.dot(tip, 4.2, rgb(a, gold));
    }
    lines(a, [[-0.31, 0, 0], [-0.21, 0, 0]], false, violet, 1.4);
    lines(a, [[0.21, 0, 0], [0.31, 0, 0]], false, violet, 1.4);
    caption(a, '5 · Quantum qubit register · coherent amplitudes across 2ⁿ Hilbert basis states');
  }
}

// ============================================================================
// NEW INDIGENOUS 3D BEAD & CORD ARCHITECTURES: WAMPUM & INCA KHIPU + YUPANA
// ============================================================================

function wampumBit(kind, r, c, cols) {
  if (kind === 0) return (r === 2 || r === 3 || r === 5 || r === 6) ? 1 : 0; // Two Row Kaswentha (9 rows: 0,1 white; 2,3 purple; 4 white; 5,6 purple; 7,8 white)
  // Hiawatha Confederacy Belt (11 rows x 29 cols): 4 Nation squares + central Tree of Peace + open White path
  const midR = 5, midC = Math.floor(cols / 2);
  if (r === midR && Math.abs(c - midC) > 2) return 0;
  const dc = Math.abs(c - midC), dr = Math.abs(r - midR);
  if (dc === 0 && dr <= 4) return 0;
  if (dc === 1 && (dr === 1 || dr === 3)) return 0;
  if (dc === 2 && dr === 2) return 0;
  for (const sc of [4, 9, 19, 24]) {
    const sdc = Math.abs(c - sc), sdr = Math.abs(r - midR);
    if ((sdc === 2 && sdr <= 2) || (sdr === 2 && sdc <= 2)) return 0;
  }
  return 1;
}

function wampumBinaryBelt(a) {
  const n = frame(a, 48);
  if (n < 12) {
    // Stage 1: 1D Haudenosaunee Condolence Strings hanging in 3D from a top leather thong
    const tie = seq(17).map(i => {
      const u = (i / 16) * 2 - 1;
      return [u * 0.56, 0.48, 0.10 * (1 - u * u)];
    });
    lines(a, tie, false, gold, 2.0);
    const activeBead = n;
    for (let s = 0; s < 5; s++) {
      const u = (s / 4) * 2 - 1;
      const top = [u * 0.46, 0.48, 0.10 * (1 - u * u)];
      lines(a, [top, [top[0], -0.52, top[2] + 0.04]], false, gray, 1.1);
      for (let b = 0; b < 11; b++) {
        const bit = (s + b) % 3 === 0 ? 1 : 0;
        const pos = [top[0], 0.40 - b * 0.082, top[2] + b * 0.004];
        const col = bit ? violet : ivory;
        tubeBead3D(a, pos, [0, 1, 0], b === activeBead ? 0.032 : 0.023, 0.028, col, bit ? violet : gray, 6);
      }
    }
    caption(a, 'Haudenosaunee Condolence Strings · 1D binary shell beads (White whelk 0 · Purple quahog 1)');
    return;
  }

  // Stage 2 & 3: Curved 3D Woven Wampum Belt suspended in (X, Y, Z)
  const hiawatha = n >= 28;
  const rows = hiawatha ? 11 : 9, cols = hiawatha ? 29 : 25;
  const beltW = 1.44, beltH = hiawatha ? 0.56 : 0.48;
  const curvePt = (u, y) => [u * beltW * 0.5, y, 0.22 * Math.cos(u * Math.PI * 0.5) - 0.08];
  const curveTan = u => unit([beltW * 0.5, 0, -0.22 * (Math.PI * 0.5) * Math.sin(u * Math.PI * 0.5)]);

  // 3D Horizontal leather warp thongs (with fringed leather tails at both ends)
  for (let r = 0; r <= rows; r++) {
    const y = beltH * 0.5 - (r / rows) * beltH;
    const warp = seq(21).map(i => curvePt((i / 20) * 2.24 - 1.12, y));
    lines(a, warp, false, quiet, 0.8);
  }
  // 3D Vertical fiber weft threads
  for (let c = 0; c <= cols; c += 2) {
    const u = (c / cols) * 2 - 1;
    lines(a, [curvePt(u, beltH * 0.5), curvePt(u, -beltH * 0.5)], false, quiet, 0.65);
  }

  // 3D Cylindrical drilled shell beads locked into the (x, y) warp-weft grid
  const stepHalfLen = (beltW / cols) * 0.36;
  const beadRad = (beltH / rows) * 0.34;
  const sweepCol = hiawatha ? (n - 28) * 1.5 : (n - 12) * 1.6;
  for (let r = 0; r < rows; r++) {
    const y = beltH * 0.5 - ((r + 0.5) / rows) * beltH;
    for (let c = 0; c < cols; c++) {
      const u = ((c + 0.5) / cols) * 2 - 1;
      const bit = wampumBit(hiawatha ? 1 : 0, r, c, cols);
      const col = bit ? violet : ivory;
      const edge = bit ? (hiawatha ? quiet : violet) : ivory;
      const pulse = Math.abs(c - sweepCol) < 1.2 ? 1.18 : 1.0;
      tubeBead3D(a, curvePt(u, y), curveTan(u), beadRad * pulse, stepHalfLen, col, edge, 6);
    }
  }

  caption(a, hiawatha
    ? 'Hiawatha Belt (Ayenwatha) · 5-Nation Confederacy graph woven in 3D binary shell beads (ROM)'
    : 'Two Row Wampum (Kaswentha, 1613) · two parallel purple worldlines across three white bands');
}

function draw3DKnot(a, pos, digit, placeIdx, col) {
  if (digit === 0) {
    // Positional zero = empty unknotted cord gap marked by a quiet 3D ring
    a.ring(pos, 0.032, rgb(a, quiet), 0.9);
    return;
  }
  if (placeIdx > 0) {
    // Cluster of 1..9 Single overhand knots (S)
    const sp = digit <= 4 ? 0.026 : 0.018;
    const y0 = pos[1] + ((digit - 1) * sp) * 0.5;
    for (let i = 0; i < digit; i++) a.dot([pos[0], y0 - i * sp, pos[2]], 2.8, rgb(a, col), true);
  } else if (digit === 1) {
    // Figure-eight knot (E = 1)
    a.dot(add(pos, [0, 0.016, 0]), 2.7, rgb(a, col), true);
    a.dot(add(pos, [0, -0.016, 0]), 2.7, rgb(a, col), true);
  } else {
    // Long wrapped cylindrical knot (L = 2..9 turns)
    tubeBead3D(a, pos, [0, 1, 0], 0.024, Math.min(0.065, 0.014 + digit * 0.006), col, ivory, 6);
  }
}

function incaKhipuTree(a) {
  const n = frame(a, 48);
  const p1 = 198 + (n % 16); // Steps smoothly across 200 & 210 carries (showing empty 0 gaps!)
  const pendants = [p1, 135, 62, 108, 140];
  const sum = pendants.reduce((s, v) => s + v, 0);

  const rArc = 0.56, yTop = 0.46, yBot = -0.52;
  const tierY = [0.16, -0.14, -0.40]; // 10^2, 10^1, 10^0

  // Semicircular 3D Primary Cord arching in (X, Z) + quiet decimal tier arcs
  const mainArc = seq(29).map(i => {
    const th = -1.15 + (2.30 * i) / 28;
    return [rArc * Math.sin(th), yTop, rArc * Math.cos(th) * 0.45];
  });
  lines(a, mainArc, false, ivory, 2.6);
  for (const ty of tierY) {
    const guide = seq(25).map(i => {
      const th = -1.15 + (2.30 * i) / 24;
      return [rArc * Math.sin(th), ty, rArc * Math.cos(th) * 0.45];
    });
    lines(a, guide, false, quiet, 0.7);
  }

  // 5 Hanging 3D Pendant Cords + recursive Subsidiary Cords
  const hitchPts = [];
  pendants.forEach((val, idx) => {
    const th = -0.92 + (1.84 * idx) / 4;
    const x = rArc * Math.sin(th), z = rArc * Math.cos(th) * 0.45;
    const top = [x, yTop, z], bot = [x * 1.04, yBot, z * 1.04];
    hitchPts.push(top);
    const col = idx === 0 ? blue : gold;
    lines(a, [top, bot], false, idx === 0 ? blue : gray, 1.4);
    a.dot(top, 3.6, rgb(a, col));

    const d2 = Math.floor(val / 100), d1 = Math.floor((val % 100) / 10), d0 = val % 10;
    draw3DKnot(a, mix(top, bot, (yTop - tierY[0]) / (yTop - yBot)), d2, 2, col);
    draw3DKnot(a, mix(top, bot, (yTop - tierY[1]) / (yTop - yBot)), d1, 1, col);
    draw3DKnot(a, mix(top, bot, (yTop - tierY[2]) / (yTop - yBot)), d0, 0, col);

    // Recursive 3D subsidiary tree cords branching outward in +Z
    if (idx === 1 || idx === 3) {
      const attach = [x, 0.04, z];
      const subMid = [x + 0.08, -0.14, z + 0.16], subEnd = [x + 0.11, -0.42, z + 0.22];
      lines(a, [attach, subMid, subEnd], false, violet, 1.2);
      draw3DKnot(a, subMid, 2, 1, violet);
      draw3DKnot(a, subEnd, 4, 0, violet);
    }
  });

  // 3D Top Summation Cord (∑) gathering all 5 pendants and arching upward!
  lines(a, hitchPts, false, jade, 1.8);
  const sumCord = [hitchPts.at(-1), [0.36, 0.62, 0.05], [0, 0.68, 0.08], [-0.36, 0.64, 0.05]];
  lines(a, sumCord, false, jade, 2.2);
  draw3DKnot(a, [0.22, 0.64, 0.06], Math.floor(sum / 100), 2, jade);
  draw3DKnot(a, [0, 0.68, 0.08], Math.floor((sum % 100) / 10), 1, jade);
  draw3DKnot(a, [-0.24, 0.65, 0.06], sum % 10, 0, jade);

  caption(a, 'Inca Khipu · P₁=' + p1 + ' (ring = empty-gap 0) · Top Summation Cord ∑ = ' + sum);
}

function incaYupanaKhipu(a) {
  const n = frame(a, 40), val = 16 + Math.floor(n / 2); // 16..35 (carries at 20 and 30!)
  const tens = Math.floor(val / 10), ones = val % 10;
  const weights = [5, 3, 2, 1];
  const decomp = d => {
    let rem = d;
    return weights.map(w => { if (rem >= w) { rem -= w; return 1; } return 0; });
  };

  // Left: 3D Carved Stepped Stone Yupana Tray (Guaman Poma 1615 [5, 3, 2, 1] x 3 decimal rows)
  const rowDigits = [0, tens, ones];
  for (let r = 0; r < 3; r++) {
    const used = decomp(rowDigits[r]);
    const z = (r - 1) * 0.28;
    for (let c = 0; c < 4; c++) {
      const x = -0.68 + c * 0.19;
      // Carved stone terrace rises higher for larger weights [5, 3, 2, 1] and higher rows!
      const terraceH = 0.04 + (3 - c) * 0.025 + (2 - r) * 0.03;
      const yTop = -0.34 + terraceH * 2;
      const active = used[c] === 1;
      box3D(a, [x, -0.34 + terraceH, z], [0.082, terraceH, 0.11], active ? gold : quiet, active ? gold : gray, 0.85);

      const w = weights[c];
      for (let p = 0; p < w; p++) {
        const px = x + ((p % 2) - 0.5) * 0.055;
        const pz = z + (Math.floor(p / 2) - (w > 2 ? 0.6 : 0)) * 0.052;
        a.dot([px, yTop + 0.02, pz], active ? 3.1 : 1.7, rgb(a, active ? gold : gray), active);
      }
    }
  }

  // Carry arc animation when ones === 0 (carry just jumped to tens row!)
  if (ones === 0 && a.flag('trails')) {
    const hop = seq(17).map(i => {
      const u = i / 16;
      return [-0.30, -0.14 + Math.sin(u * Math.PI) * 0.26, 0.28 * (1 - u)];
    });
    lines(a, hop, false, coral, 2.0);
  }

  // Right: Paired 3D Khipu Cord locking the Yupana register into permanent ROM knots
  const kx = 0.48;
  lines(a, [[kx - 0.18, 0.42, 0], [kx + 0.18, 0.42, 0]], false, ivory, 2.6);
  lines(a, [[kx, 0.42, 0], [kx, -0.46, 0]], false, blue, 1.8);
  a.dot([kx, 0.42, 0], 4.0, rgb(a, blue));

  const ky = [0.16, -0.10, -0.36];
  draw3DKnot(a, [kx, ky[0], 0], 0, 2, blue);
  draw3DKnot(a, [kx, ky[1], 0], tens, 1, blue);
  draw3DKnot(a, [kx, ky[2], 0], ones, 0, blue);

  // Handoff lines from Yupana decimal terraces (RAM) -> Khipu knot tiers (ROM)
  if (a.flag('trails')) {
    for (let r = 0; r < 3; r++) {
      lines(a, [[-0.02, -0.20 + (2 - r) * 0.06, (r - 1) * 0.28], [kx - 0.05, ky[r], 0]], false, jade, 1.0);
    }
  }

  caption(a, 'Guaman Poma (1615) · stepped Yupana tray (RAM: ' + val + ') tied into Khipu cord (ROM)');
}

// ============================================================================
// CATALOG EXPORT (28 NATIVE 3D STAGE STUDIES)
// ============================================================================

const make = (id, title, group, period, previewTurn, sourceFile, details, draw, extra = {}) => ({
  id,
  title,
  group,
  period,
  previewTurn,
  style: '3d',
  source: 'archive/three-axes-and-spheres/' + sourceFile + '.html',
  details,
  draw,
  ...extra,
});

const LADDERS = 'Ladders and returning paths';
const CURVES = 'Curves and gravity';
const CORDS = 'Counting, cords and spectral geometry';

export const studies = [
  // 1 · Ladders and returning paths
  make('jacobs-stairway-axes', 'Jacob’s Ladder · Stairway and return', LADDERS, 48, 30, 'jacobs_stairway_axes',
    'Genesis 28:10–17 modeled in 3D: a seven-tier stepped Mesopotamian sullām ramp anchored on the foundation stone, bidirectional vertical traffic, four cardinal directions, outward dispersion and the returning shuv arc.',
    jacobsStairway),
  make('diotima-invariance-ladder', 'Diotima’s ladder', LADDERS, 36, 28, 'diotima_invariance_ladder',
    'Plato’s Symposium 211a–e one-way ascent (epanabathmois) through six 3D architectural tiers: one body, two bodies, all bodies, institutions, invariant sciences and a single rotational invariant sphere.',
    diotimaLadder),
  make('nearest-neighbor-pathseeker', 'The original nearest-neighbor pathseeker', LADDERS, 64, 42, 'outward_pathhome_3d',
    'Whole-number triples x² + y² + z² ∈ {0, 1, 3, 9, 41, 81, 225} visited by a greedy nearest-neighbor tour on each spherical shell before folding back to the origin.',
    pathseekerOriginal),
  make('ankh-and-carry-loop', 'Ankh and the carry loop', LADDERS, 60, 34, 'ankh_and_carry_loop',
    'Turning the 55-bead decade carry loop 90° upright aligns its returning S¹ loop, three-way hub and linear cross-stem with the Egyptian Ankh (Gardiner S34 tied cord knot) and Coptic crux ansata.',
    ankhCarryLoop, { day: 9 }),
  make('coherent-ladders-newton-leibniz', 'The ladders, Leibniz and Newton', LADDERS, 48, 26, 'coherent_ladders_newton_leibniz',
    'One shared 3D axis couples the inner stepped ziggurat, Newton’s Principia Prop. 1 equal-area impulse polygon and Leibniz’s smooth differential space curve.',
    coherentNewtonLeibniz),
  make('coherent-all-four', 'The ladders, Leibniz, Newton and Einstein', LADDERS, 56, 36, 'coherent_all_four',
    'Adds Einstein’s curved 3D Flamm-paraboloid spacetime funnel beneath the stepped ziggurat, Newton’s area-preserving polygon and Leibniz’s differential ribbon.',
    coherentAllFour),
  make('connected-dots-circle', 'Connecting the dots · The returning loop', LADDERS, 36, 22, 'connected_dots_circle',
    'Discrete vertices refine from a single origin point through polygons on three orthogonal great circles to span the 3D sphere.',
    connectedDotsCircle),
  make('unified-master-framework', 'The nine-part framework', LADDERS, 54, 27, 'unified_master_framework',
    'Nine discrete, variational, geometric and quantum regimes orbit the central {0,1}³ interlocking parity-tetrahedra core.',
    unifiedMasterFramework),

  // 2 · Curves and gravity
  make('six-eras-of-curve', 'Six eras of the curve', CURVES, 48, 35, 'six_eras_of_curve',
    'Six 3D constructions in sequence: the Rhind 8/9 octagonal slab, Archimedes’s polygonal cylinders, Kepler’s swept-area ellipse, Newton’s polygonal impulses, Leibniz’s differential triad and Einstein’s curved spacetime funnel.',
    sixErasCurve),
  make('simple-delta-sigma-partial', 'From staircase to hill', CURVES, 32, 14, 'simple_delta_sigma_partial',
    'Concentric 3D stone terraces refine step height ∆y and stacked layer sum ∑ continuously into a smooth hemispherical hill.',
    simpleDeltaSigma),
  make('delta-sigma-partial', 'Step, sum and slice', CURVES, 36, 20, 'delta_sigma_partial',
    'Two orthogonal 3D cutting planes (∂y/∂x and ∂y/∂z) sweep across a curved dome above discrete Riemann columns to span the local tangent plane.',
    deltaSigmaPartial),
  make('sigma-sum-shape', 'The geometry of a sum', CURVES, 24, 15, 'sigma_sum_shape',
    'Cylindrical 3D polygonal slabs accumulate tier by tier inside the spherical envelope, showing ∑ as stacked spatial volume.',
    sigmaSumShape),
  make('unified-dome-three-symbols', 'The stepped dome', CURVES, 36, 18, 'unified_dome_three_symbols',
    'One 3D terraced ziggurat dome unifies top-view polygons (converging to a circle) and side-view steps (converging to an arch).',
    unifiedDomeSymbols),
  make('calculus-slider', 'From arithmetic to calculus', CURVES, 32, 18, 'calculus_slider',
    'Continuous 3D refinement from a four-sided stepped pyramid to a smooth hemisphere.',
    calculusSlider),
  make('newton-vs-einstein-gravity', 'Newton and Einstein', CURVES, 48, 24, 'newton_vs_einstein_gravity',
    'Side-by-side 3D comparison of Newton’s inward radial force spokes on a flat Euclidean plane and Einstein’s force-free geodesic on a curved spacetime well.',
    newtonVsEinstein),
  make('unified-all-eras-3d', 'Seven eras in one monument', CURVES, 56, 38, 'unified_all_eras_3d',
    'Concentric 3D monument layering Einstein’s gravity well, the Rhind octagon, Archimedes’s polygonal shells, the Kepler–Newton orbital ring, Leibniz’s tangent frame and a geodesic spherical crown.',
    a => monument3D(a, false)),
  make('unified-all-eras-ziggurat-3d', 'Seven eras with the ziggurat', CURVES, 56, 40, 'unified_all_eras_ziggurat_3d',
    'Restores the inner seven-tier square Mesopotamian stepped ziggurat rising up the core of the seven-era 3D monument.',
    a => monument3D(a, true)),
  make('regge-paper-dome', 'Regge’s paper dome', CURVES, 40, 26, 'regge_paper_dome',
    'Tullio Regge’s (1961) coordinate-free curvature: closing missing deficit angles ε_h at the hinges folds flat Euclidean triangles upward into a curved 3D simplicial dome.',
    reggePaperDome),

  // 3 · Counting, cords and spectral geometry
  make('four-dials-machine', 'Four dials', CORDS, 32, 20, 'four_dials_machine',
    'Four structural dials M = (H_d, Δ, Q, S) displayed in 3D: discrete state space, refinement scale, conserved symmetry ring and minimal-action geodesic.',
    fourDialsMachine),
  make('tuple-precedents-rosetta', 'Precedents for the four-part framework', CORDS, 40, 25, 'tuple_precedents_rosetta',
    'Four 3D mathematical precedents side by side: Regge’s hinged simplices, Wilson’s cubic lattice gauge plaquette, Marsden–West discrete symplectic mechanics and Connes’s spectral triple.',
    tuplePrecedents),
  make('connes-five-letters', 'Connes’s five letters', CORDS, 40, 24, 'connes_five_letters',
    'Alain Connes’s real even spectral triple (A, H, D, J, γ) realized on {0,1}³: corner algebra A, state amplitudes H, parity-flipping edge hops D, antipodal inversion J and Even/Odd tetrahedra γ.',
    connesFiveLetters),
  make('what-is-d-chain', 'The chain and the Dirac operator', CORDS, 36, 22, 'what_is_d_chain',
    'Kantorovich–Connes spectral distance in 3D: pulling two vertices apart locks the shortest arc razor-taut (|[D, f]| = 1) while the longer arc drapes in a 3D slack catenary.',
    whatIsDChain),
  make('origin-of-spectral-math', 'The origins of spectral geometry', CORDS, 40, 32, 'origin_of_spectral_math',
    'Five 3D milestones from Pythagoras’s box diagonal and Dirac’s spinor square root to Weyl–Kac resonant modes, Gelfand–Naimark duality and the Chamseddine–Connes spectral action.',
    originSpectralMath),
  make('rosary-spectral-carry', 'Rosary and spectral carry', CORDS, 55, 22, 'rosary_spectral_carry',
    'A 55-bead 3D Rosary ring with three-way hub and pendant cross steps through five ten-bead decade carries while counter-propagating Hilbert wave packets refocus at the hub.',
    rosarySpectralCarry),
  make('five-counting-machines', 'Five counting machines', CORDS, 50, 16, 'five_counting_machines',
    'Five 3D hardware architectures driven by one count: prayer-bead carry loop, dual-deck Suanpan abacus, Pascaline sautoir carry gears, binary ripple-carry cubes and coupled Bloch-sphere qubits.',
    fiveCountingMachines),
  make('wampum-binary-belt', 'Wampum · Binary shell-bead belt', CORDS, 48, 36, 'wampum_and_khipu',
    'Haudenosaunee cylindrical White whelk (0) and Purple quahog (1) shell beads in 3D: from 1D Condolence Strings to the woven Two Row Kaswentha parallel worldlines and Hiawatha five-Nation Confederacy graph (non-volatile 2D ROM).',
    wampumBinaryBelt, { day: 9 }),
  make('inca-khipu-tree', 'Inca Khipu · Knotted tree and summation cord', CORDS, 48, 28, 'wampum_and_khipu',
    'A semicircular 3D Inca Khipu with base-10 positional knot tiers (Single, Figure-8 and wrapped Long knots, with empty-cord rings marking zero), recursive subsidiary branches and an arching Top Summation Cord physically storing ∑ Pᵢ.',
    incaKhipuTree, { day: 9 }),
  make('inca-yupana-khipu', 'Inca Yupana and Khipu · Carry tray to knotted cord', CORDS, 40, 22, 'wampum_and_khipu',
    'Felipe Guaman Poma de Ayala’s (1615) two-part Andean computing architecture in 3D: volatile seed carries on the stepped [5, 3, 2, 1] stone Yupana tray (RAM) tied permanently into positional Khipu knots (ROM).',
    incaYupanaKhipu, { day: 9 }),
];
