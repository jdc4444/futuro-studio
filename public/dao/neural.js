// Native 3D Dao studies for cortical carry compression, laughter discharge,
// and stereotactic 3T TOF MRA laugh-vs-goosebumps (frisson) bifurcation.
import { MRA_GEOM } from './mra-geom.js';

const tau = 2 * Math.PI;
const gold = '#d89a43', blue = '#518bdc', jade = '#58a882';
const cyan = '#38bdf8', coral = '#e06377', violet = '#9673d4';
const gray = alpha => 'rgba(127,127,127,' + alpha.toFixed(3) + ')';

const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (p, s) => [p[0] * s, p[1] * s, p[2] * s];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const unit = p => mul(p, 1 / (Math.hypot(p[0], p[1], p[2]) || 1));

const cubeCorners = Array.from({ length: 8 }, (_, i) => [
  (i & 4 ? 1 : -1),
  (i & 2 ? 1 : -1),
  (i & 1 ? 1 : -1),
]);
const cubeEdges = [];
for (let i = 0; i < 8; i++) {
  for (let j = i + 1; j < 8; j++) {
    const d = i ^ j;
    if (d === 1 || d === 2 || d === 4) cubeEdges.push([i, j]);
  }
}

function drawWireCube(a, center, radius, edgeColor, width = 0.85) {
  const pts = cubeCorners.map(c => add(center, mul(c, radius)));
  for (const [i, j] of cubeEdges) a.line(pts[i], pts[j], edgeColor, width);
  return pts;
}

function ring3D(a, center, radius, plane, color, width = 1, segs = 40) {
  for (let i = 0; i < segs; i++) {
    const u = (tau * i) / segs, v = (tau * (i + 1)) / segs;
    const cu = Math.cos(u) * radius, su = Math.sin(u) * radius;
    const cv = Math.cos(v) * radius, sv = Math.sin(v) * radius;
    const p0 = plane === 'xz' ? [cu, 0, su] : plane === 'yz' ? [0, cu, su] : [cu, su, 0];
    const p1 = plane === 'xz' ? [cv, 0, sv] : plane === 'yz' ? [0, cv, sv] : [cv, sv, 0];
    a.line(add(center, p0), add(center, p1), color, width);
  }
}

// ---------------------------------------------------------------------------
// Study 1: Cortical compression and the carry laugh
// Turns 0..11:  Single spiking neuron ({0,1}^3 integrate-and-fire 0 -> 1 carry,
//               dumping local membrane excess immediately back to 0 at threshold).
// Turns 12..23: Macro cortical bisociation (two distant 6-node semantic clusters
//               zip into 1 shared invariant -> dopamine cliff + ~5 Hz PAG laugh vent).
// ---------------------------------------------------------------------------
const carryInteractive = { flash: 0, lastMs: 0 };

const dendrites = Array.from({ length: 6 }, (_, k) => {
  const ang = (tau * k) / 6 + 0.35;
  const z = (k % 2 ? 0.24 : -0.24);
  return [-0.66 + Math.cos(ang) * 0.42, 0.14 + Math.sin(ang) * 0.38, z];
});

const clusterOffsets = Array.from({ length: 6 }, (_, k) => {
  const phi = (tau * k) / 6;
  const y = k % 2 ? 0.19 : -0.19;
  return [Math.cos(phi) * 0.24, y, Math.sin(phi) * 0.24];
});

function tickCarryFlash() {
  const now = performance.now();
  const dt = carryInteractive.lastMs ? Math.min(0.05, (now - carryInteractive.lastMs) * 0.001) : 0.016;
  carryInteractive.lastMs = now;
  if (carryInteractive.flash > 0.002) carryInteractive.flash *= Math.exp(-3.8 * dt);
  else carryInteractive.flash = 0;
}

function drawCorticalCarry(a, neuronOnly = false) {
  tickCarryFlash();
  const period = neuronOnly ? 12 : 24;
  const turn = ((a.turn % period) + period) % period;
  const ph = a.phase;
  const col = c => (a.flag('color') ? c : null);
  const boost = carryInteractive.flash;

  if (turn < 12) {
    // Act I: Single spiking neuron = "nothing past measure" (Meden agan) 0 -> 1 carry
    const cycle = Math.floor(turn / 4); // 0, 1, 2 -> downstream count 0 -> 1 -> 2 -> 3
    const step = turn % 4;              // 0, 1, 2 = integrate; 3 = threshold carry + reset to 0!
    const firing = step === 3;
    const vMem = firing
      ? Math.max(0, 1 - ease(ph * 2.6))
      : ((step + ease(ph * 0.85)) / 3) * 0.96;
    const regCount = cycle + (firing && ph > 0.42 ? 1 : 0) + (boost > 0.3 ? 1 : 0);

    const soma = [-0.64, 0.14, 0];
    const nextReg = [0.66, 0.14, 0];

    // Left: Local {0,1}^3 soma integration cube & Meden agan threshold ring
    drawWireCube(a, soma, 0.27, gray(0.26), 0.8);
    ring3D(a, soma, 0.29, 'xy', col(coral) || gray(0.65), 1.15); // V_th = 1.0 threshold boundary
    if (vMem > 0.03) {
      ring3D(a, soma, 0.05 + 0.24 * Math.min(1, vMem + boost * 0.3), 'xy', col(firing ? gold : blue), 1.8);
    }

    // 6 dendritic branches delivering synaptic packets
    for (let k = 0; k < dendrites.length; k++) {
      const tip = dendrites[k];
      a.line(tip, soma, gray(0.32), 0.9);
      a.dot(tip, 2.2, col(blue), (k + step) % 2 === 0);
      if (!firing && k % 3 === step) {
        const pkt = mix(tip, soma, ease(ph));
        a.dot(pkt, 4.2, col(gold), true);
      }
    }

    // Soma core: fills with charge, then empties cleanly to hollow ○ on carry!
    const somaFilled = (!firing && vMem > 0.15) || (firing && ph < 0.18);
    a.dot(soma, 4.5 + 5.5 * vMem + boost * 4, col(firing ? gold : blue), somaFilled);
    if (a.flag('labels')) {
      a.label([-0.64, 0.52, 0], firing ? 'carry → reset ○' : 'V_m ' + Math.round(vMem * 100) + '%');
    }

    // 3D Myelinated axon with 5 Nodes of Ranvier bridging soma -> next-scale register
    const nodesX = [-0.36, -0.18, 0.0, 0.18, 0.36];
    a.line([-0.37, 0.14, 0], [0.38, 0.14, 0], gray(0.45), 1.3);
    for (const nx of nodesX) a.dot([nx, 0.14, 0], 2.1, gray(0.6), false);

    if (firing || boost > 0.08) {
      const s = firing ? ease(ph) : 1 - boost;
      const pulsePos = [-0.36 + s * 0.74, 0.14, 0];
      a.dot(pulsePos, 6.8, col(gold), true);
      ring3D(a, pulsePos, 0.09 + 0.05 * Math.sin(s * Math.PI), 'yz', col(gold), 1.4, 24);
    }

    // Right: Downstream 2x-scale {0,1}^3 carry register cube
    const regPts = drawWireCube(a, nextReg, 0.32, gray(0.34), 0.95);
    for (let i = 0; i < 8; i++) {
      const active = i <= (regCount % 8) && i > 0;
      const current = i === (regCount % 8);
      a.dot(regPts[i], current ? 5.6 : 3.0, current ? col(jade) : active ? col(gold) : null, active || i === 0);
    }
    if (a.flag('labels')) {
      const bits = (regCount % 8).toString(2).padStart(3, '0');
      a.label([0.66, 0.56, 0], 'next scale · ' + bits);
    }

    // Bottom: 3D Action-potential oscilloscope trace (x in [-0.95, +0.95], y around -0.58)
    if (a.flag('trails')) {
      a.line([-0.95, -0.44, 0], [0.95, -0.44, 0], col(coral) || gray(0.3), 0.75); // threshold line
      a.line([-0.95, -0.68, 0], [0.95, -0.68, 0], gray(0.22), 0.75);              // resting 0 line
      const N = 56;
      const uNow = (turn + ph) / 12;
      let prev = null;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const cycU = (u * 3) % 1;
        let yVal;
        if (cycU < 0.74) yVal = (cycU / 0.74) * 0.23;
        else if (cycU < 0.82) yVal = 0.23 + ((cycU - 0.74) / 0.08) * 0.20;
        else if (cycU < 0.90) yVal = 0.43 - ((cycU - 0.82) / 0.08) * 0.48;
        else yVal = -0.05 + ((cycU - 0.90) / 0.10) * 0.05;
        const p = [-0.95 + u * 1.9, -0.68 + (u <= uNow ? yVal : 0), 0];
        if (prev) a.line(prev, p, u <= uNow ? col(gold) || null : gray(0.2), u <= uNow ? 1.5 : 0.8);
        prev = p;
      }
    }

    a.caption(firing
      ? 'threshold reached · fire 1 to the next scale and empty local potential back to ○'
      : 'integrate-and-fire · synaptic inputs accumulate toward the Mēden agan threshold (' + (step + 1) + ' / 3)');
    return;
  }

  // Act II (turns 12..23): Macro Cortical Bisociation (12 -> 1 collapse) & ~5 Hz PAG Laugh Vent
  const u = (turn - 12 + ph) / 12; // 0..1 across Act II
  const punch = u >= 4 / 12;       // Turn 16 = Bisociation cliff!
  const dt = punch ? (u - 4 / 12) / (8 / 12) : 0; // 0..1 after punchline
  const zip = punch ? ease(dt / 0.16) : 0;
  const spread = 0.68 * (1 - zip);
  const spin = (turn + ph) * 0.45;

  const leftCtr = [-spread, 0.24, 0];
  const rightCtr = [spread, 0.24, 0];

  const leftNodes = [];
  const rightNodes = [];
  for (let k = 0; k < 6; k++) {
    const off = clusterOffsets[k];
    const c = Math.cos(spin + k * 0.2), s = Math.sin(spin + k * 0.2);
    const rotA = [off[0] * c + off[2] * s, off[1], -off[0] * s + off[2] * c];
    const rotB = [off[0] * c - off[2] * s, -off[1], off[0] * s + off[2] * c];
    leftNodes.push(add(leftCtr, mul(rotA, 1 - 0.78 * zip)));
    rightNodes.push(add(rightCtr, mul(rotB, 1 - 0.78 * zip)));
  }

  // Intra-cluster & cross-cluster tension edges before compression collapse
  if (zip < 0.96) {
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) {
        a.line(leftNodes[i], leftNodes[j], col(blue) || gray(0.35), 0.85);
        a.line(rightNodes[i], rightNodes[j], col(violet) || gray(0.35), 0.85);
      }
      if (a.flag('trails') && i % 2 === 0) {
        a.line(leftNodes[i], rightNodes[(i + 3) % 6], gray(0.18 * (1 - zip)), 0.7);
      }
      a.dot(leftNodes[i], 3.1 * (1 - 0.5 * zip), col(blue), true);
      a.dot(rightNodes[i], 3.1 * (1 - 0.5 * zip), col(violet), false);
    }
    if (a.flag('labels') && zip < 0.45) {
      a.label([-spread, 0.58, 0], 'frame A (6)');
      a.label([spread, 0.58, 0], 'frame B (6)');
    }
  }

  // Collapsed 1-bit invariant core + Dopamine spike + PAG ~5 Hz descending laughter rings
  if (zip > 0.05) {
    const dopa = Math.exp(-(((dt - 0.11) / 0.11) ** 2));
    const core = [0, 0.24, 0];
    a.dot(core, 5.0 + 5.5 * dopa + boost * 3.5, col(jade), dt < 0.88);
    ring3D(a, core, 0.11 + 0.18 * dopa, 'xy', col(jade), 1.6, 36);

    if (a.flag('labels')) {
      a.label([0, 0.56, 0], dt < 0.24 ? '12 → 1 carry · −dL/dt dopamine' : dt < 0.88 ? 'PAG ~5 Hz vent' : 'rest ○');
    }

    // Five descending brainstem PAG ~5 Hz expiratory laughter rings venting leftover tension to 0
    for (let b = 0; b < 5; b++) {
      const age = dt * 6.2 - b * 0.78 - 0.35;
      if (age <= 0 || age >= 2.2) continue;
      const env = Math.sin(Math.min(1, age / 2.2) * Math.PI) * (0.85 ** b);
      const yRing = 0.14 - age * 0.34;
      const rRing = 0.08 + age * 0.22;
      ring3D(a, [0, yRing, 0], rRing, 'xz', col(gold) || gray(0.5 * env), 0.9 + 1.4 * env, 32);
    }
  }

  // Bottom 3D compression & arousal curves (Cost L, Dopamine -dL/dt, PAG Laugh)
  if (a.flag('trails')) {
    const N = 52;
    let prevCost = null, prevDopa = null;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      if (s > u) break;
      let cost, dopa;
      if (s < 4 / 12) {
        const q = s / (4 / 12);
        cost = 0.18 + 0.72 * q;
        dopa = 0.04;
      } else {
        const q = (s - 4 / 12) / (8 / 12);
        cost = 0.08 + 0.82 * Math.exp(-q * 11);
        dopa = 0.04 + 0.88 * Math.exp(-(((q - 0.11) / 0.10) ** 2));
      }
      const x = -0.92 + s * 1.84;
      const pC = [x, -0.78 + cost * 0.36, -0.06];
      const pD = [x, -0.78 + dopa * 0.38, 0.06];
      if (prevCost) a.line(prevCost, pC, gray(0.45), 1.1);
      if (prevDopa) a.line(prevDopa, pD, col(jade) || null, 1.45);
      prevCost = pC;
      prevDopa = pD;
    }
  }

  if (turn < 16) {
    a.caption('bisociation setup · two separate 6-node models hold high description cost and prepared somatic tension');
  } else if (turn < 18) {
    a.caption('12 → 1 carry · both frames collapse into one shared rule · steep −dL/dt compression triggers phasic dopamine');
  } else if (turn < 23) {
    a.caption('overflow vent · prepared arousal is now in excess and discharges via ~5 Hz PAG laughter bouts');
  } else {
    a.caption('return to ○ · excess energy vented · register quiet without Infinite Jest saturation');
  }
}

function carryWordAt(turn) {
  const t = ((turn % 24) + 24) % 24;
  if (t < 12) {
    const reg = Math.floor(t / 4) + (t % 4 === 3 ? 1 : 0);
    return (reg % 8).toString(2).padStart(3, '0') + (t % 4 === 3 ? '0' : '1');
  }
  if (t < 16) return '111111';
  if (t < 18) return '100000';
  if (t < 23) return (23 - t).toString(2).padStart(6, '0');
  return '000000';
}

function carrySoundTurn(turn, _clockVal, sound) {
  const t = ((turn % 24) + 24) % 24;
  if (t < 12) {
    const step = t % 4;
    if (step < 3) sound.playNeuralEvent('subthreshold', (step + 1) / 3);
    else sound.playNeuralEvent('carry-spike');
  } else if (t < 16) {
    sound.playNeuralEvent('subthreshold', (t - 11) / 5);
  } else if (t === 16) {
    sound.playNeuralEvent('bisociation');
  } else if (t >= 17 && t <= 22) {
    sound.playNeuralEvent('pag-bout', t - 17);
  }
}

// ---------------------------------------------------------------------------
// Study 2: Neural laugh and goosebumps (3T TOF MRA + Stereotactic MNI Tracts)
// Maps AC-centered MNI millimeters (+X Right, +Y Anterior, +Z Superior) into
// Stage gallery coordinates: [+X Right, +Y Superior, +Z Anterior] / 76 mm.
// ---------------------------------------------------------------------------
const mniToStage = ([x, y, z]) => [x / 76, (z - 5) / 76, (y + 12) / 76];

const C_VERTS = MRA_GEOM.cVerts.map(mniToStage);
const C_NORMALS = C_VERTS.map(v => unit(sub(v, [0, -0.04, 0])));
const C_EDGES = [];
{
  const seen = new Set();
  for (const [ia, ib, ic] of MRA_GEOM.cFaces) {
    for (const [u, v] of [[ia, ib], [ib, ic], [ic, ia]]) {
      const key = u < v ? u + '_' + v : v + '_' + u;
      if (!seen.has(key)) {
        seen.add(key);
        C_EDGES.push([u, v]);
      }
    }
  }
}
const VESSELS = MRA_GEOM.vessels.map(poly => poly.map(mniToStage));

const MNI_NODES = [
  // Shared Striatal Ramp -> NAc Carry Gate
  { id: 'pstg', label: 'pSTG', mni: [-56, -32, 8], bi: true, grp: 'shared', t: 0.06, cite: 'pSTG · auditory-semantic hub (Sachs 2016; Goel & Dolan 2001)' },
  { id: 'ains', label: 'aINS', mni: [-36, 18, 2], bi: true, grp: 'shared', t: 0.18, cite: 'Anterior Insula · visceral salience ramp (Wassiliwizky 2017)' },
  { id: 'caud', label: 'Caudate', mni: [-13, 11, 7], bi: true, grp: 'shared', t: 0.30, cite: 'Dorsal Striatum / Caudate · ~15 s anticipatory ramp (Salimpoor 2011)' },
  { id: 'vta', label: 'VTA', mni: [0, -16, -12], bi: false, grp: 'shared', t: 0.34, cite: 'Ventral Tegmental Area · mesolimbic DA source (Mobbs 2003)' },
  { id: 'nac', label: 'NAc ●', mni: [-8, 10, -8], bi: true, grp: 'shared', t: 0.44, cite: 'Nucleus Accumbens [±8, 10, −8] · 2→1 carry bifurcation gate (Salimpoor 2011)' },
  // Branch A: Neural Laugh (Deflationary collapse -> ○)
  { id: 'pacc', label: 'pACC', mni: [-4, 34, 12], bi: false, grp: 'laugh', t: 0.58, cite: 'Pregenual ACC · felt-mirth switch (Caruana 2015, 2018 sEEG)' },
  { id: 'dcb', label: 'Cingulum', mni: [-7, 14, 28], bi: true, grp: 'laugh', t: 0.70, cite: 'Dorsal Cingulum · rapid anxiolysis wipe to 0 (Bijanki 2019)' },
  { id: 'oper', label: 'Operculum', mni: [-46, 14, 10], bi: true, grp: 'laugh', t: 0.74, cite: 'Frontal Operculum · motor release valve (Gerbella 2021 DTI)' },
  { id: 'pag', label: 'PAG', mni: [0, -29, -10], bi: false, grp: 'laugh', t: 0.88, cite: 'Periaqueductal Gray · ~5 Hz expiratory laugh discharge (Wattendorf 2013)' },
  // Branch B: Goosebumps / Frisson (Expansive 2x shell + piloerection)
  { id: 'mpfc', label: 'mPFC', mni: [0, 50, -4], bi: false, grp: 'chills', t: 0.58, cite: 'Medial Prefrontal · safe vastness appraisal (Sachs 2016 DTI)' },
  { id: 'thal', label: 'MD Thal', mni: [-6, -16, 8], bi: true, grp: 'chills', t: 0.68, cite: 'Mediodorsal Thalamus · Goosecam chill hub (Wassiliwizky 2017)' },
  { id: 'pcu', label: 'Precuneus', mni: [0, -56, 36], bi: false, grp: 'chills', t: 0.78, cite: 'Precuneus · self-boundary frame expansion (Wassiliwizky 2017)' },
  { id: 'hyp', label: 'Hypothal', mni: [-4, -5, -10], bi: true, grp: 'chills', t: 0.80, cite: 'Hypothalamus · autonomic thermoregulatory coupling (Huron 2006)' },
  { id: 'lc', label: 'LC', mni: [-4, -36, -24], bi: true, grp: 'chills', t: 0.92, cite: 'Locus Coeruleus → sympathetic arrector pili bristles' },
];
const NODE_MAP = Object.fromEntries(MNI_NODES.map(n => [n.id, n]));

const DTI_TRACTS = [
  ['pstg', [-52, -6, 4], 'ains', 'shared', 0.05, 0.20, true],
  ['ains', [-24, 16, 6], 'caud', 'shared', 0.17, 0.31, true],
  ['caud', [-10, 12, 0], 'nac', 'shared', 0.29, 0.44, true],
  ['vta', [-5, -2, -11], 'nac', 'shared', 0.32, 0.44, true],
  ['nac', [-5, 24, 1], 'pacc', 'laugh', 0.44, 0.59, false],
  ['pacc', [-6, 28, 25], 'dcb', 'laugh', 0.57, 0.71, true],
  ['dcb', [-8, -8, 16], 'pag', 'laugh', 0.69, 0.89, true],
  ['pacc', [-28, 25, 12], 'oper', 'laugh', 0.58, 0.74, true],
  ['oper', [-24, -10, -2], 'pag', 'laugh', 0.73, 0.89, true],
  ['ains', [-22, 36, -2], 'mpfc', 'chills', 0.44, 0.60, true],
  ['nac', [-4, 32, -7], 'mpfc', 'chills', 0.44, 0.59, true],
  ['nac', [-7, -3, 2], 'thal', 'chills', 0.46, 0.68, true],
  ['thal', [-4, -38, 25], 'pcu', 'chills', 0.67, 0.80, true],
  ['mpfc', [-3, 22, -9], 'hyp', 'chills', 0.59, 0.80, true],
  ['thal', [-5, -10, -2], 'hyp', 'chills', 0.68, 0.81, true],
  ['hyp', [-4, -22, -17], 'lc', 'chills', 0.79, 0.94, true],
];

const mraInteractive = { selectedId: null };

function bezier3(A, B, C, t) {
  const u = 1 - t;
  return [
    u * u * A[0] + 2 * u * t * B[0] + t * t * C[0],
    u * u * A[1] + 2 * u * t * B[1] + t * t * C[1],
    u * u * A[2] + 2 * u * t * B[2] + t * t * C[2],
  ];
}

function grpColor(grp, a) {
  if (!a.flag('color')) return null;
  return grp === 'shared' ? jade : grp === 'laugh' ? gold : cyan;
}

function drawBrainMRA(a, fixedMode = null) {
  const period = fixedMode ? 14 : 36;
  const rawTurn = ((a.turn % period) + period) % period;
  const turn = fixedMode === 'chills' ? rawTurn + 14 : rawTurn;
  const ph = a.phase;

  // Act I (0..13): Laugh (collapse -> ○)
  // Act II (14..27): Goosebumps / Frisson (expand -> 2x shell + bristles)
  // Act III (28..35): Split comparison at NAc ● bifurcation
  const mode = turn < 14 ? 'laugh' : turn < 28 ? 'chills' : 'split';
  const progress = mode === 'laugh'
    ? (turn + ph) / 14
    : mode === 'chills'
      ? (turn - 14 + ph) / 14
      : 1.0;

  // Cortical shell breathing: contracts slightly on PAG laugh dump, expands on frisson shell!
  const laughDump = mode === 'laugh' && progress > 0.72 ? Math.sin(((progress - 0.72) / 0.28) * Math.PI) : 0;
  const frissonExpand = mode === 'chills' && progress > 0.52 ? ease((progress - 0.52) / 0.36) : (mode === 'split' ? 0.55 : 0);
  const hullScale = 1.0 - 0.035 * laughDump;

  // 1. Cortical pial facets & wireframe (from 3T TOF MRA)
  const verts = C_VERTS.map(v => mul(v, hullScale));
  if (a.flag('faces')) {
    for (let f = 0; f < MRA_GEOM.cFaces.length; f += 2) {
      const [ia, ib, ic] = MRA_GEOM.cFaces[f];
      a.face([verts[ia], verts[ib], verts[ic]], gray(0.055));
    }
  }
  for (const [u, v] of C_EDGES) {
    a.line(verts[u], verts[v], gray(0.18), 0.65);
  }

  // Expansive outer 2x-frame frisson shell + arrector pili radial cortical bristles
  if (frissonExpand > 0.02) {
    const shellScale = 1.0 + 0.19 * frissonExpand;
    const shellCol = a.flag('color') ? 'rgba(56,189,248,' + (0.28 * frissonExpand).toFixed(3) + ')' : gray(0.24 * frissonExpand);
    for (let e = 0; e < C_EDGES.length; e += 2) {
      const [u, v] = C_EDGES[e];
      a.line(mul(C_VERTS[u], shellScale), mul(C_VERTS[v], shellScale), shellCol, 0.7);
    }
    for (let i = 0; i < C_VERTS.length; i++) {
      const base = verts[i];
      const tip = add(base, mul(C_NORMALS[i], 0.15 * frissonExpand));
      a.line(base, tip, grpColor('chills', a) || gray(0.55), 0.95);
      if (i % 3 === 0) a.dot(tip, 1.5, grpColor('chills', a), true);
    }
  }

  // 2. 38 Smoothed Circle of Willis MRA arterial vessels
  if (a.flag('trails')) {
    const vCol = a.flag('color') ? 'rgba(224,99,119,0.34)' : gray(0.26);
    for (const poly of VESSELS) {
      for (let i = 1; i < poly.length; i += 2) {
        const p0 = poly[i - 1], p1 = poly[Math.min(poly.length - 1, i + 1)];
        a.line(p0, p1, vCol, 0.85);
      }
    }
  }

  // 3. Curved 3D Quadratic Bézier DTI White-Matter Tracts & Traveling Action Potentials
  for (const [fromId, ctrlMni, toId, grp, t0, t1, bilateral] of DTI_TRACTS) {
    const activeBranch = grp === 'shared' || mode === 'split' || mode === grp;
    if (!activeBranch) continue;
    const reach = mode === 'split' ? 1 : ease((progress - t0) / Math.max(0.05, t1 - t0));
    if (reach <= 0.01) continue;

    const nA = NODE_MAP[fromId].mni, nC = NODE_MAP[toId].mni;
    const sides = bilateral ? [1, -1] : [1];
    const col = grpColor(grp, a);

    for (const sx of sides) {
      const A = mniToStage([nA[0] * (sx === 1 ? 1 : -1), nA[1], nA[2]]);
      const B = mniToStage([ctrlMni[0] * (sx === 1 ? 1 : -1), ctrlMni[1], ctrlMni[2]]);
      const C = mniToStage([nC[0] * (sx === 1 ? 1 : -1), nC[1], nC[2]]);

      const segs = 10;
      const maxSeg = Math.max(1, Math.round(segs * reach));
      let prev = A;
      for (let s = 1; s <= maxSeg; s++) {
        const cur = bezier3(A, B, C, s / segs);
        a.line(prev, cur, sx === 1 ? col : (col || gray(0.45)), sx === 1 ? 1.55 : 0.95);
        prev = cur;
      }
      if (mode !== 'split' && progress >= t0 && progress <= t1 + 0.04) {
        const pulse = bezier3(A, B, C, Math.min(1, (progress - t0) / (t1 - t0)));
        a.dot(pulse, sx === 1 ? 4.4 : 2.8, col, true);
      }
    }
  }

  // 4. Stereotactic MNI Nuclei + PAG ~5 Hz Laugh Rings
  for (const n of MNI_NODES) {
    const activeBranch = n.grp === 'shared' || mode === 'split' || mode === n.grp;
    const lit = activeBranch && (mode === 'split' || progress >= n.t - 0.04);
    const isSel = mraInteractive.selectedId === n.id;
    const col = grpColor(n.grp, a);
    const sides = n.bi ? [1, -1] : [1];

    for (const sx of sides) {
      const pos = mniToStage([n.mni[0] * (sx === 1 ? 1 : -1), n.mni[1], n.mni[2]]);
      const r = n.id === 'nac' ? 5.2 : isSel ? 5.4 : lit ? 3.7 : 2.0;
      a.dot(pos, sx === 1 ? r : r * 0.72, lit || isSel ? col : gray(0.35), lit || n.id === 'nac');
      if (sx === 1 && a.flag('labels') && (isSel || n.id === 'nac' || (lit && (mode === 'split' || Math.abs(progress - n.t) < 0.14)))) {
        a.label(add(pos, [0, 0.085, 0]), n.label);
      }
    }

    // ~5 Hz PAG rhythmic breath-dump rings in Act I
    if (n.id === 'pag' && (mode === 'laugh' || mode === 'split') && progress > 0.80) {
      const pagPos = mniToStage(n.mni);
      const wave = mode === 'split' ? 0.5 : (progress - 0.80) / 0.20;
      for (let b = 0; b < 3; b++) {
        const rad = 0.05 + ((wave + b * 0.33) % 1) * 0.22;
        ring3D(a, pagPos, rad, 'xz', grpColor('laugh', a) || gray(0.5), 1.15, 28);
      }
    }
  }

  if (mraInteractive.selectedId && NODE_MAP[mraInteractive.selectedId]) {
    const sel = NODE_MAP[mraInteractive.selectedId];
    a.caption(sel.cite + ' · MNI [' + sel.mni.join(', ') + '] mm');
    return;
  }

  if (mode === 'laugh') {
    a.caption(progress < 0.45
      ? 'Act I · shared striatal ramp (pSTG → aINS → Caudate + VTA → NAc ●) accumulates expectation'
      : 'Act I · neural laugh (→ ○) · NAc ● routes via pACC, Cingulum & Operculum to PAG (~5 Hz discharge to zero)');
  } else if (mode === 'chills') {
    a.caption(progress < 0.45
      ? 'Act II · identical striatal ramp converges on the NAc ● [±8, 10, −8] carry gate'
      : 'Act II · goosebumps / frisson (→ 2× shell) · NAc ● opens mPFC, MD Thalamus, Precuneus & LC piloerection');
  } else {
    a.caption('NAc ● carry bifurcation on 3T TOF MRA · laugh vents excess back to ○, goosebumps expand the frame');
  }
}

function mraWordAt(turn) {
  const t = ((turn % 36) + 36) % 36;
  if (t < 14) {
    return t < 6 ? (t + 1).toString(2).padStart(6, '0') : t < 13 ? '100000' : '000000';
  }
  if (t < 28) {
    const k = t - 14;
    return k < 6 ? (k + 1).toString(2).padStart(6, '0') : '111111';
  }
  return '101111';
}

function mraSoundTurn(turn, _clockVal, sound) {
  const t = ((turn % 36) + 36) % 36;
  if (t < 6 || (t >= 14 && t < 20)) {
    const step = t < 6 ? t : t - 14;
    sound.playNeuralEvent('subthreshold', (step + 1) / 6);
  } else if (t === 6) {
    sound.playNeuralEvent('bisociation');
  } else if (t >= 8 && t <= 13) {
    sound.playNeuralEvent('pag-bout', t - 8);
  } else if (t === 20 || t === 28) {
    sound.playNeuralEvent('frisson-shell');
  }
}

function mraClick({ x, y, projectPoint }, sound) {
  let best = null;
  let bestDist = 22;
  for (const n of MNI_NODES) {
    const p = projectPoint(mniToStage(n.mni));
    const d = Math.hypot(x - p[0], y - p[1]);
    if (d < bestDist) {
      bestDist = d;
      best = n;
    }
  }
  mraInteractive.selectedId = best ? (mraInteractive.selectedId === best.id ? null : best.id) : null;
  if (best && sound?.enabled) {
    if (best.grp === 'laugh') sound.playNeuralEvent('pag-bout', 1);
    else if (best.grp === 'chills') sound.playNeuralEvent('frisson-shell');
    else sound.playNeuralEvent('carry-spike');
  }
  return true;
}

// ---------------------------------------------------------------------------
// Study 3: Spatial MRI and ternary weight stack · Semantic spotlight
// Adapted from apple_figma_tensor_ux.html:
//   Left (-0.54): Ghosted 3T TOF MRA shell + glowing active circuit spotlight
//   Right (+0.54): 4-layer (L0..L3) isometric glass Transformer slab stack
//                  with ternary W ∈ {-1, 0, +1} micro-weights at 4x semantic zoom
//   Bridge: 3D quadratic Bézier causal ribbons coupling biological & silicon gates
//           across #204 Carry Gate (NAc ●), #089 Reset (→ ○), #512 Scale Bloom.
// ---------------------------------------------------------------------------
const TENSOR_WEIGHT_GRID = (() => {
  const out = [];
  let s0 = 1337;
  const rnd = () => { s0 = (s0 * 16807) % 2147483647; return (s0 - 1) / 2147483646; };
  for (let l = 0; l < 4; l++) {
    const layer = [];
    for (let r = 0; r < 6; r++) {
      const row = [];
      for (let c = 0; c < 6; c++) {
        const u = rnd();
        row.push(u < 0.24 ? -1 : u > 0.74 ? 1 : 0);
      }
      layer.push(row);
    }
    out.push(layer);
  }
  return out;
})();

const TENSOR_FEATURES = [
  {
    id: '#204 Carry Gate',
    col: gold,
    nodes: ['pstg', 'ains', 'caud', 'vta', 'nac'],
    heads: [[0, 1], [1, 2], [2, 2], [3, 1]],
    caption: '#204 Carry Gate · 98% ghosted shell + NAc ● [±8,10,−8] coupled to Layer 2–3 carry heads',
  },
  {
    id: '#089 Reset (→ ○)',
    col: coral,
    nodes: ['nac', 'pacc', 'dcb', 'oper', 'pag'],
    heads: [[0, 3], [1, 1], [2, 0], [3, 2]],
    caption: '#089 Reset (→ ○) · pACC & inhibitory −1 weight heads prune clash and vent surplus via PAG',
  },
  {
    id: '#512 Scale Bloom',
    col: cyan,
    nodes: ['nac', 'mpfc', 'thal', 'pcu', 'hyp'],
    heads: [[0, 0], [1, 2], [2, 3], [3, 0], [3, 3]],
    caption: '#512 Scale Bloom · mPFC & global attention heads open 4× ternary W ∈ {−1, 0, +1} micro-weights',
  },
];

function rotLocal([x, y, z], yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const v = sy * x + cy * z;
  return [cy * x - sy * z, cp * y - sp * v, cp * v + sp * y];
}

function drawSpatialTensorUX(a) {
  const period = 27;
  const turn = ((a.turn % period) + period) % period;
  const featIdx = Math.floor(turn / 9) % 3;
  const sub = (turn % 9) + a.phase; // 0..9: 0..3 = 1x Shell, 3..6 = 2x Flow, 6..9 = 4x Ternary Cells
  const zoomTier = sub < 3 ? 1 : sub < 6 ? 2 : 4;
  const F = TENSOR_FEATURES[featIdx];
  const fCol = a.flag('color') ? F.col : null;
  const leftC = [-0.54, 0.02, 0], rightC = [0.54, 0.02, 0];
  const mraScale = 0.44;
  const mapLeft = p => add(leftC, mul(rotLocal(p, -0.82, 0.20), mraScale));

  // 1. Left: 98%-ghosted 3T MRA cortical shell & Circle of Willis + 100% active circuit spotlight
  for (let e = 0; e < C_EDGES.length; e += 2) {
    const [u, v] = C_EDGES[e];
    a.line(mapLeft(C_VERTS[u]), mapLeft(C_VERTS[v]), gray(0.14), 0.55);
  }
  if (a.flag('trails')) {
    const vCol = a.flag('color') ? 'rgba(224,99,119,0.28)' : gray(0.22);
    for (const poly of VESSELS) {
      for (let i = 1; i < poly.length; i += 2) {
        a.line(mapLeft(poly[i - 1]), mapLeft(poly[Math.min(poly.length - 1, i + 1)]), vCol, 0.7);
      }
    }
  }
  const spotPts = F.nodes.map(id => mapLeft(mniToStage(NODE_MAP[id].mni)));
  for (let i = 1; i < spotPts.length; i++) {
    const A = spotPts[i - 1], C = spotPts[i];
    const B = [(A[0] + C[0]) * 0.5, Math.max(A[1], C[1]) + 0.08, (A[2] + C[2]) * 0.5];
    let prev = A;
    for (let s = 1; s <= 8; s++) {
      const cur = bezier3(A, B, C, s / 8);
      a.line(prev, cur, fCol, 1.9);
      prev = cur;
    }
  }
  const pulseSeg = ((sub * 0.55) % 1) * (spotPts.length - 1);
  const si = Math.min(spotPts.length - 2, Math.floor(pulseSeg)), su = pulseSeg - si;
  const pA = spotPts[si], pC = spotPts[si + 1];
  a.dot(bezier3(pA, [(pA[0] + pC[0]) * 0.5, Math.max(pA[1], pC[1]) + 0.08, (pA[2] + pC[2]) * 0.5], pC, su), 4.2, fCol, true);
  spotPts.forEach((p, idx) => {
    const nd = NODE_MAP[F.nodes[idx]];
    const key = idx === spotPts.length - 1;
    a.dot(p, key ? 4.8 : 3.2, fCol, true);
    if (a.flag('labels') && (key || (zoomTier >= 2 && idx === 0))) {
      a.label(add(p, [0, 0.115, 0]), zoomTier === 4 && key ? nd.label + ' [' + nd.mni.join(',') + ']' : nd.label);
    }
  });

  // 2. Right: 4-Layer Isometric Glass Transformer Slab Stack (L0 bottom -> L3 top)
  const activeSet = new Set(F.heads.map(([l, h]) => l + '_' + h));
  const headPos = Array.from({ length: 4 }, () => []);
  const mapRight = p => add(rightC, rotLocal(p, 0.36, 0.32));

  for (let l = 0; l < 4; l++) {
    const ly = (l - 1.5) * 0.25;
    const hw = 0.34, hd = 0.17;
    const slab = [[-hw, ly, -hd], [hw, ly, -hd], [hw, ly, hd], [-hw, ly, hd]].map(mapRight);
    if (a.flag('faces')) a.face(slab, gray(0.06));
    for (let k = 0; k < 4; k++) a.line(slab[k], slab[(k + 1) % 4], gray(0.28), 0.75);
    if (a.flag('labels')) a.label(mapRight([-hw - 0.08, ly, 0]), 'L' + l);

    for (let h = 0; h < 4; h++) {
      const hx = (h - 1.5) * 0.16;
      const isAct = activeSet.has(l + '_' + h);
      const hc = mapRight([hx, ly + 0.006, 0]);
      headPos[l][h] = hc;
      const tw = 0.062, td = 0.095;
      const tile = [[hx - tw, ly + 0.005, -td], [hx + tw, ly + 0.005, -td], [hx + tw, ly + 0.005, td], [hx - tw, ly + 0.005, td]].map(mapRight);
      if (a.flag('faces') && isAct) a.face(tile, fCol || gray(0.22));
      for (let k = 0; k < 4; k++) a.line(tile[k], tile[(k + 1) % 4], isAct ? fCol : gray(0.22), isAct ? 1.45 : 0.65);

      // 4x Semantic Zoom: peel active attention heads open into ternary W ∈ {-1, 0, +1} micro-weights!
      if (zoomTier === 4 && isAct) {
        for (let rr = 0; rr < 2; rr++) {
          for (let cc = 0; cc < 3; cc++) {
            const wv = TENSOR_WEIGHT_GRID[l][h + rr][cc];
            const mp = mapRight([hx + (cc - 1) * 0.032, ly + 0.012, (rr - 0.5) * 0.08]);
            const wCol = a.flag('color') ? (wv > 0 ? cyan : wv < 0 ? coral : gray(0.35)) : null;
            a.dot(mp, wv === 0 ? 1.4 : 2.5, wCol, wv !== 0);
          }
        }
      } else {
        a.dot(hc, isAct ? 3.5 : 1.7, isAct ? fCol : gray(0.35), isAct);
      }
    }
  }

  // Inter-layer attention circuits inside the 4-layer stack
  for (let i = 1; i < F.heads.length; i++) {
    const [l0, h0] = F.heads[i - 1], [l1, h1] = F.heads[i];
    if (l0 !== l1) a.line(headPos[l0][h0], headPos[l1][h1], fCol, 1.35);
  }

  // 3. Cross-domain causal Bézier ribbons bridging MNI nuclei <-> Transformer Carry Heads across (0,0,0)
  for (let b = 0; b < Math.min(3, F.heads.length); b++) {
    const src = spotPts[Math.min(spotPts.length - 1, b + 2)];
    const [tl, th] = F.heads[b];
    const dst = headPos[tl][th];
    const ctrl = [0, Math.max(src[1], dst[1]) + 0.14 - b * 0.06, 0.12];
    let prev = src;
    for (let s = 1; s <= 12; s++) {
      const cur = bezier3(src, ctrl, dst, s / 12);
      a.line(prev, cur, b === 0 ? fCol : gray(0.32), b === 0 ? 1.4 : 0.85);
      prev = cur;
    }
    if (b === 0) a.dot(bezier3(src, ctrl, dst, (sub * 0.45) % 1), 3.6, fCol, true);
  }
  a.dot([0, 0.02, 0], 3.0, fCol, false);

  a.caption(zoomTier + '× semantic zoom · ' + F.caption);
}

export const studies = [{
  id: 'cortical-carry-laugh',
  title: 'Cortical compression and the carry laugh',
  group: 'Neuroscience and vectors',
  period: 24,
  previewTurn: 16,
  turnMs: 820,
  day: 9,
  style: '3d',
  source: 'research/cs-lattices-and-bypasses.md',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'At the micro scale, a single integrate-and-fire neuron enacts the Mēden agan carry: synaptic charge integrates toward threshold, fires one action potential to the next-scale {0,1}³ register and empties local membrane potential back to ○. At the macro scale, bisociation collapses two 6-node semantic frames into one shared invariant, triggering a −dL/dt phasic dopamine spike while excess prepared arousal vents through ~5 Hz PAG laughter bouts.',
  wordAt: carryWordAt,
  onSoundTurn: carrySoundTurn,
  activeMotion: () => carryInteractive.flash > 0.004,
  onClick(_info, sound) {
    carryInteractive.flash = 1.0;
    carryInteractive.lastMs = performance.now();
    if (sound?.enabled) sound.playNeuralEvent('carry-spike');
    return true;
  },
  draw: a => drawCorticalCarry(a, false),
}, {
  id: 'spiking-neuron-carry',
  title: 'Single spiking neuron · Integrate-and-fire carry',
  group: 'Neuroscience and vectors',
  period: 12,
  previewTurn: 3,
  turnMs: 820,
  day: 9,
  style: '3d',
  source: 'research/cs-lattices-and-bypasses.md',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'Second button mode of the cortical carry draft: six dendritic branches deliver synaptic packets into a local {0,1}³ soma cube until V_m hits the Mēden agan threshold ring, firing one saltatory pulse down a five-node myelinated axon into the next-scale {0,1}³ register while resetting local potential cleanly to ○.',
  wordAt: turn => carryWordAt(((turn % 12) + 12) % 12),
  onSoundTurn: (turn, cv, sound) => carrySoundTurn(((turn % 12) + 12) % 12, cv, sound),
  activeMotion: () => carryInteractive.flash > 0.004,
  onClick(_info, sound) {
    carryInteractive.flash = 1.0;
    carryInteractive.lastMs = performance.now();
    if (sound?.enabled) sound.playNeuralEvent('carry-spike');
    return true;
  },
  draw: a => drawCorticalCarry(a, true),
}, {
  id: 'laugh-and-goosebumps',
  title: 'Neural laugh and goosebumps · Collapse to ○ vs. shell',
  group: 'Neuroscience and vectors',
  period: 36,
  previewTurn: 29,
  turnMs: 760,
  day: 9,
  style: '3d',
  source: '3T TOF MRA · Salimpoor 2011 · Caruana 2015 · Wassiliwizky 2017',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'Rendered inside a 66-vertex cortical pial mesh and 38 Circle of Willis arterial vessels traced from 3T time-of-flight MRA. Both phenomena share the pSTG → Anterior Insula → Caudate + VTA → Nucleus Accumbens [±8, 10, −8] striatal carry ramp, then bifurcate: laughter routes via pACC, Dorsal Cingulum and Frontal Operculum to ~5 Hz PAG bouts that deflate arousal to ○; goosebumps (frisson) open mPFC, MD Thalamus, Precuneus and Locus Coeruleus to expand the self-frame shell.',
  wordAt: mraWordAt,
  onSoundTurn: mraSoundTurn,
  onClick: mraClick,
  draw: a => drawBrainMRA(a, null),
}, {
  id: 'mra-neural-laugh',
  title: '3T MRA · Neural laugh discharge to ○',
  group: 'Neuroscience and vectors',
  period: 14,
  previewTurn: 11,
  turnMs: 760,
  day: 9,
  style: '3d',
  source: '3T TOF MRA · Caruana 2015 · Wattendorf 2013',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'Dedicated Laugh (→ ○) mode of the 3T MRA study: after the shared striatal anticipation ramp reaches Nucleus Accumbens [±8, 10, −8], pregenual ACC, Dorsal Cingulum and Frontal Operculum trigger ~5 Hz Periaqueductal Gray expiratory rings that vent prepared tension back to zero.',
  wordAt: turn => mraWordAt(((turn % 14) + 14) % 14),
  onSoundTurn: (turn, cv, sound) => mraSoundTurn(((turn % 14) + 14) % 14, cv, sound),
  onClick: mraClick,
  draw: a => drawBrainMRA(a, 'laugh'),
}, {
  id: 'mra-goosebumps-shell',
  title: '3T MRA · Goosebumps and expanding 2× shell',
  group: 'Neuroscience and vectors',
  period: 14,
  previewTurn: 11,
  turnMs: 760,
  day: 9,
  style: '3d',
  source: '3T TOF MRA · Salimpoor 2011 · Wassiliwizky 2017 · Sachs 2016',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'Dedicated Goosebumps / Frisson (→ 2× shell) mode of the 3T MRA study: from the same Nucleus Accumbens [±8, 10, −8] carry gate, safe-vastness appraisal opens mPFC, Mediodorsal Thalamus, Precuneus, Hypothalamus and Locus Coeruleus, inflating the outer 2× cortical frame and radial piloerection bristles.',
  wordAt: turn => mraWordAt(14 + (((turn % 14) + 14) % 14)),
  onSoundTurn: (turn, cv, sound) => mraSoundTurn(14 + (((turn % 14) + 14) % 14), cv, sound),
  onClick: mraClick,
  draw: a => drawBrainMRA(a, 'chills'),
}, {
  id: 'spatial-tensor-ux',
  title: 'Spatial MRI and ternary weight stack · Semantic spotlight',
  group: 'Neuroscience and vectors',
  period: 27,
  previewTurn: 7,
  turnMs: 820,
  day: 9,
  planar: true,
  style: '3d',
  source: '3T TOF MRA · Elhage et al. 2022 · Ma et al. 2024 (BitNet b1.58)',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/cs-lattices-and-bypasses.md',
  details: 'Coupled spatial tensor twin: a 98%-ghosted 3T MRA cortical shell highlighting only the active 2% circuit spotlight (left) linked by 3D causal Bézier ribbons to a four-layer (L0–L3) isometric Transformer attention stack (right). Semantic zoom steps through 1× shell, 2× causal flow and 4× ternary W ∈ {−1, 0, +1} micro-weights across #204 Carry Gate, #089 Reset (→ ○) and #512 Scale Bloom.',
  wordAt: turn => (((turn % 27) + 27) % 27).toString(2).padStart(5, '0'),
  draw: drawSpatialTensorUX,
}];
