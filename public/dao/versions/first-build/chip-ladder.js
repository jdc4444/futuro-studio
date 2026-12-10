// Kept version "first build" of public/dao/chip-ladder.js, from commit 726b37d. Written by scripts/dao-drafts/snapshot.mjs; do not edit.
// The chip ladder: light and rock up to a counter, a CPU and a GPU, from real
// SKY130 layout. Every box drawn here is a drawn shape of the open process kit
// or of a taped-out Tiny Tapeout project (see docs/dao-chip-ladder.md).
//
// Two rules hold on every rung.
//   The scrubber is the carving. Each mask layer, in the order the factory
//   makes them, goes point -> line -> pattern -> volume, four turns a layer,
//   and no layer is skipped. Where a rung also runs, the run follows.
//   The treatment control changes how much is drawn, never what is true. Its
//   plain end is the gallery's own form (see nested-spheres-carry): places as
//   axis points on nested shells, a whole turn of one shell counting as one on
//   the next.
import {SwitchSim, traceCounter, stateAt, TREATMENTS} from './chip-sim.js';

export const GRP_CHIP = 'Chip ladder · Light and rock to a counter, a CPU, and a GPU';
const NOTE = 'https://github.com/jdc4444/futuro-studio/blob/main/docs/dao-chip-ladder.md';
const PLATE = '/dao/drafts/chip_ladder_sky130.first-build.html';
const origin = [0, 0, 0], blue = '#518bdc', gold = '#d89a43', gray = '#82919d';
const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const cube = Array.from({length: 8}, (_, i) => [1, 2, 4].map(m => i & m ? 1 : -1));
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const mul = (p, s) => p.map(v => v * s), add = (p, q) => p.map((v, i) => v + q[i]);
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);

// The masks, in the order the factory uses them. `verb` is what is done to the
// rock through that mask. Heights are in nanometres above the silicon surface,
// from the table in mbalestrini/GDS2glTF; well and implant slabs are ours.
export const PROCESS = [
  {key: 'nwell', name: 'n-well', verb: 'implant the n-well', z: [-500, -125], tone: '#7d8794', kind: 'area'},
  {key: 'diff', name: 'diffusion', verb: 'keep active silicon, grow oxide around it', z: [-120, 0], tone: '#6dbb63'},
  {key: 'tap', name: 'tap', verb: 'keep the well and substrate ties', z: [-120, 0], tone: '#a5bf6b'},
  {key: 'poly', name: 'polysilicon', verb: 'deposit polysilicon, etch the gates', z: [0, 180], tone: '#e2574c'},
  {key: 'nsdm', name: 'n+ implant', verb: 'implant n+ sources and drains', z: [0, 5], tone: '#6aa9c9', kind: 'outline'},
  {key: 'psdm', name: 'p+ implant', verb: 'implant p+ sources and drains', z: [0, 5], tone: '#c98a6a', kind: 'outline'},
  {key: 'licon', name: 'contact', verb: 'etch contact holes, fill with tungsten', z: [0, 936], tone: '#e9eae4', kind: 'cut'},
  {key: 'li1', name: 'local interconnect', verb: 'deposit titanium nitride, etch the local wires', z: [936, 1136], tone: '#c79a55'},
  {key: 'mcon', name: 'metal contact', verb: 'etch, fill with tungsten', z: [1011, 1376], tone: '#e9eae4', kind: 'cut'},
  {key: 'met1', name: 'metal 1', verb: 'deposit aluminium, etch metal 1', z: [1376, 1736], tone: '#5c93e6'},
  {key: 'via', name: 'via 1', verb: 'etch, fill with tungsten', z: [1736, 2000], tone: '#e9eae4', kind: 'cut'},
  {key: 'met2', name: 'metal 2', verb: 'deposit aluminium, etch metal 2', z: [2000, 2360], tone: '#c873d6'},
  {key: 'via2', name: 'via 2', verb: 'etch, fill with tungsten', z: [2360, 2786], tone: '#e9eae4', kind: 'cut'},
  {key: 'met3', name: 'metal 3', verb: 'deposit aluminium, etch metal 3', z: [2786, 3631], tone: '#4cc7b8'},
  {key: 'via3', name: 'via 3', verb: 'etch, fill with tungsten', z: [3631, 4021], tone: '#e9eae4', kind: 'cut'},
  {key: 'met4', name: 'metal 4', verb: 'deposit aluminium, etch metal 4', z: [4021, 4866], tone: '#dcc45a'},
];
const STEPS = ['point', 'line', 'pattern', 'volume'];
const WIRES = new Set(['poly', 'li1', 'met1', 'met2', 'met3', 'met4']);
const METAL = new Set(['met1', 'via', 'met2', 'via2', 'met3', 'via3', 'met4']);

// ── shared state: data, simulation traces, the treatment ────────────────────
let DATA = null, loading = null, failed = false;
const waiting = new Set(), traces = new Map(), tables = new Map();
let treatment = 4;
const store = typeof document === 'undefined' ? null : globalThis.localStorage;
try { const s = store?.getItem('dao-treatment'); if (s !== null && s !== undefined && Number.isFinite(+s)) treatment = clamp(+s, 0, 4); } catch {}
export const treatmentControl = {
  levels: TREATMENTS,
  get: () => treatment,
  set(v) { treatment = clamp(+v || 0, 0, 4); try { store?.setItem('dao-treatment', String(treatment)); } catch {} },
  name: () => TREATMENTS[Math.round(treatment)].name,
};
function ensure(cb) {
  if (DATA || failed) return;
  if (cb) waiting.add(cb);
  if (loading || typeof document === 'undefined') return;
  loading = import('../../chip-ladder-data.js').then(m => { DATA = m.DATA; for (const f of waiting) f(); waiting.clear(); })
    .catch(e => { failed = true; console.error(e); });
}
export const chipData = () => DATA;

function inputsTrace(rec, period, inputs) {
  const id = rec.name + '/' + period; if (traces.has(id)) return traces.get(id);
  const sim = new SwitchSim(rec), set = t => inputs.forEach((p, i) => sim.force(p, t >> i & 1)), steps = [];
  set(0); sim.settle();
  for (let t = 0; t < period; t++) {
    const before = Uint8Array.from(sim.v), first = [];
    inputs.forEach((p, i) => { const a = t >> i & 1, b = (t + 1) % period >> i & 1; if (a !== b) first.push(sim.net(p), b); });
    set((t + 1) % period); const waves = sim.settle();
    steps.push({before, waves: first.length ? [first, ...waves] : waves});
  }
  const trace = {steps}; traces.set(id, trace); return trace;
}
function truth(rec, inputs, outputs) {
  if (tables.has(rec.name)) return tables.get(rec.name);
  const rows = [];
  for (let n = 0; n < 1 << inputs.length; n++) {
    const sim = new SwitchSim(rec); inputs.forEach((p, i) => sim.force(p, 1 - (n >> i & 1))); sim.settle();
    inputs.forEach((p, i) => sim.force(p, n >> i & 1)); sim.settle();
    rows.push(outputs.map(p => sim.read(p)));
  }
  tables.set(rec.name, rows); return rows;
}
function counterTrace() {
  if (!traces.has('counter')) traces.set('counter', traceCounter(DATA.counter, 16));
  return traces.get('counter');
}

// ── colour ─────────────────────────────────────────────────────────────────
export function rgba(a, hex, alpha) {
  alpha = Math.round(clamp(alpha) * 1000) / 1000;
  if (!a.flag('color') || !hex) return 'rgba(127,127,127,' + alpha + ')';
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + alpha + ')';
}
export const ink = (a, alpha) => 'rgba(127,127,127,' + Math.round(clamp(alpha) * 1000) / 1000 + ')';

// ── the carving clock ──────────────────────────────────────────────────────
// u counts turns (with the fraction of the current one). Layer i owns turns
// 4i..4i+3: the light comes to a point, the point runs out to a line, the line
// sweeps the pattern, the pattern is carved to its height.
function layerState(u, i) {
  const local = u - 4 * i;
  if (local <= 0) return null;
  return {slit: clamp(local), scan: clamp(local - 1), fill: clamp(local - 2), rise: clamp(local - 3), done: local >= 4, active: local < 4};
}
function stepName(layers, turn) {
  const i = Math.floor(turn / 4), l = layers[i];
  return l ? l.name + ' · ' + STEPS[turn % 4] + ' · ' + l.verb : '';
}
const layersOf = rec => PROCESS.filter(l => rec.L[l.key]);

// ── drawing a record of real layout ────────────────────────────────────────
// m maps layout units (5 nm) to the stage. opts: {u, layers, values, hot, fets,
// clip:[x0,y0,x1,y1], weight}
function fit(box, span = [2.7, 1.85], lift = .14) {
  const k = Math.min(span[0] / box[0], span[1] / box[1]);
  return {k, cx: box[0] / 2, cy: box[1] / 2, lift, p(x, y, z = 0) { return [(x - this.cx) * this.k, (y - this.cy) * this.k + this.lift, z * this.k]; }};
}
function fitClip(clip, span = [2.3, 1.7], lift = .12) {
  const m = fit([clip[2] - clip[0], clip[3] - clip[1]], span, lift); m.cx += clip[0]; m.cy += clip[1]; return m;
}
function drawRecord(a, rec, m, o) {
  const t = o.treat, layers = o.layers || layersOf(rec), u = o.u ?? 1e9, values = o.values, clip = o.clip;
  const w4 = clamp(t - 3), w3 = clamp(1 - Math.abs(t - 3)), w2 = clamp(1 - Math.abs(t - 2)), w1 = clamp(1 - Math.abs(t - 1));
  const top = rec.box[1], wide = rec.box[0];
  const conducting = f => { const g = rec.fets[f * 8 + 1]; return values ? (rec.fets[f * 8] ? !values[g] : !!values[g]) : false; };
  const light = (net, role) => {
    if (net <= -2) return values ? (conducting(-2 - net) ? 1 : .1) : .7;
    if (net < 0) return .5;
    if (role === 'v') return .34; if (role === 'g') return .2;
    if (!values) return .66;
    return values[net] ? .95 : .2;
  };
  layers.forEach((layer, li) => {
    const st = layerState(u, li); if (!st) return;
    const arr = rec.L[layer.key]; if (!arr) return;
    const z1 = layer.z[1] / 5, z0 = layer.z[0] / 5, scanY = st.scan * top, wire = WIRES.has(layer.key), metal = METAL.has(layer.key);
    // the light: a point that runs out to a line, then sweeps up the field
    if (st.active && st.scan < 1 && !clip) {
      const y = scanY, x1 = wide * st.slit;
      a.line(m.p(0, y, 0), m.p(x1, y, 0), ink(a, .9), 1.4);
      a.dot(m.p(x1, y, 0), 2.6, null, true);
    }
    for (let i = 0; i < arr.length; i += 5) {
      let x = arr[i], y = arr[i + 1], w = arr[i + 2], h = arr[i + 3]; const net = arr[i + 4];
      if (clip) {
        const xa = Math.max(x, clip[0]), ya = Math.max(y, clip[1]), xb = Math.min(x + w, clip[2]), yb = Math.min(y + h, clip[3]);
        if (xb <= xa || yb <= ya) continue; x = xa; y = ya; w = xb - xa; h = yb - ya;
      }
      if (st.scan < 1) { if (y >= scanY) continue; h = Math.min(h, scanY - y); }
      const role = net >= 0 ? rec.roles[net] : '', hot = o.hot && net >= 0 && o.hot.has(net);
      const lit = hot ? 1 : light(net, role), tone = hot ? null : layer.tone;
      const fresh = st.active ? 1 : 0;
      // 4 · full stack, 3 · masks
      for (const [wt, flat] of [[w4, false], [w3, true]]) {
        if (wt < .02) continue;
        const z = flat ? li * .02 : z1 * st.rise + li * .02;
        const c = [m.p(x, y, z), m.p(x + w, y, z), m.p(x + w, y + h, z), m.p(x, y + h, z)];
        if (layer.kind === 'outline' || st.fill <= 0) {
          const al = wt * (layer.kind === 'outline' ? .34 : .85);
          for (let k = 0; k < 4; k++) a.line(c[k], c[(k + 1) & 3], rgba(a, tone, al), .7);
        } else {
          const al = layer.kind === 'area' ? .13 : (fresh ? Math.max(lit, .8) : lit) * (.25 + .75 * st.fill);
          a.face(c, rgba(a, tone, al * wt));
          if (layer.kind === 'cut' && !flat && st.rise > 0) a.line(m.p(x + w / 2, y + h / 2, z0 * st.rise), m.p(x + w / 2, y + h / 2, z), rgba(a, tone, .5 * wt), .8);
        }
      }
      // 2 · cells and wires: only the metal is drawn as shapes
      if (w2 >= .02 && metal && layer.kind !== 'outline') {
        const z = li * .02, c = [m.p(x, y, z), m.p(x + w, y, z), m.p(x + w, y + h, z), m.p(x, y + h, z)];
        if (st.fill <= 0) for (let k = 0; k < 4; k++) a.line(c[k], c[(k + 1) & 3], rgba(a, tone, .8 * w2), .7);
        else a.face(c, rgba(a, tone, lit * w2 * (.25 + .75 * st.fill)));
      }
      // 1 · wires as lines: each conductor as its centre line, each cut as a point
      if (w1 >= .02) {
        if (wire) {
          const p = w >= h ? [m.p(x + h / 2, y + h / 2), m.p(x + w - h / 2, y + h / 2)] : [m.p(x + w / 2, y + w / 2), m.p(x + w / 2, y + h - w / 2)];
          a.line(p[0], p[1], rgba(a, hot ? null : tone, (lit * .85 + .1) * w1), hot || lit > .9 ? 1.5 : .9);
        } else if (layer.kind === 'cut') a.dot(m.p(x + w / 2, y + h / 2), 1.1, rgba(a, tone, .7 * w1), true);
        else if (net <= -2 && lit > .9) a.line(m.p(x, y + h / 2), m.p(x + w, y + h / 2), ink(a, w1), 1.6);
      }
    }
  });
  // cell outlines (2, and faintly under 1)
  const wc = Math.max(w2, w1 * .35);
  if (wc >= .02 && rec.insts) for (const [name, cell, x, y, w, h] of rec.insts) {
    if (clip && (x >= clip[2] || x + w <= clip[0] || y >= clip[3] || y + h <= clip[1])) continue;
    const c = [m.p(x, y), m.p(x + w, y), m.p(x + w, y + h), m.p(x, y + h)];
    for (let k = 0; k < 4; k++) a.line(c[k], c[(k + 1) & 3], ink(a, .5 * wc), .8);
    if (w2 > .6 && w * m.k * a.scale > 46) a.label(m.p(x + w / 2, y + h / 2), cell.replace(/_\d+$/, ''));
  }
}

// ── the plain form: places on nested shells (after nested-spheres-carry) ───
// places: array of 0/1 (or -1 unknown), low place first. Three places to a
// shell, on x, y, z; shell i has radius 2^i. `count` fills the cube corners of
// each shell the way the gallery's counter does.
const SHELL = .84, SHELL_AT = [0, .16, 0];
function shellRadius(i, shells) { return shells <= 4 ? SHELL * 2 ** (i - (shells - 1)) : .1 + (SHELL - .1) * (i + 1) / shells; }
function tipOf(k, shells) { return add(SHELL_AT, mul(axes[k % 3], shellRadius(Math.floor(k / 3), shells))); }
export function drawShells(a, places, o = {}) {
  const P = places.length, S = Math.max(1, Math.ceil(P / 3)), w = o.weight ?? 1, small = S > 4, c0 = o.centre || SHELL_AT;
  const at = p => add(p, c0), dotR = small ? Math.max(1.1, Math.min(2.4, a.scale * .006)) : Math.max(3.8, Math.min(8, a.scale * .027));
  if (!small) for (let k = 0; k < 3; k++) a.line(at(mul(axes[k], -shellRadius(0, S) / Math.sqrt(3))), at(mul(axes[k], shellRadius(0, S) / Math.sqrt(3))), rgba(a, gold, .8 * w), 1);
  for (let i = 0; i < S; i++) {
    const r = shellRadius(i, S), tone = [gray, blue, gold][i % 3];
    if (!small || i % Math.ceil(S / 90) === 0 || i === S - 1) a.ring(c0, r, rgba(a, tone, (small ? .3 : .75) * w), .8);
    if (!small) {
      for (let j = 0; j < 40; j++) {
        const u0 = 2 * Math.PI * j / 40, u1 = 2 * Math.PI * (j + 1) / 40;
        a.line(at([r * Math.cos(u0), 0, r * Math.sin(u0)]), at([r * Math.cos(u1), 0, r * Math.sin(u1)]), rgba(a, tone, .55 * w), .8);
      }
      if (o.count !== undefined) {
        const unit = Math.floor(o.count / 8 ** i), n = unit ? 1 + (unit - 1) % 8 : 0, pts = [];
        for (let c = 0; c < n; c++) {
          const p = at(mul(cube[c], r / Math.sqrt(3))); pts.push(p);
          for (let d = 0; d < c; d++) if (a.hamming(c, d) === 2) a.line(pts[d], p, rgba(a, tone, .8 * w), 1.1);
          a.dot(p, c === n - 1 ? 5 : 2.8, rgba(a, tone, w), true);
        }
      }
    }
  }
  if (o.skipPlaces) return;
  for (let k = 0; k < P; k++) {
    const i = Math.floor(k / 3), tone = [gray, blue, gold][i % 3];
    a.dot(add(tipOf(k, S), add(c0, mul(SHELL_AT, -1))), dotR, rgba(a, tone, w), places[k] === 1);
  }
  if (o.count === 0 && !small) a.dot(c0, 4, null, false);
}

// ── studies ────────────────────────────────────────────────────────────────
function wait(a, title) {
  ensure();
  a.dot(origin, 4, null, false);
  a.caption(failed ? 'Could not load the layout. Reload to retry.' : title + '\nReading the layout…');
}
const marks = {
  layout: '[REAL LAYOUT]', sim: '[SIMULATED on that layout]', script: '[PLACED AND WIRED BY SCRIPT]',
  schematic: '[SCHEMATIC]', calc: '[CALCULATED]', flow: '[OPEN FLOW]',
};
function treatLine() { return TREATMENTS[Math.round(treatment)].name; }

// 1 · Light and mask ────────────────────────────────────────────────────────
// Three lights on one cut through the real polysilicon mask of nand2_1.
const LIGHTS = [
  {name: 'KrF deep ultraviolet', nm: 248, na: .6, tone: gray},
  {name: 'ArF deep ultraviolet', nm: 193, na: .75, tone: blue},
  {name: 'extreme ultraviolet', nm: 13.5, na: .33, tone: gold},
];
let aerial = null;
function aerialImages(cell) {
  if (aerial) return aerial;
  // Chrome where the mask has polysilicon, on a cut through the n-transistors.
  const N = 256, width = cell.box[0] * 5, poly = cell.L.poly, cutY = Math.round(cell.box[1] * .22), t = new Float64Array(N).fill(1);
  for (let i = 0; i < poly.length; i += 5) if (poly[i + 1] <= cutY && poly[i + 1] + poly[i + 3] > cutY)
    for (let s = 0; s < N; s++) { const x = (s + .5) / N * cell.box[0]; if (x >= poly[i] && x < poly[i] + poly[i + 2]) t[s] = 0; }
  // Coherent scalar imaging: keep the mask's spatial frequencies below NA / wavelength.
  aerial = {cutY, mask: t, curves: LIGHTS.map(L => {
    const kmax = Math.floor(width * L.na / L.nm), re = new Float64Array(N), out = new Float64Array(N);
    for (let k = -kmax; k <= kmax; k++) {
      let cr = 0, ci = 0;
      for (let s = 0; s < N; s++) { const ph = -2 * Math.PI * k * s / N; cr += t[s] * Math.cos(ph); ci += t[s] * Math.sin(ph); }
      for (let s = 0; s < N; s++) { const ph = 2 * Math.PI * k * s / N; re[s] += (cr * Math.cos(ph) - ci * Math.sin(ph)) / N; out[s] += (cr * Math.sin(ph) + ci * Math.cos(ph)) / N; }
    }
    return Float64Array.from(re, (v, s) => v * v + out[s] * out[s]);
  })};
  return aerial;
}
function drawLight(a) {
  if (!DATA) return wait(a, 'Light and mask');
  const cell = DATA.cells.nand2_1, img = aerialImages(cell), u = a.turn + a.phase, t = treatment;
  const m = fit(cell.box, [1.0, 1.55], .28); m.cx += cell.box[0] * .68;      // the mask sits on the left
  const poly = {...cell, L: {diff: cell.L.diff, poly: cell.L.poly}};
  // turns 0-7: the mask is written, a point running out to lines, band after band
  const written = clamp(u / 8), bandY = written * cell.box[1];
  drawRecord(a, poly, m, {treat: Math.max(t, 1), layers: [PROCESS[1], PROCESS[3]], u: 4 + 1 + written * 3 * 0 + (written >= 1 ? 8 : 0), clip: written < 1 ? [0, 0, cell.box[0], Math.max(1, bandY)] : null});
  if (written < 1) {
    const band = Math.floor(u), x = (u - band) * cell.box[0];
    a.line(m.p(0, bandY), m.p(x, bandY), ink(a, .9), 1.3); a.dot(m.p(x, bandY), 3, null, true);
  }
  a.line(m.p(0, img.cutY), m.p(cell.box[0], img.cutY), ink(a, .45), .8);
  // turns 8-15: three lights print the same cut
  const shown = clamp((u - 8) / 7), x0 = .12, wPlot = 1.18, N = img.mask.length;
  LIGHTS.forEach((L, row) => {
    const base = .84 - row * .55, hgt = .34, curve = img.curves[row], n = Math.floor(shown * (N - 1));
    a.line([x0, base, 0], [x0 + wPlot, base, 0], ink(a, .3), .7);
    for (let s = 0; s < N - 1; s++) if (img.mask[s] === 0) a.line([x0 + wPlot * s / N, base - .03, 0], [x0 + wPlot * (s + 1) / N, base - .03, 0], rgba(a, PROCESS[3].tone, .9), 2);
    if (t >= .5) for (let s = 0; s < n; s += 2)
      a.line([x0 + wPlot * s / N, base + hgt * Math.min(1.3, curve[s]), 0], [x0 + wPlot * Math.min(N - 1, s + 2) / N, base + hgt * Math.min(1.3, curve[Math.min(N - 1, s + 2)]), 0], rgba(a, L.tone, .95), 1.3);
    // the wavelength itself, to the same scale as the mask beside it
    const len = wPlot * L.nm / (cell.box[0] * 5);
    a.line([x0, base + hgt + .07, 0], [x0 + len, base + hgt + .07, 0], rgba(a, L.tone, 1), 2);
    a.dot([x0, base + hgt + .07, 0], 2.2, rgba(a, L.tone, 1), true); a.dot([x0 + len, base + hgt + .07, 0], 2.2, rgba(a, L.tone, 1), true);
    a.label([x0 + wPlot * .72, base + hgt + .07, 0], L.nm + ' nm · NA ' + L.na);
  });
  const gate = wPlot * 150 / (cell.box[0] * 5);
  a.line([x0, -.6, 0], [x0 + gate, -.6, 0], rgba(a, PROCESS[3].tone, 1), 2); a.label([x0 + wPlot * .72, -.6, 0], '150 nm · the gate');
  a.caption((u < 8 ? 'Writing the mask: a point runs out to a line, line after line. ' + marks.schematic
    : 'One cut through the polysilicon mask of nand2_1 ' + marks.layout + ', printed by three lights ' + marks.calc)
    + '\nSKY130 is 130 nm, printed with deep-ultraviolet light. No open kit exists for an EUV factory: the 13.5 nm curve is arithmetic.');
}

// 2, 3, 4 · cells ────────────────────────────────────────────────────────────
const GATES = [
  {cell: 'ha_1', inputs: ['A', 'B'], outputs: ['SUM', 'COUT'], say: 'half adder: SUM is the flip, COUT is the carry'},
  {cell: 'fa_1', inputs: ['A', 'B', 'CIN'], outputs: ['SUM', 'COUT'], say: 'full adder: the flip of three, and the carry of three'},
  {cell: 'maj3_1', inputs: ['A', 'B', 'C'], outputs: ['X'], say: 'majority of three: the carry alone'},
  {cell: 'xor2_1', inputs: ['A', 'B'], outputs: ['X'], say: 'exclusive or: the flip alone'},
  {cell: 'nand2_1', inputs: ['A', 'B'], outputs: ['Y'], say: 'not-and: the gate every other gate can be built from'},
  {cell: 'dfxtp_1', inputs: ['CLK', 'D'], outputs: ['Q'], say: 'flip-flop: one place, kept between ticks'},
];
let gateIndex = 0;
function drawCellShells(a, g, rec, n, values, w) {
  // The gate as the gallery draws a rule: the cube of its inputs, a corner
  // filled where the output is one. For a flip of three that is a tetrahedron.
  const rows = truth(rec, g.inputs, g.outputs), k = g.inputs.length, r = .6, pts = [], up = p => add(p, SHELL_AT);
  if (g.cell === 'dfxtp_1') return drawShells(a, [values ? values[rec.nets.indexOf('Q')] : 0], {weight: w, count: values && values[rec.nets.indexOf('Q')] ? 1 : 0});
  for (let c = 0; c < 1 << k; c++) {
    const p = up(k === 3 ? mul(cube[c], r) : [cube[c][0] * r, cube[c][1] * r, 0]); pts.push(p);
    for (let d = 0; d < c; d++) {
      const h = a.hamming(c, d);
      if (h === 1) a.line(pts[d], p, rgba(a, gray, .5 * w), .7);
      else if (h === 2 && rows[c][0] && rows[d][0]) a.line(pts[d], p, rgba(a, blue, .95 * w), 1.3);
    }
  }
  pts.forEach((p, c) => {
    a.dot(p, c === n ? 6.5 : 3.6, rgba(a, rows[c][0] ? blue : gray, w), Boolean(rows[c][0]));
    if (rows[c][1]) a.ring(p, 9 / a.scale, rgba(a, gold, w), c === n ? 2.2 : 1.3);
  });
  for (let i = 0; i < k; i++) a.label(up(mul(axes[i], r * 1.32)), g.inputs[i]);
}
function cellStudy(a, g, o) {
  if (!DATA) return wait(a, o.title);
  const rec = DATA.cells[g.cell], layers = layersOf(rec), build = layers.length * 4, t = treatment;
  const running = a.turn >= build, u = running ? 1e9 : a.turn + a.phase, run = a.turn - build;
  const period = 1 << g.inputs.length, trace = inputsTrace(rec, period, g.inputs);
  let values = null, hot = null, n = 0;
  if (running) {
    n = run % period; const s = stateAt(trace, n, a.phase); values = s.v;
    if (s.changed) { hot = new Set(); for (let i = 0; i < s.changed.length; i += 2) hot.add(s.changed[i]); }
  }
  const m = o.clip ? fitClip(o.clip(rec)) : fit(rec.box, [2.4, 1.6]);
  const w0 = clamp(1 - t);
  if (t > .02) drawRecord(a, rec, m, {treat: t, layers, u, values, hot, clip: o.clip ? o.clip(rec) : null});
  if (w0 > .02 && !running) drawShells(a, [], {weight: w0, count: a.turn, skipPlaces: true});
  else if (w0 > .02) {
    if (o.transistor) {
      // one switch: two points, and the line between them when the gate says so
      const f = 0, on = values ? (rec.fets[0] ? !values[rec.fets[1]] : !!values[rec.fets[1]]) : false;
      a.dot([-.6, 0, 0], 6, rgba(a, gray, w0), true); a.dot([.6, 0, 0], 6, rgba(a, gray, w0), on);
      if (on) a.line([-.6, 0, 0], [.6, 0, 0], rgba(a, gold, w0), 2);
      a.dot([0, .5, 0], 5, rgba(a, blue, w0), Boolean(values && values[rec.fets[1]])); a.label([0, .68, 0], 'gate');
    } else drawCellShells(a, g, rec, n, values, w0);
  }
  if (t > .5 && running && rec.box[0] * m.k * a.scale > 150) for (const p of [...g.inputs, ...g.outputs]) {
    const net = rec.nets.indexOf(p), li = rec.L.li1; let sx = 0, sy = 0, c = 0;
    for (let i = 0; i < li.length; i += 5) if (li[i + 4] === net) { sx += li[i] + li[i + 2] / 2; sy += li[i + 1] + li[i + 3] / 2; c++; }
    if (c && (!o.clip || true)) a.label(m.p(sx / c, sy / c, 300), p + ' ' + (values ? values[net] : ''));
  }
  const fets = rec.fets.length / 8;
  a.caption((running
    ? o.runLine(g, rec, n, values) + ' ' + marks.sim
    : 'Carving ' + g.cell + ' · step ' + (a.turn + 1) + ' of ' + build + ' · ' + stepName(layers, a.turn) + ' ' + marks.schematic)
    + '\n' + treatLine() + ' · ' + rec.shapes + ' boxes, ' + fets + ' transistors of sky130_fd_sc_hd__' + g.cell + ' ' + marks.layout);
}
const bitsOf = (g, rec, v) => g.inputs.map(p => p + '=' + v[rec.nets.indexOf(p)]).join(' ') + ' → ' + g.outputs.map(p => p + '=' + v[rec.nets.indexOf(p)]).join(' ');

// 5 · the counter ────────────────────────────────────────────────────────────
function drawCounter(a) {
  if (!DATA) return wait(a, 'Four places');
  const rec = DATA.counter, layers = layersOf(rec), build = layers.length * 4, t = treatment;
  const running = a.turn >= build, u = running ? 1e9 : a.turn + a.phase, tick = (a.turn - build) & 15;
  const trace = counterTrace(), m = fit(rec.box, [2.9, 2.0]);
  let values = null, hot = null, s = null;
  if (running) {
    s = stateAt(trace, tick, a.phase); values = s.v;
    if (s.changed) { hot = new Set(); for (let i = 0; i < s.changed.length; i += 2) hot.add(s.changed[i]); }
  }
  const P = rec.ports, q = k => values ? values[P['q[' + k + ']']] : 0;
  const count = running ? q(0) | q(1) << 1 | q(2) << 2 | q(3) << 3 : 0;
  if (t > .02) drawRecord(a, rec, m, {treat: t, layers, u, values, hot});
  // the places, moving from where they sit on the rock to their axes on the shells
  const w0 = clamp(1 - t), w1 = clamp(1 - Math.abs(t - 1)), wp = Math.max(w0, w1);
  const ff = k => rec.insts.find(i => i[0] === 'place' + k + '_ff'), home = k => { const i = ff(k); return m.p(i[2] + i[4] / 2, i[3] + i[5] / 2); };
  const carries = [P.one, rec.nets.indexOf('place0_ha.COUT'), rec.nets.indexOf('place1_ha.COUT'), rec.nets.indexOf('place2_ha.COUT'), P.carry];
  if (w0 > .02) drawShells(a, [q(0), q(1), q(2), q(3)], {weight: w0, count: running ? count : a.turn, skipPlaces: true});
  if (wp > .02) {
    const pos = k => mix(tipOf(k, 2), home(k), clamp(t));
    const dotR = Math.max(3.8, Math.min(8, a.scale * .027));
    // the carries: the One comes in at the centre and is handed from place to place
    const chain = [mix(SHELL_AT, m.p(rec.portAt.one[0], rec.portAt.one[1]), clamp(t)), pos(0), pos(1), pos(2), pos(3), mix(tipOf(4, 2), m.p(rec.portAt.carry[0], rec.portAt.carry[1]), clamp(t))];
    for (let k = 0; k < 5; k++) {
      const on = values ? values[carries[k]] : 0, isHot = hot && hot.has(carries[k]);
      a.line(chain[k], chain[k + 1], on ? rgba(a, gold, wp) : ink(a, .28 * wp), on ? (isHot ? 3 : 2) : .8);
    }
    for (let k = 0; k < 4; k++) a.dot(pos(k), dotR, rgba(a, [gray, blue][k / 3 | 0], wp), Boolean(q(k)));
    a.dot(chain[5], dotR * .7, rgba(a, gold, wp), Boolean(values && values[P.carry]));
    if (a.flag('labels') && t < 1.5) for (let k = 0; k < 4; k++) a.label(add(pos(k), [0, -.1, 0]), '2' + '⁰¹²³'[k]);
  }
  const word = [3, 2, 1, 0].map(q).join('');
  a.caption((running
    ? 'Count ' + word + (word === '1111' && values[P.carry] ? ' · every place full: the carry goes out, one whole turn counts as one' : '') + ' · wave ' + s.wave + ' of ' + s.waves + ' ' + marks.sim
    : 'Carving the counter · step ' + (a.turn + 1) + ' of ' + build + ' · ' + stepName(layers, a.turn) + ' ' + marks.schematic)
    + '\n' + treatLine() + ' · 168 transistors in 8 cells, ' + rec.shapes + ' boxes ' + marks.layout + ' · placed and wired by LibreLane, DRC and LVS clean ' + marks.flow);
}

// 6, 7 · the chips ───────────────────────────────────────────────────────────
const depth = {cpu: 0, gpu: 0};
const DEPTHS = ['the whole die', 'the block around one flip-flop', 'a window of whole cells', 'one flip-flop'];
function drawChip(a, key) {
  if (!DATA) return wait(a, key === 'cpu' ? 'TinyQV' : 'Tiniest GPU V2');
  const chip = DATA[key], rec = chip.window, t = treatment, d = depth[key], u = a.turn + a.phase;
  const layerIndex = Math.floor(a.turn / 4), layer = PROCESS[layerIndex];
  const w0 = clamp(1 - t);
  const nPlaces = chip.places.length / 2;
  if (w0 > .02) {
    const count = d >= 2 ? rec.insts.filter(i => /^df|^dl|^sdf/.test(i[1])).length : nPlaces;
    drawShells(a, new Array(d === 3 ? 1 : count).fill(-1), {weight: w0});
  }
  const wt = clamp(t);
  if (wt > .02 && d === 0) {
    const W = chip.die[0], H = chip.die[1], m = fit([W, H], [2.6, 1.8]);
    const c = [m.p(0, 0), m.p(W, 0), m.p(W, H), m.p(0, H)];
    for (let k = 0; k < 4; k++) a.line(c[k], c[(k + 1) & 3], ink(a, .7 * wt), 1);
    // the light on this layer: a point, a line, a sweep, over the whole die
    const st = layerState(u, layerIndex), scanY = st ? st.scan * H : 0;
    if (st && st.scan < 1) { a.line(m.p(0, scanY), m.p(W * st.slit, scanY), ink(a, .9 * wt), 1.3); a.dot(m.p(W * st.slit, scanY), 2.6, null, true); }
    const reach = k => { const s = layerState(u, k); return s ? (s.scan >= 1 ? 1e9 : s.scan * H) : -1; };
    const polyY = reach(3), liY = reach(7), r = Math.max(.7, Math.min(1.7, a.scale * .004));
    // every flip-flop of the die at its place: outlined once its gates are cut, filled once it is wired
    for (let i = 0; i < chip.places.length; i += 2) {
      const x = chip.places[i] * 200, y = chip.places[i + 1] * 200;
      if (y < polyY) a.dot(m.p(x, y), r, rgba(a, blue, wt), y < liY);
    }
    if (t > 1.5) for (let i = 0; i < chip.carries.length; i += 2) {
      const x = chip.carries[i] * 200, y = chip.carries[i + 1] * 200;
      if (y < polyY) a.dot(m.p(x, y), r, rgba(a, gold, wt), y < liY);
    }
    const wx = chip.windowAt[0], wy = chip.windowAt[1];
    a.ring(m.p(wx + rec.box[0] / 2, wy + rec.box[1] / 2), 9 / a.scale, ink(a, wt), 1.2);
  } else if (wt > .02 && d === 1) {
    const hw = 6000, hh = 4000, cx = chip.windowAt[0] + rec.box[0] / 2, cy = chip.windowAt[1] + rec.box[1] / 2;
    const m = fit([2 * hw, 2 * hh], [2.6, 1.8]); m.cx += cx - hw; m.cy += cy - hh;
    const tones = [null, blue, gold, gray, '#4cc7b8', '#c79a55'], near = chip.near, st = layerState(u, layerIndex);
    const scanY = st && st.scan < 1 ? cy - hh + st.scan * 2 * hh : 1e9;
    if (st && st.scan < 1) a.line(m.p(cx - hw, scanY), m.p(cx - hw + 2 * hw * st.slit, scanY), ink(a, .9 * wt), 1.3);
    for (let i = 0; i < near.length; i += 5) {
      const x = near[i], y = near[i + 1], w = near[i + 2], h = near[i + 3], kind = near[i + 4];
      if (y >= scanY) continue;
      const c = [m.p(x, y), m.p(x + w, y), m.p(x + w, y + h), m.p(x, y + h)];
      if (kind === 0) { if (t > 2.5) for (let k = 0; k < 4; k++) a.line(c[k], c[(k + 1) & 3], ink(a, .18 * wt), .6); continue; }
      if (t > 1.5) a.face(c, rgba(a, tones[kind] || gray, (kind === 1 ? .8 : kind === 2 ? .75 : .32) * wt));
      else a.dot(m.p(x + w / 2, y + h / 2), kind === 1 ? 3.4 : 1.5, rgba(a, tones[kind] || gray, wt), kind === 1 || kind === 2);
    }
    const c = [m.p(chip.windowAt[0], chip.windowAt[1]), m.p(chip.windowAt[0] + rec.box[0], chip.windowAt[1]), m.p(chip.windowAt[0] + rec.box[0], chip.windowAt[1] + rec.box[1]), m.p(chip.windowAt[0], chip.windowAt[1] + rec.box[1])];
    for (let k = 0; k < 4; k++) a.line(c[k], c[(k + 1) & 3], ink(a, wt), 1.2);
  } else if (wt > .02) {
    const focus = rec.insts[rec.focus], clip = d === 3 ? [focus[2] - 20, focus[3] - 60, focus[2] + focus[4] + 20, focus[3] + focus[5] + 60] : null;
    const m = clip ? fitClip(clip) : fit(rec.box, [2.5, 1.55], .2);
    // all sixteen masks keep their four turns, present over this window or not
    const layers = PROCESS.map(l => rec.L[l.key] ? l : {...l, key: '-'});
    drawRecord(a, rec, m, {treat: Math.max(t, 1), layers, u, clip});
  }
  const cnt = chip.counts;
  a.caption(chip.title + ' · ' + DEPTHS[d] + ' (click: ' + (d === 3 ? 'back out' : 'deeper') + ') · step ' + (a.turn + 1) + ' of 64 · ' + (layer ? layer.name + ' · ' + STEPS[a.turn % 4] : '') + ' ' + marks.schematic
    + '\n' + treatLine() + ' · ' + cnt.instances.toLocaleString('en') + ' cells, ' + cnt.transistors.toLocaleString('en') + ' transistors, ' + cnt.boxes.toLocaleString('en') + ' boxes, ' + nPlaces.toLocaleString('en') + ' places ' + marks.layout);
}

// ── catalog ────────────────────────────────────────────────────────────────
function make(id, title, period, previewTurn, source, plateQuery, details, draw, extra = {}) {
  return {
    id, title, group: GRP_CHIP, period, previewTurn, turnMs: 900, day: 10, style: '3d', profile: 'chip',
    source, sourceUrl: NOTE,
    draftUrl: PLATE + '?' + plateQuery + '&from=' + id, draftLabel: 'Plate · every box, instanced',
    details, draw, treatment: treatmentControl,
    pending: () => !DATA && !failed, whenReady: cb => ensure(cb),
    wordAt: turn => (((turn % period) + period) % period).toString(2).padStart(Math.ceil(Math.log2(period)), '0'),
    ...extra,
  };
}
const SRC_KIT = 'SkyWater SKY130 open process kit, sky130_fd_sc_hd (Apache-2.0)';
const CARVE = ' The scrubber is the carving: each mask, in factory order, comes as a point, runs out to a line, sweeps the pattern, and is cut to its height, four turns a mask, none skipped. The control under the figure runs from every drawn box in its layer down to the gallery’s own plain form, places on nested shells.';

export const studies = [
  make('chip-light-and-mask', 'Chip ladder · Light and mask', 16, 13, SRC_KIT + ' · nand2_1 polysilicon',
    'chip=counter&treat=3',
    'A chip is a rock carved by light. Turns 0–7 write the mask of one real cell, a point running out to lines [SCHEMATIC]. Turns 8–15 print one cut through that mask with three lights, 248 nm, 193 nm and 13.5 nm, each drawn to the mask’s own scale beside the 150 nm gate it has to draw [CALCULATED: scalar coherent imaging of the real mask, one cut]. SKY130 is a 130 nm process printed with deep-ultraviolet light; no open kit exists for an EUV factory.',
    drawLight),
  make('chip-layers-on-rock', 'Chip ladder · The layers on the rock', 36, 31, SRC_KIT + ' · inv_1',
    'chip=counter&treat=4',
    'The smallest cell of the kit, an inverter, carved mask by mask in factory order: n-well, diffusion, polysilicon, the two implants, contacts, local interconnect, metal contacts, metal 1. Nine masks, thirty-six turns [REAL LAYOUT: 38 boxes; the order is the kit’s, the four moves per mask are a drawing of exposure and etch].' + CARVE,
    a => cellStudy(a, {cell: 'inv_1', inputs: ['A'], outputs: ['Y']}, {title: 'The layers on the rock', runLine: () => ''}),
    {wordAt: turn => (turn % 36).toString(2).padStart(6, '0')}),
  make('chip-one-transistor', 'Chip ladder · One transistor', 40, 37, SRC_KIT + ' · inv_1, n-transistor',
    'chip=counter&treat=4',
    'Where polysilicon crosses diffusion there is a switch. This is the lower one of the inverter: thirty-six turns carve it, then its gate goes 0, 1, 0, 1 and the channel under the gate opens and closes [REAL LAYOUT; SIMULATED at switch level on the transistors found in that layout]. At the plain end it is two points and the line between them, there or not.',
    a => cellStudy(a, {cell: 'inv_1', inputs: ['A'], outputs: ['Y']}, {
      title: 'One transistor', transistor: true,
      clip: rec => { const f = rec.fets; return [0, Math.max(0, f[5] - 70), rec.box[0], f[5] + f[7] + 70]; },
      runLine: (g, rec, n, v) => 'Gate ' + v[rec.nets.indexOf('A')] + ' · the n-channel ' + (v[rec.nets.indexOf('A')] ? 'conducts: the output is pulled to ground' : 'is open'),
    }),
    {wordAt: turn => turn >= 36 ? String(turn & 1) : (turn % 36).toString(2).padStart(6, '0')}),
  make('chip-one-gate', 'Chip ladder · One gate: flip and carry', 44, 39, SRC_KIT + ' · ha_1, fa_1, maj3_1, xor2_1, nand2_1, dfxtp_1',
    'chip=counter&treat=4',
    'The half adder is the project’s rule as one cell: SUM is the flip, COUT is the carry. Thirty-six turns carve it; eight turns run its inputs through every row [REAL LAYOUT; SIMULATED on its own fourteen transistors]. Click for the full adder, majority, exclusive-or, not-and and the flip-flop. At the plain end a gate is the cube of its inputs with a corner filled where the output is one; the flip of three inputs fills one of the cube’s two tetrahedra.',
    a => cellStudy(a, GATES[gateIndex], {title: 'One gate', runLine: (g, rec, n, v) => g.say + ' · ' + bitsOf(g, rec, v)}),
    {onClick() { gateIndex = (gateIndex + 1) % GATES.length; return true; }, wordAt: turn => turn >= 36 ? ((turn - 36) & 7).toString(2).padStart(3, '0') : (turn % 36).toString(2).padStart(6, '0')}),
  make('chip-counter-carry', 'Chip ladder · Four places: the carry in real cells', 80, 71, SRC_KIT + ' · dao_counter4: four ha_1, four dfrtp_1',
    'chip=counter&treat=4',
    'The rule as a chip: four places, each one half adder and one flip-flop from the kit, 168 transistors, on a die 32 by 22 micrometres. Sixty-four turns carve its sixteen masks; sixteen turns count, and the carry is seen moving through the real shapes in step with kernel.js [REAL LAYOUT for every cell; OPEN FLOW: placed and wired by LibreLane (Yosys, OpenROAD, Magic, KLayout, Netgen), its own DRC and LVS clean; SIMULATED at switch level on the transistors found in the finished layout, equal to kernel.js tick for tick]. When all four places are full the carry goes out: one whole turn counts as one. At the plain end the same four places sit on two nested shells.',
    drawCounter,
    {wordAt: turn => turn >= 64 ? ((turn - 64) & 15).toString(2).padStart(4, '0') : turn.toString(2).padStart(7, '0')}),
  make('chip-cpu-tinyqv', 'Chip ladder · A CPU: TinyQV on the same rock', 64, 30, 'Michael Bell, TinyQV RISC-V SoC, as hardened for Tiny Tapeout 06 (Apache-2.0)',
    'chip=cpu&treat=2',
    'A real, taped-out RISC-V processor on the same process: 10,160 cells, 64,244 transistors, 866,815 drawn boxes, 1,036 flip-flops. Sixty-four turns carve its sixteen masks. Click to go from the whole die to the block around one flip-flop, to a window of whole cells, to the one flip-flop [REAL LAYOUT, one to one; transistors counted where polysilicon crosses diffusion]. The plate draws every box, instanced. Not done here: no program is run on it.',
    a => drawChip(a, 'cpu'),
    {onClick() { depth.cpu = (depth.cpu + 1) % 4; return true; }}),
  make('chip-gpu-tinygpu', 'Chip ladder · A GPU: Tiniest GPU V2 on the same rock', 64, 30, 'Matt Pongsagon, Tiniest GPU V2, as hardened for Tiny Tapeout SKY 25b (Apache-2.0)',
    'chip=gpu&treat=2',
    'A real graphics processor on the same process: 48,026 cells, 265,902 transistors, 3,903,234 drawn boxes, 3,392 flip-flops. Sixty-four turns carve its sixteen masks. Click to go from the whole die to the block around one flip-flop, to a window of whole cells, to the one flip-flop [REAL LAYOUT, one to one; transistors counted where polysilicon crosses diffusion]. The plate draws every box, instanced. Not done here: no frame is rendered on it.',
    a => drawChip(a, 'gpu'),
    {onClick() { depth.gpu = (depth.gpu + 1) % 4; return true; }}),
];
