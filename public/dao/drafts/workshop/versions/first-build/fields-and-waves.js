// Kept version "first build" of public/dao/fields-and-waves.js, from commit 726b37d. Written by scripts/dao-drafts/snapshot.mjs; do not edit.
// Fields and waves: the folded strip, the places as waves, the string, the
// tide and light. Every figure plays in the order the thing is made, from a
// point to a line to completion, and draws from waves-core.js, whose results
// scripts/fields-and-waves/check.mjs reruns. See docs/dao-fields-and-waves.md.
import * as W from './waves-core.js';
import {treatmentControl, rgba, ink} from './chip-ladder.js';
import {tideStudies} from './tide-machine.js';
import {lightStudies} from './light-field.js';

export const GRP_FIELDS = 'Fields and waves · The folded strip, the string, the tide, and light';
const NOTE = 'https://github.com/jdc4444/futuro-studio/blob/main/docs/dao-fields-and-waves.md';
const blue = '#518bdc', gold = '#d89a43', gray = '#82919d', paper = '#e9e6dc', back = '#3b5f96';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const ease = t => t * t * (3 - 2 * t);
const LEVELS = [
  {key: 'dots', name: 'Dots and lines', note: 'Places as dots, what joins them as lines.'},
  {key: 'lines', name: 'Lines', note: 'Every part as its centre line.'},
  {key: 'outlines', name: 'Outlines', note: 'Every part as its outline.'},
  {key: 'surfaces', name: 'Surfaces', note: 'Every surface, flat-toned.'},
  {key: 'full', name: 'Full finish', note: 'Every surface, marked and lettered.'},
];
export const treatment = {levels: LEVELS, get: treatmentControl.get, set: treatmentControl.set};
const T = () => treatmentControl.get();
const level = () => LEVELS[Math.round(T())].name;
// how much of each way of drawing is present at the current setting
const mixOf = () => { const t = T(); return {t, faces: clamp(t - 2), outline: clamp(1 - Math.abs(t - 2)) + clamp(t - 3) * .6, line: clamp(1 - Math.abs(t - 1)), dots: clamp(1 - t), marks: clamp(t - 3)}; };
const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

// ── A · the folded strip ────────────────────────────────────────────────────
const M = 4, PIECES = 1 << M, LEN = 2.56, PW = LEN / PIECES, TH = .022, HALF = .13;
const CREASES = W.creases(M);
// The strip in its fold plane (x along it, y up): the two ends of each
// smallest piece after `done` whole folds and a part `theta` of the next.
function foldedStrip(done, theta) {
  const seg = Array.from({length: PIECES}, (_, j) => ({a: [j * PW, 0], b: [(j + 1) * PW, 0], face: 1}));
  for (let k = 1; k <= done + (theta > 0 ? 1 : 0); k++) {
    const n = 1 << k - 1, crease = LEN / (1 << k), axis = (n - .5) * TH, ang = k <= done ? Math.PI : theta, c = Math.cos(ang), s = Math.sin(ang);
    const turn = p => { const dx = p[0] - crease, dy = p[1] - axis; return [crease + dx * c - dy * s, axis + dx * s + dy * c]; };
    for (const g of seg) if ((g.a[0] + g.b[0]) / 2 > crease) { g.a = turn(g.a); g.b = turn(g.b); if (ang > Math.PI / 2) g.face = -g.face; }
  }
  return seg;
}
// Unfolded, every crease keeps an angle: `delta` at each, turning the way the
// crease bends. At a right angle the strip is the dragon curve.
function creasedStrip(delta) {
  const seg = []; let x = 0, y = 0, heading = 0;
  for (let j = 0; j < PIECES; j++) {
    if (j) heading += CREASES[j - 1].bend * delta;
    const nx = x + PW * Math.cos(heading), ny = y + PW * Math.sin(heading);
    seg.push({a: [x, y], b: [nx, ny], face: 1}); x = nx; y = ny;
  }
  return seg;
}
function drawStrip(a, seg, at, mx, lit = -1) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const g of seg) for (const p of [g.a, g.b]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, P = (p, z) => [p[0] - cx + at[0], p[1] - cy + at[1], z];
  seg.forEach((g, j) => {
    const A = P(g.a, -HALF), B = P(g.b, -HALF), C = P(g.b, HALF), D = P(g.a, HALF), hot = j === lit;
    if (mx.faces > .02) a.face([A, B, C, D], rgba(a, g.face > 0 ? paper : back, (g.face > 0 ? .92 : .8) * mx.faces * (hot ? 1 : .86)));
    if (mx.outline > .02) { a.line(A, B, ink(a, .7 * mx.outline), .8); a.line(D, C, ink(a, .7 * mx.outline), .8); a.line(A, D, ink(a, .45 * mx.outline), .6); if (j === PIECES - 1) a.line(B, C, ink(a, .45 * mx.outline), .6); }
    if (mx.line + mx.dots > .02) a.line(P(g.a, 0), P(g.b, 0), hot ? rgba(a, gold, 1) : ink(a, .3 + .6 * mx.line), hot ? 2 : 1.1);
    if (mx.dots > .02) a.dot(P([(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2], 0), hot ? 5 : 3, rgba(a, hot ? gold : blue, mx.dots), g.face < 0);
  });
  return P;
}
function drawFoldedStrip(a) {
  const mx = mixOf(), u = a.turn + a.phase, turn = a.turn, at = [0, .62];
  // 0 point · 1 line · 2-5 fold · 6-9 unfold · 10 creases · 11-26 read · 27-30 open to the dragon
  let seg, folds = 0, phaseName, lit = -1, delta = 0, readT = -1;
  if (turn === 0) { a.dot([-LEN / 2, at[1], 0], 4, null, true); phaseName = 'A point.'; }
  else if (turn === 1) {
    const reach = clamp(u - 1) || 1; seg = foldedStrip(0, 0).filter((_, j) => j < Math.ceil(reach * PIECES));
    a.dot([-LEN / 2 + reach * LEN, at[1], 0], 3, null, true); phaseName = 'A strip of paper is a line.';
  } else if (turn <= 1 + M) { const k = turn - 2; seg = foldedStrip(k, ease(clamp(u - turn)) * Math.PI || 1e-6); folds = k; phaseName = 'Fold ' + (k + 1) + ' of ' + M + ': the right end over onto the left.'; }
  else if (turn <= 1 + 2 * M) { const k = 2 * M + 1 - turn; seg = foldedStrip(k, (1 - ease(clamp(u - turn))) * Math.PI); folds = M; phaseName = 'Unfold ' + (turn - 1 - M) + ' of ' + M + '.'; }
  else if (turn < 11 + PIECES) {
    delta = .1; seg = creasedStrip(delta); folds = M; readT = turn >= 11 ? turn - 11 : -1; lit = readT;
    phaseName = readT < 0 ? 'Unfolded. The creases, by the fold that made them: ' + CREASES.map(c => c.fold).join(' ') + '.'
      : 'Piece ' + readT + ': its facings after each fold, top place down, are ' + W.facings(readT, M).map(f => f < 0 ? 1 : 0).join('') + ' = the count ' + readT + '.';
  } else { const k = clamp((u - 11 - PIECES) / 3.4); delta = .1 + (Math.PI / 2 - .1) * ease(k); seg = creasedStrip(delta); folds = M; phaseName = 'Open every crease to a right angle: the same strip is the dragon curve. It depends on the angle.'; }
  if (turn > 1 + 2 * M && turn < 11 + PIECES) at[1] = .7;
  if (turn >= 11 + PIECES) at[1] = .15;
  let P = null; if (seg) P = drawStrip(a, seg, at, mx, lit);
  // the creases, numbered by the fold that made them: the carries of the counter
  if (P && turn > 1 + 2 * M && turn < 11 + PIECES && a.flag('labels')) CREASES.forEach((c, i) => {
    const p = seg[i].b; a.label(P([p[0], p[1] + .12 * (c.bend > 0 ? 1 : -1) + .02], 0), String(c.fold));
    if (mx.marks > .02) a.line(P(p, -HALF), P(p, HALF), rgba(a, c.bend > 0 ? gold : blue, .9 * mx.marks), 1.2);
  });
  // under the strip: which way up each piece faces after each fold. Row k is one place of the count.
  if (turn >= 2 && turn < 11 + PIECES) {
    const shown = turn <= 1 + M ? turn - 2 + (a.phase > .5 || !a.flag('interpolate') ? 0 : 0) : M, y0 = turn > 1 + 2 * M ? .28 : .2;
    for (let k = 1; k <= M; k++) {
      const vis = turn <= 1 + M ? (k <= shown ? 1 : k === shown + 1 ? clamp(u - turn) : 0) : 1; if (vis < .02) continue;
      const y = y0 - (k - 1) * .19;
      for (let t = 0; t < PIECES; t++) {
        const f = W.facings(t, M)[k - 1], x = -LEN / 2 + (t + .5) * PW, hot = t === readT;
        a.dot([x, y, 0], hot ? 5.5 : 3.4, rgba(a, hot ? gold : [gold, blue, gray, blue][(k - 1) % 4], vis), f < 0);
      }
      if (a.flag('labels')) a.label([-LEN / 2 - .2, y, 0], '2' + sup(M - k));
    }
    if (readT >= 0) a.line([-LEN / 2 + (readT + .5) * PW, y0 + .1, 0], [-LEN / 2 + (readT + .5) * PW, y0 - (M - 1) * .19 - .1, 0], rgba(a, gold, .8), 1);
  }
  a.caption(phaseName + (readT >= 0 ? ' [COUNTED]' : turn >= 2 ? ' [COUNTED: no rule added]' : '')
    + '\n' + level() + ' · the folded strip is the counter: creases are its carries, facings are its places');
}

// ── B · the places as waves ─────────────────────────────────────────────────
const NP = 6, NT = 64;
function waveRow(a, values, y, h, x0, wd, tone, mx, cursor, weight = 1) {
  const n = values.length, dx = wd / n;
  for (let t = 0; t < n; t++) {
    const v = values[t], xa = x0 + t * dx, xb = xa + dx, hot = t === cursor;
    if (mx.faces > .02 && v < 0) a.face([[xa, y, 0], [xb, y, 0], [xb, y + h, 0], [xa, y + h, 0]], rgba(a, hot ? gold : tone, (hot ? 1 : .62) * mx.faces * weight));
    if (mx.outline + mx.line > .02) {
      const yy = v < 0 ? y + h : y; a.line([xa, yy, 0], [xb, yy, 0], rgba(a, tone, .95 * weight), 1.2);
      if (t + 1 < n && values[t + 1] !== v) a.line([xb, y, 0], [xb, y + h, 0], rgba(a, tone, .95 * weight), 1.2);
    }
    if (mx.dots > .02) a.dot([xa + dx / 2, y + h / 2, 0], hot ? 3.4 : Math.max(1.3, Math.min(2.6, a.scale * .008)), rgba(a, hot ? gold : tone, mx.dots * weight), v < 0);
  }
}
function hexagram(a, s, at, size) {
  // six lines, low place at the bottom; a chosen place is a whole line
  for (let k = 0; k < NP; k++) {
    const y = at[1] + (k - 2.5) * size * .34, on = s >> k & 1, w = size;
    if (on) a.line([at[0] - w / 2, y, 0], [at[0] + w / 2, y, 0], rgba(a, gold, 1), 3);
    else { a.line([at[0] - w / 2, y, 0], [at[0] - w * .1, y, 0], ink(a, .8), 3); a.line([at[0] + w * .1, y, 0], [at[0] + w / 2, y, 0], ink(a, .8), 3); }
  }
}
function drawPlacesAsWaves(a) {
  const mx = mixOf(), s = a.turn, x0 = -1.38, wd = 2.3, tones = [gray, blue, gold, gray, blue, gold];
  // turn 0 is a point, turn 1 a line; then each choice of places is one wave
  for (let k = 0; k < NP; k++) {
    const y = .98 - k * .2, chosen = s >> k & 1;
    waveRow(a, Array.from({length: NT}, (_, t) => W.place(k, t)), y, .13, x0, wd, tones[k], mx, -1, chosen || s === 0 ? 1 : .32);
    if (a.flag('labels')) a.label([x0 - .12, y + .06, 0], '2' + sup(k));
  }
  const prod = Array.from({length: NT}, (_, t) => W.wave(s, t));
  waveRow(a, prod, -.62, .3, x0, wd, gold, mx, -1, 1);
  hexagram(a, s, [1.18, -.47, 0], .3);
  let agree = 0; if (s) for (let t = 0; t < NT; t++) agree += prod[t] === W.wave(s - 1, t) ? 1 : 0;
  const names = []; for (let k = 0; k < NP; k++) if (s >> k & 1) names.push('2' + sup(k));
  a.caption((s === 0 ? 'Six places over one whole turn: six square waves, each twice as slow as the last. Choose no place: the flat wave.'
    : 'Wave ' + s + ' of 63: the places ' + names.join(' × ') + ' multiplied. It agrees with wave ' + (s - 1) + ' on ' + agree + ' of 64 ticks: exactly half.') + ' [COUNTED]'
    + '\n' + level() + ' · sixty-four waves from six places, each named by a choice of places, a hexagram');
}

// B3 · the fidelity dial. A picture of 64 numbers, eight by eight: the gallery's own dot.
const PICTURE = (() => {
  const out = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const dx = x - 3.5, dy = y - 3.5, r = Math.hypot(dx, dy);
    out.push(r > 3.9 ? 0 : Math.max(1, Math.round(9 - 1.1 * Math.hypot(x - 2.4, y - 5.0))));
  }
  return out;
})();
const PIC_C = W.amounts(PICTURE);
const PIC_ORDER = [...PIC_C.keys()].sort((p, q) => Math.abs(PIC_C[q]) - Math.abs(PIC_C[p]) || p - q);
function board(a, values, at, size, mx, peak, tone, flags = null) {
  const cell = size / 8;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = values[y * 8 + x], p = [at[0] + (x - 3.5) * cell, at[1] + (y - 3.5) * cell, 0], m = clamp(Math.abs(v) / peak), on = !flags || flags[y * 8 + x];
    if (mx.faces > .02 && m > .01) { const h = cell * .48; a.face([[p[0] - h, p[1] - h, 0], [p[0] + h, p[1] - h, 0], [p[0] + h, p[1] + h, 0], [p[0] - h, p[1] + h, 0]], rgba(a, v < 0 ? blue : tone, m * mx.faces * (on ? 1 : .25))); }
    if (mx.faces < .98) a.dot(p, Math.max(.6, m * cell * a.scale * .46), rgba(a, v < 0 ? blue : tone, (1 - mx.faces) * (on ? 1 : .3)), on && v >= 0);
  }
}
function drawFidelity(a) {
  const mx = mixOf(), kept = a.turn, keep = PIC_ORDER.slice(0, kept), now = W.rebuild(PIC_C, keep);
  const total = W.squares(PICTURE), have = keep.reduce((s, k) => s + PIC_C[k] * PIC_C[k], 0) / 64, flags = new Array(64).fill(false);
  for (const k of keep) flags[k] = true;
  board(a, now, [-.72, .42, 0], 1.25, mx, 9, paper);
  board(a, PIC_C, [.82, .42, 0], 1.0, mx, Math.abs(PIC_C[PIC_ORDER[1]]) * 1.1, gold, flags);
  // what does not depend on how the row is read: the sum of squares
  const x0 = -1.3, wd = 2.6, y = -.52;
  a.line([x0, y, 0], [x0 + wd, y, 0], ink(a, .35), 1); a.line([x0, y, 0], [x0 + wd * have / total, y, 0], rgba(a, gold, 1), 4);
  if (a.flag('labels')) { a.label([-.72, 1.16, 0], 'the picture, from ' + kept + ' of 64 waves'); a.label([.82, 1.04, 0], 'how much of each wave'); }
  let err = 0; for (let i = 0; i < 64; i++) err = Math.max(err, Math.abs(now[i] - PICTURE[i]));
  a.caption((kept === 64 ? 'All 64 waves: the picture exactly, nothing rounded.' : kept + ' of 64 waves, the largest first. Furthest any number is from the picture: ' + err.toFixed(2) + '.')
    + ' Sum of squares so far ' + have.toFixed(1) + ' of ' + total + ', the same read by ticks or by waves. [COUNTED]'
    + '\n' + level() + ' · any row of 64 numbers is one exact sum of the waves; each term added sharpens it');
}

// ── C · it depends on your angle ────────────────────────────────────────────
let twice = false;
function drawAngle(a) {
  const mx = mixOf(), phi = (a.turn + a.phase) * Math.PI / 64 + a.orbitYaw * .5, n = 3;
  let amp = W.readAtAngle(n, phi);
  if (twice) { const again = new Array(8).fill(0); for (let k = 0; k < 8; k++) { const r = W.readAtAngle(n, phi, k); for (let c = 0; c < 8; c++) again[c] += amp[k] * r[c]; } amp = again; }
  // the cube of three places, seen from a fixed corner; the viewer's hand turns the reading, not the cube
  const cy = Math.cos(.62), sy = Math.sin(.62), cp = Math.cos(.42), sp = Math.sin(.42), at = [.45, .3], r = .5;
  const P = c => { const x = (c & 1 ? 1 : -1) * r, y = (c & 2 ? 1 : -1) * r, z = (c & 4 ? 1 : -1) * r, x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [at[0] + x1, at[1] + y * cp - z1 * sp, y * sp + z1 * cp]; };
  for (let c = 0; c < 8; c++) for (let k = 0; k < 3; k++) if (!(c >> k & 1)) a.line(P(c), P(c | 1 << k), ink(a, .32), .8);
  for (let c = 0; c < 8; c++) {
    const v = amp[c], rad = 2 + 30 * Math.abs(v) * Math.min(1.4, a.scale / 200);
    if (Math.abs(v) > .004) a.dot(P(c), rad, rgba(a, v > 0 ? paper : blue, 1), v > 0);
    else a.dot(P(c), 2, ink(a, .5), false);
    if (a.flag('labels') && mx.marks > .5) a.label(add2(P(c), [0, -.13 - rad / a.scale, 0]), [c & 1, c >> 1 & 1, c >> 2 & 1].join(''));
  }
  // one place, in the plane: the crease, the dot, and where the mirror sends it
  const o = [-.92, .3, 0], R = .46, m = W.mirror(phi), e = [m[0][0], m[1][0]];
  for (let i = 0; i < 48; i++) { const u0 = 2 * Math.PI * i / 48, u1 = 2 * Math.PI * (i + 1) / 48; a.line([o[0] + R * Math.cos(u0), o[1] + R * Math.sin(u0), 0], [o[0] + R * Math.cos(u1), o[1] + R * Math.sin(u1), 0], ink(a, .25), .7); }
  a.line([o[0] - R * 1.15, o[1], 0], [o[0] + R * 1.15, o[1], 0], ink(a, .3), .7); a.line([o[0], o[1] - R * 1.15, 0], [o[0], o[1] + R * 1.15, 0], ink(a, .3), .7);
  a.line([o[0] - R * 1.25 * Math.cos(phi), o[1] - R * 1.25 * Math.sin(phi), 0], [o[0] + R * 1.25 * Math.cos(phi), o[1] + R * 1.25 * Math.sin(phi), 0], rgba(a, gold, 1), 1.6);
  a.dot([o[0] + R, o[1], 0], 5, rgba(a, paper, 1), true);
  a.line([o[0] + R, o[1], 0], [o[0] + R * e[0], o[1] + R * e[1], 0], ink(a, .4), .8);
  a.dot([o[0] + R * e[0], o[1] + R * e[1], 0], 5, rgba(a, gold, 1), true);
  if (a.flag('labels')) { a.label([o[0], o[1] - R * 1.45, 0], 'one place: the crease at ' + deg(phi) + '°'); a.label([at[0], at[1] - 1.02, 0], 'three places: a mirror in each'); }
  const sq = amp.reduce((s, v) => s + v * v, 0), flat = amp.every(v => Math.abs(Math.abs(v) - Math.SQRT1_2 ** 3) < .012), one = amp.filter(v => Math.abs(v) > .99).length === 1;
  a.caption((twice ? 'Read through the mirrors twice: one dot on one corner again.' : one ? 'At this angle: one dot on one corner.' : flat ? 'At 22.5°: the same dot is the same amount on every corner.' : 'One dot on one corner, read through a mirror in each place at ' + deg(phi) + '°.')
    + ' Sum of squares ' + sq.toFixed(3) + ' at every angle. Drag to turn the angle; click to read twice. [CALCULATED]'
    + '\n' + level() + ' · one corner and every corner at once are one thing read at two angles');
}
const add2 = (p, q) => p.map((v, i) => v + q[i]);
const deg = phi => { const d = ((phi * 180 / Math.PI) % 180 + 180) % 180; return (Math.round(d * 10) / 10).toFixed(1); };

// ── D · the string ──────────────────────────────────────────────────────────
const SL = 16, SX = -1.28, SW = 2.56;
function drawString(a, u, y, amp, mx, opts = {}) {
  const n = u.length - 1, P = i => [SX + SW * i / n, y + u[i] * amp, 0];
  for (let i = 0; i < n; i++) {
    const pull = Math.abs(u[i + 1] - u[i]) * amp / (SW / n);       // how far the gap is stretched from straight
    if (mx.t > .5) a.line(P(i), P(i + 1), mx.marks > .02 && pull > .02 ? rgba(a, gold, clamp(.45 + pull)) : ink(a, .5 + .45 * clamp(mx.t - .5)), 1 + 2.2 * clamp(pull) * mx.marks + (mx.faces > .5 ? .8 : 0));
    else a.line(P(i), P(i + 1), ink(a, .35), .8);
  }
  for (let i = 0; i <= n; i++) {
    const held = opts.held ? opts.held.includes(i) : i === 0 || i === n, r = held ? 4.2 : mx.t < 1.5 ? 3 : mx.t < 2.5 ? 2 : 1.4;
    a.dot(P(i), r, held ? rgba(a, gold, 1) : rgba(a, opts.tone || paper, 1), held || Math.abs(u[i]) > 1e-9);
  }
}
const lerpRow = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
const TRAVEL = W.stringRun(W.PLUCK, W.along(W.PLUCK), 34), sumRow = (p, q) => p.map((v, i) => v + q[i]);
const PASS = W.stringRun(sumRow(W.PLUCK, W.OTHER), sumRow(W.along(W.PLUCK), W.along(W.OTHER, -1)), 34);
const REST = W.stringRest(SL, {0: 0, 5: 7, 16: 2});
function drawTravellingShape(a) {
  const mx = mixOf(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0; let text;
  // 0 point · 1 line · 2 held · 3-35 a shape travels and returns · 36-59 two shapes pass through each other
  if (turn === 0) { a.dot([SX, .2, 0], 4, rgba(a, gold, 1), true); text = 'A point: one held end.'; }
  else if (turn === 1) { const reach = ph || 1; a.line([SX, .2, 0], [SX + SW * reach, .2, 0], ink(a, .9), 1.4); a.dot([SX, .2, 0], 4, rgba(a, gold, 1), true); a.dot([SX + SW * reach, .2, 0], 4, rgba(a, gold, 1), reach >= 1); text = 'A line: a string between two held ends, seventeen beads.'; }
  else if (turn === 2) { drawString(a, REST.map(v => v * (ph || 1)), .0, .09, mx, {held: [0, 5, 16]}); text = 'Hold one bead aside. At rest every free bead sits at the average of its neighbours: straight between the held points.'; }
  else if (turn < 36) {
    const t = turn - 3, row = lerpRow(TRAVEL[t], TRAVEL[t + 1], ph); drawString(a, row, .2, .085, mx);
    text = t < 16 ? 'Tick ' + t + ': the shape goes one place per tick, unchanged.' : t === 16 ? 'Tick 16: back from the held end, upside down.' : t < 32 ? 'Tick ' + t + ': returning.' : 'Tick 32: the string is itself again, after twice its length.';
  } else {
    const t = turn - 36, row = lerpRow(PASS[t], PASS[t + 1], ph); drawString(a, row, .2, .085, mx);
    if (mx.t > 2.5) { drawString(a, lerpRow(TRAVEL[t], TRAVEL[t + 1], ph), .78, .05, {...mx, marks: 0, t: 1}, {tone: gray}); }
    text = 'Tick ' + t + ': two shapes going opposite ways pass through each other; neither disturbs the other.';
  }
  a.caption(text + (turn >= 2 ? ' [SIMULATED: one added rule, each bead pulled toward the average of its neighbours]' : '')
    + '\n' + level() + ' · the vibration of the string, counted on places');
}
const OCT = [1, 2, 4, 8].map(k => { const [s0, s1] = W.simpleShape(k, SL); return {k, run: W.stringRun(s0, s1, 34)}; });
function drawOctaves(a) {
  const mx = mixOf(), t = a.turn, ph = a.flag('interpolate') ? a.phase : 0;
  OCT.forEach((o, i) => {
    const y = .95 - i * .5; drawString(a, lerpRow(o.run[t], o.run[t + 1], ph), y, .16, mx, {tone: [paper, blue, gold, gray][i]});
    if (a.flag('labels')) a.label([SX - .2, y, 0], String(32 / o.k));
  });
  const back = OCT.filter(o => t % (32 / o.k) === 0).map(o => o.k);
  a.caption('Tick ' + t + ' of 32. Shapes of 1, 2, 4 and 8 half-waves come round after 32, 16, 8 and 4 ticks: each an octave above the last.' + (back.length ? ' Home now: ' + back.join(', ') + '.' : '') + ' [SIMULATED: sines, to nine places]'
    + '\n' + level() + ' · the octaves, by count · turn the sound on to hear each one come home');
}
// D3 · the cat's cradle: one loop of fixed length. Taut, it takes the shortest
// way between the fingers, which is why the figure is straight lines.
const LOOP = 5.2;
function drawCradle(a) {
  const mx = mixOf(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0, u = turn + ph;
  // fingers: thumb, index, little of each hand
  const finger = (hand, f, gap) => [hand * gap, [.46, .1, -.46][f], 0];
  const stages = [
    {text: 'A point: a string.', path: []},
    {text: 'A line: its two ends tied. One loop, of fixed length.', path: []},
    {text: 'On thumbs and little fingers of both hands.', path: [[-1, 0], [1, 0], [1, 2], [-1, 2]]},
    {text: 'The right index takes up the string across the left palm.', path: [[-1, 0], [1, 0], [1, 2], [-1, 2], [1, 1]]},
    {text: 'The left index takes up the string across the right palm: the opening.', path: [[-1, 0], [1, 0], [-1, 1], [1, 2], [-1, 2], [1, 1]]},
    {text: 'Draw the hands apart until the loop is taut: every part straight.', path: [[-1, 0], [1, 0], [-1, 1], [1, 2], [-1, 2], [1, 1]]},
  ];
  const s = stages[Math.min(turn, stages.length - 1)];
  if (turn === 0) a.dot([0, 0, 0], 4, null, true);
  else if (turn === 1) { for (let i = 0; i < 60; i++) { const u0 = 2 * Math.PI * i / 60 * (ph || 1), u1 = 2 * Math.PI * (i + 1) / 60 * (ph || 1), R = LOOP / (2 * Math.PI) * .7; a.line([R * Math.cos(u0), R * Math.sin(u0), 0], [R * Math.cos(u1), R * Math.sin(u1), 0], ink(a, .9), 1.3); } }
  else {
    // the hands stand as far apart as the loop allows; before the last stage they are a little closer, and the string hangs
    const len = gap => { let L = 0; for (let i = 0; i < s.path.length; i++) { const p = finger(s.path[i][0], s.path[i][1], gap), q = finger(s.path[(i + 1) % s.path.length][0], s.path[(i + 1) % s.path.length][1], gap); L += Math.hypot(p[0] - q[0], p[1] - q[1]); } return L; };
    let lo = .05, hi = 3; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (len(mid) < LOOP) lo = mid; else hi = mid; }
    const taut = turn >= 5 ? ease(ph || 1) : 0, gap = lo * (turn >= 5 ? .72 + .28 * taut : .72), slack = 1 - (turn >= 5 ? taut : 0);
    for (let i = 0; i < s.path.length; i++) {
      const p = finger(s.path[i][0], s.path[i][1], gap), q = finger(s.path[(i + 1) % s.path.length][0], s.path[(i + 1) % s.path.length][1], gap), sag = .22 * slack * (p[0] * q[0] < 0 ? 1 : .3);
      let prev = p; for (let j = 1; j <= 12; j++) { const v = j / 12, pt = [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v - sag * 4 * v * (1 - v), 0]; a.line(prev, pt, slack < .02 ? rgba(a, gold, 1) : ink(a, .85), 1.4); prev = pt; }
    }
    for (const hand of [-1, 1]) for (let f = 0; f < 3; f++) { const used = s.path.some(q => q[0] === hand && q[1] === f); a.dot(finger(hand, f, gap), used ? 5 : 3, rgba(a, used ? paper : gray, 1), used); }
    if (a.flag('labels') && mx.marks > .5) for (const hand of [-1, 1]) ['thumb', 'index', 'little'].forEach((nm, f) => a.label(add2(finger(hand, f, gap), [hand * .22, 0, 0]), nm));
  }
  a.caption(s.text + ' [SCHEMATIC: the opening is drawn from memory of the common one; no source was opened for it. The loop keeps one length throughout]'
    + '\n' + level() + ' · the tension in the cat’s cradle: one loop, pulled taut, is straight between fingers');
}

// ── catalog ────────────────────────────────────────────────────────────────
export function make(id, title, period, previewTurn, source, details, draw, extra = {}) {
  return {
    id, title, group: GRP_FIELDS, period, previewTurn, turnMs: 900, day: 10, style: '3d', profile: 'field',
    source, sourceUrl: NOTE, details, draw, treatment,
    wordAt: turn => (((turn % period) + period) % period).toString(2).padStart(Math.ceil(Math.log2(period)), '0'),
    ...extra,
  };
}
const SRC = 'waves.py, eighteen checks, rerun in scripts/fields-and-waves/check.mjs';
export const studies = [
  make('fold-strip-is-the-counter', 'The folded strip is the counter', 31, 18, SRC + ' · V16, V17, V18',
    'A strip of paper is a line. Fold it in half, the right end over onto the left, four times; unfold. The creases, read by the fold that made each, are 1 2 1 3 1 2 1 4 1 2 1 3 1 2 1: the carries of the counter. Which way up the paper faces after each fold, over each of the sixteen smallest pieces, is one place of that piece’s number. No rule is added [COUNTED; checked against kernel.js]. Open every crease to a right angle and the same strip is the dragon curve: it depends on the angle.',
    drawFoldedStrip, {wordAt: turn => turn >= 11 && turn < 27 ? (turn - 11).toString(2).padStart(4, '0') : '0000'}),
  make('places-are-waves', 'Six places are sixty-four waves', 64, 21, SRC + ' · V1, V2, V3, V5',
    'Each place of the counter, read as up or down over a whole turn, is a square wave, and its period doubles with each place. Multiply places together in every way and six places give sixty-four waves; each is named by a choice of places, which is a hexagram, and any two agree on exactly half the ticks [COUNTED]. The scrubber steps through the sixty-four choices.',
    drawPlacesAsWaves, {wordAt: turn => turn.toString(2).padStart(6, '0')}),
  make('fidelity-dial', 'The fidelity dial: a picture as a sum of waves', 65, 12, SRC + ' · V4, V8',
    'A picture is a row of numbers; here sixty-four of them, eight by eight. Written as a sum of the sixty-four waves, the few largest terms already give a rough picture, each term added sharpens it, and with all sixty-four it is exact, nothing rounded. The sum of squares is the same read by ticks or by waves [COUNTED]. The scrubber is the dial: how many waves are kept.',
    drawFidelity, {wordAt: turn => turn.toString(2).padStart(7, '0')}),
  make('depends-on-your-angle', 'It depends on your angle', 64, 8, SRC + ' · V6, V7',
    'For one place the table of waves, scaled, is a mirror whose crease is the line at 22.5 degrees. For three places it is a mirror in each. One dot on one corner of the cube, read through them, is the same amount on every corner; read through again it is one dot. Drag to turn the angle by hand; click to read twice [CALCULATED].',
    drawAngle, {objectOrbit: true, onClick() { twice = !twice; return true; }, wordAt: turn => turn.toString(2).padStart(6, '0')}),
  make('string-shape-travels', 'The string: a shape travels and comes home', 60, 9, SRC + ' · V9, V10, V11, V13',
    'One rule is added to the counter: each bead is pulled toward the average of its two neighbours. At rest the string is straight between held points. In motion a shape goes one place per tick, comes back from a held end upside down, and the string is itself again after twice its length. Two shapes going opposite ways pass through each other [SIMULATED, exact in whole numbers].',
    drawTravellingShape),
  make('string-octaves', 'The string: octaves by count', 32, 5, SRC + ' · V12',
    'Four strings, with one, two, four and eight half-waves. They come round after 32, 16, 8 and 4 ticks. With the sound on, each sounds as it comes home [SIMULATED: sines, compared to nine places].',
    drawOctaves, {onSoundTurn(turn, _v, sound) { OCT.forEach((o, i) => { if (turn % (32 / o.k) === 0) sound.playHarp({degree: 1, octave: i - 1, velocity: .5 + .08 * i, pan: -.45 + .3 * i}); }); return true; }}),
  make('cats-cradle-loop', 'The cat’s cradle: one loop pulled taut', 6, 5, 'Reasoning in the review, section 13.97; no source opened for the figure',
    'A cat’s cradle is one loop of fixed length. Pulled taut it takes the shortest way between fingers, which is why the figure is made of straight lines [SCHEMATIC: the opening is drawn from memory; the loop’s length is kept exactly].',
    drawCradle),
  ...lightStudies(make),
  ...tideStudies(make),
];
