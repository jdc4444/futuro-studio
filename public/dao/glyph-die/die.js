// The first six material squares keep the engraved die's original face order.
import { rotate } from './solari-geometry.js';
export const alphabet = Object.freeze(['∆', '↻', '○', '∑', '∂', '⊥']);
const unit = (axis, sign = 1) =>
  [0, 1, 2, 3].map((i) => (i === axis ? sign : 0));
const die = [
  [2, 1, 0, 1, 1, -1],
  [0, 1, 2, -1, 1, -1],
  [1, 1, 0, 1, 2, 1],
  [1, -1, 0, 1, 2, -1],
  [0, -1, 2, 1, 1, -1],
  [2, -1, 0, -1, 1, -1],
];
const sheets = [];
for (const w of [1, -1])
  for (const [axis, side, across, x, down, y] of die) {
    const c = unit(axis, side);
    c[3] = w;
    sheets.push({ c, u: unit(across, x), v: unit(down, y) });
  }
for (let edge = 0; edge < 3; edge++) {
  const [a, b] = [0, 1, 2].filter((i) => i !== edge);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const c = unit(a, s);
      c[b] = t;
      sheets.push({ c, u: unit(edge), v: unit(3) });
    }
}
export const surfaces = sheets;
const slotByCenter = new Map(sheets.map((f, i) => [f.c.join(','), i]));
export const slotOf = (f) => slotByCenter.get(f.c.join(','));
export const onCell = (f, cell) => f.c[cell.axis] === cell.sign;
export const faceName = (f) =>
  f.c.flatMap((v, i) => (v ? ['XYZW'[i] + (v > 0 ? '+' : '−')] : [])).join(' ');
export const facePoint = (f, u, v) =>
  f.c.map((x, i) => x + u * f.u[i] + v * f.v[i]);
export function turnSurfaces(
  poses,
  move,
  angle = (move.dir * Math.PI) / 2,
  exact = true,
) {
  const apply = (p) => {
    const r = rotate(p, move.plane, angle);
    return exact ? r.map((n) => Math.round(n) || 0) : r;
  };
  return poses.map((f) =>
    onCell(f, move) ? { c: apply(f.c), u: apply(f.u), v: apply(f.v) } : f,
  );
}
// The retained cubic cell can be chosen around any selected square. Flatten its
// normal, then transport the other three axes into XYZ for the ordinary die.
export function extrude(p, opening, cell) {
  const q = p.slice();
  q[cell.axis] *= opening;
  return cell.axis === 3
    ? q
    : rotate(q, [cell.axis, 3], ((1 - opening) * Math.PI) / 2);
}
export function retainFace(f, current) {
  if (onCell(f, current)) return current;
  const axis = f.c[3] ? 3 : f.c.findIndex((n) => n !== 0);
  return { axis, sign: f.c[axis] };
}
export function sourceAddress(start, face, length) {
  const count = Math.min(24, Math.max(0, length - start));
  return count
    ? { index: start + (face % count), echo: face >= count }
    : { index: null, echo: false };
}
export function inscription(value) {
  if (value === null) return '·';
  const special = {
    ' ': '␣',
    '\t': '⇥',
    '\n': '↵',
    '\r': '␍',
    '\r\n': '↵',
    '\u00a0': '⍽',
  };
  return (
    special[value] ??
    (/^[\p{C}\p{Z}]+$/u.test(value)
      ? 'U+' + value.codePointAt(0).toString(16).toUpperCase()
      : value)
  );
}

// Picking a different face halfway through a take can change the cell that
// will become the die. Interpolate the geometry from its exact current frame.
export function foldWeights(cell, pivot, opening) {
  if (!pivot || opening === 0 || opening === 1) return [{ cell, weight: 1 }];
  const t = Math.max(0, 1 - opening / pivot.at),
    blend = t * t * (3 - 2 * t);
  const weights = new Map();
  for (const item of [
    ...pivot.from.map((item) => ({
      ...item,
      weight: item.weight * (1 - blend),
    })),
    { cell, weight: blend },
  ]) {
    const id = item.cell.axis * 2 + Number(item.cell.sign === 1);
    weights.set(id, {
      cell: item.cell,
      weight: (weights.get(id)?.weight ?? 0) + item.weight,
    });
  }
  return [...weights.values()].filter((item) => item.weight > 0);
}
export function foldPoint(p, opening, fold) {
  if (fold.length === 1) return extrude(p, opening, fold[0].cell);
  const q = [0, 0, 0, 0];
  for (const { cell, weight } of fold) {
    const r = extrude(p, opening, cell);
    for (let i = 0; i < 4; i++) q[i] += weight * r[i];
  }
  return q;
}
