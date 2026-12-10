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

// 3. Mayan [20, 18, 20] Mixed-Radix Nested Carry Spheres (generalizing nested-spheres-carry!)
function drawMayanYugaSpheres(a) {
  const n = frame(a, 72) * 10 + 350; // Sweeps directly across 359 -> 360 (0.0.0.17.19 -> 0.0.1.0.0 Tun solar carry!)
  const kin = n % 20, uinal = Math.floor(n / 20) % 18, tun = Math.floor(n / 360) % 20;
  const shells = [
    { r: 0.26, rad: 20, val: kin, col: ivory },
    { r: 0.52, rad: 18, val: uinal, col: blue },
    { r: 0.80, rad: 20, val: tun, col: gold },
  ];
  for (const s of shells) {
    ringXZ(a, [0, 0, 0], s.r, 36, quiet, 0.75);
    ringXY(a, [0, 0, 0], s.r, 36, quiet, 0.65);
    for (let k = 0; k < s.rad; k++) {
      const ph = Math.acos(1 - (2 * (k + 0.5)) / s.rad), th = k * 2.399963;
      const pt = [s.r * Math.sin(ph) * Math.cos(th), s.r * Math.cos(ph), s.r * Math.sin(ph) * Math.sin(th)];
      a.dot(pt, k === s.val ? 4.8 : 2.2, rgb(a, s.col), k <= s.val);
    }
  }
  if (kin === 0 && uinal === 0 && a.flag('trails')) a.ring([0, 0, 0], 0.84, rgb(a, coral), 2.2);
  caption(a, `Mayan Long Count 0.0.${tun}.${uinal}.${kin} (day ${n}) · 18-Uinal → 360-day Tun solar carry seam on nested spheres`);
}

// 4. Axis Mundi: Shu Pillar, Nut Diurnal Carry Canopy, Cleopatra Binary Ouroboros & Aristotle's 55 Unrolling Spheres
function drawAxisMundi55(a) {
  const n = frame(a, 48), u = (n + a.phase) / 48;
  const y0 = -0.42;
  // Shu vertical +Y axis mundi
  poly(a, [[0, y0, 0], [0, 0.54, 0]], false, gold, 2.4);
  // Cleopatra's half-white (○) / half-dark (●) Ouroboros horizon boundary (ἓν τὸ πᾶν)
  for (let i = 0; i < 32; i++) {
    const a0 = (i / 32) * tau, a1 = ((i + 1) / 32) * tau;
    poly(a, [[0.82 * Math.cos(a0), y0, 0.82 * Math.sin(a0)], [0.82 * Math.cos(a1), y0, 0.82 * Math.sin(a1)]],
         false, i < 16 ? ivory : violet, 2.2);
  }
  // Egyptian Nut sky vault arch (swallowing solar disk in West dusk -> rebirthing in East dawn)
  const nut = seq(25).map(i => {
    const th = (i / 24) * Math.PI;
    return [0.76 * Math.cos(th), y0 + 0.92 * Math.sin(th), 0];
  });
  poly(a, nut, false, blue, 2.0);
  const sunA = u * tau;
  a.dot([0.76 * Math.cos(sunA), y0 + Math.max(-0.03, 0.92 * Math.sin(sunA)), 0], 5.0, rgb(a, gold), Math.sin(sunA) >= 0);

  // Aristotle Metaphysics Lambda.8 concentric planetary + counter-turning anelittousai ("unrolling") buffer shells
  for (const [r, dir, col] of [[0.24, 1, gold], [0.34, -1, coral], [0.44, 1, jade]]) {
    ringXZ(a, [0, 0.02, 0], r, 28, col, 0.9);
    const ang = dir * u * tau * 2;
    a.dot([r * Math.cos(ang), 0.02, r * Math.sin(ang)], 3.6, rgb(a, col), dir > 0);
  }
  caption(a, 'Axis Mundi · Shu (+Y), Nut diurnal solar carry loop, binary Ouroboros & Aristotle’s counter-turning anelittousai buffers');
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
const mk = (id, title, period, previewTurn, sourceFile, details, draw) => ({
  id,
  title,
  group: GROUP,
  period,
  previewTurn,
  style: '3d',
  source: 'archive/astronomical-and-mechanical-carry/' + sourceFile,
  details,
  draw,
});

export const studies = [
  mk('stonehenge-aubrey-carry', 'Stonehenge · 90° station cross and 56 Aubrey ring', 56, 18, 'index.html',
     'At latitude 51.18° N, NE summer solstice sunrise (50.17°) and NW northern major lunar standstill moonset (319.54°) meet at 90.63° orthogonality while SE moonrise exposes Ruggles’s +2.21° parallax seam, surrounded by the 56-hole Aubrey nodal carry ring (3 × 18.613 yr).',
     drawStonehenge),
  mk('jantar-mantar-jai-prakash', 'Jantar Mantar · Samrat gnomon and Jai Prakash bowls', 48, 14, 'index.html',
     'Sawai Jai Singh II’s (1724–1738) stone-masonry spherical coordinate transformers at Jaipur (26.92° N): the 27.4 m Samrat equatorial gnomon (2.20 mm per 2-second tick) and twin complementary sunken Jai Prakash bowls mapping (Alt, Az) directly to (RA, Dec) and Ecliptic coordinates.',
     drawJantarMantar),
  mk('mayan-yuga-nested-spheres', 'Mayan Long Count · Mixed-radix nested carry spheres', 72, 10, 'index.html',
     'Generalizes nested-spheres-carry from radix-8 [8, 8, 8] to the Mayan [20, 18, 20] mixed-radix Long Count shells, highlighting the 0.0.0.17.19 → 0.0.1.0.0 (360-day Tun) solar-approximation carry seam.',
     drawMayanYugaSpheres),
  mk('axis-mundi-nut-ouroboros-55', 'Axis Mundi · Nut canopy, Ouroboros and 55 unrolling spheres', 48, 12, 'index.html',
     'Unites Shu’s vertical +Y axis, Egyptian Nut’s diurnal solar swallow-and-rebirth carry arch, Cleopatra’s half-light/half-dark Ouroboros boundary (ἓν τὸ πᾶν), and Aristotle’s Metaphysics Λ.8 counter-turning anelittousai carry-isolation spheres.',
     drawAxisMundi55),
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
