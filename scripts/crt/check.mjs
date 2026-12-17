import assert from 'node:assert/strict';
import { Chassis, modes, sweep, routes } from '../../public/dao/crt/circuit.js';
import {
  parts,
  boards,
  resistance,
  headers,
} from '../../public/dao/crt/boards.js';
import { traces } from '../../public/dao/crt/traces.js';
import { transfer } from '../../public/dao/crt/amplifier.js';
import { defaults } from '../../public/dao/crt/circuit.js';
import { benchTrace } from '../../public/dao/crt/benchTrace.js';
import { spiceGrid } from '../../public/dao/crt/spiceGrid.js';
import {
  p22,
  impulse,
  residual,
  integrate,
} from '../../public/dao/crt/phosphor.js';
import {
  windings,
  windingStats,
  bending,
} from '../../public/dao/crt/windings.js';
import {
  reference,
  loadSequence,
  cathodes,
  picture,
  selectCapture,
} from '../../public/dao/crt/reference.js';
import { createHash } from 'node:crypto';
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
// Independent DC points and the inventory on drawing 00-4147-04.
assert.deepEqual(
  benchTrace.devices,
  [...Object.keys(parts).filter((k) => /\.X\d+$/.test(k)), 'X01', 'X04'].sort(),
);
assert.equal(benchTrace.devices.length, 23);
assert.equal(spiceGrid.samples.length, 19866 * 3);
const neutral = defaults();
for (const [input, base, send, k] of [
  [0, 0.452, 6.817, 179.035],
  [2, 2.339, 5.723, 137.136],
  [4, 4.216, 4.524, 87.486],
]) {
  const node = transfer(0, (255 * input) / 4, neutral);
  assert.ok(
    Math.abs(node.dc - k) < 0.001 &&
      Math.abs(node.base - base) < 0.001 &&
      Math.abs(node.send - send) < 0.001,
  );
}
for (let j = 0; j < 3; j++) {
  let last = Infinity;
  for (let i = 0; i < 256; i++) {
    let v = transfer(j, i, neutral).cathode;
    assert.ok(v <= last + 1e-6);
    last = v;
  }
}
const stats = benchTrace.stats;
assert.ok(
  Math.abs(stats['v(rail)'][1] - 120) < 2 &&
    Math.abs(stats['v(neck)'][1] - 180) < 3,
);
assert.ok(
  Math.abs(stats['v(eht)'][1] - 24000) < 1500 && stats['v(hot)'][2] > 600,
);
for (const code of ['i(lhtop)', 'i(lv1)'])
  assert.ok(stats[code][0] < 0 && stats[code][2] > 0);
const deck = readFileSync(
  new URL('./spice/chassis.cir', import.meta.url),
  'utf8',
);
const [_, rh, rv] = deck.match(/\.param RH=([\d.]+) RV=([\d.]+)/);
assert.ok(
  Math.abs(windingStats.H.ohms * 2 - rh) < 1e-5 &&
    Math.abs(windingStats.V.ohms / 2 - rv) < 1e-5,
);
for (const { path, axis, turns } of windings) {
  assert.equal(path.length, turns * (axis === 'H' ? 48 : 20) + 1);
  assert.ok(path.flat().every(Number.isFinite));
}
for (const axis of ['H', 'V']) {
  const fn = bending(axis);
  assert.equal(Math.abs(fn(-342, 28)), 0);
  assert.equal(fn(28, 28), 1);
  assert.ok(fn(-150, 28) > 0 && fn(-150, 28) < 1);
  const [x, y] = windingStats[axis].field.map(Math.abs);
  assert.ok(axis === 'H' ? y > 10 * x : x > 10 * y);
}
for (const tau of p22)
  assert.ok(Math.abs(impulse(tau, tau) - 1 / Math.E) < 1e-12);
assert.ok(
  impulse(0.001, p22[0]) < 0.01 &&
    impulse(0.0001, p22[0]) > impulse(0.0001, p22[1]),
);
assert.ok(residual(modes[5]).every((v) => v < 1e-30));
assert.equal(integrate(0, 255, 0.5), 186);
// Decode all samples exactly as the browser does, then compare the live
// transfer to moving waveforms withheld from the gray staircase.
const binary = readFileSync(
  new URL('../../public/dao/crt/media/one-sky.g07', import.meta.url),
);
globalThis.crtAssets = {
  './media/one-sky.g07':
    'data:application/octet-stream;base64,' + binary.toString('base64'),
};
assert.ok(await loadSequence());
assert.equal(reference.length, 48);
const signal = new Chassis(),
  capture = new Chassis();
signal.state(1);
capture.state(1);
capture.capture = cathodes;
let errors = [0, 0, 0],
  square = 0,
  samples = 0;
const digests = new Set();
for (let frame = 0; frame < reference.length; frame++) {
  selectCapture(frame);
  digests.add(createHash('sha256').update(cathodes).digest('hex'));
  assert.ok(Math.abs(reference.seconds - (90 + frame) / 24) < 1e-6);
  for (const a of [signal, capture])
    a.process(picture, frame / 24, 1 / 24, true);
  for (let i = 0; i < signal.pixels.length; i += 4) {
    samples++;
    for (let j = 0; j < 3; j++) {
      const err = signal.pixels[i + j] - capture.pixels[i + j];
      errors[j] += Math.abs(err);
      square += err * err;
    }
  }
}
assert.equal(digests.size, 48);
const mae = errors.map((e) => e / samples);
assert.ok(mae.every((e) => e < 6));
console.log(
  JSON.stringify({
    steps: reference.steps,
    rasters: digests.size,
    samples,
    mae,
    rmse: Math.sqrt(square / (3 * samples)),
  }),
);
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
  assert.ok(
    Math.abs(pix[idx + j] - 233) <= 1 && pix[idx + ((j + 1) % 3)] > 250,
  );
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
  'Passed · 314 placements · 450 contours · 23 BJTs · 19,866 DC points · 48 SPICE rasters · winding field · P22 decay · RGB isolation · blanking · load and trip · 8 scan modes',
);
