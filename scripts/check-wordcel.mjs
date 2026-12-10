import assert from 'node:assert/strict';
import { plane, recover, sator } from '../public/dao/glyph-die/wordcel.js';

const normal = { across: 1n, down: 2n, flipX: false, flipY: false, slice: 0 };
const ink = (rows) =>
  rows.map((row) => row.map((die) => die.faces[die.face]).join(''));
const classic = ink(plane(Array.from(sator), normal));
assert.deepEqual(classic, ['SATOR', 'AREPO', 'TENET', 'OPERA', 'ROTAS']);

// Distinct tokens expose wrong permutations that a palindrome would hide.
const tokens = [
  ...Array.from({ length: 20 }, (_, i) => String(i)),
  ' ',
  '\n',
  '👩🏽‍🚀',
  'e\u0301',
  'א',
];
assert.notDeepEqual(
  ink(plane(tokens, normal)),
  ink(plane(tokens, { ...normal, across: 2n, down: 1n })),
);
let lines = 0;
for (const length of [0, 1, 9, 24, 25]) {
  const page = tokens.slice(0, length);
  for (const [across, down] of [
    [1n, null],
    [1n, 2n],
    [2n, 1n],
    [177n, 10n ** 80n],
    [10n ** 80n, 177n],
  ]) {
    for (let slice = 0; slice < 5; slice++)
      for (const flipX of [false, true])
        for (const flipY of [false, true]) {
          const rows = plane(page, { across, down, flipX, flipY, slice });
          const columns =
            down === null
              ? []
              : rows[0].map((_, i) => rows.map((row) => row[i]));
          for (const line of [...rows, ...columns]) {
            assert.deepEqual(recover(line), page);
            lines++;
          }
        }
  }
}
console.log(lines + ' coordinate lines recovered exactly.');
