// Edition 1 of the frozen Geometry codec runs entirely on this device.
import './codec/frozen-phrases.js';
import './codec/fold.js';
import './codec/codec.js';

self.onmessage = ({ data: input }) => {
  try {
    const packet = CubeCodec.encode(input);
    if (CubeCodec.decode(packet.bytes) !== input)
      throw new Error('The packet did not reproduce the source.');
    const segmenter =
      typeof Intl.Segmenter === 'function' &&
      new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const glyphs = segmenter
      ? Array.from(segmenter.segment(input), (part) => part.segment)
      : Array.from(input);
    self.postMessage(
      { packet, glyphs, unit: segmenter ? 'graphemes' : 'code points' },
      [packet.bytes.buffer],
    );
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
