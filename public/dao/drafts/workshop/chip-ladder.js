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
import {SwitchSim, traceCounter, stateAt, stateOf, TREATMENTS} from './chip-sim.js';

export const GRP_CHIP = 'Chip ladder · Light and rock to a counter, a CPU, and a GPU';
const NOTE = 'https://github.com/jdc4444/futuro-studio/blob/main/docs/dao-chip-ladder.md';
const PLATE = '/dao/drafts/chip_ladder_sky130.html';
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
const STEPS = ['point: the light comes', 'lines: each box outlined in turn', 'surface: each box filled in turn', 'volume: cut to its height'];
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
  loading = import('./chip-ladder-data.js').then(m => { DATA = m.DATA; for (const f of waiting) f(); waiting.clear(); })
    .catch(e => { failed = true; console.error(e); });
}
export const chipData = () => DATA;

function inputsTrace(rec, period, inputs) {
  const id = rec.name + '/' + period; if (traces.has(id)) return traces.get(id);
  const sim = new SwitchSim(rec), set = t => inputs.forEach((p, i) => sim.force(p, t >> i & 1)), steps = [];
  set(0); const power = {before: new Uint8Array(rec.nets.length), waves: [[sim.vdd, 1], ...sim.settle()]};   // the supply comes on
  for (let t = 0; t < period; t++) {
    const before = Uint8Array.from(sim.v), first = [];
    inputs.forEach((p, i) => { const a = t >> i & 1, b = (t + 1) % period >> i & 1; if (a !== b) first.push(sim.net(p), b); });
    set((t + 1) % period); const waves = sim.settle();
    steps.push({before, waves: first.length ? [first, ...waves] : waves});
  }
  const trace = {steps, power}; traces.set(id, trace); return trace;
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
// Nothing here fades and nothing arrives whole. u counts turns (with the part
// of the current one). Mask i owns turns 4i..4i+3:
//   point    the light, one point, travels to the mask's first box
//   lines    it outlines every box in turn, edge after edge
//   surface  it fills every box in turn
//   volume   the layer is cut to its height
function layerState(u, i) {
  const local = u - 4 * i;
  if (local <= 0) return null;
  return {come: clamp(local), outline: clamp(local - 1), fill: clamp(local - 2), rise: clamp(local - 3), active: local < 4};
}
function stepName(layers, turn) {
  const i = Math.floor(turn / 4), l = layers[i];
  return l ? l.name + ' · ' + STEPS[turn % 4] + ' · ' + l.verb : '';
}
const layersOf = rec => PROCESS.filter(l => rec.L[l.key]);
const smooth = v => v * v * (3 - 2 * v);

// ── drawing a record of real layout ────────────────────────────────────────
// m maps layout units (5 nm) to the stage. o: {treat, layers, u, values, clip}.
// The treatment never blends two drawings. From 4 to 3 the stack sinks flat;
// from 3 to 2 every box thins to its centre line (and what is not a wire, to
// a point, and is gone); from 2 to 1 the cells' own lines draw in to points;
// from 1 to 0 the routed lines do.
function fit(box, span = [2.7, 1.85], lift = .14) {
  const k = Math.min(span[0] / box[0], span[1] / box[1]);
  return {k, cx: box[0] / 2, cy: box[1] / 2, lift, p(x, y, z = 0) { return [(x - this.cx) * this.k, (y - this.cy) * this.k + this.lift, z * this.k]; }};
}
function fitClip(clip, span = [2.3, 1.7], lift = .12) {
  const m = fit([clip[2] - clip[0], clip[3] - clip[1]], span, lift); m.cx += clip[0]; m.cy += clip[1]; return m;
}
function drawRecord(a, rec, m, o) {
  const t = o.treat, layers = o.layers || layersOf(rec), u = o.u ?? 1e9, values = o.values, clip = o.clip;
  const zs = clamp(t - 3), thin = clamp(t - 2), own = clamp(t - 1), routed = clamp(t), px = m.k * a.scale;
  if (rec.vdd === undefined) rec.vdd = rec.nets.indexOf('VPWR');
  if (!rec.rank) {
    // Each box's turn within its own net: outward from what drives the net. The drivers are the transistors whose
    // channel ends on the net, or the pin for a net that comes in from outside; a box's turn goes by its straight
    // distance from the nearest of them (not by the length of wire between), ties in the order the layout lists them.
    // The two power nets have no one driver: they keep the layout's order.
    const n = rec.nets.length, from = Array.from({length: n}, () => []), boxes = Array.from({length: n}, () => []); rec.rank = {};
    for (let f = 0; f < rec.fets.length; f += 8) { const x = rec.fets[f + 4] + rec.fets[f + 6] / 2, y = rec.fets[f + 5] + rec.fets[f + 7] / 2; for (const t of [rec.fets[f + 2], rec.fets[f + 3]]) if (t >= 0 && !'vg'.includes(rec.roles[t])) from[t].push(x, y); }
    if (rec.portAt) for (const [name, at] of Object.entries(rec.portAt)) { const i = rec.nets.indexOf(name); if (i >= 0 && !from[i].length) from[i].push(at[0], at[1]); }
    for (const l of PROCESS) { const r = rec.L[l.key]; if (!r) continue; rec.rank[l.key] = new Float32Array(r.length / 5);
      for (let i = 0; i < r.length / 5; i++) { const net = r[i * 5 + 4]; if (net < 0) continue; const x = r[i * 5] + r[i * 5 + 2] / 2, y = r[i * 5 + 1] + r[i * 5 + 3] / 2, src = from[net]; let d = boxes[net].length * 1e-3;
        if (src.length) { d = Infinity; for (let s = 0; s < src.length; s += 2) d = Math.min(d, Math.hypot(x - src[s], y - src[s + 1])); d += boxes[net].length * 1e-6; }
        boxes[net].push([d, l.key, i]); } }
    for (const list of boxes) { list.sort((p, q) => p[0] - q[0]); list.forEach(([, key, i], k) => { rec.rank[key][i] = k / list.length; }); }
  }
  let landing = null; if (o.next && values) { landing = new Map(); for (let i = 0; i < o.next.length; i += 2) landing.set(o.next[i], o.next[i + 1]); }
  const part = o.part || 0;
  const powered = Boolean(values && values[rec.vdd]);
  const tone = (net, role, rk) => {
    if (net <= -2) { const f = -2 - net, g = rec.fets[f * 8 + 1]; return powered && (rec.fets[f * 8] ? !values[g] : values[g]) ? .98 : .55; }
    if (net < 0) return .5;
    if (role === 'v') return .4; if (role === 'g') return .25;
    const val = landing && landing.has(net) && rk < part ? landing.get(net) : values && values[net];   // a change lands on one box after another
    return powered && val ? .98 : .5;
  };
  let light = null, last = [0, 0, 0];                     // where the one point of light is, and where it finished the mask before
  layers.forEach((layer, li) => {
    const st = layerState(u, li), arr = rec.L[layer.key];
    if (!st) return;
    if (!arr) { if (st.active) light = last; return; }      // a mask with nothing over this piece of rock: the light waits
    const n = arr.length / 5, z1 = layer.z[1] / 5 * zs, z0 = layer.z[0] / 5 * zs, wire = WIRES.has(layer.key), metal = METAL.has(layer.key) || layer.key === 'mcon';
    const cut = layer.kind === 'cut', lines = layer.kind === 'outline', len = wire || cut ? (metal ? routed : own) : 1;
    const qo = st.outline * n, qf = st.fill * n, zt = z1 * st.rise + li * .02, col = rgba(a, layer.tone, 1);
    const end = [arr[arr.length - 5] + arr[arr.length - 3], arr[arr.length - 4] + arr[arr.length - 2], z1 * st.rise];
    if (st.active) light = st.outline <= 0 ? mix(last, [arr[0], arr[1], 0], smooth(st.come)) : st.fill >= 1 ? end : null;
    last = [end[0], end[1], z1];
    if (len <= 0 || (thin <= 0 && !wire && !cut)) return;
    for (let i = 0, b = 0; i < arr.length; i += 5, b++) {
      if (b >= qo) break;                                    // not reached yet: boxes come in order
      let x = arr[i], y = arr[i + 1], w = arr[i + 2], h = arr[i + 3]; const net = arr[i + 4];
      const fo = b + 1 <= qo ? 1 : qo - b, ff = b + 1 <= qf ? 1 : Math.max(0, qf - b);
      if (st.active && fo < 1) light = fo < .25 ? [x + w * fo * 4, y, 0] : fo < .5 ? [x + w, y + h * (fo - .25) * 4, 0] : fo < .75 ? [x + w - w * (fo - .5) * 4, y + h, 0] : [x, y + h - h * (fo - .75) * 4, 0];
      else if (st.active && st.outline >= 1 && ff > 0 && ff < 1) light = [x + w, y + h * ff, 0];
      if (clip) {
        const xa = Math.max(x, clip[0]), ya = Math.max(y, clip[1]), xb = Math.min(x + w, clip[2]), yb = Math.min(y + h, clip[3]);
        if (xb <= xa || yb <= ya) continue; x = xa; y = ya; w = xb - xa; h = yb - ya;
      }
      // the treatment: thin every box toward its centre line, then draw lines in to points
      if (thin < 1 || len < 1) {
        const cx = x + w / 2, cy = y + h / 2, across = wire ? thin : thin, along = wire ? len : thin;
        if (w >= h) { w *= along; h *= across; } else { h *= along; w *= across; }
        if (cut) { w = Math.max(w, 0); h = Math.max(h, 0); }
        x = cx - w / 2; y = cy - h / 2;
      }
      const role = net >= 0 ? rec.roles[net] : '', lit = layer.kind === 'area' ? .13 : lines ? .4 : tone(net, role, rec.rank[layer.key][b]), c = rgba(a, layer.tone, lit);
      const wpx = w * px, hpx = h * px;
      if (Math.min(wpx, hpx) < 1.1) {
        // too thin to be a surface: a line along it, or a point
        if (cut) { const r = Math.min(1.2, 1.2 * len * 3) * Math.min(1, fo * 2); if (r > .15) a.dot(m.p(x + w / 2, y + h / 2, zt), r, c, true); continue; }
        if (!wire || Math.max(wpx, hpx) < .6) continue;
        const p0 = w >= h ? [x, y + h / 2] : [x + w / 2, y], p1 = w >= h ? [x + w * fo, y + h / 2] : [x + w / 2, y + h * fo];
        a.line(m.p(p0[0], p0[1], zt), m.p(p1[0], p1[1], zt), c, lit > .9 ? 1.5 : 1);
        continue;
      }
      const P = [m.p(x, y, zt), m.p(x + w, y, zt), m.p(x + w, y + h, zt), m.p(x, y + h, zt)];
      if (ff < 1 || lines) {                                 // outlined, edge after edge
        const edges = fo * 4;
        for (let k = 0; k < 4 && k < edges; k++) { const f = Math.min(1, edges - k); a.line(P[k], f >= 1 ? P[(k + 1) & 3] : mix(P[k], P[(k + 1) & 3], f), lines ? rgba(a, layer.tone, .4) : col, .8); }
      }
      if (!lines && ff > 0) {
        a.face(ff >= 1 ? P : [P[0], P[1], m.p(x + w, y + h * ff, zt), m.p(x, y + h * ff, zt)], c);
        if (cut && zs > 0 && st.rise > 0 && ff >= 1) a.line(m.p(x + w / 2, y + h / 2, z0 * st.rise), m.p(x + w / 2, y + h / 2, zt), rgba(a, layer.tone, .5), .8);
      }
    }
  });
  if (!light && o.keepLight) light = last;                  // carved: the light rests where it finished
  if (light && !(clip && (light[0] < clip[0] || light[0] > clip[2] || light[1] < clip[1] || light[1] > clip[3]))) a.dot(m.p(light[0], light[1], light[2] + .5), 3, null, true);
}

// ── the plain form: places on nested shells (after nested-spheres-carry) ───
// places: array of 0/1 (or -1 unknown), low place first. Three places to a
// shell, on x, y, z; shell i has radius 2^i. `count` fills the cube corners of
// each shell the way the gallery's counter does.
const SHELL = .84, SHELL_AT = [0, .16, 0];
function shellRadius(i, shells) { return shells <= 4 ? SHELL * 2 ** (i - (shells - 1)) : .1 + (SHELL - .1) * (i + 1) / shells; }
function tipOf(k, shells) { return add(SHELL_AT, mul(axes[k % 3], shellRadius(Math.floor(k / 3), shells))); }
// `grow` runs from 0 (nothing) to 1 (whole): rings are drawn round, lines
// drawn out, dots swell. Nothing is ever shown fainter instead.
const gline = (a, p, q, col, wd, g) => { if (g > .004) a.line(p, g >= 1 ? q : mix(p, q, g), col, wd); };
const gdot = (a, p, r, col, filled, g) => { if (g > .004) a.dot(p, r * Math.min(1, g), col, filled); };
export function drawShells(a, places, o = {}) {
  const P = places.length, S = Math.max(1, Math.ceil(P / 3)), g = clamp(o.grow ?? 1), small = S > 4, c0 = o.centre || SHELL_AT;
  if (g <= .004) return;
  const at = p => add(p, c0), dotR = small ? Math.max(1.1, Math.min(2.4, a.scale * .006)) : Math.max(3.8, Math.min(8, a.scale * .027));
  if (!small) for (let k = 0; k < 3; k++) { const r = shellRadius(0, S) / Math.sqrt(3); gline(a, at(mul(axes[k], -r)), at(mul(axes[k], r)), rgba(a, gold, .8), 1, g); }
  const arc = (r, plane, tone, wd, segs) => {
    const upto = segs * g;
    for (let j = 0; j < upto; j++) {
      const f = Math.min(1, upto - j), u0 = 2 * Math.PI * j / segs, u1 = 2 * Math.PI * (j + f) / segs;
      const pt = u => plane ? at([r * Math.cos(u), 0, r * Math.sin(u)]) : at([r * Math.cos(u), r * Math.sin(u), 0]);
      a.line(pt(u0), pt(u1), tone, wd);
    }
  };
  for (let i = 0; i < S; i++) {
    const r = shellRadius(i, S), tone = [gray, blue, gold][i % 3];
    if (small) { if (i % Math.ceil(S / 90) === 0 || i === S - 1) { if (g >= 1) a.ring(c0, r, rgba(a, tone, .3), .8); else arc(r, 0, rgba(a, tone, .3), .8, 20); } continue; }
    if (g >= 1) a.ring(c0, r, rgba(a, tone, .75), .8); else arc(r, 0, rgba(a, tone, .75), .8, 48);
    arc(r, 1, rgba(a, tone, .55), .8, 40);
    if (o.count !== undefined) {
      const unit = Math.floor(o.count / 8 ** i), n = unit ? 1 + (unit - 1) % 8 : 0, pts = [];
      for (let c = 0; c < n; c++) {
        const p = at(mul(cube[c], r / Math.sqrt(3))); pts.push(p);
        for (let d = 0; d < c; d++) if (a.hamming(c, d) === 2) gline(a, pts[d], p, rgba(a, tone, .8), 1.1, g);
        gdot(a, p, c === n - 1 ? 5 : 2.8, rgba(a, tone, 1), true, g);
      }
    }
  }
  if (o.skipPlaces) return;
  for (let k = 0; k < P; k++) gdot(a, add(tipOf(k, S), add(c0, mul(SHELL_AT, -1))), dotR, rgba(a, [gray, blue, gold][Math.floor(k / 3) % 3], 1), places[k] === 1, g);
  if (o.count === 0 && !small) gdot(a, c0, 4, null, false, g);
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
  const mask = {...cell, L: {diff: cell.L.diff, poly: cell.L.poly}};
  // turns 0-7: the two masks are written box by box, by one point of light
  drawRecord(a, mask, m, {treat: t, layers: [PROCESS[1], PROCESS[3]], u: Math.min(u, 8), keepLight: true});
  // turns 8-15: three lights print one cut through the polysilicon; the cut is drawn across first
  const across = clamp(u - 8), shown = clamp((u - 9) / 6), x0 = .12, wPlot = 1.18, N = img.mask.length;
  gline(a, m.p(0, img.cutY), m.p(cell.box[0], img.cutY), ink(a, .45), .8, across);
  LIGHTS.forEach((L, row) => {
    const base = .84 - row * .55, hgt = .34, curve = img.curves[row], n = shown * (N - 1), len = wPlot * L.nm / (cell.box[0] * 5);
    // the wavelength itself, to the same scale as the mask beside it: it is there from the first turn
    a.line([x0, base + hgt + .07, 0], [x0 + len, base + hgt + .07, 0], rgba(a, L.tone, 1), 2);
    a.dot([x0, base + hgt + .07, 0], 2.2, rgba(a, L.tone, 1), true); a.dot([x0 + len, base + hgt + .07, 0], 2.2, rgba(a, L.tone, 1), true);
    a.label([x0 + wPlot * .72, base + hgt + .07, 0], L.nm + ' nm · NA ' + L.na);
    gline(a, [x0, base, 0], [x0 + wPlot, base, 0], ink(a, .3), .7, across);
    for (let s = 0; s < n; s += 2) {
      const e = Math.min(N - 1, s + 2, n), f = e - s;
      if (img.mask[s] === 0) a.line([x0 + wPlot * s / N, base - .03, 0], [x0 + wPlot * e / N, base - .03, 0], rgba(a, PROCESS[3].tone, .9), 2);
      a.line([x0 + wPlot * s / N, base + hgt * Math.min(1.3, curve[s]), 0], [x0 + wPlot * e / N, base + hgt * Math.min(1.3, curve[Math.floor(s)] + (curve[Math.min(N - 1, Math.ceil(e))] - curve[Math.floor(s)]) * Math.min(1, f / 2)), 0], rgba(a, L.tone, .95), 1.3);
    }
  });
  const gate = wPlot * 150 / (cell.box[0] * 5);
  a.line([x0, -.6, 0], [x0 + gate, -.6, 0], rgba(a, PROCESS[3].tone, 1), 2); a.label([x0 + wPlot * .72, -.6, 0], '150 nm · the gate');
  a.caption((u < 8 ? 'Writing the masks of nand2_1, one box after another, with one point of light: ' + stepName([PROCESS[1], PROCESS[3]], Math.min(7, a.turn)) + ' ' + marks.layout + ' ' + marks.schematic
    : 'One cut through the polysilicon mask ' + marks.layout + ', printed by three lights ' + marks.calc)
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
function drawCellShells(a, g, rec, n, values, grow) {
  // The gate as the gallery draws a rule: the cube of its inputs, a corner
  // filled where the output is one. For a flip of three that is a tetrahedron.
  const rows = truth(rec, g.inputs, g.outputs), k = g.inputs.length, r = .6, pts = [], up = p => add(p, SHELL_AT);
  if (g.cell === 'dfxtp_1') return drawShells(a, [values ? values[rec.nets.indexOf('Q')] : 0], {grow, count: values && values[rec.nets.indexOf('Q')] ? 1 : 0});
  for (let c = 0; c < 1 << k; c++) {
    const p = up(k === 3 ? mul(cube[c], r) : [cube[c][0] * r, cube[c][1] * r, 0]); pts.push(p);
    for (let d = 0; d < c; d++) {
      const h = a.hamming(c, d);
      if (h === 1) gline(a, pts[d], p, rgba(a, gray, .5), .7, grow);
      else if (h === 2 && rows[c][0] && rows[d][0]) gline(a, pts[d], p, rgba(a, blue, .95), 1.3, grow);
    }
  }
  pts.forEach((p, c) => {
    gdot(a, p, c === n ? 6.5 : 3.6, rgba(a, rows[c][0] ? blue : gray, 1), Boolean(rows[c][0]), grow);
    if (rows[c][1] && grow > .004) a.ring(p, 9 / a.scale * grow, rgba(a, gold, 1), c === n ? 2.2 : 1.3);
  });
  for (let i = 0; i < k; i++) a.label(up(mul(axes[i], r * 1.32)), g.inputs[i], grow);
}
// After the carving, one turn brings the supply on, then the inputs run through every row.
function cellStudy(a, g, o) {
  if (!DATA) return wait(a, o.title);
  const rec = DATA.cells[g.cell], layers = layersOf(rec), build = layers.length * 4, t = treatment, grow = clamp(1 - t);
  const act = a.turn - build, running = act >= 0 && !o.carveOnly, u = running ? 1e9 : a.turn + a.phase;
  const period = 1 << g.inputs.length, trace = inputsTrace(rec, period, g.inputs);
  let values = null, n = -1, s = null;
  if (running) { s = act === 0 ? stateOf(trace.power, a.phase) : stateAt(trace, (act - 1) % period, a.phase); values = s.v; n = act === 0 ? 0 : (act - 1) % period; }
  const clip = o.clip ? o.clip(rec) : null, m = clip ? fitClip(clip) : fit(rec.box, [2.4, 1.6]);
  drawRecord(a, rec, m, {treat: t, layers, u, values, clip, next: s && s.next, part: s && s.part, keepLight: true});
  if (grow > .004 && !running) drawShells(a, [], {grow, count: a.turn, skipPlaces: true});
  else if (grow > .004) {
    if (o.transistor) {
      // one switch: two points, and the line between them when the gate says so
      const on = values && values[rec.vdd] ? (rec.fets[0] ? !values[rec.fets[1]] : !!values[rec.fets[1]]) : false;
      gdot(a, [-.6, 0, 0], 6, rgba(a, gray, 1), true, grow); gdot(a, [.6, 0, 0], 6, rgba(a, gray, 1), on, grow);
      if (on) gline(a, [-.6, 0, 0], [.6, 0, 0], rgba(a, gold, 1), 2, grow);
      gdot(a, [0, .5, 0], 5, rgba(a, blue, 1), Boolean(values && values[rec.fets[1]]), grow);
    } else drawCellShells(a, g, rec, n, values, grow);
  }
  const fets = rec.fets.length / 8;
  a.caption((running
    ? (act === 0 ? 'The supply comes on, and the cell settles, one wave after another.' : o.runLine(g, rec, n, values)) + ' ' + marks.sim
    : 'Carving ' + g.cell + ' · step ' + (Math.min(a.turn, build - 1) + 1) + ' of ' + build + ' · ' + stepName(layers, Math.min(a.turn, build - 1)) + ' ' + marks.schematic)
    + '\n' + treatLine() + ' · ' + rec.shapes + ' boxes, ' + fets + ' transistors of sky130_fd_sc_hd__' + g.cell + ' ' + marks.layout);
}
const bitsOf = (g, rec, v) => g.inputs.map(p => p + '=' + v[rec.nets.indexOf(p)]).join(' ') + ' → ' + g.outputs.map(p => p + '=' + v[rec.nets.indexOf(p)]).join(' ');

// 5 · the counter ────────────────────────────────────────────────────────────
function drawCounter(a) {
  if (!DATA) return wait(a, 'Four places');
  const rec = DATA.counter, layers = layersOf(rec), build = layers.length * 4, t = treatment;
  const act = a.turn - build, running = act >= 0, u = running ? 1e9 : a.turn + a.phase, tick = (act - 1) & 15;
  const trace = counterTrace(), m = fit(rec.box, [2.9, 2.0]);
  let values = null, s = null;
  if (running) { s = act === 0 ? stateOf(trace.power, a.phase) : stateAt(trace, tick, a.phase); values = s.v; }
  const P = rec.ports, q = k => values ? values[P['q[' + k + ']']] : 0;
  const count = running ? q(0) | q(1) << 1 | q(2) << 2 | q(3) << 3 : 0;
  drawRecord(a, rec, m, {treat: t, layers, u, values, next: s && s.next, part: s && s.part, keepLight: true});
  // the places: they swell out of their flip-flops as the layout thins to lines, then travel to their axes on the shells
  const out = clamp(2 - t), move = clamp(t), shells = clamp(1 - t);
  const ff = k => rec.insts.find(i => i[0] === 'place' + k + '_ff'), home = k => { const i = ff(k); return m.p(i[2] + i[4] / 2, i[3] + i[5] / 2); };
  const carries = [P.one, rec.nets.indexOf('place0_ha.COUT'), rec.nets.indexOf('place1_ha.COUT'), rec.nets.indexOf('place2_ha.COUT'), P.carry];
  drawShells(a, [q(0), q(1), q(2), q(3)], {grow: shells, count: running ? count : a.turn, skipPlaces: true});
  if (out > .004) {
    const pos = k => mix(tipOf(k, 2), home(k), move), dotR = Math.max(3.8, Math.min(8, a.scale * .027));
    // the carries: the One comes in and is handed from place to place
    const chain = [mix(SHELL_AT, m.p(rec.portAt.one[0], rec.portAt.one[1]), move), pos(0), pos(1), pos(2), pos(3), mix(tipOf(4, 2), m.p(rec.portAt.carry[0], rec.portAt.carry[1]), move)];
    for (let k = 0; k < 5; k++) { const on = values && values[rec.vdd] ? values[carries[k]] : 0; gline(a, chain[k], chain[k + 1], on ? rgba(a, gold, 1) : ink(a, .3), on ? 2 : .8, out); }
    for (let k = 0; k < 4; k++) gdot(a, pos(k), dotR, rgba(a, [gray, blue][k / 3 | 0], 1), Boolean(q(k)), out);
    gdot(a, chain[5], dotR * .7, rgba(a, gold, 1), Boolean(values && values[P.carry]), out);
    for (let k = 0; k < 4; k++) a.label(add(pos(k), [0, -.1, 0]), '2' + '⁰¹²³'[k], shells);
  }
  const word = [3, 2, 1, 0].map(q).join('');
  a.caption((running
    ? (act === 0 ? 'The supply comes on and the reset is let go: the four places settle to 0000, wave ' + s.wave + ' of ' + s.waves + '.'
      : 'Count ' + word + (word === '1111' && values[P.carry] ? ' · every place full: the carry goes out, one whole turn counts as one' : '') + ' · wave ' + s.wave + ' of ' + s.waves) + ' ' + marks.sim
    : 'Carving the counter · step ' + (a.turn + 1) + ' of ' + build + ' · ' + stepName(layers, a.turn) + ' ' + marks.schematic)
    + '\n' + treatLine() + ' · 168 transistors in 8 cells, ' + rec.shapes + ' boxes ' + marks.layout + ' · placed and wired by LibreLane, DRC and LVS clean ' + marks.flow);
}

// 6, 7 · the chips ───────────────────────────────────────────────────────────
// One continuous way down: the stage's own zoom (pinch, or the wheel) carries
// the view from the whole die to one flip-flop. Nothing is swapped: a place is
// a dot until its outline is bigger than the dot, a cell is drawn once it is
// big enough to see, and its boxes come out of it the same way.
function drawChip(a, key) {
  if (!DATA) return wait(a, key === 'cpu' ? 'TinyQV' : 'Tiniest GPU V2');
  const chip = DATA[key], rec = chip.window, t = treatment, u = a.turn + a.phase, layerIndex = Math.floor(a.turn / 4), layer = PROCESS[layerIndex];
  const W = chip.die[0], H = chip.die[1], focus = rec.insts[rec.focus], fx = chip.windowAt[0] + focus[2] + focus[4] / 2, fy = chip.windowAt[1] + focus[3] + focus[5] / 2;
  // how far in: the stage zooms 1 to 3.2; that span is stretched to reach from the die to the one cell
  const base = typeof innerWidth === 'number' ? Math.min(innerWidth * .345, innerHeight * .33) : a.scale, z0 = a.scale / base, z = z0 > .44 && z0 < 3.3 ? z0 : 1;
  const reach = W / (focus[4] * 1.6), E = Math.max(.45, z >= 1 ? reach ** (Math.log(z) / Math.log(3.2)) : z), extra = E / z, s = 1 - 1 / Math.max(1, E);
  const k = 2.6 / W * extra, cx = W / 2 + (fx - W / 2) * s, cy = H / 2 + (fy - H / 2) * s, px = k * a.scale;
  const m = {k, cx, cy, lift: .14, p(x, y, zz = 0) { return [(x - cx) * k, (y - cy) * k + .14, zz * k]; }};
  const seen = (x, y, pad = 0) => Math.abs((x - cx) * k) < 1.6 + pad * k && Math.abs((y - cy) * k) < 1.25 + pad * k;
  const grow = clamp(1 - t), lay = clamp(t);
  const nPlaces = chip.places.length / 2;
  drawShells(a, new Array(nPlaces).fill(-1), {grow});
  if (lay > .004) {
    const c = [m.p(0, 0), m.p(W, 0), m.p(W, H), m.p(0, H)];
    for (let i = 0; i < 4; i++) gline(a, c[i], c[(i + 1) & 3], ink(a, .7), 1, lay);
    // the carving of the whole die: the masks come one after another; within one, the cells come in order across the die
    const st = k2 => layerState(u, k2), order = (x, y) => (x / W * .98 + y / H * .02);
    const polyAt = st(3) ? st(3).outline : 0, wiredAt = st(7) ? st(7).fill : 0;
    const r = Math.max(.7, Math.min(1.7, a.scale * .004)) * lay, tones = [null, blue, gold, gray, '#4cc7b8', '#c79a55'];
    const wpx = 1840 * px;                                       // a flip-flop's width on the screen
    // every flip-flop of the die: a dot once its gates are outlined, filled once it is wired; an outline once that is bigger than the dot
    // one after another across the die, never a column at once: each swells as its gates are outlined, and its filling swells as it is wired
    if (!chip.placeTurn) for (const [list, name] of [[chip.places, 'placeTurn'], [chip.carries, 'carryTurn']]) {
      const idx = Array.from({length: list.length / 2}, (_, i) => i).sort((p, q) => list[p * 2] - list[q * 2] || list[p * 2 + 1] - list[q * 2 + 1]), turnOf = chip[name] = new Float32Array(idx.length);
      idx.forEach((i, k) => { turnOf[i] = k; });
    }
    for (const [list, turnOf, tone, size] of [[chip.places, chip.placeTurn, blue, 1], [chip.carries, chip.carryTurn, gold, clamp(t - 1)]]) {
      if (size <= .004) continue;
      const count = turnOf.length;
      for (let i = 0; i < count; i++) {
        const g = clamp(polyAt * count - turnOf[i]); if (g <= .004) continue;
        const x = list[i * 2] * 200, y = list[i * 2 + 1] * 200; if (!seen(x, y)) continue;
        const p = m.p(x, y), full = clamp(wiredAt * count - turnOf[i]);
        a.dot(p, r * size * g, rgba(a, tone, 1), false); if (full > .004) a.dot([p[0], p[1], p[2] + .0005], r * size * full, rgba(a, tone, 1), true);
      }
    }
    // the cells round the chosen flip-flop, once they are big enough to see
    const near = chip.near;
    const cellsIn = clamp((wpx - 5) / 6);                        // the cells round the flip-flop draw themselves in as they come into reach
    if (cellsIn > 0) for (let i = 0; i < near.length; i += 5) {
      const x = near[i], y = near[i + 1], w = near[i + 2], h = near[i + 3], kind = near[i + 4];
      if (!seen(x + w / 2, y + h / 2, w) || order(x + w / 2, y + h / 2) >= polyAt || kind === 0) continue;
      const q = [m.p(x, y), m.p(x + w, y), m.p(x + w, y + h), m.p(x, y + h)];
      for (let e = 0; e < 4; e++) gline(a, q[e], q[(e + 1) & 3], rgba(a, tones[kind] || gray, kind === 1 ? 1 : .6), kind === 1 ? 1.1 : .7, cellsIn);
    }
    // the window of whole cells, in every box, once a box is big enough to see
    const boxesIn = clamp((120 * px - 1.2) / 2.4);               // and their boxes the same way: points, lines, then surfaces
    if (boxesIn > 0) {
      const layers = PROCESS.map(l => rec.L[l.key] ? l : {...l, key: '-'});
      const mw = {k, cx: cx - chip.windowAt[0], cy: cy - chip.windowAt[1], lift: .14, p: m.p};
      mw.p = (x, y, zz = 0) => [(x + chip.windowAt[0] - cx) * k, (y + chip.windowAt[1] - cy) * k + .14, zz * k];
      drawRecord(a, rec, mw, {treat: t * boxesIn, layers, u, keepLight: true});
    }
  }
  const cnt = chip.counts, across = (2.6 / k / 200);
  a.caption(chip.title + ' · ' + (across >= 10 ? across.toFixed(0) : across.toFixed(1)) + ' µm across · pinch to go down to one flip-flop · step ' + (a.turn + 1) + ' of 64 · ' + (layer ? layer.name + ' · ' + STEPS[a.turn % 4] : '') + ' ' + marks.schematic
    + '\n' + treatLine() + ' · ' + cnt.instances.toLocaleString('en') + ' cells, ' + cnt.transistors.toLocaleString('en') + ' transistors, ' + cnt.boxes.toLocaleString('en') + ' boxes, ' + nPlaces.toLocaleString('en') + ' places ' + marks.layout);
}

// ── catalog ────────────────────────────────────────────────────────────────
function make(id, title, period, previewTurn, source, plateQuery, details, draw, extra = {}) {
  return {
    id, title, group: GRP_CHIP, period, previewTurn, turnMs: 900, day: 10, style: '3d', profile: 'chip',
    source, sourceUrl: NOTE,
    draftUrl: PLATE + '?' + plateQuery + '&from=' + id, draftLabel: 'Plate · every box, instanced',
    details, draw, treatment: treatmentControl, stopOnLast: true, noWrap: true, animateStep: true, typed: true,
    pending: () => !DATA && !failed, whenReady: cb => ensure(cb),
    wordAt: turn => (((turn % period) + period) % period).toString(2).padStart(Math.ceil(Math.log2(period)), '0'),
    ...extra,
  };
}
const SRC_KIT = 'SkyWater SKY130 open process kit, sky130_fd_sc_hd (Apache-2.0)';
const CARVE = ' The scrubber is the carving, and nothing in it fades or jumps: one point of light comes to each mask in factory order, outlines its boxes one after another, fills them one after another, and the layer is cut to its height; four turns a mask, none skipped. The control under the figure runs from every drawn box in its layer down to the gallery’s own plain form, places on nested shells.';

export const studies = [
  make('chip-light-and-mask', 'Chip ladder · Light and mask', 16, 13, SRC_KIT + ' · nand2_1 polysilicon',
    'chip=counter&treat=3',
    'A chip is a rock carved by light. Turns 0–7 write the mask of one real cell, a point running out to lines [SCHEMATIC]. Turns 8–15 print one cut through that mask with three lights, 248 nm, 193 nm and 13.5 nm, each drawn to the mask’s own scale beside the 150 nm gate it has to draw [CALCULATED: scalar coherent imaging of the real mask, one cut]. SKY130 is a 130 nm process printed with deep-ultraviolet light; no open kit exists for an EUV factory.',
    drawLight),
  make('chip-layers-on-rock', 'Chip ladder · The layers on the rock', 36, 31, SRC_KIT + ' · inv_1',
    'chip=counter&treat=4',
    'The smallest cell of the kit, an inverter, carved mask by mask in factory order: n-well, diffusion, polysilicon, the two implants, contacts, local interconnect, metal contacts, metal 1. Nine masks, thirty-six turns [REAL LAYOUT: 38 boxes; the order is the kit’s, the four moves per mask are a drawing of exposure and etch].' + CARVE,
    a => cellStudy(a, {cell: 'inv_1', inputs: ['A'], outputs: ['Y']}, {title: 'The layers on the rock', carveOnly: true, runLine: () => ''}),
    {wordAt: turn => (turn % 36).toString(2).padStart(6, '0')}),
  make('chip-one-transistor', 'Chip ladder · One transistor', 41, 38, SRC_KIT + ' · inv_1, n-transistor',
    'chip=counter&treat=4',
    'Where polysilicon crosses diffusion there is a switch. This is the lower one of the inverter: thirty-six turns carve it, then its gate goes 0, 1, 0, 1 and the channel under the gate opens and closes [REAL LAYOUT; SIMULATED at switch level on the transistors found in that layout]. At the plain end it is two points and the line between them, there or not.',
    a => cellStudy(a, {cell: 'inv_1', inputs: ['A'], outputs: ['Y']}, {
      title: 'One transistor', transistor: true,
      clip: rec => { const f = rec.fets; return [0, Math.max(0, f[5] - 70), rec.box[0], f[5] + f[7] + 70]; },
      runLine: (g, rec, n, v) => 'Gate ' + v[rec.nets.indexOf('A')] + ' · the n-channel ' + (v[rec.nets.indexOf('A')] ? 'conducts: the output is pulled to ground' : 'is open'),
    }),
    {wordAt: turn => turn >= 37 ? String((turn - 37) & 1) : (turn % 37).toString(2).padStart(6, '0')}),
  make('chip-one-gate', 'Chip ladder · One gate: flip and carry', 45, 40, SRC_KIT + ' · ha_1, fa_1, maj3_1, xor2_1, nand2_1, dfxtp_1',
    'chip=counter&treat=4',
    'The half adder is the project’s rule as one cell: SUM is the flip, COUT is the carry. Thirty-six turns carve it; eight turns run its inputs through every row [REAL LAYOUT; SIMULATED on its own fourteen transistors]. Click for the full adder, majority, exclusive-or, not-and and the flip-flop. At the plain end a gate is the cube of its inputs with a corner filled where the output is one; the flip of three inputs fills one of the cube’s two tetrahedra.',
    a => cellStudy(a, GATES[gateIndex], {title: 'One gate', runLine: (g, rec, n, v) => g.say + ' · ' + bitsOf(g, rec, v)}),
    {onClick() { gateIndex = (gateIndex + 1) % GATES.length; return true; }, wordAt: turn => turn >= 37 ? ((turn - 37) & 7).toString(2).padStart(3, '0') : (turn % 37).toString(2).padStart(6, '0')}),
  make('chip-counter-carry', 'Chip ladder · Four places: the carry in real cells', 81, 72, SRC_KIT + ' · dao_counter4: four ha_1, four dfrtp_1',
    'chip=counter&treat=4',
    'The rule as a chip: four places, each one half adder and one flip-flop from the kit, 168 transistors, on a die 32 by 22 micrometres. Sixty-four turns carve its sixteen masks, each box in turn; one turn brings the supply on; sixteen turns count, and the carry is seen moving through the real shapes in step with kernel.js [REAL LAYOUT for every cell; OPEN FLOW: placed and wired by LibreLane (Yosys, OpenROAD, Magic, KLayout, Netgen), its own DRC and LVS clean; SIMULATED at switch level on the transistors found in the finished layout, equal to kernel.js tick for tick]. When all four places are full the carry goes out: one whole turn counts as one. At the plain end the same four places sit on two nested shells.',
    drawCounter,
    {wordAt: turn => turn >= 65 ? ((turn - 65) & 15).toString(2).padStart(4, '0') : turn.toString(2).padStart(7, '0')}),
  make('chip-cpu-tinyqv', 'Chip ladder · A CPU: TinyQV on the same rock', 64, 30, 'Michael Bell, TinyQV RISC-V SoC, as hardened for Tiny Tapeout 06 (Apache-2.0)',
    'chip=cpu&treat=2',
    'A real, taped-out RISC-V processor on the same process: 10,160 cells, 64,244 transistors, 866,815 drawn boxes, 1,036 flip-flops. Sixty-four turns carve its sixteen masks. Pinch (or hold control and scroll) to go, without a break, from the whole die down to one flip-flop [REAL LAYOUT, one to one; transistors counted where polysilicon crosses diffusion]. The plate draws every box, instanced. Not done here: no program is run on it.',
    a => drawChip(a, 'cpu'),
    {}),
  make('chip-gpu-tinygpu', 'Chip ladder · A GPU: Tiniest GPU V2 on the same rock', 64, 30, 'Matt Pongsagon, Tiniest GPU V2, as hardened for Tiny Tapeout SKY 25b (Apache-2.0)',
    'chip=gpu&treat=2',
    'A real graphics processor on the same process: 48,026 cells, 265,902 transistors, 3,903,234 drawn boxes, 3,392 flip-flops. Sixty-four turns carve its sixteen masks. Pinch (or hold control and scroll) to go, without a break, from the whole die down to one flip-flop [REAL LAYOUT, one to one; transistors counted where polysilicon crosses diffusion]. The plate draws every box, instanced. Not done here: no frame is rendered on it.',
    a => drawChip(a, 'gpu'),
    {}),
];
