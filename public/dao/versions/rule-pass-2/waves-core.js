// Kept version "rule, second pass" of public/dao/waves-core.js, from commit 3ee8c20. Written by scripts/dao-drafts/snapshot.mjs; do not edit.
// Fields, waves and the folded strip, counted on places. Every figure in
// fields-and-waves.js draws from these functions, and
// scripts/fields-and-waves/check.mjs reruns the eighteen results of the
// research repository's waves.py on them. No physics is derived here; where a
// rule is added to the counter it is named.

// ── places as waves ─────────────────────────────────────────────────────────
// Place k of the count t, read as up (+1, empty) or down (-1, full).
export const place = (k, t) => 1 - 2 * (t >> k & 1);
export function ones(x) { let n = 0; while (x) { x &= x - 1; n++; } return n; }
// The product of the places named by the set s (a choice of places: a hexagram).
export const wave = (s, t) => 1 - 2 * (ones(s & t) & 1);
export function table(n) { const N = 1 << n; return Array.from({length: N}, (_, s) => Array.from({length: N}, (_, t) => wave(s, t))); }
// Sylvester's doubling: the table for m places is the table for m-1 written
// four times with one copy turned over.
export function sylvester(m) {
  if (m === 0) return [[1]];
  const h = sylvester(m - 1);
  return [...h.map(r => [...r, ...r]), ...h.map(r => [...r, ...r.map(v => -v)])];
}
// How much of each wave is in a row: N times the amount, kept whole so that
// nothing is rounded. The row comes back as sum(c[s] * wave(s, t)) / N.
export function amounts(row) {
  const N = row.length, c = row.slice();
  for (let h = 1; h < N; h *= 2) for (let i = 0; i < N; i += 2 * h) for (let j = i; j < i + h; j++) { const a = c[j], b = c[j + h]; c[j] = a + b; c[j + h] = a - b; }
  return c;
}
// The row rebuilt from only the waves listed in `keep` (all of them: the row itself).
export function rebuild(c, keep) {
  const N = c.length, out = new Array(N).fill(0);
  for (const s of keep) for (let t = 0; t < N; t++) out[t] += c[s] * wave(s, t);
  return out.map(v => v / N);
}
export const squares = row => row.reduce((a, v) => a + v * v, 0);
// The row of 64 numbers waves.py draws with its seed, so the same sums come out.
export const ROW = [-6, -9, -1, -2, -2, -5, -6, 8, -7, 9, 4, -8, -9, -7, -3, -2, 7, -9, 8, -3, 8, 4, -2, 5, 9, -1, -9, -4, 4, 1, -1, -5,
  -3, 1, -6, -7, 3, -6, 2, 2, -1, -8, 5, 8, -6, 3, -7, 8, 0, 2, 9, -3, -7, -8, -2, 0, -7, -2, -6, 3, -1, 5, 2, -4];

// ── the mirror ──────────────────────────────────────────────────────────────
// A mirror in the plane whose crease is the line at angle a. At a = 22.5
// degrees it is the table of one place, scaled.
export const mirror = a => [[Math.cos(2 * a), Math.sin(2 * a)], [Math.sin(2 * a), -Math.cos(2 * a)]];
// One dot on corner 0 of the cube of n places, read through a mirror at angle
// a in every place: the amount on each corner.
export function readAtAngle(n, a, from = 0) {
  const m = mirror(a), N = 1 << n, out = new Array(N);
  for (let c = 0; c < N; c++) { let v = 1; for (let k = 0; k < n; k++) v *= m[c >> k & 1][from >> k & 1]; out[c] = v; }
  return out;
}

// ── the string ──────────────────────────────────────────────────────────────
// Added rule: each bead is pulled toward the average of its two neighbours.
// In motion a bead goes to (left + right) minus where it was. The ends are held.
export function stringStep(prev, cur) {
  const L = cur.length - 1, next = new Array(L + 1).fill(0);
  for (let i = 1; i < L; i++) next[i] = cur[i - 1] + cur[i + 1] - prev[i];
  return next;
}
export function stringRun(a0, a1, ticks) {
  const shapes = [a0, a1]; let prev = a0, cur = a1;
  for (let t = 0; t < ticks; t++) { [prev, cur] = [cur, stringStep(prev, cur)]; shapes.push(cur); }
  return shapes;
}
// At rest: every free bead at the average of its neighbours. Between two held
// beads that is the straight line, written here exactly.
export function stringRest(L, held) {
  const pins = Object.keys(held).map(Number).sort((a, b) => a - b), u = new Array(L + 1).fill(0);
  for (let p = 0; p + 1 < pins.length; p++) for (let i = pins[p]; i <= pins[p + 1]; i++)
    u[i] = held[pins[p]] + (held[pins[p + 1]] - held[pins[p]]) * (i - pins[p]) / (pins[p + 1] - pins[p]);
  return u;
}
export const PLUCK = [0, 0, 0, 0, 2, 6, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
export const OTHER = [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, -1, 0, 0, 0, 0, 0, 0];
export const along = (row, k = 1) => k > 0 ? [...new Array(k).fill(0), ...row.slice(0, -k)] : [...row.slice(-k), ...new Array(-k).fill(0)];
// The simple shape with k half-waves, and the same shape one tick on.
export function simpleShape(k, L = 16) {
  const s0 = Array.from({length: L + 1}, (_, i) => Math.sin(k * Math.PI * i / L));
  return [s0, s0.map(v => Math.cos(k * Math.PI / L) * v)];
}
export function simplePeriod(k, L = 16) {
  const [s0, s1] = simpleShape(k, L), near = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 1e-9);
  let prev = s0, cur = s1, t = 1;
  for (;;) { [prev, cur] = [cur, stringStep(prev, cur)]; t++; if (near(cur, s0) && near(stringStep(prev, cur), s1)) return t; }
}

// ── light on a line ─────────────────────────────────────────────────────────
// Added rule (Yee's scheme of 1966 on a line, the step in time equal to the
// step in space): the electric mark sits on the places, the magnetic mark
// between them and half a tick later; each changes by the difference of the
// other kind on its two sides. B[i] sits between places i and i+1, on a ring.
export function yeeStep(E, B) {
  const R = E.length, E2 = E.map((v, i) => v - (B[i] - B[(i + R - 1) % R]));
  return [E2, B.map((v, i) => v - (E2[(i + 1) % R] - E2[i]))];
}
export function yeeRun(E, B, ticks) { for (let t = 0; t < ticks; t++) [E, B] = yeeStep(E, B); return [E, B]; }
export const shift = (v, k) => v.map((_, i) => v[((i - k) % v.length + v.length) % v.length]);
export function PULSE(R = 40) { const E = new Array(R).fill(0); E.splice(10, 4, 1, 4, 4, 1); return E; }

// ── the strip of paper ──────────────────────────────────────────────────────
// No rule is added. A strip is folded in half, the right end over onto the
// left, m times. After each fold the stack is measured again from 0 to 1, so
// one fold sends a point y to 2y (left half, as it was) or 2 - 2y (right
// half, turned over). x is given as a whole number of 2^-(m+1) steps so the
// halving stays exact.
export function foldHistory(num, m) {
  const one = 1 << m + 1; let y = num, face = 1, made = null, way = null; const faces = [];
  for (let k = 1; k <= m; k++) {
    if (y * 2 === one && made === null) { made = k; way = face; }
    if (y * 2 > one) face = -face;
    y = y * 2 <= one ? 2 * y : 2 * one - 2 * y;
    faces.push(face);
  }
  return {made, way, faces};
}
// The creases of the unfolded strip, left to right: which fold made each
// (counted back from the last), and which way it bends.
export function creases(m) {
  const out = [];
  for (let j = 1; j < 1 << m; j++) { const h = foldHistory(2 * j, m); out.push({j, fold: m + 1 - h.made, made: h.made, bend: h.way}); }
  return out;
}
export const ruler = j => 32 - Math.clz32(j & -j);            // how many places turn over on reaching j
export function bendRow(k) { if (k === 0) return []; const r = bendRow(k - 1); return [...r, 1, ...r.slice().reverse().map(v => -v)]; }
// The facings of the 2^m smallest pieces after each fold.
export const facings = (t, m) => foldHistory(2 * t + 1, m).faces;

// ── light in a cell ─────────────────────────────────────────────────────────
// Yee's cell of 1966 in three dimensions. The electric marks sit on the
// edges of the cubes, the magnetic marks on their faces, half a tick apart.
// A magnetic mark changes by (minus) the electric marks added round its face;
// an electric mark by the magnetic marks added round its edge. The step in
// time is half the step in space, as in Yee's own example, so every number
// stays a whole number of halves and nothing is rounded. The box wraps round.
export function yee3(n) {
  const size = n * n * n, f = () => new Float64Array(size), id = (i, j, k) => ((i + n) % n) + n * (((j + n) % n) + n * ((k + n) % n));
  // E[a] at (i,j,k): on the edge leaving corner (i,j,k) along axis a. B[a]: on the face at corner (i,j,k) whose normal is axis a.
  const E = [f(), f(), f()], B = [f(), f(), f()], d = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const curlE = (a, i, j, k) => { const b = (a + 1) % 3, c = (a + 2) % 3; return E[c][id(i + d[b][0], j + d[b][1], k + d[b][2])] - E[c][id(i, j, k)] - E[b][id(i + d[c][0], j + d[c][1], k + d[c][2])] + E[b][id(i, j, k)]; };
  const curlB = (a, i, j, k) => { const b = (a + 1) % 3, c = (a + 2) % 3; return B[c][id(i, j, k)] - B[c][id(i - d[b][0], j - d[b][1], k - d[b][2])] - B[b][id(i, j, k)] + B[b][id(i - d[c][0], j - d[c][1], k - d[c][2])]; };
  return {n, E, B, id, curlE, curlB,
    step(current) {                                    // current: [[axis, i, j, k, amount], ...] flowing along edges this tick
      for (let a = 0; a < 3; a++) { const nb = f(); for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) nb[id(i, j, k)] = B[a][id(i, j, k)] - curlE(a, i, j, k) / 2; B[a] = nb; }
      const ne = [f(), f(), f()];
      for (let a = 0; a < 3; a++) for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) ne[a][id(i, j, k)] = E[a][id(i, j, k)] + curlB(a, i, j, k) / 2;
      if (current) for (const [a, i, j, k, amount] of current) ne[a][id(i, j, k)] -= amount;
      for (let a = 0; a < 3; a++) E[a] = ne[a];
    },
    // the magnetic marks added over the six faces of the cube at (i,j,k): out minus in
    outOfCube(i, j, k) { let s = 0; for (let a = 0; a < 3; a++) s += B[a][id(i + d[a][0], j + d[a][1], k + d[a][2])] - B[a][id(i, j, k)]; return s; },
    energy() { let s = 0; for (let a = 0; a < 3; a++) for (let q = 0; q < size; q++) s += E[a][q] * E[a][q] + B[a][q] * B[a][q]; return s; },
  };
}
// The same scheme in the plane: one magnetic mark in each square, electric
// marks on the square's sides. Read as Maxwell's model of 1861, the squares
// are his vortices and the marks on their sides his idle wheels; `loss` lets
// the idle wheels' current die away, as resistance does.
export function yee2(nx, ny, loss = 0) {
  const H = new Float64Array(nx * ny), Ex = new Float64Array(nx * (ny + 1)), Ey = new Float64Array((nx + 1) * ny);
  return {nx, ny, H, Ex, Ey,
    step(drive) {                                     // drive: [[i, j, amount], ...] current along the lower side of square (i, j)
      for (let j = 0; j <= ny; j++) for (let i = 0; i < nx; i++) { const up = j < ny ? H[i + nx * j] : 0, dn = j > 0 ? H[i + nx * (j - 1)] : 0; Ex[i + nx * j] = (1 - loss) * Ex[i + nx * j] + (up - dn) / 2; }
      for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) { const rt = i < nx ? H[i + nx * j] : 0, lf = i > 0 ? H[i - 1 + nx * j] : 0; Ey[i + (nx + 1) * j] = (1 - loss) * Ey[i + (nx + 1) * j] - (rt - lf) / 2; }
      if (drive) for (const [i, j, amount] of drive) Ex[i + nx * j] -= amount;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) H[i + nx * j] -= (Ey[i + 1 + (nx + 1) * j] - Ey[i + (nx + 1) * j] - Ex[i + nx * (j + 1)] + Ex[i + nx * j]) / 2;
    }};
}
