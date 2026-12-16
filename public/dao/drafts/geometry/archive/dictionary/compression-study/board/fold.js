/* Exact axis contractions of binary vertex labels on Q4; wire order is MSB first. */
(function (root) {
  'use strict';
  const bases = Array.from({length: 16}, (_, mask) =>
    Array.from({length: 16}, (_, v) => v).filter(v => (v & mask) === 0));
  const bit = (word, v) => (word >> (15 - v)) & 1;
  let lookup;

  function makeLookup() {
    const table = new Uint32Array(65536);
    for (let word = 0; word < table.length; word++) {
      let mask = 0;
      for (let axis = 0; axis < 4; axis++) {
        const step = 1 << axis;
        if (bases[step].every(v => bit(word, v) === bit(word, v | step))) mask |= step;
      }
      // A leading sentinel stores this codeword's own length in the table only.
      let code = 16 + mask;
      for (const v of bases[mask]) code = code * 2 + bit(word, v);
      table[word] = code;
    }
    return table;
  }

  function encode(input) {
    lookup ||= makeLookup();
    const pages = Math.floor(input.length / 2);
    const out = new Uint8Array(Math.ceil((20 * pages + 8 * (input.length % 2)) / 8));
    let cursor = 0, buffer = 0, pending = 0;
    function append(value, width) {
      buffer = (buffer << width) | value;
      pending += width;
      while (pending >= 8) {
        pending -= 8;
        out[cursor++] = (buffer >>> pending) & 255;
      }
      buffer &= (1 << pending) - 1;
    }
    for (let i = 0; i < 2 * pages; i += 2) {
      const code = lookup[input[i] * 256 + input[i+1]];
      const width = 31 - Math.clz32(code);
      append(code ^ (1 << width), width);
    }
    if (input.length % 2) append(input[input.length-1], 8);
    if (pending) out[cursor++] = buffer << (8-pending);
    return out.subarray(0, cursor);
  }

  function decode(body, size) {
    const pages = Math.floor(size / 2);
    // Even a constant page costs five bits: mask + one representative.
    if (5 * pages + 8 * (size % 2) > 8 * body.length) throw new Error('Truncated Q4 pages');
    const out = new Uint8Array(size);
    let cursor = 0;
    function read(width) {
      if (cursor + width > 8 * body.length) throw new Error('Incomplete Q4 codeword');
      let value = 0;
      for (let i = 0; i < width; i++, cursor++)
        value = 2 * value + ((body[Math.floor(cursor/8)] >> (7 - cursor % 8)) & 1);
      return value;
    }
    for (let p = 0; p < pages; p++) {
      const mask = read(4);
      const base = bases[mask];
      const labels = read(base.length);
      let word = 0;
      for (let v = 0; v < 16; v++) {
        const index = base.indexOf(v & ~mask);
        word = 2 * word + ((labels >> (base.length - 1 - index)) & 1);
      }
      out[2*p] = word >> 8;
      out[2*p+1] = word & 255;
    }
    if (size % 2) out[size-1] = read(8);
    const padding = 8 * body.length - cursor;
    if (padding > 7 || read(padding) !== 0) throw new Error('Invalid Q4 trailing bits');
    return out;
  }
  function inspect(word) {
    if (!Number.isInteger(word) || word < 0 || word > 65535) throw new RangeError('Expected two source bytes');
    lookup ||= makeLookup();
    const code = lookup[word];
    const width = 31 - Math.clz32(code);
    const mask = (code >>> (width - 4)) & 15;
    const vertices = bases[mask].slice();
    return {mask, vertices, labels: vertices.map(v => bit(word, v))};
  }

  root.CubeFold = {encode, decode, inspect};
  if (typeof module !== 'undefined' && module.exports) module.exports = root.CubeFold;
})(globalThis);
