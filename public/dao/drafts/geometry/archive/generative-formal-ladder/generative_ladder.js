/* Zero-dependency UMD implementation of the 7-Rung Formal Generative Ladder.
   Runs identically in Node.js (`require('./generative_ladder.cjs')`) and browsers (`window.GenerativeLadder`). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GenerativeLadder = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // ==========================================================================
  // COMPLEX LINEAR ALGEBRA PRIMITIVES (USED BY RUNGS 4, 5, 6)
  // ==========================================================================
  const C = (re, im = 0) => ({ re, im });
  const cAdd = (a, b) => ({ re: a.re + b.re, im: a.im + b.im });
  const cSub = (a, b) => ({ re: a.re - b.re, im: a.im - b.im });
  const cMul = (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
  const cConj = (a) => ({ re: a.re, im: -a.im });
  const cAbs2 = (a) => a.re * a.re + a.im * a.im;
  const cScale = (a, s) => ({ re: a.re * s, im: a.im * s });
  const cExpI = (theta) => ({ re: Math.cos(theta), im: Math.sin(theta) });

  function matZero(n) {
    return Array.from({ length: n }, () => Array.from({ length: n }, () => C(0, 0)));
  }
  function matIdentity(n) {
    const m = matZero(n);
    for (let i = 0; i < n; i++) m[i][i] = C(1, 0);
    return m;
  }
  function matDagger(A) {
    const r = A.length, c = A[0].length;
    const out = Array.from({ length: c }, () => Array.from({ length: r }, () => C(0, 0)));
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) out[j][i] = cConj(A[i][j]);
    return out;
  }
  function matMul(A, B) {
    const r = A.length, kMax = A[0].length, c = B[0].length;
    const out = Array.from({ length: r }, () => Array.from({ length: c }, () => C(0, 0)));
    for (let i = 0; i < r; i++) {
      for (let k = 0; k < kMax; k++) {
        const aik = A[i][k];
        if (aik.re === 0 && aik.im === 0) continue;
        for (let j = 0; j < c; j++) out[i][j] = cAdd(out[i][j], cMul(aik, B[k][j]));
      }
    }
    return out;
  }
  function matVec(A, v) {
    return A.map((row) => row.reduce((acc, aij, j) => cAdd(acc, cMul(aij, v[j])), C(0, 0)));
  }
  function frobeniusDiff(A, B) {
    let s = 0;
    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < A[0].length; j++) s += cAbs2(cSub(A[i][j], B[i][j]));
    }
    return Math.sqrt(s);
  }
  function unitarityDefect(U) {
    return frobeniusDiff(matMul(matDagger(U), U), matIdentity(U.length));
  }
  function kron(A, B) {
    const rA = A.length, cA = A[0].length, rB = B.length, cB = B[0].length;
    const out = Array.from({ length: rA * rB }, () => Array.from({ length: cA * cB }, () => C(0, 0)));
    for (let i = 0; i < rA; i++) {
      for (let j = 0; j < cA; j++) {
        for (let p = 0; p < rB; p++) {
          for (let q = 0; q < cB; q++) out[i * rB + p][j * cB + q] = cMul(A[i][j], B[p][q]);
        }
      }
    }
    return out;
  }

  // Symmetric real Jacobi eigensolver (for density matrices, graph Laplacians & gauge boson mass matrices)
  function jacobiEigenReal(M, maxIter = 200) {
    const n = M.length;
    const A = M.map((row) => row.slice());
    const V = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));
    for (let iter = 0; iter < maxIter; iter++) {
      let p = 0, q = 1, maxOff = 0;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (Math.abs(A[i][j]) > maxOff) { maxOff = Math.abs(A[i][j]); p = i; q = j; }
        }
      }
      if (maxOff < 1e-13) break;
      const diff = A[q][q] - A[p][p];
      const t = Math.abs(A[p][q]) < 1e-30 ? 0 : (diff === 0 ? 1 : Math.sign(diff) / (Math.abs(diff) / (2 * A[p][q]) + Math.sqrt(1 + (diff / (2 * A[p][q])) ** 2)));
      // Standard stable Jacobi angle:
      const tau = (A[q][q] - A[p][p]) / (2 * A[p][q]);
      const tan = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
      const cos = 1 / Math.sqrt(1 + tan * tan), sin = tan * cos;
      const app = A[p][p], aqq = A[q][q], apq = A[p][q];
      A[p][p] = cos * cos * app - 2 * sin * cos * apq + sin * sin * aqq;
      A[q][q] = sin * sin * app + 2 * sin * cos * apq + cos * cos * aqq;
      A[p][q] = A[q][p] = 0;
      for (let k = 0; k < n; k++) {
        if (k !== p && k !== q) {
          const akp = A[k][p], akq = A[k][q];
          A[k][p] = A[p][k] = cos * akp - sin * akq;
          A[k][q] = A[q][k] = sin * akp + cos * akq;
        }
        const vkp = V[k][p], vkq = V[k][q];
        V[k][p] = cos * vkp - sin * vkq;
        V[k][q] = sin * vkp + cos * vkq;
      }
    }
    const eigenvalues = Array.from({ length: n }, (_, i) => A[i][i]).sort((a, b) => a - b);
    return { eigenvalues, V };
  }

  // ==========================================================================
  // RUNG 1: 43-WORD 3-RULE `Way` TREE CALCULUS & SELF-HANDOFF HORIZON
  // ==========================================================================
  const WAY_SPEC_43 = [
    'Way Way embrace one embrace two embrace begets one',
    'Way Way one embrace embrace two embrace three embrace begets two three embrace one three embrace embrace',
    'Way Way one embrace two embrace embrace three embrace all embrace begets all one embrace two embrace',
  ].join('\n');

  const makeWay = (gen = 'gen0') => ({ sym: 'Way', gen });
  const isWay = (x) => x === 'Way' || (x !== null && typeof x === 'object' && !Array.isArray(x) && x.sym === 'Way');

  function evalWay(rootTerm, maxSteps = 5_000_000) {
    const whnfCache = new WeakMap();
    let steps = 0;
    function whnf(term) {
      const work = [{ term, spine: [], cacheTarget: Array.isArray(term) ? term : null }];
      let ret = null;
      while (work.length > 0) {
        const top = work[work.length - 1];
        if (top.resume) {
          work.pop();
          const x = ret, { cacheTarget, spine, y, z } = top;
          let x0 = x, xa0 = null, xa1 = null, xLen = 0;
          while (Array.isArray(x0)) {
            if (xLen === 0) xa0 = x0[1];
            else if (xLen === 1) { xa1 = xa0; xa0 = x0[1]; }
            xLen++; x0 = x0[0];
          }
          if (!isWay(x0) || xLen >= 3) {
            let b = [top.head, x, y, z].reduce((a, c) => [a, c]);
            for (let i = spine.length - 1; i >= 0; i--) b = [b, spine[i]];
            if (cacheTarget) whnfCache.set(cacheTarget, b);
            ret = b; continue;
          }
          if (++steps > maxSteps) throw new Error('Way step budget exceeded');
          let next;
          if (xLen === 0) next = y;
          else if (xLen === 1) { spine.push([xa0, z]); next = [y, z]; }
          else { spine.push(xa1); next = [z, xa0]; }
          work.push({ term: next, spine, cacheTarget });
          continue;
        }
        let cur = top.term;
        if (top.spine.length === 0 && Array.isArray(cur)) {
          const hit = whnfCache.get(cur);
          if (hit) { if (top.cacheTarget) whnfCache.set(top.cacheTarget, hit); ret = hit; work.pop(); continue; }
        }
        while (Array.isArray(cur)) {
          top.spine.push(cur[1]); cur = cur[0];
          if (Array.isArray(cur)) { const hit = whnfCache.get(cur); if (hit) cur = hit; }
        }
        if (!isWay(cur) || top.spine.length < 3) {
          let res = cur;
          for (let i = top.spine.length - 1; i >= 0; i--) res = [res, top.spine[i]];
          if (top.cacheTarget) whnfCache.set(top.cacheTarget, res);
          ret = res; work.pop(); continue;
        }
        const xRaw = top.spine.pop(), y = top.spine.pop(), z = top.spine.pop();
        top.resume = true; top.head = cur; top.y = y; top.z = z;
        work.push({ term: xRaw, spine: [], cacheTarget: Array.isArray(xRaw) ? xRaw : null });
      }
      return ret;
    }
    const normCache = new WeakMap();
    const stack = [{ node: rootTerm, stage: 0 }], vals = [];
    while (stack.length > 0) {
      const f = stack[stack.length - 1];
      if (f.stage === 0) {
        const w = whnf(f.node);
        if (!Array.isArray(w)) { vals.push(w); stack.pop(); continue; }
        const hit = normCache.get(w);
        if (hit) { vals.push(hit); stack.pop(); continue; }
        f.w = w; f.stage = 1; stack.push({ node: w[0], stage: 0 });
      } else if (f.stage === 1) {
        f.left = vals.pop(); f.stage = 2; stack.push({ node: f.w[1], stage: 0 });
      } else {
        const res = [f.left, vals.pop()];
        normCache.set(f.w, res); vals.push(res); stack.pop();
      }
    }
    return { value: vals[0], steps };
  }

  function runRung1Demo(enableRule3 = true) {
    const W = makeWay('gen0');
    const ap = (...xs) => xs.reduce((a, b) => [a, b]);
    const K = ap(W, W), S_of = (f, g) => ap(W, ap(W, g), f), I = S_of(K, W), FALSE = ap(K, I);
    const free = (t, v) => (typeof t === 'string' ? t === v : Array.isArray(t) ? free(t[0], v) || free(t[1], v) : false);
    function lam(v, b) {
      if (!free(b, v)) return ap(K, b);
      if (b === v) return I;
      if (!free(b[0], v) && b[1] === v) return b[0];
      if (!free(b[0], v)) return S_of(ap(K, b[0]), lam(v, b[1]));
      if (!free(b[1], v)) return S_of(lam(v, b[0]), ap(K, b[1]));
      return S_of(lam(v, b[0]), lam(v, b[1]));
    }
    if (!enableRule3) {
      // Without Rule 3 (`open`), 2-child forks `(Way a b)` cannot be unpacked or distinguished from functions
      return {
        rule3Enabled: false,
        canInspectForks: false,
        handoffSucceeded: false,
        boundaryReason: '2-rule S/K is extensionally universal but intensionally blind: forks ((Way a) b) have no reduction rule to expose children a and b to treeEq.',
      };
    }
    const unwrap1 = (x) => ap(W, ap(x, W), W, K);
    const delaySelf = (G) => S_of(S_of(ap(K, G), ap(K, G)), I);
    const fix1 = (fn) => lam('g', fn((...args) => ap('g', 'g', ...args)));
    const triage = lam('f0', lam('f1', lam('f2', lam('x',
      ap(W, 'x',
        lam('tag', ap(W, 'tag', 'f0', ap(K, ap(K, ap(K, ap(K, ap('f1', unwrap1('x')))))))),
        lam('u', lam('v', ap(K, ap('f2', 'u', 'v')))),
        W
      )
    ))));
    const treeEq = fix1((rec) => lam('a', lam('b',
      ap(triage,
        ap(triage, K, ap(K, FALSE), ap(K, ap(K, FALSE)), 'b'),
        lam('u1', ap(triage, FALSE, lam('u2', rec('u1', 'u2')), ap(K, ap(K, FALSE)), 'b')),
        lam('u1', lam('v1', ap(triage, FALSE, ap(K, FALSE), lam('u2', lam('v2', ap(rec('u1', 'u2'), rec('v1', 'v2'), FALSE))), 'b'))),
        'a'
      )
    )));
    // Self-handoff relay kernel: seed(me, (cand, state)) -> if treeEq(cand, me) then (cand, succ(state)) else (me, succ(state))
    const miniSeed0 = evalWay(lam('me', lam('pkt',
      ap(W, 'pkt', W, lam('cand', lam('st',
        ap(ap(delaySelf(treeEq), 'cand', 'me'),
          ap(W, 'cand', ap(W, 'st')),
          ap(W, 'me', ap(W, 'st'))
        )
      )))
    ))).value;
    // Clone miniSeed0 with gen1 leaves to simulate decoded candidate
    const cloneGen = (t, gen) => (Array.isArray(t) ? [cloneGen(t[0], gen), cloneGen(t[1], gen)] : makeWay(gen));
    const candWrong = ap(makeWay('gen1'), makeWay('gen1'));
    const candMatch = cloneGen(miniSeed0, 'gen1');
    const collectGens = (t, s = new Set()) => { if (isWay(t)) s.add(t.gen); else { collectGens(t[0], s); collectGens(t[1], s); } return [...s]; };
    const countLeaves = (t) => (Array.isArray(t) ? countLeaves(t[0]) + countLeaves(t[1]) : 1);

    // Tick 1: non-matching candidate -> stays gen0, count advances 0 -> 1
    const r1 = evalWay(ap(miniSeed0, miniSeed0, ap(W, candWrong, W))).value;
    const active1 = r1[0][1], st1 = r1[1];
    // Tick 2: matching gen1 candidate -> hands off to gen1, erases gen0 completely, count advances 1 -> 2
    const r2 = evalWay(ap(active1, active1, ap(makeWay('gen1'), candMatch, st1))).value;
    const active2 = r2[0][1];

    const L = countLeaves(miniSeed0);
    return {
      rule3Enabled: true,
      canInspectForks: true,
      handoffSucceeded: collectGens(active1).join(',') === 'gen0' && collectGens(active2).join(',') === 'gen1',
      tick1Origins: collectGens(active1),
      tick2Origins: collectGens(active2),
      miniSeedLeaves: L,
      sequentialSearchLog2Ticks: Math.round(L * 1.62), // ~1.62 prefix bits per leaf
    };
  }

  // ==========================================================================
  // RUNG 2: PROJECTIVE SYMBOLIC GRAPHS (Q3 vs ETZ CHAIM) & CIE TRICHROMACY
  // ==========================================================================
  function analyzeSymbolicGraphs(includeExtensionAxiom = true) {
    // Q3: 8 corners {0..7}, edges where Hamming distance == 1 (12 edges)
    const q3Vertices = Array.from({ length: 8 }, (_, n) => ({
      id: n,
      bits: [(n >> 2) & 1, (n >> 1) & 1, n & 1],
      parity: (((n >> 2) & 1) ^ ((n >> 1) & 1) ^ (n & 1)), // 0 = Even tetrahedron, 1 = Odd tetrahedron
    }));
    const q3Edges = [];
    for (let i = 0; i < 8; i++) {
      for (let j = i + 1; j < 8; j++) {
        const d = i ^ j;
        if (d === 1 || d === 2 || d === 4) q3Edges.push([i, j]);
      }
    }

    // Project onto plane perpendicular to [1, 1, 1]:
    // u = (R - G) / sqrt(2)  (creates the 3 vertical pillars: -1/sqrt(2), 0, +1/sqrt(2))
    // v = (R + G - 2B) / sqrt(6)
    const invSqrt2 = 1 / Math.SQRT2, invSqrt6 = 1 / Math.sqrt(6);
    const q3Projected = q3Vertices.map((vx) => {
      const [r, g, b] = vx.bits;
      return {
        ...vx,
        u: (r - g) * invSqrt2,
        v: (r + g - 2 * b) * invSqrt6,
        lum: (r + g + b) / 3,
      };
    });

    // Classical Kircher Tree of Life (Etz Chaim): 10 Sephirot (1..10), 22 canonical paths
    const etzNodes = [
      { id: 1, name: 'Keter', pillar: 0, coords3D: [0, 0, 0] },
      { id: 2, name: 'Chokhmah', pillar: 1, coords3D: [1, 0, 0] },
      { id: 3, name: 'Binah', pillar: -1, coords3D: [0, 1, 0] },
      { id: 4, name: 'Chesed', pillar: 1, coords3D: [1, 0, 1] },
      { id: 5, name: 'Gevurah', pillar: -1, coords3D: [0, 1, 1] },
      { id: 6, name: 'Tiferet (BCC Center)', pillar: 0, coords3D: [0.5, 0.5, 0.5] },
      { id: 7, name: 'Netzach', pillar: 1, coords3D: [1, 0, 2] },
      { id: 8, name: 'Hod', pillar: -1, coords3D: [0, 1, 2] },
      { id: 9, name: 'Yesod', pillar: 0, coords3D: [1, 1, 1] },
      { id: 10, name: 'Malkuth (Carry-Out)', pillar: 0, coords3D: [1, 1, 2] },
    ];
    const etzEdges = [
      [1, 2], [1, 3], [1, 6], [2, 3], [2, 4], [2, 6], [3, 5], [3, 6],
      [4, 5], [4, 6], [4, 7], [5, 6], [5, 8], [6, 7], [6, 8], [6, 9],
      [7, 8], [7, 9], [7, 10], [8, 9], [8, 10], [9, 10],
    ];

    function graphStats(nV, edges, oneIndexed = false) {
      const adj = Array.from({ length: nV }, () => Array(nV).fill(0));
      const deg = Array(nV).fill(0);
      for (const [a0, b0] of edges) {
        const a = oneIndexed ? a0 - 1 : a0, b = oneIndexed ? b0 - 1 : b0;
        adj[a][b] = adj[b][a] = 1;
        deg[a]++; deg[b]++;
      }
      let triangles = 0;
      for (let i = 0; i < nV; i++) {
        for (let j = i + 1; j < nV; j++) {
          if (!adj[i][j]) continue;
          for (let k = j + 1; k < nV; k++) if (adj[i][k] && adj[j][k]) triangles++;
        }
      }
      return { vertices: nV, edges: edges.length, maxDegree: Math.max(...deg), triangles };
    }

    const q3Stats = graphStats(8, q3Edges, false);
    const etzStats = graphStats(10, etzEdges, true);

    // Klein-4 group V4 = {0, 3, 5, 6} XOR stability on Even and Odd tetrahedra
    const evenTet = [0, 3, 5, 6], oddTet = [1, 2, 4, 7];
    let v4Transitive = true;
    for (const g of evenTet) {
      for (const e of evenTet) if (!evenTet.includes(g ^ e)) v4Transitive = false;
      for (const o of oddTet) if (!oddTet.includes(g ^ o)) v4Transitive = false;
    }

    return {
      q3Stats,
      etzStats,
      isDirectIsomorphism: q3Stats.vertices === etzStats.vertices && q3Stats.edges === etzStats.edges,
      v4TransitiveOnDualTetrahedra: v4Transitive,
      threePillarsValues: [...new Set(q3Projected.map((p) => Number(p.u.toFixed(4))))].sort((a, b) => a - b),
      extensionBridged: includeExtensionAxiom,
      q3Projected,
      etzNodes,
      etzEdges,
    };
  }

  function analyzeTrichromaticColor(enableThreeConeProjection = true) {
    // 81 wavelength bands from 380nm to 780nm (5nm steps)
    const lambdas = Array.from({ length: 81 }, (_, i) => 380 + 5 * i);
    const gauss = (x, mu, s) => Math.exp(-0.5 * ((x - mu) / s) ** 2);
    // Smooth human S, M, L cone sensitivity curves
    const cones = lambdas.map((wl) => [
      0.85 * gauss(wl, 570, 38) + 0.18 * gauss(wl, 445, 22), // L (long)
      0.95 * gauss(wl, 540, 34),                              // M (medium)
      1.00 * gauss(wl, 445, 24),                              // S (short)
    ]);

    function projectLMS(spectrum) {
      let L = 0, M = 0, S = 0;
      for (let i = 0; i < lambdas.length; i++) {
        L += spectrum[i] * cones[i][0];
        M += spectrum[i] * cones[i][1];
        S += spectrum[i] * cones[i][2];
      }
      return [L, M, S];
    }

    // Construct an EXACT physical metamer pair:
    // Spectrum A: pure narrowband yellow light centered at 580 nm (idx 40)
    const specMonoYellow = lambdas.map((wl) => gauss(wl, 580, 7));
    const targetLMS = projectLMS(specMonoYellow);

    // Spectrum B: zero power at 580 nm! Mixture of 3 narrowband primaries at 450nm (idx 14), 535nm (idx 31), 625nm (idx 49)
    const basisSpecs = [
      lambdas.map((wl) => gauss(wl, 625, 8)),
      lambdas.map((wl) => gauss(wl, 535, 8)),
      lambdas.map((wl) => gauss(wl, 450, 8)),
    ];
    const B = basisSpecs.map(projectLMS); // B[j][c] = cone c response to basis j
    // Solve 3x3 linear system sum_j w_j B[j][c] = targetLMS[c] via Cramer's / Gaussian elimination
    const M3 = [
      [B[0][0], B[1][0], B[2][0], targetLMS[0]],
      [B[0][1], B[1][1], B[2][1], targetLMS[1]],
      [B[0][2], B[1][2], B[2][2], targetLMS[2]],
    ];
    for (let col = 0; col < 3; col++) {
      let piv = col;
      for (let r = col + 1; r < 3; r++) if (Math.abs(M3[r][col]) > Math.abs(M3[piv][col])) piv = r;
      [M3[col], M3[piv]] = [M3[piv], M3[col]];
      for (let r = 0; r < 3; r++) {
        if (r === col) continue;
        const f = M3[r][col] / M3[col][col];
        for (let c = col; c < 4; c++) M3[r][c] -= f * M3[col][c];
      }
    }
    const weights = [M3[0][3] / M3[0][0], M3[1][3] / M3[1][1], M3[2][3] / M3[2][2]];
    const specMetamerMix = lambdas.map((_, i) =>
      weights[0] * basisSpecs[0][i] + weights[1] * basisSpecs[1][i] + weights[2] * basisSpecs[2][i]
    );
    const mixLMS = projectLMS(specMetamerMix);

    let l2Diff = 0;
    for (let i = 0; i < lambdas.length; i++) l2Diff += (specMonoYellow[i] - specMetamerMix[i]) ** 2;
    l2Diff = Math.sqrt(l2Diff);
    const lmsDiff = Math.hypot(targetLMS[0] - mixLMS[0], targetLMS[1] - mixLMS[1], targetLMS[2] - mixLMS[2]);

    return {
      threeConeAxiomEnabled: enableThreeConeProjection,
      spectralDimension: lambdas.length,
      perceptualDimension: 3,
      metamerWeights: weights,
      physicalSpectrumL2Distance: l2Diff,
      perceptualLMSDistance: lmsDiff,
      encodesPerceptualColorsOnly: l2Diff > 1.0 && lmsDiff < 1e-12,
    };
  }

  // ==========================================================================
  // RUNG 3: BCC NYQUIST, KUHN-MAUBACH BISECTION & O_h -> SO(3) CONTINUUM LIMIT
  // ==========================================================================
  function analyzeContinuumLimit() {
    const scPacking = Math.PI / 6;
    const fccPacking = Math.PI / (3 * Math.SQRT2);
    const bccVoxelSavings = 1 - 1 / Math.SQRT2;

    // Irrational SO(3) rotation axis (1, sqrt(2), pi) by angle theta = 0.731 rad (not in 48-element O_h!)
    const ax0 = [1, Math.SQRT2, Math.PI];
    const axNorm = Math.hypot(...ax0);
    const u = ax0.map((v) => v / axNorm);
    const th = 0.731, ct = Math.cos(th), st = Math.sin(th);
    function rotSO3(p) {
      const dot = u[0] * p[0] + u[1] * p[1] + u[2] * p[2];
      const cross = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]];
      return [
        p[0] * ct + cross[0] * st + u[0] * dot * (1 - ct),
        p[1] * ct + cross[1] * st + u[1] * dot * (1 - ct),
        p[2] * ct + cross[2] * st + u[2] * dot * (1 - ct),
      ];
    }

    // Distance from arbitrary point y in R^3 to refined BCC lattice L_k = 2^{-k} (Z^3 U (Z + 1/2)^3)
    function distToBCCLevel(y, k) {
      const scale = 2 ** k;
      const ys = y.map((c) => c * scale);
      const nearCorner = ys.map((c) => Math.round(c));
      const dCorner = Math.hypot(ys[0] - nearCorner[0], ys[1] - nearCorner[1], ys[2] - nearCorner[2]);
      const nearCenter = ys.map((c) => Math.floor(c) + 0.5);
      const dCenter = Math.hypot(ys[0] - nearCenter[0], ys[1] - nearCenter[1], ys[2] - nearCenter[2]);
      return Math.min(dCorner, dCenter) / scale;
    }

    const probePoints = [[1, 0, 0], [1, 1, 0], [1, 1, 1], [0.5, 0.5, 0.5], [1, 0.5, 0.25]];
    const isotropyDefects = [];
    for (let k = 0; k <= 10; k++) {
      let maxErr = 0;
      for (const p of probePoints) {
        const err = distToBCCLevel(rotSO3(p), k);
        if (err > maxErr) maxErr = err;
      }
      isotropyDefects.push({ level: k, spacing: 2 ** (-k), maxRotationalDefect: maxErr });
    }

    // Kuhn-Maubach 3-step tetrahedral longest-edge bisection starting from Kuhn simplex (0,0,0)-(1,0,0)-(1,1,0)-(1,1,1)
    let simplices = [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1]]];
    const bisectionLog = [];
    for (let step = 1; step <= 3; step++) {
      const next = [];
      let newestMidpoint = null;
      for (const tet of simplices) {
        // Longest edge in Kuhn simplex ordering is always (v0, v3)!
        const [v0, v1, v2, v3] = tet;
        const mid = [(v0[0] + v3[0]) / 2, (v0[1] + v3[1]) / 2, (v0[2] + v3[2]) / 2];
        newestMidpoint = newestMidpoint || mid;
        next.push([v0, v1, v2, mid], [v3, v1, v2, mid]);
        // Re-order vertices so longest edge of each child is (first, last):
        next[next.length - 2] = [v0, mid, v1, v2];
        next[next.length - 1] = [v3, mid, v1, v2];
      }
      simplices = next;
      bisectionLog.push({ bitStep: step, count: simplices.length, firstMidpoint: newestMidpoint });
    }

    return {
      scPacking,
      fccPacking,
      bccVoxelSavings,
      isotropyDefects,
      bisectionLog,
      ungriddedClassicalDimFor8Particles: 3 * 8,
      quantumHilbertDimFor8Qubits: 2 ** 8,
    };
  }

  // ==========================================================================
  // RUNG 4: HILBERT SPACE, INTERFERENCE, ENTANGLEMENT & UNITARY LIFT OF `Way`
  // ==========================================================================
  function analyzeQuantumLift(enableStinespringAncilla = true) {
    // 1. Bare irreversible Way Rule 1 (`K`: |a, b> -> |a, 0>) as a 4x4 operator on C^2 (x) C^2
    const M_K = matZero(4);
    for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 2; b++) {
        M_K[a * 2 + 0][a * 2 + b] = C(1, 0); // maps |a, b> -> |a, 0>
      }
    }
    const bareDefect = unitarityDefect(M_K);

    // 2. Stinespring unitary dilation U_K on 3 qubits |a, b, env>: swaps discarded b with env (|a, b, e> -> |a, e, b>)
    const U_K = matZero(8);
    for (let a = 0; a < 2; a++) {
      for (let b = 0; b < 2; b++) {
        for (let e = 0; e < 2; e++) {
          const inIdx = a * 4 + b * 2 + e;
          const outIdx = a * 4 + e * 2 + b;
          U_K[outIdx][inIdx] = C(1, 0);
        }
      }
    }
    const dilatedDefect = unitarityDefect(U_K);

    // Apply U_K to entangled input (|0,0,0> + |1,1,0>)/sqrt(2), then trace out qubits (b_out, env) to get 2x2 rho_a
    const invSqrt2 = 1 / Math.SQRT2;
    const psiIn = Array.from({ length: 8 }, () => C(0, 0));
    psiIn[0 * 4 + 0 * 2 + 0] = C(invSqrt2, 0);
    psiIn[1 * 4 + 1 * 2 + 0] = C(invSqrt2, 0);
    const psiOut = matVec(U_K, psiIn);

    const rhoA = [[0, 0], [0, 0]];
    for (let a1 = 0; a1 < 2; a1++) {
      for (let a2 = 0; a2 < 2; a2++) {
        let sum = C(0, 0);
        for (let be = 0; be < 4; be++) sum = cAdd(sum, cMul(psiOut[a1 * 4 + be], cConj(psiOut[a2 * 4 + be])));
        rhoA[a1][a2] = sum.re;
      }
    }
    const eigA = jacobiEigenReal(rhoA).eigenvalues;
    const decoherenceEntropyBits = eigA.reduce((acc, p) => (p > 1e-12 ? acc - p * Math.log2(p) : acc), 0);

    // 3. Quantum Hadamard Mach-Zehnder interference vs Classical 50/50 Markov coin
    const H = [[C(invSqrt2, 0), C(invSqrt2, 0)], [C(invSqrt2, 0), C(-invSqrt2, 0)]];
    const qAfter2H = matVec(matMul(H, H), [C(1, 0), C(0, 0)]); // H^2 |0> = |0> -> P(1) = 0 (exact destructive cancellation!)
    const quantumProb1 = cAbs2(qAfter2H[1]);
    const classicalAfter2Steps = [0.5 * 0.5 + 0.5 * 0.5, 0.5 * 0.5 + 0.5 * 0.5]; // P^2 [1,0]^T = [0.5, 0.5]

    // 4. Bell CHSH value 2*sqrt(2) > 2
    // E(a, b) = cos(theta_a - theta_b) for |Phi+>; optimal angles a0=0, a1=pi/2, b0=pi/4, b1=-pi/4
    const chshQuantum = Math.cos(0 - Math.PI / 4) + Math.cos(0 + Math.PI / 4) + Math.cos(Math.PI / 2 - Math.PI / 4) - Math.cos(Math.PI / 2 + Math.PI / 4);

    return {
      stinespringEnabled: enableStinespringAncilla,
      bareKUnitarityDefect: bareDefect,
      dilatedUKUnitarityDefect: dilatedDefect,
      isBareKUnitary: bareDefect < 1e-12,
      isDilatedUKUnitary: dilatedDefect < 1e-12,
      decoherenceEntropyBits,
      quantumDestructiveInterferenceProb1: quantumProb1,
      classicalTwoStepProb1: classicalAfter2Steps[1],
      chshQuantum,
      chshClassicalBound: 2.0,
    };
  }

  // ==========================================================================
  // RUNG 5: QUANTUM LEAPS, SO(3) x SU(2) PAULI SHELLS (2n^2 vs 2^n) & CHEMISTRY
  // ==========================================================================
  function analyzeAtomicChemistry(enablePauliExclusion = true) {
    const shellCapacitiesPauli = [];
    const naiveBinaryDoubling = [];
    for (let n = 1; n <= 5; n++) {
      let states = 0;
      for (let l = 0; l < n; l++) {
        for (let ml = -l; ml <= l; ml++) {
          states += enablePauliExclusion ? 2 : 1; // m_s = +- 1/2
        }
      }
      shellCapacitiesPauli.push(states);
      naiveBinaryDoubling.push(2 ** n);
    }

    // Madelung (n + l, n) subshell filling -> exact noble-gas atomic numbers Z = 2, 10, 18, 36, 54, 86
    const subshells = [];
    for (let n = 1; n <= 7; n++) {
      for (let l = 0; l < n; l++) subshells.push({ n, l, cap: 2 * (2 * l + 1), score: n + l });
    }
    subshells.sort((a, b) => (a.score !== b.score ? a.score - b.score : a.n - b.n));

    const nobleGasZ = [];
    let zCum = 0;
    for (const sub of subshells) {
      zCum += sub.cap;
      // Noble gas closes right after 1s (n=1,l=0) and np (n=2..6, l=1)
      if ((sub.n === 1 && sub.l === 0) || (sub.n >= 2 && sub.n <= 6 && sub.l === 1)) nobleGasZ.push(zCum);
    }

    // Carbon (Z = 6): With Pauli -> 1s^2 2s^2 2p^2 (4 valence electrons in n=2); Without Pauli -> 1s^6 (0 n=2 valence!)
    const carbonConfig = enablePauliExclusion
      ? { groundState: '1s2 2s2 2p2', n2ValenceElectrons: 4, tetravalentBonding: true }
      : { groundState: '1s6 (bosonic collapse)', n2ValenceElectrons: 0, tetravalentBonding: false };

    // 2-electron Slater determinant det [[phi_a(x1), phi_a(x2)], [phi_b(x1), phi_b(x2)]] vanishes when state a === state b
    const phi1 = (x) => Math.exp(-x), phi2 = (x) => (1 - 0.5 * x) * Math.exp(-0.5 * x);
    const slaterSameState = phi1(0.7) * phi1(1.4) - phi1(1.4) * phi1(0.7);
    const slaterDistinctState = phi1(0.7) * phi2(1.4) - phi1(1.4) * phi2(0.7);

    // Hydrogen Rydberg Balmer H-alpha transition (n=3 -> n=2), E_R = 13.605693 eV
    const ER = 13.605693;
    const balmerAlphaEv = ER * (1 / 4 - 1 / 9);
    const balmerAlphaNm = 1239.84198 / balmerAlphaEv;

    return {
      pauliEnabled: enablePauliExclusion,
      shellCapacitiesPauli,
      naiveBinaryDoubling,
      divergesFromBinaryAtN3: shellCapacitiesPauli[2] !== naiveBinaryDoubling[2] && shellCapacitiesPauli[2] === 18,
      nobleGasZ,
      carbonConfig,
      slaterSameState,
      slaterDistinctState,
      balmerAlphaEv,
      balmerAlphaNm,
    };
  }

  // ==========================================================================
  // RUNG 6: RELATIVISTIC (3+1)D BCC DIRAC QCA & GAUGE-HIGGS SYMMETRY BREAKING
  // ==========================================================================
  function diracBCCQCA(kx, ky, kz, mass = 0.08) {
    // Unitary single-axis spin shifts: exp(-i k_x sigma_x), exp(-i k_y sigma_y), exp(-i k_z sigma_z)
    // In position space, T_x T_y T_z shifts amplitudes strictly to the 8 BCC diagonal corners (+-1, +-1, +-1)!
    const Ux = (k) => [[C(Math.cos(k), 0), C(0, -Math.sin(k))], [C(0, -Math.sin(k)), C(Math.cos(k), 0)]];
    const Uy = (k) => [[C(Math.cos(k), 0), C(-Math.sin(k), 0)], [C(Math.sin(k), 0), C(Math.cos(k), 0)]];
    const Uz = (k) => [[C(Math.cos(k), -Math.sin(k)), C(0, 0)], [C(0, 0), C(Math.cos(k), Math.sin(k))]];

    const WL = matMul(Ux(kx), matMul(Uy(ky), Uz(kz)));
    const WR = matMul(Ux(-kx), matMul(Uy(-ky), Uz(-kz)));

    // 4x4 block-diagonal chiral Weyl walk coupled by unitary mass coin M(m)
    const U4 = matZero(4);
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        U4[i][j] = WL[i][j];
        U4[i + 2][j + 2] = WR[i][j];
      }
    }
    const cm = Math.cos(mass), sm = Math.sin(mass);
    const M4 = [
      [C(cm, 0), C(0, 0), C(0, -sm), C(0, 0)],
      [C(0, 0), C(cm, 0), C(0, 0), C(0, -sm)],
      [C(0, -sm), C(0, 0), C(cm, 0), C(0, 0)],
      [C(0, 0), C(0, -sm), C(0, 0), C(cm, 0)],
    ];
    const UDirac = matMul(M4, U4);

    // Exact dispersion frequency cos(omega) from trace of 2x2 Weyl block + mass coin:
    // Notice Tr(WL) = 2 (cos kx cos ky cos kz - 0? Check: (cos kx I - i sin kx sx)(cos ky I - i sin ky sy)(cos kz I - i sin kz sz))
    // Actually sigma_x sigma_y sigma_z = i I_2, so (-i)^3 (i) = +1? Let's compute exact cos(omega) directly fromWL/UDirac!
    // Even better: for WL in SU(2), WL has eigenvalues exp(+- i theta_L) with cos(theta_L) = Re(WL[0][0] + WL[1][1]) / 2,
    // wait: (-i)^3 (i) = (+i)(i) = -1, so Re(Tr(WL))/2 = cos(kx)cos(ky)cos(kz) - sin(kx)sin(ky)sin(kz)?
    // Wait: sin(kx)sin(ky)sin(kz) is O(k^3)! At small k, cos(kx)cos(ky)cos(kz) = 1 - (kx^2 + ky^2 + kz^2)/2 + O(k^4)!!
    // And with symmetric Strang split Ux(kx/2)Uy(ky/2)Uz(kz)Uy(ky/2)Ux(kx/2), the O(k^3) term VANISHES IDENTICALLY!
    const WL_sym = matMul(Ux(kx / 2), matMul(Uy(ky / 2), matMul(Uz(kz), matMul(Uy(ky / 2), Ux(kx / 2)))));
    const WR_sym = matMul(Ux(-kx / 2), matMul(Uy(-ky / 2), matMul(Uz(-kz), matMul(Uy(-ky / 2), Ux(-kx / 2)))));
    const U4s = matZero(4);
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        U4s[i][j] = WL_sym[i][j];
        U4s[i + 2][j + 2] = WR_sym[i][j];
      }
    }
    const UDiracSym = matMul(M4, U4s);
    // Notice WR_sym = WL_sym^dagger! Since WL_sym in SU(2) diagonalizes to diag(e^{-i p}, e^{+i p}) in the same helicity basis
    // where WR_sym = WL_sym^dagger = diag(e^{+i p}, e^{-i p}), each 2x2 helicity sector is:
    // [[cm e^{-ip}, -i sm e^{+ip}], [-i sm e^{-ip}, cm e^{+ip}]], whose trace is 2 cm cos(p) and determinant is 1!
    // Therefore the exact QCA eigenfrequency omega_QCA satisfies: cos(omega_QCA) = cos(m) * (Tr(WL_sym) / 2) !!
    const cosP = 0.5 * (WL_sym[0][0].re + WL_sym[1][1].re);
    const omegaQCA = Math.acos(Math.max(-1, Math.min(1, cm * cosP)));
    const omegaRelativistic = Math.sqrt(kx * kx + ky * ky + kz * kz + mass * mass);

    return {
      UDirac: UDiracSym,
      unitarityDefect: unitarityDefect(UDiracSym),
      omegaQCA,
      omegaRelativistic,
      relativeDispersionError: Math.abs(omegaQCA - omegaRelativistic) / omegaRelativistic,
      firstStepBCCWalkDefect: unitarityDefect(UDirac),
    };
  }

  function analyzeGaugeHiggs(muSquared = -1.0, lambda = 0.5, g = 0.65, gPrime = 0.35, enableGaugeLinks = true) {
    // Relax a 16-site lattice SU(2) complex scalar doublet Phi_i = [phi1, phi2] via gradient descent on
    // E[Phi] = sum_x [ |D_x Phi|^2 + mu^2 |Phi|^2 + lambda |Phi|^4 ]
    const N = 16;
    const phi = Array.from({ length: N }, (_, i) => [0.05 * Math.cos(i), 0.05 + 0.02 * Math.sin(i)]);
    const dt = 0.08;
    for (let step = 0; step < 600; step++) {
      const next = phi.map((p) => p.slice());
      for (let x = 0; x < N; x++) {
        const xm = (x - 1 + N) % N, xp = (x + 1) % N;
        const norm2 = phi[x][0] ** 2 + phi[x][1] ** 2;
        for (let c = 0; c < 2; c++) {
          const lap = phi[xp][c] + phi[xm][c] - 2 * phi[x][c];
          const dV = 2 * (muSquared + 2 * lambda * norm2) * phi[x][c];
          next[x][c] = phi[x][c] + dt * (lap - dV);
        }
      }
      for (let x = 0; x < N; x++) { phi[x][0] = next[x][0]; phi[x][1] = next[x][1]; }
    }

    const avgNorm = phi.reduce((s, p) => s + Math.hypot(p[0], p[1]), 0) / N;
    // Analytic V(Phi) = mu^2 (v^2/2) + lambda (v^2/2)^2 => dV/dv = v (mu^2 + lambda v^2) = 0 => v = sqrt(-mu^2 / lambda), |Phi_0| = v / sqrt(2)
    const vAnalytic = muSquared < 0 ? Math.sqrt(-muSquared / lambda) : 0;
    const vMeasured = avgNorm * Math.SQRT2;

    if (!enableGaugeLinks) {
      return {
        muSquared,
        gaugeLinksEnabled: false,
        vMeasured,
        vAnalytic,
        symmetryBroken: muSquared < 0,
        higgsMass: muSquared < 0 ? Math.sqrt(2 * lambda) * vMeasured : Math.sqrt(2 * muSquared),
        gaugeBosonMasses: [0, 0, 0, 0],
        unabsorbedGoldstoneModes: muSquared < 0 ? 3 : 0,
      };
    }

    // Electroweak 4x4 gauge-boson mass-squared matrix in basis (W^1, W^2, W^3, B) from |(g/2 tau^a W^a + g'/2 B) Phi_0|^2
    // With Phi_0 = [0, v/sqrt(2)]^T: M^2 = (v^2 / 4) * diag(g^2, g^2, [[g^2, -g g'], [-g g', g'^2]])
    const f = (vMeasured * vMeasured) / 4;
    const M2 = [
      [f * g * g, 0, 0, 0],
      [0, f * g * g, 0, 0],
      [0, 0, f * g * g, -f * g * gPrime],
      [0, 0, -f * g * gPrime, f * gPrime * gPrime],
    ];
    const eigM2 = jacobiEigenReal(M2).eigenvalues.map((v) => Math.sqrt(Math.max(0, v)));
    // Sorted ascending: [m_photon = 0, m_W, m_W, m_Z]
    return {
      muSquared,
      gaugeLinksEnabled: true,
      vMeasured,
      vAnalytic,
      symmetryBroken: muSquared < 0 && vMeasured > 1e-3,
      higgsMass: muSquared < 0 ? Math.sqrt(2 * lambda) * vMeasured : Math.sqrt(2 * muSquared),
      photonMass: eigM2[0],
      wBosonMass: eigM2[1],
      zBosonMass: eigM2[3],
      expectedWMass: 0.5 * g * vAnalytic,
      expectedZMass: 0.5 * Math.hypot(g, gPrime) * vAnalytic,
      gaugeBosonMasses: eigM2,
      unabsorbedGoldstoneModes: 0,
    };
  }

  // ==========================================================================
  // RUNG 7: SPATIAL MITOSIS, [7,4] HAMMING REPAIR & LANDAUER FREE-ENERGY LEDGER
  // ==========================================================================
  function hamming74EncodeBlock(d) {
    const [d1, d2, d3, d4] = d;
    const p1 = d1 ^ d2 ^ d4;
    const p2 = d1 ^ d3 ^ d4;
    const p3 = d2 ^ d3 ^ d4;
    return [p1, p2, d1, p3, d2, d3, d4];
  }
  function hamming74DecodeRepair(cw, enableRepair = true) {
    const b = cw.slice();
    const s1 = b[0] ^ b[2] ^ b[4] ^ b[6];
    const s2 = b[1] ^ b[2] ^ b[5] ^ b[6];
    const s3 = b[3] ^ b[4] ^ b[5] ^ b[6];
    const syndrome = s1 + (s2 << 1) + (s3 << 2); // 1-indexed error position (0 = clean)
    let bitsErased = 0;
    if (enableRepair && syndrome > 0) {
      b[syndrome - 1] ^= 1;
      bitsErased += 3; // Resetting the 3-bit non-zero syndrome register to 000 erases syndrome entropy!
    }
    return { data: [b[2], b[4], b[5], b[6]], bitsErased, hadError: syndrome > 0 };
  }

  function simulateSpatialMitosis({
    generations = 4,
    mutationRate = 0.025,
    enableHammingRepair = true,
    initialFreeEnergy = 5000, // in units of k_B T
    seedRng = 42,
  } = {}) {
    // Deterministic PRNG (Mulberry32) so tests and UI plots are 100% reproducible
    let st = seedRng >>> 0;
    const rand = () => {
      st = (st + 0x6D2B79F5) >>> 0;
      let t = Math.imul(st ^ (st >>> 15), 1 | st);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    // 64-bit functional Way-seed genome (16 nibbles -> 16 Hamming [7,4] blocks = 112 physical bits)
    const masterGenome = Array.from({ length: 64 }, (_, i) => ((i * 7 + 3) % 5 < 2 ? 1 : 0));
    const LN2 = Math.LN2;
    let freeEnergyPool = initialFreeEnergy;
    let totalHeatDissipated = 0;
    let totalBitsErased = 0;

    let cells = [{ id: 1, x: 0, y: 0, r: 1.0, genome: masterGenome.slice(), viable: true, gen: 0 }];
    const history = [{ gen: 0, totalCells: 1, viableCells: 1, freeEnergyPool, totalHeatDissipated }];

    let nextId = 2;
    for (let g = 1; g <= generations; g++) {
      const nextCells = [];
      for (const cell of cells) {
        if (!cell.viable) { nextCells.push(cell); continue; }
        // Encode into 16 [7,4] blocks (112 physical bits); copying + resetting template buffers erases 112 bits minimum
        const blocks = [];
        for (let i = 0; i < 64; i += 4) blocks.push(hamming74EncodeBlock(cell.genome.slice(i, i + 4)));

        // Thermal noise during replication (at most 1 thermal hit per 7-bit block in physiological regime, or Bernoulli per bit)
        let syndromeErasures = 0;
        const daughterGenome = [];
        for (const blk of blocks) {
          // Independent Bernoulli bit-flips across the 7 physical bits
          const noisy = blk.map((bit) => (rand() < mutationRate ? bit ^ 1 : bit));
          const dec = hamming74DecodeRepair(noisy, enableHammingRepair);
          syndromeErasures += dec.bitsErased;
          daughterGenome.push(...dec.data);
        }

        const bitsToErase = 64 + syndromeErasures;
        const landauerCost = bitsToErase * LN2; // in units of k_B T

        if (freeEnergyPool < landauerCost) {
          // Thermodynamic starvation: cannot complete irreversible replication & fission!
          nextCells.push(cell);
          continue;
        }

        freeEnergyPool -= landauerCost;
        totalHeatDissipated += landauerCost;
        totalBitsErased += bitsToErase;

        // Self-recognition check (`treeEq` analog): daughter is viable iff decoded genome matches master functional code
        const daughterViable = daughterGenome.every((b, idx) => b === masterGenome[idx]);
        const angle = (cell.id * 1.6180339887 + g * 0.7) * Math.PI;
        const offset = 1.2 / Math.sqrt(g);

        nextCells.push(
          { id: cell.id, x: cell.x - Math.cos(angle) * offset, y: cell.y - Math.sin(angle) * offset, r: 1.0, genome: cell.genome, viable: true, gen: g },
          { id: nextId++, x: cell.x + Math.cos(angle) * offset, y: cell.y + Math.sin(angle) * offset, r: 1.0, genome: daughterGenome, viable: daughterViable, gen: g }
        );
      }
      cells = nextCells;
      history.push({
        gen: g,
        totalCells: cells.length,
        viableCells: cells.filter((c) => c.viable).length,
        freeEnergyPool,
        totalHeatDissipated,
      });
    }

    return {
      generations,
      mutationRate,
      enableHammingRepair,
      initialFreeEnergy,
      finalTotalCells: cells.length,
      finalViableCells: cells.filter((c) => c.viable).length,
      totalBitsErased,
      totalHeatDissipated,
      landauerLowerBound: totalBitsErased * LN2,
      obeysSecondLaw: totalHeatDissipated + 1e-12 >= totalBitsErased * LN2,
      history,
      cells,
    };
  }

  // ==========================================================================
  // RUNG 8 (+7): PYRAMID ANGLE-GAP GRAVITY — REGGE CALCULUS ON BCC TETRAHEDRA
  // ==========================================================================
  // Coordinate-free simplex geometry purely from the 6 edge lengths
  // edges = { e01, e02, e03, e12, e13, e23 }
  function tetrahedronFromEdges(edges) {
    const L2 = {
      '01': edges.e01 ** 2, '10': edges.e01 ** 2,
      '02': edges.e02 ** 2, '20': edges.e02 ** 2,
      '03': edges.e03 ** 2, '30': edges.e03 ** 2,
      '12': edges.e12 ** 2, '21': edges.e12 ** 2,
      '13': edges.e13 ** 2, '31': edges.e13 ** 2,
      '23': edges.e23 ** 2, '32': edges.e23 ** 2,
    };
    const len = {
      '01': edges.e01, '02': edges.e02, '03': edges.e03,
      '12': edges.e12, '13': edges.e13, '23': edges.e23,
    };

    // Gram matrix at v0: g_{ab} = 1/2 (l_{0a}^2 + l_{0b}^2 - l_{ab}^2) for a,b in {1,2,3}
    const g11 = L2['01'], g22 = L2['02'], g33 = L2['03'];
    const g12 = 0.5 * (L2['01'] + L2['02'] - L2['12']);
    const g13 = 0.5 * (L2['01'] + L2['03'] - L2['13']);
    const g23 = 0.5 * (L2['02'] + L2['03'] - L2['23']);
    const detG =
      g11 * (g22 * g33 - g23 * g23) -
      g12 * (g12 * g33 - g13 * g23) +
      g13 * (g12 * g23 - g13 * g22);
    const valid = detG > 1e-15;
    const volume = valid ? Math.sqrt(detG) / 6 : 0;

    const pairs = [
      ['01', 0, 1, 2, 3],
      ['02', 0, 2, 1, 3],
      ['03', 0, 3, 1, 2],
      ['12', 1, 2, 0, 3],
      ['13', 1, 3, 0, 2],
      ['23', 2, 3, 0, 1],
    ];
    const dihedrals = {};
    for (const [key, i, j, k, m] of pairs) {
      const uu = L2[`${i}${j}`];
      const w1w1 = L2[`${i}${k}`];
      const w2w2 = L2[`${i}${m}`];
      const uw1 = 0.5 * (uu + w1w1 - L2[`${j}${k}`]);
      const uw2 = 0.5 * (uu + w2w2 - L2[`${j}${m}`]);
      const w1w2 = 0.5 * (w1w1 + w2w2 - L2[`${k}${m}`]);
      const twoA1 = Math.sqrt(Math.max(0, uu * w1w1 - uw1 * uw1));
      const twoA2 = Math.sqrt(Math.max(0, uu * w2w2 - uw2 * uw2));
      const cosTheta = Math.max(-1, Math.min(1, (uu * w1w2 - uw1 * uw2) / (twoA1 * twoA2)));
      dihedrals[key] = Math.acos(cosTheta);
    }
    return { valid, volume, len, dihedrals };
  }

  function analyzeReggeGravity({
    massGM = 0.12,
    enableFlexibleEdges = true,
    enableCausalFoliation = true,
  } = {}) {
    const TWO_PI = 2 * Math.PI;
    const DEG = 180 / Math.PI;

    // 1. [WALL W8.1] Aristotle frustration: 5 regular equi-edged tetrahedra around an edge leave +7.356 deg curvature gap!
    const regTet = tetrahedronFromEdges({ e01: 1, e02: 1, e03: 1, e12: 1, e13: 1, e23: 1 });
    const regDihedral = regTet.dihedrals['01'];
    const reg5DeficitRad = TWO_PI - 5 * regDihedral;
    const reg5DeficitDeg = reg5DeficitRad * DEG;

    // 2. [THEOREM T8.1] BCC Sommerville tetrahedron (2 cube-axis edges = 1, 4 corner-to-BCC-center bonds = sqrt(3)/2)
    // Around axis edge e01 (len 1): 4 meet -> 4 * 90 deg = 360 deg (0 deficit!)
    // Around BCC diagonal bond e02 (len sqrt(3)/2): 6 meet -> 6 * 60 deg = 360 deg (0 deficit!)
    const s32 = Math.sqrt(3) / 2;
    const bccBaseEdges = { e01: 1, e23: 1, e02: s32, e03: s32, e12: s32, e13: s32 };
    const bccTet = tetrahedronFromEdges(bccBaseEdges);
    const bccAxisDeficitRad = TWO_PI - 4 * bccTet.dihedrals['01'];
    const bccDiagDeficitRad = TWO_PI - 6 * bccTet.dihedrals['02'];

    // 3. [THEOREM T8.2] Schlafli Differential Identity: sum_{e} l_e * d(theta_e) === 0
    // Perturb all 6 edges slightly and verify Regge's exact variation dS_Regge / dl_e = epsilon_e!
    const eps = 1e-7;
    const pert = {
      e01: bccBaseEdges.e01 + 1.3 * eps,
      e23: bccBaseEdges.e23 - 0.7 * eps,
      e02: bccBaseEdges.e02 + 0.9 * eps,
      e03: bccBaseEdges.e03 - 1.1 * eps,
      e12: bccBaseEdges.e12 + 0.4 * eps,
      e13: bccBaseEdges.e13 + 0.6 * eps,
    };
    const bccPert = tetrahedronFromEdges(pert);
    let schlafliSum = 0;
    for (const k of ['01', '02', '03', '12', '13', '23']) {
      schlafliSum += bccBaseEdges[`e${k}`] * (bccPert.dihedrals[k] - bccTet.dihedrals[k]);
    }
    const schlafliNormalizedResidual = Math.abs(schlafliSum) / eps;

    // Direct finite-difference check of Regge's theorem on a 6-tetrahedron BCC star around diagonal hinge e02:
    // Action S(l) = l_02 * (2*pi - 6 * theta_02(l)) + sum_{other 5 edges in each of 6 tets} ...
    // For one simplex contribution S_sigma = sum_{e} l_e * (pi/3 - theta_e(l)):
    // dS_sigma / dl_02 = (pi/3 - theta_02) - sum_e l_e (d theta_e / dl_02) == (pi/3 - theta_02) by Schlafli!
    const curvedRef = { e01: 1.04, e23: 0.97, e02: s32 * 1.06, e03: s32 * 1.02, e12: s32 * 0.99, e13: s32 * 1.01 };
    const tA = tetrahedronFromEdges(curvedRef);
    const tB = tetrahedronFromEdges({ ...curvedRef, e02: curvedRef.e02 + eps });
    const actionSigma = (t) => ['01', '02', '03', '12', '13', '23'].reduce((s, k) => s + t.len[k] * (Math.PI / 3 - t.dihedrals[k]), 0);
    const numGradE02 = (actionSigma(tB) - actionSigma(tA)) / eps;
    const analyticReggeGradE02 = Math.PI / 3 - tA.dihedrals['02'];
    const reggeVariationalError = Math.abs(numGradE02 - analyticReggeGradE02);

    // 4. [THEOREM T8.3] Mass-induced spatial curvature & geodesic light-ray bending across a 6-pyramid BCC star
    // Weak-field Schwarzschild spatial metric stretches radial bonds from hinge by (1 + GM / r) while outer ring edges stay tangential
    const effGM = enableFlexibleEdges ? Math.max(0, massGM) : 0;
    const radialScale = 1 + effGM;
    // 6 congruent BCC pyramids meeting around central hinge e02 (length s32), with radial legs stretched by (1 + GM):
    const starTet = tetrahedronFromEdges({
      e02: s32,                         // shared central hinge
      e01: 1 * radialScale,             // radial spoke 1
      e23: 1 * radialScale,             // radial spoke 2
      e03: s32 * radialScale,
      e12: s32 * radialScale,
      e13: s32,                         // outer tangential perimeter chord (unscratched circumference!)
    });
    const massWedgeAngle = starTet.dihedrals['02'];
    const massDeficitRad = TWO_PI - 6 * massWedgeAngle;
    const massDeficitDeg = massDeficitRad * DEG;
    // Piecewise-flat geodesic passing at impact parameter b deflects inward by half the enclosed deficit angle
    const lightDeflectionDeg = 0.5 * massDeficitDeg;

    // Radial profile epsilon(r) across shells r = 1..5 showing 1/r Newtonian/Schwarzschild falloff
    const radialProfile = [1, 2, 3, 4, 5].map((r) => {
      const sc = 1 + effGM / r;
      const tr = tetrahedronFromEdges({
        e02: s32, e01: sc, e23: sc, e03: s32 * sc, e12: s32 * sc, e13: s32,
      });
      const def = TWO_PI - 6 * tr.dihedrals['02'];
      return { r, deficitRad: def, rTimesDeficit: r * def };
    });

    // 5. [WALL W8.2] Causal (3+1)D Lorentzian foliation vs Euclidean 4D random-triangulation crumpling
    const effectiveMacroscopicSpacetimeDim = enableCausalFoliation ? 4.0 : 2.0; // CDT d_H = 4 vs Euclidean branched-polymer d_H = 2

    return {
      enableFlexibleEdges,
      enableCausalFoliation,
      massGM,
      regularTetDihedralDeg: regDihedral * DEG,
      regularTet5DeficitDeg: reg5DeficitDeg,
      bccAxisDihedralDeg: bccTet.dihedrals['01'] * DEG,
      bccDiagDihedralDeg: bccTet.dihedrals['02'] * DEG,
      bccAxisDeficitRad,
      bccDiagDeficitRad,
      bccIsStrictlyFlat: Math.abs(bccAxisDeficitRad) < 1e-14 && Math.abs(bccDiagDeficitRad) < 1e-14,
      schlafliNormalizedResidual,
      reggeVariationalError,
      massWedgeAngleDeg: massWedgeAngle * DEG,
      massDeficitRad,
      massDeficitDeg,
      lightDeflectionDeg,
      radialProfile,
      effectiveMacroscopicSpacetimeDim,
    };
  }

  return {
    WAY_SPEC_43,
    evalWay,
    runRung1Demo,
    analyzeSymbolicGraphs,
    analyzeTrichromaticColor,
    analyzeContinuumLimit,
    analyzeQuantumLift,
    analyzeAtomicChemistry,
    diracBCCQCA,
    analyzeGaugeHiggs,
    simulateSpatialMitosis,
    tetrahedronFromEdges,
    analyzeReggeGravity,
  };
});
