// Reruns the eighteen results of waves.py (research repository,
// archive/claims-review/waves.py) on the JavaScript the /dao figures draw from.
//   node scripts/fields-and-waves/check.mjs
import * as W from '../../public/dao/waves-core.js';
import {Counter} from '../../public/dao/kernel.js';

let failed = 0;
const say = (tag, text, val) => { console.log(tag.padEnd(5) + text + ': ' + (val ? 'True' : 'FALSE')); if (!val) failed++; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol;
const n = 6, N = 1 << n;

// places
const per = [];
for (let k = 0; k < n; k++) { const row = Array.from({length: 2 * N}, (_, t) => W.place(k, t)); let p = 1; while (!row.slice(0, N).every((v, t) => v === row[t + p])) p++; per.push(p); }
say('V1', 'place k is a square wave of period 2^(k+1) [' + per.join(', ') + ']', same(per, [2, 4, 8, 16, 32, 64]));
let v2 = true; for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) { let s = 0; for (let t = 0; t < N; t++) s += W.place(a, t) * W.place(b, t); if (s) v2 = false; }
say('V2', 'any two places agree exactly half the time (they are at right angles)', v2);
const H = W.table(n); let v3 = true;
for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { let s = 0; for (let t = 0; t < N; t++) s += H[a][t] * H[b][t]; if (s !== (a === b ? N : 0)) v3 = false; }
say('V3', 'the ' + N + ' products of places are ' + N + ' waves, every pair at right angles', v3);
const x = W.ROW, c = W.amounts(x), slow = H.map(r => r.reduce((a, v, t) => a + v * x[t], 0));
const back = Array.from({length: N}, (_, t) => c.reduce((a, v, s) => a + v * H[s][t], 0));
say('V4', 'any row of 64 numbers = one exact sum of the waves (superposition), and comes back', same(c, slow) && back.every((v, t) => v === N * x[t]) && same(W.rebuild(c, [...c.keys()]), x));
say('V5', "table for n places = [[T, T], [T, -T]] of the table for n-1 (Sylvester's doubling)", W.sylvester(n).every((r, s) => same(r, H[s])));

// the fold
const M = W.mirror(Math.PI / 8), r = 1 / Math.SQRT2, a = Math.PI / 8;
const img = v => [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]];
const MM = [0, 1].map(i => [0, 1].map(j => M[i][0] * M[0][j] + M[i][1] * M[1][j]));
const crease = [Math.cos(a), Math.sin(a)], across = [-Math.sin(a), Math.cos(a)];
say('V6', 'one place: a mirror; done twice it undoes itself; the crease is the line at 22.5 degrees',
  [[r, r], [r, -r]].every((row, i) => row.every((v, j) => near(M[i][j], v)))
  && MM.every((row, i) => row.every((v, j) => near(v, i === j ? 1 : 0)))
  && near(M[0][0] * M[1][1] - M[0][1] * M[1][0], -1)
  && img(crease).every((v, i) => near(v, crease[i])) && img(across).every((v, i) => near(v, -across[i])));
const e0 = [1, ...new Array(N - 1).fill(0)], once = W.amounts(e0), twice = W.amounts(once);
const seen = W.readAtAngle(n, Math.PI / 8), again = Array.from({length: N}, (_, c2) => seen.reduce((s, v, k) => s + v * W.readAtAngle(n, Math.PI / 8, k)[c2], 0));
say('V7', 'one corner <-> all corners equally, and back (it depends on the angle)',
  once.every(v => v === 1) && twice.every((v, i) => v === N * e0[i])
  && seen.every(v => near(v, 1 / 8)) && again.every((v, i) => near(v, e0[i], 1e-9)));
const eTicks = W.squares(x), eWaves = W.squares(c) / N;
say('V8', 'sum of squares read by ticks = read by waves (' + eTicks + ')', eTicks === eWaves && eTicks === 1953);

// the string
const L = 16, rest = W.stringRest(L, {0: 0, 5: 7, 16: 2});
say('V9', 'at rest the string is straight between the held points (a field with no sources)',
  rest.every((v, i) => i === 0 || i === 5 || i === L || near((rest[i - 1] + rest[i + 1]) / 2, v, 1e-12)));
const right = W.along(W.PLUCK), shapes = W.stringRun(W.PLUCK, right, 4 * L);
let moves = true; for (let t = 0; t < 8; t++) for (let i = 0; i <= L; i++) if (shapes[t][i] !== (i - t >= 0 ? W.PLUCK[i - t] : 0)) moves = false;
say('V10', 'a moving shape goes one place per tick, unchanged', moves);
say('V11', 'it comes back upside down from the far end, and is itself again after 32 ticks',
  same(shapes[L], W.PLUCK.slice().reverse().map(v => -v || 0)) && same(shapes[2 * L], W.PLUCK) && same(shapes[2 * L + 1], right));
const ps = [1, 2, 4, 8].map(k => W.simplePeriod(k));
say('V12', 'simple shapes 1, 2, 4, 8 repeat after [' + ps.join(', ') + '] ticks (the octaves)', same(ps, [32, 16, 8, 4]));
const b0 = W.OTHER, b1 = W.along(b0, -1), sum = (p, q) => p.map((v, i) => v + q[i]);
const both = W.stringRun(sum(W.PLUCK, b0), sum(right, b1), 23).at(-1), apart = sum(W.stringRun(W.PLUCK, right, 23).at(-1), W.stringRun(b0, b1, 23).at(-1));
say('V13', 'two shapes going opposite ways pass through each other: the sum of the runs is the run of the sum', same(both, apart));

// light on a line
const E0 = W.PULSE(), [E1, B1] = W.yeeRun(E0, E0, 17);
say('V14', 'a pulse of light moves exactly one place per tick, unchanged: two rows of marks handing along', same(E1, W.shift(E0, 17)) && same(B1, W.shift(E0, 17)));
const [E2] = W.yeeRun(E0, W.shift(E0, -1).map(v => -v || 0), 17);
say('V15', 'with the magnetic mark turned over it goes the other way', same(E2, W.shift(E0, -17)));

// the strip of paper, and the counter beside it
const m = 5, cr = W.creases(m), kernel = new Counter(), carries = [];
for (let j = 1; j < 1 << m; j++) { const before = kernel.bits.slice(); kernel.next(); let turned = 0; for (let i = 0; i < kernel.bits.length; i++) if (kernel.bits[i] !== (before[i] ?? 0)) turned++; carries.push(turned); }
say('V16', "creases by the fold that made them [" + cr.slice(0, 15).map(c2 => c2.fold).join(', ') + "] = the counter's carries",
  cr.every(c2 => c2.fold === W.ruler(c2.j)) && same(cr.map(c2 => c2.fold), carries));
const above = cr.map(c2 => 1 - 2 * (c2.j >> W.ruler(c2.j) & 1));
say('V17', "the bends are read off the binary writing of the crease's number; row = row, crease, row turned", same(cr.map(c2 => c2.bend), above) && same(above, W.bendRow(m)));
let v18 = true; const k2 = new Counter();
for (let t = 0; t < 1 << m; t++) {
  const f = W.facings(t, m);
  for (let k = 1; k <= m; k++) if (f[k - 1] !== 1 - 2 * (t >> m - k & 1) || f[k - 1] !== 1 - 2 * (k2.bits[m - k] ?? 0)) v18 = false;
  k2.next();
}
say('V18', 'facing after k folds = place m-k of the count: the places of V1 are the facings of a folded strip', v18);
console.log('all: ' + (failed ? 'FALSE' : 'True') + ' (' + (18 - failed) + ' of 18)');

// Beyond waves.py: the cell in three dimensions, and the tide machine against the published prediction.
{
  const g = W.yee3(6); let zero = true, faraday = true, peak = 0;
  for (let t = 0; t < 20; t++) {
    const before = g.B.map(b => b.slice()), loops = [];
    for (let a = 0; a < 3; a++) for (let q = 0; q < 216; q++) loops.push(g.curlE(a, q % 6, Math.floor(q / 6) % 6, Math.floor(q / 36)));
    g.step(t < 4 ? [[2, 3, 3, 3, [1, 2, 2, 1][t]]] : null);
    for (let a = 0; a < 3; a++) for (let q = 0; q < 216; q++) if (g.B[a][q] - before[a][q] !== -loops[a * 216 + q] / 2) faraday = false;
    for (let q = 0; q < 216; q++) if (g.outOfCube(q % 6, Math.floor(q / 6) % 6, Math.floor(q / 36)) !== 0) zero = false;
    peak = Math.max(peak, g.energy());
  }
  say('L1', 'in the cube cell, a magnetic mark changes by exactly half the electric marks added round its face, every face, 20 ticks (exact while the halves still fit in the machine’s numbers)', faraday);
  say('L2', 'the magnetic marks added over the six faces of every cube stay exactly zero (no magnetic charge)', zero);
  say('L3', 'after the current stops the sum of squares stays bounded (' + peak + ' at most)', peak < 1e4 && Number.isFinite(peak));
}
{
  // how nearly right the cube is: a plain wave four cells long along an edge. From the rule each mark obeys
  // next + last = (2 - sin^2(pi/4)) now = 1.5 now, exactly; light itself would give next + last = 0 now.
  const g = W.yee3(8), hist = []; let exact = true;
  for (let k = 0; k < 8; k++) for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) g.E[1][g.id(i, j, k)] = [0, 1, 0, -1][i % 4];
  for (let t = 0; t < 14; t++) { hist.push(g.E[1].slice()); g.step(null); }
  for (let t = 1; t < 13; t++) for (let q = 0; q < 512; q++) if (hist[t + 1][q] + hist[t - 1][q] !== 1.5 * hist[t][q]) exact = false;
  const L = await import('../../public/dao/light-field.js'), four = L.slowBy(4), six = L.slowBy(6), twenty = L.slowBy(20);
  say('L4', 'in the cube a wave four cells long obeys next + last = 1.5 now exactly, so it runs ' + (four * 100).toFixed(1) + '% slow; six cells ' + (six * 100).toFixed(1) + '%, twenty ' + (twenty * 100).toFixed(1) + '% (on the line, V14, nothing is lost)', exact && Math.abs(Math.cos(2 * Math.PI / 8 * (1 - four)) - .75) < 1e-12 && six > .034 && six < .036);
}
{
  // the figure's own plucked string: a bead held aside and let go from rest
  const F = await import('../../public/dao/fields-and-waves.js'), R = F.RELEASE;
  say('D1', 'a bead held aside and let go: after 16 ticks the string is the same shape upside down and end for end, after 32 it is exactly as it was let go', R[16].every((v, i) => v === -R[0][16 - i]) && R[32].every((v, i) => v === R[0][i]));
}
{
  const M = await import('../../public/dao/tide-machine.js'), c = M.compare(), cm = v => (v * 100).toFixed(1) + ' cm';
  say('T1', 'the sum of ten waves is within ' + cm(c.sumVsPublished) + ' (root mean square) of the published prediction over 336 hours, on a tide of ' + c.range.toFixed(2) + ' m', c.sumVsPublished < .07);
  say('T2', 'the wire run over ten pulleys is within ' + cm(c.machineVsSum) + ' of that sum, and ' + cm(c.machineVsPublished) + ' of the published prediction (worst hour ' + cm(c.machineMax) + ')', c.machineVsSum < .05 && c.machineVsPublished < .08);
}
console.log(failed ? 'FAILED: ' + failed : 'every line True');
process.exitCode = failed ? 1 : 0;
