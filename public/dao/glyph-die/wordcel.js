// A wordcel is the same object in every coordinate lens. Render just the visible line or plane.
export const side = 5;
export const sator = 'SATORAREPOTENETOPERAROTAS';
export const mod = (n) => ((n % side) + side) % side;

export function wordDie(page, sum) {
  const phase = mod(sum);
  const faces = Array.from(
    { length: side },
    (_, k) => page[side * mod(phase - k) + k] ?? null,
  );
  return { faces, phase };
}

export function plane(page, { across, down, flipX, flipY, slice }) {
  const coord = (index, reversed) => (reversed ? side - 1 - index : index);
  return Array.from({ length: down === null ? 1 : side }, (_, j) =>
    Array.from({ length: side }, (_, i) => {
      const x = coord(i, flipX);
      const y = down === null ? 0 : coord(j, flipY);
      // Axes are interchangeable in the sum. Pick the lowest displayed axis as
      // the inscription index so transposing the lens transposes the ink as well.
      const face = down === null || across < down ? x : y;
      return { ...wordDie(page, x + y + slice), face, x, y };
    }),
  );
}

export function recover(line) {
  if (new Set(line.map((die) => die.phase)).size !== side)
    throw new Error('Five distinct phases are required.');
  const page = Array(side * side).fill(null);
  for (const { faces, phase } of line) {
    for (let k = 0; k < side; k++) page[side * mod(phase - k) + k] = faces[k];
  }
  return page.filter((glyph) => glyph !== null);
}
