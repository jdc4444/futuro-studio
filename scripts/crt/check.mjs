import assert from 'node:assert/strict';
import { Chassis, modes, sweep, routes } from '../../public/dao/crt/circuit.js';
import {
  parts,
  boards,
  resistance,
  headers,
} from '../../public/dao/crt/boards.js';
import { traces } from '../../public/dao/crt/traces.js';
import { ladder as k, voltageNodes } from '../../public/dao/crt/amplifier.js';
import { readFileSync } from 'node:fs';
assert.equal(boards.flat().length, Object.keys(parts).length);
for (const key of Object.values(routes)
  .flat()
  .filter((k) => k.startsWith('main.') || k.startsWith('neck.')))
  assert.ok(parts[key], key);
assert.equal(Object.keys(parts).length, 314);
assert.equal(resistance('4k7'), 4700);
assert.equal(resistance('2k74'), 2740);
assert.equal(resistance('68'), 68);
assert.equal(resistance(''), null);
for (const [name, pins] of Object.entries(headers))
  assert.equal(+parts['main.' + name].value, pins.length);
assert.equal(traces.flat().length, 450);
assert.deepEqual(routes.horizontal.slice(-3), ['Q1', 'DY01.H', 'Q4']);
assert.deepEqual(routes.vertical.slice(-3), ['Q3', 'DY01.V', 'Q5']);
assert.equal(parts['main.R533'].value, '4k7');
assert.equal(parts['main.R531'].value, '33');
for (const [j, b] of boards.entries())
  for (const { x, y, id } of b)
    assert.ok(
      j
        ? x >= 180 && x <= 690 && y > 153 && y < 618
        : x >= 156 && x < 1442 && y >= 131 && y < 1157,
      id,
    );
assert.ok(traces[0].length > 390 && traces[1].length >= 45);
assert.ok(parts['neck.X102'] !== parts['main.X102']);
// Independent KCL residuals, including transistor base current.
for (const [i, n] of voltageNodes.entries()) {
  const ib = n.base - 0.635 > 0 ? (n.base - 0.635) / ((k.beta + 1) * 1068) : 0;
  const err1 = (12 - n.base) / 120000 + ((4 * i) / 255 - n.base) / 4700 - ib;
  const err2 =
    (12 - n.collector) / 1500 - (n.collector - n.follower) / 680 - k.beta * ib;
  assert.ok(Math.abs(err1) < 1e-13 && Math.abs(err2) < 1e-13);
  if (i) assert.ok(n.send <= voltageNodes[i - 1].send + 1e-7);
}
function run(c, raw, t = 0, force = true) {
  c.state(1 / 60);
  c.process(raw, t, 1 / 60, force);
  return c.pixels;
}
const c = new Chassis(),
  m = c.m;
assert.equal(m.lineHz, 16000);
assert.equal(m.total / m.lineHz, 0.0165);
assert.equal(sweep(m, 0.1 / m.lineHz, c.controls).blank, false);
assert.equal(sweep(m, 0.9 / m.lineHz, c.controls).blank, true);
assert.equal(sweep(m, 239 / m.lineHz, c.controls).blank, true);
const input = new Uint8Array(m.w * m.h * 4),
  idx = (m.w * 112 + 144) * 4;
input[idx] = 255;
let pix = run(c, input);
assert.ok(
  pix[idx] > 190 &&
    pix[idx + 1] === 0 &&
    pix[idx + 2] === 0 &&
    pix[idx - 4] === 0,
);
const peak = pix[idx];
input[idx] = 0;
input[idx + 4] = 255;
pix = run(c, input);
assert.equal(pix[idx + 4], peak);
assert.equal(pix[idx], 0);
input.fill(255);
for (let [j, name] of ['red', 'green', 'blue'].entries()) {
  c.controls.open.add(name);
  pix = run(c, input);
  assert.equal(pix[idx + j], 0);
  assert.ok(pix[idx + ((j + 1) % 3)] > 220);
  c.controls.open.clear();
}
for (const [j, key] of ['redCut', 'greenCut', 'blueCut'].entries()) {
  const a = new Chassis();
  a.controls[key] = 4900;
  const pix = run(a, input);
  assert.ok(pix[idx + j] < 205 && pix[idx + ((j + 1) % 3)] > 235);
}
for (const name of [
  'output',
  'ground',
  'mains',
  'lens',
  'heater',
  'vertical',
  'horizontal',
  'anode',
]) {
  const a = new Chassis();
  a.controls.open.add(name);
  const p = run(a, input);
  assert.equal(p[idx], 0, name);
}
let test = new Chassis();
test.controls.b1 = 145;
test.state(1);
assert.ok(test.trip);
test.controls.b1 = 120;
test.state(1);
assert.ok(test.trip);
test.controls.power = false;
test.state(1);
assert.equal(test.trip, false);
test.controls.power = true;
test.state(5);
assert.ok(test.hv > 22500 && test.hv < 25500);
for (const m of modes) {
  const a = new Chassis();
  a.setMode(m.id);
  const all = new Uint8Array(m.w * m.h * 4);
  all.fill(255);
  run(a, all);
  assert.ok(a.load > 0.26);
  if (m.fields === 2) {
    all.fill(0);
    const p = run(a, all, 1.1 / m.hz, false);
    assert.ok(p[200] > 230 && p[m.w * 4 + 200] < 15, 'alternating field');
  }
}
const html = readFileSync(
  new URL('../../public/dao/crt/index.html', import.meta.url),
  'utf8',
);
assert.ok(!html.includes('<video') && !html.includes('src="https://'));
console.log(
  'Passed · 314 placements · 450 contours · 256 KCL samples · RGB isolation · blanking · load and trip · 8 scan modes',
);
