// Kept version "rule, third pass" of public/dao/light-field.js, from commit 527ed6b. Written by scripts/dao-drafts/snapshot.mjs; do not edit.
// Light: two kinds of mark handing along a line, then the same cell in three
// dimensions, then the things it was first seen in. Everything drawn here is
// run, not sketched; see docs/dao-fields-and-waves.md for sources and marks.
//
// Nothing here fades, jumps or arrives whole. A part is drawn in during its
// own turn: a line drawn out, a ring drawn round, a dot swelling. A turn at
// rest shows the figure before that turn's step. The treatment control never
// switches anything: marks draw in to points, surfaces thin to lines.
import * as W from './waves-core.js';
import {treatmentControl, rgba, ink} from './chip-ladder.js';

const blue = '#518bdc', gold = '#d89a43', gray = '#82919d', paper = '#e9e6dc';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const T = () => treatmentControl.get();
const NAMES = ['Dots and lines', 'Lines', 'Outlines', 'Surfaces', 'Full finish'];
const level = () => NAMES[Math.round(T())];
const smooth = v => v * v * (3 - 2 * v);
const gl = (a, p, q, col, wd, g = 1) => { g = clamp(g); if (g > .004) a.line(p, g >= 1 ? q : p.map((v, i) => v + (q[i] - v) * g), col, wd); };
const gd = (a, p, r, col, filled, g = 1) => { g = clamp(g); if (g > .004) a.dot(p, r * g, col, filled); };
const arc = (a, c, r, col, wd, n, g = 1) => { const upto = n * clamp(g); for (let i = 0; i < upto; i++) { const f = Math.min(1, upto - i), u0 = 2 * Math.PI * i / n, u1 = 2 * Math.PI * (i + f) / n; a.line([c[0] + r * Math.cos(u0), c[1] + r * Math.sin(u0), 0], [c[0] + r * Math.cos(u1), c[1] + r * Math.sin(u1), 0], col, wd); } };
// how the treatment acts, everywhere below: `len` draws marks in to points (1 to 0), `edge` parts a centre line into
// two edges (1 to 2), `face` opens a surface between them (2 to 3), `mark` adds the last marks (3 to 4)
const parts = () => { const t = T(); return {len: clamp(t), edge: clamp(t - 1), face: clamp(t - 2), mark: clamp(t - 3)}; };

// ── F1 · light on a line ────────────────────────────────────────────────────
const R = 40, RAD = .98;
const LINE = (() => {
  // one pulse going each way round the ring: with the magnetic mark turned over it goes the other way
  const Ea = W.PULSE(R), Eb = W.shift(W.PULSE(R), 18), E = Ea.map((v, i) => v + Eb[i]), B = Ea.map((v, i) => v - W.shift(Eb, -1)[i]);
  const frames = [[E, B]]; let cur = [E, B];
  for (let t = 0; t < R + 1; t++) { cur = W.yeeStep(cur[0], cur[1]); frames.push(cur); }
  return frames;
})();
function drawLightOnALine(a) {
  const tr = parts(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0;
  const at = (i, r = RAD, z = 0) => { const u = 2 * Math.PI * i / R - Math.PI / 2; return [r * Math.cos(u), r * Math.sin(u) + .1, z]; };
  // 0 a point · 1 the ring of places drawn round, one place after another · 2 the marks are set on it · 3 on, they run
  const reach = turn < 1 ? 0 : turn === 1 ? ph * R : R, set = turn < 2 ? 0 : turn === 2 ? ph : 1, run = turn >= 3 ? turn - 3 : -1;
  const [E0, B0] = LINE[Math.max(0, run)], [E1, B1] = LINE[Math.max(0, run) + 1], k = run < 0 ? 0 : ph, wd = 1.6 + 1.4 * tr.face;
  a.dot(at(0), 3, rgba(a, gold, 1), false);
  for (let i = 0; i < reach; i++) {
    const f = Math.min(1, reach - i);
    gl(a, at(i), at(i + 1), ink(a, .3), .8, f);
    const e = (E0[i] + (E1[i] - E0[i]) * k) * set, b = (B0[i] + (B1[i] - B0[i]) * k) * set, s = .075;
    // the electric mark on the place, in the plane; the magnetic mark between places, out of the plane
    if (Math.abs(e) > .01) { a.line(at(i), at(i, RAD + e * s * tr.len), rgba(a, gold, 1), wd); gd(a, at(i, RAD + e * s * tr.len), 2.4, rgba(a, gold, 1), true, tr.mark); }
    if (Math.abs(b) > .01) { a.line(at(i + .5), at(i + .5, RAD, b * s * tr.len), rgba(a, blue, 1), wd); gd(a, at(i + .5, RAD, b * s * tr.len), 2.4, rgba(a, blue, 1), true, tr.mark); }
    gd(a, at(i), 1.6 * tr.len + (1.5 + 2.2 * Math.abs(e)) * (1 - tr.len), rgba(a, gold, 1), e > .01, f * 2);
    gd(a, at(i + .5, RAD * .93), 1.2 * tr.len + (1.2 + 2.2 * Math.abs(b)) * (1 - tr.len), rgba(a, blue, 1), b > .01, f * 2 - 1);
  }
  const text = turn === 0 ? 'A point: one place.' : turn === 1 ? 'A line: forty places in a ring. Electric marks will sit on the places, magnetic marks between them, half a tick later.'
    : turn === 2 ? 'Two pulses are set on the ring. One has its magnetic mark turned over.'
    : 'Tick ' + run + ' of 40: each pulse moves exactly one place per tick, unchanged. The one whose magnetic mark is turned over goes the other way; they pass through each other.';
  a.caption(text + (turn >= 3 ? ' [SIMULATED, exact in whole numbers: each mark changes by the difference of the other kind on its two sides]' : '')
    + '\n' + level() + ' · light on a line: two rows of marks handing along');
}

// How nearly right the cell is: a plain wave N cells long, sent along an edge with the step in time half the step in space,
// goes round in more ticks than light would. From the rule: cos(turn per tick) = 1 - 2 (1/2)^2 sin^2(pi/N).
export const slowBy = N => 1 - Math.acos(1 - .5 * Math.sin(Math.PI / N) ** 2) / (Math.PI / N);
const slow = N => (slowBy(N) * 100).toFixed(1) + '%';

// ── F2 · the cell in three dimensions ───────────────────────────────────────
const CELL_N = 6, CELL_TICKS = 31;
let CELL = null;
function cellFrames() {
  if (CELL) return CELL;
  const g = W.yee3(CELL_N), frames = [], spark = [1, 2, 2, 1]; let worst = 0;
  for (let t = 0; t <= CELL_TICKS; t++) {
    frames.push({E: g.E.map(v => v.slice()), B: g.B.map(v => v.slice())});
    g.step(t < 4 ? [[2, 3, 3, 3, spark[t]]] : null);          // a current along one edge for four ticks: a spark
    for (let q = 0; q < CELL_N ** 3; q++) worst = Math.max(worst, Math.abs(g.outOfCube(q % CELL_N, Math.floor(q / CELL_N) % CELL_N, Math.floor(q / CELL_N ** 2))));
  }
  return CELL = {frames, id: g.id, worst};
}
// the four edges round one face, in the order they are drawn, with the marks shown on them while the cell is explained
const FACE_EDGES = ['2,3,3,3', '1,3,3,3', '2,3,4,3', '1,3,3,4'], FACE_MARKS = [-.6, .6, .6, -.6];
function drawCubeCell(a) {
  const tr = parts(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, C = cellFrames(), s = .46, lo = 2, span = 3;
  const P = (i, j, k) => [(i - lo - span / 2) * s, (j - lo - span / 2) * s + .12, (k - lo - span / 2) * s], d = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // 0 a corner · 1 an edge and its mark · 2 three more edges round a face, and the face's mark · 3 the rest of the cube;
  // the marks are taken off · 4 the cells round it are drawn, and a current starts along the first edge · 5 on, it runs
  const run = turn >= 4 ? Math.min(CELL_TICKS - 1, turn - 4) : -1, f0 = C.frames[Math.max(0, run)], f1 = C.frames[Math.max(0, run) + 1], k = run < 0 ? 0 : ph;
  const val = (F0, F1, ax, q) => F0[ax][q] + (F1[ax][q] - F0[ax][q]) * k, wd = 1.5 + 1.1 * tr.face;
  const shown = turn === 3 ? 1 - ph : turn > 3 ? 0 : 1;        // how much of the explaining marks is still on
  let cubeIdx = 0, farIdx = 0;
  const edge = (ax, i, j, kk) => {
    const key = ax + ',' + i + ',' + j + ',' + kk, fi = FACE_EDGES.indexOf(key), inCube = [i, j, kk].every((v, n) => v >= 3 && v + d[ax][n] <= 4);
    let g, demo = 0;
    if (fi >= 0) { g = fi === 0 ? (turn < 1 ? 0 : turn === 1 ? ph : 1) : turn < 2 ? 0 : turn === 2 ? ph * 4 - (fi - 1) : 1; demo = FACE_MARKS[fi] * clamp(g) * shown; }
    else if (inCube) g = turn < 3 ? 0 : turn === 3 ? ph * 8 - cubeIdx++ : 1;
    else g = turn < 4 ? 0 : turn === 4 ? ph * 150 - farIdx++ : 1;
    if (g <= 0) return;
    const p = P(i, j, kk), q = P(i + d[ax][0], j + d[ax][1], kk + d[ax][2]); gl(a, p, q, ink(a, fi >= 0 || inCube ? .5 : .22), .7, g);
    const v = demo + val(f0.E, f1.E, ax, C.id(i, j, kk)); if (Math.abs(v) < .03) return;
    const m = p.map((x, n) => (x + q[n]) / 2), h = Math.max(-.48, Math.min(.48, v * .45)) * s * tr.len;
    a.line(m.map((x, n) => x - d[ax][n] * h), m.map((x, n) => x + d[ax][n] * h), rgba(a, gold, 1), wd);
    a.dot(m.map((x, n) => x + d[ax][n] * h), 2.2 * tr.len + (1.5 + 3 * Math.min(1, Math.abs(v))) * (1 - tr.len), rgba(a, gold, 1), v > 0);
  };
  const face = (ax, i, j, kk) => {
    const b = (ax + 1) % 3, c = (ax + 2) % 3, p = P(i, j, kk), m = p.map((x, n) => x + (d[b][n] + d[c][n]) * s / 2);
    const first = ax === 0 && i === 3 && j === 3 && kk === 3, demo = first && turn >= 2 && turn <= 3 ? -.6 * (turn === 2 ? clamp(ph * 4 - 3) : shown) : 0;
    const v = demo + val(f0.B, f1.B, ax, C.id(i, j, kk)); if (Math.abs(v) < .03) return;
    const h = Math.max(-.48, Math.min(.48, v * .45)) * s * tr.len, e = s / 2 * tr.mark;
    if (e > .002) a.face([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => m.map((x, n) => x + d[b][n] * e * u + d[c][n] * e * w)), rgba(a, blue, .12));   // the face itself, opened from its middle
    a.line(m.map((x, n) => x - d[ax][n] * h), m.map((x, n) => x + d[ax][n] * h), rgba(a, blue, 1), wd);
    a.dot(m.map((x, n) => x + d[ax][n] * h), 2.2 * tr.len + (1.5 + 3 * Math.min(1, Math.abs(v))) * (1 - tr.len), rgba(a, blue, 1), v > 0);
  };
  a.dot(P(3, 3, 3), 3, null, true);
  const hi = lo + span;
  for (let i = lo; i <= hi; i++) for (let j = lo; j <= hi; j++) for (let kk = lo; kk <= hi; kk++) {
    if (i < hi) edge(0, i, j, kk); if (j < hi) edge(1, i, j, kk); if (kk < hi) edge(2, i, j, kk);
    if (j < hi && kk < hi) face(0, i, j, kk); if (i < hi && kk < hi) face(1, i, j, kk); if (i < hi && j < hi) face(2, i, j, kk);
  }
  const text = turn === 0 ? 'A point: one corner.' : turn === 1 ? 'A line: one edge. An electric mark lives on an edge, pointing along it.'
    : turn === 2 ? 'A face: four edges round it. A magnetic mark lives on a face, pointing through it, and changes by the electric marks added round the four edges.'
    : turn === 3 ? 'A cube: twelve edges, six faces. The step in time is half the step in space.'
    : 'Tick ' + run + (run < 4 ? ': a current runs along the first edge. Magnetic marks appear on the four faces round it, turning about it.' : ': the current has stopped. The marks go on handing to their neighbours, outward. Out of every cube the magnetic marks add to ' + (C.worst === 0 ? 'exactly zero.' : 'zero to ' + C.worst.toExponential(0) + '.'));
  a.caption(text + (turn >= 4 ? ' [SIMULATED: a box of six cells a side, wrapped round; twenty-seven are drawn]' : '')
    + (turn >= 3 ? ' On a line there is a step at which nothing is lost; in three dimensions there is none. At this step a wave six cells long runs ' + slow(6) + ' slow along an edge, one twenty cells long ' + slow(20) + '. [CALCULATED from the rule itself]' : '')
    + '\n' + level() + ' · the cell of 1966: electric marks on the edges, magnetic marks on the faces');
}

// ── F3 · Faraday's ring, August 29, 1831 ────────────────────────────────────
// Two coils on one iron ring, as two circuits that share their flux. The
// constants are ours; what is taken from Faraday is the apparatus, the order,
// and what the needle did. The contact is made at 1 and broken at 13.
const RING = (() => {
  const dt = .004, per = Math.round(1 / dt), out = []; let iA = 0, iB = 0, th = 0, om = 0;
  const LA = 1, LB = 1, Mu = .92, RA = .9, RB = 1.6, det = LA * LB - Mu * Mu;
  for (let n = 0; n <= 24 * per; n++) {
    const time = n * dt, V = time >= 1 && time < 13 ? 1 : 0, a1 = V - RA * iA, b1 = -RB * iB;
    const dA = (LB * a1 - Mu * b1) / det, dB = (LA * b1 - Mu * a1) / det; iA += dA * dt; iB += dB * dt;
    om += (-2 * .22 * 2.6 * om - 2.6 * 2.6 * th + 9 * iB) * dt; th += om * dt;
    if (n % 10 === 0) out.push([iA, iB, th]);
  }
  return {out, per: per / 10};
})();
function drawFaradayRing(a) {
  const tr = parts(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, u = turn + ph, c = [-.42, .3], inch = .5 / 3, Ro = 3 * inch, Ri = Ro - .875 * inch, Rm = (Ro + Ri) / 2, half = (Ro - Ri) / 2;
  const g = k => turn > k ? 1 : turn === k ? ph : 0;
  // 0 a point · 1 a bar · 2 it is bent round and welded · 3 side A · 4 side B · 5 B's wire and the needle · 6 the battery · 7 on: make, hold, break
  const run = turn >= 7 ? Math.min(23.99, u - 7) : -1, st = run >= 0 ? RING.out[Math.floor(run * RING.per)] : [0, 0, 0];
  // the bar, bending: the same length of iron, straight at first and a closed ring at the end
  const bend = smooth(g(2)), Ltot = 2 * Math.PI * Rm, drawn = g(1), N = 72;
  const along = (sv, off) => { const kap = bend / Rm, sx = sv - Ltot / 2; let x, y, nx, ny;
    if (kap < 1e-6) { x = sx; y = -Rm; nx = 0; ny = -1; } else { const th = kap * sx; x = Math.sin(th) / kap; y = -Math.cos(th) / kap + (1 / kap - Rm); nx = Math.sin(th); ny = -Math.cos(th); }
    return [c[0] + x + nx * off, c[1] + y + ny * off, 0]; };
  a.dot(along(Ltot / 2, 0), 3, null, true);
  const e = half * tr.edge;
  for (let i = 0; i < N; i++) { const far = Math.abs(i + .5 - N / 2) / (N / 2) - .5 / (N / 2), f = clamp((drawn - far) * N / 2); if (f <= 0) continue;   // drawn out from its middle, both ways
    const out = i >= N / 2, s0 = out ? i * Ltot / N : (i + 1) * Ltot / N, s1 = s0 + (out ? 1 : -1) * f * Ltot / N;
    if (e > .002) { a.line(along(s0, e), along(s1, e), ink(a, .8), 1); a.line(along(s0, -e), along(s1, -e), ink(a, .8), 1); const w = e * tr.face; if (w > .002) a.face([along(s0, w), along(s1, w), along(s1, -w), along(s0, -w)], rgba(a, gray, .45)); }
    else a.line(along(s0, 0), along(s1, 0), ink(a, .9), 1.3); }
  const at = (ang, r) => [c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang), 0];
  // the windings, turn after turn: A over about nine inches of the ring, B over what is left less half an inch of bare iron at each end
  const round = 2 * Math.PI * Rm / inch, spanA = 9 / round * 2 * Math.PI, spanB = (round - 9 - 1) / round * 2 * Math.PI, reachR = e + .025;
  const coil = (mid, span, tone, k, cur) => { const n = span / .075; for (let i = 0; i < n * k; i++) { const ang = mid - span / 2 + span * (i + .5) / n; gl(a, at(ang - .012, Rm - reachR), at(ang + .012, Rm + reachR), rgba(a, tone, 1), 1.1 + 1.6 * Math.min(1, Math.abs(cur) * 1.6), n * k - i); if (e <= .002) a.dot(at(ang, Rm), 1.4, rgba(a, tone, 1), Math.abs(cur) > .05); } };
  coil(Math.PI, spanA, gold, g(3), st[0]); coil(0, spanB, blue, g(4), st[1] * 3);
  // B's wire out to the needle, three feet off (drawn nearer); a current in it is drawn as a heavier line, never a brighter one
  const kb = g(5), nx = 1.12, ny = .3, e0 = at(spanB / 2, Ro + .03), e1 = at(-spanB / 2, Ro + .03), wb = 1.2 + 2.4 * Math.min(1, Math.abs(st[1]) * 5), cb = rgba(a, blue, 1);
  gl(a, e0, [nx + .16, ny + .34, 0], cb, wb, kb * 5); gl(a, [nx + .16, ny + .34, 0], [nx + .16, ny - .34, 0], cb, wb, kb * 5 - 1); gl(a, [nx + .16, ny - .34, 0], e1, cb, wb, kb * 5 - 2);
  arc(a, [nx, ny, 0], .2, ink(a, .4), .8, 30, kb * 5 - 3);
  const ang = Math.PI / 2 + st[2], n0 = [nx - .17 * Math.cos(ang), ny - .17 * Math.sin(ang), 0], n1 = [nx + .17 * Math.cos(ang), ny + .17 * Math.sin(ang), 0];
  gl(a, n0, n1, rgba(a, paper, 1), 1.6 + 1.4 * tr.face, kb * 5 - 4); gd(a, n1, 3, rgba(a, gold, 1), true, kb * 5 - 4.5);
  if (a.flag('labels')) a.label([.62, ny + .42, 0], 'three feet', clamp(kb * 5 - 4) * tr.face);
  // the battery of ten pairs, plate after plate, its wires, and the contact, which swings shut and open
  const kc = g(6), bx = -1.3, wa = 1.2 + 2 * Math.min(1, Math.abs(st[0])), ca = rgba(a, gold, 1), shut = run < 0 ? 0 : run < 13 ? smooth(clamp((run - .7) / .3)) : 1 - smooth(clamp((run - 12.7) / .3));
  for (let i = 0; i < 10; i++) { const y = c[1] - .27 + i * .06, f = kc * 16 - i; gl(a, [bx - .07, y, 0], [bx + .07, y, 0], ink(a, .9), 1.2, f); gl(a, [bx - .035, y + .02, 0], [bx + .035, y + .02, 0], ink(a, .9), 2.4, f - .5); }
  const a0 = at(Math.PI - spanA / 2, Ro + .03), a1 = at(Math.PI + spanA / 2, Ro + .03), top = c[1] + .5, bot = c[1] - .5;
  gl(a, [bx, c[1] + .31, 0], [bx, top, 0], ca, wa, kc * 16 - 10); gl(a, [bx, top, 0], [a0[0] - .12, top, 0], ca, wa, kc * 16 - 11);
  gl(a, [a0[0] - .12, top, 0], [a0[0] - .02 + .02 * shut, top + .08 * (1 - shut), 0], rgba(a, paper, 1), 1.8, kc * 16 - 12); gl(a, [a0[0], top, 0], a0, ca, wa, kc * 16 - 13);
  gl(a, [bx, c[1] - .29, 0], [bx, bot, 0], ca, wa, kc * 16 - 14); gl(a, [bx, bot, 0], [a1[0], bot, 0], ca, wa, kc * 16 - 15); gl(a, [a1[0], bot, 0], a1, ca, wa, kc * 16 - 15.5);
  const texts = ['A point.', 'A line: a bar of "soft round bar-iron, the metal being seven-eighths of an inch in thickness". [REAL: paragraph 27]',
    '"A welded ring… six inches in external diameter." The bar is bent round and its ends welded. [REAL]',
    'Side A: three helices, "each containing about twenty-four feet of copper wire one twentieth of an inch thick", kept apart by twine and calico, "about nine inches in length upon the ring". [REAL · some ninety to a hundred turns each, reckoned from his lengths; fewer are drawn]',
    'Side B: "about sixty feet of similar copper wire in two pieces", parted from A "at each extremity by about half an inch of the uncovered iron". [REAL]',
    'B’s ends joined by a copper wire "passing to a distance, and just over a magnetic needle (three feet from wire ring)". [REAL: his diary, as Bence Jones prints it]',
    '"A battery of ten pairs of plates four inches square", for side A. [REAL]'];
  const text = run < 0 ? texts[turn] : run < .7 ? 'All is joined; the contact is open. The needle is at rest.'
    : run < 4 ? 'Contact made. "Immediately a sensible effect on needle. It oscillated and settled at last in original position."'
    : run < 12.7 ? 'The battery current goes on; the needle is at rest. "No continuance of the battery current caused any deflection."'
    : run < 16 ? 'Contact broken: "the needle was again powerfully deflected, but in the contrary direction".' : 'At rest again. A change in one coil makes a current in the other; a steady current makes none.';
  a.caption(text + (run >= 0 ? ' [REAL: what he saw · SIMULATED: two circuits sharing one flux, with constants of ours · a current is drawn as a heavier line]' : '')
    + '\n' + level() + ' · Faraday’s ring, August 29, 1831 · the ring is to scale; the needle is drawn nearer than three feet');
}

// ── F4 · lines of force by iron filings ─────────────────────────────────────
const POLES = [[-.52, 0, 1], [.52, 0, -1]];
const fieldAt = (x, y) => { let fx = 0, fy = 0; for (const [px, py, q] of POLES) { const dx = x - px, dy = y - py, r = Math.hypot(dx, dy, .06); fx += q * dx / r ** 3; fy += q * dy / r ** 3; } return [fx, fy]; };
const FILINGS = (() => { let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, out = []; for (let i = 0; i < 520; i++) out.push([-1.32 + 2.64 * rnd(), -.62 + 1.5 * rnd(), rnd() * Math.PI, rnd()]); return out; })();
function traceLine(x, y, steps, sign) { const pts = [[x, y]]; for (let i = 0; i < steps; i++) { const [fx, fy] = fieldAt(x, y), m = Math.hypot(fx, fy) || 1; x += sign * fx / m * .025; y += sign * fy / m * .025; if (Math.abs(x) > 1.4 || y > .95 || y < -.7) break; pts.push([x, y]); if (Math.hypot(x - POLES[1][0], y - POLES[1][1]) < .05 || Math.hypot(x - POLES[0][0], y - POLES[0][1]) < .04 && i > 3) break; } return pts; }
const LINES = (() => { const out = []; for (let i = 0; i < 18; i++) { const ang = 2 * Math.PI * (i + .5) / 18; out.push(traceLine(POLES[0][0] + .07 * Math.cos(ang), POLES[0][1] + .07 * Math.sin(ang), 260, 1)); } return out; })();
const FIRST = traceLine(-.52 + .07 * Math.cos(1.1), .07 * Math.sin(1.1), 260, 1);
function drawFilings(a) {
  const tr = parts(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, oy = .16, g = k => turn > k ? 1 : turn === k ? ph : 0;
  // 0 a filing · 1 a needle carried along its own length draws a line · 2 the magnet · 3 the paper · 4 the filings, sieved on
  // one after another · 5-10 six taps · 11 on, the little lines are joined, line after line
  a.dot([FIRST[0][0], FIRST[0][1] + oy, 0], 2.2, null, true);
  { const n = FIRST.length * g(1); for (let i = 1; i < n; i++) a.line([FIRST[i - 1][0], FIRST[i - 1][1] + oy, 0], [FIRST[i][0], FIRST[i][1] + oy, 0], rgba(a, gold, 1), 1.2);
    if (n >= 3 && n < FIRST.length) { const i = Math.floor(n) - 1; a.line([FIRST[i - 2][0], FIRST[i - 2][1] + oy, 0], [FIRST[i][0], FIRST[i][1] + oy, 0], rgba(a, paper, 1), 3); } }   // the needle
  // the magnet: its outline drawn round, its surface opened from its middle
  { const k = g(2), c = [[-.6, -.07 + oy, 0], [.6, -.07 + oy, 0], [.6, .07 + oy, 0], [-.6, .07 + oy, 0]]; for (let i = 0; i < 4; i++) gl(a, c[i], c[(i + 1) & 3], ink(a, .7), 1, k * 4 - i);
    const w = .07 * tr.face * clamp(k * 4 - 3); if (w > .002) a.face([[-.6, oy - w, 0], [.6, oy - w, 0], [.6, oy + w, 0], [-.6, oy + w, 0]], rgba(a, gray, .5)); }
  { const k = g(3) * tr.edge, c = [[-1.36, -.66 + oy, 0], [1.36, -.66 + oy, 0], [1.36, .92 + oy, 0], [-1.36, .92 + oy, 0]]; for (let i = 0; i < 4; i++) gl(a, c[i], c[(i + 1) & 3], ink(a, .3), .8, k * 4 - i); }
  const sieved = g(4), align = turn < 5 ? 0 : 1 - .55 ** (turn - 5 + ph);
  for (const [x, y, ang0, order] of FILINGS) {
    if (order >= sieved) continue;
    const [fx, fy] = fieldAt(x, y), fa = Math.atan2(fy, fx); let d = fa - ang0; d = Math.atan2(Math.sin(d), Math.cos(d)); if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI;
    const ang = ang0 + d * align, len = .028 * align * tr.len;
    if (len > .002) a.line([x - len * Math.cos(ang), y - len * Math.sin(ang) + oy, 0], [x + len * Math.cos(ang), y + len * Math.sin(ang) + oy, 0], ink(a, .85), 1.1);
    gd(a, [x, y + oy, 0], 1.1, ink(a, 1), true, 1 - Math.min(1, align * 1.6) * tr.len);              // the dot that turns into the little line
  }
  { const part = turn < 11 ? 0 : Math.min(1, (turn - 11 + ph) / 6) * LINES.length; for (let li = 0; li < part; li++) { const L = LINES[li], n = L.length * Math.min(1, part - li); for (let i = 1; i < n; i++) a.line([L[i - 1][0], L[i - 1][1] + oy, 0], [L[i][0], L[i][1] + oy, 0], rgba(a, gold, .95), 1.2); } }
  const text = turn === 0 ? 'A point: one filing.'
    : turn === 1 ? 'A line: "that line which is described by a very small magnetic needle, when it is so moved… that the needle is constantly a tangent to the line of motion". [REAL: paragraph 3071 · CALCULATED from two poles]'
    : turn === 2 ? '"Nothing is simpler than to lay a magnet upon a table…" [REAL: paragraph 3235]' : turn === 3 ? '"…place a flat piece of paper over it…"'
    : turn === 4 ? '"…and then sprinkling iron filings on the paper", "by means of a sieve". Dots, one after another.' : turn < 11 ? 'Tap ' + (turn - 4) + ' of 6, "very lightly… perpendicularly downwards": each dot turns into a little line along the force. [CALCULATED field · the turning under each tap is a drawing]'
    : 'The little lines joined end to end, one line after another: the lines of force. Their forms "give no indication… of the relative strength of the magnetic force". [CALCULATED: each line follows the field from one pole to the other]';
  a.caption(text + '\n' + level() + ' · Faraday’s lines of force by iron filings, 1851-52: dots becoming lines');
}

// ── F5 · Maxwell's vortices and idle wheels, 1861 ───────────────────────────
const VX = 9, VY = 6, VTICKS = 28;
let VORT = null;
function vortexFrames() {
  if (VORT) return VORT;
  const g = W.yee2(VX, VY, .06), frames = [], spin = new Float64Array(VX * VY), slip = new Float64Array(VX * (VY + 1));
  for (let tk = 0; tk <= VTICKS; tk++) {
    frames.push({H: g.H.slice(), Ex: g.Ex.slice(), spin: spin.slice(), slip: slip.slice()});
    g.step(tk < 13 ? Array.from({length: VX}, (_, i) => [i, 3, .22]) : null);       // the current from A to B, along the line between rows
    for (let q = 0; q < spin.length; q++) spin[q] += g.H[q]; for (let q = 0; q < slip.length; q++) slip[q] += g.Ex[q];
  }
  return VORT = frames;
}
function drawVortices(a) {
  const tr = parts(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, F = vortexFrames(), s = .29, ox = -VX * s / 2, oy = -VY * s / 2 + .18, g = k => turn > k ? 1 : turn === k ? ph : 0;
  // 0 a particle · 1 the row of particles AB, one after another · 2 the vortices, each drawn round, row by row, with their
  // idle wheels · 3 on: the current from A to B, then stopped
  const run = turn >= 3 ? Math.min(VTICKS - 1, turn - 3) : -1, f0 = F[Math.max(0, run)], f1 = F[Math.max(0, run) + 1], k = run < 0 ? 0 : ph, mixv = (x, y) => x + (y - x) * k;
  const wheel = (i, j) => [ox + (i + .5) * s, oy + j * s, 0], cells = g(2) * VX * VY;
  for (let j = 0; j < VY; j++) for (let i = 0; i < VX; i++) {
    const q = i + VX * j, f = cells - q; if (f <= 0) continue;
    const H = mixv(f0.H[q], f1.H[q]), ang = mixv(f0.spin[q], f1.spin[q]) * 1.4, c = [ox + (i + .5) * s, oy + (j + .5) * s, 0], r = s * .36, tone = H > .004 ? gold : H < -.004 ? blue : gray, wd = 1 + 1.6 * Math.min(1, Math.abs(H) * 2.2);
    const corner = m => [c[0] + r * Math.cos(Math.PI / 6 + m * Math.PI / 3 + ang), c[1] + r * Math.sin(Math.PI / 6 + m * Math.PI / 3 + ang), 0];
    for (let m = 0; m < 6; m++) gl(a, corner(m), corner(m + 1), rgba(a, tone, 1), wd, (f * 8 - m) * tr.edge);            // its six sides, drawn round; they draw in again below "outlines"
    const w = tr.face * clamp(f * 8 - 6); if (w > .01) a.face([0, 1, 2, 3, 4, 5].map(m => { const p = corner(m); return [c[0] + (p[0] - c[0]) * w, c[1] + (p[1] - c[1]) * w, -.01]; }), rgba(a, tone, .3));
    gl(a, c, [c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang), 0], rgba(a, tone, 1), wd, f * 8 - 7);                       // the spoke that shows it turning
    gd(a, c, 2.2, rgba(a, tone, 1), Math.abs(H) > .004, (1 - tr.edge) * clamp(f * 8));
  }
  // the idle wheels: the particles between the rows. Where they move along, a current flows; it is drawn as a tail, never as a glow
  const rowAB = g(1) * VX, others = g(2) * VX * VY;
  for (let j = 0; j <= VY; j++) for (let i = 0; i < VX; i++) {
    const f = j === 3 ? rowAB - i : others - (i + VX * Math.min(j, VY - 1)); if (f <= 0) continue;
    const q = i + VX * j, E = mixv(f0.Ex[q], f1.Ex[q]), move = Math.max(-.42, Math.min(.42, -mixv(f0.slip[q], f1.slip[q]) * .5)) * s, p = wheel(i, j), on = Math.abs(E) > .004;
    gd(a, [p[0] + move, p[1], 0], j === 3 ? 2.8 : 2, rgba(a, j === 3 ? paper : gold, 1), on || j === 3, f * 2);
    if (on) a.line([p[0] + move, p[1], 0], [p[0] + move - Math.sign(E) * Math.min(.09, Math.abs(E) * .5) * tr.len, p[1], 0], rgba(a, j === 3 ? paper : gold, 1), 1.4);
  }
  a.dot(wheel(0, 3), 2.8, rgba(a, paper, 1), true);
  if (a.flag('labels')) { a.label([ox - .12, oy + 3 * s, 0], 'A', g(1) * 4 * tr.face); a.label([ox + VX * s + .12, oy + 3 * s, 0], 'B', (g(1) * 4 - 3) * tr.face); }
  const text = turn === 0 ? 'A point: one particle.' : turn === 1 ? 'A line: a row of particles, AB. Their moving along the row is an electric current.'
    : turn === 2 ? '"The large spaces above and below AB represent the vortices", with between each and the next "a layer of particles, acting as idle wheels". [REAL: pp. 283, 291]'
    : run < 13 ? 'Tick ' + run + ': a current from A to B. The row above "will be set in motion in the opposite direction to that of a watch"; the particles beyond move the other way, "an induced electric current", which dies as the next row takes up the turning. [REAL words · SIMULATED]'
    : 'Tick ' + run + ': the current is stopped. The vortices run down, pushing the particles beyond them "in the direction of the primary current". [REAL words · SIMULATED]';
  a.caption(text + '\n' + level() + ' · Maxwell’s vortices and idle wheels, 1861 · rows are square here, hexagons on his plate');
}

export function lightStudies(make) {
  return [
    make('light-on-a-line', 'Light on a line: two rows of marks', 43, 8, 'waves.py V14, V15 · the scheme of Yee (1966) on a line',
      'On a line, at the step where time and space are counted alike, the electric mark sits on the places and the magnetic mark between them, half a tick later; each changes by the difference of the other kind on its two sides. A pulse moves exactly one place per tick, unchanged; with the magnetic mark turned over it goes the other way [SIMULATED, exact in whole numbers].',
      drawLightOnALine),
    make('light-in-a-cube-cell', 'Light in a cell: marks on edges and faces', 35, 9, 'Yee, IEEE Trans. Antennas and Propagation 14(3), 1966, Fig. 1 · Maxwell, Phil. Trans. 155 (1865) sections 53-75 · opened by a reader agent',
      'The cell of 1966 in three dimensions. An electric mark lives on each edge of a cube and a magnetic mark on each face, half a tick apart. A magnetic mark changes by the electric marks added round its face (Faraday’s law); an electric mark by the magnetic marks added round its edge, less any current along it (Maxwell’s); and the magnetic marks out of every cube add to exactly zero. A current runs along one edge for four ticks and the marks hand outward [SIMULATED: a box of six cells a side, wrapped round, the step in time half the step in space as in Yee’s own example; checked in the node check]. Unlike the line, the cube is only nearly right: no step makes it exact, and at this one a wave six cells long runs 3.5% slow along an edge. Maxwell’s paper of 1865 sets the same down as twenty equations in twenty quantities, (A) to (H).',
      drawCubeCell),
    make('faraday-ring-1831', 'Faraday’s ring: a change makes a current', 31, 9, 'Faraday, Experimental Researches, Series I (1831) paragraphs 27-30 · his diary for 29 August 1831 as printed by Bence Jones · opened by a reader agent',
      'An iron ring six inches across with two coils of copper wire on it, built in his order: the bar, bent round and welded, side A, side B, B’s wire over a magnetic needle three feet off, the battery of ten pairs of plates. Make the contact and the needle swings and settles; hold it and nothing happens; break it and the needle swings the other way [REAL: the apparatus, its sizes and what the needle did, in his words; SIMULATED: two circuits sharing one flux, with constants of ours].',
      drawFaradayRing),
    make('faraday-filings-lines', 'Faraday’s filings: dots become lines', 18, 9, 'Faraday, Experimental Researches, Series XXVIII paragraph 3071 and Series XXIX paragraphs 3235-3237 (1851-52) · opened by a reader agent',
      'A magnet on a table, a sheet of paper over it, iron filings through a sieve, and light taps: each filing, a dot, turns into a little line along the force, and the little lines join into the lines of force. It is the house form already: dots becoming lines [REAL: his method, in his words; CALCULATED: the field of two poles; the turning under each tap is a drawing, and the forms show direction only, as he says].',
      drawFilings),
    make('maxwell-vortices-1861', 'Maxwell’s vortices and idle wheels', 31, 9, 'Maxwell, On Physical Lines of Force, Part II, Phil. Mag. 21 (1861) pp. 283, 291, 346 and Plate V fig. 2 · opened by a reader agent',
      'Maxwell’s model of 1861: rows of vortices with a layer of particles between them acting as idle wheels. A current from A to B sets the row above turning one way and the row below the other; the particles beyond move the opposite way for a moment, an induced current, which dies as the next row takes up the turning; stop the current and they are pushed the other way [REAL: his words; SIMULATED: the plane form of the cell of 1966, a spinning mark in each square and a sliding mark on each side, with a loss of ours; reading that scheme as his mechanism is ours]. It is gears, and belongs beside the gear studies. He calls it provisional.',
      drawVortices),
  ];
}
