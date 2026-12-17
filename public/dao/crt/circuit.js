// Reduced-order signal chain. Timing and connector assignments are independent
// of screen resolution. Engineering estimates live here, not in the mesh.
import { transfer, gun } from './amplifier.js';
import { residual, integrate } from './phosphor.js';
export const modes = [
  // name, source samples, active lines, total lines, fields per second, fields per picture, W/H, color, video pole, stripe periods
  ['1920s · 30 vertical', 70, 30, 30, 12.5, 1, 3 / 7, 0, 0.64, 0],
  ['1920s · 40 lines', 54, 40, 40, 14, 1, 4 / 3, 0, 0.6, 0],
  ['1936 · 405i', 440, 385, 405, 50, 2, 5 / 4, 0, 0.76, 0],
  ['1941 · 525i', 480, 480, 525, 60, 2, 4 / 3, 0, 0.79, 0],
  ['1953 · 525i color', 512, 480, 525, 60000 / 1001, 2, 4 / 3, 1, 0.82, 380],
  ['1982 · G07 RGB', 288, 224, 264, 16000 / 264, 1, 4 / 3, 1, 0.89, 480],
  ['480p · RGB', 640, 480, 525, 60000 / 1001, 1, 4 / 3, 1, 0.94, 640],
  ['Source · 24 fps', 660, 412, 412, 24, 1, 8 / 5, 1, 1, 0],
].map(([label, w, h, total, hz, fields, aspect, color, pole, pitch], id) => ({
  id,
  label,
  w,
  h,
  total,
  hz,
  fields,
  aspect,
  color,
  pole,
  pitch,
  vertical: id === 0,
  lineHz: (hz * total) / fields,
}));
export const channels = ['Red', 'Green', 'Blue'];
export const defaults = () => ({
  power: true,
  redCut: 2500,
  greenCut: 2500,
  blueCut: 2500,
  red: 1,
  green: 1,
  blue: 1,
  drive: 1,
  cut: 0,
  focus: 0,
  width: 1,
  height: 1,
  hCenter: 0,
  vCenter: 0,
  convergence: 0,
  hum: 0,
  b1: 120,
  gamma: 2.25,
  open: new Set(),
});
export const routes = {
  red: [
    'J201.1',
    'main.X101',
    'main.X102',
    'S2',
    'neck.R105',
    'neck.R108',
    'neck.R114',
    'neck.X102',
    'neck.R120',
    'V01.RK',
  ],
  green: [
    'J201.2',
    'main.X103',
    'main.X104',
    'S3',
    'neck.R106',
    'neck.R109',
    'neck.R115',
    'neck.X103',
    'neck.R121',
    'V01.GK',
  ],
  blue: [
    'J201.3',
    'main.X105',
    'main.X106',
    'S4',
    'neck.R104',
    'neck.R107',
    'neck.R113',
    'neck.X101',
    'neck.R119',
    'V01.BK',
  ],
  blank: [
    'main.X303',
    'main.X304',
    'S1',
    'neck.X101',
    'neck.X102',
    'neck.X103',
  ],
  horizontal: [
    'J201.6',
    'main.X301',
    'main.IC501',
    'main.X501',
    'main.T501',
    'X01',
    'main.L503',
    'main.T502',
    'Q1',
    'DY01.H',
    'Q4',
  ],
  vertical: [
    'J201.5',
    'main.X302',
    'main.IC501',
    'main.X401',
    'main.X402',
    'main.T503',
    'Q3',
    'DY01.V',
    'Q5',
  ],
  mains: [
    'P901.1',
    'P901.2',
    'main.F902',
    'main.L901',
    'main.D901',
    'main.D902',
    'main.D903',
    'main.D904',
    'main.C904',
    'main.F901',
    'X04',
    'B1',
  ],
  regulate: ['main.R909', 'main.X902', 'main.X901', 'X04', 'B1'],
  heater: ['main.T502', 'R1', 'V01.H', 'R2'],
  output: [
    'main.T502',
    'main.D503',
    'main.R514',
    'T1',
    'T2',
    'neck.L101',
    'neck.C107',
    'neck.R117',
    'neck.X102',
  ],
  anode: ['main.T502', 'EHT', 'V01.A'],
  lens: ['main.T502', 'R11', 'V01.G2', 'V01.F'],
  ground: ['J201.4', 'S5', 'V01.E', 'STRAP'],
  protect: ['main.D701', 'main.X701', 'main.IC501'],
  degauss: ['P901.1', 'main.R901', 'I1', 'L01', 'I2'],
};
export const routeNames = {
  red: 'Red · S2',
  green: 'Green · S3',
  blue: 'Blue · S4',
  blank: 'Blanking · S1',
  horizontal: 'Line sweep',
  vertical: 'Field sweep',
  mains: 'Mains & bridge',
  regulate: 'B+ regulator',
  heater: 'Heater',
  output: 'Video supply',
  anode: 'Anode',
  lens: 'Focus & screen',
  ground: 'Ground strap',
  protect: 'Protection',
  degauss: 'Degaussing',
};
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export function sweep(m, t, s) {
  const field = t * m.hz,
    f = field - Math.floor(field),
    lines = m.total / m.fields;
  const odd = m.fields === 2 && Math.floor(field) % 2 !== 0;
  const y = f * lines - (odd && lines % 1 ? 0.5 : 0),
    x = (field * lines) % 1,
    visible = m.id === 5 ? 0.75 : m.id === 2 ? 0.85 : m.id <= 1 ? 0.96 : 0.825;
  const nx = x / visible,
    ny =
      Math.max(0, y) /
      (odd ? Math.floor(m.h / m.fields) : Math.ceil(m.h / m.fields));
  const horizontal = nx < 1 ? nx : (1 - x) / (1 - visible);
  const vertical = ny < 1 ? ny : (1 - f) / Math.max(1e-6, 1 - m.h / m.total);
  const u = s.open.has('horizontal') ? 0.5 : horizontal;
  const v = s.open.has('vertical') ? 0.5 : vertical;
  return {
    tick: (field * lines) % m.total,
    visible,
    x: m.vertical ? 1 - v : u,
    y: m.vertical ? 1 - u : v,
    blank: y < 0 || nx >= 1 || ny >= 1,
    line: Math.floor(y) * m.fields + (Math.floor(field) % m.fields),
    field: Math.floor(field),
    ih: 2 * u - 1,
    iv: 2 * v - 1,
  };
}
export class Chassis {
  constructor() {
    this.controls = defaults();
    this.heat = 1;
    this.rail = 120;
    this.hv = 24000;
    this.load = 0;
    this.trip = false;
    this.decay = 0;
    this.age = 6;
    this.tables = [0, 1, 2].map(() => new Uint8Array(256));
    this.volts = [0, 1, 2].map(() => new Float32Array(256));
    this.lastField = -1;
    this.changed = true;
    this.setMode(5);
  }
  setMode(i) {
    this.m =
      this.capture && i === 7
        ? {
            ...modes[7],
            w: 288,
            h: 224,
            total: 224,
            aspect: 4 / 3,
            lineHz: 224 * 24,
            label: 'Unscanned · 24 fps',
          }
        : modes[i];
    this.hold = residual(this.m);
    this.lastField = -1;
    this.lastTime = 0;
    this.pixels = new Uint8Array(this.m.w * this.m.h * 4);
    this.pixels.fill(255);
    for (let i = 0; i < this.pixels.length; i += 4)
      this.pixels[i] = this.pixels[i + 1] = this.pixels[i + 2] = 0;
    this.changed = true;
  }
  state(dt, recording = null) {
    const c = this.controls,
      on = (k) => !c.open.has(k);
    const power = c.power && on('mains');
    if (!power) {
      this.trip = false;
      this.age = 0;
    }
    this.age += power ? dt : 0;
    const approach = (a, b, t) => b + (a - b) * Math.exp(-dt / t);
    this.rail = approach(
      this.rail,
      power ? (on('regulate') ? c.b1 : 145) : 0,
      0.065,
    );
    if (this.rail > 138.5 && on('protect') && power) this.trip = true;
    const line = power && on('horizontal') && !this.trip;
    this.heat = approach(
      this.heat,
      line && on('heater') ? 1 : 0,
      line ? 0.78 : 1.35,
    );
    this.hv = approach(
      this.hv,
      line && on('anode') ? this.rail * 200 * (1 - 0.027 * this.load) : 0,
      0.052,
    );
    // The solved field includes beam loading. Use its measured means once
    // warm, and keep the interactive supply for power-up and fault studies.
    if (
      this.capture &&
      recording?.index >= 0 &&
      line &&
      this.age > 0.6 &&
      c.b1 === 120 &&
      c.open.size === 0
    ) {
      this.rail = recording.rail;
      this.hv = recording.hv;
    }
    const enable =
      line &&
      on('ground') &&
      on('output') &&
      on('anode') &&
      on('lens') &&
      on('vertical') &&
      on('heater');
    this.energy = enable
      ? clamp((this.heat - 0.28) / 0.72) ** 1.5 *
        clamp(this.hv / 24000, 0, 1.14)
      : 0;
    this.degauss = power && on('degauss') ? Math.exp(-this.age / 0.32) : 0;
    this.status = this.trip
      ? 'High-voltage trip · cycle power'
      : !power
        ? 'Power off'
        : !line
          ? 'Line drive open'
          : !on('vertical')
            ? 'No vertical sweep · beam parked'
            : !enable
              ? 'Beam inhibited'
              : this.heat < 0.91
                ? 'Warming cathodes'
                : c.open.has('blank')
                  ? 'Retrace visible'
                  : 'Locked';
    const paths = ['red', 'green', 'blue'];
    // The moving image uses a precomputed sweep of the coupled video circuit.
    for (let j = 0; j < 3; j++) {
      const v = this.volts[j],
        lut = this.tables[j],
        connected = on(paths[j]);
      for (let n = 0; n < 256; n++) {
        if (this.capture) {
          // The comparison signal already includes the solved neck stage.
          // Invert only its nominal optical curve before applying common
          // screen cutoff, gamma and the current power state.
          lut[n] = connected
            ? Math.round(
                255 *
                  clamp(
                    Math.max(0, (n / 255) ** (2.2 / 2.25) - c.cut) ** c.gamma *
                      this.energy,
                  ) **
                    (1 / 2.2),
              )
            : 0;
          continue;
        }
        v[n] = transfer(j, n, c, connected).cathode;
        lut[n] = connected ? gun(v[n], c, this.energy) : 0;
      }
    }
  }
  process(input, time, dt, force = false) {
    const { m, pixels: p, tables: L } = this,
      c = this.controls;
    const f = Math.floor(time * m.hz),
      interlace = m.fields === 2;
    if (!force && !this.changed && f === this.lastField) return false;
    const all =
      force ||
      this.changed ||
      this.lastField < 0 ||
      Math.abs(f - this.lastField) > 1;
    this.lastField = f;
    this.lastTime = time;
    this.changed = false;
    const [rHold, gHold, bHold] = all ? [0, 0, 0] : this.hold;
    const solved = (m.id === 5 || m.id === 7) && this.capture;
    const red = !c.open.has('red'),
      green = !c.open.has('green'),
      blue = !c.open.has('blue');
    const w = m.w,
      h = m.h,
      k = m.pole;
    let sum = 0,
      count = 0;
    if (solved) {
      // Direct RGB and unscanned comparisons share identical cathode drive.
      // Cache the optical curve for one exposure instead of exponentiating
      // all 193,536 samples, including on repeated refreshes of a held frame.
      const signature = [this.energy, c.gamma, c.cut].join('/');
      if (signature !== this.curveKey) {
        this.luminance ??= new Uint8Array(20001);
        const curve = this.luminance;
        for (let i = 0; i < curve.length; i++)
          curve[i] = gun(0.01 * i, c, this.energy);
        this.curveKey = signature;
      }
      const curve = this.luminance;
      for (let q = 0, i = 0; q < solved.length; q += 3, i += 4) {
        const r = red ? curve[solved[q]] : 0,
          g = green ? curve[solved[q + 1]] : 0,
          b = blue ? curve[solved[q + 2]] : 0;
        p[i] = r;
        p[i + 1] = g;
        p[i + 2] = b;
        if (!(i % 32)) {
          sum += r * r + g * g + b * b;
          count++;
        }
      }
      this.load = sum / Math.max(1, count * 3 * 255 * 255);
      return true;
    }
    for (let y = 0; y < h; y++) {
      if (!all && interlace && (y & 1) !== (f & 1)) continue;
      let r = 0,
        g = 0,
        b = 0,
        i = y * w * 4,
        chR = 0,
        chB = 0;
      for (let x = 0; x < w; x++, i += 4) {
        let a = input[i],
          d = input[i + 1],
          e = input[i + 2];
        if (!m.color || m.id === 4) {
          const Y = 0.299 * a + 0.587 * d + 0.114 * e;
          if (m.color) {
            chR += 0.23 * (a - Y - chR);
            chB += 0.23 * (e - Y - chB);
            a = Y + chR;
            d = Y - 0.509 * chR - 0.194 * chB;
            e = Y + chB;
          } else a = d = e = Y;
        }
        r += k * (a - r);
        g += k * (d - g);
        b += k * (e - b);
        let R = L[0][clamp(r + 0.5, 0, 255) | 0],
          G = L[1][clamp(g + 0.5, 0, 255) | 0],
          B = L[2][clamp(b + 0.5, 0, 255) | 0];
        if (m.id === 0) {
          G *= 0.51;
          B *= 0.16;
        }
        if (m.id === 1) {
          R *= 0.48;
          B *= 0.72;
        }
        p[i] = integrate(R, p[i], rHold);
        p[i + 1] = integrate(G, p[i + 1], gHold);
        p[i + 2] = integrate(B, p[i + 2], bHold);
        if (!(x % 8)) {
          sum += R * R + G * G + B * B;
          count++;
        }
      }
    }
    this.load = sum / Math.max(1, count * 3 * 255 * 255);
    return true;
  }
}
