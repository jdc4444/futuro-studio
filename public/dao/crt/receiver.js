import { junction } from './junction.js';
export function operatingPoint(k) {
  let a = 0,
    b = junction.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (junction[m][0] >= k) a = m;
    else b = m;
  }
  const A = junction[a],
    B = junction[b],
    f = clamp((k - A[0]) / (B[0] - A[0]));
  const [rk, vb, ve, vc, ic, ib, ie] = A.map((v, i) => v + (B[i] - v) * f);
  return {
    rk,
    vbe: vb - ve,
    vce: vc - ve,
    ic,
    ib,
    ie,
    limited: k < junction[b][0] || k > junction[a][0],
  };
}
// All paths except the recorded G07 take the original, uncropped film.
// Coordinates in the machine models are in millimetres. Time in seconds.
export const PI = Math.PI,
  TAU = 2 * PI,
  fract = (x) => x - Math.floor(x),
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sets = [
  [
    'Baird Televisor',
    '1929',
    '30 vertical lines',
    'Neon lamp',
    30,
    70,
    30,
    12.5,
    1,
    3 / 7,
    9000,
    'Motor · 750 rpm',
    'Disc model, 20-inch aluminium wheel. The slits move up the narrow window, starting at the right. Enlarge the picture or slow the shaft to inspect one pass.',
  ],
  [
    'Takayanagi',
    '1926',
    '40 lines',
    'Braun tube',
    56,
    40,
    40,
    14,
    1,
    4 / 3,
    14000,
    'Scanner · 840 rpm',
    'A lamp shines through a changing transparency. A photocell reads the disc, a valve amplifies its current and two pairs of plates steer the beam. The demonstration in 1926 used a stationary character.',
  ],
  [
    'Marconiphone 702',
    '1936',
    '405 lines · 50 fields',
    'Mirror lid',
    456,
    385,
    405,
    50,
    2,
    9.5 / 8,
    3e6,
    'Line timebase · 10.125 kHz',
    'The tube points straight up. The 45° lid reflects the raster towards you. Orbit the cabinet to see the image move behind the frame, or look down into the tube.',
  ],
  [
    'RCA 630TS',
    '1946',
    '525 lines · 60 fields',
    '10BP4',
    512,
    480,
    525,
    60,
    2,
    4 / 3,
    4.2e6,
    'Line timebase · 15.750 kHz',
    'Postwar implementation of the 1941 US standard. The video detector drives one electron gun. The deflection coils write odd and even lines on alternate fields.',
  ],
  [
    'RCA CT-100',
    '1954',
    '525 lines · NTSC',
    '15GP22',
    754,
    480,
    525,
    60000 / 1001,
    2,
    4 / 3,
    4.2e6,
    'Color burst · 3.58 MHz',
    'A 1954 set for the 1953 color system. Luminance and two color components travel together. Three beams converge through a shadow mask on a triangular phosphor pattern.',
  ],
  [
    'Electrohome G07',
    '1982',
    '288 × 224 · RGB',
    '19VJTP22',
    288,
    224,
    264,
    16000 / 264,
    1,
    4 / 3,
    6.144e6,
    'Line output · 16 kHz',
    'Each source frame recalls the coupled 23-transistor ngspice solve. The three recorded cathode voltages feed the glass. Use the G07 lab for individual board parts, probe traces and faults.',
  ],
  [
    'VGA monitor',
    '1987',
    '640 × 480 · progressive',
    'RGB monitor',
    640,
    480,
    525,
    25175000 / 800 / 525,
    1,
    4 / 3,
    12e6,
    'Pixel clock · 25.175 MHz',
    'An analog RGB monitor with separate horizontal and vertical sync. Three terminated signal lines drive the neck board. All 480 rows are scanned in one pass. This is a representative chassis.',
  ],
].map(
  (
    [
      name,
      year,
      label,
      device,
      w,
      h,
      total,
      hz,
      fields,
      aspect,
      bw,
      clock,
      note,
    ],
    id,
  ) => ({
    id,
    name,
    year,
    label,
    device,
    w,
    h,
    total,
    hz,
    fields,
    aspect,
    bw,
    clock,
    note,
    lineHz: (hz * total) / fields,
  }),
);
export const discSpec = (id) => {
  const n = id ? 40 : 30,
    radius = id ? 179 : 231,
    span = id ? 18.7 : 20.4,
    pitch = TAU / n,
    arc = id ? 0.145 : 0.199;
  let cursor = span / 2;
  const slots = Array.from({ length: n }, (_, k) => {
    const width = id
      ? span / n
      : ((k < 3 || k >= 27 ? 1.55 : 1) * span) / (24 + 6 * 1.55);
    const r = radius + cursor - width / 2;
    cursor -= width;
    return { r, width, angle: (id ? PI / 2 : 0) + (id ? 1 : -1) * k * pitch };
  });
  return { n, radius, span, pitch, arc, slots };
};
export const discs = [discSpec(0), discSpec(1)];
// Disc phase zero puts the outermost aperture at the leading edge of the field.
export function aperture(id, turn) {
  const d = discs[id],
    f = fract(turn) * d.n,
    k = Math.min(d.n - 1, Math.floor(f)),
    s = d.slots[k],
    u = f - k;
  const a = (u - 0.5) * d.pitch,
    angle = (id ? -1 : 1) * (turn * TAU - d.pitch / 2);
  const radial = s.r * Math.cos(a),
    tangent = s.r * Math.sin(a);
  const x = id ? tangent : radial - d.radius,
    y = id ? radial - d.radius : tangent;
  return {
    x,
    y,
    k,
    angle,
    open: Math.abs(a) <= d.arc / 2,
    progress: a / d.arc + 0.5,
  };
}
export function cursor(m, t) {
  if (m.id < 2) {
    const a = aperture(m.id, t * m.hz),
      d = discs[m.id];
    return {
      ...a,
      u: m.id ? a.progress : 0.5 + a.x / d.span,
      v: m.id ? (a.k + 0.5) / 40 : 0.5 - a.y / (d.arc * d.radius),
      blank: !a.open,
    };
  }
  const f = t * m.hz,
    l = (fract(f) * m.total) / m.fields,
    line = Math.floor(l) * m.fields + (Math.floor(f) % m.fields);
  const x = fract(l) / [1, 1, 0.811, 0.829, 754 / 910, 0.75, 0.8][m.id];
  return {
    k: line,
    u: clamp(x),
    v: clamp((line + 0.5) / m.h),
    blank: line >= m.h || x >= 1,
  };
}
const luma = (a, i) => 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2];
const clip = (x) => Math.min(255, Math.max(0, x));
// Small-signal valve characteristic, normalized about the working point.
export function tube(v) {
  return Math.pow(Math.max(0, 0.55 + 0.45 * v), 1.5);
}
const bias = tube(0);
export const valve = (x) => (tube(x) - bias) / (1 - bias);
export function transistor(vbe) {
  return Math.min(0.042, 1.2e-14 * Math.expm1(clamp(vbe, 0, 0.86) / 0.026));
}
export class Receiver {
  constructor(m) {
    this.m = m;
    this.w = m.id ? m.w : 144;
    this.h = m.id ? m.h : 336;
    this.pixels = new Uint8Array(this.w * this.h * 4);
    this.pixels.fill(255);
    this.voltage = new Float32Array(m.w * m.h);
    this.serial = new Float32Array(m.w * m.h);
    this.input = new Float32Array(m.w * m.h);
    this.prev = -1;
    if (!m.id) {
      // Exposure atlas. Invert the same rotating polar geometry used by the
      // aluminium cutouts. No flat rectangular rescaling of the Baird signal.
      const d = discs[0];
      this.map = new Int32Array(this.w * this.h).fill(-1);
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const dx = d.radius + ((x + 0.5) / this.w - 0.5) * d.span,
            dy = (0.5 - (y + 0.5) / this.h) * d.radius * d.arc;
          const r = Math.hypot(dx, dy),
            t = Math.atan2(dy, dx) / d.arc + 0.5;
          const slot = d.slots.findIndex(
            (s) => Math.abs(r - s.r) <= s.width * 0.50002,
          );
          if (slot >= 0 && t >= 0 && t < 1)
            this.map[y * this.w + x] = slot * 70 + Math.floor(t * 70);
        }
    }
  }
  // Input is a center-cropped film frame at receiver aspect and sample scale.
  feed(bytes, W, H, seconds, force = false, fault = false) {
    const m = this.m,
      { id, w, h } = m;
    if (id === 5) throw Error('The G07 needs its cathode recording');
    if (bytes.length !== W * H * 4) throw Error('Bad source raster');
    const field = Math.floor(seconds * m.hz + 1e-7);
    const full =
      force ||
      this.prev < 0 ||
      Math.abs(field - this.prev) > 1 ||
      field < this.prev ||
      m.fields === 1;
    this.prev = field;
    const P = this.pixels,
      S = this.serial,
      Q = this.voltage;
    if (id < 2) {
      const d = discs[id],
        steps = id ? w : h;
      const tau = id ? 14000 : 9000,
        coeff = 1 - Math.exp((-TAU * tau * d.arc) / (TAU * m.hz * steps));
      let stage = 0;
      for (let k = 0; k < d.n; k++) {
        const { r, width } = d.slots[k];
        for (let j = 0; j < steps; j++) {
          const phi = ((j + 0.5) / steps - 0.5) * d.arc;
          const along = (r * Math.sin(phi)) / (d.radius * d.arc),
            radial = (r * Math.cos(phi) - d.radius) / d.span;
          let b = 0;
          for (const delta of [-0.31, 0, 0.31]) {
            const q = radial + (delta * width) / d.span;
            const x = clamp(Math.floor((0.5 + (id ? along : q)) * W), 0, W - 1),
              y = clamp(Math.floor((0.5 - (id ? q : along)) * H), 0, H - 1);
            b += luma(bytes, 4 * (x + y * W)) / 765;
          }
          const p = k * steps + j;
          this.input[p] = b;
          // Equivalent light current and nonlinear amplifier with finite bandwidth.
          const photo = b ** 1.13;
          stage += coeff * (photo - stage);
          Q[p] = valve(stage);
          S[p] = id ? Math.pow(Q[p], 0.88) : Math.pow(Q[p], 0.91);
        }
        stage *= 0.05;
      }
      for (let p = 0, i = 0; p < P.length; p += 4, i++) {
        const off = id ? i : this.map[i],
          b = off < 0 ? 0 : S[off] * 255;
        P[p] = b * (id ? 0.6 : 1);
        P[p + 1] = b * (id ? 1 : 0.5);
        P[p + 2] = b * (id ? 0.82 : 0.154);
      }
      return;
    }
    const sampleRate = [
      0,
      0,
      (w * m.lineHz) / 0.811,
      (w * m.lineHz) / 0.829,
      (315e6 / 88) * 4,
      0,
      25175000,
    ][id];
    const pole = 1 - Math.exp((-TAU * m.bw) / sampleRate),
      ntsc = id === 4;
    for (let y = 0; y < h; y++) {
      if (!full && (y & 1) !== (field & 1)) continue;
      let L = 0,
        I = 0,
        D = 0,
        R = 0,
        G = 0,
        B = 0;
      for (let x = 0; x < w; x++) {
        const p = y * w + x,
          j = p * 4;
        const r = bytes[j] / 255,
          g = bytes[j + 1] / 255,
          b = bytes[j + 2] / 255;
        if (id === 6) {
          // 75 ohm termination at the receiver, 1.4 V open circuit.
          R += pole * (r * 0.7 - R);
          G += pole * (g * 0.7 - G);
          B += pole * (b * 0.7 - B);
          S[p] = R;
          Q[p] = G;
          P[j] = clip((R * 255) / 0.7);
          P[j + 1] = clip((G * 255) / 0.7);
          P[j + 2] = clip((B * 255) / 0.7);
          continue;
        }
        const Y = 0.299 * r + 0.587 * g + 0.114 * b;
        if (ntsc) {
          // 227.5 cycles per line, at 4 fsc. Encode composite, then recover
          // the two quadrature channels from the single scalar waveform.
          const i = 0.596 * r - 0.274 * g - 0.322 * b,
            q = 0.211 * r - 0.523 * g + 0.312 * b;
          L += pole * (Y - L);
          I += 0.42 * (i - I);
          D += 0.195 * (q - D);
          const phase = (x + 2 * (y % 2) + field) % 4;
          S[p] =
            L + (phase === 0 ? I : phase === 1 ? D : phase === 2 ? -I : -D);
          continue;
        }
        // Positive vision on the 405-line system, negative on US 525.
        const envelope = id === 2 ? 0.25 + 0.75 * Y : 0.75 - 0.625 * Y;
        L += pole * (envelope - L);
        S[p] = L;
        Q[p] = valve(clamp(id === 2 ? (L - 0.25) / 0.75 : (0.75 - L) / 0.625));
        P[j] = P[j + 1] = P[j + 2] = clip(255 * Q[p]);
      }
      if (!ntsc) continue;
      I = D = 0;
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const p = row + x,
          j = 4 * p,
          phase = (x + 2 * (y % 2) + field) % 4;
        const a = S[p],
          b = S[row + Math.min(x + 1, w - 1)],
          c = S[row + Math.min(x + 2, w - 1)],
          d = S[row + Math.min(x + 3, w - 1)];
        L = 0.25 * (a + b + c + d);
        const u = (a - c) * 0.5,
          v = (b - d) * 0.5;
        I +=
          0.42 *
          ((phase === 0 ? u : phase === 1 ? -v : phase === 2 ? -u : v) - I);
        D +=
          0.195 *
          ((phase === 0 ? v : phase === 1 ? u : phase === 2 ? -v : -u) - D);
        const i = fault ? 0 : I,
          q = fault ? 0 : D;
        Q[p] = L;
        P[j] = clip(255 * (L + 0.956 * i + 0.621 * q));
        P[j + 1] = clip(255 * (L - 0.272 * i - 0.647 * q));
        P[j + 2] = clip(255 * (L - 1.106 * i + 1.703 * q));
      }
    }
  }
}

// For a 24 fps camera export, use the last scan at the shutter midpoint.
// An interlaced picture needs consecutive field reads, even on a random seek.
export function cameraFields(m, seconds) {
  const last = Math.floor((seconds + 1 / 48) * m.hz + 1e-8);
  const fields = m.fields === 2 && last ? [last - 1, last] : [last];
  return fields.map((field) => {
    const at = field / m.hz;
    const frame = clamp(Math.floor(24 * at + 1e-7), 0, 359);
    return { at, frame };
  });
}
