import { solvedFrame as still } from './solvedFrame.js';
import { oneSky } from './filmIndex.js';
// Blocks contain exact centivolt samples only. No input movie is required to
// play a solved frame. Hold three seconds decoded, even when scrubbing.
const n = 288 * 224,
  stride = n * 3;
const unpack = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export const cathodes = new Uint16Array(stride);
const k0 = new DataView(unpack(still.volts).buffer);
for (let i = 0; i < stride; i++) cathodes[i] = k0.getUint16(i * 2, true);
export const picture = new Uint8ClampedArray(n * 4);
const poster = unpack(still.source);
for (let i = 0; i < n; i++) {
  picture[i * 4] = poster[i * 3];
  picture[i * 4 + 1] = poster[i * 3 + 1];
  picture[i * 4 + 2] = poster[i * 3 + 2];
  picture[i * 4 + 3] = 255;
}
export const reference = {
  start: 0,
  length: oneSky.length,
  fps: oneSky.fps,
  steps: oneSky.steps,
  index: -1,
  seconds: still.seconds,
  rail: still.rail,
  hv: still.hv,
  neck: still.supply,
  get duration() {
    return this.length / this.fps;
  },
  get resident() {
    return cache.size;
  },
};
const cache = new Map(),
  inFlight = new Map();
function decode(buf, part) {
  const v = new DataView(buf),
    first = v.getUint32(4, true),
    count = v.getUint32(8, true);
  if (
    v.getUint32(0, false) !== 0x47303742 ||
    first !== part.first ||
    count !== reference.fps ||
    buf.byteLength !== 12 + count * (28 + stride * 2)
  )
    throw Error('Invalid G07 recording');
  const output = [];
  let offset = 12,
    previous;
  for (let t = 0; t < count; t++) {
    const steps = v.getUint32(offset, true),
      rail = v.getFloat64(offset + 4, true),
      hv = v.getFloat64(offset + 12, true),
      neck = v.getFloat64(offset + 20, true);
    offset += 28;
    if (
      !steps ||
      !(
        rail > 100 &&
        rail < 140 &&
        hv > 18000 &&
        hv < 30000 &&
        neck > 150 &&
        neck < 200
      )
    )
      throw Error('Invalid supply capture');
    const bytes = new Uint8Array(buf, offset, stride * 2),
      k = new Uint16Array(stride);
    for (let j = 0; j < 3; j++) {
      const plane = j * n;
      for (let i = 0, q = j; i < n; i++, q += 3) {
        const d = bytes[plane + i] + 256 * bytes[plane + stride + i];
        k[q] = ((d >>> 1) ^ -(d & 1)) + (previous ? previous[q] : 0);
      }
    }
    if (
      first + t === Math.round(still.seconds * reference.fps) &&
      k.some((x, i) => x !== k0.getUint16(2 * i, true))
    )
      throw Error('G07 witness frame mismatch');
    offset += stride * 2;
    output.push({ steps, rail, hv, neck, k });
    previous = k;
  }
  return output;
}
async function fetchBlock(id) {
  const part = oneSky.parts[id];
  if (!globalThis.DecompressionStream)
    throw Error('This browser cannot decompress the G07 recording');
  const resp = await fetch(globalThis.crtAssets?.[part.file] || part.file);
  if (!resp.ok) throw Error('Cannot open G07 recording ' + id);
  const bytes = await resp.arrayBuffer();
  if (bytes.byteLength !== part.bytes)
    throw Error('Incomplete G07 recording ' + id);
  if (globalThis.crypto?.subtle) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    if (
      Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('') !==
      part.hash
    )
      throw Error('G07 checksum mismatch ' + id);
  }
  return bytes;
}
// Keep the 25 MiB compressed recording separate from the three decoded
// seconds. A seek and a background download share the same request.
const compressed = new Map();
function download(id) {
  if (!compressed.has(id))
    compressed.set(
      id,
      fetchBlock(id).catch((err) => {
        compressed.delete(id);
        throw err;
      }),
    );
  return compressed.get(id);
}
export async function bufferRecording(active) {
  for (let i = 0; i < oneSky.parts.length; i++) {
    if (!active()) return false;
    await download(i);
  }
  return true;
}
async function readBlock(id) {
  const part = oneSky.parts[id];
  const stream = new Blob([await download(id)])
    .stream()
    .pipeThrough(new DecompressionStream('gzip'));
  const block = decode(await new Response(stream).arrayBuffer(), part);
  cache.set(id, block);
  while (cache.size > 3) cache.delete(cache.keys().next().value);
}
function ensure(id) {
  if (cache.has(id)) return Promise.resolve();
  if (!inFlight.has(id))
    inFlight.set(
      id,
      readBlock(id).finally(() => inFlight.delete(id)),
    );
  return inFlight.get(id);
}
export async function loadSequence(index = 0) {
  if (!Number.isInteger(index) || index < 0 || index >= reference.length)
    throw Error('G07 frame out of range');
  await ensure(Math.floor(index / reference.fps));
  return true;
}
export function selectCapture(index) {
  if (!Number.isInteger(index) || index < 0 || index >= reference.length)
    return false;
  if (index === reference.index) return true;
  const id = Math.floor(index / reference.fps);
  const block = cache.get(id);
  if (!block) return false;
  // Refresh recency on a hit, then look one second ahead across the loop seam.
  cache.delete(id);
  cache.set(id, block);
  const data = block[index % reference.fps];
  cathodes.set(data.k);
  Object.assign(reference, {
    index,
    seconds: index / reference.fps,
    rail: data.rail,
    hv: data.hv,
    neck: data.neck,
  });
  if (index % reference.fps === 0 || index % reference.fps >= 12)
    ensure((id + 1) % oneSky.parts.length).catch(() => {});
  return true;
}
