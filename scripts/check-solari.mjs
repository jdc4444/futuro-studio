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
