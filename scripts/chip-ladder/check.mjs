// Checks that the extracted layout does what the cells and the counter are
// supposed to do, by switch-level simulation of its own transistors.
//   node scripts/chip-ladder/check.mjs
import {readFileSync} from 'node:fs';
import {DATA} from '../../public/dao/chip-ladder-data.js';
import {SwitchSim, traceCounter} from '../../public/dao/chip-sim.js';
import {Counter} from '../../public/dao/kernel.js';

let failed = 0;
const ok = (cond, text) => { console.log((cond ? 'ok   ' : 'FAIL ') + text); if (!cond) failed++; };
const bits = (n, k) => Array.from({length: k}, (_, i) => n >> i & 1);

const tables = {
  inv_1: {in: ['A'], out: {Y: ([a]) => 1 - a}},
  nand2_1: {in: ['A', 'B'], out: {Y: ([a, b]) => 1 - (a & b)}},
  xor2_1: {in: ['A', 'B'], out: {X: ([a, b]) => a ^ b}},
  ha_1: {in: ['A', 'B'], out: {SUM: ([a, b]) => a ^ b, COUT: ([a, b]) => a & b}},
  maj3_1: {in: ['A', 'B', 'C'], out: {X: ([a, b, c]) => +(a + b + c >= 2)}},
  fa_1: {in: ['A', 'B', 'CIN'], out: {SUM: ([a, b, c]) => a ^ b ^ c, COUT: ([a, b, c]) => +(a + b + c >= 2)}},
};
for (const [name, t] of Object.entries(tables)) {
  const cell = DATA.cells[name]; let good = true, rows = 0;
  for (let pass = 0; pass < 2; pass++) for (let n = 0; n < 1 << t.in.length; n++) {
    const sim = new SwitchSim(cell), x = bits(pass ? (1 << t.in.length) - 1 - n : n, t.in.length);
    // arrive from a different input each time, so stored charge cannot help
    t.in.forEach((p, i) => sim.force(p, 1 - x[i])); sim.settle();
    t.in.forEach((p, i) => sim.force(p, x[i])); sim.settle();
    for (const [pin, fn] of Object.entries(t.out)) if (sim.read(pin) !== fn(x)) good = false;
    if (sim.conflicts) good = false; rows++;
  }
  ok(good, name + ': truth table from its ' + cell.fets.length / 8 + ' transistors (' + rows + ' rows)');
}
for (const name of ['dfxtp_1', 'dfrtp_1']) {
  const cell = DATA.cells[name], sim = new SwitchSim(cell); let good = true;
  sim.force('CLK', 0); sim.force('D', 0); if (name === 'dfrtp_1') sim.force('RESET_B', 0); sim.settle();
  if (name === 'dfrtp_1') { ok(sim.read('Q') === 0, name + ': reset clears Q'); sim.force('RESET_B', 1); sim.settle(); }
  let q = name === 'dfrtp_1' ? 0 : null;
  for (const d of [1, 1, 0, 1, 0, 0, 1]) {
    sim.force('D', d); sim.settle(); if (q !== null && sim.read('Q') !== q) good = false; // D alone moves nothing
    sim.force('CLK', 1); sim.settle(); q = d; if (sim.read('Q') !== q) good = false;      // the rising edge takes D
    sim.force('D', 1 - d); sim.settle(); if (sim.read('Q') !== q) good = false;           // and holds it
    sim.force('CLK', 0); sim.settle(); if (sim.read('Q') !== q) good = false;
  }
  // A wave in which an island touches both rails is a momentary fight (the new
  // value overpowering the old one). It is counted, resolved to ground for that
  // wave, and settles; the states read above are after settling.
  ok(good, name + ': keeps one bit, takes D on the rising edge (' + cell.fets.length / 8 + ' transistors; ' + sim.conflicts + ' momentary fights while switching)');
}

function checkCounter(c, label) {
  // The counter against the netlist it was wired from.
  const src = readFileSync(new URL('./counter/dao_counter4.v', import.meta.url), 'utf8').replace(/\/\/.*/g, '');
  const want = new Map();
  for (const m of src.matchAll(/sky130_fd_sc_hd__\w+\s+(\w+)\s*\(([^;]*)\);/g))
    for (const p of m[2].matchAll(/\.(\w+)\(\s*([\w\[\]]+)\s*\)/g)) want.set(m[1] + '.' + p[1], p[2]);
  const got = new Map(c.conn.map(([net, k, pin]) => [c.insts[k][0] + '.' + pin, net]));
  const netOf = new Map(); let lvs = want.size === got.size;
  for (const [pin, name] of want) {
    if (!got.has(pin)) { lvs = false; continue; }
    if (!netOf.has(name)) netOf.set(name, got.get(pin)); else if (netOf.get(name) !== got.get(pin)) lvs = false;
  }
  if (new Set(netOf.values()).size !== netOf.size) lvs = false;
  ok(lvs, label + 'the ' + want.size + ' pin connections found in the layout are the ones in dao_counter4.v (' + netOf.size + ' nets, none shorted, none open)');
  const decaps = c.insts.filter(i => i[1].startsWith('decap')).length;
    ok(c.fets.length / 8 === 4 * (14 + 28) + 2 * decaps, label + c.fets.length / 8 + ' devices found = 4 x (ha_1 14 + dfrtp_1 28) = 168 transistors' + (decaps ? ' + 2 x ' + decaps + ' decap capacitors' : ''));
  if (c.checks) ok(Object.values(c.checks).every(n => n === 0), label + Object.keys(c.checks).length + ' width, spacing and enclosure checks on the routing, no violations');
    if (c.flow) ok(c.flow.magic_drc_errors === 0 && c.flow.klayout_drc_errors === 0 && c.flow.lvs_errors === 0, label + 'the flow reports Magic DRC 0, KLayout DRC 0, LVS 0 (its own sign-off, read from metrics.json)');

  // The counter against kernel.js.
  const trace = traceCounter(c, 40), kernel = new Counter(); let same = true, carries = [];
  for (const step of trace.steps) {
    const word = kernel.bits.slice(0, 4).reduce((a, b, i) => a | b << i, 0);
    if (step.count !== word) same = false;
    if (step.carry) carries.push(Number(kernel.value));
    if (step.carry !== +(word === 15)) same = false;
    kernel.next();
  }
  ok(same, label + '40 ticks of the layout equal the low four places of kernel.js, tick for tick (' + trace.conflicts + ' momentary fights)');
  ok(carries.join() === '15,31', label + 'the carry out is high exactly on the turns before a whole turn (' + carries.join(', ') + ')');
  {
    const sim = new SwitchSim(c), p = c.ports;
    sim.force(p.clk, 0); sim.force(p.rst_n, 0); sim.force(p.one, 1); sim.settle(); sim.force(p.rst_n, 1); sim.settle();
    const tick = () => { sim.force(p.clk, 1); sim.settle(); sim.force(p.clk, 0); sim.settle(); };
    const q = () => [0, 1, 2, 3].reduce((a, k) => a | sim.read(p['q[' + k + ']']) << k, 0);
    for (let i = 0; i < 5; i++) tick();
    sim.force(p.one, 0); sim.settle(); for (let i = 0; i < 3; i++) tick();
    ok(q() === 5, label + 'with no One coming in, the count holds (5 stays 5)');
    // two counters in a row: the carry of the first is the One of the second
    const lo = new SwitchSim(c), hi = new SwitchSim(c);
    for (const s of [lo, hi]) { s.force(p.clk, 0); s.force(p.rst_n, 0); s.force(p.one, 0); s.settle(); s.force(p.rst_n, 1); s.settle(); }
    lo.force(p.one, 1); lo.settle();
    const k2 = new Counter(); let chained = true;
    const word = s => [0, 1, 2, 3].reduce((a, k) => a | s.read(p['q[' + k + ']']) << k, 0);
    for (let t = 0; t < 300; t++) {
      hi.force(p.one, lo.read(p.carry)); hi.settle();
      if ((word(hi) << 4 | word(lo)) !== Number(k2.value % 256n)) chained = false;
      for (const s of [lo, hi]) s.force(p.clk, 1);
      lo.settle(); hi.settle();
      for (const s of [lo, hi]) { s.force(p.clk, 0); s.settle(); }
      k2.next();
    }
    ok(chained, label + 'two of them, carry into One, are an eight-place counter for 300 ticks (one whole turn counts as one)');
  }
  return trace;
}
const trace = checkCounter(DATA.counter, 'counter (LibreLane): ');
checkCounter(JSON.parse(readFileSync(new URL('./counter/by-script/record.json', import.meta.url), 'utf8')), 'counter (own script): ');
const waves = trace.steps.map(s => s.waves.length);
console.log('     waves per tick: min ' + Math.min(...waves) + ', max ' + Math.max(...waves) + ' (the longest is the turn 15 -> 0)');
process.exit(failed ? 1 : 0);
