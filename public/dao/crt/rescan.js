import { gun } from './amplifier.js';
// All comparative displays share a single 4:3 G07 cathode field. Reconstruct
// the nominal drive once, crop in physical coordinates and resample into each
// display's scan order. The G07 itself reads the original centivolts directly.
const width = 288,
  height = 224;
const table = Uint8Array.from({ length: 20001 }, (_, i) =>
  gun(i * 0.01, { cut: 0, gamma: 2.25 }, 1),
);
const raw = new Uint8ClampedArray(width * height * 4);
const canvas = (w, h) => {
  const node = document.createElement('canvas');
  node.width = w;
  node.height = h;
  return node.getContext('2d', { willReadFrequently: true, alpha: false });
};
let src,
  last = -1;
const scratch = new Map();
export function scanSignal(m, k, index) {
  if (m.id === 5) return raw;
  if (!src) src = canvas(width, height);
  if (last !== index) {
    for (let i = 0, j = 0; i < raw.length; i += 4, j += 3) {
      raw[i] = table[k[j]] || 0;
      raw[i + 1] = table[k[j + 1]] || 0;
      raw[i + 2] = table[k[j + 2]] || 0;
      raw[i + 3] = 255;
    }
    src.putImageData(new ImageData(raw, width, height), 0, 0);
    last = index;
  }
  if (m.id === 7) return raw;
  const { w, h, vertical, aspect } = m;
  if (!scratch.has(m.id)) scratch.set(m.id, canvas(w, h));
  const ctx = scratch.get(m.id);
  const sw = width * Math.min(1, aspect / (4 / 3)),
    sh = height * Math.min(1, 4 / 3 / aspect);
  ctx.imageSmoothingQuality = 'high';
  if (vertical) ctx.setTransform(0, -1, -1, 0, w, h);
  ctx.drawImage(
    src.canvas,
    (width - sw) / 2,
    (height - sh) / 2,
    sw,
    sh,
    0,
    0,
    vertical ? h : w,
    vertical ? w : h,
  );
  return ctx.getImageData(0, 0, w, h).data;
}
export function probeOffset(m, x, y) {
  const u = m.vertical ? 1 - (y + 0.5) / m.h : (x + 0.5) / m.w,
    v = m.vertical ? 1 - (x + 0.5) / m.w : (y + 0.5) / m.h;
  const sx = Math.floor(
    width * (0.5 + (u - 0.5) * Math.min(1, m.aspect / (4 / 3))),
  );
  const sy = Math.floor(
    height * (0.5 + (v - 0.5) * Math.min(1, 4 / 3 / m.aspect)),
  );
  return (sy * width + sx) * 3;
}
