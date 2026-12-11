import './codec/frozen-phrases.js';

const hex = (n) => '0x' + n.toString(16).padStart(2, '0').toUpperCase();
const literal = (n) =>
  'literal ' +
  hex(n) +
  (n >= 32 && n <= 126 ? ' “' + String.fromCharCode(n) + '”' : '');

export function explainByte(packet, index) {
  const { bytes, headerBytes, mode, encoding, rawBytes } = packet;
  if (index === 0) return mode + ' flag · ' + encoding;
  if (index < headerBytes)
    return 'source length field · ' + rawBytes + ' bytes';
  if (mode === 'Literal')
    return (
      literal(bytes[index]) + ' · source byte ' + (index - headerBytes + 1)
    );
  if (mode === 'Q4 fold') return describeFold(packet, index);

  for (let pos = headerBytes; pos < bytes.length;) {
    const tag = bytes[pos];
    if (tag < 128) {
      if (index === pos) return 'start of ' + (tag + 1) + ' literal bytes';
      if (index <= pos + tag + 1) return literal(bytes[index]);
      pos += tag + 2;
    } else if (mode === 'Frozen phrases') {
      if (index === pos)
        return (
          'frozen phrase ' +
          (tag - 128) +
          ' · “' +
          globalThis.CUBE_PHRASES[tag - 128] +
          '”'
        );
      pos++;
    } else {
      const distance = bytes[pos + 1] * 256 + bytes[pos + 2];
      if (index < pos + 3)
        return (
          'copy ' + (tag - 128 + 4) + ' bytes from ' + distance + ' bytes back'
        );
      pos += 3;
    }
  }
}

function describeFold({ bytes, headerBytes, rawBytes }, index) {
  const bit = (i) =>
    (bytes[headerBytes + Math.floor(i / 8)] >> (7 - (i % 8))) & 1;
  const first = (index - headerBytes) * 8,
    last = first + 8;
  let pos = 0;
  const pieces = [];
  for (let pair = 0; pair < Math.floor(rawBytes / 2) && pos < last; pair++) {
    const start = pos;
    const mask =
      bit(pos) * 8 + bit(pos + 1) * 4 + bit(pos + 2) * 2 + bit(pos + 3);
    const axes = ['x', 'y', 'z', 'w'].filter((_, i) => (mask >> i) & 1);
    pos += 4 + 2 ** (4 - axes.length);
    if (pos > first && start < last)
      pieces.push(
        'source pair ' +
          (pair + 1) +
          (axes.length ? ' folded on ' + axes.join(',') : ' with all labels'),
      );
  }
  if (pos < last && rawBytes % 2) {
    if (pos + 8 > first) pieces.push('last literal byte');
    pos += 8;
  }
  if (pos < last) pieces.push('zero padding');
  return pieces.join(' + ');
}
