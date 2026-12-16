// The tide: the gauge that measures and the machine that predicts.
//
// REAL: the harmonic constants and the hourly prediction are the ones NOAA
// publishes for San Francisco (station 9414290; constants and predictions
// fetched from api.tidesandcurrents.noaa.gov on December 10, 2026; metres,
// mean sea level, Greenwich time). REAL: the parts of both instruments and the
// order of Thomson's machines are from the makers' own papers (see
// docs/dao-fields-and-waves/reader-tide.md). SIMULATED: the wire is run over
// the ten pulleys as geometry, and the curve it gives is set beside the
// published one. SCHEMATIC: every dimension, since neither paper gives them.
import {treatmentControl, rgba, ink} from './chip-ladder.js';

const blue = '#518bdc', gold = '#d89a43', gray = '#82919d', paper = '#e9e6dc', water = '#3f7fb5';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const T = () => treatmentControl.get();
const NAMES = ['Dots and lines', 'Lines', 'Outlines', 'Surfaces', 'Full finish'];
const level = () => NAMES[Math.round(T())];
const rad = d => d * Math.PI / 180;

// Thomson's ten shafts, "taken in order from the hanging weight", with NOAA's
// constants for the port: [his name, today's symbol, amplitude m, phase (Greenwich) deg, speed deg/hour]
export const SHAFTS = [
  ['mean lunar semi-diurnal', 'M2', 0.576, 208.2, 28.984104],
  ['mean solar semi-diurnal', 'S2', 0.137, 216.2, 30.0],
  ['larger elliptic semi-diurnal', 'N2', 0.122, 183.2, 28.43973],
  ['luni-solar diurnal declinational', 'K1', 0.37, 225.4, 15.041069],
  ['lunar diurnal declinational', 'O1', 0.23, 208.4, 13.943035],
  ['luni-solar semi-diurnal declinational', 'K2', 0.04, 206.0, 30.082138],
  ['smaller elliptic semi-diurnal', 'L2', 0.018, 229.6, 29.528479],
  ['solar diurnal declinational', 'P1', 0.114, 222.1, 14.958931],
  ['lunar quarter-diurnal', 'M4', 0.022, 136.8, 57.96821],
  ['luni-solar quarter-diurnal', 'MS4', 0.01, 149.0, 58.984104],
];
export const PORT = {name: 'San Francisco', station: '9414290', start: Date.UTC(2026, 11, 1), hours: 336, range: [-1.157, 0.966]};
// NOAA's published hourly prediction for the fourteen days from 2026-12-01 00:00 GMT, in millimetres above mean sea level
export const PUBLISHED = [571,455,194,-157,-513,-786,-921,-908,-756,-495,-173,161,458,652,693,579,350,84,-141,-271,-285,-187,-16,173,332,407,354,170,-106,-400,-632,-748,-726,-572,-313,1,322,596,759,761,598,315,-8,-285,-456,-496,-409,-237,-32,161,288,301,185,-30,-277,-478,-574,-540,-376,-115,191,493,737,856,801,575,227,-151,-467,-659,-701,-605,-415,-182,52,230,296,231,59,-157,-333,-408,-355,-177,86,380,657,858,916,790,491,81,-337,-667,-850,-869,-744,-525,-257,15,231,332,295,144,-51,-204,-255,-178,15,277,553,793,938,923,716,344,-113,-544,-857,-1003,-976,-810,-557,-257,43,278,388,355,210,30,-98,-119,-16,189,445,694,888,966,868,581,149,-331,-745,-1011,-1097,-1014,-803,-517,-195,116,346,443,396,248,83,-15,-4,124,338,581,797,937,940,759,400,-72,-546,-915,-1112,-1128,-985,-734,-424,-94,208,412,476,405,254,110,45,90,240,457,681,860,940,866,608,193,-293,-735,-1037,-1157,-1102,-906,-624,-302,22,296,457,479,382,233,116,88,164,331,546,748,884,903,755,430,-20,-495,-884,-1108,-1150,-1031,-793,-491,-170,133,364,473,451,334,197,111,119,222,401,607,782,872,829,613,239,-223,-665,-985,-1130,-1101,-930,-662,-352,-42,228,408,463,402,276,157,104,143,265,447,639,781,823,720,450,46,-403,-793,-1039,-1108,-1019,-807,-521,-212,77,307,433,437,347,220,122,98,158,289,465,634,740,734,581,275,-132,-547,-872,-1043,-1046,-909,-669,-373,-73,188,373,447,409,298,172,91,85,154,284,445,588,657,612,425,107,-279,-641,-896,-997,-946,-773,-514,-217,66,296,436,462,387,256,128,52,50,116,236,381,497,538,469];

// Where the moon, the sun, the moon's perigee and its node stand at a moment
// (mean longitudes, degrees; the polynomials are the usual ones reckoned from
// 2000 January 1.5, set down from memory and checked only by the fit to the
// published prediction), and from them each shaft's starting angle and the
// eighteen-year factor on its size.
export function settings(ms = PORT.start) {
  const c = (ms / 86400000 + 2440587.5 - 2451545) / 36525;
  const s = 218.3164477 + 481267.88123421 * c, h = 280.46646 + 36000.76983 * c, p = 83.3532465 + 4069.0137287 * c, N = rad(125.04452 - 1934.136261 * c), Th = 180;
  const fM = 1.0004 - .0373 * Math.cos(N) + .0002 * Math.cos(2 * N), uM = -2.14 * Math.sin(N);
  const fK1 = 1.006 + .115 * Math.cos(N) - .0088 * Math.cos(2 * N) + .0006 * Math.cos(3 * N), uK1 = -8.86 * Math.sin(N) + .68 * Math.sin(2 * N) - .07 * Math.sin(3 * N);
  const fO1 = 1.0089 + .1871 * Math.cos(N) - .0147 * Math.cos(2 * N) + .0014 * Math.cos(3 * N), uO1 = 10.8 * Math.sin(N) - 1.34 * Math.sin(2 * N) + .19 * Math.sin(3 * N);
  const fK2 = 1.0241 + .2863 * Math.cos(N) + .0083 * Math.cos(2 * N) - .0015 * Math.cos(3 * N), uK2 = -17.74 * Math.sin(N) + .68 * Math.sin(2 * N) - .04 * Math.sin(3 * N);
  const m2 = 2 * Th - 2 * s + 2 * h;
  const V = {M2: [m2, fM, uM], S2: [2 * Th, 1, 0], N2: [2 * Th - 3 * s + 2 * h + p, fM, uM], K1: [Th + h - 90, fK1, uK1], O1: [Th - 2 * s + h + 90, fO1, uO1],
    K2: [2 * Th + 2 * h, fK2, uK2], L2: [2 * Th - s + 2 * h - p + 180, fM, uM], P1: [Th - h + 90, 1, 0], M4: [2 * m2, fM * fM, 2 * uM], MS4: [m2 + 2 * Th, fM, uM]};
  return SHAFTS.map(([, sym, amp, kappa, speed]) => ({sym, amp: amp * V[sym][1], angle: V[sym][0] + V[sym][2] - kappa, speed}));
}
const SET = settings();
// The sum the machine is built to make: ten simple motions added.
export function sumOfTen(hours, count = 10) { let v = 0; for (let i = 0; i < count; i++) v += SET[i].amp * Math.cos(rad(SET[i].speed * hours + SET[i].angle)); return v; }

// ── the machine as geometry ────────────────────────────────────────────────
// Ten shafts in two rows, a crank on each carrying a pulley; one wire from a
// fixed point, under and over the pulleys in order, to a hanging weight. All
// lengths in machine centimetres. One centimetre of the weight's travel is ten
// centimetres of tide.
export const MACHINE = {R: 2.4, rise: 22, scale: 10};
const shaftAt = i => [i * 2 * MACHINE.R, i % 2 ? -MACHINE.rise / 2 : MACHINE.rise / 2];
export function pulleys(hours, count = 10) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const [x, y] = shaftAt(i), r = SET[i].amp * 100 / MACHINE.scale / 2;      // "a pulley set at half T gives ... amplitude equal to T"
    const a = rad(SET[i].speed * hours + SET[i].angle) + Math.PI / 2 + (i % 2 ? Math.PI : 0);
    out.push({x: x + r * Math.cos(a), y: y + r * Math.sin(a), sx: x, sy: y, r, upper: i % 2 === 0});
  }
  return out;
}
// Length of wire from the weight (at height yw, under the left of the first
// pulley) round every pulley to the fixed point, and the points it passes.
function wire(P, yw) {
  const R = MACHINE.R, n = P.length, last = P[n - 1], W = [shaftAt(0)[0] - R, yw], F = [shaftAt(n - 1)[0] + R, (last.upper ? -1 : 1) * (MACHINE.rise / 2 + 14)];
  const tangentFromPoint = (pt, c, clockwise, leaving) => {
    const dx = c.x - pt[0], dy = c.y - pt[1], d = Math.hypot(dx, dy), len = Math.sqrt(Math.max(0, d * d - R * R)), base = Math.atan2(dy, dx), off = Math.asin(R / d);
    const dir = base + ((clockwise ? 1 : -1) * (leaving ? -1 : 1)) * off;
    return {len, t: leaving ? [-Math.cos(dir), -Math.sin(dir)] : [Math.cos(dir), Math.sin(dir)], touch: [pt[0] + len * Math.cos(dir), pt[1] + len * Math.sin(dir)]};
  };
  const pts = [W]; let total = 0, tin;
  const first = tangentFromPoint(W, P[0], P[0].upper, false); total += first.len; tin = first.t; pts.push(first.touch);
  for (let k = 0; k < n; k++) {
    let tout, touchOut, touchIn = null, seg = 0;
    if (k < n - 1) {
      const a = P[k], b = P[k + 1], vx = b.x - a.x, vy = b.y - a.y, d = Math.hypot(vx, vy), e = [vx / d, vy / d], nn = [-e[1], e[0]], sb = 2 * R / d, cb = Math.sqrt(Math.max(0, 1 - sb * sb)), sg = a.upper ? -1 : 1;
      tout = [cb * e[0] + sg * sb * nn[0], cb * e[1] + sg * sb * nn[1]]; seg = d * cb;
      const rv = [sb * e[0] - sg * cb * nn[0], sb * e[1] - sg * cb * nn[1]];
      touchOut = [a.x + R * rv[0], a.y + R * rv[1]]; touchIn = [b.x - R * rv[0], b.y - R * rv[1]];
    } else { const end = tangentFromPoint(F, P[k], P[k].upper, true); tout = end.t; seg = end.len; touchOut = end.touch; }
    // the wrap on this pulley: over the top turns clockwise, under the bottom the other way
    const cross = tin[0] * tout[1] - tin[1] * tout[0], dot = tin[0] * tout[0] + tin[1] * tout[1];
    let wrap = Math.atan2(P[k].upper ? -cross : cross, dot); if (wrap < 0) wrap += 2 * Math.PI;
    total += R * wrap + seg;
    // points round the pulley for drawing
    const a0 = Math.atan2(pts[pts.length - 1][1] - P[k].y, pts[pts.length - 1][0] - P[k].x);
    for (let j = 1; j <= 8; j++) { const ang = a0 + (P[k].upper ? -1 : 1) * wrap * j / 8; pts.push([P[k].x + R * Math.cos(ang), P[k].y + R * Math.sin(ang)]); }
    if (touchIn) pts.push(touchIn); else pts.push(F);
    tin = tout;
  }
  return {total, pts};
}
const lengthCache = new Map();
function wireLength(count) {     // the wire is cut once, with every crank level and the weight at its middle height
  if (!lengthCache.has(count)) { const P = pulleys(0, count).map((p, i) => ({...p, x: p.sx, y: p.sy})); lengthCache.set(count, wire(P, -MACHINE.rise / 2 - 16).total); }
  return lengthCache.get(count);
}
// Where the weight hangs at a given hour: the height at which the wire is exactly used up.
export function weightAt(hours, count = 10) {
  const P = pulleys(hours, count), L = wireLength(count); let lo = -MACHINE.rise / 2 - 60, hi = -MACHINE.rise / 2 + 6;
  for (let i = 0; i < 46; i++) { const mid = (lo + hi) / 2; if (wire(P, mid).total > L) lo = mid; else hi = mid; }
  const yw = (lo + hi) / 2;
  return {yw, tide: (yw - (-MACHINE.rise / 2 - 16)) * MACHINE.scale / 100, P, pts: wire(P, yw).pts};
}
// How close: the machine's curve, the plain sum of ten, and the published prediction, hour by hour.
export function compare() {
  let m2 = 0, s2 = 0, ms2 = 0, mmax = 0, smax = 0;
  for (let hgt = 0; hgt < PORT.hours; hgt++) {
    const pub = PUBLISHED[hgt] / 1000, mach = weightAt(hgt).tide, sum = sumOfTen(hgt);
    m2 += (mach - pub) ** 2; s2 += (sum - pub) ** 2; ms2 += (mach - sum) ** 2; mmax = Math.max(mmax, Math.abs(mach - pub)); smax = Math.max(smax, Math.abs(sum - pub));
  }
  const n = PORT.hours;
  return {machineVsPublished: Math.sqrt(m2 / n), sumVsPublished: Math.sqrt(s2 / n), machineVsSum: Math.sqrt(ms2 / n), machineMax: mmax, sumMax: smax, range: PORT.range[1] - PORT.range[0]};
}

// ── drawing ────────────────────────────────────────────────────────────────
// Nothing here fades or arrives whole: a ring is drawn round, a line drawn
// out, a dot swells, and a part that leaves is drawn back the way it came.
// A turn at rest shows the figure before that turn's step; playing it draws the step.
let TRACE = null;
const trace = () => TRACE || (TRACE = Array.from({length: PORT.hours + 1}, (_, hgt) => weightAt(hgt).tide));
const K = .038, OX = -21.6 * K - .08, OY = .64;                      // machine centimetres to the stage
const S = (x, y, z = 0) => [OX + x * K, OY + y * K, z];
const smooth = v => v * v * (3 - 2 * v);
const ring = (a, c, r, col, wd = 1, n = 28, g = 1) => { const upto = n * clamp(g); for (let i = 0; i < upto; i++) { const f = Math.min(1, upto - i), u0 = 2 * Math.PI * i / n, u1 = 2 * Math.PI * (i + f) / n; a.line([c[0] + r * Math.cos(u0), c[1] + r * Math.sin(u0), 0], [c[0] + r * Math.cos(u1), c[1] + r * Math.sin(u1), 0], col, wd); } };
const gl2 = (a, p, q, col, wd, g = 1) => { g = clamp(g); if (g > .004) a.line([p[0], p[1], 0], g >= 1 ? [q[0], q[1], 0] : [p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g, 0], col, wd); };
const gdot = (a, p, r, col, filled, g = 1) => { g = clamp(g); if (g > .004) a.dot([p[0], p[1], 0], r * g, col, filled); };
// the band of paper: the newest hour is under the pen at the left, older hours have moved off to the right
function band(a, now, x0, x1, yMid, half, o = {}) {
  const g = o.grow ?? 1, perHour = (x1 - x0) / PORT.hours, X = hgt => x0 + (now - hgt) * perHour, Y = v => yMid + v * 100 / MACHINE.scale * K;
  const c = [[x0, yMid - half], [x1, yMid - half], [x1, yMid + half], [x0, yMid + half]];
  for (let i = 0; i < 4; i++) gl2(a, c[i], c[(i + 1) & 3], ink(a, .28), .7, g * 4 - i);                       // the sheet, edge after edge
  gl2(a, [x0, yMid], [x1, yMid], ink(a, .18), .6, g);
  for (let d = 0; d * 24 <= now; d++) a.line([X(d * 24), yMid - half, 0], [X(d * 24), yMid - half + .04, 0], ink(a, .5), .8);   // a notch at each midnight, as it passes
  const end = Math.floor(now), curve = o.curve || trace();
  if (!o.noPublished) for (let hgt = 0; hgt <= end; hgt++) a.dot([X(hgt), Y(PUBLISHED[Math.min(hgt, PORT.hours - 1)] / 1000), 0], 1.5, rgba(a, blue, 1), true);
  let prev = null;
  for (let hgt = 0; hgt <= end; hgt++) { const p = [X(hgt), Y(curve[hgt]), 0]; if (prev) a.line(prev, p, rgba(a, o.tone || paper, 1), 1.5); prev = p; }
  if (prev && now > end) a.line(prev, [X(now), Y(curve[end] + (curve[Math.min(PORT.hours, end + 1)] - curve[end]) * (now - end)), 0], rgba(a, o.tone || paper, 1), 1.5);
  return {X, Y};
}
// Thomson's predicter, in his order of parts. 0 a point · 1 the wire · 2-4 one crank and its pulley, running (the two
// models are told, not drawn) · 5 the wire is drawn back off · 6-14 shafts two to ten, each pulley drawn round ·
// 15 the gearing, and the cranks swing to their starting angles · 16 the wire is threaded, with its ink-bottle · 17 on, it runs
const FIXED = [], fixedOf = n => FIXED[n] || (FIXED[n] = (p => p[p.length - 1])(weightAt(0, n).pts));
function drawPredictor(a) {
  const tt = T(), LEN = clamp(tt), FACE = clamp(tt - 2);
  const turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, u = turn + ph;
  // 0 the point · 1 the wire and its weight · 2 one crank and its pulley, turning · 3-6 the wooden model of August 1872:
  // the cord drawn back, seven more cranks, the cord threaded, and it is turned · 7-9 the model of two motions: the cord
  // back and six pulleys taken off, the wire threaded, turned · 10 down to one shaft · 11-19 shafts 2 to 10 · 20 the
  // gearing · 21 the wire, the ink-bottle, the paper · 22 on, it runs. C is how many shafts stand, as a real number: the
  // last is being drawn in or taken off.
  const RUN = 22, running = turn >= RUN, now = running ? Math.min(PORT.hours, (u - RUN) * 6) : 0;
  const C = turn < 2 ? 0 : turn === 2 ? ph : turn < 4 ? 1 : turn === 4 ? 1 + 7 * ph : turn < 7 ? 8 : turn === 7 ? 8 - 6 * clamp(ph * 1.5 - .5) : turn < 10 ? 2 : turn === 10 ? 2 - clamp(ph * 2 - 1) : turn < 11 ? 1 : Math.min(10, 1 + u - 11);
  const count = Math.max(1, Math.ceil(C - 1e-9)), last = C - (count - 1);
  const hours = running ? now : turn < 2 ? 0 : turn === 2 ? ph * 6 : turn < 6 ? 6 : turn === 6 ? 6 + ph * 6 : turn < 9 ? 12 : turn === 9 ? 12 + ph * 6 : turn < 20 ? 18 : turn === 20 ? 18 * (1 - smooth(ph)) : 0;
  const wire = turn < 1 ? 0 : turn === 1 ? ph : turn < 3 ? 1 : turn === 3 ? 1 - ph : turn < 5 ? 0 : turn === 5 ? ph : turn < 7 ? 1 : turn === 7 ? 1 - clamp(ph * 3) : turn === 8 ? ph : turn < 10 ? 1 : turn === 10 ? 1 - clamp(ph * 2) : turn < 21 ? 0 : turn === 21 ? ph : 1;
  const geared = turn < 20 ? 0 : turn === 20 ? ph : 1, named = clamp(u - 11);
  let text;
  {
    const w = weightAt(hours, count), R = MACHINE.R * K;
    // the point the wire is made fast to: there from the first turn to the last. It is beyond the last pulley, so it moves as shafts are added or taken off.
    const fa = fixedOf(Math.max(1, count - 1)), fb = fixedOf(count), kf = smooth(clamp(last)), fp = [fa[0] + (fb[0] - fa[0]) * kf, fa[1] + (fb[1] - fa[1]) * kf];
    a.dot(S(fp[0], fp[1]), 4, rgba(a, gold, 1), true);
    if (turn >= 1) w.P.forEach((p, i) => {
      const c = S(p.x, p.y), sh = S(p.sx, p.sy), tone = [paper, gold, blue, gray][i % 4], g2 = i === count - 1 ? clamp(last) : 1;
      gdot(a, sh, 2.4, rgba(a, tone, 1), true, g2 * 4);                                                       // the shaft, then its crank, then the pulley drawn round
      gl2(a, sh, c, rgba(a, tone, 1), 1.6, g2 * 4 - 1);
      ring(a, c, R, rgba(a, tone, .9), 1, 22, clamp(g2 * 2 - 1) * LEN);                                   // below "lines" the pulleys draw in, leaving each shaft a dot on its crank
      const open = FACE * clamp(g2 * 2 - 1); if (open > .01) { const disc = []; for (let j = 0; j < 14; j++) disc.push([c[0] + R * open * Math.cos(2 * Math.PI * j / 14), c[1] + R * open * Math.sin(2 * Math.PI * j / 14), -.01]); a.face(disc, rgba(a, tone, .2)); }
      a.label([sh[0], sh[1] + (p.upper ? 1 : -1) * (R + .1), 0], SET[i].sym, Math.min(named, i === 0 ? 1 : g2 * 2 - 1));        // the constituents' symbols come with the machine of ten shafts
    });
    // the main driving shaft with an endless screw to each shaft, and the handle (placing is ours)
    if (geared > 0) { const y = OY + (MACHINE.rise / 2 + 9) * K, xa = S(-4, 0)[0], xb = S(46, 0)[0]; gl2(a, [xa, y], [xb, y], ink(a, .6), 1.4, geared * 2);
      for (let i = 0; i < 10; i++) { const x = S(shaftAt(i)[0], 0)[0]; gl2(a, [x - .02, y - .025], [x + .02, y + .025], rgba(a, gold, .9), 1.6, (geared * 2 - 1) * 10 - i); }
      gl2(a, [xb, y], [xb + .07, y - .09], ink(a, .8), 2, geared * 2 - 1); gdot(a, [xb + .07, y - .09], 3, rgba(a, paper, 1), true, geared * 2 - 1.5); }
    // the wire, from where it is made fast, under and over the pulleys in order, to the weight at its free end
    if (wire > 0) {
      const pts = w.pts, n = pts.length - 1, upto = n * wire; let free = pts[n];
      for (let i = 0; i < upto; i++) { const f = Math.min(1, upto - i), p = pts[n - i], q = pts[n - i - 1], e = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; a.line(S(p[0], p[1]), S(e[0], e[1]), ink(a, .92), 1.2); free = e; }
      const hang = clamp(wire * 8), wx = S(free[0], 0)[0], wy = S(0, free[1])[1], c = [[wx - .035 * hang, wy - .05 * hang], [wx + .035 * hang, wy - .05 * hang], [wx + .035 * hang, wy], [wx - .035 * hang, wy]];   // the weight is drawn in with the last of the wire
      if (FACE > .01) a.face(c.map(p => [wx + (p[0] - wx) * FACE, p[1], 0]), rgba(a, paper, .85)); for (let i = 0; i < 4; i++) a.line([c[i][0], c[i][1], 0], [c[(i + 1) & 3][0], c[(i + 1) & 3][1], 0], ink(a, .9), 1);   // the weight: an ink-bottle
      if (turn >= 21) {
        const yMid = S(0, -MACHINE.rise / 2 - 16)[1], x0 = S(-2.4, 0)[0] + .1, b = band(a, now, x0, 1.36, yMid, 12 * K, {grow: turn === 21 ? ph * 2 - 1 : 1});
        if (wire >= 1) { a.line([wx, wy - .02, 0], [x0, b.Y(w.tide), 0], rgba(a, gold, 1), 1.2); a.dot([x0, b.Y(w.tide), 0], 2.6, rgba(a, gold, 1), true); }
      }
    }
    const names = {1: 'A line: the wire, with a weight to keep it tight. It hangs over where the first pulley will be.',
      2: 'One crank and its pulley. As the shaft turns, the weight rises and falls by twice the pulley’s rise: one simple wave. [REAL principle: Thomson and Tait, section 62 · SIMULATED]',
      3: 'August 1872: a wooden model was ordered "to help in the designing". Its cord is drawn back off before the pulleys are added. [REAL: p. 16]',
      4: 'The wooden model "has eight pulleys on cranks": seven more, one after another. [REAL: p. 16, Fig. 8 · which waves they stood for and every size are not given; drawn as the first eight of this port]',
      5: '"…and a cord… fixed at one end, and carries a weight": threaded under and over the eight. [REAL: p. 16]',
      6: 'Turned, the weight rises and falls by the eight together. [SIMULATED: the cord as geometry]',
      7: 'A model of two motions, "made in the winter of 1872-73… by Mr. Lege, under the superintendence of Mr. Roberts". The cord is drawn back and six pulleys are taken off, the last first. [REAL: p. 20; Roberts dates it February to about May 1873, p. 34]',
      8: 'Its wire, over two pulleys. [two cranks and one wire are all that is drawn of it; the paper says no more of its parts here]',
      9: 'Turned, the weight rises and falls by the two together. [SIMULATED: the wire as geometry]',
      10: 'The machine of ten shafts (shown 1873; in London 1876), in Thomson’s own order of parts. The wire comes last, so it is drawn back off, and the second pulley with it.',
      20: 'The shafts are "geared together so that their periods are… proportional to the periods of the tidal constituents": a main driving shaft with an endless screw to each, turned by a handle. Each crank is then clamped at its starting angle. [REAL: pp. 17-19, 22, 35; the tooth numbers are not given]',
      21: '"A fine wire… pass alternately over and under the pulleys in order" to a fixed point. "The hanging weight consists of an ink-bottle with a glass tubular pen", marking "a long band of paper moved horizontally". [REAL: p. 18]'};
    text = running
      ? (now >= PORT.hours ? 'Fourteen days run off.' : 'Running: ' + new Date(PORT.start + now * 3600000).toISOString().slice(5, 13).replace('T', ' ') + 'h GMT.') + ' The pen’s line beside the dots of the port’s published prediction: ' + CMP() + ' [SIMULATED wire · REAL constants and prediction, NOAA]'
      : names[turn] || (turn < 11 ? '' : 'Shaft ' + (turn - 9) + ', counting from where the weight will hang: a crank carrying a pulley set out by the size of the ' + SHAFTS[turn - 10][0] + ' (' + SHAFTS[turn - 10][1] + '). [REAL list: p. 18; that they were fitted in this order is not stated]');
  }
  if (turn === 0) text = 'A point: where a wire will be made fast. August 1872: "Mr. Tower suggested, ‘Why not use Wheatstone’s plan of the chain passing round a number of pulleys…?’ … The plan was completed on the spot; with a fine steel hair-spring, or wire, instead of the chain". [REAL: Thomson 1881, pp. 15-16]';
  a.caption(text + '\n' + level() + ' · Thomson’s tide predicter of 1873, set for ' + PORT.name + ' · every dimension is ours; none is given for this machine');
}
let CMPTEXT = null;
function CMP() { if (!CMPTEXT) { const c = compare(); CMPTEXT = 'over fourteen days they differ by ' + (c.machineVsPublished * 100).toFixed(1) + ' cm on average (root mean square), ' + (c.machineMax * 100).toFixed(0) + ' cm at worst, on a tide of ' + c.range.toFixed(2) + ' m.'; } return CMPTEXT; }

// The gauge, in the order the record gives. 0 a rule (a point) · 1 a table (a line of points), which stay · 2-4 Moray's
// proposal · 5 it is taken down, last part first · 6-12 Palmer's registrer in the order of his description · 13 who was
// first · 14 on, it runs. Each part is drawn in during its own turn.
function drawGauge(a) {
  const tt = T(), FACE = clamp(tt - 2);
  const turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, u = turn + ph, running = turn >= 14, now = running ? Math.min(PORT.hours, (u - 14) * 12) : 0;
  const tide = hgt => { const i = Math.min(PORT.hours - 1, Math.floor(hgt)), f = hgt - i; return (PUBLISHED[i] + (PUBLISHED[Math.min(PORT.hours - 1, i + 1)] - PUBLISHED[i]) * f) / 1000; };
  const g = k => turn > k ? 1 : turn === k ? ph : 0, down = j => turn < 5 ? 1 : turn === 5 ? clamp(3 - 3 * ph - (2 - j)) : 0;      // Moray's parts come down in turn 5: index, then float, then tube
  const level0 = -.05, wl = level0 + tide(now) * .26, by = .78, bx = -.96, px = bx + 1.0;
  const texts = ['A point: a rule in words. About 725, Bede: the tide comes later each day by four fifths of an hour. [REAL, as read by the review’s reader: De temporum ratione, ch. 29; not opened here]',
    'A line: a table. Thirteenth century, "flod at london brigge", for each day of the moon’s age, each 48 minutes later than the last. [REAL, as described by Lubbock in 1837; the manuscript not opened by anyone here]',
    '1666: Moray proposes a gauge: "a Pump… placed perpendicularly by the Wall", its inlet hole "less than half as bigg as the Bore". [REAL]',
    'In it "a piece of floating wood", let down by a pulley, with a counterpoise. [REAL]',
    'On the pulley "a Wheele or two, to turn Indexes", read against pendulum watches. It shows the height; it keeps no record. [REAL]',
    'It was a proposal. It is taken down again, last part first, for the gauge that keeps its own record.',
    'Palmer, read 10 March 1831: "the first that has been made for me". He begins at the paper: lined, from a brass roller, round "a cylinder one foot in diameter", held by "a roller pressing upon it by its own weight". [REAL]',
    'On the cylinder’s axis "a toothed wheel, which is to be acted upon by a clock". [REAL]',
    'The clock also turns "a Cam Wheel having six teeth", once in six hours, raising a hammer that marks each hour. [REAL · its punch, an arrow turned by a weathercock, is not drawn]',
    '"A rack, which carries a pencil, and is acted upon by a pinion, which receives its motion from a float". "The marking point for the tidal line is of steel". [REAL]',
    'The float: "a hollow plate-iron vessel, suspended by a chain which passes twice round a light cast-iron barrel", with a counterweight. [REAL]',
    'The well: the water is received "through a fine wire gauze", against the motion of the river in high winds. [REAL · the stilling is not simulated]',
    'From the float’s barrel to the pinion: a shaft under ground and "bevil wheels". The machine "will shortly be placed at the mouth of the new entrance to the London Docks". [REAL]',
    'Who was first is not settled. The National Maritime Museum’s record for its Sheerness gauge says James Mitchell realised "the first self-registering tide gauge" there in 1830, first used September 1831, and that Palmer "never built an instrument"; Palmer’s paper says one had been made for him. [REAL: both opened here]'];
  // the rule and the table: a point, then thirty points in a line; they stay
  a.dot([-1.2, 1.12, 0], 3, rgba(a, gold, 1), true);
  for (let d = 1; d < 30 * g(1); d++) { const p = [-1.2 + 2.4 * d / 29, 1.12 + .14 * d / 29, 0]; a.dot(p, 2, rgba(a, paper, 1), d % 2 === 0); a.line([-1.2 + 2.4 * (d - 1) / 29, 1.12 + .14 * (d - 1) / 29, 0], p, ink(a, .4), .7); }
  // the river: there from Moray on
  gl2(a, [-1.38, wl], [-1.08, wl], rgba(a, water, 1), 1.6, g(2));
  if (FACE > .01 && turn > 2) a.face([[-1.38, wl - (wl + .6) * FACE, 0], [-1.08, wl - (wl + .6) * FACE, 0], [-1.08, wl, 0], [-1.38, wl, 0]], rgba(a, water, .3));   // the water as a surface, let down from its line
  // the tube (Moray's pump, then Palmer's well): two walls and a floor, and the water inside it
  const tube = turn < 6 ? Math.min(g(2), down(0)) : g(11);
  gl2(a, [-1.08, -.6], [-1.08, .65], ink(a, .85), 1.1, tube * 3); gl2(a, [-1.08, -.6], [-.84, -.6], ink(a, .85), 1.1, tube * 3 - 1); gl2(a, [-.84, -.6], [-.84, .65], ink(a, .85), 1.1, tube * 3 - 2);
  gdot(a, [-1.08, -.52], 2, rgba(a, gold, 1), false, tube * 3 - 2); gl2(a, [-1.08, wl], [-.84, wl], rgba(a, water, 1), 1.4, tube * 3 - 2);
  if (FACE > .01 && tube >= 1) a.face([[-1.08, wl - (wl + .6) * FACE, 0], [-.84, wl - (wl + .6) * FACE, 0], [-.84, wl, 0], [-1.08, wl, 0]], rgba(a, water, .4));
  // the float on its chain, over the pulley or barrel, to the counterweight
  const fl = turn < 6 ? Math.min(g(3), down(1)) : g(10), fy = wl + .03, ang = (wl - level0) / .07, drop = wl - level0;
  if (fl > 0) { const c = [[-1.03, fy - .035], [-.89, fy - .035], [-.89, fy + .035], [-1.03, fy + .035]]; for (let i = 0; i < 4; i++) gl2(a, c[i], c[(i + 1) & 3], ink(a, .85), 1.1, fl * 5 - i * .5);
    gl2(a, [bx - .07, fy + .035], [bx - .07, by], ink(a, .8), 1, fl * 5 - 2); ring(a, [bx, by, 0], .07, ink(a, .9), 1.1, 20, fl * 5 - 3);
    gl2(a, [bx + .07, by], [bx + .07, by - .3 - drop], ink(a, .8), 1, fl * 5 - 4); gdot(a, [bx + .07, by - .3 - drop], 3.4, rgba(a, gray, 1), true, fl * 5 - 4.5);
    gl2(a, [bx, by], [bx + .07 * Math.cos(ang), by + .07 * Math.sin(ang)], rgba(a, gold, 1), 1.4, fl * 5 - 4); }
  // Moray's index
  const ix = turn < 6 ? Math.min(g(4), down(2)) : 0;
  gl2(a, [bx + .07, by], [bx + .2, by], ink(a, .5), .8, ix * 3); ring(a, [bx + .3, by, 0], .1, ink(a, .7), 1, 24, ix * 3 - 1); gl2(a, [bx + .3, by], [bx + .3 + .09 * Math.cos(ang * .4 + 1.57), by + .09 * Math.sin(ang * .4 + 1.57)], rgba(a, gold, 1), 1.6, ix * 3 - 2);
  // Palmer: paper, rollers, cylinder
  const pp = g(6);
  if (pp > 0) { ring(a, [1.3, .5, 0], .05, rgba(a, gold, .8), 1, 14, pp * 4); ring(a, [px + .16, .22, 0], .16, ink(a, .35), .8, 30, pp * 4 - 1); ring(a, [px + .16, .42, 0], .035, ink(a, .6), .8, 12, pp * 4 - 2);
    const c = Array.from({length: PORT.hours + 1}, (_, hgt) => tide(hgt) * .55 * .26 / (100 / MACHINE.scale * K)); band(a, now, px, 1.38, .22, .2, {curve: c, noPublished: true, grow: pp * 4 - 3}); }
  // the clock's toothed wheel
  const ck = g(7); ring(a, [px + .16, -.2, 0], .07, ink(a, .8), 1, 18, ck * 3); gl2(a, [px + .16, -.2], [px + .16 + .06 * Math.cos(-now * .26), -.2 + .06 * Math.sin(-now * .26)], rgba(a, gold, 1), 1.4, ck * 3 - 1); gl2(a, [px + .16, -.13], [px + .16, .06], ink(a, .4), .8, ck * 3 - 2);
  // the cam of six teeth and the hammer
  const cm = g(8), cc = [px + .36, -.2, 0]; ring(a, cc, .035, ink(a, .8), 1, 14, cm * 8);
  for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3 - now * Math.PI / 3; gl2(a, [cc[0] + .035 * Math.cos(q), cc[1] + .035 * Math.sin(q)], [cc[0] + .06 * Math.cos(q), cc[1] + .06 * Math.sin(q)], rgba(a, gold, 1), 1.6, cm * 8 - 1 - i); }
  const up = .03 * ((now % 1) < .2 && running ? 1 : 0); gl2(a, [cc[0] + .07, cc[1] + up], [cc[0] + .16, cc[1] + .05 + up], ink(a, .9), 1.6, cm * 8 - 7);
  // the rack and its steel point, the pinion
  const rk = g(9), py = .22 + (turn >= 10 ? tide(now) * .26 * .55 : 0);
  gl2(a, [px, -.12], [px, .62], ink(a, .7), 1.2, rk * 3); for (let i = 0; i < 12; i++) gl2(a, [px, -.1 + i * .06], [px + .018, -.1 + i * .06], ink(a, .6), .8, rk * 3 * 12 - 12 - i); ring(a, [bx + .89, .28, 0], .035, rgba(a, gold, 1), 1.2, 14, rk * 3 - 1); gdot(a, [px, py], 3.2, rgba(a, gold, 1), true, rk * 3 - 2);
  // the shaft under ground and the bevel wheels
  const sf = g(12), x = bx + .85; gl2(a, [bx + .07, by], [x, by], ink(a, .9), 1.5, sf * 4); ring(a, [x, by, 0], .04, rgba(a, gold, 1), 1.2, 14, sf * 4 - 1); ring(a, [x + .04, by - .05, 0], .04, rgba(a, gold, 1), 1.2, 14, sf * 4 - 2); gl2(a, [x + .04, by - .05], [x + .04, .315], ink(a, .9), 1.5, sf * 4 - 3);
  a.caption((running ? 'Running on ' + PORT.name + '’s published tide for fourteen days: the float rises and falls, the steel point marks it, smaller, on paper the clock carries past. [REAL parts · REAL tide, NOAA · the port is not Palmer’s Thames]' : texts[Math.min(turn, 13)])
    + '\n' + level() + ' · the gauge that measures, in the order the record gives · arrangement and sizes are ours; Palmer’s order is the order of his description');
}

export function tideStudies(make) {
  return [
    make('tide-gauge-palmer', 'The tide gauge: a float, a clock, and a line', 42, 31, 'Palmer, Phil. Trans. 121 (1831) pp. 209-213 · Moray, Phil. Trans. 1 no. 17 pp. 298-301 · National Maritime Museum object NAV0996 · Bede and the London Bridge table as read by the review’s reader',
      'The gauge that measures, in the order the record gives. A rule in words (Bede, about 725); a table for London Bridge (thirteenth century); Moray’s proposal of 1666, a float in a tube turning an index, which keeps no record; then the gauge that writes its own, Palmer’s of 1831, part by part in the order of his description: paper and cylinder, clock, six-toothed cam, rack and steel point, float and chain, well, shafts [REAL parts, quoted; SCHEMATIC arrangement and sizes]. Who was first is not settled: a museum record gives it to James Mitchell at Sheerness, 1830. It then runs for fourteen days on San Francisco’s published tide, which is not Palmer’s Thames [REAL data, NOAA].',
      drawGauge),
    make('tide-predicter-thomson', 'The tide predicter: one wire adds ten waves', 83, 65, 'Thomson, Min. Proc. ICE 65 (1881) pp. 15-25 · Thomson and Tait (1879) section 62 · NOAA station 9414290',
      'The machine that predicts. One wire, made fast at one end and weighted at the other, passes under and over ten pulleys on cranks; each crank is one simple wave of the tide, and the weight’s travel is twice their sum. It is built here in the order the sources give: the wire (1872), the eight-pulley wooden model and the two-motion model of the winter of 1872-73, each drawn and turned, and the machine of ten shafts in his own order of parts: the shafts with their cranks and pulleys, the gearing, then the wire with its ink-bottle weight and the band of paper [REAL, from Thomson’s paper of 1881]. Then it runs: set with NOAA’s published constants for San Francisco, its wire is run as geometry for fourteen days and the pen’s line is set beside the port’s published prediction [SIMULATED · REAL data]. Every dimension is ours; the paper gives none for this machine.',
      drawPredictor),
  ];
}
