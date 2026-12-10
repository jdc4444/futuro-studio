// The Q4 register from Geometry's compression study. Axes are x, y, z, w,
// least-significant first. Keep the original byte codec's facet permutation.
import './codec/frozen-phrases.js';
import './codec/fold.js';
import './codec/codec.js';

export const axes = 'XYZW';
export const corners = Array.from({ length: 16 }, (_, v) =>
  Array.from({ length: 4 }, (_, a) => (v & (1 << a) ? 1 : -1)),
);
export const edges = [],
  faces = [];
for (let v = 0; v < 16; v++)
  for (let a = 0; a < 4; a++) {
    if (v & (1 << a)) continue;
    edges.push([v, v ^ (1 << a), a]);
    for (let b = a + 1; b < 4; b++)
      if (!(v & (1 << b)))
        faces.push([v, v ^ (1 << a), v ^ (1 << a) ^ (1 << b), v ^ (1 << b)]);
  }
export const identity = () => corners.map((_, i) => i);
export function twist(slots, move) {
  return slots.map((v) =>
    globalThis.CubeCodec.turnVertex(
      v,
      move.axis,
      move.side,
      ...move.plane,
      move.dir,
    ),
  );
}
export function rotate(p, [a, b], angle) {
  const q = p.slice(),
    c = Math.cos(angle),
    s = Math.sin(angle);
  q[a] = c * p[a] - s * p[b];
  q[b] = s * p[a] + c * p[b];
  return q;
}
export function inCell(slot, move) {
  return ((slot >> move.axis) & 1) === move.side;
}
export function project(p, { angle, plane, yaw, pitch }) {
  const [x, y, z, w] = rotate(p, plane, angle);
  const k = 3 / (3 - w),
    u = x * Math.cos(yaw) + z * Math.sin(yaw),
    d = -x * Math.sin(yaw) + z * Math.cos(yaw);
  return {
    x: k * u,
    y: -k * (y * Math.cos(pitch) - d * Math.sin(pitch)),
    depth: k * (y * Math.sin(pitch) + d * Math.cos(pitch)),
    w,
  };
}
export function arrangePage(values, slots) {
  const placed = Array(16);
  slots.forEach((slot, source) => {
    placed[slot] = { source, value: values[source] ?? null };
  });
  return placed;
}
export function recoverPage(placed) {
  const recovered = Array(16);
  for (const { source, value } of placed) recovered[source] = value;
  return recovered.filter((value) => value !== null);
}
export function onSlice(slot, slice) {
  if (slice === 'all') return true;
  if (slice.startsWith('w')) return slot >> 3 === Number(slice.slice(1));
  return slot >> 2 === Number(slice.slice(1));
}
