// Native 3D Orthographic Stage studies for Angkor Wat (Paramaviṣṇuloka, c. 1113–1150 CE & 1546–1564 CE):
//   1. angkor-wat-mandala-build            — Zero-skip mandala build, 23 m Trouvé gold axis & bamboo scaffolds
//   2. angkor-wat-function-layers          — Composable 6-layer scan-parity grammar (f₆ ∘ … ∘ f₁)
//   3. angkor-wat-quarries-and-barays      — Phnom Kulen quarries, 34 km barge canal & twin Baray hydraulics
//   4. angkor-wat-corbel-and-sand-mechanics — Dry-stack ogival corbel half-vault buttress & Angkor-sand suction
//
// All coordinates lie directly in Stage space (+Y vertical up, +X right/East, +Z toward viewer/South)
// bounded within [-0.92, +0.92] so both 800x600 stage views and 144x144 grid thumbnails frame cleanly.

const tau = 2 * Math.PI;
const gold = '#d89a43', blue = '#518bdc', jade = '#58a882';
const cyan = '#38bdf8', coral = '#e06377', violet = '#9673d4', ivory = '#e4e2dc';
const laterite = '#c46849', bamboo = '#c8b26b', sandCol = '#b89758';
const gray = alpha => 'rgba(127,127,127,' + alpha.toFixed(3) + ')';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = t => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, t) => a + (b - a) * t;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function frame(a, period) { return ((a.turn % period) + period) % period; }
function col(a, c) { return a.flag('color') ? c : null; }
function poly(a, pts, color, width = 1.1, closed = false) {
  if (pts.length < 2) return;
  for (let i = 1; i < pts.length; i++) a.line(pts[i - 1], pts[i], color, width);
  if (closed && pts.length > 2) a.line(pts.at(-1), pts[0], color, width);
}

// 20-cornered orthogonal Khmer pañcaratha cross-section (□ ⊕ +₁ ⊕ +₂): 20 vertices in XZ
const RATHA_2D = [
  [-0.36, -1.00], [ 0.36, -1.00], [ 0.36, -0.84], [ 0.68, -0.84], [ 0.68, -0.68],
  [ 0.84, -0.68], [ 0.84, -0.36], [ 1.00, -0.36], [ 1.00,  0.36], [ 0.84,  0.36],
  [ 0.84,  0.68], [ 0.68,  0.68], [ 0.68,  0.84], [ 0.36,  0.84], [ 0.36,  1.00],
  [-0.36,  1.00], [-0.36,  0.84], [-0.68,  0.84], [-0.68,  0.68], [-0.84,  0.68],
  [-0.84,  0.36], [-1.00,  0.36], [-1.00, -0.36], [-0.84, -0.36], [-0.84, -0.68],
  [-0.68, -0.68], [-0.68, -0.84], [-0.36, -0.84],
];

function boxWireAndFaces(a, cx, y0, cz, hx, hy, hz, edgeC, faceC = null, width = 1.0, cutZ = false) {
  if (hy <= 1e-4 || hx <= 1e-4 || hz <= 1e-4) return;
  const zMax = cutZ ? Math.min(0, cz + hz) : cz + hz;
  if (zMax <= cz - hz + 1e-4) return;
  const y1 = y0 + hy, x0 = cx - hx, x1 = cx + hx, z0 = cz - hz, z1 = zMax;
  const b0 = [x0, y0, z0], b1 = [x1, y0, z0], b2 = [x1, y0, z1], b3 = [x0, y0, z1];
  const t0 = [x0, y1, z0], t1 = [x1, y1, z0], t2 = [x1, y1, z1], t3 = [x0, y1, z1];
  if (faceC && a.flag('faces')) {
    a.face([t0, t1, t2, t3], faceC);
    a.face([b3, b2, t2, t3], faceC);
    a.face([b1, b2, t2, t1], faceC);
    a.face([b0, b3, t3, t0], faceC);
  }
  poly(a, [b0, b1, b2, b3], edgeC, width, true);
  poly(a, [t0, t1, t2, t3], edgeC, width, true);
  a.line(b0, t0, edgeC, width); a.line(b1, t1, edgeC, width);
  a.line(b2, t2, edgeC, width); a.line(b3, t3, edgeC, width);
}

// Proud step-by-step Khmer staircase (lays 1 individual stone tread + scalloped limon cheek per riser, zero skip!)
function drawProudStair(a, xBase, y0, zBase, dirX, dirZ, runTotal, riseTotal, halfW, nSteps, progress, edgeC, limonC, withLions = false) {
  const built = clamp(progress, 0, 1) * nSteps;
  const fullSteps = Math.min(nSteps, Math.ceil(built));
  if (fullSteps <= 0) return;
  const px = -dirZ, pz = dirX; // transverse vector
  const limonL = [], limonR = [];
  for (let s = 0; s < fullSteps; s++) {
    const stepGrow = clamp(built - s, 0, 1);
    const u0 = s / nSteps, u1 = (s + 1) / nSteps;
    // Project outward -> inward (from bottom toe at u=0 up to terrace crest at u=1)
    const r0 = lerp(runTotal, 0, u0), r1 = lerp(runTotal, 0, u1);
    const yy = y0 + riseTotal * (u0 + (u1 - u0) * stepGrow);
    const cx0 = xBase + dirX * r0, cz0 = zBase + dirZ * r0;
    const cx1 = xBase + dirX * r1, cz1 = zBase + dirZ * r1;
    const pL0 = [cx0 + px * halfW, yy, cz0 + pz * halfW];
    const pR0 = [cx0 - px * halfW, yy, cz0 - pz * halfW];
    const pL1 = [cx1 + px * halfW, yy, cz1 + pz * halfW];
    const pR1 = [cx1 - px * halfW, yy, cz1 - pz * halfW];
    a.line(pL0, pR0, edgeC, 0.95);
    if (s === fullSteps - 1 || s % 2 === 0) {
      a.line(pL0, pL1, edgeC, 0.75);
      a.line(pR0, pR1, edgeC, 0.75);
    }
    const scallop = 0.008 * Math.sin(u1 * Math.PI * 3);
    limonL.push([cx1 + px * (halfW * 1.12), yy + 0.009 + scallop, cz1 + pz * (halfW * 1.12)]);
    limonR.push([cx1 - px * (halfW * 1.12), yy + 0.009 + scallop, cz1 - pz * (halfW * 1.12)]);
  }
  if (limonL.length > 1) {
    poly(a, limonL, limonC, 1.25, false);
    poly(a, limonR, limonC, 1.25, false);
  }
  if (withLions && progress > 0.15) {
    const toeX = xBase + dirX * (runTotal + 0.012), toeZ = zBase + dirZ * (runTotal + 0.012);
    a.dot([toeX + px * (halfW * 1.22), y0 + 0.012, toeZ + pz * (halfW * 1.22)], 2.2, limonC, true);
    a.dot([toeX - px * (halfW * 1.22), y0 + 0.012, toeZ - pz * (halfW * 1.22)], 2.2, limonC, true);
  }
}

// 7-band Khmer kbach undercut lotus base/cornice moulding ring
function drawKbachPerimeter(a, cx, y0, cz, hx, hy, hz, color, cutZ = false) {
  for (const [fY, flare, w] of [[0.10, 1.035, 1.15], [0.48, 0.985, 0.75], [0.90, 1.03, 1.15]]) {
    const yy = y0 + hy * fY;
    const rx = hx * flare, rz = hz * flare;
    if (cutZ && cz + rz > 0) {
      const zEnd = Math.max(cz - rz, 0);
      poly(a, [[cx - rx, yy, zEnd], [cx - rx, yy, cz - rz], [cx + rx, yy, cz - rz], [cx + rx, yy, zEnd]], color, w, false);
    } else {
      poly(a, [[cx - rx, yy, cz - rz], [cx + rx, yy, cz - rz], [cx + rx, yy, cz + rz], [cx - rx, yy, cz + rz]], color, w, true);
    }
  }
}

// Curved parabolic-ogival Khmer corbelled gallery roof (closes course-by-course from springline to ridge!)
function drawOgivalGalleryRing(a, cx, yBase, cz, hx, hz, wallW, wallH, vaultH, buildP, layerLv, edgeC, faceC, cutZ = false) {
  if (buildP <= 1e-3) return;
  const wallP = clamp(buildP / 0.55, 0, 1);
  const vaultP = clamp((buildP - 0.55) / 0.45, 0, 1);
  // 4 gallery wings: N (z = cz - hz), S (z = cz + hz), W (x = cx - hx), E (x = cx + hx)
  const wings = [
    [cx, cz - hz, hx, wallW, true],
    [cx - hx, cz, wallW, hz - wallW, false],
    [cx + hx, cz, wallW, hz - wallW, false],
  ];
  if (!cutZ) wings.push([cx, cz + hz, hx, wallW, true]);

  for (const [wx, wz, whx, whz, alongX] of wings) {
    boxWireAndFaces(a, wx, yBase, wz, whx, wallH * wallP, whz, edgeC, faceC, 0.85, false);
    if (vaultP <= 1e-3) continue;
    if (layerLv < 4) {
      boxWireAndFaces(a, wx, yBase + wallH, wz, whx * 0.82, vaultH * vaultP, whz * 0.82, edgeC, faceC, 0.8, false);
      continue;
    }
    // Ogival barrel-corbel profile closing from both springlines toward lotus ridge crest
    const ySp = yBase + wallH;
    const courses = 4;
    const activeC = Math.ceil(vaultP * courses);
    for (let c = 1; c <= activeC; c++) {
      const u = (c / courses) * vaultP;
      const pinch = 1 - Math.pow(u, 0.82); // curved ogival inward corbel step
      const yy = ySp + vaultH * u;
      if (alongX) {
        const dz = whz * pinch;
        a.line([wx - whx, yy, wz - dz], [wx + whx, yy, wz - dz], edgeC, c === courses ? 1.3 : 0.72);
        a.line([wx - whx, yy, wz + dz], [wx + whx, yy, wz + dz], edgeC, c === courses ? 1.3 : 0.72);
      } else {
        const dx = whx * pinch;
        a.line([wx - dx, yy, wz - whz], [wx - dx, yy, wz + whz], edgeC, c === courses ? 1.3 : 0.72);
        a.line([wx + dx, yy, wz - whz], [wx + dx, yy, wz + whz], edgeC, c === courses ? 1.3 : 0.72);
      }
    }
    // Axial flaming-Naga fronton pediments at cardinal midpoints
    if (vaultP > 0.75) {
      const yApex = ySp + vaultH * 1.24;
      if (alongX) {
        const zFace = wz < cz ? wz - whz * 1.15 : wz + whz * 1.15;
        poly(a, [[wx - wallW * 1.4, ySp, zFace], [wx, yApex, zFace], [wx + wallW * 1.4, ySp, zFace]], col(a, gold) || edgeC, 1.15, true);
      } else if (wx < cx) {
        const xFace = wx - whx * 1.15;
        poly(a, [[xFace, ySp, wz - wallW * 1.4], [xFace, yApex, wz], [xFace, ySp, wz + wallW * 1.4]], col(a, gold) || edgeC, 1.25, true);
      }
    }
  }
}

// 8-storey 20-cornered pañcaratha pinecone spire + 24-ribbed circular lotus-bud dome
function drawPancarathaTower(a, cx, yBase, cz, r0, hTotal, buildP, layerLv, edgeC, crownC, fluting = false) {
  if (buildP <= 1e-3) return;
  if (layerLv < 5) {
    // L1..L4 coarse stepped box massing
    const tiers = 4, act = Math.ceil(buildP * tiers);
    for (let k = 0; k < act; k++) {
      const u0 = k / tiers, u1 = Math.min(buildP, (k + 1) / tiers);
      const rk = r0 * (1 - 0.62 * Math.pow(u0, 1.35));
      boxWireAndFaces(a, cx, yBase + hTotal * u0, cz, rk, hTotal * (u1 - u0), rk, edgeC, edgeC, 0.9, false);
    }
    return;
  }
  const storeys = 7;
  const bodyH = hTotal * 0.80;
  const bodyP = clamp(buildP / 0.84, 0, 1);
  const lotusP = clamp((buildP - 0.84) / 0.16, 0, 1);
  const actS = Math.ceil(bodyP * storeys);
  let prevRing = null;
  for (let s = 0; s <= actS; s++) {
    const u = Math.min(bodyP, s / storeys);
    const rad = r0 * (1 - 0.68 * Math.pow(u, 1.44)); // exact pinecone profile R(u) = R0*(1 - 0.68*u^1.44)
    const yy = yBase + bodyH * u;
    const ring = RATHA_2D.map(([px, pz]) => [cx + px * rad, yy, cz + pz * rad]);
    poly(a, ring, s === storeys ? crownC : edgeC, s === 0 ? 1.15 : 0.82, true);
    if (prevRing) {
      // Connect salient corner ribs + L6 fluted vertical ribs
      const stepIdx = fluting ? 2 : 7;
      for (let i = 0; i < ring.length; i += stepIdx) {
        a.line(prevRing[i], ring[i], i % 7 === 0 ? edgeC : gray(0.28), i % 7 === 0 ? 0.85 : 0.55);
      }
      // Corner aclotère antefix pinnacles on lower storeys
      if (fluting && s <= 4) {
        for (const cIdx of [4, 11, 18, 25]) {
          const pAnt = ring[cIdx];
          a.line(pAnt, [pAnt[0], pAnt[1] + hTotal * 0.045, pAnt[2]], crownC, 0.75);
        }
      }
    }
    prevRing = ring;
  }
  // 24-ribbed circular lotus-bud dome (Dao 42 polygon-to-circle limit!)
  if (lotusP > 1e-3) {
    const yL0 = yBase + bodyH;
    const rTop = r0 * 0.32;
    const nRibs = fluting ? 16 : 10;
    const lRings = 3;
    let prevL = null;
    for (let lr = 0; lr <= lRings; lr++) {
      const v = (lr / lRings) * lotusP;
      const rl = rTop * Math.cos(v * Math.PI * 0.48);
      const yl = yL0 + hTotal * 0.20 * v;
      const pts = Array.from({ length: nRibs }, (_, i) => {
        const th = (i / nRibs) * tau;
        return [cx + rl * Math.cos(th), yl, cz + rl * Math.sin(th)];
      });
      poly(a, pts, crownC, 0.85, true);
      if (prevL) {
        for (let i = 0; i < nRibs; i += 2) a.line(prevL[i], pts[i], crownC, 0.68);
      }
      prevL = pts;
    }
    if (lotusP > 0.85) a.dot([cx, yBase + hTotal + 0.012, cz], 2.5, crownC, true);
  }
}

// Lashed bamboo-and-hardwood scaffolding cage (rises bottom-up ↑ ahead of stone, strikes top-down ↓ during carving!)
function drawBambooScaffold(a, cx, y0, cz, hx, hFull, hz, climbP, strikeP, color) {
  const yBot = y0 + hFull * clamp(strikeP, 0, 1);
  const yTop = y0 + hFull * clamp(climbP, 0, 1);
  if (yTop - yBot <= 0.012) return;
  const rx = hx * 1.14, rz = hz * 1.14;
  const corners = [[-rx, -rz], [rx, -rz], [rx, rz], [-rx, rz]];
  for (const [dx, dz] of corners) {
    a.line([cx + dx, yBot, cz + dz], [cx + dx, yTop, cz + dz], color, 0.72);
  }
  const rungs = 3;
  for (let k = 1; k <= rungs; k++) {
    const yy = lerp(yBot, yTop, k / rungs);
    poly(a, corners.map(([dx, dz]) => [cx + dx, yy, cz + dz]), color, 0.6, true);
  }
}

// ============================================================================
// STUDY 1: ZERO-SKIP MANDALA BUILD, 23 M GOLD AXIS & BAMBOO SCAFFOLDS
// ============================================================================
const buildState = { cutaway: false };

function drawAngkorMandalaBuild(a) {
  const period = 64, n = frame(a, period), t = n + a.phase;
  const cut = buildState.cutaway || (n >= 6 && n <= 15);
  const yPlain = -0.32;

  // Monotonic zero-skip phase curves across 64 turns
  const pMoat    = ease((t - 0.5) / 8.0);
  const pGold    = ease((t - 1.0) / 3.0);
  const pBuried  = t < 17 ? ease((t - 5.0) / 4.0) * (1 - ease((t - 14.0) / 3.0)) : 0;
  const pT1      = ease((t - 5.0) / 6.0);   // +3.5 m (215 x 187 m)
  const pT2      = ease((t - 9.0) / 6.0);   // +10.0 m (115 x 100 m)
  const pT3      = ease((t - 13.0) / 6.0);  // +23.0 m Bakan (75 x 75 m)
  const pCause   = ease((t - 14.0) / 7.0);  // West moat causeway + cruciform Naga avenue
  const pStairs  = clamp((t - 17.5) / 10.5, 0, 1); // 1-riser-at-a-time proud stairs!
  const pGal3    = clamp((t - 20.0) / 8.0, 0, 1);
  const pGal2    = clamp((t - 24.0) / 7.5, 0, 1);
  const pGal1    = clamp((t - 27.5) / 7.0, 0, 1);
  const pOuterTw = clamp((t - 29.0) / 8.5, 0, 1);
  const pQuincx  = clamp((t - 33.0) / 11.5, 0, 1);
  const pCarve   = clamp((t - 45.5) / 12.5, 0, 1); // Top-down carving & bamboo strike ↓
  const pAngChan = clamp((t - 57.5) / 5.5, 0, 1);  // 1546–1564 CE NE bas-relief completion

  // 1. Outer 1,500 x 1,300 m constant-head Moat collar & 4th laterite enclosure (1,025 x 800 m)
  if (pMoat > 0.01) {
    const mCol = col(a, cyan) || gray(0.45);
    const mDepth = 0.032 * pMoat;
    boxWireAndFaces(a, -0.04, yPlain - mDepth, 0, 0.88, mDepth, 0.76, mCol, col(a, cyan), 0.95, false);
    // Inner island bank (1,120 x 920 m)
    boxWireAndFaces(a, -0.02, yPlain - mDepth * 0.2, 0, 0.70, mDepth * 0.25, 0.58, col(a, jade) || gray(0.35), null, 0.8, false);
    // 4th enclosure laterite wall + West Gopura
    if (t > 12) {
      const pW4 = ease((t - 12) / 7);
      poly(a, [[-0.66, yPlain + 0.02 * pW4, -0.52], [0.62, yPlain + 0.02 * pW4, -0.52], [0.62, yPlain + 0.02 * pW4, 0.52], [-0.66, yPlain + 0.02 * pW4, 0.52]], col(a, laterite), 1.0, true);
    }
  }

  // 2. Sonnemann et al. (2015) GPR Buried Phase-1 Cross-Shaped Western Towers (demolished at turn 16!)
  if (pBuried > 0.02) {
    for (const bz of [-0.14, 0, 0.14]) {
      boxWireAndFaces(a, -0.54, yPlain, bz, 0.028, 0.055 * pBuried, 0.028, col(a, violet), col(a, violet), 1.05, false);
    }
  }

  // 3. West Moat Causeway + Cruciform Naga Avenue (-X = West facing Viṣṇu!)
  if (pCause > 0.02) {
    const cLen = 0.52 * pCause;
    boxWireAndFaces(a, -0.88 + cLen * 0.5, yPlain, 0, cLen * 0.5, 0.024, 0.036, col(a, ivory), col(a, gold), 1.0, false);
  }

  // 4. Central 3-Tier 1:2:4 Laterite + Compacted "Angkor Sand" Plinths (+3.5 -> +10.0 -> +23.0 m)
  // Scale inside central temple mountain: cx = 0.06, 1 m ≈ 0.0112 Stage units -> +23 m plinth = +0.258, +65 m = +0.728!
  const cx = 0.06;
  const h1 = 0.042 * pT1, h2 = 0.076 * pT2, h3 = 0.150 * pT3;
  const y1 = yPlain + h1, y2 = y1 + h2, y3 = y2 + h3;

  if (pT1 > 0.01) {
    boxWireAndFaces(a, cx, yPlain, 0, 0.36, h1, 0.31, col(a, laterite), col(a, sandCol), 1.05, cut);
    if (pCarve > 0.6) drawKbachPerimeter(a, cx, yPlain, 0, 0.36, h1, 0.31, col(a, gold), cut);
  }
  if (pT2 > 0.01) {
    boxWireAndFaces(a, cx + 0.02, y1, 0, 0.23, h2, 0.20, col(a, laterite), col(a, sandCol), 1.05, cut);
    if (pCarve > 0.4) drawKbachPerimeter(a, cx + 0.02, y1, 0, 0.23, h2, 0.20, col(a, gold), cut);
    // Cruciform Préah Poan 4-basin cloister between West Tier 1 & Tier 2
    if (pGal2 > 0.2) {
      boxWireAndFaces(a, cx - 0.26, y1 - 0.01, 0, 0.055, 0.028 * pGal2, 0.055, col(a, cyan), null, 0.85, cut);
    }
  }
  if (pT3 > 0.01) {
    boxWireAndFaces(a, cx + 0.04, y2, 0, 0.135, h3, 0.135, col(a, laterite), col(a, sandCol), 1.15, cut);
    if (pCarve > 0.2) drawKbachPerimeter(a, cx + 0.04, y2, 0, 0.135, h3, 0.135, col(a, gold), cut);
  }

  // Temporary inclined earth hauling ramps on East/North flanks (cleared during top-down carving!)
  const pRamp = clamp(pT2 * 1.1, 0, 1) * (1 - clamp((pCarve - 0.55) / 0.45, 0, 1));
  if (pRamp > 0.04 && a.flag('trails')) {
    const rCol = col(a, sandCol) || gray(0.4);
    poly(a, [[cx + 0.56, yPlain, -0.06], [cx + 0.175, yPlain + (y3 - yPlain) * pRamp, -0.06], [cx + 0.175, yPlain + (y3 - yPlain) * pRamp, 0.06], [cx + 0.56, yPlain, 0.06]], rCol, 0.95, true);
  }

  // 5. Trouvé's (1934) 23.0 m Central Axis Sounding & Circular Laterite Slab with 2 Beaten Gold Leaves!
  const bx = cx + 0.04;
  if (pGold > 0.01 && (cut || !a.flag('faces') || t < 18)) {
    a.ring([bx, yPlain + 0.004, 0], 0.032 * pGold, col(a, gold), 1.4);
    a.dot([bx - 0.008, yPlain + 0.006, 0], 3.4, col(a, gold), true);
    a.dot([bx + 0.008, yPlain + 0.006, 0], 3.4, col(a, gold), true);
    a.line([bx, yPlain + 0.006, 0], [bx, y3 + 0.47 * pQuincx, 0], col(a, gold), 1.35);
  }

  // 6. Proud Zero-Skip Step-by-Step Staircases (50° West stair + 70° N/S/E cliff stairs)
  if (pStairs > 0.005) {
    const stCol = col(a, ivory), lmCol = col(a, gold);
    // Tier 1 West entrance stair (8 Stage risers)
    drawProudStair(a, cx - 0.36, yPlain, 0, -1, 0, 0.055, h1, 0.032, 8, clamp(pStairs * 2.2, 0, 1), stCol, lmCol, true);
    // Tier 2 West stair (12 Stage risers)
    drawProudStair(a, cx - 0.21, y1, 0, -1, 0, 0.068, h2, 0.028, 12, clamp((pStairs - 0.18) * 2.0, 0, 1), stCol, lmCol, true);
    // Tier 3 Bakan 50° West stair (18 Stage risers = 39 surveyed steps, laid 1 step at a time!)
    const bStairP = clamp((pStairs - 0.36) / 0.64, 0, 1);
    drawProudStair(a, bx - 0.135, y2, 0, -1, 0, 0.115, h3, 0.026, 18, bStairP, stCol, lmCol, true);
    // Bakan 70° steep cliff stairs (North, East, and South if uncut)
    drawProudStair(a, bx, y2, -0.135, 0, -1, 0.058, h3, 0.022, 18, bStairP, stCol, lmCol, false);
    drawProudStair(a, bx + 0.135, y2, 0, 1, 0, 0.058, h3, 0.022, 18, bStairP, stCol, lmCol, false);
    if (!cut) drawProudStair(a, bx, y2, 0.135, 0, 1, 0.058, h3, 0.022, 18, bStairP, stCol, lmCol, false);
  }

  // 7. Three Concentric Ogival Barrel-Corbelled Galleries (3rd Bas-Relief, 2nd, 1st Bakan)
  drawOgivalGalleryRing(a, cx, y1, 0, 0.34, 0.29, 0.022, 0.032, 0.024, pGal3, 6, col(a, ivory), col(a, blue), cut);
  drawOgivalGalleryRing(a, cx + 0.02, y2, 0, 0.21, 0.18, 0.019, 0.030, 0.022, pGal2, 6, col(a, ivory), col(a, blue), cut);
  drawOgivalGalleryRing(a, bx, y3, 0, 0.118, 0.118, 0.017, 0.028, 0.020, pGal1, 6, col(a, ivory), col(a, gold), cut);

  // Highlight 1546–1564 CE King Ang Chan I completion of the 2 NE gallery bas-relief panels (K. 275 / K. 276)
  if (pAngChan > 0.02) {
    poly(a, [[cx + 0.04, y1 + 0.018, -0.312], [cx + 0.34, y1 + 0.018, -0.312], [cx + 0.362, y1 + 0.018, -0.04]], col(a, coral), 2.2, false);
  }

  // 8. 9-Tower Pañcaratha Lotus Quincunx + Bottom-Up / Top-Down Bamboo Scaffolding!
  const scCol = col(a, bamboo) || gray(0.45);
  // 4 Outer Tier-2 corner towers
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    if (cut && sz > 0) continue;
    const tx = cx + 0.02 + sx * 0.205, tz = sz * 0.175;
    drawPancarathaTower(a, tx, y2 + 0.03, tz, 0.032, 0.16, pOuterTw, 6, col(a, ivory), col(a, gold), pCarve > 0.5);
    if (a.flag('trails')) drawBambooScaffold(a, tx, y2 + 0.03, tz, 0.034, 0.165, 0.034, clamp((t - 27) / 8, 0, 1), clamp((pCarve - 0.35) / 0.5, 0, 1), scCol);
  }
  // 4 Bakan corner quincunx towers
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    if (cut && sz > 0) continue;
    const tx = bx + sx * 0.112, tz = sz * 0.112;
    const pC = clamp(pQuincx * 1.12, 0, 1);
    drawPancarathaTower(a, tx, y3 + 0.028, tz, 0.040, 0.26, pC, 6, col(a, ivory), col(a, gold), pCarve > 0.35);
    if (a.flag('trails')) drawBambooScaffold(a, tx, y3 + 0.028, tz, 0.042, 0.265, 0.042, clamp((t - 31) / 9, 0, 1), clamp((pCarve - 0.2) / 0.5, 0, 1), scCol);
  }
  // Central +42 m (+65.0 m above plain = +62.0 m above +3 m causeway) Bakan Prasat!
  drawPancarathaTower(a, bx, y3 + 0.028, 0, 0.058, 0.445, pQuincx, 6, col(a, ivory), col(a, gold), pCarve > 0.2);
  if (a.flag('trails')) {
    drawBambooScaffold(a, bx, y3 + 0.028, 0, 0.062, 0.455, 0.062, clamp((t - 31.5) / 10.5, 0, 1), clamp(pCarve / 0.55, 0, 1), scCol);
  }

  // Labels & live construction phase caption
  if (a.flag('labels')) {
    if (pGold > 0.4 && (cut || t < 17)) a.label([bx, yPlain - 0.06, 0], 'Trouvé 23 m shaft · 2 beaten gold leaves (0,0,0)');
    if (pBuried > 0.35) a.label([-0.54, yPlain + 0.09, 0], 'GPR buried Phase-1 W towers (Sonnemann 2015)');
    if (pQuincx > 0.75) a.label([bx, y3 + 0.525, 0], 'Central Pañcaratha Prasat · +65.0 m (+62 m above causeway)');
    if (pAngChan > 0.35) a.label([cx + 0.28, y1 + 0.095, -0.32], '1546–1564 CE Ang Chan I NE bas-reliefs (K. 275/276)');
  }

  const phaseTxt = t < 5
    ? 'Phase 1 · Moat excavation (1.83M m³ cut) & Trouvé’s (1934) central laterite deposit with 2 beaten gold leaves'
    : t < 17
      ? 'Phase 2 · 1:2:4 compacted Angkor-sand + laterite plinths (+3.5 → +10 → +23 m) & Phase-1 buried W towers'
      : t < 31
        ? 'Phase 3 · Zero-skip single-riser proud stairs (50° W / 70° cliff) & springline-to-ridge ogival corbel galleries'
        : t < 45.5
          ? 'Phase 4 · Bamboo scaffolds ↑ ahead of rough boss blocks across the 9-tower 20-cornered pañcaratha quincunx (+65 m)'
          : t < 57.5
            ? 'Phase 5 · Top-down in-situ carving (kbach mouldings, ~1,800 devatās, 1,200 m² reliefs) & bamboo scaffold strike ↓'
            : 'Phase 6 · 1546–1564 CE coda: King Ang Chan I completes the 2 unfinished NE bas-relief panels (Cœdès 1962) · click for cutaway';
  a.caption('Angkor Wat · ' + phaseTxt);
}

// ============================================================================
// STUDY 2: SIX-LAYER COMPOSABLE SCAN-PARITY GRAMMAR (f₆ ∘ … ∘ f₁)
// ============================================================================
const layerState = { pinned: 0 }; // 0 = auto-cycle L1..L6 across 36 turns; 1..6 = user-pinned layer

function drawAngkorFunctionLayers(a) {
  const period = 36, n = frame(a, period), t = n + a.phase;
  const lv = layerState.pinned || (1 + Math.floor(n / 6));
  const subU = layerState.pinned ? 1.0 : ease(((t % 6) + 0.35) / 3.2);
  const y0 = -0.38;

  // Close-up of the upper Bakan Sanctuary (75 x 75 m plinth -> 60 x 60 m gallery -> proud 39-riser stairs -> 5 pañcaratha towers)
  const h2 = 0.08, h3 = 0.22;
  const y2 = y0 + h2, y3 = y2 + h3;

  // L1: D₄ / Z₂ AABB 1:2:4 plinths
  boxWireAndFaces(a, 0, y0, 0, 0.56, h2, 0.52, col(a, laterite), col(a, sandCol), 1.0, false);
  boxWireAndFaces(a, 0, y2, 0, 0.32, h3, 0.32, col(a, laterite), col(a, sandCol), 1.15, false);

  // L2: Proud Zero-Skip Single-Riser Staircases (50° West + 70° N/S/E cliff stairs)
  if (lv >= 2) {
    const pS = lv === 2 ? subU : 1.0;
    drawProudStair(a, -0.32, y2, 0, -1, 0, 0.24, h3, 0.056, 20, pS, col(a, ivory), col(a, gold), true);
    drawProudStair(a, 0, y2, -0.32, 0, -1, 0.13, h3, 0.046, 20, pS, col(a, ivory), col(a, gold), false);
    drawProudStair(a, 0, y2, 0.32, 0, 1, 0.13, h3, 0.046, 20, pS, col(a, ivory), col(a, gold), false);
    drawProudStair(a, 0.32, y2, 0, 1, 0, 0.13, h3, 0.046, 20, pS, col(a, ivory), col(a, gold), false);
  }

  // L3: 7-band Khmer kbach undercut lotus base/cornice mouldings
  if (lv >= 3) {
    drawKbachPerimeter(a, 0, y0, 0, 0.56, h2, 0.52, col(a, gold), false);
    drawKbachPerimeter(a, 0, y2, 0, 0.32, h3, 0.32, col(a, gold), false);
  }

  // L4: Curved parabolic-ogival barrel-corbel gallery vaults + telescoping flaming-Naga frontons
  const galP = lv === 4 ? 0.55 + 0.45 * subU : 1.0;
  drawOgivalGalleryRing(a, 0, y3, 0, 0.285, 0.285, 0.036, 0.052, 0.044, galP, lv, col(a, ivory), col(a, blue), false);
  // Cruciform axial inner galleries connecting the 4 corner towers to the central sanctuary
  if (lv >= 4) {
    boxWireAndFaces(a, -0.14, y3, 0, 0.08, 0.052, 0.028, col(a, ivory), null, 0.8, false);
    boxWireAndFaces(a, 0.14, y3, 0, 0.08, 0.052, 0.028, col(a, ivory), null, 0.8, false);
    boxWireAndFaces(a, 0, y3, -0.14, 0.028, 0.052, 0.08, col(a, ivory), null, 0.8, false);
    boxWireAndFaces(a, 0, y3, 0.14, 0.028, 0.052, 0.08, col(a, ivory), null, 0.8, false);
  }

  // L5 & L6: 8-storey 20-cornered pañcaratha pinecone spires (□ ⊕ +₁ ⊕ +₂) + 24-rib lotus domes + L6 fluted ribs
  const twP = lv === 5 ? 0.35 + 0.65 * subU : 1.0;
  const fluted = lv >= 6;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    drawPancarathaTower(a, sx * 0.275, y3 + 0.052, sz * 0.275, 0.072, 0.36, twP, lv, col(a, ivory), col(a, gold), fluted);
  }
  drawPancarathaTower(a, 0, y3 + 0.052, 0, 0.112, 0.58, twP, lv, col(a, ivory), col(a, gold), fluted);

  if (fluted) {
    a.line([0, y0, 0], [0, y3 + 0.64, 0], col(a, gold), 1.2);
    a.dot([0, y0 + 0.01, 0], 3.4, col(a, gold), true);
  }

  if (a.flag('labels')) {
    const badge = [
      '',
      'L1 · D₄/Z₂ AABB 1:2:4 plinths (Draft 1 kernel)',
      'L2 · +f₂ proud 1-riser-at-a-time stairs & scalloped limons',
      'L3 · +f₃ 7-band undercut kbach lotus mouldings',
      'L4 · +f₄ ogival barrel-corbel vaults & flaming-Naga frontons',
      'L5 · +f₅ 20-corner pañcaratha spires (□⊕+₁⊕+₂) → circular lotus domes',
      'L6 · +f₆ fluted lotus ribs, corner aclotères & (0,y,0) gold axis',
    ][lv];
    a.label([0, 0.62, 0], badge);
  }

  const desc = [
    '',
    'L1 (f₁) · D₄ / Z₂ mandala quotient: 1:2:4 AABB terrace & tower bounding boxes (73,044 tris in WebGL2 draft)',
    'L2 (f₂∘f₁) · Proud staircases project outside plinths, laying individual stone treads + scalloped limon stringers 1 step at a time',
    'L3 (f₃∘…∘f₁) · Extrudes Nafilyan’s 7-band kbach lotus profile (padma → kani → deep antarita shadow throat → cornice)',
    'L4 (f₄∘…∘f₁) · Parabolic-ogival dry-stack corbel gallery roofs, outer half-vault verandas & 3-tier Naga frontons',
    'L5 (f₅∘…∘f₁) · 8-storey 20-cornered pañcaratha cross-plan tapering via R(u)=R₀(1−0.68u^1.44) into circular lotus domes',
    'L6 (f₆∘…∘f₁) · Full composable scan-parity stack (329,028 tris from <34 KB VBO + dFdx/dFdy relief) · click to pin/step layer',
  ][lv];
  a.caption('Angkor Wat composable grammar · ' + desc);
}

// ============================================================================
// STUDY 3: PHNOM KULEN QUARRIES, 34 KM BARGE CANAL & TWIN BARAY HYDRAULICS
// ============================================================================
function drawAngkorQuarriesAndBarays(a) {
  const period = 48, n = frame(a, period), t = n + a.phase;
  const u = (t / period) % 1;
  const drySeason = n >= 24; // Turns 0–23: Wet Monsoon Surge & Barge Haul; Turns 24–47: Dry-Season West Baray Aquifer Recharge!
  const y0 = -0.18;

  // Regional 0.1% NE -> SW tilted floodplain grid ([LOG-COMPRESSED PERIPHERY > 1 km], North = -Z, East = +X)
  const yAt = (x, z) => y0 + 0.09 * (0.45 * x - 0.65 * z);
  for (let g = -3; g <= 3; g++) {
    const s = g * 0.27;
    a.line([-0.86, yAt(-0.86, s), s], [0.86, yAt(0.86, s), s], gray(0.14), 0.6);
    a.line([s, yAt(s, -0.82), -0.82], [s, yAt(s, 0.82), 0.82], gray(0.14), 0.6);
  }

  // 1. NE (+X, -Z): SE Phnom Kulen Stepped Sandstone Quarry Benches (O Thmor Dap, +34 km NE)
  const kx = 0.62, kz = -0.64, ky = yAt(kx, kz);
  for (let b = 0; b < 4; b++) {
    const r = 0.20 - b * 0.038;
    boxWireAndFaces(a, kx, ky + b * 0.036, kz, r, 0.036, r * 0.72, col(a, gold), col(a, sandCol), 1.0, false);
  }

  // 2. East Baray (7.5 x 1.8 km, cx = 0.44, cz = -0.22) + Central East Mebon Temple Island
  const ebx = 0.44, ebz = -0.22, eby = yAt(ebx, ebz);
  boxWireAndFaces(a, ebx, eby, ebz, 0.25, 0.018, 0.085, col(a, blue), drySeason ? null : col(a, cyan), 1.05, false);
  boxWireAndFaces(a, ebx, eby + 0.018, ebz, 0.024, 0.032, 0.024, col(a, laterite), col(a, gold), 0.9, false);

  // 3. West Baray (7.8 x 2.1 km, ~50M m³ live reservoir, cx = -0.52, cz = -0.24) + West Mebon
  const wbx = -0.52, wbz = -0.24, wby = yAt(wbx, wbz);
  boxWireAndFaces(a, wbx, wby, wbz, 0.27, 0.026, 0.105, col(a, cyan), col(a, cyan), 1.25, false);
  boxWireAndFaces(a, wbx, wby + 0.026, wbz, 0.022, 0.024, 0.022, col(a, ivory), col(a, gold), 0.9, false);

  // 4. Eastern As/Sr Laterite Borrow Pits -> Flooded Trapeang Ponds (cx = 0.56, cz = 0.16..0.38)
  for (const [lx, lz] of [[0.56, 0.14], [0.64, 0.28], [0.50, 0.34]]) {
    const ly = yAt(lx, lz);
    boxWireAndFaces(a, lx, ly - 0.018, lz, 0.048, 0.020, 0.036, col(a, laterite), col(a, drySeason ? laterite : cyan), 1.0, false);
  }

  // 5. Center (cx = -0.02, cz = 0.16): 1:1 Angkor Wat 1,500 x 1,300 m Moat + 5-Tower Quincunx
  const ax = -0.02, az = 0.16, ay = yAt(ax, az);
  boxWireAndFaces(a, ax, ay - 0.016, az, 0.23, 0.020, 0.19, col(a, cyan), col(a, cyan), 1.35, false);
  boxWireAndFaces(a, ax + 0.01, ay + 0.004, az, 0.14, 0.022, 0.115, col(a, laterite), col(a, sandCol), 0.95, false);
  boxWireAndFaces(a, ax + 0.02, ay + 0.026, az, 0.075, 0.045, 0.075, col(a, ivory), col(a, gold), 1.05, false);
  // Central + 4 corner quincunx spires
  drawPancarathaTower(a, ax + 0.02, ay + 0.071, az, 0.028, 0.14, 1, 5, col(a, ivory), col(a, gold), false);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    drawPancarathaTower(a, ax + 0.02 + sx * 0.052, ay + 0.071, az + sz * 0.052, 0.016, 0.08, 1, 5, col(a, ivory), col(a, gold), false);
  }
  // West causeway across moat
  a.line([ax - 0.23, ay + 0.008, az], [ax - 0.055, ay + 0.008, az], col(a, gold), 1.6);

  // 6. 8 Southern Rectilinear Coiled LiDAR Sand Spirals (Evans & Fletcher 2015, immediately south of moat!)
  for (let sp = 0; sp < 8; sp++) {
    const sx = ax - 0.20 + sp * 0.057, sz = az + 0.255, sy = yAt(sx, sz);
    poly(a, [
      [sx - 0.020, sy, sz - 0.028], [sx + 0.020, sy, sz - 0.028],
      [sx + 0.020, sy, sz + 0.028], [sx - 0.020, sy, sz + 0.028],
      [sx - 0.020, sy, sz - 0.012], [sx + 0.008, sy, sz - 0.012],
      [sx + 0.008, sy, sz + 0.012], [sx - 0.008, sy, sz + 0.012],
    ], col(a, jade) || gray(0.45), 0.78, false);
  }

  // 7. 34–35 km Excavated Barge Canal -> Siem Reap River -> NE Moat Feeder Inlet -> SW Tonlé Sap Disposal Canal!
  const canalPath = [
    [kx - 0.08, ky + 0.01, kz + 0.10],
    [0.54, yAt(0.54, -0.44), -0.44],
    [0.21, yAt(0.21, -0.32), -0.32], // NW of East Baray into canalized Siem Reap River
    [0.21, yAt(0.21, -0.02), -0.02], // NE Moat Feeder Inlet!
    [ax + 0.21, ay + 0.006, az - 0.17],
  ];
  poly(a, canalPath, col(a, cyan), 1.75, false);

  // Gliding bamboo stone-raft barges carrying Phnom Kulen sandstone blocks down the 34 km canal!
  for (let b = 0; b < 4; b++) {
    const s = ((u * 3 + b * 0.25) % 1) * (canalPath.length - 1);
    const idx = Math.min(canalPath.length - 2, Math.floor(s));
    const bp = lerp3(canalPath[idx], canalPath[idx + 1], s - idx);
    a.dot(bp, 3.3, col(a, gold), true);
  }

  // SW Tonlé Sap Disposal Canal (active surge relief in wet season!)
  const disposalPath = [
    [ax - 0.21, ay + 0.004, az + 0.17],
    [-0.44, yAt(-0.44, 0.50), 0.50],
    [-0.64, yAt(-0.64, 0.74), 0.74],
  ];
  poly(a, disposalPath, col(a, drySeason ? blue : cyan), drySeason ? 0.95 : 1.85, false);
  if (!drySeason) {
    for (let k = 0; k < 3; k++) {
      const f = ((u * 4 + k / 3) % 1);
      const dp = f < 0.5 ? lerp3(disposalPath[0], disposalPath[1], f * 2) : lerp3(disposalPath[1], disposalPath[2], (f - 0.5) * 2);
      a.dot(dp, 2.7, col(a, cyan), true);
    }
  }

  // Dry-season phreatic aquifer recharge streamlines from West Baray (50M m³) -> Angkor Wat Moat!
  if (drySeason || a.flag('trails')) {
    for (const dz of [-0.06, 0.0, 0.06]) {
      const p0 = [wbx + 0.16, wby - 0.005, wbz + 0.10 + dz];
      const p1 = [ax - 0.22, ay - 0.005, az - 0.04 + dz];
      a.line(p0, p1, col(a, drySeason ? cyan : blue) || gray(0.35), drySeason ? 1.35 : 0.75);
      if (drySeason) a.dot(lerp3(p0, p1, (u * 3 + dz * 4 + 1) % 1), 2.8, col(a, cyan), true);
    }
  }

  if (a.flag('labels')) {
    a.label([kx + 0.06, ky + 0.22, kz], 'Phnom Kulen quarries (+34 km NE · 5–10M blocks)');
    a.label([ebx + 0.14, eby + 0.09, ebz], 'East Baray (7.5×1.8 km)');
    a.label([wbx - 0.12, wby + 0.16, wbz - 0.08], 'West Baray (7.8×2.1 km · 50M m³)');
    a.label([0.64, yAt(0.64, 0.28) - 0.03, 0.30], 'As/Sr laterite pits → trapeangs');
    a.label([ax + 0.02, ay + 0.31, az - 0.02], 'Angkor Wat · 190 m moat (1:1)');
    a.label([ax + 0.10, yAt(ax, az + 0.38) - 0.06, az + 0.38], '8 LiDAR coiled sand spirals');
    a.label([-0.64, yAt(-0.64, 0.78) - 0.04, 0.78], 'SW Tonlé Sap disposal canal');
  }

  a.caption(drySeason
    ? 'Dry-season hydraulic regime (Kummu 2009) · West Baray (50M m³) recharges the shallow aquifer, holding moat head steady to preserve Angkor-sand matric suction'
    : 'Wet-monsoon & quarry-haul regime (Uchida & Shimoda 2013; Fletcher et al. 2015) · 34 km Kulen canal barges → NE moat inlet → SW Tonlé Sap surge relief [log periphery >1 km]');
}

// ============================================================================
// STUDY 4: OGIVAL CORBEL HALF-VAULT BUTTRESS & ANGKOR-SAND SUCTION MECHANICS
// ============================================================================
const mechState = { pinned: 0 }; // 0 = auto-cycle 4 regimes across 48 turns; 1..4 = user-pinned regime

function drawAngkorMechanics(a) {
  const period = 48, n = frame(a, period), t = n + a.phase;
  const reg = mechState.pinned || (1 + Math.floor(n / 12));
  const pulse = mechState.pinned ? 0.88 : ease(((t % 12) + 0.4) / 4.8);
  const yBase = -0.34;

  // Ground / alluvial floodplain datum (q_u ≈ 1.1–2.2 MPa)
  a.line([-0.88, yBase, 0], [0.88, yBase, 0], gray(0.32), 1.0);

  // --------------------------------------------------------------------------
  // LEFT PANEL (x = -0.44): 2.45 m Outer Gallery Dry-Stack Ogival Corbel + Half-Vault Flying Buttress
  // --------------------------------------------------------------------------
  const gx = -0.44, zD = 0.15;
  const collapseHalfVault = reg === 3 ? pulse : 0;
  const voussoirKick = reg === 4 ? pulse : 0;
  const pierTilt = collapseHalfVault * 0.055 + voussoirKick * 0.115;

  // Inner thick gallery wall (right of nave, x = gx + 0.16)
  boxWireAndFaces(a, gx + 0.16, yBase, 0, 0.036, 0.32, zD, col(a, ivory), col(a, blue), 1.0, false);

  // Slender 0.45 m outer gallery pier (left of nave, x = gx - 0.16, tilts outward in Regimes 3 & 4!)
  const pBot = [gx - 0.16, yBase, 0], pTop = [gx - 0.16 - pierTilt, yBase + 0.32, 0];
  for (const zz of [-zD, zD]) {
    a.line([pBot[0] - 0.022, yBase, zz], [pTop[0] - 0.022, pTop[1], zz], col(a, reg >= 3 ? coral : ivory), 1.35);
    a.line([pBot[0] + 0.022, yBase, zz], [pTop[0] + 0.022, pTop[1], zz], col(a, reg >= 3 ? coral : ivory), 1.35);
  }
  boxWireAndFaces(a, gx - 0.16 - pierTilt * 0.5, yBase, 0, 0.024, 0.32, zD, col(a, reg >= 3 ? coral : ivory), null, 0.85, false);

  // Outer Veranda Colonnade (60+ columns at x = gx - 0.36) + Half-Corbel Flying-Buttress Roof!
  const settleY = collapseHalfVault * 0.065;
  boxWireAndFaces(a, gx - 0.36, yBase - settleY, 0, 0.018, 0.21, zD, col(a, reg === 3 ? coral : ivory), null, 1.0, false);
  if (reg !== 4) {
    // Inclined half-vault veranda struts bracing the slender outer pier at y = yBase + 0.29!
    const hCol = col(a, reg === 3 ? coral : jade);
    for (const zz of [-zD, 0, zD]) {
      a.line([gx - 0.36, yBase + 0.21 - settleY, zz], [pTop[0] - 0.02, yBase + 0.29 - settleY * 0.6, zz], hCol, reg === 3 ? 1.0 : 1.75);
    }
  }

  // Main 2.45 m Nave Vault: 8 horizontally-bedded overlapping corbel courses (Regimes 1–3) vs Radial Voussoir Arch (Regime 4)
  if (reg < 4) {
    const nC = 7;
    for (let c = 0; c < nC; c++) {
      const u = (c + 1) / nC;
      const yy = yBase + 0.32 + c * 0.036;
      const dx = 0.145 * (1 - Math.pow(u, 0.85));
      const drop = (collapseHalfVault > 0.25 && c >= 4) ? (collapseHalfVault - 0.25) * 0.09 * (c - 3) : 0;
      const cCol = col(a, drop > 0.005 ? coral : ivory);
      boxWireAndFaces(a, gx - dx - pierTilt * (1 - u * 0.3), yy - drop, 0, 0.036, 0.030, zD * 0.92, cCol, col(a, gold), 0.9, false);
      boxWireAndFaces(a, gx + dx, yy - drop * 0.4, 0, 0.036, 0.030, zD * 0.92, cCol, col(a, gold), 0.9, false);
    }
  } else {
    // Counterfactual radial wedge voussoirs exerting 31.5 kN/m horizontal thrust!
    const segs = 10;
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI, a1 = ((s + 1) / segs) * Math.PI;
      const rM = 0.16 + voussoirKick * 0.04;
      const drop = Math.sin(a0) * voussoirKick * 0.09;
      const p0 = [gx - Math.cos(a0) * rM, yBase + 0.32 + Math.sin(a0) * 0.16 - drop, 0];
      const p1 = [gx - Math.cos(a1) * rM, yBase + 0.32 + Math.sin(a1) * 0.16 - drop, 0];
      a.line(p0, p1, col(a, coral), 2.1);
    }
  }

  // Heyman compressive thrust-line trajectory through outer pier
  const thrustExit = reg === 1 || reg === 2
    ? [gx - 0.165, yBase, 0] // Clamped safely inside pier middle third by half-vault buttress!
    : [gx - 0.23 - voussoirKick * 0.08, yBase, 0]; // Exits pier toe -> overturning!
  poly(a, [[gx, yBase + 0.56, 0], [pTop[0], yBase + 0.31, 0], thrustExit], col(a, reg <= 2 ? jade : coral), 1.9, false);
  a.dot(thrustExit, 3.6, col(a, reg <= 2 ? jade : coral), true);

  // --------------------------------------------------------------------------
  // RIGHT PANEL (x = +0.42): 13 m Bakan Laterite Wall + "Angkor Sand" Core + Hollow 42 m Central Prasat
  // --------------------------------------------------------------------------
  const rx = 0.42;
  const satBlowout = reg === 2 ? pulse : 0;

  // Compacted "Angkor sand" fill block (SPT N = 100–200 unsaturated vs 10-min submerged slaking in Regime 2!)
  const sandH = 0.28 * (1 - satBlowout * 0.10);
  boxWireAndFaces(a, rx + 0.06, yBase, 0, 0.24, sandH, zD, col(a, reg === 2 ? cyan : sandCol), col(a, reg === 2 ? cyan : sandCol), 0.95, false);

  // Rising undrained water table inside sand core during Regime 2 monsoon blowout
  const wtY = yBase + (reg === 2 ? sandH * (0.25 + 0.72 * satBlowout) : 0.025);
  a.line([rx - 0.22, wtY, zD + 0.02], [rx + 0.30, wtY, zD + 0.02], col(a, cyan), 1.65);

  // 6 stepped As/Sr laterite retaining-wall courses on West face (bulge & slide outward at SF = 0.57x in Regime 2!)
  for (let k = 0; k < 6; k++) {
    const u = k / 6;
    const slip = satBlowout * 0.11 * Math.sin((1 - u) * Math.PI * 0.85);
    const lCol = col(a, reg === 2 && k < 4 ? coral : laterite);
    boxWireAndFaces(a, rx - 0.19 - slip, yBase + k * 0.046, 0, 0.036, 0.044, zD, lCol, lCol, 1.05, false);
  }
  if (reg === 2) {
    // Hydrostatic + buoyant sand active thrust arrows (1,065.8 kN/m > 603.3 kN/m!)
    for (let k = 0; k < 3; k++) {
      const ay = yBase + 0.04 + k * 0.07;
      a.line([rx - 0.04, ay, 0], [rx - 0.26 - satBlowout * 0.08, ay, 0], col(a, coral), 1.8);
    }
  }

  // Hollow 42 m Ogival Central Prasat above Bakan (0.201–0.269 MPa on 1.1–2.2 MPa alluvium, SF 5.5–11x)
  const tiltTower = satBlowout * 0.04;
  drawPancarathaTower(a, rx + 0.08 - tiltTower, yBase + sandH, 0, 0.115, 0.44, 1, 5, col(a, ivory), col(a, gold), true);
  // Hollow interior ogival chimney cavity dashed spine
  poly(a, [
    [rx + 0.03 - tiltTower, yBase + sandH, 0],
    [rx + 0.08 - tiltTower, yBase + sandH + 0.34, 0],
    [rx + 0.13 - tiltTower, yBase + sandH, 0],
  ], col(a, jade), 1.25, false);

  if (a.flag('labels')) {
    a.label([gx - 0.12, 0.44, 0], reg === 4 ? 'Radial arch H = 31.5 kN/m (SF 0.18×)' : reg === 3 ? '1947 S. Gallery settlement (SF 0.82×)' : 'Half-vault buttress (SF > 2.8× vs 1.17×)');
    a.label([rx + 0.16, 0.44, 0], reg === 2 ? '10-min submerged slaking · 1,066 kN/m (SF 0.57×)' : 'Unsat. Angkor sand z₀=11.7 m (SF > 10×) · 0.20 MPa');
  }

  const cap = [
    '',
    'Regime 1 · Intact equilibrium: constant-head moat keeps Angkor sand unsaturated (z₀ = 11.67 m, P = 4.3 kN/m, SF > 10×); outer half-vault veranda buttresses the 4.93 kN/m corbel pinch (SF > 2.8×); hollow 42 m spire bears at 0.20 MPa',
    'Regime 2 · Undrained monsoon saturation (Iwasaki 2026 / 1943 Baphuon blowout): submerged Angkor sand loses matric suction in ~10 min, spiking wall thrust 247× to 1,065.8 kN/m > 603.3 kN/m friction (SF = 0.57×)',
    'Regime 3 · 1947 Southern Gallery collapse: outer column settlement unloads the half-vault flying buttress, dropping slender 0.45 m pier stability from SF = 1.17× to 0.82× as the thrust line exits the pier toe',
    'Regime 4 · Counterfactual true radial voussoir arch: wedge voussoirs exert 31.5 kN/m lateral thrust (6.4× higher than horizontal Khmer corbels), instantly overturning unbuttressed gallery piers (SF = 0.18×) · click to cycle',
  ][reg];
  a.caption(cap);
}

// ============================================================================
// CATALOG EXPORT (4 NATIVE 3D STAGE STUDIES WITH DEEP-LINKS TO ALL DRAFTS & THREAD)
// ============================================================================

export const GRP_ANGKOR = 'Angkor Wat · Mandala, hydraulics and dry-stack mechanics';
const SRC_ANGKOR = 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/angkor-wat-mandala-hydraulics-and-mechanics.md';

function draftHref(file, query, id) {
  const sep = query ? '&' : '';
  return '/dao/drafts/' + file + '?' + (query || '') + sep + 'from=' + id;
}

function makeAngkor(id, title, period, previewTurn, source, draftFile, draftQuery, draftLabel, details, draw, extra = {}) {
  return {
    id,
    title,
    group: GRP_ANGKOR,
    period,
    previewTurn,
    turnMs: 740,
    day: 10,
    style: '3d',
    source,
    sourceUrl: SRC_ANGKOR,
    draftUrl: draftHref(draftFile, draftQuery, id),
    draftLabel,
    details,
    wordAt: turn => (((turn % period) + period) % period).toString(2).padStart(6, '0'),
    draw,
    ...extra,
  };
}

export const studies = [
  makeAngkor(
    'angkor-wat-mandala-build',
    'Angkor Wat · Zero-skip mandala build, 23 m gold axis and bamboo scaffolds',
    64,
    46,
    'Nafilyan (1969) · Glaize (1944) · Trouvé, BEFEO 35:483 (1935) · Dumarçay (2003) · Cœdès, JA 250:235 (1962)',
    'angkor_wat_complete.html',
    'view=2',
    'WebGL2 Draft · angkor_wat_complete.html (v1 / v2 / v3)',
    'Builds Angkor Wat monotonically across 64 turns with zero skipped steps: outer 1,500 × 1,300 m moat cut (1.83M m³ silty sand) and Trouvé’s (1934) central (0,0,0) laterite foundation deposit with two beaten gold leaves (turns 0–5); near-1:2:4 compacted Angkor-sand and As/Sr laterite plinths (+3.5 → +10.0 → +23.0 m) plus Sonnemann’s (2015) GPR buried Phase-1 western cross-towers (turns 5–17); single-riser-at-a-time proud staircases (50° West vs. 70° N/S/E cliff stairs) and springline-to-ridge ogival corbelled galleries (turns 17–31); bottom-up lashed bamboo scaffolding climbing ahead of the nine-tower 20-cornered pañcaratha quincunx to +65.0 m above plain (+62.0 m above the +3 m causeway, turns 31–45); top-down in-situ carving and bamboo scaffold strike (turns 45–57); and King Ang Chan I’s 1546–1564 CE completion of the two NE bas-relief panels (K. 275 / K. 276, turns 58–63). Click stage to toggle E–W axial cutaway; open the linked WebGL2 draft header to switch across Draft 1 (angkor_wat_v1_mandala_kernel.html), Draft 2 (angkor_wat_v2_composable_layers.html), Draft 3 (angkor_wat_complete.html), and the verbatim working thread.',
    drawAngkorMandalaBuild,
    { onClick() { buildState.cutaway = !buildState.cutaway; return true; } }
  ),
  makeAngkor(
    'angkor-wat-function-layers',
    'Angkor Wat · Six-layer composable scan-parity stack (f₆ ∘ … ∘ f₁)',
    36,
    32,
    'Nafilyan, Mémoires archéologiques IV (1969) · Dumarçay (1988, 2003) · Victor (2011)',
    'angkor_wat_complete.html',
    'view=3&layer=6',
    'WebGL2 Draft · angkor_wat_complete.html (L1–L6 Stack)',
    'Steps live through the six composable geometric operators M(t) = (f₆ ∘ f₅ ∘ f₄ ∘ f₃ ∘ f₂ ∘ f₁)(t) bridging Draft 1’s single-cube quotient (angkor_wat_v1_mandala_kernel.html) through Draft 2 (angkor_wat_v2_composable_layers.html) to Draft 3’s 329,028-triangle engine (angkor_wat_complete.html): L1 D₄/Z₂ 1:2:4 AABB plinth quotient; L2 proud single-riser staircases with scalloped limon stringer cheeks; L3 Nafilyan’s 7-band undercut kbach lotus base/cornice mouldings; L4 parabolic-ogival barrel-corbel vaults and telescoping flaming-Naga frontons; L5 8-storey 20-cornered pañcaratha redented spires (□ ⊕ +₁ ⊕ +₂) tapering via R(u) = R₀(1 − 0.68 u^1.44) into circular lotus-bud domes; and L6 fluted lotus roof ribs, corner aclotères, and the central (0,y,0) gold axis. Click stage to pin or step individual layers.',
    drawAngkorFunctionLayers,
    { onClick() { layerState.pinned = (layerState.pinned + 1) % 7; return true; } }
  ),
  makeAngkor(
    'angkor-wat-quarries-and-barays',
    'Angkor Wat · Phnom Kulen quarries, 34 km canal and twin Baray hydraulic engine',
    48,
    18,
    'Uchida & Shimoda, J. Archaeol. Sci. 40:1158 (2013) · Kummu (2009) · Evans & Fletcher, Antiquity 89:1402 (2015)',
    'angkor_wat_complete.html',
    'view=0',
    'WebGL2 Draft · angkor_wat_complete.html (View 0 · Quarries & Barays)',
    'North-up regional hydraulic coupling across Angkor’s 0.1% NE → SW floodplain slope (1:1 temple-and-moat core inside a log-compressed regional collar > 1 km): 5–10 million feldspathic arenite blocks (~0.85–1.35 Mt) travel on bamboo barges from SE Phnom Kulen’s stepped quarry benches (O Thmor Dap) down the 34–35 km excavated canal past the East Baray (7.5 × 1.8 km) and canalized Siem Reap River into Angkor Wat’s NE moat feeder inlet, while eastern As/Sr laterite borrow pits flood into trapeang ponds. Alternates between Wet-Monsoon surge relief out the SW Tonlé Sap disposal canal (beside the 8 southern coiled LiDAR sand spirals) and Dry-Season aquifer recharge from the 50M m³ West Baray (7.8 × 2.1 km) stabilizing foundation groundwater head.',
    drawAngkorQuarriesAndBarays
  ),
  makeAngkor(
    'angkor-wat-corbel-and-sand-mechanics',
    'Angkor Wat · Ogival corbel half-vault buttress and Angkor-sand suction mechanics',
    48,
    8,
    'Iwasaki (2023, 2026) · Svamivastu & Maleesee (2025) · Chandran, Prasad & Menon (2006) · Heyman (1995)',
    'angkor_wat_complete.html',
    'view=4&mode=1&cut=1',
    'WebGL2 Draft · angkor_wat_complete.html (5 Limit-State Regimes)',
    'Paired 3D limit-state structural cutaway of the 2.45 m outer gallery vault (left) and 13 m Bakan laterite-confined sand core + hollow 42 m central prasat (right) across four verified regimes: (1) Constant-head unsaturated Angkor sand (SPT N = 100–200, Rankine tension-crack depth z₀ = 11.67 m, P_unsat = 4.25 kN/m, SF > 10×; hollow spire bearing 0.201–0.269 MPa, SF 5.5–11×) paired with the outer half-corbel veranda roof acting as a continuous stone flying buttress (lifting pier stability from SF = 1.17× to > 2.8×); (2) Undrained monsoon saturation destroying matric suction in ~10 minutes (P_sat = 1,065.8 kN/m > 603.3 kN/m, SF = 0.57× retaining-wall blowout, 1943 Baphuon analogue); (3) 1947 Southern Gallery collapse when outer column settlement unloads the half-vault buttress (SF → 0.82×); and (4) Counterfactual radial voussoir arch exerting 31.5 kN/m lateral thrust (SF = 0.18×). Click stage to cycle regimes.',
    drawAngkorMechanics,
    { onClick() { mechState.pinned = (mechState.pinned + 1) % 5; return true; } }
  ),
];
