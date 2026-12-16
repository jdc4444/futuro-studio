/**
 * Minimal Rosetta Stone · 10-Entry Bit-Native Kernel (`B1`–`B10`)
 * Zero-dependency UMD module implementing every entry in strict top-to-bottom dependency order.
 *
 * Frozen [AXIOM] entries:   B1 (bit), B2 (flip), B3 (pair), B6 (reduce), B7 (orthogonal), B9 (step), B10 (handoff)
 * Frozen [DERIVED] entries: B4 (carry), B5 (word), B8 (parity)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Rosetta10 = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // =========================================================================
  // B1. bit [AXIOM]
  // Two-state carrier place holding 0 (empty / home) or 1 (marked).
  // Unallocated places read as 0.
  // =========================================================================
  const B1 = (function () {
    const ZERO = 0;
    const ONE = 1;
    const EMPTY = null; // Unallocated carrier suffix; reads as ZERO.

    function read(place) {
      if (place === EMPTY || place === undefined || place === ZERO) return ZERO;
      if (place === ONE) return ONE;
      throw new RangeError('B1.bit: invalid bit state ' + String(place));
    }

    function isBit(x) {
      return x === ZERO || x === ONE;
    }

    function assertBit(x) {
      if (!isBit(x)) throw new RangeError('B1.bit: expected 0 or 1, got ' + String(x));
      return x;
    }

    function symbol(b) {
      return read(b) === ZERO ? '○' : '●';
    }

    function createPlace(initial) {
      let state = initial === undefined ? ZERO : assertBit(initial);
      return {
        get: function () { return state; },
        set: function (v) { state = assertBit(v); return state; },
        wipe: function () { state = ZERO; return state; },
        isHome: function () { return state === ZERO; }
      };
    }

    return Object.freeze({
      id: 'B1',
      name: 'bit',
      kind: 'AXIOM',
      deps: Object.freeze([]),
      ZERO: ZERO,
      ONE: ONE,
      EMPTY: EMPTY,
      read: read,
      isBit: isBit,
      assertBit: assertBit,
      symbol: symbol,
      createPlace: createPlace
    });
  })();

  // =========================================================================
  // B2. flip [AXIOM]
  // Single-tick state exchange F(0) = 1, F(1) = 0. Period 2: F(F(b)) = b.
  // =========================================================================
  const B2 = (function ({ B1 }) {
    function flip(b) {
      const v = B1.read(b);
      return v === B1.ZERO ? B1.ONE : B1.ZERO;
    }

    function flipPlace(place) {
      return place.set(flip(place.get()));
    }

    return Object.freeze({
      id: 'B2',
      name: 'flip',
      kind: 'AXIOM',
      deps: Object.freeze(['B1']),
      flip: flip,
      flipPlace: flipPlace
    });
  })({ B1 });

  // =========================================================================
  // B3. pair [AXIOM]
  // Ordered tuple (left, right) chaining bits or terms into sequences, trees,
  // and job tables.
  // =========================================================================
  const B3 = (function () {
    const PAIR_TAG = Symbol('RosettaPair');

    function pair(left, right) {
      return Object.freeze({
        _tag: PAIR_TAG,
        left: left,
        right: right
      });
    }

    function isPair(x) {
      return typeof x === 'object' && x !== null && x._tag === PAIR_TAG;
    }

    function left(p) {
      if (!isPair(p)) throw new TypeError('B3.pair: expected pair for left()');
      return p.left;
    }

    function right(p) {
      if (!isPair(p)) throw new TypeError('B3.pair: expected pair for right()');
      return p.right;
    }

    return Object.freeze({
      id: 'B3',
      name: 'pair',
      kind: 'AXIOM',
      deps: Object.freeze([]),
      pair: pair,
      isPair: isPair,
      left: left,
      right: right
    });
  })();

  // =========================================================================
  // B4. carry [DERIVED: B1–B3]
  // Ripple update on a chain of bit places: flip LSB; whenever a bit flips
  // 1 -> 0 (returns home), recursively carry the next place.
  // Chain convention: pair(lsbBit, restChain), where B1.EMPTY reads as 0s.
  // Zero JS arithmetic (+, %, <<) is used in carry/carryWindow.
  // =========================================================================
  const B4 = (function ({ B1, B2, B3 }) {
    function zero() {
      return B1.EMPTY;
    }

    function isZero(chain) {
      let cur = chain;
      while (cur !== B1.EMPTY) {
        if (B3.left(cur) === B1.ONE) return false;
        cur = B3.right(cur);
      }
      return true;
    }

    function lsb(chain) {
      return chain === B1.EMPTY ? B1.ZERO : B1.read(B3.left(chain));
    }

    function rest(chain) {
      return chain === B1.EMPTY ? B1.EMPTY : B3.right(chain);
    }

    function cons(bitVal, tail) {
      return B3.pair(B1.assertBit(bitVal), tail === undefined ? B1.EMPTY : tail);
    }

    // Core derived ripple carry using ONLY B1, B2, B3.
    function carry(chain) {
      const head = lsb(chain);
      const tail = rest(chain);
      const flipped = B2.flip(head);
      if (head === B1.ONE) {
        // 1 -> 0 (returned home): propagate carry to next place
        return B3.pair(flipped, carry(tail));
      }
      // 0 -> 1: carry terminates here
      return B3.pair(flipped, tail);
    }

    // Fixed k-bit window carry (2-adic wrap: ...111 + 1 = ...000).
    function carryWindow(chain, width) {
      if (width <= 0) return B1.EMPTY;
      const head = lsb(chain);
      const tail = rest(chain);
      const flipped = B2.flip(head);
      if (width === 1) {
        return B3.pair(flipped, B1.EMPTY);
      }
      if (head === B1.ONE) {
        return B3.pair(flipped, carryWindow(tail, width - 1));
      }
      return B3.pair(flipped, trimWindow(tail, width - 1));
    }

    function trimWindow(chain, width) {
      if (width <= 0) return B1.EMPTY;
      return B3.pair(lsb(chain), trimWindow(rest(chain), width - 1));
    }

    function allOnesWindow(width) {
      let c = B1.EMPTY;
      for (let i = 0; i < width; i++) {
        c = B3.pair(B1.ONE, c);
      }
      return c;
    }

    function allZerosWindow(width) {
      let c = B1.EMPTY;
      for (let i = 0; i < width; i++) {
        c = B3.pair(B1.ZERO, c);
      }
      return c;
    }

    function equal(a, b) {
      let ca = a;
      let cb = b;
      while (ca !== B1.EMPTY || cb !== B1.EMPTY) {
        if (lsb(ca) !== lsb(cb)) return false;
        ca = rest(ca);
        cb = rest(cb);
      }
      return true;
    }

    function toBitArrayLSB(chain, minWidth) {
      const out = [];
      let cur = chain;
      while (cur !== B1.EMPTY) {
        out.push(B3.left(cur));
        cur = B3.right(cur);
      }
      // Strip trailing uninformative zeros down to minWidth or 1
      const target = minWidth || 0;
      while (out.length > target && out[out.length - 1] === B1.ZERO) {
        out.pop();
      }
      while (out.length < target) {
        out.push(B1.ZERO);
      }
      return out;
    }

    function toBinaryString(chain, minWidth) {
      const bits = toBitArrayLSB(chain, minWidth);
      if (bits.length === 0) return '0';
      let s = '';
      for (let i = bits.length - 1; i >= 0; i--) {
        s += bits[i] === B1.ONE ? '1' : '0';
      }
      return s;
    }

    function fromBitArrayLSB(arr) {
      let c = B1.EMPTY;
      for (let i = arr.length - 1; i >= 0; i--) {
        c = B3.pair(B1.assertBit(arr[i]), c);
      }
      return c;
    }

    function fromBigInt(n) {
      let v = typeof n === 'bigint' ? n : BigInt(n);
      if (v < 0n) throw new RangeError('B4.fromBigInt: expected non-negative integer');
      if (v === 0n) return B1.EMPTY;
      const bits = [];
      while (v > 0n) {
        bits.push((v & 1n) === 1n ? B1.ONE : B1.ZERO);
        v >>= 1n;
      }
      return fromBitArrayLSB(bits);
    }

    function toBigInt(chain) {
      let cur = chain;
      let acc = 0n;
      let shift = 0n;
      while (cur !== B1.EMPTY) {
        if (B3.left(cur) === B1.ONE) acc += (1n << shift);
        shift += 1n;
        cur = B3.right(cur);
      }
      return acc;
    }

    function countTicks(n) {
      let c = zero();
      for (let i = 0; i < n; i++) c = carry(c);
      return c;
    }

    return Object.freeze({
      id: 'B4',
      name: 'carry',
      kind: 'DERIVED',
      deps: Object.freeze(['B1', 'B2', 'B3']),
      // Exposed strictly for downstream B5/B8 derivation without bypassing graph:
      bit: B1,
      pair: B3,
      zero: zero,
      isZero: isZero,
      lsb: lsb,
      rest: rest,
      cons: cons,
      carry: carry,
      carryWindow: carryWindow,
      allOnesWindow: allOnesWindow,
      allZerosWindow: allZerosWindow,
      equal: equal,
      toBitArrayLSB: toBitArrayLSB,
      fromBitArrayLSB: fromBitArrayLSB,
      toBinaryString: toBinaryString,
      fromBigInt: fromBigInt,
      toBigInt: toBigInt,
      countTicks: countTicks
    });
  })({ B1, B2, B3 });

  // =========================================================================
  // B5. word [DERIVED: B4]
  // For any positive count n = (1w)_2 >= 1 reached by carry, extracts the
  // unique finite bitstring w in {0,1}* following the leading 1.
  // Undefined at 0. Preserves leading zeros of w.
  // Internally represented as an MSB-first B3.pair chain of B1 bits (or EMPTY for ε).
  // =========================================================================
  const B5 = (function ({ B4 }) {
    const B1 = B4.bit;
    const B3 = B4.pair;

    // Reverse a pair-list purely with B3.pair / B1.EMPTY.
    function reverseList(list) {
      let acc = B1.EMPTY;
      let cur = list;
      while (cur !== B1.EMPTY) {
        acc = B3.pair(B3.left(cur), acc);
        cur = B3.right(cur);
      }
      return acc;
    }

    // Strip leading zeros from MSB-first list.
    function stripLeadingZerosMSB(msb) {
      let cur = msb;
      while (cur !== B1.EMPTY && B3.left(cur) === B1.ZERO) {
        cur = B3.right(cur);
      }
      return cur;
    }

    // Strict B4-derived extraction of w from countBits:
    // undefined if countBits == 0.
    function word(countBits) {
      if (B4.isZero(countBits)) return undefined;
      // Reverse LSB-first chain into MSB-first, strip leading zeros, drop leading 1.
      const msb = stripLeadingZerosMSB(reverseList(countBits));
      if (msb === B1.EMPTY || B3.left(msb) !== B1.ONE) return undefined;
      return B3.right(msb); // MSB-first chain of w (B1.EMPTY represents ε)
    }

    function wordString(countBits) {
      const w = word(countBits);
      if (w === undefined) return undefined;
      return toString(w);
    }

    function toString(wChain) {
      if (wChain === undefined) return undefined;
      let s = '';
      let cur = wChain;
      while (cur !== B1.EMPTY) {
        s += B3.left(cur) === B1.ONE ? '1' : '0';
        cur = B3.right(cur);
      }
      return s;
    }

    function fromString(str) {
      if (typeof str !== 'string') throw new TypeError('B5.fromString: expected string');
      let list = B1.EMPTY;
      for (let i = str.length - 1; i >= 0; i--) {
        const ch = str[i];
        if (ch !== '0' && ch !== '1') {
          throw new RangeError('B5.fromString: invalid bit char "' + ch + '"');
        }
        list = B3.pair(ch === '1' ? B1.ONE : B1.ZERO, list);
      }
      return list;
    }

    function toCount(wChainOrStr) {
      const wChain = typeof wChainOrStr === 'string' ? fromString(wChainOrStr) : wChainOrStr;
      if (wChain === undefined) throw new RangeError('B5.toCount: word is undefined');
      const msb = B3.pair(B1.ONE, wChain);
      return reverseList(msb); // LSB-first B4 chain
    }

    function equalWords(a, b) {
      let ca = a;
      let cb = b;
      while (ca !== B1.EMPTY && cb !== B1.EMPTY) {
        if (B3.left(ca) !== B3.left(cb)) return false;
        ca = B3.right(ca);
        cb = B3.right(cb);
      }
      return ca === B1.EMPTY && cb === B1.EMPTY;
    }

    function length(wChain) {
      let n = 0;
      let cur = wChain;
      while (cur !== B1.EMPTY) {
        n += 1;
        cur = B3.right(cur);
      }
      return n;
    }

    return Object.freeze({
      id: 'B5',
      name: 'word',
      kind: 'DERIVED',
      deps: Object.freeze(['B4']),
      ZERO: B1.ZERO,
      ONE: B1.ONE,
      EMPTY: B1.EMPTY,
      head: B3.left,
      tail: B3.right,
      cons: B3.pair,
      isEmpty: function (w) { return w === B1.EMPTY; },
      word: word,
      wordString: wordString,
      toString: toString,
      fromString: fromString,
      toCount: toCount,
      equalWords: equalWords,
      length: length
    });
  })({ B4 });

  // =========================================================================
  // B6. reduce [AXIOM: B3, B5]
  // Total bit-native combinator execution mapping EVERY word w in {0,1}*
  // to a valid executable combinator term over {I, K, S} built via B3.pair:
  //   ε -> I
  //   0 -> M |-> ((M S) K)
  //   1 -> M |-> (S (K M))
  // Outermost-leftmost (normal-order) single-step rewrite reduce1(t).
  // =========================================================================
  const B6 = (function ({ B3, B5 }) {
    const I = 'I';
    const K = 'K';
    const S = 'S';

    function isAtom(t) {
      return t === I || t === K || t === S;
    }

    function app(f, x) {
      return B3.pair(f, x);
    }

    function isApp(t) {
      return B3.isPair(t);
    }

    function isValidTerm(t) {
      if (isAtom(t)) return true;
      if (isApp(t)) return isValidTerm(t.left) && isValidTerm(t.right);
      return false;
    }

    // Total Jot decoder: every w in {0,1}* produces a valid {I,K,S} pair-tree.
    function decodeWord(wInput) {
      const wChain = typeof wInput === 'string' ? B5.fromString(wInput) : wInput;
      if (wChain === undefined) throw new RangeError('B6.decodeWord: word is undefined at count 0');
      let M = I;
      let cur = wChain;
      while (!B5.isEmpty(cur)) {
        const bit = B5.head(cur);
        if (bit === B5.ZERO) {
          M = app(app(M, S), K);
        } else {
          M = app(S, app(K, M));
        }
        cur = B5.tail(cur);
      }
      return M;
    }

    function termFromCount(countBits) {
      const w = B5.word(countBits);
      if (w === undefined) throw new RangeError('B6.termFromCount: undefined at count 0');
      return decodeWord(w);
    }

    // Raw un-memoized outermost-leftmost normal-order single step.
    function reduce1Raw(t) {
      if (!isApp(t)) return null;
      const f = t.left;
      const x = t.right;
      if (f === I) return x;
      if (isApp(f) && f.left === K) return f.right;
      if (isApp(f) && isApp(f.left) && f.left.left === S) {
        return app(app(f.left.right, x), app(f.right, x));
      }
      const fl = reduce1Raw(f);
      if (fl !== null) return app(fl, x);
      const xr = reduce1Raw(x);
      if (xr !== null) return app(f, xr);
      return null;
    }

    // Semantically identical normal-order single step with WeakSet memoization
    // ONLY on subterms already proven to be in normal form (reduce1 === null).
    const nfCache = new WeakSet();
    function reduce1(t) {
      if (!isApp(t) || nfCache.has(t)) return null;
      const f = t.left;
      const x = t.right;
      if (f === I) return x;
      if (isApp(f) && f.left === K) return f.right;
      if (isApp(f) && isApp(f.left) && f.left.left === S) {
        return app(app(f.left.right, x), app(f.right, x));
      }
      const fl = reduce1(f);
      if (fl !== null) return app(fl, x);
      const xr = reduce1(x);
      if (xr !== null) return app(f, xr);
      nfCache.add(t);
      return null;
    }

    function isNormalForm(t) {
      return reduce1(t) === null;
    }

    function normalize(t, maxSteps) {
      const limit = maxSteps === undefined ? 50000 : maxSteps;
      let cur = t;
      let steps = 0;
      while (steps < limit) {
        const next = reduce1(cur);
        if (next === null) {
          return { term: cur, steps: steps, halted: true };
        }
        cur = next;
        steps += 1;
      }
      return { term: cur, steps: steps, halted: false };
    }

    function show(t) {
      if (typeof t === 'string') return t;
      const out = [];
      const stack = [t];
      while (stack.length > 0) {
        const cur = stack.pop();
        if (typeof cur === 'string') {
          out.push(cur);
        } else if (cur === ')') {
          out.push(')');
        } else if (cur === ' ') {
          out.push(' ');
        } else if (isApp(cur)) {
          out.push('(');
          stack.push(')', cur.right, ' ', cur.left);
        } else {
          out.push(String(cur));
        }
      }
      return out.join('');
    }

    function equalTerms(a, b) {
      if (a === b) return true;
      if (isApp(a) && isApp(b)) {
        return equalTerms(a.left, b.left) && equalTerms(a.right, b.right);
      }
      return false;
    }

    function size(t) {
      // Iterative to avoid stack overflow on large ASTs.
      const stack = [t];
      let count = 0;
      while (stack.length > 0) {
        const node = stack.pop();
        if (isApp(node)) {
          stack.push(node.left, node.right);
        } else {
          count += 1;
        }
      }
      return count;
    }

    // Jot suffix compiler: for any term T, suffix(T) transforms M -> M T,
    // so starting from I yields T cleanly!
    function encodeSuffix(t) {
      const chunks = [];
      const stack = [t];
      while (stack.length > 0) {
        const node = stack.pop();
        if (node === K) {
          chunks.push('11100');
        } else if (node === S) {
          chunks.push('11111000');
        } else if (node === I) {
          // I inside a tree as S K K
          chunks.push('11111110001110011100');
        } else if (isApp(node)) {
          chunks.push('1');
          // Push right first so left pops first (preorder)
          stack.push(node.right, node.left);
        } else {
          throw new TypeError('B6.encodeSuffix: non-SKI term ' + String(node));
        }
      }
      return chunks.join('');
    }

    function encodeWord(t) {
      if (t === I) return '';
      return encodeSuffix(t);
    }

    function encodeBigIntCount(t) {
      if (t === I) return 1n;
      return BigInt('0b1' + encodeWord(t));
    }

    // Standard lambda -> SK/SKI bracket abstraction for building verified combinators
    function buildCombinatorLibrary() {
      const V = function (name) { return { _v: name }; };
      const L = function (name, body) { return { _lam: name, body: body }; };
      const A = function (f, x) { return { _app: [f, x] }; };
      const isV = function (e) { return typeof e === 'object' && e !== null && '_v' in e; };
      const isL = function (e) { return typeof e === 'object' && e !== null && '_lam' in e; };
      const isA = function (e) { return typeof e === 'object' && e !== null && '_app' in e; };

      function free(x, e) {
        if (isV(e)) return e._v === x;
        if (isL(e)) return e._lam !== x && free(x, e.body);
        if (isA(e)) return free(x, e._app[0]) || free(x, e._app[1]);
        return false;
      }

      function abs(x, e, useSKOnly) {
        if (!free(x, e)) return A(K, e);
        if (isV(e) && e._v === x) return useSKOnly ? app(app(S, K), K) : I;
        if (isA(e)) {
          const f = e._app[0];
          const g = e._app[1];
          if (!free(x, f) && isV(g) && g._v === x) return f; // eta
          if (!free(x, f)) return A(A(S, A(K, f)), abs(x, g, useSKOnly));
          if (!free(x, g)) return A(A(S, abs(x, f, useSKOnly)), A(K, g));
          return A(A(S, abs(x, f, useSKOnly)), abs(x, g, useSKOnly));
        }
        if (isL(e)) return abs(x, abs(e._lam, e.body, useSKOnly), useSKOnly);
        throw new Error('Invalid lambda expression in abs');
      }

      function toCombinator(e, useSKOnly) {
        if (isAtom(e) || isApp(e)) return e;
        if (isV(e)) throw new Error('Unbound variable: ' + e._v);
        if (isL(e)) return toCombinator(abs(e._lam, e.body, useSKOnly), useSKOnly);
        if (isA(e)) return app(toCombinator(e._app[0], useSKOnly), toCombinator(e._app[1], useSKOnly));
        throw new Error('Unknown AST in toCombinator');
      }

      function lams(vars, body) {
        return vars.reduceRight(function (acc, v) { return L(v, acc); }, body);
      }
      function apps() {
        let cur = arguments[0];
        for (let i = 1; i < arguments.length; i++) cur = A(cur, arguments[i]);
        return cur;
      }

      // Fundamental combinators & Church encodings
      const TRUE = K; // also at count 4 ("00") and 60 ("11100")
      const FALSE = app(S, K); // at count 2 ("0")
      const B_COMP = app(app(S, app(K, S)), K);
      const C_COMP = toCombinator(lams(['f', 'x', 'y'], apps(V('f'), V('y'), V('x'))), false);
      const NOT = app(app(S, app(app(S, I), app(K, FALSE))), app(K, TRUE));
      const AND = app(app(S, S), K);
      const OR = app(app(S, I), I);

      const c0 = FALSE;
      const c1 = I;
      const SUCC = app(S, B_COMP);
      const c2 = normalize(app(SUCC, c1)).term;
      const c3 = normalize(app(SUCC, c2)).term;
      const ADD = toCombinator(lams(['m', 'n', 'f', 'x'], apps(V('m'), V('f'), apps(V('n'), V('f'), V('x')))), false);

      // Diverging combinators
      const M_SELF = decodeWord('0001101011010'); // n = 9050: λx. x x (also OR!)
      const OMEGA_SK = app(app(app(app(app(S, app(S, S)), S), S), S), S); // closed 6-S term (62 bits)
      const OMEGA_SII = app(app(app(S, I), I), app(app(S, I), I)); // classic (S I I)(S I I) (101 bits)

      // Pure {K, S} 3-case Church AST quote / self-quine / normal-form self-recognizer
      const TERM_QK = toCombinator(lams(['k', 's', 'a'], V('k')), true);
      const TERM_QS = toCombinator(lams(['k', 's', 'a'], V('s')), true);
      const TERM_QA = toCombinator(lams(['x', 'y', 'k', 's', 'a'],
        apps(V('a'), apps(V('x'), V('k'), V('s'), V('a')), apps(V('y'), V('k'), V('s'), V('a')))), true);

      function cQuote(t) {
        if (t === K) return TERM_QK;
        if (t === S) return TERM_QS;
        if (t === I) return app(app(TERM_QA, app(app(TERM_QA, TERM_QS), TERM_QK)), TERM_QK);
        return app(app(TERM_QA, cQuote(t.left)), cQuote(t.right));
      }

      // 3-case Scott AST (for candidate inspection in RECOGNIZER without Y!)
      const SQK = TERM_QK;
      const SQS = TERM_QS;
      const SQA = toCombinator(lams(['x', 'y', 'k', 's', 'a'], apps(V('a'), V('x'), V('y'))), true);

      function sQuote(t) {
        if (t === K) return SQK;
        if (t === S) return SQS;
        if (t === I) return app(app(SQA, app(app(SQA, SQS), SQK)), SQK);
        return app(app(SQA, sQuote(t.left)), sQuote(t.right));
      }

      let cachedQuine = null;
      function getQuine() {
        if (cachedQuine) return cachedQuine;
        const Q_QK = cQuote(TERM_QK);
        const Q_QS = cQuote(TERM_QS);
        const Q_QA = cQuote(TERM_QA);
        const mkQApp = toCombinator(lams(['qx', 'qy'], apps(TERM_QA, apps(TERM_QA, Q_QA, V('qx')), V('qy'))), true);
        const QCODE = toCombinator(lams(['d'], apps(TERM_QA, V('d'), apps(V('d'), Q_QK, Q_QS, mkQApp))), true);
        const DATA = cQuote(QCODE);
        const QUINE = app(QCODE, DATA);
        cachedQuine = Object.freeze({
          code: QCODE,
          data: DATA,
          term: QUINE,
          cQuote: cQuote,
          codeSize: size(QCODE),
          totalSize: size(QUINE)
        });
        return cachedQuine;
      }

      let cachedRecognizer = null;
      function getRecognizer() {
        if (cachedRecognizer) return cachedRecognizer;
        const MATCH_K = toCombinator(lams(['y'], apps(V('y'), TRUE, FALSE, lams(['a', 'b'], FALSE))), true);
        const MATCH_S = toCombinator(lams(['y'], apps(V('y'), FALSE, TRUE, lams(['a', 'b'], FALSE))), true);
        const MATCH_A = toCombinator(lams(['p1', 'p2', 'y'],
          apps(V('y'), FALSE, FALSE, lams(['y1', 'y2'], apps(AND, apps(V('p1'), V('y1')), apps(V('p2'), V('y2')))))), true);
        const Q_QK = cQuote(TERM_QK);
        const Q_QS = cQuote(TERM_QS);
        const Q_QA = cQuote(TERM_QA);
        const mkQApp = toCombinator(lams(['qx', 'qy'], apps(TERM_QA, apps(TERM_QA, Q_QA, V('qx')), V('qy'))), true);
        const REC_CODE = toCombinator(lams(['d', 'cand'],
          apps(TERM_QA, V('d'), apps(V('d'), Q_QK, Q_QS, mkQApp), MATCH_K, MATCH_S, MATCH_A, V('cand'))), true);
        const DATA = cQuote(REC_CODE);
        const REC = app(REC_CODE, DATA);
        cachedRecognizer = Object.freeze({
          code: REC_CODE,
          data: DATA,
          term: REC,
          sQuote: sQuote,
          cQuote: cQuote,
          codeSize: size(REC_CODE),
          totalSize: size(REC)
        });
        return cachedRecognizer;
      }

      const programs = Object.freeze({
        I: Object.freeze({ count: 1n, word: '', term: I }),
        FALSE: Object.freeze({ count: 2n, word: '0', term: FALSE }),
        c0: Object.freeze({ count: 2n, word: '0', term: c0 }),
        c1_eta: Object.freeze({ count: 3n, word: '1', term: app(S, app(K, I)) }),
        K_min: Object.freeze({ count: 4n, word: '00', term: K }),
        K: Object.freeze({ count: 60n, word: '11100', term: K }),
        TRUE: Object.freeze({ count: 60n, word: '11100', term: TRUE }),
        S_min: Object.freeze({ count: 8n, word: '000', term: S }),
        S: Object.freeze({ count: 504n, word: '11111000', term: S }),
        I_SK: Object.freeze({ count: 10n, word: '010', term: app(app(S, K), K) }),
        M_SELF: Object.freeze({ count: 9050n, word: '0001101011010', term: M_SELF }),
        OR: Object.freeze({ count: encodeBigIntCount(OR), word: encodeWord(OR), term: OR }),
        AND: Object.freeze({ count: encodeBigIntCount(AND), word: encodeWord(AND), term: AND }),
        NOT: Object.freeze({ count: encodeBigIntCount(NOT), word: encodeWord(NOT), term: NOT }),
        B: Object.freeze({ count: encodeBigIntCount(B_COMP), word: encodeWord(B_COMP), term: B_COMP }),
        C: Object.freeze({ count: encodeBigIntCount(C_COMP), word: encodeWord(C_COMP), term: C_COMP }),
        SUCC: Object.freeze({ count: encodeBigIntCount(SUCC), word: encodeWord(SUCC), term: SUCC }),
        ADD: Object.freeze({ count: encodeBigIntCount(ADD), word: encodeWord(ADD), term: ADD }),
        c2: Object.freeze({ count: encodeBigIntCount(c2), word: encodeWord(c2), term: c2 }),
        c3: Object.freeze({ count: encodeBigIntCount(c3), word: encodeWord(c3), term: c3 }),
        OMEGA_SK: Object.freeze({ count: encodeBigIntCount(OMEGA_SK), word: encodeWord(OMEGA_SK), term: OMEGA_SK }),
        OMEGA_SII: Object.freeze({ count: encodeBigIntCount(OMEGA_SII), word: encodeWord(OMEGA_SII), term: OMEGA_SII })
      });

      return Object.freeze({
        programs: programs,
        getQuine: getQuine,
        getRecognizer: getRecognizer,
        cQuote: cQuote,
        sQuote: sQuote
      });
    }

    const lib = buildCombinatorLibrary();

    return Object.freeze({
      id: 'B6',
      name: 'reduce',
      kind: 'AXIOM',
      deps: Object.freeze(['B3', 'B5']),
      pair: B3,
      I: I,
      K: K,
      S: S,
      app: app,
      isAtom: isAtom,
      isApp: isApp,
      isValidTerm: isValidTerm,
      decodeWord: decodeWord,
      termFromCount: termFromCount,
      reduce1: reduce1,
      reduce1Raw: reduce1Raw,
      isNormalForm: isNormalForm,
      normalize: normalize,
      show: show,
      equalTerms: equalTerms,
      size: size,
      encodeSuffix: encodeSuffix,
      encodeWord: encodeWord,
      encodeBigIntCount: encodeBigIntCount,
      programs: lib.programs,
      getQuine: lib.getQuine,
      getRecognizer: lib.getRecognizer,
      cQuote: lib.cQuote,
      sQuote: lib.sQuote
    });
  })({ B3, B5 });

  // =========================================================================
  // B7. orthogonal [AXIOM: B1, B4]
  // Spatial readout in Euclidean R^3: independent bits map to mutually
  // perpendicular unit axes (max 3 spatial axes).
  // =========================================================================
  const B7 = (function ({ B1, B4 }) {
    const MAX_SPATIAL_AXES = 3;
    const AXES = Object.freeze([
      Object.freeze([1, 0, 0]),
      Object.freeze([0, 1, 0]),
      Object.freeze([0, 0, 1])
    ]);

    function dot(a, b) {
      let sum = 0;
      for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
      return sum;
    }

    function dist(a, b) {
      let s = 0;
      for (let i = 0; i < a.length; i++) {
        const d = a[i] - b[i];
        s += d * d;
      }
      return Math.sqrt(s);
    }

    function checkOrthonormality() {
      for (let i = 0; i < MAX_SPATIAL_AXES; i++) {
        for (let j = 0; j < MAX_SPATIAL_AXES; j++) {
          const expected = i === j ? 1 : 0;
          if (dot(AXES[i], AXES[j]) !== expected) return false;
        }
      }
      return true;
    }

    function bitCoord(b) {
      return B1.read(b) === B1.ONE ? 1 : -1;
    }

    // 3-bit triad (b2, b1, b0) -> (±1, ±1, ±1)
    function triadToPoint(b2, b1, b0) {
      return Object.freeze([bitCoord(b2), bitCoord(b1), bitCoord(b0)]);
    }

    function countTriadToPoint(chain) {
      const b0 = B4.lsb(chain);
      const c1 = B4.rest(chain);
      const b1 = B4.lsb(c1);
      const c2 = B4.rest(c1);
      const b2 = B4.lsb(c2);
      return triadToPoint(b2, b1, b0);
    }

    // Point (dim=0) -> Line (dim=1) -> Square (dim=2) -> Cube (dim=3)
    function embedDimension(dim) {
      if (dim < 0 || dim > MAX_SPATIAL_AXES || !Number.isInteger(dim)) {
        throw new RangeError('B7.embedDimension: dimension must be 0, 1, 2, or 3');
      }
      const names = ['point', 'line', 'square', 'cube'];
      if (dim === 0) {
        return Object.freeze({
          dimension: 0,
          name: 'point',
          vertices: Object.freeze([Object.freeze([0])]),
          edges: Object.freeze([]),
          faceCount: 0,
          edgeLength: 0,
          volume: 0
        });
      }
      const vertices = [];
      let c = B4.zero();
      const total = 1 << dim;
      for (let n = 0; n < total; n++) {
        const bits = B4.toBitArrayLSB(c, dim);
        const coords = [];
        // MSB to LSB order: (b_{dim-1}, ..., b_0)
        for (let axis = dim - 1; axis >= 0; axis--) {
          coords.push(bitCoord(bits[axis]));
        }
        vertices.push(Object.freeze(coords));
        c = B4.carry(c);
      }
      const edges = [];
      for (let i = 0; i < vertices.length; i++) {
        for (let j = i + 1; j < vertices.length; j++) {
          let diff = 0;
          for (let d = 0; d < dim; d++) {
            if (vertices[i][d] !== vertices[j][d]) diff += 1;
          }
          if (diff === 1) edges.push(Object.freeze([i, j]));
        }
      }
      const faceCounts = [0, 0, 1, 6];
      return Object.freeze({
        dimension: dim,
        name: names[dim],
        vertices: Object.freeze(vertices),
        edges: Object.freeze(edges),
        faceCount: faceCounts[dim],
        edgeLength: 2,
        volume: Math.pow(2, dim)
      });
    }

    const SIX_TIP_CROSS = Object.freeze([
      Object.freeze([1, 0, 0]),
      Object.freeze([-1, 0, 0]),
      Object.freeze([0, 1, 0]),
      Object.freeze([0, -1, 0]),
      Object.freeze([0, 0, 1]),
      Object.freeze([0, 0, -1])
    ]);

    const R_IN = 1;
    const R_OUT = Math.sqrt(3);

    // Concentric shell metrics for m triads (3m bits, states = 8^m).
    // Carries past 3 bits (8, 64, 512...) scale volume 8x and radii 2x (pullback 1/2x).
    function shellMetrics(triadCount) {
      const m = Math.max(1, triadCount);
      const bits = 3 * m;
      const halfExtent = Math.pow(2, m - 1);
      const side = Math.pow(2, m);
      const volume = Math.pow(8, m);
      const rIn = halfExtent * R_IN;
      const rOut = halfExtent * R_OUT;
      const pullback = Math.pow(0.5, m - 1);
      return Object.freeze({
        triads: m,
        bits: bits,
        capacity: volume,
        halfExtent: halfExtent,
        side: side,
        volume: volume,
        R_in: rIn,
        R_out: rOut,
        pullback: pullback
      });
    }

    function shellMetricsForCount(chain) {
      const bits = B4.toBitArrayLSB(chain, 1);
      const m = Math.max(1, Math.ceil(bits.length / 3));
      return shellMetrics(m);
    }

    // Maps any integer count via 3-bit triads into concentric 2^m x 2^m x 2^m octree lattice
    // inside [-2^(m-1), +2^(m-1)]^3, and pulls back by 2^-(m-1) onto [-1, 1]^3.
    function countToLattice(chain, fixedTriads) {
      const rawBits = B4.toBitArrayLSB(chain, 3);
      const m = fixedTriads || Math.max(1, Math.ceil(rawBits.length / 3));
      const bits = B4.toBitArrayLSB(chain, 3 * m);
      // For m === 1, corners sit directly on (±1, ±1, ±1).
      // For general m >= 1, voxel centers fill [-halfExtent, +halfExtent]^3 at unit spacing 1
      // (while pullback multiplies by 2^-(m-1)).
      let x = 0;
      let y = 0;
      let z = 0;
      for (let t = 0; t < m; t++) {
        const weight = Math.pow(2, t - 1);
        const b0 = bits[3 * t];
        const b1 = bits[3 * t + 1];
        const b2 = bits[3 * t + 2];
        if (m === 1) {
          x = bitCoord(b2);
          y = bitCoord(b1);
          z = bitCoord(b0);
        } else {
          x += weight * bitCoord(b2);
          y += weight * bitCoord(b1);
          z += weight * bitCoord(b0);
        }
      }
      const metrics = shellMetrics(m);
      const p = metrics.pullback;
      return Object.freeze({
        triads: m,
        point: Object.freeze([x, y, z]),
        pullbackPoint: Object.freeze([x * p, y * p, z * p]),
        shell: metrics
      });
    }

    return Object.freeze({
      id: 'B7',
      name: 'orthogonal',
      kind: 'AXIOM',
      deps: Object.freeze(['B1', 'B4']),
      MAX_SPATIAL_AXES: MAX_SPATIAL_AXES,
      AXES: AXES,
      R_IN: R_IN,
      R_OUT: R_OUT,
      SIX_TIP_CROSS: SIX_TIP_CROSS,
      dot: dot,
      dist: dist,
      checkOrthonormality: checkOrthonormality,
      bitCoord: bitCoord,
      triadToPoint: triadToPoint,
      countTriadToPoint: countTriadToPoint,
      embedDimension: embedDimension,
      shellMetrics: shellMetrics,
      shellMetricsForCount: shellMetricsForCount,
      countToLattice: countToLattice
    });
  })({ B1, B4 });

  // =========================================================================
  // B8. parity [DERIVED: B1, B4, B7]
  // Partition of {0,1}^3 by (b0+b1+b2) mod 2 into dual regular tetrahedra
  // visited in Thue-Morse order under carry, intersecting in the regular
  // octahedron |x|+|y|+|z| <= 1.
  // =========================================================================
  const B8 = (function ({ B1, B4, B7 }) {
    // Parity computed strictly via 1-bit B4.carryWindow accumulator!
    function bitParity(chain) {
      let acc = B4.zero();
      let cur = chain;
      while (cur !== B1.EMPTY) {
        if (B4.lsb(cur) === B1.ONE) {
          acc = B4.carryWindow(acc, 1);
        }
        cur = B4.rest(cur);
      }
      return B4.lsb(acc);
    }

    // Thue-Morse sequence via B4.carry traversal from 0..length-1
    function thueMorseSequence(length) {
      const seq = [];
      let c = B4.zero();
      for (let i = 0; i < length; i++) {
        seq.push(bitParity(c));
        c = B4.carry(c);
      }
      return seq;
    }

    // Classical substitution morphism 0 -> 01, 1 -> 10 for cross-verification
    function thueMorseMorphism(length) {
      let seq = [B1.ZERO];
      while (seq.length < length) {
        const comp = seq.map(function (b) { return b === B1.ZERO ? B1.ONE : B1.ZERO; });
        seq = seq.concat(comp);
      }
      return seq.slice(0, length);
    }

    function hammingDistance(aBits, bBits) {
      let d = 0;
      const len = Math.max(aBits.length, bBits.length);
      for (let i = 0; i < len; i++) {
        const ba = i < aBits.length ? aBits[i] : B1.ZERO;
        const bb = i < bBits.length ? bBits[i] : B1.ZERO;
        if (ba !== bb) d += 1;
      }
      return d;
    }

    function partitionCube() {
      const even = [];
      const odd = [];
      const visitOrder = [];
      let c = B4.zero();
      for (let n = 0; n < 8; n++) {
        const bitsLSB = B4.toBitArrayLSB(c, 3);
        const wordStr = B4.toBinaryString(c, 3);
        const point = B7.countTriadToPoint(c);
        const p = bitParity(c);
        const entry = Object.freeze({
          n: n,
          bitsStr: wordStr,
          bitsLSB: Object.freeze(bitsLSB),
          point: point,
          parity: p,
          parityLabel: p === B1.ZERO ? 'even' : 'odd'
        });
        visitOrder.push(entry);
        if (p === B1.ZERO) even.push(entry);
        else odd.push(entry);
        c = B4.carry(c);
      }
      return Object.freeze({
        even: Object.freeze(even),
        odd: Object.freeze(odd),
        visitOrder: Object.freeze(visitOrder)
      });
    }

    function tetrahedronGeometry(verts) {
      const edges = [];
      const edgeLengths = [];
      const hammingDistances = [];
      for (let i = 0; i < verts.length; i++) {
        for (let j = i + 1; j < verts.length; j++) {
          edges.push(Object.freeze([i, j]));
          edgeLengths.push(B7.dist(verts[i].point, verts[j].point));
          hammingDistances.push(hammingDistance(verts[i].bitsLSB, verts[j].bitsLSB));
        }
      }
      const faces = Object.freeze([
        Object.freeze([0, 1, 2]),
        Object.freeze([0, 1, 3]),
        Object.freeze([0, 2, 3]),
        Object.freeze([1, 2, 3])
      ]);
      const circumradii = verts.map(function (v) { return B7.dist(v.point, [0, 0, 0]); });
      const edgeLen = Math.sqrt(8);
      const volume = Math.pow(edgeLen, 3) / (6 * Math.SQRT2); // 8/3
      return Object.freeze({
        vertices: verts,
        edges: Object.freeze(edges),
        faces: faces,
        edgeLengths: Object.freeze(edgeLengths),
        hammingDistances: Object.freeze(hammingDistances),
        circumradii: Object.freeze(circumradii),
        expectedEdgeLength: edgeLen,
        expectedCircumradius: Math.sqrt(3),
        volume: volume
      });
    }

    // Half-space tests for T_even, T_odd, and octahedral core T_even ∩ T_odd
    function inTeven(x, y, z) {
      const eps = 1e-9;
      return (x + y + z <= 1 + eps) &&
             (x - y - z <= 1 + eps) &&
             (-x + y - z <= 1 + eps) &&
             (-x - y + z <= 1 + eps);
    }

    function inTodd(x, y, z) {
      const eps = 1e-9;
      return (-x - y - z <= 1 + eps) &&
             (-x + y + z <= 1 + eps) &&
             (x - y + z <= 1 + eps) &&
             (x + y - z <= 1 + eps);
    }

    function inOctahedron(x, y, z) {
      return Math.abs(x) + Math.abs(y) + Math.abs(z) <= 1 + 1e-9;
    }

    function octahedralCore() {
      const verts = B7.SIX_TIP_CROSS; // [±1,0,0], [0,±1,0], [0,0,±1]
      const edges = [];
      for (let i = 0; i < verts.length; i++) {
        for (let j = i + 1; j < verts.length; j++) {
          // Opposite vertices have dist 2; adjacent vertices have dist √2
          if (Math.abs(B7.dist(verts[i], verts[j]) - Math.SQRT2) < 1e-9) {
            edges.push(Object.freeze([i, j]));
          }
        }
      }
      // 8 triangular faces, one per octant: choose one from {+x,-x}, one from {+y,-y}, one from {+z,-z}
      const faces = [];
      for (let ix = 0; ix < 2; ix++) {
        for (let iy = 2; iy < 4; iy++) {
          for (let iz = 4; iz < 6; iz++) {
            faces.push(Object.freeze([ix, iy, iz]));
          }
        }
      }
      return Object.freeze({
        vertices: verts,
        edges: Object.freeze(edges),
        faces: Object.freeze(faces),
        edgeLength: Math.SQRT2,
        R_out: 1, // equals cube R_in
        R_in: 1 / Math.sqrt(3),
        volume: 4 / 3,
        inTeven: inTeven,
        inTodd: inTodd,
        inOctahedron: inOctahedron
      });
    }

    return Object.freeze({
      id: 'B8',
      name: 'parity',
      kind: 'DERIVED',
      deps: Object.freeze(['B1', 'B4', 'B7']),
      bitParity: bitParity,
      thueMorseSequence: thueMorseSequence,
      thueMorseMorphism: thueMorseMorphism,
      hammingDistance: hammingDistance,
      partitionCube: partitionCube,
      tetrahedronGeometry: tetrahedronGeometry,
      octahedralCore: octahedralCore,
      inTeven: inTeven,
      inTodd: inTodd,
      inOctahedron: inOctahedron
    });
  })({ B1, B4, B7 });

  // =========================================================================
  // B9. step [AXIOM: B4–B6]
  // Fair universal dovetailer: as carry enumerates n = 1, 2, 3..., admit
  // term(word(n)) into active job table and apply one reduce1 step to every
  // non-normal-form active job per tick so diverging terms never starve
  // normalizing jobs.
  // =========================================================================
  const B9 = (function ({ B4, B5, B6 }) {
    const B3 = B6.pair;
    const B1 = B4.bit;

    function createState(startCount) {
      return {
        count: startCount !== undefined ? startCount : B4.zero(),
        jobs: [], // backed by B3.pair list conversions when serialized/transferred
        tick: 0
      };
    }

    function jobsToPairList(jobs) {
      let list = B1.EMPTY;
      for (let i = jobs.length - 1; i >= 0; i--) {
        const j = jobs[i];
        // Chain job record using B3.pair
        const rec = B3.pair(
          B3.pair(j.id, j.wordChain),
          B3.pair(j.term, B3.pair(j.steps, j.halted ? B1.ONE : B1.ZERO))
        );
        list = B3.pair(rec, list);
      }
      return list;
    }

    function pairListToJobs(list) {
      const jobs = [];
      let cur = list;
      while (cur !== B1.EMPTY) {
        const rec = B3.left(cur);
        const head = B3.left(rec);
        const tail = B3.right(rec);
        const meta = B3.right(tail);
        const id = B3.left(head);
        const wordChain = B3.right(head);
        const term = B3.left(tail);
        const steps = B3.left(meta);
        const halted = B3.right(meta) === B1.ONE;
        jobs.push({
          id: id,
          wordChain: wordChain,
          word: B5.toString(wordChain),
          term: term,
          steps: steps,
          halted: halted,
          normalForm: halted ? term : null
        });
        cur = B3.right(cur);
      }
      return jobs;
    }

    function cloneJobs(jobs) {
      return pairListToJobs(jobsToPairList(jobs));
    }

    function step(state, options) {
      const opts = options || {};
      const nextCount = B4.carry(state.count);
      const wordChain = B5.word(nextCount);
      const wordStr = B5.toString(wordChain);
      const id = B4.toBigInt(nextCount);
      let term = B6.decodeWord(wordChain);
      if (typeof opts.transformAdmitted === 'function') {
        term = opts.transformAdmitted(term, nextCount, wordStr, id);
      }

      const jobs = state.jobs.slice();
      jobs.push({
        id: id.toString(),
        wordChain: wordChain,
        word: wordStr,
        term: term,
        steps: 0,
        halted: false,
        normalForm: null
      });

      if (typeof opts.extraAdmitAtTick === 'function') {
        const extra = opts.extraAdmitAtTick(state.tick + 1, nextCount);
        if (extra) {
          jobs.push({
            id: String(extra.id),
            wordChain: extra.wordChain || B5.fromString(extra.word || ''),
            word: extra.word || '',
            term: extra.term,
            steps: 0,
            halted: false,
            normalForm: null
          });
        }
      }

      let activeCount = 0;
      let haltedCount = 0;
      const newlyHalted = [];

      // Fair round-robin: exactly 1 reduce1 step per non-halted job
      for (let i = 0; i < jobs.length; i++) {
        const job = jobs[i];
        if (job.halted) {
          haltedCount += 1;
          continue;
        }
        const nextTerm = B6.reduce1(job.term);
        if (nextTerm === null) {
          job.halted = true;
          job.normalForm = job.term;
          haltedCount += 1;
          newlyHalted.push(job.id);
        } else {
          job.term = nextTerm;
          job.steps += 1;
          activeCount += 1;
        }
      }

      const nextState = {
        count: nextCount,
        jobs: jobs,
        tick: state.tick + 1
      };

      const traceEntry = {
        tick: nextState.tick,
        countBin: B4.toBinaryString(nextCount, 1),
        countDecimal: id.toString(),
        word: wordStr,
        activeJobs: activeCount,
        haltedJobs: haltedCount,
        totalJobs: jobs.length,
        newlyHalted: newlyHalted,
        // Bit-exact snapshot string of count + all job states
        stateDigest: B4.toBinaryString(nextCount, 1) + '|' + jobs.map(function (j) {
          return j.id + ':' + j.steps + ':' + (j.halted ? 'H' : 'R') + ':' + B6.show(j.term);
        }).join(';')
      };

      return { state: nextState, trace: traceEntry };
    }

    function runControl(ticks, options) {
      let cur = createState(options && options.startCount);
      const traces = [];
      for (let t = 0; t < ticks; t++) {
        const res = step(cur, options);
        cur = res.state;
        traces.push(res.trace);
      }
      return { finalState: cur, traces: traces };
    }

    return Object.freeze({
      id: 'B9',
      name: 'step',
      kind: 'AXIOM',
      deps: Object.freeze(['B4', 'B5', 'B6']),
      createState: createState,
      jobsToPairList: jobsToPairList,
      pairListToJobs: pairListToJobs,
      cloneJobs: cloneJobs,
      step: step,
      runControl: runControl
    });
  })({ B4, B5, B6 });

  // =========================================================================
  // B10. handoff [AXIOM: B1–B6, B9]
  // Autonomous generational relay (seed_0 -> seed_1 -> seed_2):
  // Structural self-quoting (Code + quote(Data)) so seed_k computes its own
  // word w*_k without storing w*_k literally; on reaching w*_k, materialize
  // verified seed_{k+1}, transfer live (count, active_jobs), wipe seed_k
  // back to 0 (home), and continue seamlessly at count + 1.
  // =========================================================================
  const B10 = (function ({ B1, B2, B3, B4, B5, B6, B9 }) {
    // Pure standalone Code function — takes ONLY quoted Data and api ({B1..B6, B9}).
    // Notice neither Code nor Data ever stores w* or n* literally!
    function seedCodeFactory(quotedDataStr, api) {
      const data = JSON.parse(quotedDataStr);
      const b1 = api.B1;
      const b2 = api.B2;
      const b3 = api.B3;
      const b4 = api.B4;
      const b5 = api.B5;
      const b6 = api.B6;
      const b9 = api.B9;

      // Reconstruct the exact self-source string (Code + quote(Data))
      function reconstructSource() {
        return '(' + data.codeSource + ')(' + JSON.stringify(quotedDataStr) + ', api)';
      }

      // Compute generation index k strictly from B4 bit-chain genBits
      const genBitsChain = b4.fromBitArrayLSB(data.genBits);
      const genNumber = Number(b4.toBigInt(genBitsChain));

      // Compute w*_k purely by folding the bits of Code + quote(Data) with B1/B2/B3!
      // Window width is (5 + genNumber) bits so w*_k grows cleanly into consecutive
      // binary shells [32..63], [64..127], [128..255], guaranteeing w*_{k+1} > w*_k.
      function computeSelfWordChain() {
        const selfText = reconstructSource();
        const width = 5 + genNumber;
        // Initialize window of `width` B1.ZERO places
        const slots = [];
        for (let i = 0; i < width; i++) slots.push(b1.ZERO);

        // Stream every bit of selfText through B2.flip parity folding
        let pos = 0;
        for (let ci = 0; ci < selfText.length; ci++) {
          const code = selfText.charCodeAt(ci);
          for (let bitIdx = 0; bitIdx < 8; bitIdx++) {
            const bit = ((code >> bitIdx) & 1) === 1 ? b1.ONE : b1.ZERO;
            const slotIdx = pos % width;
            if (bit === b1.ONE) {
              slots[slotIdx] = b2.flip(slots[slotIdx]);
            }
            // Also propagate neighbor flip so every bit shifts parity across slots
            slots[(slotIdx + 1) % width] = b2.flip(slots[(slotIdx + 1) % width]);
            pos += 1;
          }
        }
        // Build B5 word chain (MSB-first B3.pair list)
        let wChain = b1.EMPTY;
        for (let i = width - 1; i >= 0; i--) {
          wChain = b3.pair(slots[i], wChain);
        }
        return wChain;
      }

      const selfWordChain = computeSelfWordChain();
      const selfWordStr = b5.toString(selfWordChain);
      const selfCountBigInt = b4.toBigInt(b5.toCount(selfWordChain));

      // Mutable live registers backed by B1 places & B4 chain
      const activePlace = b1.createPlace(b1.ONE);
      let liveCountBits = b4.zero();
      let liveJobs = [];
      let liveTick = 0;
      let wiped = false;

      function loadState(state) {
        liveCountBits = state.count;
        liveJobs = b9.cloneJobs(state.jobs);
        liveTick = state.tick;
      }

      function exportState() {
        return {
          count: liveCountBits,
          jobs: b9.cloneJobs(liveJobs),
          tick: liveTick
        };
      }

      function tickOnce(options) {
        if (wiped || activePlace.get() === b1.ZERO) {
          throw new Error('B10.seed_' + genNumber + ': attempted tick on wiped/retired seed');
        }
        const res = b9.step({ count: liveCountBits, jobs: liveJobs, tick: liveTick }, options);
        liveCountBits = res.state.count;
        liveJobs = res.state.jobs;
        liveTick = res.state.tick;
        const curWord = b5.word(liveCountBits);
        const reachedSelf = curWord !== undefined && b5.equalWords(curWord, selfWordChain);
        return { trace: res.trace, reachedSelf: reachedSelf };
      }

      function materializeNextSeed() {
        const nextGenChain = b4.carry(genBitsChain);
        const nextData = {
          codeSource: data.codeSource,
          genBits: b4.toBitArrayLSB(nextGenChain)
        };
        const nextQuoted = JSON.stringify(nextData);
        const nextSource = '(' + data.codeSource + ')(' + JSON.stringify(nextQuoted) + ', api)';
        // Materialize fresh seed instance strictly from Code + quote(Data)
        const fn = new Function('api', 'return ' + nextSource + ';');
        const nextSeed = fn(api);
        // Verify self-quoting invariant before transfer
        if (nextSeed.reconstructSource() !== nextSeed.source) {
          throw new Error('B10: materialized seed failed self-quoting verification');
        }
        if (b5.equalWords(nextSeed.selfWordChain, selfWordChain)) {
          throw new Error('B10: materialized seed failed word progression');
        }
        nextSeed.loadState(exportState());
        return nextSeed;
      }

      // Wipe seed back to 0 (home) across all carrier places and registers
      function wipeToHome() {
        activePlace.wipe();
        liveCountBits = b4.zero();
        liveJobs = [];
        liveTick = 0;
        wiped = true;
      }

      function verifyWipedHome() {
        return wiped &&
          activePlace.isHome() &&
          b4.isZero(liveCountBits) &&
          liveJobs.length === 0 &&
          liveTick === 0;
      }

      return {
        generation: genNumber,
        source: reconstructSource(),
        codeSource: data.codeSource,
        quotedData: quotedDataStr,
        reconstructSource: reconstructSource,
        selfWordChain: selfWordChain,
        selfWord: selfWordStr,
        selfCount: selfCountBigInt,
        loadState: loadState,
        exportState: exportState,
        tickOnce: tickOnce,
        materializeNextSeed: materializeNextSeed,
        wipeToHome: wipeToHome,
        verifyWipedHome: verifyWipedHome,
        inspect: function () {
          return {
            generation: genNumber,
            activeBit: activePlace.get(),
            countBits: b4.toBinaryString(liveCountBits, 1),
            jobCount: liveJobs.length,
            tick: liveTick,
            wiped: wiped,
            selfWord: selfWordStr,
            selfCount: selfCountBigInt.toString()
          };
        }
      };
    }

    function createSeed(generation) {
      const gen = generation || 0;
      const genChain = B4.fromBigInt(BigInt(gen));
      const data = {
        codeSource: seedCodeFactory.toString(),
        genBits: B4.toBitArrayLSB(genChain)
      };
      const quoted = JSON.stringify(data);
      const api = { B1: B1, B2: B2, B3: B3, B4: B4, B5: B5, B6: B6, B9: B9 };
      return seedCodeFactory(quoted, api);
    }

    function runHandoffRelay(options) {
      const opts = options || {};
      const totalTicks = opts.totalTicks !== undefined ? opts.totalTicks : 140;
      const targetHandoffs = opts.targetHandoffs !== undefined ? opts.targetHandoffs : 2;

      // Default: inject classic diverging OMEGA_SII = (S I I)(S I I) at tick 5 so it runs across both handoffs
      const extraAdmitAtTick = opts.extraAdmitAtTick !== undefined
        ? opts.extraAdmitAtTick
        : function (tick) {
            if (tick === 5) {
              return {
                id: 'OMEGA_SII',
                word: B6.programs.OMEGA_SII.word,
                term: B6.programs.OMEGA_SII.term
              };
            }
            return null;
          };

      const stepOpts = {
        transformAdmitted: opts.transformAdmitted,
        extraAdmitAtTick: extraAdmitAtTick
      };

      // 1. Run uninterrupted control trace using pure B9.step
      const controlRun = B9.runControl(totalTicks, stepOpts);

      // 2. Run autonomous generational relay seed_0 -> seed_1 -> seed_2
      let currentSeed = createSeed(0);
      const seeds = [currentSeed];
      const handoffs = [];
      const relayTraces = [];

      for (let t = 0; t < totalTicks; t++) {
        const res = currentSeed.tickOnce(stepOpts);
        relayTraces.push(res.trace);

        if (res.reachedSelf && handoffs.length < targetHandoffs) {
          const prevSeed = currentSeed;
          const nextSeed = prevSeed.materializeNextSeed();
          const handoffRecord = {
            atTick: res.trace.tick,
            atCount: res.trace.countDecimal,
            atWord: res.trace.word,
            fromGen: prevSeed.generation,
            toGen: nextSeed.generation,
            transferredJobs: nextSeed.inspect().jobCount,
            nextTargetWord: nextSeed.selfWord,
            nextTargetCount: nextSeed.selfCount.toString()
          };
          prevSeed.wipeToHome();
          handoffRecord.prevWipedToHome = prevSeed.verifyWipedHome();
          handoffs.push(handoffRecord);
          seeds.push(nextSeed);
          currentSeed = nextSeed;
        }
      }

      // Verify bit-for-bit identity between relay trace and uninterrupted control trace
      let bitIdentical = relayTraces.length === controlRun.traces.length;
      let firstMismatchTick = -1;
      for (let i = 0; i < relayTraces.length; i++) {
        if (relayTraces[i].stateDigest !== controlRun.traces[i].stateDigest) {
          bitIdentical = false;
          firstMismatchTick = i + 1;
          break;
        }
      }

      return {
        totalTicks: totalTicks,
        handoffs: handoffs,
        seeds: seeds,
        retiredAllWiped: seeds.slice(0, -1).every(function (s) { return s.verifyWipedHome(); }),
        bitIdentical: bitIdentical,
        firstMismatchTick: firstMismatchTick,
        relayTraces: relayTraces,
        controlTraces: controlRun.traces,
        finalState: currentSeed.exportState()
      };
    }

    return Object.freeze({
      id: 'B10',
      name: 'handoff',
      kind: 'AXIOM',
      deps: Object.freeze(['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B9']),
      seedCodeFactory: seedCodeFactory,
      createSeed: createSeed,
      runHandoffRelay: runHandoffRelay
    });
  })({ B1, B2, B3, B4, B5, B6, B9 });

  // =========================================================================
  // Frozen Entry Registries & Exports
  // =========================================================================
  const ENTRIES = Object.freeze([B1, B2, B3, B4, B5, B6, B7, B8, B9, B10]);
  const AXIOMS = Object.freeze({ B1: B1, B2: B2, B3: B3, B6: B6, B7: B7, B9: B9, B10: B10 });
  const DERIVED = Object.freeze({ B4: B4, B5: B5, B8: B8 });

  return Object.freeze({
    B1: B1,
    B2: B2,
    B3: B3,
    B4: B4,
    B5: B5,
    B6: B6,
    B7: B7,
    B8: B8,
    B9: B9,
    B10: B10,
    ENTRIES: ENTRIES,
    AXIOMS: AXIOMS,
    DERIVED: DERIVED
  });
}));
