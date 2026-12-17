import { solvedFrame as still } from './solvedFrame.js';
// Always keep a complete reference raster available, including off line.
// Fetch the two-second solve only when the instrument is first selected.
const n = still.width * still.height,
  stride = n * 3,
  path = './media/one-sky.g07';
const unpack = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const picture = new Uint8ClampedArray(n * 4);
export const cathodes = new Uint16Array(n * 3);
export const reference = {
  start: still.seconds,
  length: 1,
  steps: still.steps,
  index: -1,
};
function decode(buf) {
  const v = new DataView(buf),
    count = v.getUint32(4, true);
  if (
    v.getUint32(0, false) !== 0x47303741 ||
    count !== 48 ||
    buf.byteLength !== 8 + count * (36 + stride * 3)
  )
    throw Error('Unexpected G07 recording');
  let prev = null,
    index = 8;
  const out = [];
  for (let i = 0; i < count; i++) {
    const steps = v.getUint32(index, true),
      seconds = v.getFloat64(index + 4, true),
      rail = v.getFloat64(index + 12, true),
      hv = v.getFloat64(index + 20, true),
      supply = v.getFloat64(index + 28, true);
    index += 36;
    const raw = new Uint8Array(buf, index, stride);
    index += stride;
    const k = new Uint16Array(stride);
    for (let j = 0; j < stride; j++) {
      if (prev) raw[j] += prev.raw[j];
      k[j] = v.getUint16(index + j * 2, true) + (prev ? prev.k[j] : 0);
    }
    index += stride * 2;
    if (
      Math.abs(seconds - (90 + i) / 24) > 1e-6 ||
      !steps ||
      rail < 100 ||
      rail > 140 ||
      hv < 18000 ||
      hv > 30000
    )
      throw Error('Bad G07 field header');
    prev = { steps, seconds, rail, hv, supply, raw, k };
    out.push(prev);
  }
  return out;
}
const k0 = new DataView(unpack(still.volts).buffer);
let frames = [
  {
    ...still,
    raw: unpack(still.source),
    k: Uint16Array.from({ length: stride }, (_, i) =>
      k0.getUint16(2 * i, true),
    ),
  },
];
let loading;
export function loadSequence() {
  return (loading ??= (async () => {
    if (!globalThis.DecompressionStream) return false;
    const resp = await fetch(globalThis.crtAssets?.[path] || path);
    if (!resp.ok) throw Error('Cannot open G07 sequence');
    const stream = resp.body.pipeThrough(new DecompressionStream('gzip'));
    const next = decode(await new Response(stream).arrayBuffer());
    if (next[0].k.some((v, i) => v !== frames[0].k[i]))
      throw Error('SPICE sequence and single raster disagree');
    frames = next;
    Object.assign(reference, {
      length: frames.length,
      steps: frames.reduce((s, d) => s + d.steps, 0),
    });
    return true;
  })());
}
export function selectCapture(index) {
  if (index === reference.index) return;
  const data = frames[index];
  for (let i = 0; i < n; i++) {
    picture[4 * i] = data.raw[3 * i];
    picture[4 * i + 1] = data.raw[3 * i + 1];
    picture[4 * i + 2] = data.raw[3 * i + 2];
    picture[4 * i + 3] = 255;
  }
  cathodes.set(data.k);
  Object.assign(reference, {
    index,
    seconds: data.seconds,
    rail: data.rail,
    hv: data.hv,
    neck: data.supply,
  });
}
selectCapture(0);
