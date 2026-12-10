import assert from 'node:assert/strict';
import {
  corners,
  edges,
  faces,
  identity,
  twist,
  rotate,
  inCell,
  onSlice,
  arrangePage,
  recoverPage,
} from '../public/dao/glyph-die/solari-geometry.js';
assert.deepEqual([corners.length, edges.length, faces.length], [16, 32, 24]);
for (const [slice, size] of [
  ['all', 16],
  ['w0', 8],
  ['w1', 8],
  ['f0', 4],
  ['f3', 4],
])
  assert.equal(identity().filter((v) => onSlice(v, slice)).length, size);
const samples = [[], ['א', '👩🏽‍🚀', '\n', ' '], identity().map(String)];
let moves = 0,
  combined = identity();
for (let axis = 0; axis < 4; axis++)
  for (let side = 0; side < 2; side++)
    for (let a = 0; a < 4; a++)
      for (let b = a + 1; b < 4; b++)
        if (a !== axis && b !== axis)
          for (const dir of [-1, 1]) {
            const move = { axis, side, plane: [a, b], dir },
              turned = twist(identity(), move);
            assert.equal(new Set(turned).size, 16);
            assert.equal(turned.filter((dst, src) => dst !== src).length, 8);
            assert.deepEqual(twist(turned, { ...move, dir: -dir }), identity());
            for (const [src, dst] of turned.entries()) {
              const p = inCell(src, move)
                ? rotate(corners[src], move.plane, (dir * Math.PI) / 2)
                : corners[src];
              assert.deepEqual(p.map(Math.round), corners[dst]);
            }
            let q = turned;
            for (let k = 1; k < 4; k++) q = twist(q, move);
            assert.deepEqual(q, identity());
            combined = twist(combined, move);
            for (const values of samples)
              assert.deepEqual(
                recoverPage(arrangePage(values, combined)),
                values,
              );
            moves++;
          }
console.log(
  moves +
    ' directed cubic-cell turns, inverses, four-turn identities, animated endpoints and source recoveries passed.',
);

const {
  surfaces,
  slotOf,
  extrude,
  foldWeights,
  foldPoint,
  sourceAddress,
  facePoint,
  onCell,
  turnSurfaces,
  retainFace,
} = await import('../public/dao/glyph-die/die.js');
assert.equal(new Set(surfaces.map(slotOf)).size, 24);
const verticesOf = (f) =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([u, v]) =>
    facePoint(f, u, v).reduce((n, x, i) => n + (x === 1 ? 1 << i : 0), 0),
  );
assert.equal(
  new Set(
    surfaces.map((f) =>
      verticesOf(f)
        .sort((a, b) => a - b)
        .join(','),
    ),
  ).size,
  24,
);
let carried = surfaces;
for (let axis = 0; axis < 4; axis++)
  for (const sign of [-1, 1]) {
    const cell = { axis, sign };
    assert.equal(surfaces.filter((f) => onCell(f, cell)).length, 6);
    for (const f of surfaces) {
      assert.equal(f.c.filter((x) => x !== 0).length, 2);
      assert.deepEqual(extrude(f.c, 1, cell), f.c);
      assert.ok(Math.abs(extrude(f.c, 0, cell)[3]) < 1e-12);
      assert.ok(onCell(f, retainFace(f, cell)));
    }
    for (let a = 0; a < 4; a++)
      for (let b = a + 1; b < 4; b++)
        if (a !== axis && b !== axis)
          for (const dir of [-1, 1]) {
            const m = { ...cell, plane: [a, b], dir },
              turned = turnSurfaces(surfaces, m);
            assert.equal(new Set(turned.map(slotOf)).size, 24);
            for (let i = 0; i < 24; i++) {
              const expected = verticesOf(surfaces[i]).map((v) =>
                onCell(surfaces[i], cell)
                  ? CubeCodec.turnVertex(v, axis, Number(sign === 1), a, b, dir)
                  : v,
              );
              assert.deepEqual(verticesOf(turned[i]), expected);
            }
            assert.deepEqual(
              turnSurfaces(turned, { ...m, dir: -dir }),
              surfaces,
            );
            let four = turned;
            for (let k = 1; k < 4; k++) four = turnSurfaces(four, m);
            assert.deepEqual(four, surfaces);
            carried = turnSurfaces(carried, m);
            assert.equal(new Set(carried.map(slotOf)).size, 24);
          }
  }
for (const len of [0, 1, 6, 7, 23, 24, 45])
  for (let start = 0; start < Math.max(1, len); start++) {
    const addresses = surfaces.map((_, i) => sourceAddress(start, i, len));
    assert.ok(
      addresses.every((a) =>
        len ? a.index >= start && a.index < len : a.index === null,
      ),
    );
    assert.equal(
      addresses.filter((a) => a.echo).length,
      len ? Math.max(0, 24 - (len - start)) : 0,
    );
  }
const old = { axis: 3, sign: 1 },
  next = { axis: 1, sign: -1 },
  pivot = { at: 0.42, from: [{ cell: old, weight: 1 }] };
for (const p of corners) {
  assert.deepEqual(
    foldPoint(p, 0.42, foldWeights(next, pivot, 0.42)),
    extrude(p, 0.42, old),
  );
  assert.deepEqual(
    foldPoint(p, 0, foldWeights(next, pivot, 0)),
    extrude(p, 0, next),
  );
}
console.log(
  'All 24 square-face frames, 8 closing cells, 48 directed face turns, mid-take retargets and short-window repeats passed.',
);
