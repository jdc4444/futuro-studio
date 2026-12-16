/* Q4 packet edition 1. Shared by the browser and the offline replay. */
(function (root) {
  'use strict';

  const MAX_DISTANCE = 65535;
  const MAX_MATCH = 131;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8', {fatal: true, ignoreBOM: true});

  if (!root.CUBE_PHRASES && typeof module !== 'undefined' && module.exports)
    require('./frozen-phrases.js');
  if (!root.CUBE_PHRASES || root.CUBE_PHRASES.length !== 128) throw new Error('Missing frozen v1 codebook');
  const fold = root.CubeFold || (typeof module !== 'undefined' && module.exports && require('./fold.js'));
  if (!fold) throw new Error('Missing Q4 fold codec');
  const phrases = root.CUBE_PHRASES.map(s => encoder.encode(s));
  const byFirst = Array.from({length: 256}, () => []);
  phrases.forEach((bytes, id) => byFirst[bytes[0]].push(id));
  for (const group of byFirst) group.sort((a,b) => phrases[b].length - phrases[a].length || a-b);

  function frozenPhrases(input) {
    const body = [];
    let pending = 0;
    function literals(end) {
      while (pending < end) {
        const n = Math.min(128, end - pending);
        body.push(n - 1);
        for (let j = 0; j < n; j++) body.push(input[pending++]);
      }
    }
    for (let i = 0; i < input.length;) {
      let match = -1;
      for (const id of byFirst[input[i]]) {
        const p = phrases[id];
        if (p.length < 2 || i+p.length > input.length) continue;
        let j = 1;
        while (j < p.length && input[i+j] === p[j]) j++;
        if (j === p.length) { match = id; break; }
      }
      if (match < 0) { i++; continue; }
      literals(i);
      body.push(128 + match);
      i += phrases[match].length;
      pending = i;
    }
    literals(input.length);
    return Uint8Array.from(body);
  }

  function lengthHeader(n) {
    const out = [];
    do {
      const low = n % 128;
      n = Math.floor(n / 128);
      out.push(low + (n ? 128 : 0));
    } while (n);
    return out;
  }

  // Greedy LZ parse. A collision only changes the next candidate; every copied
  // byte is compared to the input. Overlapping copies implement periodic runs.
  function compress(input) {
    const latest = new Map();
    const output = [];
    let literal = 0;
    function flush(end) {
      while (literal < end) {
        const count = Math.min(128, end - literal);
        output.push(count - 1);
        for (let j = 0; j < count; j++) output.push(input[literal++]);
      }
    }
    function key(i) {
      return ((input[i] * 251 + input[i+1]) * 251 + input[i+2]) & 65535;
    }
    let i = 0;
    while (i + 3 < input.length) {
      const hash = key(i);
      const prev = latest.get(hash);
      latest.set(hash, i);
      let length = 0;
      if (prev !== undefined && i - prev <= MAX_DISTANCE) {
        const end = Math.min(MAX_MATCH, input.length - i);
        while (length < end && input[i+length] === input[prev+length]) length++;
      }
      if (length < 4) { i++; continue; }
      flush(i);
      const distance = i - prev;
      output.push(128 + length - 4, distance >> 8, distance & 255);
      for (let j = i + 1; j < i + length && j + 2 < input.length; j++) latest.set(key(j), j);
      i += length;
      literal = i;
    }
    flush(input.length);
    return Uint8Array.from(output);
  }

  function encodeBytes(input, utf16 = false, strategy = 'shortest') {
    if (!(input instanceof Uint8Array)) throw new TypeError('Expected bytes');
    if (strategy !== 'shortest' && strategy !== 'fold') throw new Error('Unknown packet strategy');
    const geometric = fold.encode(input);
    const packed = compress(input);
    const frozen = frozenPhrases(input);
    let body = input, flag = 0, mode = 'Literal';
    if (frozen.length < body.length) { body = frozen; flag = 4; mode = 'Frozen phrases'; }
    if (packed.length < body.length) { body = packed; flag = 1; mode = 'Back-reference'; }
    if (strategy === 'fold' || geometric.length < body.length) { body = geometric; flag = 8; mode = 'Q4 fold'; }
    const header = lengthHeader(input.length);
    const bytes = new Uint8Array(1 + header.length + body.length);
    bytes[0] = (utf16 ? 2 : 0) + flag;
    bytes.set(header, 1);
    bytes.set(body, 1 + header.length);
    return {bytes, rawBytes: input.length, mode,
      candidateBytes: {literal: 1+header.length+input.length, frozen: 1+header.length+frozen.length, copy: 1+header.length+packed.length, fold: 1+header.length+geometric.length},
      encoding: utf16 ? 'UTF-16LE' : 'UTF-8', headerBytes: header.length + 1};
  }

  function encode(text, strategy = 'shortest') {
    if (typeof text !== 'string') throw new TypeError('Expected text');
    // TextEncoder replaces isolated surrogate code units. Preserve them exactly
    // via a flagged UTF-16LE payload, leaving ordinary Unicode on UTF-8.
    if (!/[\uD800-\uDFFF]/u.test(text)) return encodeBytes(encoder.encode(text), false, strategy);
    const bytes = new Uint8Array(2 * text.length);
    for (let i = 0; i < text.length; i++) {
      const u = text.charCodeAt(i);
      bytes[2*i] = u & 255;
      bytes[2*i+1] = u >> 8;
    }
    return encodeBytes(bytes, true, strategy);
  }

  function decodeBytes(packet) {
    if (!(packet instanceof Uint8Array) || packet.length < 2 || ![0,1,2,3,4,6,8,10].includes(packet[0]))
      throw new Error('Invalid packet header');
    let i = 1, size = 0, scale = 1;
    while (true) {
      if (i === packet.length || !Number.isSafeInteger(scale)) throw new Error('Invalid length');
      const byte = packet[i++];
      size += (byte & 127) * scale;
      if (!Number.isSafeInteger(size)) throw new Error('Invalid length');
      if (byte < 128) {
        if (i > 2 && byte === 0) throw new Error('Noncanonical length');
        break;
      }
      scale *= 128;
    }
    if ((packet[0] & 2) && size % 2 !== 0) throw new Error('Incomplete UTF-16 code unit');
    const algorithm = packet[0] & ~2;
    if (algorithm === 0) {
      if (packet.length - i !== size) throw new Error('Literal length mismatch');
      return packet.slice(i);
    }
    if (algorithm === 8) return fold.decode(packet.subarray(i), size);
    const maxPerByte = algorithm === 4 ? Math.max(...phrases.map(p => p.length)) : MAX_MATCH/3;
    if (size > Math.floor((packet.length-i)*maxPerByte)) throw new Error('Impossible copy length');
    const out = new Uint8Array(size);
    let pos = 0;
    while (i < packet.length) {
      const tag = packet[i++];
      if (tag < 128) {
        const n = tag + 1;
        if (i+n > packet.length || pos+n > size) throw new Error('Invalid literal block');
        out.set(packet.subarray(i, i+n), pos);
        pos += n; i += n;
      } else if (algorithm === 4) {
        const word = phrases[tag-128];
        if (pos+word.length > size) throw new Error('Phrase exceeds stated length');
        out.set(word, pos); pos += word.length;
      } else {
        const n = tag - 128 + 4;
        if (i+2 > packet.length || pos+n > size) throw new Error('Invalid copy block');
        const distance = packet[i++]*256 + packet[i++];
        if (distance === 0 || distance > pos) throw new Error('Invalid backwards distance');
        for (let j = 0; j < n; j++) { out[pos] = out[pos-distance]; pos++; }
      }
    }
    if (pos !== size) throw new Error('Truncated packet');
    return out;
  }

  function decode(packet) {
    const bytes = decodeBytes(packet);
    if (!(packet[0] & 2)) return decoder.decode(bytes);
    const chunks = [];
    let block = [];
    for (let i = 0; i < bytes.length; i += 2) {
      block.push(bytes[i] + 256 * bytes[i+1]);
      if (block.length === 8192) { chunks.push(String.fromCharCode(...block)); block = []; }
    }
    return chunks.join('') + String.fromCharCode(...block);
  }

  // Q4 vertices have little-endian axis coordinates x,y,z,w. On the
  // selected side, a +90-degree turn sends (a,b) to (1-b,a).
  function turnVertex(vertex, facetAxis, sideBit, a, b, dir = 1) {
    const axes = [facetAxis,a,b];
    if (!Number.isInteger(vertex) || vertex < 0 || vertex >= 16 ||
        axes.some(axis => !Number.isInteger(axis) || axis < 0 || axis > 3) ||
        new Set(axes).size !== 3 || ![0,1].includes(sideBit) || ![-1,1].includes(dir))
      throw new RangeError('Invalid Q4 facet turn');
    if (((vertex >> facetAxis) & 1) !== sideBit) return vertex;
    const va = (vertex >> a) & 1, vb = (vertex >> b) & 1;
    const na = dir === 1 ? 1-vb : vb, nb = dir === 1 ? va : 1-va;
    return (vertex & ~(1<<a | 1<<b)) | (na<<a) | (nb<<b);
  }

  const api = {encode, decode, encodeBytes, decodeBytes, turnVertex};
  root.CubeCodec = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
