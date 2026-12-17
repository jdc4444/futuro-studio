import assert from 'node:assert/strict';
import {
  discs,
  sets,
  cameraFields,
  aperture,
  Receiver,
  operatingPoint,
  cursor,
} from '../../public/dao/crt/receiver.js';
import { junction } from '../../public/dao/crt/junction.js';
for (const m of sets) {
  const sequence = Array.from({ length: 360 }, (_, i) =>
    cameraFields(m, i / 24),
  );
  if (m.id < 2)
    assert.equal(
      new Set(sequence.map((samples) => samples[0].frame)).size,
      m.id ? 210 : 188,
    );
  if (m.fields === 2) {
    assert.ok(sequence.some((pair) => pair[0].frame !== pair[1].frame));
    for (const [a, b] of sequence)
      assert.ok(Math.abs((b.at - a.at) * m.hz - 1) < 1e-7);
  }
}
const near = (a, b, t = 1e-7) => assert.ok(Math.abs(a - b) < t, a + ' ≠ ' + b);
for (let id = 0; id < 2; id++) {
  const d = discs[id];
  near(
    d.slots.reduce((a, x) => a + x.width, 0),
    d.span,
  );
  for (let j = 0; j < d.n; j++) {
    for (const p of [0.08, 0.5, 0.92]) {
      const a = aperture(id, (j + p) / d.n),
        s = d.slots[j];
      near(s.r * Math.cos(s.angle + a.angle), a.x + (id ? 0 : d.radius));
      near(s.r * Math.sin(s.angle + a.angle), a.y + (id ? d.radius : 0));
      assert.equal(j, a.k);
      assert.equal(a.open, true);
    }
    assert.ok(!aperture(id, (j + 0.0001) / d.n).open);
  }
  near(sets[id].hz * 60, id ? 840 : 750);
  assert.equal(cursor(sets[id], 0.3 / sets[id].lineHz).k, 0);
}
for (const [i, hz] of [
  375, 560, 10125, 15750, 15734.265734, 16000, 31468.75,
].entries())
  near(sets[i].lineHz, hz, 0.001);
assert.equal(junction.length, 256);
for (const [k, vb, ve, vc, ic, ib, ie] of junction) {
  const p = operatingPoint(k);
  near(p.ic, ic);
  near(p.ib, ib);
  near(p.ie, ie);
  near(p.vbe, vb - ve);
  near(p.vce, vc - ve);
  near(p.ic + p.ie + p.ib, 0, 1e-9);
}
for (const m of sets) {
  if (m.id === 5) continue;
  const r = new Receiver(m),
    { w, h } = m,
    n = w * h;
  const src = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    src[i * 4] = 255;
    src[i * 4 + 1] = 96;
    src[i * 4 + 2] = 36;
    src[i * 4 + 3] = 255;
  }
  r.feed(src, w, h, 0, true);
  const x = Math.floor(r.w * 0.6),
    y = Math.floor(r.h * 0.48),
    p = (r.w * y + x) * 4;
  const [red, green, blue] = r.pixels.slice(p, p + 3);
  assert.ok(red > 65, m.name);
  if (m.id === 0) assert.ok(red > green && green > blue);
  if (m.id === 1) assert.ok(green > blue && blue > red);
  if ([2, 3].includes(m.id)) assert.ok(red === green && green === blue);
  if (m.id === 4 || m.id === 6) {
    near(red, 255, 4);
    near(green, 96, 4);
    near(blue, 36, 4);
  }
  if (m.id === 4) {
    r.feed(src, w, h, 0, true, true);
    assert.equal(r.pixels[p], r.pixels[p + 1]);
  }
  if (m.fields === 2) {
    const old = r.pixels.slice();
    src.fill(0);
    r.feed(src, w, h, 1.1 / m.hz);
    assert.equal(r.pixels[w * 4 + 120 * 4], 0);
    assert.equal(r.pixels[120 * 4], old[120 * 4]);
  }
  console.log(m.name, m.lineHz.toFixed(2), 'Hz, RGB', red, green, blue);
}
console.log(
  'Passed aperture, rate, color, field parity and transistor-current checks',
);
