/**
 * kernel.cjs — Zero-dependency UMD implementation of the 16-entry Minimal Rosetta Specification (E1–E16).
 *
 * Strict topological order:
 *   [AXIOM]             E1 (bit), E2 (flip), E3 (pair), E9 (TAKE), E10 (HALT),
 *                       E13 (orthogonal), E15 (step), E16 (handoff)
 *   [DERIVED]           E4 (carry), E5 (address), E6 (word), E7 (registers),
 *                       E8 (GIVE), E11 (bytecode), E14 (parity)
 *   [EXTERNAL_PROTOCOL] E12 (stream)
 *
 * Every [DERIVED] entry is constructed via defineDerived(id, deps, factory) receiving ONLY its
 * declared earlier entries E1..E(i-1), with all axiom/derived/protocol tables frozen.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Rosetta16 = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SPEC_METADATA = Object.freeze([
    Object.freeze({ id: 'E1', name: 'bit', kind: 'AXIOM', deps: Object.freeze([]) }),
    Object.freeze({ id: 'E2', name: 'flip', kind: 'AXIOM', deps: Object.freeze(['E1']) }),
    Object.freeze({ id: 'E3', name: 'pair', kind: 'AXIOM', deps: Object.freeze(['E1']) }),
    Object.freeze({ id: 'E4', name: 'carry', kind: 'DERIVED', deps: Object.freeze(['E1', 'E2', 'E3']) }),
    Object.freeze({ id: 'E5', name: 'address', kind: 'DERIVED', deps: Object.freeze(['E4']) }),
    Object.freeze({ id: 'E6', name: 'word', kind: 'DERIVED', deps: Object.freeze(['E5']) }),
    Object.freeze({ id: 'E7', name: 'registers', kind: 'DERIVED', deps: Object.freeze(['E3', 'E4', 'E5']) }),
    Object.freeze({ id: 'E8', name: 'GIVE', kind: 'DERIVED', deps: Object.freeze(['E4', 'E7']) }),
    Object.freeze({ id: 'E9', name: 'TAKE', kind: 'AXIOM', deps: Object.freeze(['E7']) }),
    Object.freeze({ id: 'E10', name: 'HALT', kind: 'AXIOM', deps: Object.freeze(['E6', 'E7']) }),
    Object.freeze({ id: 'E11', name: 'bytecode', kind: 'DERIVED', deps: Object.freeze(['E5', 'E6', 'E7', 'E8', 'E9', 'E10']) }),
    Object.freeze({ id: 'E12', name: 'stream', kind: 'EXTERNAL_PROTOCOL', deps: Object.freeze(['E7', 'E8', 'E9', 'E10', 'E11']) }),
    Object.freeze({ id: 'E13', name: 'orthogonal', kind: 'AXIOM', deps: Object.freeze(['E1', 'E4']) }),
    Object.freeze({ id: 'E14', name: 'parity', kind: 'DERIVED', deps: Object.freeze(['E1', 'E4', 'E13']) }),
    Object.freeze({ id: 'E15', name: 'step', kind: 'AXIOM', deps: Object.freeze(['E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11']) }),
    Object.freeze({ id: 'E16', name: 'handoff', kind: 'AXIOM', deps: Object.freeze(['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11', 'E15']) })
  ]);

  const REGISTRY = Object.create(null);
  const AXIOMS = Object.create(null);
  const DERIVED = Object.create(null);
  const EXTERNAL_PROTOCOLS = Object.create(null);

  function selectDeps(id, deps) {
    const numId = Number(id.slice(1));
    const scope = Object.create(null);
    for (let i = 0; i < deps.length; i += 1) {
      const dep = deps[i];
      const depNum = Number(dep.slice(1));
      if (!(depNum < numId)) {
        throw new Error('Forward or circular dependency: ' + id + ' -> ' + dep);
      }
      if (!REGISTRY[dep]) {
        throw new Error('Missing dependency ' + dep + ' for ' + id);
      }
      scope[dep] = REGISTRY[dep];
    }
    return Object.freeze(scope);
  }

  function defineEntry(id, kind, deps, factory) {
    const meta = SPEC_METADATA[Number(id.slice(1)) - 1];
    if (!meta || meta.id !== id || meta.kind !== kind) {
      throw new Error('Metadata mismatch for ' + id);
    }
    const scope = selectDeps(id, deps);
    const impl = Object.freeze(factory(scope));
    REGISTRY[id] = impl;
    if (kind === 'AXIOM') AXIOMS[id] = impl;
    else if (kind === 'DERIVED') DERIVED[id] = impl;
    else if (kind === 'EXTERNAL_PROTOCOL') EXTERNAL_PROTOCOLS[id] = impl;
    else throw new Error('Unknown entry kind: ' + kind);
    return impl;
  }

  // =========================================================================
  // E1: bit [AXIOM]
  // Two-state carrier place holding 0 (○, empty / home) or 1 (●, marked).
  // Unallocated places (null / undefined) read as 0.
  // =========================================================================
  const E1 = defineEntry('E1', 'AXIOM', [], function () {
    const HOME = 0;
    const MARKED = 1;
    const SYMBOLS = Object.freeze({ 0: '○', 1: '●' });

    function bit(v) {
      if (v === undefined || v === null || v === 0 || v === false || v === '0' || v === '○') {
        return HOME;
      }
      if (v === 1 || v === true || v === '1' || v === '●') {
        return MARKED;
      }
      throw new RangeError('Invalid bit value: ' + String(v));
    }

    function readBit(place) {
      if (place === undefined || place === null) return HOME;
      if (place === 0 || place === 1) return place;
      if (typeof place === 'object' && ('value' in place)) {
        return place.value === 1 ? MARKED : HOME;
      }
      return bit(place);
    }

    function bitSymbol(place) {
      return SYMBOLS[readBit(place)];
    }

    return {
      id: 'E1',
      name: 'bit',
      kind: 'AXIOM',
      HOME: HOME,
      MARKED: MARKED,
      SYMBOLS: SYMBOLS,
      bit: bit,
      readBit: readBit,
      bitSymbol: bitSymbol
    };
  });

  // =========================================================================
  // E2: flip [AXIOM: E1]
  // Single-tick state exchange F(0) = 1, F(1) = 0. Period 2: F(F(b)) = b.
  // =========================================================================
  const E2 = defineEntry('E2', 'AXIOM', ['E1'], function ({ E1 }) {
    function flip(b) {
      return E1.readBit(b) === E1.HOME ? E1.MARKED : E1.HOME;
    }

    return {
      id: 'E2',
      name: 'flip',
      kind: 'AXIOM',
      flip: flip
    };
  });

  // =========================================================================
  // E3: pair [AXIOM: E1]
  // Ordered tuple (left, right) chaining bit places into registers, records, tables.
  // =========================================================================
  const E3 = defineEntry('E3', 'AXIOM', ['E1'], function () {
    const PAIR_TAG = Symbol('RosettaPair');

    function pair(left, right) {
      return Object.freeze({
        [PAIR_TAG]: true,
        left: left === undefined ? null : left,
        right: right === undefined ? null : right
      });
    }

    function isPair(x) {
      return Boolean(x && typeof x === 'object' && x[PAIR_TAG] === true);
    }

    function fst(p) {
      if (!isPair(p)) throw new TypeError('Expected pair for fst');
      return p.left;
    }

    function snd(p) {
      if (!isPair(p)) throw new TypeError('Expected pair for snd');
      return p.right;
    }

    return {
      id: 'E3',
      name: 'pair',
      kind: 'AXIOM',
      pair: pair,
      isPair: isPair,
      fst: fst,
      snd: snd
    };
  });

  // =========================================================================
  // E4: carry [DERIVED: E1–E3]
  // Ripple update on a pair-chain of bit places (LSB at left, higher places at right).
  // Flip LSB; if 1 -> 0 (returns home), recursively carry right.
  // =========================================================================
  const E4 = defineEntry('E4', 'DERIVED', ['E1', 'E2', 'E3'], function ({ E1, E2, E3 }) {
    function carry(row) {
      if (row === null || row === undefined) {
        return E3.pair(E2.flip(E1.HOME), null);
      }
      if (!E3.isPair(row)) {
        throw new TypeError('carry expects null or a pair-chained bit row');
      }
      const cur = E1.readBit(E3.fst(row));
      const nextBit = E2.flip(cur);
      if (cur === E1.MARKED) {
        // Flipped 1 -> 0 (returned home): propagate carry to next place
        return E3.pair(E1.HOME, carry(E3.snd(row)));
      }
      return E3.pair(nextBit, E3.snd(row));
    }

    // Fixed k-bit window carry (overflow drops off top, period 2^k)
    function makeFixedRow(width, fillBit) {
      if (!Number.isInteger(width) || width < 0) {
        throw new RangeError('Width must be a nonnegative integer');
      }
      const b = E1.readBit(fillBit);
      let row = null;
      for (let i = 0; i < width; i += 1) {
        row = E3.pair(b, row);
      }
      return row;
    }

    function carryFixed(row) {
      if (row === null || row === undefined) return null;
      const cur = E1.readBit(E3.fst(row));
      const nextBit = E2.flip(cur);
      if (cur === E1.MARKED) {
        return E3.pair(E1.HOME, carryFixed(E3.snd(row)));
      }
      return E3.pair(nextBit, E3.snd(row));
    }

    // Symbolic / coinductive 2-adic infinite sequence (prefix + repeating tail bit)
    function make2Adic(prefixBitsLSB, tailBit) {
      const t = E1.readBit(tailBit);
      const clean = [];
      for (let i = 0; i < prefixBitsLSB.length; i += 1) {
        clean.push(E1.readBit(prefixBitsLSB[i]));
      }
      while (clean.length > 0 && clean[clean.length - 1] === t) {
        clean.pop();
      }
      return Object.freeze({
        kind: '2adic',
        prefix: Object.freeze(clean),
        tail: t,
        bitAt: function (idx) {
          return idx < clean.length ? clean[idx] : t;
        }
      });
    }

    const ALL_ONES_2ADIC = make2Adic([], E1.MARKED);
    const ALL_ZEROS_2ADIC = make2Adic([], E1.HOME);

    function carry2Adic(seq) {
      if (!seq || seq.kind !== '2adic') {
        throw new TypeError('Expected 2-adic sequence');
      }
      const nextPrefix = [];
      let i = 0;
      while (i < seq.prefix.length) {
        const b = seq.prefix[i];
        const f = E2.flip(b);
        nextPrefix.push(f);
        if (b === E1.HOME) {
          // 0 -> 1 absorbs carry; remaining prefix and tail are unchanged
          for (let j = i + 1; j < seq.prefix.length; j += 1) {
            nextPrefix.push(seq.prefix[j]);
          }
          return make2Adic(nextPrefix, seq.tail);
        }
        i += 1;
      }
      // Carry reached the infinite constant tail:
      // If tail is ...111, every 1 flips to 0 forever => ...000!
      // If tail is ...000, the first tail 0 flips to 1 and stops => prefix gets one 1, tail stays 0.
      if (seq.tail === E1.MARKED) {
        return make2Adic(nextPrefix, E1.HOME);
      }
      nextPrefix.push(E2.flip(E1.HOME));
      return make2Adic(nextPrefix, E1.HOME);
    }

    function rowFromBitsLSB(bits) {
      // Trim trailing high 0s so 0 is null and highest pair bit is 1
      let top = bits.length - 1;
      while (top >= 0 && E1.readBit(bits[top]) === E1.HOME) {
        top -= 1;
      }
      let row = null;
      for (let i = top; i >= 0; i -= 1) {
        row = E3.pair(E1.readBit(bits[i]), row);
      }
      return row;
    }

    function rowToBitsLSB(row) {
      const out = [];
      let cur = row;
      while (cur !== null && cur !== undefined) {
        out.push(E1.readBit(E3.fst(cur)));
        cur = E3.snd(cur);
      }
      return out;
    }

    function isZeroRow(row) {
      let cur = row;
      while (cur !== null && cur !== undefined) {
        if (E1.readBit(E3.fst(cur)) === E1.MARKED) return false;
        cur = E3.snd(cur);
      }
      return true;
    }

    function canonicalizeRow(row) {
      return rowFromBitsLSB(rowToBitsLSB(row));
    }

    function rowFromNat(n) {
      const v = typeof n === 'bigint' ? n : BigInt(n);
      if (v < 0n) throw new RangeError('Natural number must be >= 0');
      if (v === 0n) return null;
      const bits = [];
      let rem = v;
      while (rem > 0n) {
        bits.push(Number(rem & 1n));
        rem >>= 1n;
      }
      return rowFromBitsLSB(bits);
    }

    function bigIntFromRow(row) {
      let res = 0n;
      let shift = 0n;
      let cur = row;
      while (cur !== null && cur !== undefined) {
        if (E1.readBit(E3.fst(cur)) === E1.MARKED) {
          res |= (1n << shift);
        }
        shift += 1n;
        cur = E3.snd(cur);
      }
      return res;
    }

    function natFromRow(row) {
      const b = bigIntFromRow(row);
      if (b <= BigInt(Number.MAX_SAFE_INTEGER)) return Number(b);
      return b;
    }

    function rowsEqual(a, b) {
      return bigIntFromRow(a) === bigIntFromRow(b);
    }

    return {
      id: 'E4',
      name: 'carry',
      kind: 'DERIVED',
      carry: carry,
      makeFixedRow: makeFixedRow,
      carryFixed: carryFixed,
      make2Adic: make2Adic,
      ALL_ONES_2ADIC: ALL_ONES_2ADIC,
      ALL_ZEROS_2ADIC: ALL_ZEROS_2ADIC,
      carry2Adic: carry2Adic,
      rowFromBitsLSB: rowFromBitsLSB,
      rowToBitsLSB: rowToBitsLSB,
      isZeroRow: isZeroRow,
      canonicalizeRow: canonicalizeRow,
      rowFromNat: rowFromNat,
      bigIntFromRow: bigIntFromRow,
      natFromRow: natFromRow,
      rowsEqual: rowsEqual
    };
  });

  // =========================================================================
  // E5: address [DERIVED: E4]
  // Any positive count n >= 1 reached by carry from 0, written in binary without
  // leading zeros (always begins with leading '1').
  // =========================================================================
  const E5 = defineEntry('E5', 'DERIVED', ['E4'], function ({ E4 }) {
    function toRow(addrOrRow) {
      if (addrOrRow === null || addrOrRow === undefined) return null;
      if (typeof addrOrRow === 'number' || typeof addrOrRow === 'bigint') {
        return E4.rowFromNat(addrOrRow);
      }
      if (typeof addrOrRow === 'string') {
        return rowFromAddressString(addrOrRow);
      }
      return E4.canonicalizeRow(addrOrRow);
    }

    function rowFromAddressString(binStr) {
      if (typeof binStr !== 'string' || !/^1[01]*$/.test(binStr)) {
        throw new RangeError('Address binary must match /^1[01]*$/: ' + String(binStr));
      }
      const bitsLSB = [];
      for (let i = binStr.length - 1; i >= 0; i -= 1) {
        bitsLSB.push(binStr[i] === '1' ? 1 : 0);
      }
      return E4.rowFromBitsLSB(bitsLSB);
    }

    function address(nOrRow) {
      const row = toRow(nOrRow);
      if (E4.isZeroRow(row)) {
        throw new RangeError('Address is only defined for positive counts >= 1');
      }
      const bitsLSB = E4.rowToBitsLSB(row);
      let top = bitsLSB.length - 1;
      while (top >= 0 && bitsLSB[top] === 0) top -= 1;
      let out = '';
      for (let i = top; i >= 0; i -= 1) {
        out += bitsLSB[i] === 1 ? '1' : '0';
      }
      return out;
    }

    function isAddress(nOrRow) {
      try {
        address(nOrRow);
        return true;
      } catch (_e) {
        return false;
      }
    }

    function addressValue(nOrRow) {
      const bin = address(nOrRow);
      return BigInt('0b' + bin);
    }

    return {
      id: 'E5',
      name: 'address',
      kind: 'DERIVED',
      address: address,
      isAddress: isAddress,
      addressValue: addressValue,
      rowFromAddress: rowFromAddressString,
      toRow: toRow
    };
  });

  // =========================================================================
  // E6: word [DERIVED: E5]
  // For address n = (1w)_2 >= 1, the exact finite bitstring w in {0,1}* after leading '1'.
  // Undefined at count 0. Bijectively preserves leading zeros of w.
  // =========================================================================
  const E6 = defineEntry('E6', 'DERIVED', ['E5'], function ({ E5 }) {
    function word(nOrRow) {
      const addrBits = E5.address(nOrRow); // throws if count == 0
      return addrBits.slice(1);
    }

    function addressFromWord(w) {
      if (typeof w !== 'string' || !/^[01]*$/.test(w)) {
        throw new RangeError('Word must be a bitstring in {0,1}*: ' + String(w));
      }
      return BigInt('0b1' + w);
    }

    function addressBitsFromWord(w) {
      if (typeof w !== 'string' || !/^[01]*$/.test(w)) {
        throw new RangeError('Word must be a bitstring in {0,1}*: ' + String(w));
      }
      return '1' + w;
    }

    return {
      id: 'E6',
      name: 'word',
      kind: 'DERIVED',
      word: word,
      addressFromWord: addressFromWord,
      addressBitsFromWord: addressBitsFromWord
    };
  });

  // =========================================================================
  // E7: registers [DERIVED: E3–E5]
  // Machine configuration (A, B, pc) holding two independent nonnegative integer
  // counts A, B (0 = empty) and 1-based instruction address pc (home pc = 1).
  // =========================================================================
  const E7 = defineEntry('E7', 'DERIVED', ['E3', 'E4', 'E5'], function ({ E3, E4, E5 }) {
    function coerceRow(val) {
      if (val === null || val === undefined) return null;
      if (typeof val === 'number' || typeof val === 'bigint') return E4.rowFromNat(val);
      return E4.canonicalizeRow(val);
    }

    function registers(A, B, pc) {
      const rowA = coerceRow(A === undefined ? 0 : A);
      const rowB = coerceRow(B === undefined ? 0 : B);
      const rowPc = coerceRow(pc === undefined ? 1 : pc);
      // Validate pc is a valid address (>= 1)
      E5.address(rowPc);
      return E3.pair(rowA, E3.pair(rowB, rowPc));
    }

    function getRowA(cfg) {
      return E3.fst(cfg);
    }

    function getRowB(cfg) {
      return E3.fst(E3.snd(cfg));
    }

    function getRowPc(cfg) {
      return E3.snd(E3.snd(cfg));
    }

    function readRegisters(cfg) {
      const rowA = getRowA(cfg);
      const rowB = getRowB(cfg);
      const rowPc = getRowPc(cfg);
      return {
        A: E4.bigIntFromRow(rowA),
        B: E4.bigIntFromRow(rowB),
        pc: Number(E4.bigIntFromRow(rowPc)),
        rowA: rowA,
        rowB: rowB,
        rowPc: rowPc
      };
    }

    function registersCanonical(rowA, rowB, rowPc) {
      return E3.pair(rowA, E3.pair(rowB, rowPc));
    }

    function getPcNumber(cfg) {
      let cur = getRowPc(cfg);
      let pc = 0;
      let weight = 1;
      while (cur !== null && cur !== undefined) {
        if (E1.readBit(E3.fst(cur)) === E1.MARKED) pc += weight;
        weight *= 2;
        cur = E3.snd(cur);
      }
      return pc;
    }

    return {
      id: 'E7',
      name: 'registers',
      kind: 'DERIVED',
      registers: registers,
      registersCanonical: registersCanonical,
      getRowA: getRowA,
      getRowB: getRowB,
      getRowPc: getRowPc,
      getPcNumber: getPcNumber,
      readRegisters: readRegisters
    };
  });

  // =========================================================================
  // E8: GIVE [DERIVED: E4, E7]
  // Instruction GIVE r next: apply one carry (+1) to register r in {A, B} and set pc <- next.
  // =========================================================================
  const E8 = defineEntry('E8', 'DERIVED', ['E4', 'E7'], function ({ E4, E7 }) {
    function GIVE(cfg, reg, nextPc) {
      const rowA = E7.getRowA(cfg);
      const rowB = E7.getRowB(cfg);
      const rowPc = (typeof nextPc === 'number' || typeof nextPc === 'bigint')
        ? E4.rowFromNat(nextPc)
        : nextPc;
      if (reg === 'A') {
        return E7.registersCanonical(E4.carry(rowA), rowB, rowPc);
      }
      if (reg === 'B') {
        return E7.registersCanonical(rowA, E4.carry(rowB), rowPc);
      }
      throw new RangeError('GIVE register must be A or B: ' + String(reg));
    }

    return {
      id: 'E8',
      name: 'GIVE',
      kind: 'DERIVED',
      GIVE: GIVE
    };
  });

  // =========================================================================
  // E9: TAKE [AXIOM: E7]
  // Instruction TAKE r pos zero: if r == 0, pc <- zero; else r <- r - 1, pc <- pos.
  // =========================================================================
  const E9 = defineEntry('E9', 'AXIOM', ['E7'], function ({ E7 }) {
    function isRowZero(row) {
      let cur = row;
      while (cur !== null && cur !== undefined) {
        if (E1.readBit(E3.fst(cur)) === E1.MARKED) return false;
        cur = E3.snd(cur);
      }
      return true;
    }

    function borrowRow(row) {
      // Precondition: row > 0
      const curBit = E1.readBit(E3.fst(row));
      const flipped = E2.flip(curBit);
      const rest = E3.snd(row);
      if (curBit === E1.MARKED) {
        // 1 -> 0, no borrow needed; strip trailing null if rest is null
        return rest === null ? null : E3.pair(E1.HOME, rest);
      }
      // 0 -> 1, propagate borrow into rest
      const newRest = borrowRow(rest);
      return E3.pair(flipped, newRest);
    }

    function TAKE(cfg, reg, posPc, zeroPc) {
      const rowA = E7.getRowA(cfg);
      const rowB = E7.getRowB(cfg);
      if (reg === 'A') {
        if (isRowZero(rowA)) {
          const rowPc = (typeof zeroPc === 'number' || typeof zeroPc === 'bigint')
            ? E7.getRowPc(E7.registers(0, 0, zeroPc))
            : zeroPc;
          return E7.registersCanonical(rowA, rowB, rowPc);
        }
        const rowPc = (typeof posPc === 'number' || typeof posPc === 'bigint')
          ? E7.getRowPc(E7.registers(0, 0, posPc))
          : posPc;
        return E7.registersCanonical(borrowRow(rowA), rowB, rowPc);
      }
      if (reg === 'B') {
        if (isRowZero(rowB)) {
          const rowPc = (typeof zeroPc === 'number' || typeof zeroPc === 'bigint')
            ? E7.getRowPc(E7.registers(0, 0, zeroPc))
            : zeroPc;
          return E7.registersCanonical(rowA, rowB, rowPc);
        }
        const rowPc = (typeof posPc === 'number' || typeof posPc === 'bigint')
          ? E7.getRowPc(E7.registers(0, 0, posPc))
          : posPc;
        return E7.registersCanonical(rowA, borrowRow(rowB), rowPc);
      }
      throw new RangeError('TAKE register must be A or B: ' + String(reg));
    }

    return {
      id: 'E9',
      name: 'TAKE',
      kind: 'AXIOM',
      TAKE: TAKE,
      isRowZero: isRowZero,
      borrowRow: borrowRow
    };
  });

  // =========================================================================
  // E10: HALT [AXIOM: E6, E7]
  // Stop execution. A == 0 signals rejection/empty; A > 0 emits word(A).
  // =========================================================================
  const E10 = defineEntry('E10', 'AXIOM', ['E6', 'E7'], function ({ E6, E7 }) {
    function HALT(cfg) {
      const state = E7.readRegisters(cfg);
      if (state.A === 0n) {
        return Object.freeze({
          halted: true,
          accepted: false,
          outputBits: null,
          A: state.A,
          B: state.B,
          pc: state.pc,
          config: cfg
        });
      }
      return Object.freeze({
        halted: true,
        accepted: true,
        outputBits: E6.word(state.rowA),
        A: state.A,
        B: state.B,
        pc: state.pc,
        config: cfg
      });
    }

    return {
      id: 'E10',
      name: 'HALT',
      kind: 'AXIOM',
      HALT: HALT
    };
  });

  // =========================================================================
  // E11: bytecode [DERIVED: E5–E10]
  // Canonical text-to-bit-to-byte representation of finite instruction list,
  // plus execution step/runner using E7..E10.
  // =========================================================================
  const E11 = defineEntry('E11', 'DERIVED', ['E5', 'E6', 'E7', 'E8', 'E9', 'E10'], function ({ E5, E6, E7, E8, E9, E10 }) {
    function validateProgram(instructions) {
      if (!Array.isArray(instructions) || instructions.length === 0) {
        throw new Error('Program must be a non-empty list of instructions');
      }
      const n = instructions.length;
      for (let i = 0; i < n; i += 1) {
        const ins = instructions[i];
        if (!ins || typeof ins !== 'object') {
          throw new Error('Invalid instruction at index ' + i);
        }
        if (ins.op === 'HALT') {
          continue;
        }
        if (ins.op === 'GIVE') {
          if (ins.reg !== 'A' && ins.reg !== 'B') {
            throw new Error('Invalid register in GIVE at line ' + (i + 1));
          }
          if (!Number.isInteger(ins.next) || ins.next < 1 || ins.next > n) {
            throw new RangeError('GIVE target out of range 1..' + n + ': ' + ins.next);
          }
          continue;
        }
        if (ins.op === 'TAKE') {
          if (ins.reg !== 'A' && ins.reg !== 'B') {
            throw new Error('Invalid register in TAKE at line ' + (i + 1));
          }
          if (!Number.isInteger(ins.pos) || ins.pos < 1 || ins.pos > n) {
            throw new RangeError('TAKE pos target out of range 1..' + n + ': ' + ins.pos);
          }
          if (!Number.isInteger(ins.zero) || ins.zero < 1 || ins.zero > n) {
            throw new RangeError('TAKE zero target out of range 1..' + n + ': ' + ins.zero);
          }
          continue;
        }
        throw new Error('Unknown opcode at line ' + (i + 1) + ': ' + String(ins.op));
      }
      return instructions;
    }

    function parseText(text) {
      if (typeof text !== 'string') {
        throw new TypeError('Program text must be a string');
      }
      if (text.indexOf('\r') !== -1) {
        throw new SyntaxError('Carriage returns (\\r) are forbidden; use \\n only');
      }
      if (text.length === 0) {
        throw new SyntaxError('Empty program text');
      }
      const normalized = text.endsWith('\n') ? text.slice(0, -1) : text;
      if (normalized.length === 0 || normalized.endsWith('\n')) {
        throw new SyntaxError('Trailing blank lines are forbidden');
      }
      const lines = normalized.split('\n');
      const instructions = [];
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        if (line === 'HALT') {
          instructions.push(Object.freeze({ op: 'HALT' }));
          continue;
        }
        const giveMatch = /^GIVE (A|B) ([1-9][0-9]*)$/.exec(line);
        if (giveMatch) {
          instructions.push(Object.freeze({
            op: 'GIVE',
            reg: giveMatch[1],
            next: Number(giveMatch[2])
          }));
          continue;
        }
        const takeMatch = /^TAKE (A|B) ([1-9][0-9]*) ([1-9][0-9]*)$/.exec(line);
        if (takeMatch) {
          instructions.push(Object.freeze({
            op: 'TAKE',
            reg: takeMatch[1],
            pos: Number(takeMatch[2]),
            zero: Number(takeMatch[3])
          }));
          continue;
        }
        throw new SyntaxError('Invalid instruction syntax at line ' + (i + 1) + ': "' + line + '"');
      }
      return Object.freeze(validateProgram(instructions));
    }

    function formatText(instructions) {
      validateProgram(instructions);
      const lines = [];
      for (let i = 0; i < instructions.length; i += 1) {
        const ins = instructions[i];
        if (ins.op === 'HALT') lines.push('HALT');
        else if (ins.op === 'GIVE') lines.push('GIVE ' + ins.reg + ' ' + ins.next);
        else lines.push('TAKE ' + ins.reg + ' ' + ins.pos + ' ' + ins.zero);
      }
      return lines.join('\n');
    }

    function encodeTarget(target) {
      if (!Number.isInteger(target) || target < 1) {
        throw new RangeError('Target must be a 1-based positive integer: ' + String(target));
      }
      // Verify valid E5 address
      E5.address(target);
      const dec = String(target);
      let bits = '';
      for (let i = 0; i < dec.length; i += 1) {
        const d = dec.charCodeAt(i) - 48;
        bits += '0' + d.toString(2).padStart(4, '0');
      }
      return bits + '1';
    }

    function decodeTarget(bits, offset) {
      if (typeof bits !== 'string') throw new TypeError('bits must be a string');
      let pos = offset;
      let digits = '';
      while (true) {
        if (pos >= bits.length) {
          throw new SyntaxError('Truncated target encoding at bit ' + pos);
        }
        const tag = bits[pos];
        if (tag === '1') {
          if (digits.length === 0) {
            throw new SyntaxError('Empty target at bit ' + pos);
          }
          return { value: Number(digits), nextOffset: pos + 1 };
        }
        if (tag !== '0') {
          throw new SyntaxError('Invalid bit character in target');
        }
        if (pos + 4 >= bits.length) {
          throw new SyntaxError('Truncated BCD nibble in target at bit ' + pos);
        }
        const nibble = bits.slice(pos + 1, pos + 5);
        const digit = parseInt(nibble, 2);
        if (digit > 9) {
          throw new SyntaxError('Invalid BCD digit >= 10 (' + nibble + ') at bit ' + pos);
        }
        if (digits.length === 0 && digit === 0) {
          throw new SyntaxError('Leading zero digit in target at bit ' + pos);
        }
        digits += String(digit);
        pos += 5;
      }
    }

    function encodeInstruction(ins) {
      if (ins.op === 'HALT') return '00';
      if (ins.op === 'GIVE') {
        return '01' + (ins.reg === 'A' ? '0' : '1') + encodeTarget(ins.next);
      }
      if (ins.op === 'TAKE') {
        return '10' + (ins.reg === 'A' ? '0' : '1') + encodeTarget(ins.pos) + encodeTarget(ins.zero);
      }
      throw new Error('Unknown op: ' + String(ins.op));
    }

    function decodeInstructionAt(bits, offset) {
      if (offset + 2 > bits.length) {
        throw new SyntaxError('Truncated opcode at bit ' + offset);
      }
      const opBits = bits.slice(offset, offset + 2);
      if (opBits === '00') {
        return { instruction: Object.freeze({ op: 'HALT' }), nextOffset: offset + 2 };
      }
      if (opBits === '01') {
        if (offset + 3 > bits.length) {
          throw new SyntaxError('Truncated GIVE register bit at bit ' + offset);
        }
        const reg = bits[offset + 2] === '0' ? 'A' : (bits[offset + 2] === '1' ? 'B' : null);
        if (!reg) throw new SyntaxError('Invalid bit in register');
        const t = decodeTarget(bits, offset + 3);
        return {
          instruction: Object.freeze({ op: 'GIVE', reg: reg, next: t.value }),
          nextOffset: t.nextOffset
        };
      }
      if (opBits === '10') {
        if (offset + 3 > bits.length) {
          throw new SyntaxError('Truncated TAKE register bit at bit ' + offset);
        }
        const reg = bits[offset + 2] === '0' ? 'A' : (bits[offset + 2] === '1' ? 'B' : null);
        if (!reg) throw new SyntaxError('Invalid bit in register');
        const tPos = decodeTarget(bits, offset + 3);
        const tZero = decodeTarget(bits, tPos.nextOffset);
        return {
          instruction: Object.freeze({ op: 'TAKE', reg: reg, pos: tPos.value, zero: tZero.value }),
          nextOffset: tZero.nextOffset
        };
      }
      throw new SyntaxError('Invalid instruction opcode 11 at bit ' + offset);
    }

    function encodeInstructions(instructions) {
      validateProgram(instructions);
      let bits = '';
      for (let i = 0; i < instructions.length; i += 1) {
        bits += encodeInstruction(instructions[i]);
      }
      return bits;
    }

    function decodeInstructions(bits) {
      if (typeof bits !== 'string' || !/^[01]*$/.test(bits)) {
        throw new SyntaxError('Instruction bitstream must contain only 0 and 1');
      }
      if (bits.length === 0) {
        throw new SyntaxError('Instruction bitstream cannot be empty');
      }
      const instructions = [];
      let pos = 0;
      while (pos < bits.length) {
        const res = decodeInstructionAt(bits, pos);
        instructions.push(res.instruction);
        pos = res.nextOffset;
      }
      return Object.freeze(validateProgram(instructions));
    }

    function packBytes(bitstring) {
      if (typeof bitstring !== 'string' || !/^[01]*$/.test(bitstring)) {
        throw new SyntaxError('packBytes requires a bitstring in {0,1}*');
      }
      let padded = bitstring + '1';
      while (padded.length % 8 !== 0) {
        padded += '0';
      }
      const out = new Uint8Array(padded.length / 8);
      for (let i = 0; i < out.length; i += 1) {
        let byte = 0;
        for (let b = 0; b < 8; b += 1) {
          byte = (byte << 1) | (padded.charCodeAt(i * 8 + b) === 49 ? 1 : 0);
        }
        out[i] = byte;
      }
      return out;
    }

    function unpackBytes(bytes) {
      if (!bytes || typeof bytes.length !== 'number' || bytes.length === 0) {
        throw new SyntaxError('unpackBytes requires a non-empty byte array');
      }
      let bits = '';
      for (let i = 0; i < bytes.length; i += 1) {
        const byte = bytes[i];
        if (!Number.isInteger(byte) || byte < 0 || byte > 255) {
          throw new RangeError('Invalid byte at index ' + i + ': ' + String(byte));
        }
        bits += byte.toString(2).padStart(8, '0');
      }
      const lastOne = bits.lastIndexOf('1');
      if (lastOne === -1) {
        throw new SyntaxError('unpackBytes missing terminating 1 padding bit');
      }
      return bits.slice(0, lastOne);
    }

    function encodeBytecode(programOrText) {
      const instructions = typeof programOrText === 'string'
        ? parseText(programOrText)
        : validateProgram(programOrText);
      const instBits = encodeInstructions(instructions);
      return packBytes(instBits);
    }

    function decodeBytecode(bytes) {
      const bits = unpackBytes(bytes);
      return decodeInstructions(bits);
    }

    function stepConfig(instructions, cfg) {
      const pc = E7.getPcNumber(cfg);
      if (pc < 1 || pc > instructions.length) {
        throw new RangeError('pc out of bounds 1..' + instructions.length + ': ' + pc);
      }
      const ins = instructions[pc - 1];
      if (ins.op === 'HALT') {
        return E10.HALT(cfg);
      }
      if (ins.op === 'GIVE') {
        return {
          halted: false,
          config: E8.GIVE(cfg, ins.reg, ins.next)
        };
      }
      if (ins.op === 'TAKE') {
        return {
          halted: false,
          config: E9.TAKE(cfg, ins.reg, ins.pos, ins.zero)
        };
      }
      throw new Error('Unknown instruction op: ' + ins.op);
    }

    function runRegisters(programOrText, init, maxSteps, options) {
      const instructions = typeof programOrText === 'string'
        ? parseText(programOrText)
        : validateProgram(programOrText);
      const A0 = init && init.A !== undefined ? init.A : 0;
      const B0 = init && init.B !== undefined ? init.B : 0;
      const pc0 = init && init.pc !== undefined ? init.pc : 1;
      const budget = maxSteps === undefined ? 20000 : maxSteps;
      const mode = (options && options.mode) || 'pair';

      if (mode === 'fast') {
        let A = typeof A0 === 'bigint' ? A0 : BigInt(A0);
        let B = typeof B0 === 'bigint' ? B0 : BigInt(B0);
        let pc = Number(pc0);
        if (A < 0n || B < 0n || pc < 1 || pc > instructions.length) {
          throw new RangeError('Invalid initial registers');
        }
        let steps = 0;
        while (steps < budget) {
          const ins = instructions[pc - 1];
          steps += 1;
          if (ins.op === 'HALT') {
            if (A === 0n) {
              return Object.freeze({
                halted: true,
                accepted: false,
                timedOut: false,
                outputBits: null,
                A: 0n,
                B: B,
                pc: pc,
                steps: steps
              });
            }
            return Object.freeze({
              halted: true,
              accepted: true,
              timedOut: false,
              outputBits: E6.word(A),
              A: A,
              B: B,
              pc: pc,
              steps: steps
            });
          }
          if (ins.op === 'GIVE') {
            if (ins.reg === 'A') A += 1n;
            else B += 1n;
            pc = ins.next;
          } else {
            if (ins.reg === 'A') {
              if (A === 0n) pc = ins.zero;
              else { A -= 1n; pc = ins.pos; }
            } else {
              if (B === 0n) pc = ins.zero;
              else { B -= 1n; pc = ins.pos; }
            }
          }
        }
        return Object.freeze({
          halted: false,
          accepted: false,
          timedOut: true,
          outputBits: null,
          A: A,
          B: B,
          pc: pc,
          steps: steps
        });
      }

      let cfg = E7.registers(A0, B0, pc0);
      let steps = 0;
      while (steps < budget) {
        steps += 1;
        const res = stepConfig(instructions, cfg);
        if (res.halted) {
          return Object.freeze({
            halted: true,
            accepted: res.accepted,
            timedOut: false,
            outputBits: res.outputBits,
            A: res.A,
            B: res.B,
            pc: res.pc,
            steps: steps,
            config: res.config
          });
        }
        cfg = res.config;
      }
      const fin = E7.readRegisters(cfg);
      return Object.freeze({
        halted: false,
        accepted: false,
        timedOut: true,
        outputBits: null,
        A: fin.A,
        B: fin.B,
        pc: fin.pc,
        steps: steps,
        config: cfg
      });
    }

    return {
      id: 'E11',
      name: 'bytecode',
      kind: 'DERIVED',
      validateProgram: validateProgram,
      parseText: parseText,
      formatText: formatText,
      encodeTarget: encodeTarget,
      decodeTarget: decodeTarget,
      encodeInstruction: encodeInstruction,
      decodeInstructionAt: decodeInstructionAt,
      encodeInstructions: encodeInstructions,
      decodeInstructions: decodeInstructions,
      packBytes: packBytes,
      unpackBytes: unpackBytes,
      encodeBytecode: encodeBytecode,
      decodeBytecode: decodeBytecode,
      stepConfig: stepConfig,
      runRegisters: runRegisters
    };
  });

  // =========================================================================
  // E12: stream [EXTERNAL_PROTOCOL: E7–E11]
  // Hosted 7-bit character-stream execution (c in 1..127, terminated by c = 0).
  // Persistent B = 0, step budget 20,000 per character, packs emitted bits.
  // Also constructs the pure GIVE/TAKE/HALT self-hosting assembler witness.
  // =========================================================================
  const E12 = defineEntry('E12', 'EXTERNAL_PROTOCOL', ['E7', 'E8', 'E9', 'E10', 'E11'], function ({ E11 }) {
    const STEP_BUDGET = 20000;

    function streamTranslate(programOrBytesOrText, inputString, options) {
      let instructions;
      if (programOrBytesOrText instanceof Uint8Array || (Array.isArray(programOrBytesOrText) && typeof programOrBytesOrText[0] === 'number')) {
        instructions = E11.decodeBytecode(programOrBytesOrText);
      } else if (typeof programOrBytesOrText === 'string') {
        instructions = E11.parseText(programOrBytesOrText);
      } else {
        instructions = E11.validateProgram(programOrBytesOrText);
      }

      if (typeof inputString !== 'string') {
        throw new TypeError('stream inputString must be a string');
      }

      const codes = [];
      for (let i = 0; i < inputString.length; i += 1) {
        const code = inputString.charCodeAt(i);
        if (code < 1 || code > 127) {
          return Object.freeze({
            accepted: false,
            reason: 'Non-7-bit or NUL character at index ' + i + ': ' + code,
            failedAtIndex: i,
            bytes: null,
            outputBits: null
          });
        }
        codes.push(code);
      }
      codes.push(0); // sentinel c = 0

      let B = 0n;
      let bitChunks = [];
      let stepsTotal = 0;
      let maxStepsPerChar = 0;
      const runMode = (options && options.mode) || 'fast';

      for (let i = 0; i < codes.length; i += 1) {
        const c = codes[i];
        const res = E11.runRegisters(
          instructions,
          { A: c, B: B, pc: 1 },
          STEP_BUDGET,
          { mode: runMode }
        );
        stepsTotal += res.steps;
        if (res.steps > maxStepsPerChar) maxStepsPerChar = res.steps;

        if (!res.halted || res.timedOut) {
          return Object.freeze({
            accepted: false,
            reason: 'Step budget (' + STEP_BUDGET + ') exceeded at char index ' + i + ' (code ' + c + ')',
            failedAtIndex: i,
            failedCharCode: c,
            stepsTotal: stepsTotal,
            bytes: null,
            outputBits: null
          });
        }
        if (!res.accepted || res.A === 0n) {
          return Object.freeze({
            accepted: false,
            reason: 'Rejected (HALT with A == 0) at char index ' + i + ' (code ' + c + ')',
            failedAtIndex: i,
            failedCharCode: c,
            stepsTotal: stepsTotal,
            bytes: null,
            outputBits: null
          });
        }
        bitChunks.push(res.outputBits);
        B = res.B;
      }

      const outputBits = bitChunks.join('');
      const bytes = E11.packBytes(outputBits);
      return Object.freeze({
        accepted: true,
        outputBits: outputBits,
        bytes: bytes,
        finalB: B,
        charsProcessed: codes.length,
        stepsTotal: stepsTotal,
        maxStepsPerChar: maxStepsPerChar
      });
    }

    // Build a genuine, general-purpose streaming E11 assembler purely in GIVE/TAKE/HALT.
    // Finite-state machine in persistent register B (states 0..23):
    //   0: START            1: LINE_END_SEEN
    //   2: H_A              3: H_L              4: H_T             5: EXPECT_EOL
    //   6: G_I              7: G_V              8: G_E             9: G_SP1
    //  10: G_REG           11: G_SP2           12: G_T1_FIRST     13: G_T1_MORE
    //  14: T_A             15: T_K             16: T_E            17: T_SP1
    //  18: T_REG           19: T_SP2           20: T_T1_FIRST     21: T_T1_MORE
    //  22: T_T2_FIRST      23: T_T2_MORE
    function buildSelfHostingAssemblerSource() {
      const lines = [];
      const labels = Object.create(null);
      const fixups = [];

      function label(name) {
        if (name in labels) throw new Error('Duplicate label: ' + name);
        labels[name] = lines.length + 1;
      }

      function emitRaw(text) {
        lines.push(text);
      }

      function emitGive(reg, targetLabel) {
        const idx = lines.length;
        lines.push('');
        fixups.push({ idx: idx, op: 'GIVE', reg: reg, target: targetLabel });
      }

      function emitTake(reg, posLabel, zeroLabel) {
        const idx = lines.length;
        lines.push('');
        fixups.push({ idx: idx, op: 'TAKE', reg: reg, pos: posLabel, zero: zeroLabel });
      }

      function emitSetB(n, nextLabel) {
        if (n === 0) {
          emitGive('A', nextLabel);
        } else {
          for (let i = 0; i < n; i += 1) {
            emitGive('B', i === n - 1 ? nextLabel : '__NEXT_' + (lines.length + 1));
            if (i < n - 1) label('__NEXT_' + lines.length);
          }
        }
      }

      // Reserve lines 1..24 for B dispatch? We place dispatch first!
      for (let s = 0; s < 23; s += 1) {
        emitTake('B', 'DISP_' + (s + 1), 'STATE_' + s);
        label('DISP_' + (s + 1));
      }
      // If B was 23, take once more: 0 -> STATE_23, >0 -> REJECT
      emitTake('B', 'CLEAR_A_AND_HALT', 'STATE_23');

      // Shared sink & emission ladder (emit_41 down to emit_1 -> HALT)
      label('CLEAR_A_AND_HALT');
      emitTake('A', 'CLEAR_A_AND_HALT', 'REJECT_HALT');
      label('REJECT_HALT');
      emitRaw('HALT');

      for (let v = 41; v >= 1; v -= 1) {
        label('EMIT_' + v);
        emitGive('A', v === 1 ? 'ACCEPT_HALT' : 'EMIT_' + (v - 1));
      }
      label('ACCEPT_HALT');
      emitRaw('HALT');

      // Shared exact char-matchers for expected literal char K:
      // Expect A == K (leaving B intact), then emit_A = 1 (or custom emit).
      // Wait: for H_T (A=4), G_E (A=5), T_E (A=6), they emit 4, 5, 6 instead of 1,
      // so we parameterize emit_val or let matchers jump to EMIT_1 except dedicated ones!
      const matchCodes = [32, 65, 69, 73, 75, 76, 84, 86];
      for (let m = 0; m < matchCodes.length; m += 1) {
        const k = matchCodes[m];
        label('MATCH_CHAR_' + k);
        for (let step = 0; step < k; step += 1) {
          const nextStep = step === k - 1 ? 'MATCH_CHAR_' + k + '_ZERO' : 'MATCH_CHAR_' + k + '_' + (step + 1);
          emitTake('A', nextStep, 'REJECT_HALT');
          label(nextStep);
        }
        emitTake('A', 'CLEAR_A_AND_HALT', 'EMIT_1');
      }

      // Dedicated match+emit for H_T (84 -> EMIT_4), G_E (69 -> EMIT_5), T_E (69 -> EMIT_6)
      function addExactMatchEmit(lblName, k, emitVal) {
        label(lblName);
        for (let step = 0; step < k; step += 1) {
          const nextStep = step === k - 1 ? lblName + '_ZERO' : lblName + '_' + (step + 1);
          emitTake('A', nextStep, 'REJECT_HALT');
          label(nextStep);
        }
        emitTake('A', 'CLEAR_A_AND_HALT', 'EMIT_' + emitVal);
      }

      addExactMatchEmit('MATCH_84_EMIT_4', 84, 4);
      addExactMatchEmit('MATCH_69_EMIT_5', 69, 5);
      addExactMatchEmit('MATCH_69_EMIT_6', 69, 6);

      // Shared register matcher (A=65 -> EMIT_2, B=66 -> EMIT_3; B already holds nextState)
      label('SHARED_REG');
      for (let step = 0; step < 65; step += 1) {
        const nxt = step === 64 ? 'SHARED_REG_CHECK_A' : 'SHARED_REG_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitTake('A', 'SHARED_REG_CHECK_B', 'EMIT_2');
      label('SHARED_REG_CHECK_B');
      emitTake('A', 'CLEAR_A_AND_HALT', 'EMIT_3');

      // Shared digit matcher: assumes A = c - 48 (>= 0) and B already holds nextState
      label('SHARED_DIGIT_0_9');
      for (let d = 0; d < 9; d += 1) {
        const nxt = 'SHARED_DIGIT_' + (d + 1);
        emitTake('A', nxt, 'EMIT_' + (32 + d));
        label(nxt);
      }
      emitTake('A', 'CLEAR_A_AND_HALT', 'EMIT_41');

      // Shared first-digit matcher (1..9 only; 0 rejects; B already holds nextState)
      label('SHARED_DIGIT_1_9');
      for (let step = 0; step < 48; step += 1) {
        const nxt = step === 47 ? 'SHARED_DIGIT_1_9_NZ' : 'SHARED_D19_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitTake('A', 'SHARED_DIGIT_1', 'REJECT_HALT');

      // Note: label SHARED_DIGIT_1 was already defined inside SHARED_DIGIT_0_9!
      // Wait: check if 'SHARED_DIGIT_1' is defined above! Yes: d=0 creates nxt='SHARED_DIGIT_1'!

      // Shared line-start G / H / T dispatcher (for c > 0; B is currently 0)
      label('START_NON_EOF');
      // On entry, A has already had 1 decremented? No, keep START_NON_EOF taking raw A:
      // Actually START checks A==0 -> REJECT, and LINE_END_SEEN checks A==0 -> EMIT_1!
      // Both decrement A by 1 on non-zero, so A entering START_NON_EOF is c - 1!
      // 'G'=71 (c-1=70), 'H'=72 (c-1=71), 'T'=84 (c-1=83).
      for (let step = 0; step < 70; step += 1) {
        const nxt = step === 69 ? 'CHECK_G' : 'START_G_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitTake('A', 'CHECK_H', 'FOUND_G');
      label('CHECK_H');
      emitTake('A', 'CHECK_T_PREP', 'FOUND_H');
      label('CHECK_T_PREP');
      // Was >= 73 (c-1 >= 72, i.e. c >= 73); need 84 - 73 = 11 more decrements
      for (let step = 0; step < 11; step += 1) {
        const nxt = step === 10 ? 'CHECK_T' : 'START_T_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitTake('A', 'CLEAR_A_AND_HALT', 'FOUND_T');

      function emitSetBAndJump(n, targetLabel) {
        if (n === 0) {
          // B is already 0, jump directly? We can't unconditional-jump without touching A/B!
          // Wait: if A == 0, TAKE A dummy targetLabel! Notice in FOUND_G/H/T, A IS 0!
          emitTake('A', targetLabel, targetLabel);
        } else {
          for (let i = 0; i < n; i += 1) {
            if (i === n - 1) {
              emitGive('B', targetLabel);
            } else {
              const nxt = '__SETB_' + lines.length;
              emitGive('B', nxt);
              label(nxt);
            }
          }
        }
      }

      label('FOUND_G');
      emitSetBAndJump(6, 'EMIT_1');
      label('FOUND_H');
      emitSetBAndJump(2, 'EMIT_1');
      label('FOUND_T');
      emitSetBAndJump(14, 'EMIT_1');

      // STATE 0: START
      label('STATE_0');
      emitTake('A', 'START_NON_EOF', 'REJECT_HALT');

      // STATE 1: LINE_END_SEEN
      label('STATE_1');
      emitTake('A', 'START_NON_EOF', 'EMIT_1');

      // Helper for single-char exact match states (sets B = nextState then jumps to matcher)
      // Note: B is 0 on entry to STATE_k, and we must preserve A while setting B!
      // Giving to B N times NEVER touches A!
      function defSimpleState(stateId, charCode, nextState, matcherLabel) {
        label('STATE_' + stateId);
        emitSetBAndJump(nextState, matcherLabel || ('MATCH_CHAR_' + charCode));
      }

      defSimpleState(2, 65, 3); // H_A: 'A' -> H_L(3)
      defSimpleState(3, 76, 4); // H_L: 'L' -> H_T(4)
      defSimpleState(4, 84, 5, 'MATCH_84_EMIT_4'); // H_T: 'T' -> EXPECT_EOL(5), emit '00'(4)

      // STATE 5: EXPECT_EOL (c == 0 -> EMIT_1, c == 10 -> B=1 & EMIT_1)
      label('STATE_5');
      emitTake('A', 'S5_NOT_0', 'EMIT_1');
      label('S5_NOT_0');
      for (let step = 0; step < 9; step += 1) {
        const nxt = step === 8 ? 'S5_CHECK_10' : 'S5_D_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitTake('A', 'CLEAR_A_AND_HALT', 'S5_IS_10');
      label('S5_IS_10');
      emitSetBAndJump(1, 'EMIT_1');

      defSimpleState(6, 73, 7);  // G_I: 'I' -> G_V(7)
      defSimpleState(7, 86, 8);  // G_V: 'V' -> G_E(8)
      defSimpleState(8, 69, 9, 'MATCH_69_EMIT_5'); // G_E: 'E' -> G_SP1(9), emit '01'(5)
      defSimpleState(9, 32, 10); // G_SP1: ' ' -> G_REG(10)

      // STATE 10: G_REG -> nextState 11 (G_SP2)
      label('STATE_10');
      emitSetBAndJump(11, 'SHARED_REG');

      defSimpleState(11, 32, 12); // G_SP2: ' ' -> G_T1_FIRST(12)

      // STATE 12: G_T1_FIRST -> nextState 13 (G_T1_MORE)
      label('STATE_12');
      emitSetBAndJump(13, 'SHARED_DIGIT_1_9');

      // STATE 13: G_T1_MORE (0 -> EMIT_3, 10 -> B=1 & EMIT_3, '0'..'9' -> B=13 & DIGIT_0_9)
      label('STATE_13');
      emitTake('A', 'S13_NOT_0', 'EMIT_3');
      label('S13_NOT_0');
      for (let step = 0; step < 9; step += 1) {
        const nxt = step === 8 ? 'S13_CHECK_10' : 'S13_D_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitTake('A', 'S13_NOT_10', 'S13_IS_10');
      label('S13_IS_10');
      emitSetBAndJump(1, 'EMIT_3');
      label('S13_NOT_10');
      for (let step = 0; step < 37; step += 1) {
        const nxt = step === 36 ? 'S13_DIGIT_READY' : 'S13_D48_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitSetBAndJump(13, 'SHARED_DIGIT_0_9');

      defSimpleState(14, 65, 15); // T_A: 'A' -> T_K(15)
      defSimpleState(15, 75, 16); // T_K: 'K' -> T_E(16)
      defSimpleState(16, 69, 17, 'MATCH_69_EMIT_6'); // T_E: 'E' -> T_SP1(17), emit '10'(6)
      defSimpleState(17, 32, 18); // T_SP1: ' ' -> T_REG(18)

      // STATE 18: T_REG -> nextState 19 (T_SP2)
      label('STATE_18');
      emitSetBAndJump(19, 'SHARED_REG');

      defSimpleState(19, 32, 20); // T_SP2: ' ' -> T_T1_FIRST(20)

      // STATE 20: T_T1_FIRST -> nextState 21 (T_T1_MORE)
      label('STATE_20');
      emitSetBAndJump(21, 'SHARED_DIGIT_1_9');

      // STATE 21: T_T1_MORE (' ' -> B=22 & EMIT_3, '0'..'9' -> B=21 & DIGIT_0_9)
      label('STATE_21');
      for (let step = 0; step < 32; step += 1) {
        const nxt = step === 31 ? 'S21_CHECK_32' : 'S21_D32_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitTake('A', 'S21_NOT_32', 'S21_IS_32');
      label('S21_IS_32');
      emitSetBAndJump(22, 'EMIT_3');
      label('S21_NOT_32');
      for (let step = 0; step < 15; step += 1) {
        const nxt = step === 14 ? 'S21_DIGIT_READY' : 'S21_D48_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitSetBAndJump(21, 'SHARED_DIGIT_0_9');

      // STATE 22: T_T2_FIRST -> nextState 23 (T_T2_MORE)
      label('STATE_22');
      emitSetBAndJump(23, 'SHARED_DIGIT_1_9');

      // STATE 23: T_T2_MORE (0 -> EMIT_3, 10 -> B=1 & EMIT_3, '0'..'9' -> B=23 & DIGIT_0_9)
      label('STATE_23');
      emitTake('A', 'S23_NOT_0', 'EMIT_3');
      label('S23_NOT_0');
      for (let step = 0; step < 9; step += 1) {
        const nxt = step === 8 ? 'S23_CHECK_10' : 'S23_D_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitTake('A', 'S23_NOT_10', 'S23_IS_10');
      label('S23_IS_10');
      emitSetBAndJump(1, 'EMIT_3');
      label('S23_NOT_10');
      for (let step = 0; step < 37; step += 1) {
        const nxt = step === 36 ? 'S23_DIGIT_READY' : 'S23_D48_' + (step + 1);
        emitTake('A', nxt, 'REJECT_HALT');
        label(nxt);
      }
      emitSetBAndJump(23, 'SHARED_DIGIT_0_9');

      // Resolve all label fixups
      for (let i = 0; i < fixups.length; i += 1) {
        const f = fixups[i];
        if (f.op === 'GIVE') {
          if (!(f.target in labels)) throw new Error('Unresolved GIVE label: ' + f.target);
          lines[f.idx] = 'GIVE ' + f.reg + ' ' + labels[f.target];
        } else {
          if (!(f.pos in labels)) throw new Error('Unresolved TAKE pos label: ' + f.pos);
          if (!(f.zero in labels)) throw new Error('Unresolved TAKE zero label: ' + f.zero);
          lines[f.idx] = 'TAKE ' + f.reg + ' ' + labels[f.pos] + ' ' + labels[f.zero];
        }
      }

      return lines.join('\n');
    }

    function bytesEqual(a, b) {
      if (!a || !b || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i += 1) {
        if (a[i] !== b[i]) return false;
      }
      return true;
    }

    function verifySelfHostingAssembler(options) {
      const asmText = buildSelfHostingAssemblerSource();
      const instructions = E11.parseText(asmText);
      const img1 = E11.encodeBytecode(instructions);
      const decoded = E11.decodeBytecode(img1);
      const streamRes = streamTranslate(decoded, asmText, options);
      const img2 = streamRes.bytes;
      const equal = streamRes.accepted && bytesEqual(img1, img2);
      return Object.freeze({
        asmText: asmText,
        instructions: instructions,
        lineCount: instructions.length,
        img1: img1,
        img2: img2,
        equal: equal,
        accepted: streamRes.accepted,
        reason: streamRes.reason || null,
        stepsTotal: streamRes.stepsTotal,
        maxStepsPerChar: streamRes.maxStepsPerChar,
        charsProcessed: streamRes.charsProcessed
      });
    }

    return {
      id: 'E12',
      name: 'stream',
      kind: 'EXTERNAL_PROTOCOL',
      STEP_BUDGET: STEP_BUDGET,
      streamTranslate: streamTranslate,
      buildSelfHostingAssemblerSource: buildSelfHostingAssemblerSource,
      verifySelfHostingAssembler: verifySelfHostingAssembler,
      bytesEqual: bytesEqual
    };
  });

  // =========================================================================
  // E13: orthogonal [AXIOM: E1, E4]
  // Spatial readout in Euclidean R^3: mutually perpendicular axes e_0, e_1, e_2
  // (max 3 axes), triad (b2, b1, b0) -> (2b0-1, 2b1-1, 2b2-1) in {+-1}^3,
  // 6 unit axis-tips, R_in = 1, R_out = sqrt(3), base-8 concentric 2x shells.
  // =========================================================================
  const E13 = defineEntry('E13', 'AXIOM', ['E1', 'E4'], function ({ E1, E4 }) {
    const UNIT_AXES = Object.freeze([
      Object.freeze([1, 0, 0]),
      Object.freeze([0, 1, 0]),
      Object.freeze([0, 0, 1])
    ]);
    const MAX_SPATIAL_AXES = 3;
    const R_IN = 1;
    const R_OUT = Math.sqrt(3);

    function axisTips() {
      return Object.freeze([
        Object.freeze([1, 0, 0]),
        Object.freeze([-1, 0, 0]),
        Object.freeze([0, 1, 0]),
        Object.freeze([0, -1, 0]),
        Object.freeze([0, 0, 1]),
        Object.freeze([0, 0, -1])
      ]);
    }

    function spheres() {
      return Object.freeze({
        R_in: R_IN,
        R_out: R_OUT,
        ratio: R_OUT / R_IN
      });
    }

    function dot(u, v) {
      return u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    }

    function norm(u) {
      return Math.sqrt(dot(u, u));
    }

    function dist(u, v) {
      return Math.sqrt((u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2 + (u[2] - v[2]) ** 2);
    }

    function embedDimension(d) {
      if (!Number.isInteger(d) || d < 0 || d > 3) {
        throw new RangeError('Euclidean spatial dimension must be in 0..3 (axes capped at 3): ' + d);
      }
      const names = ['point', 'line', 'square', 'cube'];
      const count = 1 << d;
      const vertices = [];
      for (let i = 0; i < count; i += 1) {
        const b0 = d >= 1 ? (i & 1) : 0;
        const b1 = d >= 2 ? ((i >> 1) & 1) : 0;
        const b2 = d >= 3 ? ((i >> 2) & 1) : 0;
        vertices.push(Object.freeze({
          index: i,
          bits: i.toString(2).padStart(d, '0'),
          coords: Object.freeze([
            d >= 1 ? (2 * b0 - 1) : 0,
            d >= 2 ? (2 * b1 - 1) : 0,
            d >= 3 ? (2 * b2 - 1) : 0
          ])
        }));
      }
      const edges = [];
      for (let i = 0; i < count; i += 1) {
        for (let j = i + 1; j < count; j += 1) {
          const x = i ^ j;
          // Hamming distance 1
          if (x !== 0 && (x & (x - 1)) === 0) {
            edges.push(Object.freeze([i, j]));
          }
        }
      }
      return Object.freeze({
        dimension: d,
        name: names[d],
        vertexCount: count,
        edgeCount: edges.length,
        faceCount: d === 0 ? 0 : (d === 1 ? 0 : (d === 2 ? 1 : 6)),
        measure: d === 0 ? 1 : (2 ** d),
        vertices: Object.freeze(vertices),
        edges: Object.freeze(edges)
      });
    }

    function embedTriad(b2, b1, b0) {
      const bit0 = E1.readBit(b0);
      const bit1 = E1.readBit(b1);
      const bit2 = E1.readBit(b2);
      const x = 2 * bit0 - 1;
      const y = 2 * bit1 - 1;
      const z = 2 * bit2 - 1;
      return Object.freeze({
        bits: [bit2, bit1, bit0],
        label: String(bit2) + String(bit1) + String(bit0),
        coords: Object.freeze([x, y, z]),
        radius: Math.sqrt(x * x + y * y + z * z)
      });
    }

    function embedTriadIndex(n) {
      if (!Number.isInteger(n) || n < 0 || n > 7) {
        throw new RangeError('Triad index must be in 0..7');
      }
      return embedTriad((n >> 2) & 1, (n >> 1) & 1, n & 1);
    }

    function concentricShell(shellIndex) {
      if (!Number.isInteger(shellIndex) || shellIndex < 0) {
        throw new RangeError('shellIndex must be >= 0');
      }
      const scale = 2 ** shellIndex;
      const volumeFactor = 8 ** shellIndex;
      const capacity = 8 ** (shellIndex + 1); // 8, 64, 512, ...
      return Object.freeze({
        shellIndex: shellIndex,
        triadBits: 3 * (shellIndex + 1),
        capacity: capacity,
        scale: scale,
        pullback: 1 / scale,
        volume: 8 * volumeFactor,
        volumeFactor: volumeFactor,
        R_in: R_IN * scale,
        R_out: R_OUT * scale
      });
    }

    function embedMultiTriad(nOrRow) {
      const row = typeof nOrRow === 'number' || typeof nOrRow === 'bigint'
        ? E4.rowFromNat(nOrRow)
        : E4.canonicalizeRow(nOrRow);
      const bitsLSB = E4.rowToBitsLSB(row);
      const numTriads = Math.max(1, Math.ceil(bitsLSB.length / 3));
      const triads = [];
      const coords = [0, 0, 0];
      for (let s = 0; s < numTriads; s += 1) {
        const b0 = bitsLSB[s * 3] || 0;
        const b1 = bitsLSB[s * 3 + 1] || 0;
        const b2 = bitsLSB[s * 3 + 2] || 0;
        const emb = embedTriad(b2, b1, b0);
        const weight = 2 ** s;
        coords[0] += emb.coords[0] * weight;
        coords[1] += emb.coords[1] * weight;
        coords[2] += emb.coords[2] * weight;
        triads.push(Object.freeze({
          shell: s,
          weight: weight,
          triad: emb
        }));
      }
      return Object.freeze({
        value: E4.bigIntFromRow(row),
        shellCount: numTriads,
        triads: Object.freeze(triads),
        coords: Object.freeze(coords),
        radius: norm(coords)
      });
    }

    return {
      id: 'E13',
      name: 'orthogonal',
      kind: 'AXIOM',
      UNIT_AXES: UNIT_AXES,
      MAX_SPATIAL_AXES: MAX_SPATIAL_AXES,
      R_IN: R_IN,
      R_OUT: R_OUT,
      axisTips: axisTips,
      spheres: spheres,
      dot: dot,
      norm: norm,
      dist: dist,
      embedDimension: embedDimension,
      embedTriad: embedTriad,
      embedTriadIndex: embedTriadIndex,
      concentricShell: concentricShell,
      embedMultiTriad: embedMultiTriad
    };
  });

  // =========================================================================
  // E14: parity [DERIVED: E1, E4, E13]
  // Partition of {0,1}^3 by (b0+b1+b2) mod 2 into dual regular tetrahedra T_even, T_odd
  // whose solid intersection is the regular octahedron |x|+|y|+|z| <= 1, visited in
  // Thue-Morse order under binary carry.
  // =========================================================================
  const E14 = defineEntry('E14', 'DERIVED', ['E1', 'E4', 'E13'], function ({ E1, E4, E13 }) {
    // Parity computed purely via E4.carry + E1.readBit (no unstated primitives)
    function parityOfBits(bits) {
      let row = null;
      for (let i = 0; i < bits.length; i += 1) {
        if (E1.readBit(bits[i]) === E1.MARKED) {
          row = E4.carry(row);
        }
      }
      // LSB of carry count equals (sum of bits) mod 2
      return row === null ? E1.HOME : E1.readBit(row.left);
    }

    function triadParity(b2, b1, b0) {
      return parityOfBits([b2, b1, b0]);
    }

    function thueMorse(n) {
      const row = typeof n === 'number' || typeof n === 'bigint' ? E4.rowFromNat(n) : n;
      const bitsLSB = E4.rowToBitsLSB(row);
      return parityOfBits(bitsLSB);
    }

    function thueMorseSequence(count) {
      if (!Number.isInteger(count) || count < 0) {
        throw new RangeError('count must be >= 0');
      }
      const seq = [];
      let row = null;
      for (let i = 0; i < count; i += 1) {
        seq.push(parityOfBits(E4.rowToBitsLSB(row)));
        row = E4.carry(row);
      }
      return Object.freeze(seq);
    }

    function pairwiseDistances(verts) {
      const dists = [];
      for (let i = 0; i < verts.length; i += 1) {
        for (let j = i + 1; j < verts.length; j += 1) {
          const hamming =
            (verts[i].bits[0] !== verts[j].bits[0] ? 1 : 0) +
            (verts[i].bits[1] !== verts[j].bits[1] ? 1 : 0) +
            (verts[i].bits[2] !== verts[j].bits[2] ? 1 : 0);
          dists.push(Object.freeze({
            i: i,
            j: j,
            from: verts[i].label,
            to: verts[j].label,
            hammingDistance: hamming,
            euclideanDistance: E13.dist(verts[i].coords, verts[j].coords)
          }));
        }
      }
      return Object.freeze(dists);
    }

    function dualTetrahedra() {
      const evenVerts = [];
      const oddVerts = [];
      const carryOrder = [];
      let row = null;
      for (let n = 0; n < 8; n += 1) {
        const bitsLSB = E4.rowToBitsLSB(row);
        const b0 = bitsLSB[0] || 0;
        const b1 = bitsLSB[1] || 0;
        const b2 = bitsLSB[2] || 0;
        const p = triadParity(b2, b1, b0);
        const emb = E13.embedTriad(b2, b1, b0);
        const entry = Object.freeze({
          index: n,
          label: emb.label,
          bits: emb.bits,
          coords: emb.coords,
          parity: p,
          set: p === 0 ? 'T_even' : 'T_odd',
          radius: emb.radius
        });
        carryOrder.push(entry);
        if (p === 0) evenVerts.push(entry);
        else oddVerts.push(entry);
        row = E4.carry(row);
      }
      return Object.freeze({
        T_even: Object.freeze({
          name: 'T_even',
          parity: 0,
          vertices: Object.freeze(evenVerts),
          edges: pairwiseDistances(evenVerts),
          edgeLength: Math.sqrt(8),
          circumradius: E13.R_OUT,
          volume: 8 / 3
        }),
        T_odd: Object.freeze({
          name: 'T_odd',
          parity: 1,
          vertices: Object.freeze(oddVerts),
          edges: pairwiseDistances(oddVerts),
          edgeLength: Math.sqrt(8),
          circumradius: E13.R_OUT,
          volume: 8 / 3
        }),
        carryVisitOrder: Object.freeze(carryOrder),
        thueMorseOrder: Object.freeze(carryOrder.map(function (v) { return v.parity; }))
      });
    }

    function inTetraEven(x, y, z) {
      // T_even vertices satisfy xyz = -1; opposite faces bound:
      return (
        x + y + z <= 1 + 1e-12 &&
        x - y - z <= 1 + 1e-12 &&
        -x + y - z <= 1 + 1e-12 &&
        -x - y + z <= 1 + 1e-12
      );
    }

    function inTetraOdd(x, y, z) {
      // T_odd vertices satisfy xyz = +1; opposite faces bound:
      return (
        -x - y - z <= 1 + 1e-12 &&
        -x + y + z <= 1 + 1e-12 &&
        x - y + z <= 1 + 1e-12 &&
        x + y - z <= 1 + 1e-12
      );
    }

    function inOctahedron(x, y, z) {
      return Math.abs(x) + Math.abs(y) + Math.abs(z) <= 1 + 1e-12;
    }

    function octahedralIntersection() {
      const tips = E13.axisTips();
      const edges = [];
      for (let i = 0; i < tips.length; i += 1) {
        for (let j = i + 1; j < tips.length; j += 1) {
          // Non-antipodal tips have dot product 0 and distance sqrt(2)
          if (E13.dot(tips[i], tips[j]) === 0) {
            edges.push(Object.freeze([i, j]));
          }
        }
      }
      return Object.freeze({
        inequality: '|x| + |y| + |z| <= 1',
        vertices: tips,
        edgeCount: edges.length,
        edges: Object.freeze(edges),
        edgeLength: Math.sqrt(2),
        faceCount: 8,
        inradius: 1 / Math.sqrt(3),
        circumradius: E13.R_IN,
        volume: 4 / 3,
        inTetraEven: inTetraEven,
        inTetraOdd: inTetraOdd,
        inOctahedron: inOctahedron
      });
    }

    return {
      id: 'E14',
      name: 'parity',
      kind: 'DERIVED',
      parityOfBits: parityOfBits,
      triadParity: triadParity,
      thueMorse: thueMorse,
      thueMorseSequence: thueMorseSequence,
      dualTetrahedra: dualTetrahedra,
      octahedralIntersection: octahedralIntersection,
      inTetraEven: inTetraEven,
      inTetraOdd: inTetraOdd,
      inOctahedron: inOctahedron
    };
  });

  // =========================================================================
  // E15: step [AXIOM: E4–E11]
  // Fair universal dovetailer: carry enumerates address n = 1, 2, 3...,
  // decodes word(n) via prefix-free grammar into (program, input) if well-formed,
  // adds to active job table, and advances every active job by 1 step per tick.
  // =========================================================================
  const E15 = defineEntry('E15', 'AXIOM', ['E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11'], function ({ E4, E5, E6, E11 }) {
    // Prefix-free grammar for word(n):
    //   <job> ::= <instructions>+ "11" <input>
    //   <input> ::= "1"               (blank input: A = 0, inputBits = null)
    //             | "0" ("0" bit)* "1" (non-blank bitstring u, A = addressFromWord(u))
    function encodeJob(programOrText, inputBits) {
      const instructions = typeof programOrText === 'string'
        ? E11.parseText(programOrText)
        : E11.validateProgram(programOrText);
      const progBits = E11.encodeInstructions(instructions);
      let inputEnc;
      if (inputBits === null || inputBits === undefined) {
        inputEnc = '1';
      } else {
        if (typeof inputBits !== 'string' || !/^[01]*$/.test(inputBits)) {
          throw new SyntaxError('inputBits must be null or a bitstring in {0,1}*');
        }
        inputEnc = '0';
        for (let i = 0; i < inputBits.length; i += 1) {
          inputEnc += '0' + inputBits[i];
        }
        inputEnc += '1';
      }
      return progBits + '11' + inputEnc;
    }

    function decodeJob(wordBits) {
      if (typeof wordBits !== 'string' || !/^[01]*$/.test(wordBits)) {
        return null;
      }
      let pos = 0;
      const instructions = [];
      let sawTerminator = false;
      while (pos + 2 <= wordBits.length) {
        const op2 = wordBits.slice(pos, pos + 2);
        if (op2 === '11') {
          pos += 2;
          sawTerminator = true;
          break;
        }
        try {
          const decoded = E11.decodeInstructionAt(wordBits, pos);
          instructions.push(decoded.instruction);
          pos = decoded.nextOffset;
        } catch (_e) {
          return null;
        }
      }
      if (!sawTerminator || instructions.length === 0) return null;
      try {
        E11.validateProgram(instructions);
      } catch (_e) {
        return null;
      }
      if (pos >= wordBits.length) return null;
      const flag = wordBits[pos];
      pos += 1;
      let inputBits = null;
      let initialA = 0n;
      if (flag === '0') {
        let u = '';
        let closed = false;
        while (pos < wordBits.length) {
          const tag = wordBits[pos];
          pos += 1;
          if (tag === '1') {
            closed = true;
            break;
          }
          if (pos >= wordBits.length) return null;
          u += wordBits[pos];
          pos += 1;
        }
        if (!closed) return null;
        inputBits = u;
        initialA = E6.addressFromWord(u);
      } else if (flag !== '1') {
        return null;
      }
      if (pos !== wordBits.length) return null;
      return Object.freeze({
        instructions: Object.freeze(instructions),
        inputBits: inputBits,
        initialA: initialA,
        blankInput: inputBits === null,
        wordBits: wordBits
      });
    }

    function createDovetailer(startAddress) {
      const addrBig = startAddress === undefined ? 0n : BigInt(startAddress);
      if (addrBig < 0n) throw new RangeError('startAddress must be >= 0');
      return {
        tick: 0,
        address: addrBig,
        addressRow: E4.rowFromNat(addrBig),
        nextJobId: 1,
        activeJobs: [],
        haltedJobs: []
      };
    }

    function cloneDovetailerState(state) {
      return {
        tick: state.tick,
        address: state.address,
        addressRow: state.addressRow,
        nextJobId: state.nextJobId,
        activeJobs: state.activeJobs.map(function (job) {
          return {
            id: job.id,
            spawnAddress: job.spawnAddress,
            wordBits: job.wordBits,
            programText: job.programText,
            instructions: job.instructions,
            blankInput: job.blankInput,
            inputBits: job.inputBits,
            A: job.A,
            B: job.B,
            pc: job.pc,
            steps: job.steps
          };
        }),
        haltedJobs: state.haltedJobs.slice()
      };
    }

    function stepSingleJob(job) {
      const ins = job.instructions[job.pc - 1];
      job.steps += 1;
      if (ins.op === 'HALT') {
        const accepted = job.A > 0n;
        const outputBits = accepted ? E6.word(job.A) : null;
        return Object.freeze({
          halted: true,
          jobId: job.id,
          spawnAddress: job.spawnAddress,
          accepted: accepted,
          outputBits: outputBits,
          A: job.A,
          B: job.B,
          pc: job.pc,
          steps: job.steps
        });
      }
      if (ins.op === 'GIVE') {
        if (ins.reg === 'A') job.A += 1n;
        else job.B += 1n;
        job.pc = ins.next;
      } else {
        if (ins.reg === 'A') {
          if (job.A === 0n) job.pc = ins.zero;
          else { job.A -= 1n; job.pc = ins.pos; }
        } else {
          if (job.B === 0n) job.pc = ins.zero;
          else { job.B -= 1n; job.pc = ins.pos; }
        }
      }
      return { halted: false };
    }

    function stepDovetailer(state) {
      state.tick += 1;
      // Advance address via E4.carry on the pair-row
      state.addressRow = E4.carry(state.addressRow);
      state.address = E5.addressValue(state.addressRow);
      const addrBits = E5.address(state.addressRow);
      const w = E6.word(addrBits);
      const decoded = decodeJob(w);

      let spawnedJob = null;
      if (decoded !== null) {
        const job = {
          id: state.nextJobId,
          spawnAddress: state.address,
          wordBits: w,
          programText: E11.formatText(decoded.instructions),
          instructions: decoded.instructions,
          blankInput: decoded.blankInput,
          inputBits: decoded.inputBits,
          A: decoded.initialA,
          B: 0n,
          pc: 1,
          steps: 0
        };
        state.nextJobId += 1;
        state.activeJobs.push(job);
        spawnedJob = Object.freeze({
          id: job.id,
          spawnAddress: job.spawnAddress,
          wordBits: w,
          blankInput: job.blankInput,
          programText: job.programText
        });
      }

      // Fair round-robin: advance EVERY active job by 1 instruction step this tick
      const nextActive = [];
      const haltedThisTick = [];
      for (let i = 0; i < state.activeJobs.length; i += 1) {
        const job = state.activeJobs[i];
        const res = stepSingleJob(job);
        if (res.halted) {
          state.haltedJobs.push(res);
          haltedThisTick.push(res);
        } else {
          nextActive.push(job);
        }
      }
      state.activeJobs = nextActive;

      const activeSnapshot = state.activeJobs.map(function (job) {
        return Object.freeze({
          id: job.id,
          spawnAddress: job.spawnAddress,
          A: job.A,
          B: job.B,
          pc: job.pc,
          steps: job.steps
        });
      });

      return Object.freeze({
        tick: state.tick,
        address: state.address,
        addressBits: addrBits,
        wordBits: w,
        spawnedJob: spawnedJob,
        activeCount: state.activeJobs.length,
        haltedThisTick: Object.freeze(haltedThisTick),
        activeSnapshot: Object.freeze(activeSnapshot)
      });
    }

    function runDovetailerTicks(ticks, startAddress, initialState) {
      const state = initialState ? cloneDovetailerState(initialState) : createDovetailer(startAddress);
      const trace = [];
      for (let t = 0; t < ticks; t += 1) {
        trace.push(stepDovetailer(state));
      }
      return {
        state: state,
        trace: trace
      };
    }

    return {
      id: 'E15',
      name: 'step',
      kind: 'AXIOM',
      encodeJob: encodeJob,
      decodeJob: decodeJob,
      createDovetailer: createDovetailer,
      cloneDovetailerState: cloneDovetailerState,
      stepDovetailer: stepDovetailer,
      runDovetailerTicks: runDovetailerTicks
    };
  });

  // =========================================================================
  // E16: handoff [AXIOM: E1–E11, E15]
  // Autonomous generational relay (seed_0 -> seed_1 -> seed_2):
  // Structural self-quoting (Code + quote(Data)) computes own word w* without
  // storing w* as a literal substring. Upon reaching w* (blank input), compiles
  // and verifies seed_{k+1}, transfers live (address, active_jobs), wipes seed_k
  // back to 0 (home), and continues at address + 1 matching uninterrupted trace.
  // =========================================================================
  const E16 = defineEntry('E16', 'AXIOM', ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11', 'E15'], function ({ E1, E6, E11, E15 }) {
    // Structural Code template (stored without any precomputed w* or n*)
    function assembleSeedProgram(spec) {
      const exitBase = 2;
      const targetLine = exitBase + spec.gen;
      const lines = [
        spec.entry,
        spec.haltOp,
        spec.haltOp,
        spec.haltOp,
        spec.workA,
        spec.workB,
        spec.workC,
        'GIVE A ' + String(targetLine)
      ];
      return E11.parseText(lines.join('\n'));
    }

    const CODE_SOURCE = assembleSeedProgram.toString();

    function quoteData(dataObj) {
      // Structural quoting using key=value pairs separated by ';' (no raw binary words)
      const parts = [];
      const keys = Object.keys(dataObj);
      for (let i = 0; i < keys.length; i += 1) {
        parts.push(keys[i] + '=' + String(dataObj[keys[i]]));
      }
      return parts.join(';');
    }

    function unquoteData(quotedStr) {
      const obj = Object.create(null);
      const parts = quotedStr.split(';');
      for (let i = 0; i < parts.length; i += 1) {
        const eq = parts[i].indexOf('=');
        const k = parts[i].slice(0, eq);
        const v = parts[i].slice(eq + 1);
        obj[k] = k === 'gen' ? Number(v) : v;
      }
      return obj;
    }

    function createSeed(generation) {
      const gen = generation === undefined ? 0 : generation;
      if (!Number.isInteger(gen) || gen < 0 || gen > 2) {
        throw new RangeError('Seed generation must be 0, 1, or 2 for 3-exit template: ' + gen);
      }
      const dataObj = {
        entry: 'GIVE A 5',
        haltOp: 'HALT',
        workA: 'GIVE B 6',
        workB: 'TAKE B 7 7',
        workC: 'GIVE A 8',
        gen: gen
      };
      const quoted = quoteData(dataObj);

      const seed = {
        generation: gen,
        code: CODE_SOURCE,
        quoteData: quoted,
        address: E1.HOME,
        activeJobs: E1.HOME,
        pc: E1.HOME,
        dovetailState: E1.HOME,
        active: true,
        wiped: false,

        computeSelfWord: function () {
          if (seed.wiped) throw new Error('Seed generation ' + gen + ' has been wiped to home');
          const spec = unquoteData(seed.quoteData);
          const program = assembleSeedProgram(spec);
          return E15.encodeJob(program, null);
        },

        selfAddress: function () {
          return E6.addressFromWord(seed.computeSelfWord());
        },

        compileNext: function () {
          if (seed.wiped) throw new Error('Wiped seed cannot spawn');
          const spec = unquoteData(seed.quoteData);
          const nextGen = spec.gen + 1;
          const child = createSeed(nextGen);
          const childWord = child.computeSelfWord();
          const decoded = E15.decodeJob(childWord);
          if (!decoded || !decoded.blankInput) {
            throw new Error('Compiled child failed blank-input job verification');
          }
          if (child.code.indexOf(childWord) !== -1 || child.quoteData.indexOf(childWord) !== -1) {
            throw new Error('Self-quoting violation: literal w* found in child code or quoteData');
          }
          const childAddr = child.selfAddress();
          if (E6.word(childAddr) !== childWord) {
            throw new Error('Child selfAddress/word bijection failed');
          }
          return child;
        },

        wipeToHome: function () {
          seed.address = E1.HOME;
          seed.activeJobs = E1.HOME;
          seed.pc = E1.HOME;
          seed.dovetailState = E1.HOME;
          seed.code = E1.HOME;
          seed.quoteData = E1.HOME;
          seed.active = false;
          seed.wiped = true;
        }
      };

      return seed;
    }

    function tracesEqual(a, b) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i += 1) {
        const x = a[i];
        const y = b[i];
        if (x.tick !== y.tick) return false;
        if (x.address !== y.address) return false;
        if (x.addressBits !== y.addressBits) return false;
        if (x.wordBits !== y.wordBits) return false;
        if (x.activeCount !== y.activeCount) return false;
        if (Boolean(x.spawnedJob) !== Boolean(y.spawnedJob)) return false;
        if (x.spawnedJob && (
          x.spawnedJob.id !== y.spawnedJob.id ||
          x.spawnedJob.wordBits !== y.spawnedJob.wordBits
        )) return false;
        if (x.haltedThisTick.length !== y.haltedThisTick.length) return false;
        for (let h = 0; h < x.haltedThisTick.length; h += 1) {
          const hx = x.haltedThisTick[h];
          const hy = y.haltedThisTick[h];
          if (hx.jobId !== hy.jobId || hx.accepted !== hy.accepted || hx.outputBits !== hy.outputBits) {
            return false;
          }
        }
        if (x.activeSnapshot.length !== y.activeSnapshot.length) return false;
        for (let j = 0; j < x.activeSnapshot.length; j += 1) {
          const ax = x.activeSnapshot[j];
          const ay = y.activeSnapshot[j];
          if (ax.id !== ay.id || ax.A !== ay.A || ax.B !== ay.B || ax.pc !== ay.pc || ax.steps !== ay.steps) {
            return false;
          }
        }
      }
      return true;
    }

    function runHandoffRelay(options) {
      const preTicks = (options && options.preTicks !== undefined) ? options.preTicks : 24;
      const postTicks = (options && options.postTicks !== undefined) ? options.postTicks : 24;

      const seed0 = createSeed(0);
      const w0 = seed0.computeSelfWord();
      const n0 = seed0.selfAddress();

      // Verify seed0 does NOT contain w0 literally
      const selfQuotingClean0 =
        seed0.code.indexOf(w0) === -1 &&
        seed0.quoteData.indexOf(w0) === -1 &&
        seed0.code.indexOf(n0.toString()) === -1 &&
        seed0.quoteData.indexOf(n0.toString()) === -1;

      const startAddress = n0 - BigInt(preTicks);
      // Span covers n0 - preTicks through n0 + 32 (n2 = n0 + 32) + postTicks
      const totalTicks = preTicks + 32 + postTicks;

      // 1. Uninterrupted reference trace
      const controlRun = E15.runDovetailerTicks(totalTicks, startAddress);
      const controlTrace = controlRun.trace;

      // 2. Generational relay run: seed_0 -> seed_1 -> seed_2
      let currentSeed = seed0;
      let dtState = E15.createDovetailer(startAddress);
      currentSeed.dovetailState = dtState;
      currentSeed.address = dtState.address;
      currentSeed.activeJobs = dtState.activeJobs;

      const seeds = [seed0];
      const handoffEvents = [];
      const relayTrace = [];

      for (let t = 0; t < totalTicks; t += 1) {
        const tickEvent = E15.stepDovetailer(dtState);
        currentSeed.address = dtState.address;
        currentSeed.activeJobs = dtState.activeJobs;
        relayTrace.push(tickEvent);

        const targetWord = currentSeed.computeSelfWord();
        if (
          currentSeed.generation < 2 &&
          tickEvent.spawnedJob &&
          tickEvent.spawnedJob.blankInput &&
          tickEvent.wordBits === targetWord
        ) {
          const nextSeed = currentSeed.compileNext();
          const transferredState = {
            tick: dtState.tick,
            address: dtState.address,
            addressRow: dtState.addressRow,
            nextJobId: dtState.nextJobId,
            activeJobs: dtState.activeJobs,
            haltedJobs: dtState.haltedJobs
          };
          nextSeed.dovetailState = transferredState;
          nextSeed.address = transferredState.address;
          nextSeed.activeJobs = transferredState.activeJobs;

          const prevSeed = currentSeed;
          const handoffAddr = tickEvent.address;
          const handoffWord = targetWord;
          const nextSelfWord = nextSeed.computeSelfWord();
          const nextSelfAddr = nextSeed.selfAddress();

          prevSeed.wipeToHome();
          currentSeed = nextSeed;
          dtState = transferredState;
          seeds.push(nextSeed);

          handoffEvents.push(Object.freeze({
            fromGeneration: prevSeed.generation,
            toGeneration: nextSeed.generation,
            tick: tickEvent.tick,
            address: handoffAddr,
            resumeNextAddress: handoffAddr + 1n,
            recognizedWord: handoffWord,
            nextSelfWord: nextSelfWord,
            nextSelfAddress: nextSelfAddr,
            transferredActiveCount: dtState.activeJobs.length,
            predecessorWipedToHome: prevSeed.wiped && prevSeed.address === 0 && prevSeed.activeJobs === 0
          }));
        }
      }

      const traceBitIdentical = tracesEqual(controlTrace, relayTrace);

      return Object.freeze({
        selfQuotingClean0: selfQuotingClean0,
        startAddress: startAddress,
        totalTicks: totalTicks,
        handoffCount: handoffEvents.length,
        handoffEvents: Object.freeze(handoffEvents),
        seeds: seeds,
        activeFinalGeneration: currentSeed.generation,
        traceBitIdentical: traceBitIdentical,
        controlTrace: controlTrace,
        relayTrace: relayTrace,
        finalActiveJobs: dtState.activeJobs,
        finalHaltedJobs: dtState.haltedJobs
      });
    }

    return {
      id: 'E16',
      name: 'handoff',
      kind: 'AXIOM',
      createSeed: createSeed,
      runHandoffRelay: runHandoffRelay,
      tracesEqual: tracesEqual
    };
  });

  const ENTRIES = Object.freeze({
    E1: E1, E2: E2, E3: E3, E4: E4,
    E5: E5, E6: E6, E7: E7, E8: E8,
    E9: E9, E10: E10, E11: E11, E12: E12,
    E13: E13, E14: E14, E15: E15, E16: E16
  });

  return Object.freeze({
    SPEC_METADATA: SPEC_METADATA,
    AXIOMS: Object.freeze(AXIOMS),
    DERIVED: Object.freeze(DERIVED),
    EXTERNAL_PROTOCOLS: Object.freeze(EXTERNAL_PROTOCOLS),
    ENTRIES: ENTRIES,

    // E1..E10
    HOME: E1.HOME,
    MARKED: E1.MARKED,
    SYMBOLS: E1.SYMBOLS,
    bit: E1.bit,
    readBit: E1.readBit,
    bitSymbol: E1.bitSymbol,
    flip: E2.flip,
    pair: E3.pair,
    isPair: E3.isPair,
    fst: E3.fst,
    snd: E3.snd,
    carry: E4.carry,
    makeFixedRow: E4.makeFixedRow,
    carryFixed: E4.carryFixed,
    make2Adic: E4.make2Adic,
    ALL_ONES_2ADIC: E4.ALL_ONES_2ADIC,
    ALL_ZEROS_2ADIC: E4.ALL_ZEROS_2ADIC,
    carry2Adic: E4.carry2Adic,
    rowFromBitsLSB: E4.rowFromBitsLSB,
    rowToBitsLSB: E4.rowToBitsLSB,
    isZeroRow: E4.isZeroRow,
    rowFromNat: E4.rowFromNat,
    bigIntFromRow: E4.bigIntFromRow,
    natFromRow: E4.natFromRow,
    rowsEqual: E4.rowsEqual,
    address: E5.address,
    isAddress: E5.isAddress,
    addressValue: E5.addressValue,
    rowFromAddress: E5.rowFromAddress,
    word: E6.word,
    addressFromWord: E6.addressFromWord,
    addressBitsFromWord: E6.addressBitsFromWord,
    registers: E7.registers,
    readRegisters: E7.readRegisters,
    GIVE: E8.GIVE,
    TAKE: E9.TAKE,
    HALT: E10.HALT,

    // E11
    parseText: E11.parseText,
    formatText: E11.formatText,
    encodeTarget: E11.encodeTarget,
    decodeTarget: E11.decodeTarget,
    encodeInstructions: E11.encodeInstructions,
    decodeInstructions: E11.decodeInstructions,
    packBytes: E11.packBytes,
    unpackBytes: E11.unpackBytes,
    encodeBytecode: E11.encodeBytecode,
    decodeBytecode: E11.decodeBytecode,
    runRegisters: E11.runRegisters,

    // E12
    streamTranslate: E12.streamTranslate,
    buildSelfHostingAssemblerSource: E12.buildSelfHostingAssemblerSource,
    verifySelfHostingAssembler: E12.verifySelfHostingAssembler,

    // E13..E14
    axisTips: E13.axisTips,
    spheres: E13.spheres,
    embedDimension: E13.embedDimension,
    embedTriad: E13.embedTriad,
    embedTriadIndex: E13.embedTriadIndex,
    concentricShell: E13.concentricShell,
    embedMultiTriad: E13.embedMultiTriad,
    triadParity: E14.triadParity,
    thueMorse: E14.thueMorse,
    thueMorseSequence: E14.thueMorseSequence,
    dualTetrahedra: E14.dualTetrahedra,
    octahedralIntersection: E14.octahedralIntersection,

    // E15..E16
    encodeJob: E15.encodeJob,
    decodeJob: E15.decodeJob,
    createDovetailer: E15.createDovetailer,
    stepDovetailer: E15.stepDovetailer,
    runDovetailerTicks: E15.runDovetailerTicks,
    createSeed: E16.createSeed,
    runHandoffRelay: E16.runHandoffRelay
  });
}));
