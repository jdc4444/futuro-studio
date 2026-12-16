// Native 3D Dao Stage studies for the Astronomical, Axis-Mundi & Mechanical-Carry Ladder:
//   1. stonehenge-aubrey-carry       — Critical 51.18° N 90° solstice/lunar-standstill cross + 56 Aubrey nodal ring
//   2. jantar-mantar-jai-prakash     — Samrat Yantra (2s equatorial gnomon) & complementary Jai Prakash sunken bowls
//   3. mayan-yuga-nested-spheres     — Generalized nested-spheres-carry for Mayan [20,18,20] & Aryabhata Mahayuga reset
//   4. axis-mundi-nut-ouroboros-55   — Shu/Nut diurnal carry arch, binary Ouroboros & Aristotle's 55 unrolling spheres
//   5. su-song-huygens-escapement    — Su Song 1088 CE 36-scoop Tianheng escapement & Huygens cycloidal tautochrone
//   6. antikythera-mechanism-3d      — Extant CT 254/19 & 223-Saros trains, k1/k2 pin-and-slot anomaly & 5/4-turn spirals
//   7. babbage-difference-anticipation — 8-column Odd/Even Difference Engine No. 2 & O(1) Anticipating Carriage chain
//   8. jacquard-programmable-loom    — 4-sided card prism, spring needles, griffe hooks, V-shed shuttle & damask cloth
//
// All coordinates lie strictly in [-0.95, +0.95] in Stage (+Y up, +X right, +Z viewer) coordinates.

const tau = 2 * Math.PI, deg = Math.PI / 180;
const gold = '#d89a43', blue = '#518bdc', jade = '#58a882', coral = '#e06377', violet = '#9673d4', ivory = '#f4f5f1';
const quiet = 'rgba(127,127,127,.24)';

const seq = n => Array.from({ length: n }, (_, i) => i);
const frame = (a, period) => ((a.turn % period) + period) % period;
const rgb = (a, c) => (a.flag('color') ? c : null);
const caption = (a, text) => { if (a.flag('labels')) a.caption(text); };

function poly(a, pts, closed = false, color = null, width = 1.1) {
  if (!a.flag('edges') || pts.length < 2) return;
  const col = rgb(a, color);
  for (let i = 1; i < pts.length; i++) a.line(pts[i - 1], pts[i], col, width);
  if (closed && pts.length > 2) a.line(pts.at(-1), pts[0], col, width);
}

function ringXZ(a, ctr, r, segs = 36, color = quiet, width = 0.9) {
  const pts = seq(segs).map(i => {
    const th = (i / segs) * tau;
    return [ctr[0] + r * Math.cos(th), ctr[1], ctr[2] + r * Math.sin(th)];
  });
  poly(a, pts, true, color, width);
}

function ringXY(a, ctr, r, segs = 32, color = quiet, width = 0.9) {
  const pts = seq(segs).map(i => {
    const th = (i / segs) * tau;
    return [ctr[0] + r * Math.cos(th), ctr[1] + r * Math.sin(th), ctr[2]];
  });
  poly(a, pts, true, color, width);
}

// 1. Stonehenge 90-deg Critical Latitude (51.18 N) & 56 Aubrey Nodal Carry Ring
function drawStonehenge(a) {
  const n = frame(a, 56), y0 = -0.18;
  ringXZ(a, [0, y0, 0], 0.84, 56, quiet, 0.8);
  for (let i = 0; i < 56; i++) {
    const th = (i / 56) * tau;
    const p = [0.82 * Math.sin(th), y0, -0.82 * Math.cos(th)];
    a.dot(p, i === n ? 4.8 : 2.1, rgb(a, i === n ? coral : ivory), i <= n);
  }
  for (let i = 0; i < 30; i++) {
    const th0 = (i / 30) * tau, th1 = ((i + 0.72) / 30) * tau;
    const b0 = [0.36 * Math.sin(th0), y0, -0.36 * Math.cos(th0)];
    const t0 = [0.36 * Math.sin(th0), y0 + 0.16, -0.36 * Math.cos(th0)];
    const t1 = [0.36 * Math.sin(th1), y0 + 0.16, -0.36 * Math.cos(th1)];
    poly(a, [b0, t0, t1], false, i === (n % 30) ? gold : blue, 1.5);
  }
  const ss = 50.17 * deg, mls = 319.54 * deg;
  poly(a, [[-0.90 * Math.sin(ss), y0, 0.90 * Math.cos(ss)], [0.92 * Math.sin(ss), y0, -0.92 * Math.cos(ss)]], false, gold, 2.0);
  poly(a, [[-0.88 * Math.sin(mls), y0, 0.88 * Math.cos(mls)], [0.88 * Math.sin(mls), y0, -0.88 * Math.cos(mls)]], false, jade, 1.8);
  caption(a, `Stonehenge (51.18° N) · Station cross 90.63° (SE parallax seam +2.21°) · Aubrey nodal hole ${n + 1}/56 (3×18.61 yr)`);
}

// 2. Jantar Mantar: Samrat Yantra (26.92 N) & Complementary Twin Jai Prakash Hemispheres
function drawJantarMantar(a) {
  const n = frame(a, 48), u = (n + a.phase) / 48;
  const phi = 26.924 * deg;
  // Left: Samrat Yantra right-triangle gnomon inclined at latitude 26.92 deg
  const gx = -0.52, yB = -0.30;
  const pS = [gx, yB, 0.36], pN = [gx, yB, -0.44], pTop = [gx, yB + 0.80 * Math.tan(phi), -0.44];
  if (a.flag('faces')) a.face([pS, pN, pTop], rgb(a, gold));
  poly(a, [pS, pN, pTop], true, gold, 1.8);
  // Equatorial quadrant wings perpendicular to gnomon hypotenuse
  const qArc = seq(21).map(i => {
    const ha = -1.2 + (2.4 * i) / 20;
    return [gx + 0.34 * Math.sin(ha), yB + 0.18 - 0.34 * Math.cos(ha) * Math.cos(phi), -0.04 - 0.34 * Math.cos(ha) * Math.sin(phi)];
  });
  poly(a, qArc, false, ivory, 1.5);

  // Right: Complementary Twin Jai Prakash sunken marble hemispheres (even vs odd 15-deg wedges)
  for (const [bx, parity, col] of [[0.14, 0, jade], [0.64, 1, blue]]) {
    ringXZ(a, [bx, -0.05, 0], 0.22, 32, col, 1.1);
    poly(a, [[bx - 0.22, -0.05, 0], [bx + 0.22, -0.05, 0]], false, ivory, 0.9);
    poly(a, [[bx, -0.05, -0.22], [bx, -0.05, 0.22]], false, ivory, 0.9);
    for (let w = 0; w < 12; w++) {
      if (w % 2 !== parity) continue;
      const az = (w / 12) * Math.PI;
      const rib = seq(13).map(k => {
        const el = (k / 12) * Math.PI;
        return [bx + 0.22 * Math.cos(el) * Math.cos(az), -0.05 - 0.22 * Math.sin(el), 0.22 * Math.cos(el) * Math.sin(az)];
      });
      poly(a, rib, false, col, 1.2);
    }
    const sunAz = u * tau;
    a.dot([bx + 0.15 * Math.cos(sunAz), -0.20, 0.15 * Math.sin(sunAz)], 3.8, rgb(a, gold), true);
  }
  caption(a, 'Jantar Mantar (Jaipur, 26.92° N) · 27.4 m Samrat gnomon (2.20 mm / 2s) & twin complementary Jai Prakash SO(3) bowls');
}

const TZ_NAMES = ['Imix','Ik’','Ak’b’al','K’an','Chikchan','Kimi','Manik’','Lamat','Muluk','Ok','Chuwen','Eb’','B’en','Ix','Men','Kib’','Kab’an','Etz’nab’','Kawak','Ajaw'];
const HAAB_M = ['Pop','Wo','Sip','Sotz’','Sek','Xul','Yaxk’in','Mol','Ch’en','Yax','Sak','Keh','Mak','K’ank’in','Muwan','Pax','K’ayab','Kumk’u','Wayeb’'];
const mayanState = { morphMode: false };

function sphereQuintetPt(ctr, r, idx, radix) {
  const band = Math.floor(idx / 5), slot = idx % 5, bands = Math.ceil(radix / 5);
  const lat = ((band + 0.5) / bands - 0.5) * Math.PI * 0.74;
  const lon = (slot / 5) * tau + band * 0.42;
  return [ctr[0] + r * Math.cos(lat) * Math.cos(lon), ctr[1] + r * Math.sin(lat), ctr[2] + r * Math.cos(lat) * Math.sin(lon)];
}

// 3. Mayan [20, 18, 20] Nested Spheres <-> Translation Lines <-> Traditional Bar-and-Dot Stela & Calendar Round Wheels
function drawMayanYugaSpheres(a) {
  const stepIdx = frame(a, 72);
  // Step day-by-day across 352..375 (so 0.0.0.17.19 -> 0.0.1.0.0 carry & 5-bar bundles are razor-clear), then by +5 bars!
  const n = stepIdx < 24 ? (352 + stepIdx) : (376 + (stepIdx - 24) * 5);
  const kin = n % 20, winal = Math.floor(n / 20) % 18, tun = Math.floor(n / 360) % 20;
  const trecena = ((3 + n) % 13) + 1, veintena = (19 + n) % 20;
  const haabPos = (348 + n) % 365, haabMonth = Math.floor(haabPos / 20), haabDay = haabPos % 20;
  const morph = mayanState.morphMode ? (0.5 - 0.5 * Math.cos(((stepIdx + a.phase) / 18) * tau)) : 0;
  const mix3 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u];

  const sphCtr = [-0.48, 0.02, 0], stX = 0.14;
  const tiers = [
    { r: 0.37, rad: 20, val: tun,   yS:  0.34, col: gold },
    { r: 0.25, rad: 18, val: winal, yS:  0.02, col: blue },
    { r: 0.14, rad: 20, val: kin,   yS: -0.30, col: jade },
  ];

  // Carved Mayan Stela column frame around the 3 positional Bar-and-Dot registers
  poly(a, [[stX - 0.14, -0.46, 0], [stX + 0.14, -0.46, 0], [stX + 0.14, 0.48, 0], [stX - 0.14, 0.48, 0]], true, quiet, 1.0);

  for (const tr of tiers) {
    const bars = Math.floor(tr.val / 5), dots = tr.val % 5;
    if (morph < 0.92) {
      ringXZ(a, sphCtr, tr.r, 28, quiet, 0.7);
      ringXY(a, sphCtr, tr.r, 28, quiet, 0.65);
    }
    if (tr.val === 0) {
      // Traditional Mayan Open Lobed Zero-Shell Glyph (𝋠) + tangent projection lines from empty carry sphere!
      const sh = seq(20).map(i => [stX + 0.072 * Math.cos((i / 20) * tau), tr.yS + 0.040 * Math.sin((i / 20) * tau), 0]);
      poly(a, sh, true, tr.col, 1.7);
      for (const lx of [-0.028, 0, 0.028]) poly(a, [[stX + lx, tr.yS - 0.035, 0], [stX + lx, tr.yS + 0.035, 0]], false, tr.col, 1.0);
      if (a.flag('trails')) {
        for (const sgn of [-1, 1]) {
          poly(a, [mix3([sphCtr[0], sphCtr[1] + sgn * tr.r, 0], [stX, tr.yS + sgn * 0.04, 0], morph), [stX, tr.yS + sgn * 0.04, 0]], false, tr.col, 0.95);
        }
      }
    } else {
      // Horizontal Mayan Bars (— = 5) + Dots (• = 1..4)
      for (let b = 0; b < bars; b++) {
        const by = tr.yS - 0.048 + b * 0.030;
        poly(a, [[stX - 0.092, by, 0], [stX + 0.092, by, 0]], false, tr.col, 3.2);
      }
      const dy = tr.yS - 0.048 + bars * 0.030 + (bars > 0 ? 0.022 : 0.008);
      for (let d = 0; d < dots; d++) {
        a.dot([stX + (d - (dots - 1) * 0.5) * 0.042, dy, 0], 3.8, rgb(a, tr.col), true);
      }
    }

    // Sphere quintet sites & explicit 3D translation lines (5 sphere dots -> 1 Bar; remainders -> Dots!)
    for (let k = 0; k < tr.rad; k++) {
      const sPt = sphereQuintetPt(sphCtr, tr.r, k, tr.rad);
      const filled = k < tr.val, bIdx = Math.floor(k / 5), sIdx = k % 5;
      let dst = sPt;
      if (filled) {
        if (bIdx < bars) dst = [stX + (sIdx - 2) * 0.038, tr.yS - 0.048 + bIdx * 0.030, 0];
        else dst = [stX + (sIdx - (dots - 1) * 0.5) * 0.042, tr.yS - 0.048 + bars * 0.030 + (bars > 0 ? 0.022 : 0.008), 0];
      }
      const cur = filled ? mix3(sPt, dst, morph) : sPt;
      if (filled || morph < 0.85) a.dot(cur, k === tr.val - 1 ? 4.2 : (filled ? 2.6 : 1.5), rgb(a, tr.col), filled);
      if (filled && a.flag('trails')) {
        const isTop = (k === tr.val - 1) || (sIdx === 2 && bIdx < bars);
        poly(a, [cur, dst], false, isTop ? tr.col : quiet, isTop ? 1.25 : 0.7);
      }
    }
  }

  // Right: Three Intermeshing Traditional Mayan Calendar Round Wheels (Tzolk'in 13 x 20 + Haab' 365)
  const w13 = [0.49, -0.26, 0], r13 = 0.075;
  const w20 = [0.64, -0.14, 0], r20 = 0.11;
  const wHb = [0.65,  0.21, 0], rHb = 0.22;
  for (const [ctr, r, cnt, act, col] of [[w13, r13, 13, trecena - 1, coral], [w20, r20, 20, veintena, jade], [wHb, rHb, 19, haabMonth, blue]]) {
    ringXY(a, ctr, r, 28, col, 1.15);
    for (let i = 0; i < cnt; i++) {
      const ang = -Math.PI * 0.5 + ((i - act) / cnt) * tau;
      a.dot([ctr[0] + r * Math.cos(ang), ctr[1] + r * Math.sin(ang), 0], i === 0 ? 3.8 : 1.6, rgb(a, i === 0 ? gold : col), i === 0);
    }
  }
  // Translation lines from Stela K'in & Winal/Tun registers -> Meshing Calendar Wheel Contacts!
  if (a.flag('trails')) {
    poly(a, [[stX + 0.10, -0.30, 0], [w20[0] - r20, w20[1], 0]], false, jade, 1.25);
    poly(a, [[stX + 0.10,  0.02, 0], [wHb[0], wHb[1] - rHb, 0]], false, blue, 1.25);
    const lagAng = -Math.PI * 0.5 - ((tun * 5) / 365) * tau;
    poly(a, [[stX + 0.10,  0.34, 0], [wHb[0] + rHb * Math.cos(lagAng), wHb[1] + rHb * Math.sin(lagAng), 0]], false, coral, 1.2);
  }
  caption(a, `Mayan 0.0.${tun}.${winal}.${kin} ↔ Stela bars (—=5) & dots (•=1) ↔ ${trecena} ${TZ_NAMES[veintena]} ${haabDay} ${HAAB_M[haabMonth]} (click to morph)`);
}

// Reusable 3D Cosmic Turtle (Vedic Kurma / Chinese Ao 4 leg-pillars + Luoshu / Turtle Island 13x28 lunar carapace)
function drawTurtleBody3D(a, yBase, scT, activeDayIdx = 0) {
  const rx = 0.44 * scT, rz = 0.35 * scT, hS = 0.16 * scT, sq = 0.30 * scT;
  // 1. Square Earth Plastron underbelly (天圓地方)
  const plastron = [[-sq, yBase - 0.02 * scT, -sq], [sq, yBase - 0.02 * scT, -sq], [sq, yBase - 0.02 * scT, sq], [-sq, yBase - 0.02 * scT, sq]];
  if (a.flag('faces')) a.face(plastron, rgb(a, gold));
  poly(a, plastron, true, gold, 1.15);

  // 2. Four Ao Corner Flipper / Leg Pillars supporting Heaven's corners (Huainanzi 6)
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const p0 = [sx * rx * 0.72, yBase, sz * rz * 0.72];
    const p1 = [sx * rx * 0.98, yBase - 0.10 * scT, sz * rz * 0.98];
    poly(a, [p0, p1], false, jade, 2.6);
    a.dot(p1, 3.0, rgb(a, jade), true);
  }

  // 3. Sculpted 3D Turtle Head (+X) & Tail (-X)
  const head = [[rx * 0.90, yBase + 0.015 * scT, -0.065 * scT], [rx * 1.24, yBase + 0.04 * scT, 0], [rx * 0.90, yBase + 0.015 * scT, 0.065 * scT]];
  if (a.flag('faces')) a.face(head, rgb(a, jade));
  poly(a, head, true, jade, 1.6);
  a.dot([rx * 1.12, yBase + 0.05 * scT,  0.026 * scT], 2.0, rgb(a, gold), true);
  a.dot([rx * 1.12, yBase + 0.05 * scT, -0.026 * scT], 2.0, rgb(a, gold), true);
  poly(a, [[-rx * 0.92, yBase + 0.01 * scT, 0], [-rx * 1.18, yBase - 0.02 * scT, 0]], false, jade, 2.2);

  // 4. 28 Marginal Lunar-Day Rim Scutes around Carapace
  const rim = seq(28).map(i => {
    const th = (i / 28) * tau;
    const pt = [rx * Math.cos(th), yBase, rz * Math.sin(th)];
    a.dot(pt, i === (activeDayIdx % 28) ? 3.4 : 1.7, rgb(a, i === (activeDayIdx % 28) ? gold : jade), i <= (activeDayIdx % 28));
    return pt;
  });
  poly(a, rim, true, jade, 1.4);

  // 5. Domed Carapace Arch Ribs & 13 Central Lunar-Month Scutes + 3x3 Luoshu Parity Cross
  const domeY = (nx, nz) => yBase + hS * Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz));
  for (const ang of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
    const rib = seq(17).map(k => {
      const u = (k / 16) * 2 - 1;
      const px = u * rx * 0.92 * Math.cos(ang), pz = u * rz * 0.92 * Math.sin(ang);
      return [px, domeY(px / rx, pz / rz), pz];
    });
    poly(a, rib, false, jade, 1.05);
  }
  const luoshu = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const val = luoshu[r][c], odd = val % 2 === 1;
      const px = (c - 1) * 0.26 * rx, pz = (r - 1) * 0.26 * rz;
      a.dot([px, domeY(px / rx, pz / rz) + 0.01 * scT, pz], val === 5 ? 4.2 : 2.7, rgb(a, odd ? gold : blue), true);
    }
  }
  return yBase + hS;
}

// 4A. Axis Mundi Combined: Cosmic Turtle Foundation, Shu Pillar, Nut Diurnal Canopy, Ouroboros & Aristotle's 55 Unrolling Spheres
function drawAxisMundi55(a) {
  const n = frame(a, 56), u = (n + a.phase) / 56;
  // Cosmic Turtle supporting the entire world-axis at the base!
  const yCrown = drawTurtleBody3D(a, -0.46, 0.92, n);
  const y0 = -0.32;

  // Shu / Mount Mandara vertical +Y axis mundi rising straight off the Turtle's central 5-scute!
  poly(a, [[0, yCrown, 0], [0, 0.56, 0]], false, gold, 2.5);

  // Cleopatra / Tutankhamun KV62 half-white (○) / half-dark (●) Ouroboros horizon ring
  for (let i = 0; i < 32; i++) {
    const a0 = (i / 32) * tau, a1 = ((i + 1) / 32) * tau;
    poly(a, [[0.80 * Math.cos(a0), y0, 0.80 * Math.sin(a0)], [0.80 * Math.cos(a1), y0, 0.80 * Math.sin(a1)]],
         false, i < 16 ? ivory : violet, 2.1);
  }
  // Egyptian Nut sky vault arch (swallowing solar disk in West dusk -> rebirthing in East dawn)
  const nut = seq(25).map(i => {
    const th = (i / 24) * Math.PI;
    return [0.74 * Math.cos(th), y0 + 0.88 * Math.sin(th), 0];
  });
  poly(a, nut, false, blue, 2.0);
  const sunA = u * tau;
  a.dot([0.74 * Math.cos(sunA), y0 + Math.max(-0.02, 0.88 * Math.sin(sunA)), 0], 4.8, rgb(a, gold), Math.sin(sunA) >= 0);

  // Aristotle Metaphysics Lambda.8 concentric planetary + counter-turning anelittousai ("unrolling") buffer shells
  for (const [r, dir, col] of [[0.22, 1, gold], [0.32, -1, coral], [0.42, 1, jade]]) {
    ringXZ(a, [0, 0.08, 0], r, 28, col, 0.9);
    const ang = dir * u * tau * 2;
    a.dot([r * Math.cos(ang), 0.08, r * Math.sin(ang)], 3.5, rgb(a, col), dir > 0);
  }
  caption(a, `Axis Mundi · Cosmic Turtle (13×28 scutes & Luòshū), Shu (+Y), Nut solar carry, Ouroboros & Aristotle’s 55 unrolling spheres`);
}

// 4B. Dedicated Cosmic Turtle Study: Vedic Kurma Churn, Chinese Ao + 3x3 Luoshu & Turtle Island 13x28 Carapace
function drawCosmicTurtleStudy(a) {
  const n = frame(a, 56), ph = a.phase, t = n + ph;
  const yTop = drawTurtleBody3D(a, -0.18, 1.38, n);
  // Mount Mandara vertical churn spindle + Vasuki serpent reciprocating pull (○ ⇄ ● bow-drill!)
  const churn = Math.sin((t / 56) * tau * 4) * 1.3;
  poly(a, [[0, yTop, 0], [0, 0.62, 0]], false, gold, 3.0);
  const coil = seq(29).map(k => {
    const u = k / 28, ang = churn + u * tau * 2.5;
    return [0.11 * Math.cos(ang), yTop + 0.05 + u * 0.44, 0.11 * Math.sin(ang)];
  });
  poly(a, coil, false, coral, 2.0);
  const pull = 0.10 * Math.sin((t / 56) * tau * 4);
  poly(a, [[-0.72 + pull, yTop + 0.22, 0], [-0.11, yTop + 0.22, 0]], false, coral, 1.9);
  poly(a, [[ 0.11, yTop + 0.22, 0], [ 0.72 + pull, yTop + 0.22, 0]], false, blue, 1.9);
  caption(a, `Cosmic Turtle · Kūrma & Mandara serpent churn (○⇄●), 4 Áo sky-pillars, 3×3 Luòshū cross & lunar day ${(n % 28) + 1}/28`);
}

// 4C. World Tree (Wakah-Chan / Yggdrasil / Inverted Asvattha), 7-Tier Babel/Meru & Galileo's 4 Moons of Jupiter
function drawTreeBabelGalileo(a) {
  const n = frame(a, 48), u = (n + a.phase) / 48;
  // Left (-0.54): Rooted Wakah-Chan / Yggdrasil + Ratatoskr (±Δy) + Inverted Asvattha binary canopy
  const tx = -0.54;
  poly(a, [[tx, -0.46, 0], [tx, 0.50, 0]], false, jade, 2.2);
  poly(a, [[tx - 0.22, -0.02, 0], [tx + 0.22, -0.02, 0]], false, blue, 1.4);
  a.dot([tx, 0.42 * Math.sin(u * tau * 2), 0.03], 3.8, rgb(a, coral), true); // Ratatoskr shuttle
  for (const sgn of [-1, 1]) {
    for (const b1 of [-1, 1]) {
      const p1 = [tx + b1 * 0.11, sgn > 0 ? 0.22 : 0.34, 0];
      poly(a, [[tx, sgn > 0 ? 0.06 : 0.50, 0], p1], false, sgn > 0 ? jade : violet, 1.2);
      for (const b2 of [-1, 1]) {
        const p2 = [p1[0] + b2 * 0.06, p1[1] + sgn * 0.14, b2 * 0.05];
        poly(a, [p1, p2], false, sgn > 0 ? jade : violet, 0.95);
        a.dot(p2, 2.0, rgb(a, sgn > 0 ? gold : violet), true);
      }
    }
  }
  // Center (0.0): 7-Tier Etemenanki Babel Cube (91^3 m) encircled by Sumeru dyadic 2^-k rings
  for (let rIdx = 0; rIdx < 4; rIdx++) ringXZ(a, [0, -0.46, 0], 0.28 * Math.pow(0.76, rIdx), 24, quiet, 0.75);
  for (let tier = 0; tier < 7; tier++) {
    const hw = 0.17 * (1 - tier * 0.11), y = -0.46 + tier * 0.088;
    poly(a, [[-hw, y, -hw], [hw, y, -hw], [hw, y, hw], [-hw, y, hw]], true, tier === 6 ? blue : gold, 1.2);
  }
  // Right (+0.54): Galileo's 1610 4 Medicean Moons orbiting moving Jupiter(t) != (0,0,0)!
  const gx = 0.52, jA = u * tau;
  a.dot([gx, 0.06, 0], 4.6, rgb(a, gold), true); // Sun
  const jx = gx + 0.19 * Math.cos(jA), jz = 0.19 * Math.sin(jA);
  ringXZ(a, [gx, 0.06, 0], 0.19, 28, quiet, 0.8);
  a.dot([jx, 0.06, jz], 3.8, rgb(a, coral), true); // Moving Jupiter!
  for (let m = 1; m <= 4; m++) {
    const mr = 0.036 * m, ma = u * tau * (7 - m);
    a.dot([jx + mr * Math.cos(ma), 0.06, jz + mr * Math.sin(ma)], 2.0, rgb(a, ivory), true);
  }
  caption(a, 'Axis Mundi progression · World Tree & inverted Aśvattha (left), 7-tier Babel/Meru (center), Galileo’s 4 moons off-center (right)');
}

// 5. Early Clockwork: Su Song's 1088 CE 36-Scoop Tianheng Escapement & Huygens's Cycloidal Tautochrone
function drawClockworkEscapement(a) {
  const n = frame(a, 36), ph = a.phase;
  const wheelA = (n + (ph > 0.82 ? (ph - 0.82) / 0.18 : 0)) * (tau / 36);
  const wx = -0.44;
  ringXY(a, [wx, 0, 0], 0.36, 36, gold, 1.2);
  for (let s = 0; s < 36; s++) {
    const th = wheelA + (s / 36) * tau;
    const p = [wx + 0.36 * Math.cos(th), 0.36 * Math.sin(th), 0];
    a.dot(p, s % 9 === 0 ? 3.4 : 1.9, rgb(a, gold), s === (36 - n) % 36);
  }
  const lift = ph > 0.80 ? 0.07 : 0;
  poly(a, [[wx - 0.24, 0.44, 0], [wx + 0.22, 0.40 + lift, 0]], false, coral, 2.2);

  // Right: Huygens 1673 evolute-of-a-cycloid cheeks (R = L/4) + isochronous pendulum
  const px = 0.38, py = 0.44, R = 0.17;
  for (const sgn of [-1, 1]) {
    const cheek = seq(15).map(k => {
      const u = (k / 14) * Math.PI;
      return [px + sgn * R * (u - Math.sin(u)), py - R * (1 - Math.cos(u)), 0];
    });
    poly(a, cheek, false, jade, 1.8);
  }
  const swing = 0.48 * Math.sin((n + ph) * (tau / 6));
  const bob = [px + 4 * R * Math.sin(swing), py - 4 * R * Math.cos(swing), 0];
  poly(a, [[px, py, 0], bob], false, ivory, 1.6);
  a.dot(bob, 5.2, rgb(a, gold), true);
  caption(a, `Su Song 1088 CE Tianheng scoop ${n + 1}/36 (24.0s tick, 100 ke/day) & Huygens R = L/4 cycloid tautochrone (0.000 s/day drift)`);
}

// 6. Antikythera Mechanism 3D Gear-Train, Hipparchian k1/k2 Pin-and-Slot & 5/4-Turn Back Spirals
function drawAntikythera3D(a) {
  const n = frame(a, 76), t = (n + a.phase) * 0.25; // 19 solar years across 76 quarter-year turns!
  const wMean = 254 / 19, wApo = 477 / 4237, eOverR = 1 / 9;
  const thMean = wMean * tau * t, thT = wApo * tau * t;
  const relK1 = -(thMean - thT);
  const relK2 = Math.atan2(Math.sin(relK1), Math.cos(relK1) - eOverR);
  const thTrue = thT - relK2;
  const anomDeg = ((((thTrue - thMean + Math.PI) % tau + tau) % tau) - Math.PI) / deg;

  // Front Zodiac & Solar/Lunar Pointers (+Z = +0.34)
  ringXY(a, [0, 0.14, 0.34], 0.42, 36, gold, 1.3);
  const sunA = tau * t;
  poly(a, [[0, 0.14, 0.34], [0.40 * Math.cos(sunA), 0.14 + 0.40 * Math.sin(sunA), 0.34]], false, gold, 1.9);
  a.dot([0.40 * Math.cos(sunA), 0.14 + 0.40 * Math.sin(sunA), 0.34], 4.4, rgb(a, gold), true);
  poly(a, [[0, 0.14, 0.36], [0.30 * Math.cos(thTrue), 0.14 + 0.30 * Math.sin(thTrue), 0.36]], false, ivory, 1.8);
  a.dot([0.30 * Math.cos(thTrue), 0.14 + 0.30 * Math.sin(thTrue), 0.36], 4.2, rgb(a, ivory), Math.cos(thTrue - sunA) < 0);

  // Center Epicyclic Turntable e3(223) + Orbiting k1(50)/k2(50) Pin-and-Slot (Z = 0)
  ringXY(a, [0, -0.16, 0], 0.36, 40, coral, 1.2);
  const kx = 0.16 * Math.cos(thT), ky = -0.16 + 0.16 * Math.sin(thT);
  ringXY(a, [kx, ky, -0.04], 0.11, 24, coral, 1.4);
  ringXY(a, [kx + 0.015 * Math.cos(thT), ky + 0.015 * Math.sin(thT), 0.04], 0.11, 24, gold, 1.4);
  a.dot([kx + 0.08 * Math.cos(thT + relK1), ky + 0.08 * Math.sin(thT + relK1), 0.0], 3.8, rgb(a, ivory), true);

  // Back 5-Turn Metonic & 4-Turn Saros Archimedean Spirals (-Z = -0.36)
  for (const [sy, turns, rate, col] of [[0.42, 5, 5 / 19, gold], [-0.44, 4, 940 / 4237, violet]]) {
    const sp = seq(turns * 18 + 1).map(i => {
      const u = i / (turns * 18), ang = u * turns * tau, r = 0.12 + 0.17 * u;
      return [r * Math.cos(ang), sy + r * Math.sin(ang), -0.36];
    });
    poly(a, sp, false, col, 1.15);
    const pTurn = ((t * rate) % turns + turns) % turns;
    const rNow = 0.12 + 0.17 * (pTurn / turns), aNow = pTurn * tau;
    a.dot([rNow * Math.cos(aNow), sy + rNow * Math.sin(aNow), -0.36], 4.0, rgb(a, col), true);
  }
  caption(a, `Antikythera · Yr ${t.toFixed(2)} · Sidereal 254/19 · Pin-slot Δλ ${anomDeg >= 0 ? '+' : ''}${anomDeg.toFixed(2)}° · Metonic 5-turn & Saros 4-turn spirals`);
}

// 7. Babbage Difference Engine No. 2 (8x31 Two-Phase Odd/Even) & O(1) Anticipating Carriage
function drawBabbage3D(a) {
  const n = frame(a, 42), ph = a.phase;
  const fVal = n * n + n + 41; // Euler/Babbage prime quadratic -> 1681 = 41^2 composite seam at n=40!
  for (let c = 0; c < 8; c++) {
    const x = -0.70 + c * 0.20;
    poly(a, [[x, -0.58, 0], [x, 0.58, 0]], false, quiet, 1.4);
    const oddPhase = (c % 2 === 1 && ph < 0.5) || (c % 2 === 0 && ph >= 0.5);
    for (let d = 0; d < 9; d++) {
      const y = -0.44 + d * 0.11;
      const isNine = ((n + c + d) % 5 === 0);
      ringXZ(a, [x, y, 0], 0.068, 14, oddPhase ? gold : blue, 1.1);
      a.dot([x, y + 0.02, 0.068], isNine ? 3.5 : 2.0, rgb(a, isNine ? coral : ivory), isNine);
    }
  }
  // O(1) Anticipating Carriage simultaneous vertical carry bar on right
  const lift = ph > 0.72 ? 0.06 * Math.sin(((ph - 0.72) / 0.28) * Math.PI) : 0;
  poly(a, [[0.82, -0.50 + lift, 0.08], [0.82, 0.52 + lift, 0.08]], false, coral, 2.4);
  caption(a, `Babbage Difference Engine No. 2 & anticipating carriage · turn ${n}: n² + n + 41 = ${fVal}${n === 40 ? ' (41² seam)' : ''}`);
}

// 8. Functioning Programmable 3D Jacquard Loom (4-Sided Prism, Griffe Hooks, V-Shed & Kummer Damask Cloth)
function drawJacquardLoom3D(a) {
  const W = 16, n = frame(a, 32), ph = a.phase;
  const rowT = n % 16;
  // 3-end damask carrier encoding Kummer's binary-carry Sierpinski triangle ((r & c) == c)
  const cardBit = x => {
    const fig = ((Math.floor(rowT / 2) & Math.floor(x / 2)) === Math.floor(x / 2)) ? 1 : 0;
    return fig ? (((x + rowT) % 3 !== 0) ? 1 : 0) : (((x + 2 * rowT) % 3 === 0) ? 1 : 0);
  };
  const shedLift = ph < 0.2 ? ph / 0.2 : (ph < 0.75 ? 1 : (1 - ph) / 0.25);
  // 4-sided card prism overhead
  const pY = 0.56, pZ = -0.28;
  poly(a, [[-0.58, pY, pZ], [0.58, pY, pZ]], false, gold, 2.4);
  const griffeY = 0.36 + 0.16 * shedLift;
  poly(a, [[-0.58, griffeY, -0.04], [0.58, griffeY, -0.04]], false, coral, 2.4);

  for (let i = 0; i < W; i++) {
    const wx = -0.52 + (i / (W - 1)) * 1.04;
    const hole = cardBit(i) === 1;
    const sy = -0.18 + (hole ? 0.13 : -0.10) * shedLift;
    a.dot([wx, pY, pZ + 0.04], hole ? 3.0 : 1.6, rgb(a, hole ? gold : ivory), hole);
    poly(a, [[wx, sy, -0.04], [wx, 0.38 + (hole ? 0.16 * shedLift : 0), -0.04 + (hole ? 0 : 0.04)]], false, hole ? gold : quiet, 1.1);
    poly(a, [[wx, -0.18, -0.72], [wx, sy, -0.04], [wx, -0.18, 0.20]], false, hole ? gold : blue, 1.25);
  }
  // Boat shuttle flying across open V-shed
  const uSh = ph < 0.25 ? 0 : (ph < 0.75 ? (ph - 0.25) / 0.5 : 1);
  const shX = (n % 2 === 0 ? -0.54 + 1.08 * uSh : 0.54 - 1.08 * uSh);
  a.dot([shX, -0.18, -0.04], 4.8, rgb(a, coral), true);

  // Woven 3D interlaced damask cloth fell (+0.20 .. +0.76)
  for (let p = 0; p < 12; p++) {
    const ptRow = (rowT - p + 16) % 16, pz = 0.22 + p * 0.044;
    const pts = seq(W).map(i => {
      const fig = ((Math.floor(ptRow / 2) & Math.floor(i / 2)) === Math.floor(i / 2)) ? 1 : 0;
      const b = fig ? (((i + ptRow) % 3 !== 0) ? 1 : 0) : (((i + 2 * ptRow) % 3 === 0) ? 1 : 0);
      return [-0.52 + (i / (W - 1)) * 1.04, -0.18 + (b ? 0.012 : -0.012), pz];
    });
    poly(a, pts, false, ivory, 1.15);
  }
  caption(a, `Jacquard loom (1804) · card ${rowT + 1} of 16 · prism face ${(n % 4) + 1} of 4 · Kummer-carry damask weave`);
}

const GROUP = 'Calendars, clockwork, and loom';
const DRAFT_MAP = {
  'stonehenge-aubrey-carry': ['astronomical_and_mechanical_observatory.html?scene=0', 'Plate · Stonehenge 90° cross & 56 Aubrey ring'],
  'jantar-mantar-jai-prakash': ['astronomical_and_mechanical_observatory.html?scene=1', 'Plate · Jantar Mantar Samrat & Jai Prakash bowls'],
  'mayan-yuga-nested-spheres': ['mayan_spheres_calendar_translator.html', 'Plate · Mayan spheres ↔ Bar-and-dot & wheels translator'],
  'axis-mundi-nut-ouroboros-55': ['axis_mundi_cosmologies_3d.html?mode=0', 'Plate · Axis Mundi 3D Atlas (Turtle, Tree, Babel, Nut, Galileo)'],
  'cosmic-turtle-kurma-luoshu': ['axis_mundi_cosmologies_3d.html?mode=1', 'Plate · Cosmic Turtle (Kūrma churn, Luòshū & 13×28 scutes)'],
  'meru-babel-tree-galileo-axis': ['axis_mundi_cosmologies_3d.html?mode=2', 'Plate · World Tree, 7-tier Babel/Meru & Galileo’s moons'],
  'su-song-huygens-escapement': ['astronomical_and_mechanical_observatory.html?scene=4', 'Plate · Su Song waterwheel & Huygens cycloid'],
  'antikythera-mechanism-3d': ['antikythera_3d_reconstruction.html', 'Plate · Full 3D Antikythera Mechanism reconstruction'],
  'babbage-difference-anticipation': ['astronomical_and_mechanical_observatory.html?scene=5', 'Plate · Babbage DE2 & O(1) Anticipating Carriage'],
  'jacquard-programmable-loom': ['jacquard_loom_3d.html', 'Plate · Functioning 3D Programmable Jacquard Loom'],
};
const mk = (id, title, period, previewTurn, sourceFile, details, draw, extra = {}) => {
  const [dFile, draftLabel] = DRAFT_MAP[id];
  const sep = dFile.includes('?') ? '&' : '?';
  return {
    id,
    title,
    group: GROUP,
    period,
    previewTurn,
    turnMs: 760,
    day: 10,
    style: '3d',
    source: 'archive/astronomical-and-mechanical-carry/' + sourceFile,
    draftUrl: '/dao/drafts/' + dFile + sep + 'from=' + id,
    draftLabel,
    wordAt: turn => (((turn % period) + period) % period).toString(2).padStart(6, '0'),
    details,
    draw,
    ...extra,
  };
};

export const studies = [
  mk('stonehenge-aubrey-carry', 'Stonehenge · 90° station cross and 56 Aubrey ring', 56, 18, 'index.html',
     'At latitude 51.18° N, NE summer solstice sunrise (50.17°) and NW northern major lunar standstill moonset (319.54°) meet at 90.63° orthogonality while SE moonrise exposes Ruggles’s +2.21° parallax seam, surrounded by the 56-hole Aubrey nodal carry ring (3 × 18.613 yr).',
     drawStonehenge),
  mk('jantar-mantar-jai-prakash', 'Jantar Mantar · Samrat gnomon and Jai Prakash bowls', 48, 14, 'index.html',
     'Sawai Jai Singh II’s (1724–1738) stone-masonry spherical coordinate transformers at Jaipur (26.92° N): the 27.4 m Samrat equatorial gnomon (2.20 mm per 2-second tick) and twin complementary sunken Jai Prakash bowls mapping (Alt, Az) directly to (RA, Dec) and Ecliptic coordinates.',
     drawJantarMantar),
  mk('mayan-yuga-nested-spheres', 'Mayan Long Count · Nested spheres to bar-and-dot stela and wheels', 72, 7, 'mayan_spheres_calendar_translator.html',
     'Translates directly with 3D projection lines between our [20, 18, 20] mixed-radix nested carry spheres (left), the traditional Mayan carved stela column of horizontal 5-bars (—), 1-dots (•) and zero-shells (𝋠) (center), and the three intermeshing 13 × 20 Tzolk’in and 365 Haab’ Calendar Round wheels (right, GMT 4 Ajaw 8 Kumk’u). Every five sphere dots converge onto one bar; empty carry spheres project onto the zero-shell; and every 360-day Tun carry exposes the −5-day Wayeb’ shear against the 365-day Haab’ rim. Click to unfold the spheres along the lines.',
     drawMayanYugaSpheres,
     { onClick() { mayanState.morphMode = !mayanState.morphMode; return true; } }),
  mk('axis-mundi-nut-ouroboros-55', 'Axis Mundi · Cosmic Turtle, Nut canopy, Ouroboros and 55 spheres', 56, 14, 'axis_mundi_cosmologies_3d.html',
     'Places the Cosmic Turtle (square Earth plastron, four Áo corner leg-pillars, 28 marginal lunar-day scutes, 13 central lunar-month scutes, and 3×3 Luòshū parity cross) directly beneath Shu’s vertical +Y axis, Cleopatra’s half-light/half-dark Ouroboros boundary (ἓν τὸ πᾶν), Egyptian Nut’s diurnal solar swallow-and-rebirth arch, and Aristotle’s Metaphysics Λ.8 counter-turning anelittousai carry-isolation spheres.',
     drawAxisMundi55),
  mk('cosmic-turtle-kurma-luoshu', 'Cosmic Turtle · Kūrma churn, Luòshū carapace and 13×28 scutes', 56, 12, 'axis_mundi_cosmologies_3d.html',
     'Close-up 3D World Tortoise uniting Vedic Kūrma (supporting Mount Mandara’s reciprocating bow-drill churn spindle wrapped by Vāsuki’s serpent rope, ○ ⇄ ●), Chinese Áo’s four sky-supporting leg pillars and 3×3 Luòshū parity cross (odd yang + rays, even yin corners around 5), and Turtle Island’s 13 central × 28 marginal lunar calendar scutes (364 days).',
     drawCosmicTurtleStudy),
  mk('meru-babel-tree-galileo-axis', 'Axis Mundi · World Tree, 7-tier Babel/Meru and Galileo’s moons', 48, 16, 'axis_mundi_cosmologies_3d.html',
     'Three cosmic axes side by side: the rooted Mesoamerican/Norse World Tree (Wakah-Chan / Yggdrasil with Ratatoskr’s ±Δy shuttle) paired with the Vedic inverted Aśvattha binary tree; Babylon’s 7-tier cubic Etemenanki ziggurat (91³ m) inside Sumeru’s dyadic 2⁻ᵏ rings; and Galileo’s (1610) four Medicean moons orbiting a moving off-center Jupiter(t) ≠ (0,0,0).',
     drawTreeBabelGalileo),
  mk('su-song-huygens-escapement', 'Early clockwork · Su Song’s waterwheel and Huygens’s cycloid', 36, 9, 'index.html',
     'Contrasts Su Song’s 1088 CE 36-scoop Tianheng threshold waterwheel escapement (3,600 discrete 24.0s ticks/day = 100 ke) against Huygens’s 1673 R = L/4 evolute-cycloid cheeks achieving 0.000 s/day tautochrone amplitude invariance.',
     drawClockworkEscapement),
  mk('antikythera-mechanism-3d', 'Antikythera Mechanism · Pin-and-slot epicycle and spiral dials', 76, 22, 'antikythera_3d_reconstruction.html',
     'Full rational reconstruction of the 254/19 sidereal lunar train, 477/4237 apsidal turntable e3 cancelling carrier drift across the k1/k2 pin-and-slot (±6.38° Hipparchian anomaly, 239 anomalistic months per 223-month Saros exact), and 5-turn Metonic / 4-turn Saros spirals.',
     drawAntikythera3D),
  mk('babbage-difference-anticipation', 'Babbage · Difference Engine No. 2 and anticipating carriage', 42, 16, 'index.html',
     'Set eight thirty-one-digit decimal columns adding in two alternating parity strokes (odd to even, even to odd) along Euler’s prime quadratic n² + n + 41 up to the composite seam at n = 40 (41² = 1681), beside the Analytical Engine’s single-stroke anticipating carriage.',
     drawBabbage3D),
  mk('jacquard-programmable-loom', 'Jacquard loom · Four-sided card prism and carry damask', 32, 11, 'jacquard_loom_3d.html',
     'Turn the four-sided card prism of Jacquard’s 1804 head: punched cards press spring-needles to gate the vertical griffe hooks, parting a three-dimensional V-shed for the shuttle to weave Kummer’s binary-carry triangle into damask.',
     drawJacquardLoom3D),
];
