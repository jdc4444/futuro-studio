// Kept version "rule, first pass" of public/dao/light-field.js, from commit 87cda5e. Written by scripts/dao-drafts/snapshot.mjs; do not edit.
// Light: two kinds of mark handing along a line, then the same cell in three
// dimensions, then the things it was first seen in. Everything drawn here is
// run, not sketched; see docs/dao-fields-and-waves.md for sources and marks.
import * as W from './waves-core.js';
import {treatmentControl, rgba, ink} from './chip-ladder.js';

const blue = '#518bdc', gold = '#d89a43', gray = '#82919d', paper = '#e9e6dc';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const T = () => treatmentControl.get();
const NAMES = ['Dots and lines', 'Lines', 'Outlines', 'Surfaces', 'Full finish'];
const level = () => NAMES[Math.round(T())];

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
  const t = T(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0;
  const at = (i, r = RAD, z = 0) => { const u = 2 * Math.PI * i / R - Math.PI / 2; return [r * Math.cos(u), r * Math.sin(u) + .1, z]; };
  let text;
  if (turn === 0) { a.dot(at(0), 4, null, true); text = 'A point: one place.'; }
  else {
    const reach = turn === 1 ? (ph || 1) : 1, n = Math.ceil(reach * R), run = turn >= 2 ? turn - 2 : -1;
    const [E0, B0] = LINE[Math.max(0, run)], [E1, B1] = LINE[Math.max(0, run) + 1], k = run < 0 ? 0 : ph;
    for (let i = 0; i < n; i++) {
      a.line(at(i), at(i + 1), ink(a, .3), .8);
      const e = E0[i] + (E1[i] - E0[i]) * k, b = B0[i] + (B1[i] - B0[i]) * k, s = .075;
      // the electric mark on the place, in the plane; the magnetic mark between places, out of the plane
      if (t > .5) {
        if (Math.abs(e) > .01) a.line(at(i), at(i, RAD + e * s), rgba(a, gold, 1), t > 2.5 ? 3 : 1.6);
        if (Math.abs(b) > .01) a.line(at(i + .5), at(i + .5, RAD, b * s), rgba(a, blue, 1), t > 2.5 ? 3 : 1.6);
        if (t > 3.5 && Math.abs(e) > .01) a.dot(at(i, RAD + e * s), 2.4, rgba(a, gold, 1), true);
        if (t > 3.5 && Math.abs(b) > .01) a.dot(at(i + .5, RAD, b * s), 2.4, rgba(a, blue, 1), true);
      }
      a.dot(at(i), t > .5 ? 1.6 : 1.5 + 2.2 * Math.abs(e), rgba(a, gold, 1), e > .01);
      if (t <= .5 || Math.abs(b) > .01) a.dot(at(i + .5, RAD * .93), t > .5 ? 1.2 : 1.2 + 2.2 * Math.abs(b), rgba(a, blue, 1), b > .01);
    }
    text = turn === 1 ? 'A line: forty places in a ring. Electric marks sit on the places, magnetic marks between them, half a tick later.'
      : 'Tick ' + run + ' of 40: each pulse moves exactly one place per tick, unchanged. The one whose magnetic mark is turned over goes the other way; they pass through each other.';
  }
  a.caption(text + (turn >= 2 ? ' [SIMULATED, exact in whole numbers: each mark changes by the difference of the other kind on its two sides]' : '')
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
function drawCubeCell(a) {
  const t = T(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, C = cellFrames(), s = .46, lo = 2, span = 3;
  const P = (i, j, k) => [(i - lo - span / 2) * s, (j - lo - span / 2) * s + .12, (k - lo - span / 2) * s], d = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const run = turn >= 4 ? Math.min(CELL_TICKS - 1, turn - 4) : -1, f0 = C.frames[Math.max(0, run)], f1 = C.frames[Math.max(0, run) + 1], k = run < 0 ? 0 : ph;
  const val = (F0, F1, ax, q) => F0[ax][q] + (F1[ax][q] - F0[ax][q]) * k;
  const edge = (ax, i, j, kk, w = 1, demo = 0) => {
    const p = P(i, j, kk), q = P(i + d[ax][0], j + d[ax][1], kk + d[ax][2]); a.line(p, q, ink(a, .22 * w), .7);
    const v = demo || val(f0.E, f1.E, ax, C.id(i, j, kk)); if (Math.abs(v) < .03) return;
    const m = p.map((x, n) => (x + q[n]) / 2), h = Math.max(-.48, Math.min(.48, v * .45)) * s;
    if (t > .5) a.line(m.map((x, n) => x - d[ax][n] * h), m.map((x, n) => x + d[ax][n] * h), rgba(a, gold, 1), t > 2.5 ? 2.6 : 1.5);
    a.dot(m.map((x, n) => x + d[ax][n] * h), t > .5 ? 2.2 : 1.5 + 3 * Math.min(1, Math.abs(v)), rgba(a, gold, 1), v > 0);
  };
  const face = (ax, i, j, kk, demo = 0) => {
    const b = (ax + 1) % 3, c = (ax + 2) % 3, p = P(i, j, kk), m = p.map((x, n) => x + (d[b][n] + d[c][n]) * s / 2);
    const v = demo || val(f0.B, f1.B, ax, C.id(i, j, kk)); if (Math.abs(v) < .03) return;
    const h = Math.max(-.48, Math.min(.48, v * .45)) * s;
    if (t > 3.5) a.face([p, p.map((x, n) => x + d[b][n] * s), p.map((x, n) => x + (d[b][n] + d[c][n]) * s), p.map((x, n) => x + d[c][n] * s)], rgba(a, blue, .12));
    if (t > .5) a.line(m.map((x, n) => x - d[ax][n] * h), m.map((x, n) => x + d[ax][n] * h), rgba(a, blue, 1), t > 2.5 ? 2.6 : 1.5);
    a.dot(m.map((x, n) => x + d[ax][n] * h), t > .5 ? 2.2 : 1.5 + 3 * Math.min(1, Math.abs(v)), rgba(a, blue, 1), v > 0);
  };
  let text;
  if (turn === 0) { a.dot(P(3, 3, 3), 4, null, true); text = 'A point: one corner.'; }
  else if (turn === 1) { edge(2, 3, 3, 3, 3, ph || 1); a.dot(P(3, 3, 3), 3, null, true); a.dot(P(3, 3, 4), 3, null, true); text = 'A line: one edge. An electric mark lives on an edge, pointing along it.'; }
  else if (turn === 2) { for (const [ax, i, j, kk] of [[1, 3, 3, 3], [2, 3, 3, 3], [1, 3, 3, 4], [2, 3, 4, 3]]) edge(ax, i, j, kk, 3, [.6, -.5, -.6, .5][[1, 2, 1, 2].indexOf(ax) + (kk === 4 || j === 4 ? 2 : 0)] || .5); face(0, 3, 3, 3, ph || 1); text = 'A face: four edges round it. A magnetic mark lives on a face, pointing through it, and changes by the electric marks added round the four edges.'; }
  else {
    const hi = turn === 3 ? lo + 1 : lo + span, lo2 = turn === 3 ? 3 : lo, hi2 = turn === 3 ? 4 : hi;
    for (let i = lo2; i <= hi2; i++) for (let j = lo2; j <= hi2; j++) for (let kk = lo2; kk <= hi2; kk++) {
      if (i < hi2) edge(0, i, j, kk); if (j < hi2) edge(1, i, j, kk); if (kk < hi2) edge(2, i, j, kk);
      if (j < hi2 && kk < hi2) face(0, i, j, kk); if (i < hi2 && kk < hi2) face(1, i, j, kk); if (i < hi2 && j < hi2) face(2, i, j, kk);
    }
    text = turn === 3 ? 'A cube: twelve edges, six faces. The step in time is half the step in space.'
      : 'Tick ' + run + (run < 4 ? ': a current runs along one edge. Magnetic marks appear on the four faces round it, turning about it.' : ': the current has stopped. The marks go on handing to their neighbours, outward. Out of every cube the magnetic marks add to ' + (C.worst === 0 ? 'exactly zero.' : 'zero to ' + C.worst.toExponential(0) + '.'));
  }
  a.caption(text + (turn >= 3 ? ' [SIMULATED: a box of six cells a side, wrapped round; twenty-seven are drawn]' : '')
    + (turn >= 3 ? ' On a line there is a step at which nothing is lost; in three dimensions there is none. At this step a wave six cells long runs ' + slow(6) + ' slow along an edge, one twenty cells long ' + slow(20) + '. [CALCULATED from the rule itself]' : '')
    + '\n' + level() + ' · the cell of 1966: electric marks on the edges, magnetic marks on the faces');
}

// ── F3 · Faraday's ring, August 29, 1831 ────────────────────────────────────
// Two coils on one iron ring, as two circuits that share their flux. The
// constants are ours; what is taken from Faraday is the apparatus, the order,
// and what the needle did.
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
  const t = T(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, u = turn + ph, c = [-.42, .3], inch = .5 / 3, Ro = 3 * inch, Ri = Ro - .875 * inch, Rm = (Ro + Ri) / 2;
  const at = (ang, r) => [c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang), 0], has = k => turn >= k, grow = k => turn === k ? (ph || 1) : 1;
  const run = turn >= 7 ? Math.min(23.99, u - 7) : -1, st = run >= 0 ? RING.out[Math.floor(run * RING.per)] : [0, 0, 0];
  const texts = ['A point.', 'A line: a bar of "soft round bar-iron, the metal being seven-eighths of an inch in thickness". [REAL: paragraph 27]',
    '"A welded ring… six inches in external diameter." [REAL]',
    'Side A: three helices, "each containing about twenty-four feet of copper wire one twentieth of an inch thick", kept apart by twine and calico, "about nine inches in length upon the ring". [REAL · some ninety to a hundred turns each, reckoned from his lengths; fewer are drawn]',
    'Side B: "about sixty feet of similar copper wire in two pieces", parted from A "at each extremity by about half an inch of the uncovered iron". [REAL]',
    'B’s ends joined by a copper wire "passing to a distance, and just over a magnetic needle (three feet from wire ring)". [REAL: his diary, as Bence Jones prints it]',
    '"A battery of ten pairs of plates four inches square", for side A. [REAL]'];
  if (turn === 0) a.dot(at(Math.PI, Rm), 4, null, true);
  if (turn === 1) { const k = ph || 1; a.line([c[0] - Rm * 3.1 * k / 2 - .0, c[1], 0], [c[0] + Rm * 3.1 * k / 2, c[1], 0], ink(a, .9), t > 2.5 ? 5 : 1.5); }
  if (has(2)) { const n = Math.round(72 * grow(2)), flux = Math.abs(st[0] + .92 * st[1]); for (let i = 0; i < n; i++) { const u0 = Math.PI + 2 * Math.PI * i / 72, u1 = Math.PI + 2 * Math.PI * (i + 1) / 72;
    if (t > 2.5) a.face([at(u0, Ri), at(u1, Ri), at(u1, Ro), at(u0, Ro)], rgba(a, gray, .3 + .6 * Math.min(1, flux)));
    if (t > 1.5) { a.line(at(u0, Ro), at(u1, Ro), ink(a, .8), 1); a.line(at(u0, Ri), at(u1, Ri), ink(a, .8), 1); } else a.line(at(u0, Rm), at(u1, Rm), ink(a, .9), 1.3); } }
  // the windings: A over about nine inches of the ring, B over what is left less half an inch of bare iron at each end
  const round = 2 * Math.PI * Rm / inch, spanA = 9 / round * 2 * Math.PI, spanB = (round - 9 - 1) / round * 2 * Math.PI;
  const coil = (mid, span, tone, k, cur) => { const n = Math.round(span / .075 * k); for (let i = 0; i < n; i++) { const ang = mid - span / 2 + span * (i + .5) / (span / .075), w = t > 2.5 ? 2 : 1.1; a.line(at(ang - .012, Ri - .025), at(ang + .012, Ro + .025), rgba(a, tone, .45 + .55 * Math.min(1, Math.abs(cur) * 1.6)), w); if (t <= .5 && i % 3 === 0) a.dot(at(ang, Rm), 1.6, rgba(a, tone, 1), Math.abs(cur) > .05); } };
  if (has(3)) coil(Math.PI, spanA, gold, grow(3), st[0]);
  if (has(4)) coil(0, spanB, blue, grow(4), st[1] * 3);
  // B's wire out to the needle, three feet off (drawn nearer, with the gap marked)
  if (has(5)) { const nx = 1.12, ny = .3, k = grow(5), e0 = at(spanB / 2, Ro + .03), e1 = at(-spanB / 2, Ro + .03), lit = rgba(a, blue, .5 + .5 * Math.min(1, Math.abs(st[1]) * 5));
    a.line(e0, [e0[0] + (nx + .16 - e0[0]) * k, e0[1] + (ny + .34 - e0[1]) * k, 0], lit, 1.3); if (k >= 1) { a.line([nx + .16, ny + .34, 0], [nx + .16, ny - .34, 0], lit, 1.3); a.line([nx + .16, ny - .34, 0], e1, lit, 1.3); }
    for (let i = 0; i < 30 && t > 1.5; i++) { const u0 = 2 * Math.PI * i / 30, u1 = 2 * Math.PI * (i + 1) / 30; a.line([nx + .2 * Math.cos(u0), ny + .2 * Math.sin(u0), 0], [nx + .2 * Math.cos(u1), ny + .2 * Math.sin(u1), 0], ink(a, .4), .8); }
    const ang = Math.PI / 2 + st[2]; a.line([nx - .17 * Math.cos(ang), ny - .17 * Math.sin(ang), 0], [nx + .17 * Math.cos(ang), ny + .17 * Math.sin(ang), 0], rgba(a, paper, 1), t > 2.5 ? 3 : 1.6); a.dot([nx + .17 * Math.cos(ang), ny + .17 * Math.sin(ang), 0], 3, rgba(a, gold, 1), true);
    if (a.flag('labels') && t > 2.5) a.label([.62, ny + .42, 0], 'three feet'); }
  // the battery of ten pairs, and the contact
  if (has(6)) { const bx = -1.3, k = grow(6), closed = run >= 1 && run < 13, lit = rgba(a, gold, .5 + .5 * Math.min(1, Math.abs(st[0])));
    for (let i = 0; i < Math.round(10 * k); i++) { const y = c[1] - .27 + i * .06; a.line([bx - .07, y, 0], [bx + .07, y, 0], ink(a, .9), 1.2); a.line([bx - .035, y + .02, 0], [bx + .035, y + .02, 0], ink(a, .9), 2.4); }
    const e0 = at(Math.PI - spanA / 2, Ro + .03), e1 = at(Math.PI + spanA / 2, Ro + .03);
    a.line([bx, c[1] + .31, 0], [bx, c[1] + .5, 0], lit, 1.3); a.line([bx, c[1] + .5, 0], [e0[0] - .12, c[1] + .5, 0], lit, 1.3);
    a.line([e0[0] - .12, c[1] + .5, 0], closed ? [e0[0], c[1] + .5, 0] : [e0[0] - .02, c[1] + .58, 0], rgba(a, paper, 1), 1.8); a.line([e0[0], c[1] + .5, 0], e0, lit, 1.3);
    a.line([bx, c[1] - .29, 0], [bx, c[1] - .5, 0], lit, 1.3); a.line([bx, c[1] - .5, 0], [e1[0], c[1] - .5, 0], lit, 1.3); a.line([e1[0], c[1] - .5, 0], e1, lit, 1.3); }
  const text = run < 0 ? texts[turn] : run < 1 ? 'All is joined; the contact is open. The needle is at rest.'
    : run < 4 ? 'Contact made. "Immediately a sensible effect on needle. It oscillated and settled at last in original position."'
    : run < 13 ? 'The battery current goes on; the needle is at rest. "No continuance of the battery current caused any deflection."'
    : run < 16 ? 'Contact broken: "the needle was again powerfully deflected, but in the contrary direction".' : 'At rest again. A change in one coil makes a current in the other; a steady current makes none.';
  a.caption(text + (run >= 0 ? ' [REAL: what he saw · SIMULATED: two circuits sharing one flux, with constants of ours]' : '')
    + '\n' + level() + ' · Faraday’s ring, August 29, 1831 · the ring is to scale; the needle is drawn nearer than three feet');
}

// ── F4 · lines of force by iron filings ─────────────────────────────────────
const POLES = [[-.52, 0, 1], [.52, 0, -1]];
const fieldAt = (x, y) => { let fx = 0, fy = 0; for (const [px, py, q] of POLES) { const dx = x - px, dy = y - py, r = Math.hypot(dx, dy, .06); fx += q * dx / r ** 3; fy += q * dy / r ** 3; } return [fx, fy]; };
const FILINGS = (() => { let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, out = []; for (let i = 0; i < 520; i++) out.push([-1.32 + 2.64 * rnd(), -.62 + 1.5 * rnd(), rnd() * Math.PI, rnd()]); return out; })();
function traceLine(x, y, steps, sign) { const pts = [[x, y]]; for (let i = 0; i < steps; i++) { const [fx, fy] = fieldAt(x, y), m = Math.hypot(fx, fy) || 1; x += sign * fx / m * .025; y += sign * fy / m * .025; if (Math.abs(x) > 1.4 || y > .95 || y < -.7) break; pts.push([x, y]); if (Math.hypot(x - POLES[1][0], y - POLES[1][1]) < .05 || Math.hypot(x - POLES[0][0], y - POLES[0][1]) < .04 && i > 3) break; } return pts; }
const LINES = (() => { const out = []; for (let i = 0; i < 18; i++) { const ang = 2 * Math.PI * (i + .5) / 18; out.push(traceLine(POLES[0][0] + .07 * Math.cos(ang), POLES[0][1] + .07 * Math.sin(ang), 260, 1)); } return out; })();
function drawFilings(a) {
  const t = T(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, oy = .16; let text;
  const magnet = k => { const c = [[-.6, -.07 + oy, 0], [-.6 + 1.2 * k, -.07 + oy, 0], [-.6 + 1.2 * k, .07 + oy, 0], [-.6, .07 + oy, 0]]; if (t > 2.5) a.face(c, rgba(a, gray, .5)); for (let i = 0; i < 4; i++) a.line(c[i], c[(i + 1) & 3], ink(a, .7), 1); };
  if (turn === 0) { a.dot([-.3, .5 + oy, 0], 3, null, true); text = 'A point: one filing.'; }
  else if (turn === 1) {
    const L = traceLine(-.52 + .07 * Math.cos(1.1), .07 * Math.sin(1.1), 260, 1), n = Math.max(2, Math.round(L.length * (ph || 1)));
    for (let i = 1; i < n; i++) a.line([L[i - 1][0], L[i - 1][1] + oy, 0], [L[i][0], L[i][1] + oy, 0], ink(a, .8), 1.2);
    const p = L[n - 1], q = L[Math.max(0, n - 3)]; a.line([q[0], q[1] + oy, 0], [p[0], p[1] + oy, 0], rgba(a, gold, 1), 3); magnet(1);
    text = 'A line: "that line which is described by a very small magnetic needle, when it is so moved… that the needle is constantly a tangent to the line of motion". [REAL: paragraph 3071 · CALCULATED from two poles]';
  } else {
    magnet(turn === 2 ? (ph || 1) : 1);
    if (turn >= 3 && t > 1.5) { const k = turn === 3 ? (ph || 1) : 1, c = [[-1.36, -.66 + oy, 0], [-1.36 + 2.72 * k, -.66 + oy, 0], [-1.36 + 2.72 * k, .92 + oy, 0], [-1.36, .92 + oy, 0]]; for (let i = 0; i < 4; i++) a.line(c[i], c[(i + 1) & 3], ink(a, .3), .8); }
    if (turn >= 4) {
      const taps = Math.max(0, Math.min(6, turn - 4 + (turn >= 5 ? ph : 0) - 1 + (turn >= 5 ? 1 : 0))), shown = turn === 4 ? (ph || 1) : 1, align = 1 - .55 ** Math.max(0, turn - 4 + (turn > 4 ? ph : 0));
      const fade = 1;                                         // the filings stay as they are; the lines are drawn over them
      for (const [x, y, ang0, order] of FILINGS) {
        if (order > shown) continue;
        const [fx, fy] = fieldAt(x, y), fa = Math.atan2(fy, fx); let d = fa - ang0; d = Math.atan2(Math.sin(d), Math.cos(d)); if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI;
        const ang = ang0 + d * align, len = .028 * align;
        if (len > .004 && t > .5) a.line([x - len * Math.cos(ang), y - len * Math.sin(ang) + oy, 0], [x + len * Math.cos(ang), y + len * Math.sin(ang) + oy, 0], ink(a, .85 * fade), 1.1);
        if (align < .5 || t <= .5) a.dot([x, y + oy, 0], 1.1, ink(a, fade), true);
      }
    }
    if (turn >= 11) { const part = Math.min(1, (turn - 11 + ph) / 6); for (const L of LINES) { const n = Math.max(2, Math.round(L.length * part)); for (let i = 1; i < n; i++) a.line([L[i - 1][0], L[i - 1][1] + oy, 0], [L[i][0], L[i][1] + oy, 0], rgba(a, gold, .95), 1.2); } }
    text = turn === 2 ? '"Nothing is simpler than to lay a magnet upon a table…" [REAL: paragraph 3235]' : turn === 3 ? '"…place a flat piece of paper over it…"'
      : turn === 4 ? '"…and then sprinkling iron filings on the paper", "by means of a sieve". Dots.' : turn < 11 ? 'Tap ' + (turn - 4) + ' of 6, "very lightly… perpendicularly downwards": each dot turns into a little line along the force. [CALCULATED field · the turning under each tap is a drawing]'
      : 'The little lines joined end to end: the lines of force. Their forms "give no indication… of the relative strength of the magnetic force". [CALCULATED: each line follows the field from one pole to the other]';
  }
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
  const t = T(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, F = vortexFrames(), s = .29, ox = -VX * s / 2, oy = -VY * s / 2 + .18;
  const run = turn >= 3 ? Math.min(VTICKS - 1, turn - 3) : -1, f0 = F[Math.max(0, run)], f1 = F[Math.max(0, run) + 1], k = run < 0 ? 0 : ph, mixv = (x, y) => x + (y - x) * k; let text;
  const wheel = (i, j) => [ox + (i + .5) * s, oy + j * s, 0];
  if (turn === 0) { a.dot(wheel(0, 3), 3.5, rgba(a, paper, 1), true); text = 'A point: one particle.'; }
  else {
    const reach = turn === 1 ? (ph || 1) : 1;
    if (turn >= 2) for (let j = 0; j < VY; j++) for (let i = 0; i < VX; i++) {
      const q = i + VX * j, H = mixv(f0.H[q], f1.H[q]), ang = mixv(f0.spin[q], f1.spin[q]) * 1.4, c = [ox + (i + .5) * s, oy + (j + .5) * s, 0], r = s * .36 * (turn === 2 ? (ph || 1) : 1), tone = H > .004 ? gold : H < -.004 ? blue : gray, al = .35 + .65 * Math.min(1, Math.abs(H) * 2.2);
      if (t > 1.5) { for (let m = 0; m < 6; m++) { const u0 = Math.PI / 6 + m * Math.PI / 3 + ang, u1 = u0 + Math.PI / 3; a.line([c[0] + r * Math.cos(u0), c[1] + r * Math.sin(u0), 0], [c[0] + r * Math.cos(u1), c[1] + r * Math.sin(u1), 0], rgba(a, tone, al), 1.1); } }
      if (t > 2.5) { const pts = []; for (let m = 0; m < 6; m++) pts.push([c[0] + r * Math.cos(Math.PI / 6 + m * Math.PI / 3 + ang), c[1] + r * Math.sin(Math.PI / 6 + m * Math.PI / 3 + ang), -.01]); a.face(pts, rgba(a, tone, .1 + .3 * Math.min(1, Math.abs(H) * 2.2))); }
      a.line(c, [c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang), 0], rgba(a, tone, al), t > .5 ? 1.3 : .9);
      if (t <= 1.5) a.dot(c, 2.2, rgba(a, tone, 1), Math.abs(H) > .004);
    }
    // the idle wheels: the particles between the rows. Where they move along, a current flows.
    for (let j = 0; j <= VY; j++) for (let i = 0; i < Math.ceil(VX * reach); i++) {
      if (turn < 2 && j !== 3) continue;
      const q = i + VX * j, E = mixv(f0.Ex[q], f1.Ex[q]), move = Math.max(-.42, Math.min(.42, -mixv(f0.slip[q], f1.slip[q]) * .5)) * s, p = wheel(i, j), on = Math.abs(E) > .004;
      a.dot([p[0] + move, p[1], 0], j === 3 ? 2.8 : 2, rgba(a, j === 3 ? paper : on ? gold : gray, on || j === 3 ? 1 : .7), on || j === 3);
      if (on && t > 2.5) a.line([p[0] + move, p[1], 0], [p[0] + move - Math.sign(E) * .06, p[1], 0], rgba(a, j === 3 ? paper : gold, .9), 1.4);
    }
    if (a.flag('labels') && t > 2.5) { a.label([ox - .12, oy + 3 * s, 0], 'A'); a.label([ox + VX * s + .12, oy + 3 * s, 0], 'B'); }
    text = turn === 1 ? 'A line: a row of particles, AB. Their moving along the row is an electric current.'
      : turn === 2 ? '"The large spaces above and below AB represent the vortices", with between each and the next "a layer of particles, acting as idle wheels". [REAL: pp. 283, 291]'
      : run < 13 ? 'Tick ' + run + ': a current from A to B. The row of vortices above "will be set in motion in the opposite direction to that of a watch"; the particles beyond it move the other way, "and so form an induced electric current", which dies as the next row takes up the turning. [REAL words · SIMULATED]'
      : 'Tick ' + run + ': the current is stopped. The vortices run down, pushing the particles beyond them "in the direction of the primary current". [REAL words · SIMULATED]';
  }
  a.caption(text + '\n' + level() + ' · Maxwell’s vortices and idle wheels, 1861 · rows are square here, hexagons on his plate');
}

export function lightStudies(make) {
  return [
    make('light-on-a-line', 'Light on a line: two rows of marks', 42, 7, 'waves.py V14, V15 · the scheme of Yee (1966) on a line',
      'On a line, at the step where time and space are counted alike, the electric mark sits on the places and the magnetic mark between them, half a tick later; each changes by the difference of the other kind on its two sides. A pulse moves exactly one place per tick, unchanged; with the magnetic mark turned over it goes the other way [SIMULATED, exact in whole numbers].',
      drawLightOnALine),
    make('light-in-a-cube-cell', 'Light in a cell: marks on edges and faces', 35, 9, 'Yee, IEEE Trans. Antennas and Propagation 14(3), 1966, Fig. 1 · Maxwell, Phil. Trans. 155 (1865) sections 53-75 · opened by a reader agent',
      'The cell of 1966 in three dimensions. An electric mark lives on each edge of a cube and a magnetic mark on each face, half a tick apart. A magnetic mark changes by the electric marks added round its face (Faraday’s law); an electric mark by the magnetic marks added round its edge, less any current along it (Maxwell’s); and the magnetic marks out of every cube add to exactly zero. A current runs along one edge for four ticks and the marks hand outward [SIMULATED: a box of six cells a side, wrapped round, the step in time half the step in space as in Yee’s own example; checked in the node check]. Unlike the line, the cube is only nearly right: no step makes it exact, and at this one a wave six cells long runs 3.5% slow along an edge. Maxwell’s paper of 1865 sets the same down as twenty equations in twenty quantities, (A) to (H).',
      drawCubeCell),
    make('faraday-ring-1831', 'Faraday’s ring: a change makes a current', 31, 9, 'Faraday, Experimental Researches, Series I (1831) paragraphs 27-30 · his diary for 29 August 1831 as printed by Bence Jones · opened by a reader agent',
      'An iron ring six inches across with two coils of copper wire on it, built in his order: the bar, the welded ring, side A, side B, B’s wire over a magnetic needle three feet off, the battery of ten pairs of plates. Make the contact and the needle swings and settles; hold it and nothing happens; break it and the needle swings the other way [REAL: the apparatus, its sizes and what the needle did, in his words; SIMULATED: two circuits sharing one flux, with constants of ours].',
      drawFaradayRing),
    make('faraday-filings-lines', 'Faraday’s filings: dots become lines', 18, 9, 'Faraday, Experimental Researches, Series XXVIII paragraph 3071 and Series XXIX paragraphs 3235-3237 (1851-52) · opened by a reader agent',
      'A magnet on a table, a sheet of paper over it, iron filings through a sieve, and light taps: each filing, a dot, turns into a little line along the force, and the little lines join into the lines of force. It is the house form already: dots becoming lines [REAL: his method, in his words; CALCULATED: the field of two poles; the turning under each tap is a drawing, and the forms show direction only, as he says].',
      drawFilings),
    make('maxwell-vortices-1861', 'Maxwell’s vortices and idle wheels', 31, 9, 'Maxwell, On Physical Lines of Force, Part II, Phil. Mag. 21 (1861) pp. 283, 291, 346 and Plate V fig. 2 · opened by a reader agent',
      'Maxwell’s model of 1861: rows of vortices with a layer of particles between them acting as idle wheels. A current from A to B sets the row above turning one way and the row below the other; the particles beyond move the opposite way for a moment, an induced current, which dies as the next row takes up the turning; stop the current and they are pushed the other way [REAL: his words; SIMULATED: the plane form of the cell of 1966, a spinning mark in each square and a sliding mark on each side, with a loss of ours; reading that scheme as his mechanism is ours]. It is gears, and belongs beside the gear studies. He calls it provisional.',
      drawVortices),
  ];
}
