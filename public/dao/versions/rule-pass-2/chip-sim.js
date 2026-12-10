// Kept version "rule, second pass" of public/dao/chip-sim.js, from commit 3ee8c20. Written by scripts/dao-drafts/snapshot.mjs; do not edit.
// Switch-level simulation of extracted layout. A transistor is a switch between
// its two diffusion sides, closed when its gate says so (n: gate high, p: gate
// low). Whatever is joined to the supply through closed switches is 1, to
// ground 0; an island joined to neither keeps its charge. Nothing here knows
// what an adder or a flip-flop is: the layout's transistors do the counting.
export class SwitchSim {
  constructor(design) {
    const n = design.nets.length, f = design.fets, count = f.length / 8;
    this.design = design; this.n = n; this.count = count;
    this.v = new Uint8Array(n); this.forced = new Int8Array(n).fill(-1);
    this.vdd = design.nets.indexOf('VPWR'); this.gnd = design.nets.indexOf('VGND');
    this.type = new Uint8Array(count); this.g = new Int32Array(count); this.s = new Int32Array(count); this.d = new Int32Array(count);
    this.channel = Array.from({length: n}, () => []); this.gated = Array.from({length: n}, () => []);
    // Capacitance stands in as drawn conductor area: a floating island takes
    // the value of its largest member.
    this.cap = new Float64Array(n);
    for (let i = 0; i < count; i++) {
      this.type[i] = f[i * 8]; this.g[i] = f[i * 8 + 1]; this.s[i] = f[i * 8 + 2]; this.d[i] = f[i * 8 + 3];
      this.channel[this.s[i]].push(i); this.channel[this.d[i]].push(i); this.gated[this.g[i]].push(i);
      this.cap[this.g[i]] += f[i * 8 + 6] * f[i * 8 + 7] * 4;
    }
    for (const key of ['diff', 'poly', 'li1', 'met1', 'met2', 'met3', 'met4']) {
      const r = design.L[key]; if (!r) continue;
      for (let i = 0; i < r.length; i += 5) if (r[i + 4] >= 0) this.cap[r[i + 4]] += r[i + 2] * r[i + 3];
    }
    this.v[this.vdd] = 1; this.conflicts = 0;
    this.pending = new Set(); for (let i = 0; i < n; i++) this.pending.add(i);
    this.mark = new Int32Array(n).fill(-1); this.stamp = 0;
  }
  net(name) { const i = this.design.nets.indexOf(name); if (i < 0) throw new Error('No net ' + name); return i; }
  force(name, value) {
    const i = typeof name === 'number' ? name : this.net(name);
    this.forced[i] = value ? 1 : 0; this.pending.add(i);
  }
  on(i) { return this.type[i] ? this.v[this.g[i]] === 0 : this.v[this.g[i]] === 1; }
  // One wave: each pending island is resolved in turn and its change lands at
  // once, so the two halves of a latch cannot flip in the same instant and
  // chase each other. What a change disturbs is left for the next wave.
  // Returns the changes as a flat [net, value, ...] array.
  wave() {
    const changes = [], v = this.v, stack = [], next = new Set();
    for (const start of this.pending) {
      this.stamp++;
      const group = []; let high = false, low = false, best = -1, drive = -1;
      stack.push(start); this.mark[start] = this.stamp;
      while (stack.length) {
        const a = stack.pop(); group.push(a);
        if (a === this.vdd) { high = true; continue; }
        if (a === this.gnd) { low = true; continue; } // the rails join everything; do not walk through them
        if (this.forced[a] >= 0) drive = this.forced[a];
        if (best < 0 || this.cap[a] > this.cap[best]) best = a;
        for (const t of this.channel[a]) {
          if (!this.on(t)) continue;
          const b = this.s[t] === a ? this.d[t] : this.s[t];
          if (this.mark[b] !== this.stamp) { this.mark[b] = this.stamp; stack.push(b); }
        }
      }
      if (high && low) this.conflicts++;
      const value = low ? 0 : high ? 1 : drive >= 0 ? drive : best >= 0 ? v[best] : 0;
      for (const a of group) {
        if (a === this.vdd || a === this.gnd || v[a] === value) continue;
        v[a] = value; changes.push(a, value);
        for (const t of this.gated[a]) { next.add(this.s[t]); next.add(this.d[t]); }
      }
    }
    this.pending = next;
    return changes;
  }
  // Run waves until nothing moves. Returns the list of waves (each a flat
  // [net, value, ...] array), so a drawing can replay the settling in order.
  settle(limit = 200) {
    const waves = [];
    while (this.pending.size) {
      if (waves.length >= limit) throw new Error('Did not settle in ' + limit + ' waves');
      const changes = this.wave(); if (changes.length) waves.push(changes);
    }
    return waves;
  }
  read(name) { return this.v[typeof name === 'number' ? name : this.net(name)]; }
}

// The counter's whole life: reset, then `ticks` clock cycles with the One held
// high. For each tick the trace keeps the state before it and every wave of
// the falling and rising half, so the stage can scrub through the carry.
export function traceCounter(design, ticks = 16) {
  const sim = new SwitchSim(design), p = design.ports;
  // the supply comes on with the reset held, then the reset is let go: every wave is kept, so nothing has to jump
  sim.force(p.clk, 0); sim.force(p.rst_n, 0); sim.force(p.one, 1); const on = sim.settle();
  sim.force(p.rst_n, 1); const go = sim.settle();
  const power = {before: new Uint8Array(design.nets.length), waves: [[sim.vdd, 1], ...on, [p.rst_n, 1], ...go]};
  const q = () => [0, 1, 2, 3].reduce((a, k) => a | sim.read(p['q[' + k + ']']) << k, 0);
  const steps = [];
  for (let t = 0; t < ticks; t++) {
    const before = Uint8Array.from(sim.v), count = q(), carry = sim.read(p.carry);
    sim.force(p.clk, 1); const rise = sim.settle();
    sim.force(p.clk, 0); const fall = sim.settle();
    steps.push({before, count, carry, waves: [[p.clk, 1], ...rise, [p.clk, 0], ...fall], riseWaves: rise.length + 1});
  }
  return {steps, power, final: q(), conflicts: sim.conflicts};
}

// Net values part-way through a tick: `phase` in [0,1) replays the waves.
export function stateAt(trace, turn, phase, out) { return stateOf(trace.steps[turn % trace.steps.length], phase, out); }
export function stateOf(step, phase, out) {
  const v = out || new Uint8Array(step.before.length);
  v.set(step.before);
  const upto = Math.floor(Math.max(0, Math.min(.9999, phase)) * (step.waves.length + 1));
  let last = null;
  for (let w = 0; w < upto && w < step.waves.length; w++) {
    const c = step.waves[w]; for (let i = 0; i < c.length; i += 2) v[c[i]] = c[i + 1];
    last = c;
  }
  // the wave in progress, and how far through it: its changes land box by box
  const at = Math.max(0, Math.min(.9999, phase)) * (step.waves.length + 1);
  return {v, wave: upto, waves: step.waves.length, changed: last, next: step.waves[upto] || null, part: at - upto};
}

// The five treatments. Moving between them never blends two drawings: the stack sinks flat, boxes thin to
// lines, lines draw in to points.
export const TREATMENTS = [
  {key: 'dots', name: 'Dots and lines', note: 'Places as dots on nested shells, carries as lines.'},
  {key: 'routes', name: 'Routes', note: 'The routed wires as lines; the cells drawn in to points.'},
  {key: 'lines', name: 'Lines', note: 'Every conductor as its centre line, every cut as a point.'},
  {key: 'masks', name: 'Masks', note: 'Every drawn shape, flat, as the light prints it.'},
  {key: 'full', name: 'Full stack', note: 'Every drawn shape at its height in the stack.'},
];
