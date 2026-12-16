// Formal Dictionary of Geometry of Nothing (64 frozen v1 stations + 8 v2 extensions),
// 11 outside postulates, 141 Rosetta Appendix F entries, study-to-station crosswalk,
// hardened 0D<->5D Hyper-Rubik algebra, and 4 native Dao Stage studies.

export const FROZEN_V1_SHA256 = "6f53b5c5ee1657243d1dc22009a4e4a2e12d1fd7128fa6d6eba763ea5a1b8694";

export const DICTIONARY_POSTULATES = [
  {
    "id": "P1_row",
    "label": "Post.1 Row"
  },
  {
    "id": "P2_tick",
    "label": "Post.2 Tick"
  },
  {
    "id": "P4_axes",
    "label": "Post.4 3D ⊥"
  },
  {
    "id": "P5_look",
    "label": "Post.5 Look"
  },
  {
    "id": "L1_cone",
    "label": "Rung +1 Cones"
  },
  {
    "id": "L2_half",
    "label": "Rung +2 (½)"
  },
  {
    "id": "L3_i",
    "label": "Rung +3 (i)"
  },
  {
    "id": "L4_swap",
    "label": "Rung +4 (−)"
  },
  {
    "id": "L5_gauge",
    "label": "Rung +5 (v>0)"
  },
  {
    "id": "L6_fuel",
    "label": "Rung +6 (ΔG>0)"
  },
  {
    "id": "L7_regge",
    "label": "Rung +7 (lₑ)"
  }
];

export const HALLELUJAH_ANNOTATION = {
  "station": "song.halle3",
  "field": "plain",
  "frozen_phrase": "Alignment word #875",
  "read_as": "Alignment Index word Hallelujah, authority hallelujah-882370acb8. Line 875 of the printed register is editorial entry 874 because the first line is a header.",
  "authority_id": "hallelujah-882370acb8",
  "register_line": 875,
  "index_ordinal": 874
};

export const DICTIONARY_STATIONS = [
  {
    "n": 0,
    "id": "way.atom",
    "head": "Way (○)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [],
    "outside": [],
    "words": 1,
    "bits": 1,
    "plain": "Ground state & single building-block word (0 = Way) at the shared (0,0,0) tip.",
    "formula": "0 := Way",
    "witness": "rosetta-minimal-10/Way · /dao/leap-across/",
    "bead": "dot#m1 · Dec 6",
    "prec": "Dao 42 & Jay (2021) [M81]",
    "pos": [
      0,
      0,
      0
    ],
    "d4": [
      0,
      0,
      0
    ],
    "depth2": 0,
    "depth4": 0
  },
  {
    "n": 1,
    "id": "place.bit",
    "head": "Place",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "way.atom"
    ],
    "outside": [
      "P1_row"
    ],
    "words": 1,
    "bits": 1,
    "plain": "One binary spot: empty (○ = 0) or full (● = 1). Unallocated places read empty.",
    "formula": "b_k ∈ {0, 1}",
    "witness": "dot-kernel.md · /dao/tiny-kernel-dots/",
    "bead": "dot#m4 · Dec 6",
    "prec": "Euclid I Def.1 & Leibniz (1679)",
    "pos": [
      3.53525079574969e-17,
      0.816496580927726,
      0.5773502691896258
    ],
    "d4": [
      1,
      0,
      0
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 2,
    "id": "flip.tick",
    "head": "Flip",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "place.bit"
    ],
    "outside": [
      "P2_tick"
    ],
    "words": 2,
    "bits": 2,
    "plain": "One tick exchanges empty and full (○ ↔ ●). Changing twice returns home.",
    "formula": "F(b) = 1 − b, F² = id",
    "witness": "rosetta-10/verify.cjs · /dao/film-polygons-original-fill/",
    "bead": "astra-04#T963 · Dec 7",
    "prec": "Shannon (1938) clocked NOT",
    "pos": [
      -0.5000000000000001,
      0.816496580927726,
      -0.28867513459481275
    ],
    "d4": [
      2,
      0,
      0
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 3,
    "id": "turn.cycle",
    "head": "Turn",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "place.bit",
      "flip.tick"
    ],
    "outside": [],
    "words": 2,
    "bits": 2,
    "plain": "One place going full and returning empty (○ → ● → ○): the unit counted by the next place.",
    "formula": "[○ → ● → ○] ↦ ↻",
    "witness": "dot-kernel.md · /dao/face-turn/",
    "bead": "astra-01#m149 · Dec 7",
    "prec": "Dao 40 (“returning is the movement”)",
    "pos": [
      0.4999999999999999,
      0.816496580927726,
      -0.28867513459481314
    ],
    "d4": [
      3,
      0,
      0
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 4,
    "id": "carry.rule",
    "head": "Carry",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "turn.cycle"
    ],
    "outside": [],
    "words": 5,
    "bits": 12,
    "plain": "“One whole turn counts as one”: returning ● → ○ leaps across the joint to tick the next place.",
    "formula": "[↻ ↻] = ↻; −(2^k−1)+2^k = +1",
    "witness": "rerun_centre.cjs · /dao/flip-carry-edges/",
    "bead": "dot#m12 · Dec 6 08:57",
    "prec": "Vitruvius X.9 & Archimedes [A41, A14]",
    "pos": [
      -7.07050159149938e-17,
      -1.632993161855452,
      -1.1547005383792517
    ],
    "d4": [
      0,
      1,
      0
    ],
    "depth2": 3,
    "depth4": 1
  },
  {
    "n": 5,
    "id": "word.1w",
    "head": "Word 1w",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "carry.rule"
    ],
    "outside": [],
    "words": 6,
    "bits": 16,
    "plain": "Bits after the leading 1: positive count 1w addresses every finite word w uniquely.",
    "formula": "addr(w) = (1w)_2 : {0,1}* ↔ ℕ≥1",
    "witness": "rosetta-10/verify.cjs · /dao/sphere-return/",
    "bead": "astra-02 · Dec 7",
    "prec": "Pingala Ch.8 & Li–Vitányi [A12, M89]",
    "pos": [
      -3.53525079574969e-17,
      -0.816496580927726,
      -0.5773502691896258
    ],
    "d4": [
      1,
      1,
      0
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 6,
    "id": "axes.ortho",
    "head": "Axes ⊥",
    "kind": "POSTULATE",
    "level": "science",
    "deps": [
      "place.bit",
      "carry.rule"
    ],
    "outside": [
      "P4_axes"
    ],
    "words": 3,
    "bits": 3,
    "plain": "Drawing choice placing 3 bits on 3 perpendicular axes in ℝ³, with the tick as time.",
    "formula": "e_i·e_j = δ_ij (d_max = 3)",
    "witness": "rosetta/verify.cjs (T4.2) · /dao/pure-math-3d-time/",
    "bead": "ag-three-axes#m1 · Dec 8",
    "prec": "Aristotle De Caelo I.1 & Hamming (1950)",
    "pos": [
      -0.5000000000000002,
      -0.816496580927726,
      -1.4433756729740645
    ],
    "d4": [
      2,
      1,
      0
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 7,
    "id": "look.read",
    "head": "Look",
    "kind": "POSTULATE",
    "level": "science",
    "deps": [
      "place.bit"
    ],
    "outside": [
      "P5_look"
    ],
    "words": 4,
    "bits": 6,
    "plain": "A place acting on another place’s state. Proven needed: tick-only places cannot read and restore.",
    "formula": "next(x_i) = f(x_i, x_j)",
    "witness": "cell_machine.cjs · /dao/two-registers/",
    "bead": "claude-claims#m79 · Dec 8",
    "prec": "Euclid Post.5 parallel & Pitt (2023)",
    "pos": [
      0.49999999999999983,
      -0.816496580927726,
      -1.4433756729740648
    ],
    "d4": [
      3,
      1,
      0
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 8,
    "id": "dot.cell",
    "head": "Dot·1 (cell)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "place.bit"
    ],
    "outside": [],
    "words": 1,
    "bits": 1,
    "plain": "Sense 1 of Dot: an elementary 1-bit place (○/●) holding scratch state.",
    "formula": "dot_1 ≡ bit ∈ {0,1}",
    "witness": "ROSETTA_BLIND_SPEC (T0.7) · /dao/tiny-kernel-dots/",
    "bead": "dot#m4 · Dec 6",
    "prec": "Disambiguated from VM & agent senses",
    "pos": [
      1.0000000000000002,
      -1.632993161855452,
      0.5773502691896255
    ],
    "d4": [
      0,
      2,
      0
    ],
    "depth2": 4,
    "depth4": 1
  },
  {
    "n": 9,
    "id": "dot.center",
    "head": "Dot·2 (8→1)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "carry.rule",
      "axes.ortho"
    ],
    "outside": [],
    "words": 2,
    "bits": 4,
    "plain": "Sense 2 of Dot: single center dot replacing the 8-corner display on the carry to 1000₂.",
    "formula": "{0,1}³ @ n=8 ↦ ●",
    "witness": "one-dot-on-carry.html · /dao/one-dot-on-carry/",
    "bead": "astra-05 · Dec 7",
    "prec": "Kadanoff (1966) block-spin coarse grain",
    "pos": [
      1.0000000000000002,
      -0.816496580927726,
      1.1547005383792515
    ],
    "d4": [
      1,
      2,
      0
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 10,
    "id": "dot.vm",
    "head": "Dot·3 (VM)",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "carry.rule",
      "word.1w",
      "look.read"
    ],
    "outside": [],
    "words": 12,
    "bits": 4952,
    "plain": "Sense 3 of Dot: 2-counter machine (GIVE/TAKE/HALT) whose 229-line assembler rebuilds its 619B image.",
    "formula": "img₁ == img₂ (619 B); verse = 5 B",
    "witness": "dot-compact/verify.cjs · /dao/compact-assembler/",
    "bead": "thread-continuation · Dec 7",
    "prec": "Minsky (1961) & Bellard OTCC [M8, M17]",
    "pos": [
      0.5000000000000001,
      -0.816496580927726,
      0.28867513459481275
    ],
    "d4": [
      2,
      2,
      0
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 11,
    "id": "return.window",
    "head": "Return·2",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "carry.rule"
    ],
    "outside": [],
    "words": 3,
    "bits": 8,
    "plain": "Sense 2 of Return: lowest k places recur every 2^k ticks (and 2-adic …111 + 1 = …000).",
    "formula": "n_{t+2^k} ≡ n_t (mod 2^k)",
    "witness": "rosetta/verify.cjs (T2.7) · /dao/eight-turns/",
    "bead": "astra-03 · Dec 7",
    "prec": "Hensel (1897) 2-adic odometer [M2]",
    "pos": [
      1.5,
      -0.816496580927726,
      0.28867513459481237
    ],
    "d4": [
      3,
      2,
      0
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 12,
    "id": "open.zero",
    "head": "Open·1 (0)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "place.bit"
    ],
    "outside": [],
    "words": 1,
    "bits": 1,
    "plain": "Sense 1 of Open: empty bit value 0 (○), ground state before the first tick.",
    "formula": "open_1 := 0 (○)",
    "witness": "rosetta/verify.cjs (T0.4) · /dao/film-polygons-open-circle/",
    "bead": "thread.md#L971 · Dec 7",
    "prec": "Kakuan Oxherding Frame 8 (○)",
    "pos": [
      -0.9999999999999998,
      -1.632993161855452,
      0.5773502691896263
    ],
    "d4": [
      0,
      3,
      0
    ],
    "depth2": 3,
    "depth4": 1
  },
  {
    "n": 13,
    "id": "open.relay",
    "head": "Open·2 (1!)",
    "kind": "WALL",
    "level": "science",
    "deps": [
      "open.zero"
    ],
    "outside": [],
    "words": 1,
    "bits": 1,
    "plain": "Sense 2 of Open [WALL]: in Shannon’s relay algebra an open circuit has hindrance 1 (exact inverse!).",
    "formula": "hindrance(open) = 1 ≠ bit(0)",
    "witness": "rosetta/verify.cjs (polarity) · /dao/rosetta-double-blind/",
    "bead": "ag-2df04446 · Dec 8",
    "prec": "Shannon (1938); conflation flips truth tables",
    "pos": [
      -0.9999999999999998,
      -0.816496580927726,
      1.1547005383792521
    ],
    "d4": [
      1,
      3,
      0
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 14,
    "id": "open.fork",
    "head": "Open·3 (fork)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "way.atom",
      "look.read"
    ],
    "outside": [],
    "words": 17,
    "bits": 34,
    "plain": "Sense 3 of Open: Way Rule 3, opening a 2-child fork (Way a b) so code can inspect its own tree.",
    "formula": "W (W a b) c d → d a b",
    "witness": "ladder/verify.cjs (W1.1) · /dao/rosetta-minimal-10/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Jay (2021); impossible in 2-rule S/K",
    "pos": [
      -1.5,
      -0.816496580927726,
      0.28867513459481353
    ],
    "d4": [
      2,
      3,
      0
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 15,
    "id": "way.sk24",
    "head": "Way·3 (24w)",
    "kind": "WALL",
    "level": "science",
    "deps": [
      "way.atom"
    ],
    "outside": [],
    "words": 24,
    "bits": 48,
    "plain": "Sense 3 of Way [WALL]: 24-word 2-rule S/K overlaps on W(WWWW)WW unless host outer-first order is added.",
    "formula": "outer WW(WW) ≠ inner W",
    "witness": "way24_independent_check.cjs · /dao/word-writes-itself/",
    "bead": "codex-way · Dec 8",
    "prec": "Caught by Dot; fixed by 28w tag or 43w Way",
    "pos": [
      -0.4999999999999999,
      -0.816496580927726,
      0.28867513459481314
    ],
    "d4": [
      3,
      3,
      0
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 16,
    "id": "reduce.way43",
    "head": "Way-43",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "way.atom",
      "look.read",
      "open.fork"
    ],
    "outside": [
      "P2_tick"
    ],
    "words": 43,
    "bits": 85,
    "plain": "43-word, 7-distinct-word, 3-rule disjoint Tree Calculus passing all 129,958 S/K trees.",
    "formula": "keep + branch + open (0 overlaps)",
    "witness": "way_handoff.cjs · /dao/rosetta-minimal-10/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Schönfinkel (1924) & Jay (2021)",
    "pos": [
      1.414100318299876e-16,
      3.265986323710904,
      2.3094010767585034
    ],
    "d4": [
      0,
      0,
      1
    ],
    "depth2": 5,
    "depth4": 2
  },
  {
    "n": 17,
    "id": "lib.one",
    "head": "one (K)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "way.atom",
      "reduce.way43"
    ],
    "outside": [],
    "words": 2,
    "bits": 3,
    "plain": "Named carry 1a: (Way Way) is simultaneously integer 1 and selector K / True (1 a b → a).",
    "formula": "one := (Way Way)",
    "witness": "rosetta-minimal-10/Way · /dao/one-two-three-link/",
    "bead": "codex-way · Dec 8",
    "prec": "Church booleans & von Neumann 1",
    "pos": [
      1.767625397874845e-16,
      4.08248290463863,
      2.886751345948129
    ],
    "d4": [
      1,
      0,
      1
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 18,
    "id": "lib.two",
    "head": "two (S)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "lib.one"
    ],
    "outside": [],
    "words": 3,
    "bits": 5,
    "plain": "Named carry 1b: (Way (Way Way)) is integer 2 and disjoint S-branch tag.",
    "formula": "two := (Way one)",
    "witness": "rosetta-minimal-10/Way · /dao/one-two-three-link/",
    "bead": "codex-way · Dec 8",
    "prec": "Girard contraction / sharing",
    "pos": [
      -0.49999999999999994,
      4.08248290463863,
      2.0207259421636907
    ],
    "d4": [
      2,
      0,
      1
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 19,
    "id": "lib.three",
    "head": "three (F)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "lib.two"
    ],
    "outside": [],
    "words": 4,
    "bits": 7,
    "plain": "Named carry 1c: (Way (Way (Way Way))) is integer 3 and selector False (3 a b → b).",
    "formula": "three := (Way two)",
    "witness": "rosetta-minimal-10/Way · /dao/three-becomes-one/",
    "bead": "codex-way · Dec 8",
    "prec": "Unary-to-binary bootstrap triad",
    "pos": [
      0.5,
      4.08248290463863,
      2.0207259421636903
    ],
    "d4": [
      3,
      0,
      1
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 20,
    "id": "lib.carryInc",
    "head": "carryInc",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "carry.rule",
      "lib.three"
    ],
    "outside": [],
    "words": 7,
    "bits": 153,
    "plain": "Named carry 2: binary ripple-carry counter compiled to 77 Way leaves → costs 1 name upward.",
    "formula": "carryInc(1w) = 1w′ (10k in 0.21s)",
    "witness": "way_dot_acceptance.cjs · /dao/leap-across/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Leibniz (1703) dyadic carry",
    "pos": [
      7.07050159149938e-17,
      1.632993161855452,
      1.1547005383792517
    ],
    "d4": [
      0,
      1,
      1
    ],
    "depth2": 3,
    "depth4": 1
  },
  {
    "n": 21,
    "id": "lib.pair",
    "head": "pair (B3)",
    "kind": "DEFINITION",
    "level": "science",
    "deps": [
      "lib.three"
    ],
    "outside": [],
    "words": 3,
    "bits": 9,
    "plain": "Ordered 2-tuple (left, right) chaining bits into trees, streams, and active job tables.",
    "formula": "pair(a,b) = (Way a b)",
    "witness": "rosetta-10/verify.cjs (B3) · /dao/returning-branch/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Kuratowski (1921) & Church pairs",
    "pos": [
      1.060575238724907e-16,
      2.449489742783178,
      1.7320508075688776
    ],
    "d4": [
      1,
      1,
      1
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 22,
    "id": "lib.parsePair",
    "head": "parsePair",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "word.1w",
      "lib.carryInc",
      "lib.pair"
    ],
    "outside": [],
    "words": 11,
    "bits": 1200,
    "plain": "Named carry 3: strict Catalan prefix decoder splitting 1w into (input, program) with 0 slack bits.",
    "formula": "parsePair(1w) → Some(in, prog) | None",
    "witness": "way_dot_acceptance.cjs · /dao/dots-compile/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Tromp (2007) self-delimiting BLC",
    "pos": [
      -0.5000000000000001,
      2.449489742783178,
      0.8660254037844388
    ],
    "d4": [
      2,
      1,
      1
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 23,
    "id": "lib.assemble",
    "head": "safeAssemble",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "lib.parsePair",
      "open.fork"
    ],
    "outside": [],
    "words": 10,
    "bits": 2400,
    "plain": "Named carry 4: total normal-form Way assembler rejecting unreduced ≥3-arg redexes without hanging.",
    "formula": "safeAssemble(bits) → NF_Tree | Reject",
    "witness": "way_dot_acceptance.cjs · /dao/compact-assembler/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Total parser before execution",
    "pos": [
      0.5,
      2.449489742783178,
      0.8660254037844386
    ],
    "d4": [
      3,
      1,
      1
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 24,
    "id": "lib.stepWay",
    "head": "stepWay",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "reduce.way43",
      "lib.assemble"
    ],
    "outside": [],
    "words": 14,
    "bits": 4800,
    "plain": "Named carry 5: universal 1-step Way-in-Way self-reducer written inside the 43-word calculus.",
    "formula": "stepQuotedWay(⌜T⌝) = ⌜T′⌝",
    "witness": "way_dot_acceptance.cjs · /dao/seed-handoff/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Turing (1936) universal step",
    "pos": [
      1.0000000000000004,
      1.632993161855452,
      2.886751345948129
    ],
    "d4": [
      0,
      2,
      1
    ],
    "depth2": 4,
    "depth4": 1
  },
  {
    "n": 25,
    "id": "lib.dovetail",
    "head": "dovetail",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "lib.carryInc",
      "lib.stepWay"
    ],
    "outside": [],
    "words": 9,
    "bits": 5600,
    "plain": "Fair job scheduler advancing every admitted Way job 1 step per tick so Ω never starves halting runs.",
    "formula": "∀ job ∈ table: stepQuotedWay(job)",
    "witness": "way_dot_acceptance.cjs · /dao/every-flip-branches/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Schmidhuber (2000) dovetailing [M12]",
    "pos": [
      1.0000000000000004,
      2.449489742783178,
      3.464101615137755
    ],
    "d4": [
      1,
      2,
      1
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 26,
    "id": "lib.treeEq",
    "head": "treeEq",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "open.fork",
      "lib.three"
    ],
    "outside": [],
    "words": 8,
    "bits": 6900,
    "plain": "Named carry 6: node-by-node structural equality testing candidate tree against live seed image.",
    "formula": "treeEq(A, B) ∈ {one, three}",
    "witness": "way_handoff.cjs · /dao/common-vertex/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Intensional structural quine check",
    "pos": [
      0.5000000000000002,
      2.449489742783178,
      2.598076211353316
    ],
    "d4": [
      2,
      2,
      1
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 27,
    "id": "wall.blind207",
    "head": "[WALL] 207w",
    "kind": "WALL",
    "level": "science",
    "deps": [
      "carry.rule",
      "word.1w"
    ],
    "outside": [],
    "words": 207,
    "bits": 413,
    "plain": "Blind counting from 0 stalls at ~33 words/yr and 207 words in 10¹²⁰ cosmic ops—bypassed by library names!",
    "formula": "C_207 > 10^120 ≪ 2^13737",
    "witness": "middle.py (M6a–c) · /dao/leap-across/",
    "bead": "claude-claims · Dec 9 (13.44)",
    "prec": "Lloyd (2002) cosmic operations limit",
    "pos": [
      1.5000000000000002,
      2.449489742783178,
      2.5980762113533156
    ],
    "d4": [
      3,
      2,
      1
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 28,
    "id": "lib.seed0",
    "head": "seed₀",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "lib.dovetail",
      "lib.treeEq"
    ],
    "outside": [],
    "words": 9,
    "bits": 13737,
    "plain": "Named carry 7: complete 6,869-leaf (13,737-bit) Way seed built in short ≤14-word dictionary hops.",
    "formula": "seed₀ = compose(carryInc..treeEq)",
    "witness": "way_dot_acceptance.cjs · /dao/seed-handoff/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "DreamCoder (2021) library compression",
    "pos": [
      -0.9999999999999997,
      1.632993161855452,
      2.8867513459481295
    ],
    "d4": [
      0,
      3,
      1
    ],
    "depth2": 3,
    "depth4": 1
  },
  {
    "n": 29,
    "id": "handoff.seed1",
    "head": "Handoff·1",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "lib.seed0"
    ],
    "outside": [],
    "words": 6,
    "bits": 13743,
    "plain": "Sense 1 of Handoff: seed₀ recognizes itself, assembles seed₁, transfers live count & jobs, wipes to 0.",
    "formula": "(seed₀, σ) → (0, seed₁(σ))",
    "witness": "way_dot_acceptance.cjs (low5=3) · /dao/handoff-only/",
    "bead": "thread-continuation · Dec 7",
    "prec": "Kleene (1938) & von Neumann (1966)",
    "pos": [
      -0.9999999999999997,
      2.449489742783178,
      3.4641016151377553
    ],
    "d4": [
      1,
      3,
      1
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 30,
    "id": "handoff.seed2",
    "head": "seed₁→seed₂",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "handoff.seed1"
    ],
    "outside": [],
    "words": 4,
    "bits": 13743,
    "plain": "Second autonomous carry-coupled handoff 2 ticks later, matching uninterrupted control trace bit-for-bit.",
    "formula": "Trace(seed₀→₁→₂) ≡ Trace_control",
    "witness": "way_dot_acceptance.cjs (low5=5) · /dao/shapes-3-relay/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "5-step dot-kernel.md acceptance test",
    "pos": [
      -1.4999999999999998,
      2.449489742783178,
      2.598076211353317
    ],
    "d4": [
      2,
      3,
      1
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 31,
    "id": "lib.readerWay",
    "head": "Reader⇄Row",
    "kind": "CONSTRUCTION",
    "level": "science",
    "deps": [
      "dot.vm",
      "reduce.way43"
    ],
    "outside": [],
    "words": 15,
    "bits": 19018,
    "plain": "Cell-machine reader written as one Way tree laying down the binary counter whose places spell the reader.",
    "formula": "Reader(Way) ⇄ Counter(places)",
    "witness": "archive/reader-in-way/way_reader.cjs · /dao/returning-branch/",
    "bead": "claude-claims · Dec 8",
    "prec": "Ribosome ⇄ genome loop (interpretive §6)",
    "pos": [
      -0.4999999999999997,
      2.449489742783178,
      2.5980762113533165
    ],
    "d4": [
      3,
      3,
      1
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 32,
    "id": "geom.cube",
    "head": "Cube {0,1}³",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "axes.ortho"
    ],
    "outside": [],
    "words": 4,
    "bits": 8,
    "plain": "Three perpendicular bits form 8 corners (±1,±1,±1) at R_out = √3 with Euclidean–Hamming distance 2√d_H.",
    "formula": "‖v(x)−v(y)‖₂ = 2√d_H(x,y)",
    "witness": "rosetta/verify.cjs (T4.10) · /dao/honest-cube-3d/",
    "bead": "ag-three-axes · Dec 8",
    "prec": "Euclid XIII.18 & Hamming (1950)",
    "pos": [
      -2.0000000000000004,
      3.265986323710904,
      -1.154700538379251
    ],
    "d4": [
      0,
      0,
      2
    ],
    "depth2": 6,
    "depth4": 2
  },
  {
    "n": 33,
    "id": "geom.stella",
    "head": "Parity Tetra",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "geom.cube"
    ],
    "outside": [],
    "words": 4,
    "bits": 8,
    "plain": "Even (000,011,101,110) and Odd (001,010,100,111) corners form two dual regular tetrahedra of edge √8.",
    "formula": "T_even ∪ T_odd = {0,1}³",
    "witness": "rosetta/verify.cjs (T4.12) · /dao/dual-tetrahedra/",
    "bead": "ag-three-axes · Dec 8",
    "prec": "Kepler (1619) stella octangula",
    "pos": [
      -2.0000000000000004,
      4.08248290463863,
      -0.5773502691896252
    ],
    "d4": [
      1,
      0,
      2
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 34,
    "id": "geom.octa",
    "head": "Octahedron",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "geom.stella"
    ],
    "outside": [],
    "words": 3,
    "bits": 7,
    "plain": "Solid intersection of the two parity tetrahedra is the regular octahedron |x|+|y|+|z| ≤ 1 (6 tips + center).",
    "formula": "conv(T_even) ∩ conv(T_odd) = {|x|₁ ≤ 1}",
    "witness": "rosetta/verify.cjs (1,331 pts) · /dao/outer-cube-inner-octahedron/",
    "bead": "ag-three-axes · Dec 8",
    "prec": "Sefer Yetzirah 4:4 (6 directions + center)",
    "pos": [
      -2.5000000000000004,
      4.08248290463863,
      -1.4433756729740637
    ],
    "d4": [
      2,
      0,
      2
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 35,
    "id": "geom.thuemorse",
    "head": "Thue–Morse",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "carry.rule",
      "geom.stella"
    ],
    "outside": [],
    "words": 4,
    "bits": 8,
    "plain": "Binary counting visits T_even/T_odd in Thue–Morse order 01101001, crossing (0,0,0) when opening each new place.",
    "formula": "parity(n) = popcount(n) mod 2",
    "witness": "rerun_centre.cjs & path.py · /dao/lightning-vs-carry/",
    "bead": "ag-2df04446 · Dec 8",
    "prec": "Thue (1906) & Morse (1921) [M72]",
    "pos": [
      -1.5000000000000004,
      4.08248290463863,
      -1.443375672974064
    ],
    "d4": [
      3,
      0,
      2
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 36,
    "id": "lad.rgb",
    "head": "Rung +1 RGB",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "geom.cube"
    ],
    "outside": [
      "L1_cone"
    ],
    "words": 5,
    "bits": 16,
    "plain": "[1,1,1] projection tilts RGB onto grayscale pillar & 6-pointed star; physical metamers need 3-cone postulate.",
    "formula": "‖I₁−I₂‖ = 3.24, ΔLMS = 1e-15 (W2.2)",
    "witness": "ladder/verify.cjs (T2.1, W2.2) · /dao/rgb-hsl-pillar/",
    "bead": "ag-lattices · Dec 8",
    "prec": "Young (1802) & Grassmann (1853)",
    "pos": [
      -2.0000000000000004,
      1.632993161855452,
      -2.309401076758503
    ],
    "d4": [
      0,
      1,
      2
    ],
    "depth2": 3,
    "depth4": 1
  },
  {
    "n": 37,
    "id": "lad.bcc",
    "head": "Rung +2 BCC",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "geom.cube"
    ],
    "outside": [
      "L2_half"
    ],
    "words": 5,
    "bits": 24,
    "plain": "Adding midpoint (½,½,½) gives BCC lattice, 74.05% reciprocal FCC sphere packing, and SO(3) isotropy.",
    "formula": "Λ_BCC = ℤ³ ∪ (ℤ+½)³",
    "witness": "ladder/verify.cjs (T3.1–3) · /dao/bcc-1-sampling/",
    "bead": "ag-lattices · Dec 8",
    "prec": "Petersen–Middleton (1962) & Hales (2005)",
    "pos": [
      -2.0000000000000004,
      2.449489742783178,
      -1.7320508075688767
    ],
    "d4": [
      1,
      1,
      2
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 38,
    "id": "wall.hilbert",
    "head": "[WALL] W3.1",
    "kind": "WALL",
    "level": "science",
    "deps": [
      "lad.bcc"
    ],
    "outside": [],
    "words": 3,
    "bits": 12,
    "plain": "Refining the 3D grid gives classical ℝ^{3N} (dim 24 for N=8), NOT quantum tensor space (ℂ²)^⊗8 (dim 256).",
    "formula": "3N = 24 ≠ 2^N = 256",
    "witness": "ladder/verify.cjs (W3.1) · /dao/hilbert-space-vs-3d/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Falsifies grid-removal = quantum shortcut",
    "pos": [
      -2.500000000000001,
      2.449489742783178,
      -2.5980762113533156
    ],
    "d4": [
      2,
      1,
      2
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 39,
    "id": "lad.hilbert",
    "head": "Rung +3 (i)",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "reduce.way43",
      "lad.bcc"
    ],
    "outside": [
      "L3_i"
    ],
    "words": 6,
    "bits": 48,
    "plain": "Complex amplitudes + 3-qubit Stinespring swap lift Way Rule 1 (K) to exact unitarity & Bell CHSH 2√2.",
    "formula": "U_K|a,b,e⟩ = |a,e,b⟩ (CHSH 2.8284)",
    "witness": "ladder/verify.cjs (T4.1–2) · /dao/connes-five-letters/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Stinespring (1955) & Bell (1964)",
    "pos": [
      -1.5000000000000007,
      2.449489742783178,
      -2.598076211353316
    ],
    "d4": [
      3,
      1,
      2
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 40,
    "id": "lad.pauli",
    "head": "Rung +4 (−)",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "lad.hilbert"
    ],
    "outside": [
      "L4_swap"
    ],
    "words": 6,
    "bits": 48,
    "plain": "SU(2) antisymmetry ∧^N H₁ + 1/r Coulomb give 2n² = [2,8,18,32] shells & tetravalent Carbon 1s²2s²2p².",
    "formula": "ψ(x₂,x₁) = −ψ(x₁,x₂)",
    "witness": "ladder/verify.cjs (T5.1–2) · /dao/four-dials-machine/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Grassmann (1844) & Pauli (1925)",
    "pos": [
      -1.0000000000000002,
      1.632993161855452,
      -0.5773502691896255
    ],
    "d4": [
      0,
      2,
      2
    ],
    "depth2": 4,
    "depth4": 1
  },
  {
    "n": 41,
    "id": "wall.shells",
    "head": "[WALL] W5.1",
    "kind": "WALL",
    "level": "science",
    "deps": [
      "lad.pauli"
    ],
    "outside": [],
    "words": 3,
    "bits": 10,
    "plain": "Binary doubling 2^n = [2,4,8,16] diverges from atomic shells 2n² = [2,8,18,32] at n=3 (16 ≠ 18).",
    "formula": "2³ = 16 ≠ 2·3² = 18",
    "witness": "ladder/verify.cjs (W5.1–2) · /dao/five-counting-machines/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Without Pauli −, Carbon collapses to 1s⁶",
    "pos": [
      -1.0000000000000002,
      2.449489742783178,
      4.440892098500626e-16
    ],
    "d4": [
      1,
      2,
      2
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 42,
    "id": "lad.dirac",
    "head": "Rung +5 QCA",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "lad.bcc",
      "lad.hilbert"
    ],
    "outside": [
      "L5_gauge"
    ],
    "words": 7,
    "bits": 56,
    "plain": "Unitary 3-axis spinor walk hops strictly across the 8 BCC corners and recovers Dirac lightcone ω=√(k²+m²).",
    "formula": "unitarity defect 6.3e-16, cone err 0.03%",
    "witness": "ladder/verify.cjs (T6.1) · /dao/what-is-d-chain/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "D’Ariano & Perinotti (2014) [M66]",
    "pos": [
      -1.5000000000000004,
      2.449489742783178,
      -0.8660254037844383
    ],
    "d4": [
      2,
      2,
      2
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 43,
    "id": "lad.higgs",
    "head": "Higgs v>0",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "lad.dirac"
    ],
    "outside": [
      "L5_gauge"
    ],
    "words": 6,
    "bits": 56,
    "plain": "Local SU(2)×U(1) links + μ²<0 vacuum v=√2 generate massive W±, Z⁰, Higgs m_h, and massless photon m_γ=0.",
    "formula": "μ² = −1 ⇒ v = √2 (W6.1 checked)",
    "witness": "ladder/verify.cjs (T6.2, W6.1) · /dao/tuple-precedents-rosetta/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Weyl (1929), Englert–Brout & Higgs (1964)",
    "pos": [
      -0.5000000000000004,
      2.449489742783178,
      -0.8660254037844386
    ],
    "d4": [
      3,
      2,
      2
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 44,
    "id": "lad.mitosis",
    "head": "Rung +6 ΔG",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "handoff.seed1"
    ],
    "outside": [
      "L6_fuel"
    ],
    "words": 7,
    "bits": 64,
    "plain": "Driven compartments with [7,4] Hamming repair & ΔG>0 divide 1→2→4→8→16 while meeting Landauer’s k_BT ln 2 bound.",
    "formula": "Q = 688.3 k_BT ≥ N ln 2 k_BT",
    "witness": "ladder/verify.cjs (T7.1, W7.1–2) · /dao/outward-pathhome-3d/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Schrödinger (1944), Landauer (1961), Eigen (1971)",
    "pos": [
      -3,
      1.632993161855452,
      -0.5773502691896247
    ],
    "d4": [
      0,
      3,
      2
    ],
    "depth2": 3,
    "depth4": 1
  },
  {
    "n": 45,
    "id": "neuro.kautz",
    "head": "2-Neuron Carry",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "carry.rule"
    ],
    "outside": [],
    "words": 4,
    "bits": 12,
    "plain": "Carry is 1 threshold neuron (fire when ≥2 of 3 on); sum is a 2nd listening to the carry. Learns from 0 in 7 steps.",
    "formula": "c = 𝕀[Σb_i ≥ 2], r = Σb_i − 2c",
    "witness": "middle.py (M4–M5) · /dao/bypass-1-silicon/",
    "bead": "ag-raziel · Dec 8",
    "prec": "Kautz (1961) & Minsky–Papert (1969)",
    "pos": [
      -3,
      2.449489742783178,
      1.1102230246251565e-15
    ],
    "d4": [
      1,
      3,
      2
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 46,
    "id": "wall.regge",
    "head": "[WALL] +7.36°",
    "kind": "WALL",
    "level": "science",
    "deps": [
      "geom.stella"
    ],
    "outside": [],
    "words": 3,
    "bits": 12,
    "plain": "Five regular equi-edged tetrahedra around an edge sum to 352.64° ≠ 360°, leaving a +7.36° gap in flat 3D space.",
    "formula": "5 arccos(1/3) = 352.64° ≠ 360°",
    "witness": "ladder/verify.cjs (W8.1) · /dao/regge-paper-dome/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Aristotle mistake; BCC Sommerville fixes flat tile",
    "pos": [
      -3.5000000000000004,
      2.449489742783178,
      -0.8660254037844375
    ],
    "d4": [
      2,
      3,
      2
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 47,
    "id": "lad.regge",
    "head": "Rung +7 Regge",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "lad.bcc",
      "lad.hilbert"
    ],
    "outside": [
      "L7_regge"
    ],
    "words": 8,
    "bits": 64,
    "plain": "Dynamic BCC pyramid edges lₑ>0 + causal tick foliation open ~1/r deficit angles bending geodesics inward.",
    "formula": "S = ∑ A_h ε_h; ∑ l_e δθ_e = 0",
    "witness": "ladder/verify.cjs (T8.1–3, W8.2) · /dao/regge-paper-dome/",
    "bead": "ag-rosetta · Dec 8",
    "prec": "Regge (1961), Schläfli (1858), CDT (2004)",
    "pos": [
      -2.5000000000000004,
      2.449489742783178,
      -0.8660254037844379
    ],
    "d4": [
      3,
      3,
      2
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 48,
    "id": "gloss.dao42",
    "head": "Dao 42:1 ┤",
    "kind": "READING",
    "level": "art",
    "deps": [
      "carry.rule",
      "word.1w"
    ],
    "outside": [],
    "words": 5,
    "bits": 40,
    "seam": true,
    "plain": "Reading items 5–8: “The Way gives rise to 1, 2, 3, all things” bound to binary carry; compiles to 5-byte loop.",
    "formula": "道生一…三生萬物 ↦ carry + 1w",
    "witness": "dot-compact/verify.cjs (4096) · /dao/carry-verse/",
    "bead": "dot#m5 · Dec 6",
    "prec": "Laozi 42 & Wang Bi [A1]; seam ┤: stated reading choice",
    "pos": [
      1.9999999999999996,
      3.265986323710904,
      -1.1547005383792526
    ],
    "d4": [
      0,
      0,
      3
    ],
    "depth2": 5,
    "depth4": 2
  },
  {
    "n": 49,
    "id": "gloss.euclid",
    "head": "Euclid XI.14 ┤",
    "kind": "READING",
    "level": "art",
    "deps": [
      "turn.cycle",
      "axes.ortho"
    ],
    "outside": [],
    "words": 3,
    "bits": 12,
    "seam": true,
    "plain": "Euclid defines sphere, cone & cylinder by one full turn restored to where it began (“one whole turn counts as one”).",
    "formula": "semicircle ↻ → 1 solid sphere",
    "witness": "cold_read_followup.md (§4) · /dao/sphere-formation-3d-clean/",
    "bead": "thread-cold-read · Dec 9",
    "prec": "Euclid XI Def.14 [A15]; seam ┤: smooth sweep, no bit clock",
    "pos": [
      1.9999999999999996,
      4.08248290463863,
      -0.5773502691896267
    ],
    "d4": [
      1,
      0,
      3
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 50,
    "id": "gloss.archim",
    "head": "Archimedes ┤",
    "kind": "READING",
    "level": "art",
    "deps": [
      "carry.rule"
    ],
    "outside": [],
    "words": 3,
    "bits": 12,
    "seam": true,
    "plain": "Sand-Reckoner Ch.3 promotes 10⁸ (myriad myriads) to 1 unit of the 2nd order, repeating across periods.",
    "formula": "10^8 ↦ 1_(order 2)",
    "witness": "dot-kernel.md · /dao/six-eras-of-curve/",
    "bead": "astra-01 · Dec 7",
    "prec": "Archimedes Psammites [A14]; seam ┤: radix 10⁸ vs radix 2",
    "pos": [
      1.4999999999999996,
      4.08248290463863,
      -1.4433756729740654
    ],
    "d4": [
      2,
      0,
      3
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 51,
    "id": "gloss.divine",
    "head": "Ifá / Sikidy ┤",
    "kind": "READING",
    "level": "art",
    "deps": [
      "carry.rule",
      "word.1w"
    ],
    "outside": [],
    "words": 4,
    "bits": 16,
    "seam": true,
    "plain": "Splits 3 operations: Sikidy row-wise XOR (0 carry wire), Yorùbá Ifá 8-bit 256-odù ROM key, Shao Yong ripple carry.",
    "formula": "XOR (𝔽₂⁴) ≠ ROM[256] ≠ Carry (ℤ/2^k)",
    "witness": "rosetta-tokenization.md · /dao/ase-qi/",
    "bead": "ag-lattices · Dec 8",
    "prec": "Eglash (1999) & Abímbọ́lá (1976); seam ┤: XOR never carries",
    "pos": [
      2.4999999999999996,
      4.08248290463863,
      -1.4433756729740657
    ],
    "d4": [
      3,
      0,
      3
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 52,
    "id": "ladida.laia",
    "head": "Ladida (∆∑∂)",
    "kind": "LADIDA",
    "level": "art",
    "deps": [
      "flip.tick"
    ],
    "outside": [],
    "words": 1,
    "bits": 6,
    "plain": "Likeness of sound, sign or number taken up for its form & put to work (21 documented, 10 postulated; never an error).",
    "formula": "form likeness → working study",
    "witness": "two-level-review.md (§13) · /dao/delta-sigma-partial/",
    "bead": "ag-raziel · Dec 8 15:50",
    "prec": "Laia Ladaia, Cook Plate IX ∆∑∂, Plato Cratylus 397c",
    "pos": [
      1.9999999999999996,
      1.632993161855452,
      -2.3094010767585043
    ],
    "d4": [
      0,
      1,
      3
    ],
    "depth2": 3,
    "depth4": 1
  },
  {
    "n": 53,
    "id": "song.abc33",
    "head": "ABC · 33 lines",
    "kind": "READING",
    "level": "art",
    "deps": [
      "turn.cycle"
    ],
    "outside": [],
    "words": 4,
    "bits": 33,
    "plain": "Jackson 5 “ABC” (Geometry) and Gambino “Little Foot Big Foot” (Alignment) share 33 consecutive new/return line moves.",
    "formula": "12 new, 1 ret, 1 new, 5 ret, 14 new",
    "witness": "song-study/measure.py · /dao/relation-sky-earth-wheel/",
    "bead": "song-study · Dec 10 00:23",
    "prec": "The Corporation (1970) & Guido Ut queant laxis [E40]",
    "pos": [
      1.9999999999999996,
      2.449489742783178,
      -1.7320508075688785
    ],
    "d4": [
      1,
      1,
      3
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 54,
    "id": "return.wish",
    "head": "Return·4 ┤",
    "kind": "READING",
    "level": "art",
    "deps": [
      "turn.cycle"
    ],
    "outside": [],
    "words": 2,
    "bits": 4,
    "seam": true,
    "plain": "Sense 4 of Return: in “I Want You Back”, a refrain literally returns while the singer wishes someone would return.",
    "formula": "LZ_ref(refrain) ≠ modal_wish(return)",
    "witness": "song-study/README.md · /dao/carry-verse/",
    "bead": "astra-08#m1457 · Dec 8",
    "prec": "Seam ┤: recurrence codec loses who acts & whether desired",
    "pos": [
      1.4999999999999993,
      2.449489742783178,
      -2.598076211353317
    ],
    "d4": [
      2,
      1,
      3
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 55,
    "id": "song.halle3",
    "head": "Hallelujah×3",
    "kind": "READING",
    "level": "art",
    "deps": [
      "word.1w"
    ],
    "outside": [],
    "words": 3,
    "bits": 12,
    "seam": true,
    "plain": "Archive referent check: 1 spelling names Alignment word #875, Leonard Cohen’s song, and Handel’s Messiah chorus.",
    "formula": "\"hallelujah\" ↦ 3 distinct IDs",
    "witness": "song-study/README.md · /dao/harp/",
    "bead": "codex-way#m93 · Dec 8",
    "prec": "Seam ┤: dictionary keys by sense/referent ID, never spelling",
    "pos": [
      2.4999999999999996,
      2.449489742783178,
      -2.5980762113533173
    ],
    "d4": [
      3,
      1,
      3
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 56,
    "id": "eq.waist",
    "head": "))<>((",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "carry.rule"
    ],
    "outside": [],
    "words": 4,
    "bits": 14,
    "plain": "Unfolding [@ @]=@ from nothing puts ))<>(( at the exact centre (depth 0): past closing left, exchange at 0, future right.",
    "formula": "scale 2 waist = ))<>(( (1 in 4 swaps)",
    "witness": "middle.py (M1–M3, W1–W2) · /dao/vortex-lightning/",
    "bead": "claude-claims · Dec 9 (13.44)",
    "prec": "Van der Corput (1935) middle-out reading order",
    "pos": [
      3,
      1.632993161855452,
      -0.5773502691896271
    ],
    "d4": [
      0,
      2,
      3
    ],
    "depth2": 4,
    "depth4": 1
  },
  {
    "n": 57,
    "id": "jazz.surprise",
    "head": "Jazz d − m",
    "kind": "PROPOSITION",
    "level": "science",
    "deps": [
      "carry.rule",
      "eq.waist"
    ],
    "outside": [],
    "words": 5,
    "bits": 16,
    "plain": "A listener holding m levels is surprised by d − m bits on a carry of depth d: steady syncopated beat, halving each level!",
    "formula": "surprise = max(0, d − m) (A001511)",
    "witness": "funny.py (F1–F8) · /dao/rps-bevel-gears/",
    "bead": "claude-claims · Dec 9 (13.58, 13.61)",
    "prec": "Longuet-Higgins & Lee (1984) syncopation & Witek (2014)",
    "pos": [
      3,
      2.449489742783178,
      -1.1102230246251565e-15
    ],
    "d4": [
      1,
      2,
      3
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 58,
    "id": "room.small",
    "head": "Small Room",
    "kind": "READING",
    "level": "art",
    "deps": [
      "geom.octa"
    ],
    "outside": [],
    "words": 3,
    "bits": 9,
    "plain": "With 1 binary distinction in 3D there are only 8 corners, 6 directions & 1 center—so traditions hit the same furniture.",
    "formula": "{0,1}³ + (½,½,½) + carry (“feature not bug”)",
    "witness": "rosetta-tokenization.md (§1) · /dao/rosetta-stella-36/",
    "bead": "ag-lattices#m49 · Dec 8",
    "prec": "Euclid XIII.18, Jakobson {0,1}³ vowels, Raup morphospace",
    "pos": [
      2.4999999999999996,
      2.449489742783178,
      -0.8660254037844398
    ],
    "d4": [
      2,
      2,
      3
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 59,
    "id": "meta.nooutside",
    "head": "No Outside",
    "kind": "READING",
    "level": "art",
    "deps": [
      "lib.readerWay"
    ],
    "outside": [],
    "words": 4,
    "bits": 16,
    "plain": "“The book writes the reader writes the book”: every open problem brings one outside helper inside the rule.",
    "formula": "[@ @] = @ (observer inside calculation)",
    "witness": "elements_and_no_outside.md (§4) · /dao/ankh-and-carry-loop/",
    "bead": "thread-seed-ledger · Dec 9",
    "prec": "Spinoza Ethics I.18, Wheeler self-excited circuit",
    "pos": [
      3.4999999999999996,
      2.449489742783178,
      -0.8660254037844402
    ],
    "d4": [
      3,
      2,
      3
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 60,
    "id": "game.bead",
    "head": "Bead (hash)",
    "kind": "TURN_PROTOCOL",
    "level": "art",
    "deps": [
      "word.1w"
    ],
    "outside": [],
    "words": 3,
    "bits": 12,
    "plain": "One saying recorded as an event (time, speaker, place, sha256); 1,268 moves balance SAY/ASK/DO at 1.580 bits.",
    "formula": "bead = (ts, actor, loc, sha256)",
    "witness": "beads.py & turns_recount.py · /dao/rosary-spectral-carry/",
    "bead": "claude-claims · Dec 9 (13.49)",
    "prec": "Dot·4 = Hermes agent; Git hash chains",
    "pos": [
      0.9999999999999998,
      1.632993161855452,
      -0.5773502691896263
    ],
    "d4": [
      0,
      3,
      3
    ],
    "depth2": 3,
    "depth4": 1
  },
  {
    "n": 61,
    "id": "game.attractor",
    "head": "Ayayaylol",
    "kind": "TURN_PROTOCOL",
    "level": "art",
    "deps": [
      "game.bead"
    ],
    "outside": [],
    "words": 2,
    "bits": 8,
    "plain": "Something real mistaken for a slip that surfaces anyway a few turns on (alongside tut-tut & yes-and attractors).",
    "formula": "error_t → carry → real_thing_{t+k}",
    "witness": "two-level-review.md (13.11, 13.25) · /dao/ricochet/",
    "bead": "claude-claims · Dec 8 21:24",
    "prec": "Plato’s Key (Hazy Research, Nov 25, 2026)",
    "pos": [
      0.9999999999999998,
      2.449489742783178,
      -4.440892098500626e-16
    ],
    "d4": [
      1,
      3,
      3
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 62,
    "id": "game.bartleby",
    "head": "Bartleby",
    "kind": "TURN_PROTOCOL",
    "level": "art",
    "deps": [
      "game.bead"
    ],
    "outside": [],
    "words": 2,
    "bits": 8,
    "plain": "Where carrying-on stops because a host, rule, or person preferred not to; logged as a bead so miss ≠ refusal.",
    "formula": "score ∈ {found, not_there, declined}",
    "witness": "two-level-review.md (13.55) · /dao/handoff-only/",
    "bead": "claude-claims · Dec 9 14:16",
    "prec": "Melville “Bartleby, the Scrivener” (1853)",
    "pos": [
      0.49999999999999956,
      2.449489742783178,
      -0.866025403784439
    ],
    "d4": [
      2,
      3,
      3
    ],
    "depth2": 2,
    "depth4": 0
  },
  {
    "n": 63,
    "id": "gloss.align",
    "head": "Alignment ★",
    "kind": "READING",
    "level": "art",
    "deps": [
      "place.bit",
      "handoff.seed2",
      "geom.stella"
    ],
    "outside": [],
    "words": 4,
    "bits": 16,
    "plain": "“God in the head” (i.e. ex nihilo ad infinitum etc.): sighting down 000→111 unites start & end; next tick folds all 64 home!",
    "formula": "proj_{(1,1,1)}(000) = proj_{(1,1,1)}(111) = (0,0)",
    "witness": "towards_a_theory_of_alignment.md · /dao/honest-cube-star/",
    "bead": "alignment-slack 2023 → Dec 9",
    "prec": "Lucretius 1.150 & Leibniz 1697 binary medal",
    "pos": [
      1.4999999999999996,
      2.449489742783178,
      -0.8660254037844395
    ],
    "d4": [
      3,
      3,
      3
    ],
    "depth2": 1,
    "depth4": 0
  },
  {
    "n": 64,
    "id": "rubik.body27",
    "head": "Rubik 3³ (27)",
    "level": "science",
    "kind": "CONSTRUCTION",
    "deps": [
      "geom.cube",
      "geom.octa",
      "lad.bcc"
    ],
    "proof": "verify_rubik_carry.cjs + thm_cubies_all_d",
    "plain": "Midpoint-filled {-1,0,+1}³ cube: 1 Way spindle + 6 octahedron axles + 12 Z₂ edges + 8 Z₃ corners (54 stickers).",
    "outside": [],
    "formula": "{-1,0,+1}³ = 1 + 6 + 12 + 8 (54 st)",
    "witness": "verify_rubik_carry.cjs · /dao/rubik-carry-return/"
  },
  {
    "n": 65,
    "id": "rubik.ruler42",
    "head": "42×64 Return",
    "level": "science",
    "kind": "PROPOSITION",
    "deps": [
      "carry.rule",
      "axes.ortho",
      "rubik.body27"
    ],
    "proof": "verify_rubik_carry.cjs + verify_gate.py",
    "plain": "Infinite binary carry-depth ruler wired to (+X,+Y,+Z,−X,−Y,−Z) first returns all 54 stickers home at tick 2,688 = 42 × 64.",
    "outside": [],
    "formula": "ord(B_64) = 42 ⇒ T_home = 2,688",
    "witness": "verify_rubik_carry.cjs · /dao/rubik-carry-return/"
  },
  {
    "n": 66,
    "id": "hyper.breath",
    "head": "Hyper-Rubik 3^d",
    "level": "science",
    "kind": "PROPOSITION",
    "deps": [
      "place.bit",
      "rubik.body27"
    ],
    "proof": "cube-proof/Cube.lean (cube_contraction, sticker_count, facet_four) + Metamath and Z3 turn checks",
    "plain": "There are 3^d cubies, and 2d·3^(d-1) stickers for d ≥ 1. For d ≥ 3, outer turns fix the center and 2d axles and flip parity on moved corners. Contract exactly when cubies and inherited stickers repeat the equator in place across all three layers and the new caps stay outward on their cubies.",
    "outside": [],
    "formula": "cubies(d) = 3^d, st(d) = 2d·3^(d-1)",
    "witness": "cube-proof/Cube.lean · /dao/hyper-jazz-rubik/"
  },
  {
    "n": 67,
    "id": "hyper.barrington",
    "head": "Gray Commutator",
    "level": "science",
    "kind": "PROPOSITION",
    "deps": [
      "carry.rule",
      "hyper.breath"
    ],
    "proof": "thm_barrington_gray_commutator + thm_commutator_inverse_all_k",
    "plain": "Reflected Gray-code binary ruler on non-commuting slices synthesizes Barrington nested commutators C_K = [W_{K-1}, g_K].",
    "outside": [],
    "formula": "C_K = [W_{K-1}, g_K] (Gray ruler)",
    "witness": "verify_hyper_jazz_rubik.cjs · /dao/hyper-jazz-rubik/"
  },
  {
    "n": 68,
    "id": "ladder.punnett",
    "head": "Punnett → Matmul",
    "level": "science",
    "kind": "CONSTRUCTION",
    "deps": [
      "geom.cube",
      "look.read"
    ],
    "proof": "glyph-ladder.js + verify_cross_review.cjs (21 joins, 505 XOR samples)",
    "plain": "Continuous vertex-preserving take: 0 → • → I → ∠ → △ → □ (2×2) → 2³ → 2⁴ → 4×4 Punnett → C_ik = sum_j L_ij R_jk → fitted XOR network.",
    "outside": [],
    "formula": "0 → • → □ → 2³ → 2⁴ → C = L·R → XOR",
    "witness": "glyph-ladder.js · /dao/glyph-to-network/"
  },
  {
    "n": 69,
    "id": "key.doremi",
    "head": "Do–Re–Mi Key",
    "level": "science",
    "kind": "DEFINITION",
    "deps": [
      "turn.cycle",
      "jazz.surprise"
    ],
    "proof": "game-rules.md + checkScaleTable (7/7 degrees in C, D, G)",
    "plain": "Movable-Do 7-degree key aligning Solfège, Sargam, C/D/G letters, tuning ratios (1..15/8), and octave fold ÷ 2^c.",
    "outside": [],
    "formula": "ratios [1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8] ÷ 2^c",
    "witness": "game-rules.md · /dao/relation-sky-earth-wheel/"
  },
  {
    "n": 70,
    "id": "tax.triad",
    "head": "Form·Move·Relation",
    "level": "science",
    "kind": "DEFINITION",
    "deps": [
      "word.1w",
      "game.bead"
    ],
    "proof": "complete-dictionary-v2.json (100% entry coverage)",
    "plain": "Three-axis dictionary tag grammar: Form (mark written), Move (act performed), Relation (what passes across the link).",
    "outside": [],
    "formula": "(Form, Move, Relation) ∈ Σ³",
    "witness": "complete-dictionary-v2.json · /dao/glyph-die-six/"
  },
  {
    "n": 71,
    "id": "gate.two_witness",
    "head": "Formal Gate",
    "level": "science",
    "kind": "CONSTRUCTION",
    "deps": [
      "handoff.seed2",
      "hyper.breath"
    ],
    "proof": "verify_cross_review.cjs + verify_gate.py + verify_mm.{py,cjs} + Z3",
    "plain": "Rule-0 art/science router + topological DAG & postulate-footprint lock + multi-language/Metamath/SMT witnesses + planted 1-bit mutation rejection.",
    "outside": [],
    "formula": "Rule-0 + DAG + Lean4 + Metamath + Z3",
    "witness": "verify_complete.py · /dao/formal-dictionary-zigzag/"
  }
];

export const ROSETTA_ENTRIES = [
  {
    "id": "T0.1",
    "basis": "Rosetta-115",
    "term": "carrier",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.2",
    "basis": "Rosetta-115",
    "term": "state",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "way.atom",
    "station_n": 0,
    "tags": {
      "form": "ground-symbol",
      "move": "initialize",
      "relation": "ground-state"
    }
  },
  {
    "id": "T0.3",
    "basis": "Rosetta-115",
    "term": "arrow",
    "classification": "AXIOM / PRIMITIVE",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.4",
    "basis": "Rosetta-115",
    "term": "empty / open",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "way.atom",
    "station_n": 0,
    "tags": {
      "form": "ground-symbol",
      "move": "initialize",
      "relation": "ground-state"
    }
  },
  {
    "id": "T0.5",
    "basis": "Rosetta-115",
    "term": "mark",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.6",
    "basis": "Rosetta-115",
    "term": "filled / full",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.7",
    "basis": "Rosetta-115",
    "term": "dot",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.8",
    "basis": "Rosetta-115",
    "term": "two",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.9",
    "basis": "Rosetta-115",
    "term": "zero",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "way.atom",
    "station_n": 0,
    "tags": {
      "form": "ground-symbol",
      "move": "initialize",
      "relation": "ground-state"
    }
  },
  {
    "id": "T0.10",
    "basis": "Rosetta-115",
    "term": "one",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.11",
    "basis": "Rosetta-115",
    "term": "bit",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.12",
    "basis": "Rosetta-115",
    "term": "binary",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.13",
    "basis": "Rosetta-115",
    "term": "value",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.14",
    "basis": "Rosetta-115",
    "term": "clock",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "T0.15",
    "basis": "Rosetta-115",
    "term": "tick",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "T0.16",
    "basis": "Rosetta-115",
    "term": "time",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T0.17",
    "basis": "Rosetta-115",
    "term": "step",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "T1.1",
    "basis": "Rosetta-115",
    "term": "flip (aliases: flips, flipping, flipped)",
    "classification": "DERIVED",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "T1.2",
    "basis": "Rosetta-115",
    "term": "change",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.3",
    "basis": "Rosetta-115",
    "term": "rule (and exact)",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.4",
    "basis": "Rosetta-115",
    "term": "home",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.5",
    "basis": "Rosetta-115",
    "term": "operation",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.6",
    "basis": "Rosetta-115",
    "term": "turn",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "turn.cycle",
    "station_n": 3,
    "tags": {
      "form": "closed-2-step",
      "move": "complete-turn",
      "relation": "return-to-empty"
    }
  },
  {
    "id": "T1.7",
    "basis": "Rosetta-115",
    "term": "return (aliases: returns, returning, returned)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "turn.cycle",
    "station_n": 3,
    "tags": {
      "form": "closed-2-step",
      "move": "complete-turn",
      "relation": "return-to-empty"
    }
  },
  {
    "id": "T1.8",
    "basis": "Rosetta-115",
    "term": "cycle",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "turn.cycle",
    "station_n": 3,
    "tags": {
      "form": "closed-2-step",
      "move": "complete-turn",
      "relation": "return-to-empty"
    }
  },
  {
    "id": "T1.9",
    "basis": "Rosetta-115",
    "term": "loop",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.10",
    "basis": "Rosetta-115",
    "term": "orbit",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.11",
    "basis": "Rosetta-115",
    "term": "pair",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.12",
    "basis": "Rosetta-115",
    "term": "tally",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.13",
    "basis": "Rosetta-115",
    "term": "trace",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "T1.14",
    "basis": "Rosetta-115",
    "term": "seam",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.15",
    "basis": "Rosetta-115",
    "term": "inversion",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.16",
    "basis": "Rosetta-115",
    "term": "three",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T1.17",
    "basis": "Rosetta-115",
    "term": "four",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.1",
    "basis": "Rosetta-115",
    "term": "place",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.2",
    "basis": "Rosetta-115",
    "term": "carry",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "carry.rule",
    "station_n": 4,
    "tags": {
      "form": "carry-chain",
      "move": "promote",
      "relation": "turn-counts-as-one"
    }
  },
  {
    "id": "T2.3",
    "basis": "Rosetta-115",
    "term": "overflow",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.4",
    "basis": "Rosetta-115",
    "term": "count (aliases: counts, counting)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "carry.rule",
    "station_n": 4,
    "tags": {
      "form": "carry-chain",
      "move": "promote",
      "relation": "turn-counts-as-one"
    }
  },
  {
    "id": "T2.5",
    "basis": "Rosetta-115",
    "term": "counter",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "carry.rule",
    "station_n": 4,
    "tags": {
      "form": "carry-chain",
      "move": "promote",
      "relation": "turn-counts-as-one"
    }
  },
  {
    "id": "T2.6",
    "basis": "Rosetta-115",
    "term": "odometer",
    "classification": "DERIVED",
    "station_id": "return.window",
    "station_n": 11,
    "tags": {
      "form": "k-bit-window",
      "move": "recur",
      "relation": "modular-period"
    }
  },
  {
    "id": "T2.7",
    "basis": "Rosetta-115",
    "term": "period",
    "classification": "DERIVED",
    "station_id": "return.window",
    "station_n": 11,
    "tags": {
      "form": "k-bit-window",
      "move": "recur",
      "relation": "modular-period"
    }
  },
  {
    "id": "T2.8",
    "basis": "Rosetta-115",
    "term": "successor",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "carry.rule",
    "station_n": 4,
    "tags": {
      "form": "carry-chain",
      "move": "promote",
      "relation": "turn-counts-as-one"
    }
  },
  {
    "id": "T2.9",
    "basis": "Rosetta-115",
    "term": "finite",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.10",
    "basis": "Rosetta-115",
    "term": "infinity",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.11",
    "basis": "Rosetta-115",
    "term": "2-adic all-ones",
    "classification": "DERIVED",
    "station_id": "return.window",
    "station_n": 11,
    "tags": {
      "form": "k-bit-window",
      "move": "recur",
      "relation": "modular-period"
    }
  },
  {
    "id": "T2.12",
    "basis": "Rosetta-115",
    "term": "five",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.13",
    "basis": "Rosetta-115",
    "term": "six",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.14",
    "basis": "Rosetta-115",
    "term": "seven",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "geom.stella",
    "station_n": 33,
    "tags": {
      "form": "3d-simplex",
      "move": "partition",
      "relation": "hamming-parity"
    }
  },
  {
    "id": "T2.15",
    "basis": "Rosetta-115",
    "term": "eight",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.16",
    "basis": "Rosetta-115",
    "term": "ten / sixteen",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.17",
    "basis": "Rosetta-115",
    "term": "order",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.18",
    "basis": "Rosetta-115",
    "term": "myriad",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.19",
    "basis": "Rosetta-115",
    "term": "scale",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.20",
    "basis": "Rosetta-115",
    "term": "leading",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.21",
    "basis": "Rosetta-115",
    "term": "suffix",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T2.22",
    "basis": "Rosetta-115",
    "term": "word",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "word.1w",
    "station_n": 5,
    "tags": {
      "form": "1w-bitstring",
      "move": "address",
      "relation": "bijective-enumeration"
    }
  },
  {
    "id": "T2.23",
    "basis": "Rosetta-115",
    "term": "address",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "word.1w",
    "station_n": 5,
    "tags": {
      "form": "1w-bitstring",
      "move": "address",
      "relation": "bijective-enumeration"
    }
  },
  {
    "id": "T2.24",
    "basis": "Rosetta-115",
    "term": "write (aliases: writes, written, wrote)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.1",
    "basis": "Rosetta-115",
    "term": "memory / storage / scratch",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.2",
    "basis": "Rosetta-115",
    "term": "register (aliases: registers, registers )",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "T3.3",
    "basis": "Rosetta-115",
    "term": "A",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.4",
    "basis": "Rosetta-115",
    "term": "B",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.5",
    "basis": "Rosetta-115",
    "term": "pc (Program Counter)",
    "classification": "DERIVED",
    "station_id": "carry.rule",
    "station_n": 4,
    "tags": {
      "form": "carry-chain",
      "move": "promote",
      "relation": "turn-counts-as-one"
    }
  },
  {
    "id": "T3.6",
    "basis": "Rosetta-115",
    "term": "target",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.7",
    "basis": "Rosetta-115",
    "term": "jump",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.8",
    "basis": "Rosetta-115",
    "term": "opcode",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.9",
    "basis": "Rosetta-115",
    "term": "HALT",
    "classification": "DERIVED",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "T3.10",
    "basis": "Rosetta-115",
    "term": "GIVE",
    "classification": "DERIVED",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "T3.11",
    "basis": "Rosetta-115",
    "term": "TAKE",
    "classification": "DERIVED",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "T3.12",
    "basis": "Rosetta-115",
    "term": "branch (aliases: branches, branching)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "look.read",
    "station_n": 7,
    "tags": {
      "form": "coupled-places",
      "move": "observe",
      "relation": "cross-place-dependency"
    }
  },
  {
    "id": "T3.13",
    "basis": "Rosetta-115",
    "term": "instruction",
    "classification": "DERIVED",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "T3.14",
    "basis": "Rosetta-115",
    "term": "program",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.15",
    "basis": "Rosetta-115",
    "term": "machine",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.16",
    "basis": "Rosetta-115",
    "term": "bytecode",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.17",
    "basis": "Rosetta-115",
    "term": "padding / trailer",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.18",
    "basis": "Rosetta-115",
    "term": "pack",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.19",
    "basis": "Rosetta-115",
    "term": "encoding (aliases: encode, decode)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "word.1w",
    "station_n": 5,
    "tags": {
      "form": "1w-bitstring",
      "move": "address",
      "relation": "bijective-enumeration"
    }
  },
  {
    "id": "T3.20",
    "basis": "Rosetta-115",
    "term": "image",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "lib.assemble",
    "station_n": 23,
    "tags": {
      "form": "bitstring-word",
      "move": "compile",
      "relation": "source-to-image"
    }
  },
  {
    "id": "T3.21",
    "basis": "Rosetta-115",
    "term": "executable",
    "classification": "DERIVED",
    "station_id": "lib.assemble",
    "station_n": 23,
    "tags": {
      "form": "bitstring-word",
      "move": "compile",
      "relation": "source-to-image"
    }
  },
  {
    "id": "T3.22",
    "basis": "Rosetta-115",
    "term": "host / stream / entry / output (including NUL)",
    "classification": "EXTERNAL HOST PROTOCOL",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.23",
    "basis": "Rosetta-115",
    "term": "source (including LF)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "lib.assemble",
    "station_n": 23,
    "tags": {
      "form": "bitstring-word",
      "move": "compile",
      "relation": "source-to-image"
    }
  },
  {
    "id": "T3.24",
    "basis": "Rosetta-115",
    "term": "parser",
    "classification": "DERIVED",
    "station_id": "lib.assemble",
    "station_n": 23,
    "tags": {
      "form": "bitstring-word",
      "move": "compile",
      "relation": "source-to-image"
    }
  },
  {
    "id": "T3.25",
    "basis": "Rosetta-115",
    "term": "assembler (aliases: assemble, compiler, compile)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "lib.assemble",
    "station_n": 23,
    "tags": {
      "form": "bitstring-word",
      "move": "compile",
      "relation": "source-to-image"
    }
  },
  {
    "id": "T3.26",
    "basis": "Rosetta-115",
    "term": "bootstrap / rebuild",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.27",
    "basis": "Rosetta-115",
    "term": "translate / verse / doubling",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T3.28",
    "basis": "Rosetta-115",
    "term": "self-word (Dot self-word check)",
    "classification": "DERIVED",
    "station_id": "word.1w",
    "station_n": 5,
    "tags": {
      "form": "1w-bitstring",
      "move": "address",
      "relation": "bijective-enumeration"
    }
  },
  {
    "id": "T3.29",
    "basis": "Rosetta-115",
    "term": "canonical naming / cycle optimization",
    "classification": "DERIVED",
    "station_id": "turn.cycle",
    "station_n": 3,
    "tags": {
      "form": "closed-2-step",
      "move": "complete-turn",
      "relation": "return-to-empty"
    }
  },
  {
    "id": "T3.30",
    "basis": "Rosetta-115",
    "term": "Binary Combinatory Logic (and bit-native combinators)",
    "classification": "BEHAVIORAL CONTRACT — MECHANISM UNSPECIFIED",
    "station_id": "reduce.way43",
    "station_n": 16,
    "tags": {
      "form": "way-tree",
      "move": "rewrite",
      "relation": "disjoint-3-rule"
    }
  },
  {
    "id": "T4.1",
    "basis": "Rosetta-115",
    "term": "point",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.2",
    "basis": "Rosetta-115",
    "term": "axis (aliases: axes, perpendicular, orthogonal)",
    "classification": "DERIVED",
    "station_id": "axes.ortho",
    "station_n": 6,
    "tags": {
      "form": "coordinate-frame",
      "move": "postulate",
      "relation": "orthogonality"
    }
  },
  {
    "id": "T4.3",
    "basis": "Rosetta-115",
    "term": "dimension (aliases: dimensions, 3D + time)",
    "classification": "DERIVED",
    "station_id": "axes.ortho",
    "station_n": 6,
    "tags": {
      "form": "coordinate-frame",
      "move": "postulate",
      "relation": "orthogonality"
    }
  },
  {
    "id": "T4.4",
    "basis": "Rosetta-115",
    "term": "line / segment",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.5",
    "basis": "Rosetta-115",
    "term": "cross",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.6",
    "basis": "Rosetta-115",
    "term": "square",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.7",
    "basis": "Rosetta-115",
    "term": "triangle / polygon",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.8",
    "basis": "Rosetta-115",
    "term": "corner",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "geom.cube",
    "station_n": 32,
    "tags": {
      "form": "3d-lattice",
      "move": "embed",
      "relation": "3-bit-corners"
    }
  },
  {
    "id": "T4.9",
    "basis": "Rosetta-115",
    "term": "edge",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.10",
    "basis": "Rosetta-115",
    "term": "distance / Hamming distance",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.11",
    "basis": "Rosetta-115",
    "term": "parity / even / odd",
    "classification": "DERIVED",
    "station_id": "geom.stella",
    "station_n": 33,
    "tags": {
      "form": "3d-simplex",
      "move": "partition",
      "relation": "hamming-parity"
    }
  },
  {
    "id": "T4.12",
    "basis": "Rosetta-115",
    "term": "tetrahedron / pyramid (aliases: tetrahedra, pyramids, dual)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "geom.stella",
    "station_n": 33,
    "tags": {
      "form": "3d-simplex",
      "move": "partition",
      "relation": "hamming-parity"
    }
  },
  {
    "id": "T4.13",
    "basis": "Rosetta-115",
    "term": "octahedron",
    "classification": "DERIVED",
    "station_id": "geom.octa",
    "station_n": 34,
    "tags": {
      "form": "3d-octahedron",
      "move": "intersect",
      "relation": "dual-cavity"
    }
  },
  {
    "id": "T4.14",
    "basis": "Rosetta-115",
    "term": "cube (including Tesseract, solid, shape)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "geom.cube",
    "station_n": 32,
    "tags": {
      "form": "3d-lattice",
      "move": "embed",
      "relation": "3-bit-corners"
    }
  },
  {
    "id": "T4.15",
    "basis": "Rosetta-115",
    "term": "direction",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.16",
    "basis": "Rosetta-115",
    "term": "center",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "dot.center",
    "station_n": 9,
    "tags": {
      "form": "center-dot",
      "move": "collapse",
      "relation": "scale-promotion"
    }
  },
  {
    "id": "T4.17",
    "basis": "Rosetta-115",
    "term": "radius / volume / sphere / spheres / shell / shells",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.18",
    "basis": "Rosetta-115",
    "term": "pullback",
    "classification": "DERIVED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.19",
    "basis": "Rosetta-115",
    "term": "length",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "word.1w",
    "station_n": 5,
    "tags": {
      "form": "1w-bitstring",
      "move": "address",
      "relation": "bijective-enumeration"
    }
  },
  {
    "id": "T4.20",
    "basis": "Rosetta-115",
    "term": "path / zig-zag",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.21",
    "basis": "Rosetta-115",
    "term": "circle",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "T4.22",
    "basis": "Rosetta-115",
    "term": "afterimage",
    "classification": "DERIVED",
    "station_id": "lib.assemble",
    "station_n": 23,
    "tags": {
      "form": "bitstring-word",
      "move": "compile",
      "relation": "source-to-image"
    }
  },
  {
    "id": "T4.23",
    "basis": "Rosetta-115",
    "term": "tree / ring",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "reduce.way43",
    "station_n": 16,
    "tags": {
      "form": "way-tree",
      "move": "rewrite",
      "relation": "disjoint-3-rule"
    }
  },
  {
    "id": "T5.1",
    "basis": "Rosetta-115",
    "term": "seed (seed₀, seed₁, seed₂)",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "lib.seed0",
    "station_n": 28,
    "tags": {
      "form": "binary-tree",
      "move": "recognize",
      "relation": "self-match"
    }
  },
  {
    "id": "T5.2",
    "basis": "Rosetta-115",
    "term": "schedule / scheduler / dovetailing / fair",
    "classification": "POLYSEMOUS — MULTIPLE SENSES",
    "station_id": "lib.dovetail",
    "station_n": 25,
    "tags": {
      "form": "job-queue",
      "move": "schedule",
      "relation": "fair-interleaving"
    }
  },
  {
    "id": "T5.3",
    "basis": "Rosetta-115",
    "term": "recognize / recognizer / quine",
    "classification": "BEHAVIORAL CONTRACT — MECHANISM UNSPECIFIED",
    "station_id": "lib.seed0",
    "station_n": 28,
    "tags": {
      "form": "binary-tree",
      "move": "recognize",
      "relation": "self-match"
    }
  },
  {
    "id": "T5.4",
    "basis": "Rosetta-115",
    "term": "handoff / transfer / retire / predecessor / checkpoint",
    "classification": "BEHAVIORAL CONTRACT — MECHANISM UNSPECIFIED",
    "station_id": "handoff.seed1",
    "station_n": 29,
    "tags": {
      "form": "state-image",
      "move": "handoff",
      "relation": "successor-continuation"
    }
  },
  {
    "id": "B1",
    "basis": "Minimal-10",
    "term": "bit",
    "classification": "SPECIFIED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "B2",
    "basis": "Minimal-10",
    "term": "flip",
    "classification": "SPECIFIED",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "B3",
    "basis": "Minimal-10",
    "term": "pair",
    "classification": "SPECIFIED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "B4",
    "basis": "Minimal-10",
    "term": "carry",
    "classification": "SPECIFIED",
    "station_id": "carry.rule",
    "station_n": 4,
    "tags": {
      "form": "carry-chain",
      "move": "promote",
      "relation": "turn-counts-as-one"
    }
  },
  {
    "id": "B5",
    "basis": "Minimal-10",
    "term": "word",
    "classification": "SPECIFIED",
    "station_id": "word.1w",
    "station_n": 5,
    "tags": {
      "form": "1w-bitstring",
      "move": "address",
      "relation": "bijective-enumeration"
    }
  },
  {
    "id": "B6",
    "basis": "Minimal-10",
    "term": "reduce",
    "classification": "SPECIFIED",
    "station_id": "reduce.way43",
    "station_n": 16,
    "tags": {
      "form": "way-tree",
      "move": "rewrite",
      "relation": "disjoint-3-rule"
    }
  },
  {
    "id": "B7",
    "basis": "Minimal-10",
    "term": "orthogonal",
    "classification": "SPECIFIED",
    "station_id": "axes.ortho",
    "station_n": 6,
    "tags": {
      "form": "coordinate-frame",
      "move": "postulate",
      "relation": "orthogonality"
    }
  },
  {
    "id": "B8",
    "basis": "Minimal-10",
    "term": "parity",
    "classification": "SPECIFIED",
    "station_id": "geom.stella",
    "station_n": 33,
    "tags": {
      "form": "3d-simplex",
      "move": "partition",
      "relation": "hamming-parity"
    }
  },
  {
    "id": "B9",
    "basis": "Minimal-10",
    "term": "step",
    "classification": "SPECIFIED",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "B10",
    "basis": "Minimal-10",
    "term": "handoff",
    "classification": "SPECIFIED",
    "station_id": "handoff.seed1",
    "station_n": 29,
    "tags": {
      "form": "state-image",
      "move": "handoff",
      "relation": "successor-continuation"
    }
  },
  {
    "id": "E1",
    "basis": "Minimal-16",
    "term": "bit",
    "classification": "SPECIFIED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "E2",
    "basis": "Minimal-16",
    "term": "flip",
    "classification": "SPECIFIED",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "E3",
    "basis": "Minimal-16",
    "term": "pair",
    "classification": "SPECIFIED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "E4",
    "basis": "Minimal-16",
    "term": "carry",
    "classification": "SPECIFIED",
    "station_id": "carry.rule",
    "station_n": 4,
    "tags": {
      "form": "carry-chain",
      "move": "promote",
      "relation": "turn-counts-as-one"
    }
  },
  {
    "id": "E5",
    "basis": "Minimal-16",
    "term": "address",
    "classification": "SPECIFIED",
    "station_id": "word.1w",
    "station_n": 5,
    "tags": {
      "form": "1w-bitstring",
      "move": "address",
      "relation": "bijective-enumeration"
    }
  },
  {
    "id": "E6",
    "basis": "Minimal-16",
    "term": "word",
    "classification": "SPECIFIED",
    "station_id": "word.1w",
    "station_n": 5,
    "tags": {
      "form": "1w-bitstring",
      "move": "address",
      "relation": "bijective-enumeration"
    }
  },
  {
    "id": "E7",
    "basis": "Minimal-16",
    "term": "registers",
    "classification": "SPECIFIED",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "E8",
    "basis": "Minimal-16",
    "term": "GIVE",
    "classification": "SPECIFIED",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "E9",
    "basis": "Minimal-16",
    "term": "TAKE",
    "classification": "SPECIFIED",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "E10",
    "basis": "Minimal-16",
    "term": "HALT",
    "classification": "SPECIFIED",
    "station_id": "dot.vm",
    "station_n": 10,
    "tags": {
      "form": "2-counter-program",
      "move": "execute",
      "relation": "state-transition"
    }
  },
  {
    "id": "E11",
    "basis": "Minimal-16",
    "term": "bytecode",
    "classification": "SPECIFIED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "E12",
    "basis": "Minimal-16",
    "term": "stream",
    "classification": "SPECIFIED",
    "station_id": "place.bit",
    "station_n": 1,
    "tags": {
      "form": "binary-place",
      "move": "hold-state",
      "relation": "empty-or-full"
    }
  },
  {
    "id": "E13",
    "basis": "Minimal-16",
    "term": "orthogonal",
    "classification": "SPECIFIED",
    "station_id": "axes.ortho",
    "station_n": 6,
    "tags": {
      "form": "coordinate-frame",
      "move": "postulate",
      "relation": "orthogonality"
    }
  },
  {
    "id": "E14",
    "basis": "Minimal-16",
    "term": "parity",
    "classification": "SPECIFIED",
    "station_id": "geom.stella",
    "station_n": 33,
    "tags": {
      "form": "3d-simplex",
      "move": "partition",
      "relation": "hamming-parity"
    }
  },
  {
    "id": "E15",
    "basis": "Minimal-16",
    "term": "step",
    "classification": "SPECIFIED",
    "station_id": "flip.tick",
    "station_n": 2,
    "tags": {
      "form": "involution",
      "move": "tick",
      "relation": "empty-full-exchange"
    }
  },
  {
    "id": "E16",
    "basis": "Minimal-16",
    "term": "handoff",
    "classification": "SPECIFIED",
    "station_id": "handoff.seed1",
    "station_n": 29,
    "tags": {
      "form": "state-image",
      "move": "handoff",
      "relation": "successor-continuation"
    }
  }
];

export const INTERPRETIVE_ASSUMPTIONS = [
  {
    "number": 1,
    "title": "Begin from stillness / empty ground",
    "station_id": "way.atom",
    "status": "MAPPED"
  },
  {
    "number": 2,
    "title": "A place holds empty or full (unallocated reads empty)",
    "station_id": "place.bit",
    "status": "MAPPED"
  },
  {
    "number": 3,
    "title": "One tick flips the least significant place",
    "station_id": "flip.tick",
    "status": "MAPPED"
  },
  {
    "number": 4,
    "title": "Full returning to empty counts as one at the next place (Carry)",
    "station_id": "carry.rule",
    "status": "MAPPED"
  },
  {
    "number": 5,
    "title": "Positive count 1w addresses every finite word w",
    "station_id": "word.1w",
    "status": "MAPPED"
  },
  {
    "number": 6,
    "title": "Fixed k-place windows recur every 2^k ticks",
    "station_id": "return.window",
    "status": "MAPPED"
  },
  {
    "number": 7,
    "title": "Three binary places read as 3 perpendicular spatial axes, tick as time",
    "station_id": "axes.ortho",
    "status": "MAPPED"
  },
  {
    "number": 8,
    "title": "Even and odd parity corners form two interlocking regular tetrahedra",
    "station_id": "geom.stella",
    "status": "MAPPED"
  },
  {
    "number": 9,
    "title": "Carry at tick 8 replaces the 8-corner cube by one center dot",
    "station_id": "dot.center",
    "status": "MAPPED"
  },
  {
    "number": 10,
    "title": "Saying is doing (open step: autonomous count-discovered self-handoff)",
    "station_id": "handoff.seed1",
    "status": "OPEN_STEP_3"
  },
  {
    "number": 11,
    "title": "Places can look at / branch on other places (Look)",
    "station_id": "look.read",
    "status": "MAPPED"
  },
  {
    "number": 12,
    "title": "Fair dovetailed scheduling across enumerated programs",
    "station_id": "lib.dovetail",
    "status": "MAPPED"
  },
  {
    "number": 13,
    "title": "Small-room convergence across independent traditions",
    "station_id": "gloss.dao42",
    "status": "MAPPED"
  },
  {
    "number": 14,
    "title": "Two-level discipline: science vs. art / ladida kept distinct",
    "station_id": "game.bead",
    "status": "MAPPED"
  }
];

export const GAMES_REGISTER = [
  {
    "name": "Rock–paper–scissors / jan-ken",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "turn.cycle",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Mushi-ken, kitsune-ken and tora-ken",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "turn.cycle",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Hon-ken / Nagasaki-ken",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "turn.cycle",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Slate “tick-tack-toe”",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "game.attractor",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Tic-tac-toe, flat and cubic",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "geom.octa",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Alcuin’s river crossing",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "look.read",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Tower of Hanoi, three pegs",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "carry.rule",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Omweso",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "carry.rule",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Tchoukaillon",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "carry.rule",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Stag hunt, Geometry’s numerical variant",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "game.attractor",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Matching pennies",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "game.attractor",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Shannon’s next-letter game",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "game.attractor",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Signaling game, urn version",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "game.attractor",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Iterated prisoner’s dilemma",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "game.attractor",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Go",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "look.read",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Chess",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "look.read",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Conway’s Life",
    "section": "Games with a rule or rulebook",
    "playable": true,
    "station_id": "look.read",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Lo Shu as a number puzzle",
    "section": "Project games, exercises and casts",
    "playable": true,
    "station_id": "geom.octa",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "SATOR / ROTAS as a reading exercise",
    "section": "Project games, exercises and casts",
    "playable": true,
    "station_id": "geom.octa",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Binary counting with seeds",
    "section": "Project games, exercises and casts",
    "playable": true,
    "station_id": "carry.rule",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Do–Re–Mi octave fold",
    "section": "Project games, exercises and casts",
    "playable": true,
    "station_id": "jazz.surprise",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "Way24 note trials",
    "section": "Project games, exercises and casts",
    "playable": true,
    "station_id": "jazz.surprise",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "I Ching cast, coins and yarrow",
    "section": "Project games, exercises and casts",
    "playable": true,
    "station_id": "gloss.divine",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "The research turn and handoff",
    "section": "Project games, exercises and casts",
    "playable": true,
    "station_id": "game.bead",
    "form": "rule-table",
    "move": "play-turn",
    "relation": "win-or-invariant"
  },
  {
    "name": "*Shoushiling*",
    "section": "Rules still to recover",
    "playable": false,
    "station_id": "game.attractor",
    "form": "rule-table",
    "move": "open-recovery",
    "relation": "win-or-invariant"
  },
  {
    "name": "Roman three-pebble game",
    "section": "Rules still to recover",
    "playable": false,
    "station_id": "geom.octa",
    "form": "rule-table",
    "move": "open-recovery",
    "relation": "win-or-invariant"
  },
  {
    "name": "“Always Blue”",
    "section": "Rules still to recover",
    "playable": false,
    "station_id": "game.attractor",
    "form": "rule-table",
    "move": "open-recovery",
    "relation": "win-or-invariant"
  },
  {
    "name": "Pythian Games",
    "section": "Rules still to recover",
    "playable": false,
    "station_id": "jazz.surprise",
    "form": "rule-table",
    "move": "open-recovery",
    "relation": "win-or-invariant"
  }
];

export const UNIVERSAL_THEOREMS = [
  {
    "theorem": "thm_carry_clear_set",
    "statement": "|- ( ( N - ( ( 2 ^ K ) - 1 ) ) + ( 2 ^ K ) ) = ( N + 1 )",
    "station_id": "carry.rule",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "lem_cubies_base",
    "statement": "|- cubies ( 0 ) = ( 3 ^ 0 )",
    "station_id": "geom.octa",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "lem_cubies_step",
    "statement": "|- ( cubies ( D ) = ( 3 ^ D ) -> cubies ( ( D + 1 ) ) = ( 3 ^ ( D + 1 ) ) )",
    "station_id": "geom.octa",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_cubies_all_d",
    "statement": "|- cubies ( D ) = ( 3 ^ D )",
    "station_id": "geom.octa",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "lem_stickers_base",
    "statement": "|- stickers ( ( 0 + 1 ) ) = ( ( 2 * ( 0 + 1 ) ) * ( 3 ^ 0 ) )",
    "station_id": "geom.octa",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "lem_stickers_step",
    "statement": "|- ( stickers ( ( D + 1 ) ) = ( ( 2 * ( D + 1 ) ) * ( 3 ^ D ) ) -> stickers ( ( ( D + 1 ) + 1 ) ) = ( ( 2 * ( ( D + 1 ) + 1 ) ) * ( 3 ^ ( D + 1 ) ) ) )",
    "station_id": "geom.octa",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_stickers_all_d",
    "statement": "|- stickers ( ( D + 1 ) ) = ( ( 2 * ( D + 1 ) ) * ( 3 ^ D ) )",
    "station_id": "geom.octa",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_spindle_fixed_all_d",
    "statement": "|- rot ( K , < 0 , 0 > ) = < 0 , 0 >",
    "station_id": "geom.octa",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "lem_sign_invol",
    "statement": "|- ( K * ( K * A ) ) = A",
    "station_id": "jazz.surprise",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_rot_half",
    "statement": "|- rot ( K , rot ( K , < U , V > ) ) = < ( - U ) , ( - V ) >",
    "station_id": "geom.stella",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_rot_order4",
    "statement": "|- rot ( K , rot ( K , rot ( K , rot ( K , < U , V > ) ) ) ) = < U , V >",
    "station_id": "geom.stella",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_rot_inverse",
    "statement": "|- rot ( ( - K ) , rot ( K , < U , V > ) ) = < U , V >",
    "station_id": "geom.stella",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_parity_quarter_swap_all_d",
    "statement": "|- ( ( ( - ( K * V ) ) * ( K * U ) ) * C ) = ( - ( ( U * V ) * C ) )",
    "station_id": "geom.stella",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_parity_half_preserve_all_d",
    "statement": "|- ( ( ( - U ) * ( - V ) ) * C ) = ( ( U * V ) * C )",
    "station_id": "geom.stella",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_contract_expand_id_all_d",
    "statement": "|- pos1 ( contract ( expand ( S ) ) , U ) = pos1 ( S , U )",
    "station_id": "dot.center",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_guard_implies_lossless_all_d",
    "statement": "|- pos ( expand ( contract ( S ) ) , < U , W > ) = pos ( S , < U , W > )",
    "station_id": "dot.center",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_active_top_turn_displaces_equator",
    "statement": "|- snd ( rot ( K , < 1 , 0 > ) ) = K",
    "station_id": "dot.center",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_barrington_gray_commutator",
    "statement": "|- grayStep ( G , H ) = comm ( G , H )",
    "station_id": "jazz.surprise",
    "engine": "Metamath (Python + Node)"
  },
  {
    "theorem": "thm_commutator_inverse_all_k",
    "statement": "|- inv ( comm ( G , H ) ) = comm ( H , G )",
    "station_id": "jazz.surprise",
    "engine": "Metamath (Python + Node)"
  }
];

// ── Indexes, DAG Lineage, Transitive Postulates & Study-Station Crosswalk ──

export const STATION_BY_ID = new Map(DICTIONARY_STATIONS.map(s => [s.id, s]));
export const POSTULATE_BY_ID = new Map(DICTIONARY_POSTULATES.map(p => [p.id, p]));
export const ROSETTA_BY_ID = new Map(ROSETTA_ENTRIES.map(r => [r.id.toLowerCase(), r]));

export const ROSETTA_BY_STATION = new Map();
for (const r of ROSETTA_ENTRIES) {
  let list = ROSETTA_BY_STATION.get(r.station_id);
  if (!list) {
    list = [];
    ROSETTA_BY_STATION.set(r.station_id, list);
  }
  list.push(r);
}

export const CHILDREN_BY_STATION = new Map(DICTIONARY_STATIONS.map(s => [s.id, []]));
for (const s of DICTIONARY_STATIONS) {
  for (const depId of s.deps || []) {
    CHILDREN_BY_STATION.get(depId)?.push(s.id);
  }
}

const ancestorCache = new Map();
export function transitiveAncestors(stationId) {
  if (ancestorCache.has(stationId)) return ancestorCache.get(stationId);
  const visited = new Set();
  const stack = [...(STATION_BY_ID.get(stationId)?.deps || [])];
  while (stack.length) {
    const cur = stack.pop();
    if (visited.has(cur)) continue;
    visited.add(cur);
    const st = STATION_BY_ID.get(cur);
    if (st?.deps) {
      for (const d of st.deps) stack.push(d);
    }
  }
  ancestorCache.set(stationId, visited);
  return visited;
}

const postulateCache = new Map();
export function transitivePostulates(stationId) {
  if (postulateCache.has(stationId)) return postulateCache.get(stationId);
  const st = STATION_BY_ID.get(stationId);
  if (!st) return [];
  const found = new Set(st.outside || []);
  for (const ancId of transitiveAncestors(stationId)) {
    const anc = STATION_BY_ID.get(ancId);
    if (anc?.outside) {
      for (const p of anc.outside) found.add(p);
    }
  }
  const ordered = DICTIONARY_POSTULATES.filter(p => found.has(p.id)).map(p => p.id);
  postulateCache.set(stationId, ordered);
  return ordered;
}

// Resolve every station (0..71) to a real, verified Dao study ID.
const STATION_TO_STUDY_OVERRIDES = {
  'gloss.dao42': 'flip-carry-edges',
  'return.wish': 'flip-carry-edges',
  'song.halle3': 'shi-sticks-harp',
  'eq.waist': 'eight-fill-and-empty',
  'rubik.body27': 'rubik-carry-return',
  'rubik.ruler42': 'rubik-carry-return',
  'hyper.breath': 'hyper-jazz-rubik',
  'hyper.barrington': 'hyper-jazz-rubik',
  'ladder.punnett': 'glyph-to-network',
  'key.doremi': 'relation-sky-earth-wheel',
  'tax.triad': 'glyph-die-six',
  'gate.two_witness': 'formal-dictionary-zigzag',
};

export function studyForStation(stationOrId) {
  const s = typeof stationOrId === 'string' ? STATION_BY_ID.get(stationOrId) : stationOrId;
  if (!s) return 'formal-dictionary-zigzag';
  if (STATION_TO_STUDY_OVERRIDES[s.id]) return STATION_TO_STUDY_OVERRIDES[s.id];
  const m = typeof s.witness === 'string' ? s.witness.match(/\/dao\/([a-z0-9-]+)\//) : null;
  return m ? m[1] : 'formal-dictionary-zigzag';
}

// Explicit mapping for Dao figures -> primary Formal Dictionary station IDs.
const EXPLICIT_STUDY_STATIONS = {
  'formal-dictionary-zigzag': ['way.atom', 'carry.rule', 'gate.two_witness', 'gloss.align'],
  'rubik-carry-return': ['rubik.body27', 'rubik.ruler42', 'geom.stella', 'carry.rule'],
  'hyper-jazz-rubik': ['hyper.breath', 'hyper.barrington', 'rubik.body27', 'axes.ortho'],
  'glyph-die-six': ['word.1w', 'ladida.laia', 'tax.triad', 'geom.cube'],
  'glyph-to-network': ['ladder.punnett', 'geom.cube', 'look.read', 'neuro.kautz'],
  'leap-across': ['way.atom', 'carry.rule', 'lib.carryInc', 'wall.blind207'],
  'ichthys-wheel': ['geom.cube', 'geom.stella', 'turn.cycle'],
  'flip-carry-edges': ['carry.rule', 'gloss.dao42', 'turn.cycle'],
  'tiny-kernel': ['place.bit', 'flip.tick', 'dot.cell'],
  'tiny-kernel-dots': ['place.bit', 'dot.cell', 'flip.tick'],
  'face-turn': ['turn.cycle', 'flip.tick'],
  'eight-turns': ['return.window', 'carry.rule'],
  'nested-eight': ['return.window', 'dot.center', 'carry.rule'],
  'third-turn': ['return.window', 'carry.rule', 'word.1w'],
  'sphere-return': ['word.1w', 'return.window', 'gloss.euclid'],
  'two-registers': ['look.read', 'dot.vm'],
  'verse-program': ['dot.vm', 'gloss.dao42', 'carry.rule'],
  'carry-center': ['dot.center', 'carry.rule', 'geom.cube'],
  'seven-space-eight-turns': ['dot.center', 'carry.rule', 'geom.cube'],
  'one-dot-on-carry': ['dot.center', 'carry.rule'],
  'one-clock-carry-spheres': ['carry.rule', 'return.window', 'gloss.euclid'],
  'carry-one-corner': ['carry.rule', 'geom.cube'],
  'carry-driven-tips': ['carry.rule', 'geom.stella'],
  'stellation-height': ['geom.stella', 'geom.octa'],
  'four-bit-sections': ['hyper.breath', 'geom.stella'],
  'double-tetrahedron-whole-turn': ['geom.stella', 'carry.rule'],
  'word-writes-itself': ['way.sk24', 'word.1w', 'reduce.way43'],
  'every-flip-branches': ['lib.dovetail', 'word.1w', 'open.fork'],
  'returning-branch': ['lib.pair', 'lib.readerWay', 'return.window'],
  'compact-assembler': ['dot.vm', 'lib.assemble'],
  'dots-compile': ['lib.parsePair', 'dot.vm'],
  'ricochet': ['game.attractor', 'flip.tick'],
  'common-vertex': ['lib.treeEq', 'geom.stella'],
  'three-becomes-one': ['lib.three', 'carry.rule'],
  'outer-cube-inner-octahedron': ['geom.octa', 'geom.cube', 'geom.stella'],
  'common-tip-inverse': ['geom.stella', 'flip.tick'],
  'nested-spheres-carry': ['carry.rule', 'word.1w', 'gloss.dao42'],
  'cross-meets-pyramids': ['geom.octa', 'geom.stella'],
  'cross-spheres': ['geom.octa', 'gloss.euclid'],
  'six-vs-eight': ['geom.octa', 'geom.cube', 'room.small'],
  'smush-stella': ['geom.stella', 'geom.octa'],
  'simplex-in-cube': ['geom.stella', 'geom.cube'],
  'pure-math-3d-time': ['axes.ortho', 'geom.cube'],
  'dual-tetrahedra': ['geom.stella', 'dot.vm', 'look.read'],
  'shapes-1-tetra': ['dot.vm', 'geom.stella', 'look.read'],
  'shapes-2-bottleneck': ['handoff.seed1', 'dot.vm'],
  'shapes-3-relay': ['handoff.seed2', 'handoff.seed1'],
  'bottlenecks': ['handoff.seed1', 'wall.blind207'],
  'seed-handoff': ['lib.stepWay', 'lib.seed0', 'handoff.seed1'],
  'handoff-only': ['handoff.seed1', 'game.bartleby'],
  'one-two-three-link': ['lib.one', 'lib.two', 'lib.three'],
  'honest-cube-3d': ['geom.cube', 'axes.ortho'],
  'honest-cube-pillars': ['geom.cube', 'lad.rgb'],
  'honest-cube-star': ['gloss.align', 'geom.stella', 'geom.cube'],
  'fastest-circle': ['turn.cycle', 'gloss.euclid'],
  'hoop-vs-ball': ['gloss.euclid', 'axes.ortho'],
  'hilbert-space-vs-3d': ['wall.hilbert', 'lad.hilbert'],
  'sphere-formation-3d': ['gloss.euclid', 'turn.cycle'],
  'sphere-formation-3d-clean': ['gloss.euclid', 'turn.cycle'],
  'outward-pathhome-3d': ['lad.mitosis', 'return.window'],
  'lightning-vs-carry': ['geom.thuemorse', 'carry.rule'],
  'rgb-hsl-pillar': ['lad.rgb', 'geom.cube'],
  'tilted-grayscale-pillar': ['lad.rgb', 'gloss.align'],
  'top-down-color-wheel': ['lad.rgb', 'gloss.align'],
  'untilt-rgb-cube': ['lad.rgb', 'geom.cube'],
  'bcc-1-sampling': ['lad.bcc', 'geom.cube'],
  'bcc-real-voxels': ['lad.bcc', 'geom.cube'],
  'bcc-2-clear': ['lad.bcc', 'geom.octa'],
  'bcc-2-meshing': ['lad.bcc', 'geom.octa'],
  'bcc-3-multigrid': ['lad.bcc', 'dot.center'],
  'bcc-multigrid-prolongation': ['lad.bcc', 'dot.center'],
  'mc33-decider': ['geom.cube', 'lad.bcc'],
  'dual-contouring': ['geom.cube', 'lad.bcc'],
  'bypass-1-silicon': ['neuro.kautz', 'carry.rule'],
  'bypass-2-adaptive': ['neuro.kautz', 'look.read'],
  'rosetta-double-blind': ['open.relay', 'gate.two_witness'],
  'rosetta-minimal-10': ['open.fork', 'reduce.way43', 'way.atom'],
  'rosetta-minimal-16': ['dot.vm', 'word.1w', 'carry.rule'],
  'ase-qi': ['gloss.divine', 'carry.rule', 'word.1w'],
  'iching-unified-perspective': ['gloss.divine', 'geom.stella', 'geom.cube'],
  'xiantian-circle-square': ['gloss.divine', 'return.window', 'carry.rule'],
  'i-ching-64': ['gloss.divine', 'word.1w'],
  'king-wen-six-dots': ['gloss.divine', 'place.bit'],
  'king-wen-nested-spheres': ['gloss.divine', 'return.window'],
  'king-wen-pairs': ['gloss.divine', 'flip.tick'],
  'king-wen-pairs-3d': ['gloss.divine', 'geom.stella'],
  'hexagram-projection': ['gloss.divine', 'gloss.align'],
  'return-waxing-waning': ['return.window', 'turn.cycle'],
  'decrease-increase-crowley': ['flip.tick', 'gloss.divine'],
  'ankh-and-carry-loop': ['meta.nooutside', 'carry.rule'],
  'six-eras-of-curve': ['gloss.archim', 'ladida.laia'],
  'simple-delta-sigma-partial': ['ladida.laia', 'turn.cycle'],
  'delta-sigma-partial': ['ladida.laia', 'carry.rule'],
  'sigma-sum-shape': ['ladida.laia', 'carry.rule'],
  'unified-dome-three-symbols': ['ladida.laia', 'gloss.euclid'],
  'regge-paper-dome': ['wall.regge', 'lad.regge'],
  'four-dials-machine': ['lad.pauli', 'return.window'],
  'tuple-precedents-rosetta': ['lad.higgs', 'tax.triad'],
  'connes-five-letters': ['lad.hilbert', 'lad.dirac'],
  'what-is-d-chain': ['lad.dirac', 'lad.hilbert'],
  'rosary-spectral-carry': ['game.bead', 'carry.rule'],
  'five-counting-machines': ['wall.shells', 'carry.rule'],
  'wampum-binary-belt': ['word.1w', 'place.bit'],
  'inca-khipu-tree': ['carry.rule', 'gloss.archim'],
  'inca-yupana-khipu': ['carry.rule', 'gloss.archim'],
  'cortical-carry-laugh': ['neuro.kautz', 'jazz.surprise'],
  'spiking-neuron-carry': ['neuro.kautz', 'carry.rule'],
  'laugh-and-goosebumps': ['jazz.surprise', 'carry.rule'],
  'mra-neural-laugh': ['jazz.surprise', 'neuro.kautz'],
  'mra-goosebumps-shell': ['jazz.surprise', 'gloss.euclid'],
  'spatial-tensor-ux': ['ladder.punnett', 'neuro.kautz'],
  'shi-sticks-harp': ['song.halle3', 'key.doremi'],
  'shi-mikado-sticks': ['gloss.divine', 'look.read'],
  'shi-mod4-loom': ['return.window', 'ladder.punnett'],
  'plexus-vector-loom': ['ladder.punnett', 'axes.ortho'],
  'plexus-atrium-prism': ['ladder.punnett', 'geom.cube'],
  'plexus-rank1-pinch': ['eq.waist', 'ladder.punnett'],
  'plexus-horizon-saddle': ['eq.waist', 'axes.ortho'],
  'eight-fill-and-empty': ['eq.waist', 'turn.cycle'],
  'zen-eight-pure-bolt': ['eq.waist', 'turn.cycle'],
  'evoked-eight-pathhome': ['eq.waist', 'return.window'],
  'evoked-earned-carry-cubes': ['carry.rule', 'geom.cube', 'hyper.breath'],
  'rps-bevel-gears': ['jazz.surprise', 'turn.cycle', 'geom.stella'],
  'rps-spur-gears': ['jazz.surprise', 'turn.cycle'],
  'free-will-spin-101': ['lad.hilbert', 'axes.ortho'],
  'free-will-peres-33': ['lad.hilbert', 'look.read', 'axes.ortho'],
  'free-will-twin-lightcones': ['lad.dirac', 'eq.waist'],
  'rosetta-tip-to-tip': ['room.small', 'geom.stella'],
  'rosetta-stella-36': ['room.small', 'geom.stella'],
  'rosetta-lightcone-36': ['room.small', 'eq.waist'],
  'rosetta-nested-36': ['room.small', 'open.relay'],
  'relation-eigen-3d': ['tax.triad', 'axes.ortho'],
  'relation-sky-earth-wheel': ['song.abc33', 'key.doremi'],
  'ladder-bcc-isotropy': ['lad.bcc', 'geom.cube'],
  'ladder-unitary-dirac': ['lad.hilbert', 'lad.dirac'],
  'ladder-pauli-shells': ['lad.pauli', 'wall.shells'],
  'ladder-higgs-gauge': ['lad.higgs', 'lad.dirac'],
  'ladder-hamming-mitosis': ['lad.mitosis', 'handoff.seed1'],
  'ladder-regge-bcc-gravity': ['lad.regge', 'wall.regge'],
  'angkor-wat-mandala-build': ['room.small', 'axes.ortho', 'geom.octa'],
  'angkor-wat-function-layers': ['room.small', 'geom.octa'],
  'angkor-wat-quarries-and-barays': ['room.small', 'carry.rule'],
  'angkor-wat-corbel-and-sand-mechanics': ['room.small', 'wall.regge'],
  'stonehenge-aubrey-carry': ['return.window', 'axes.ortho'],
  'jantar-mantar-jai-prakash': ['axes.ortho', 'gloss.euclid'],
  'mayan-yuga-nested-spheres': ['gloss.archim', 'return.window', 'carry.rule'],
  'axis-mundi-nut-ouroboros-55': ['turn.cycle', 'gloss.euclid', 'room.small'],
  'cosmic-turtle-kurma-luoshu': ['geom.octa', 'gloss.divine'],
  'meru-babel-tree-galileo-axis': ['axes.ortho', 'carry.rule'],
  'su-song-huygens-escapement': ['flip.tick', 'turn.cycle'],
  'antikythera-mechanism-3d': ['return.window', 'carry.rule', 'gloss.archim'],
  'babbage-difference-anticipation': ['carry.rule', 'lib.carryInc', 'dot.vm'],
  'jacquard-programmable-loom': ['word.1w', 'dot.vm', 'look.read'],
};

// Reverse witness map from frozen v1 stations so every witnessed Dao ID automatically links back.
const WITNESS_STUDY_MAP = new Map();
for (const s of DICTIONARY_STATIONS) {
  const sid = studyForStation(s);
  if (!WITNESS_STUDY_MAP.has(sid)) WITNESS_STUDY_MAP.set(sid, []);
  WITNESS_STUDY_MAP.get(sid).push(s.id);
}

const studyStationCache = new Map();

export function stationsForStudy(study, info = null) {
  if (!study) return [DICTIONARY_STATIONS[0]];
  const id = typeof study === 'string' ? study : study.id;
  if (studyStationCache.has(id)) return studyStationCache.get(id);

  const picked = [];
  const add = stId => {
    if (STATION_BY_ID.has(stId) && !picked.includes(stId)) picked.push(stId);
  };

  if (EXPLICIT_STUDY_STATIONS[id]) {
    for (const stId of EXPLICIT_STUDY_STATIONS[id]) add(stId);
  }
  if (WITNESS_STUDY_MAP.has(id)) {
    for (const stId of WITNESS_STUDY_MAP.get(id)) add(stId);
  }

  if (!picked.length) {
    const title = typeof study === 'object' ? (study.title || '') : '';
    const group = typeof study === 'object' ? (study.group || '') : '';
    const details = typeof study === 'object' ? (study.details || '') : '';
    const hay = (id + ' ' + title + ' ' + group + ' ' + details).toLowerCase();

    if (/chapter-42|dao-42|verse|ten-thousand/.test(hay)) add('gloss.dao42');
    if (/zero-to-one|open-circle|empty|nothing/.test(hay)) add('open.zero');
    if (/original-fill|flip|tick/.test(hay)) add('flip.tick');
    if (/stella|tetra|pyramid|simplex/.test(hay)) add('geom.stella');
    if (/octahedr|six-vs-eight|cross/.test(hay)) add('geom.octa');
    if (/bcc|multigrid|voxel/.test(hay)) add('lad.bcc');
    if (/rgb|color|grayscale/.test(hay)) add('lad.rgb');
    if (/lightning|vortex|plasma|spout|eight-fill|zen-eight|lemniscate/.test(hay)) add('eq.waist');
    if (/handoff|seed|relay/.test(hay)) add('handoff.seed1');
    if (/compiler|assembler|register|minsky/.test(hay)) add('dot.vm');
    if (/king-wen|hexagram|ching|yijing|xiantian/.test(hay)) add('gloss.divine');
    if (/sphere|ball|circle/.test(hay)) add('gloss.euclid');
    if (/cube|corner|square/.test(hay)) add('geom.cube');
    if (/neuron|cortical|laugh|frisson/.test(hay)) add('neuro.kautz');
    if (/harp|loom|string|punnett/.test(hay)) add('ladder.punnett');

    const mask = info?.mask ?? 0;
    if (mask & 32) add('dot.vm');
    if (mask & 16) add('eq.waist');
    if (mask & 8) add('geom.octa');
    if (mask & 2) add('geom.stella');
    if (mask & 4) add('flip.tick');
    if (mask & 1) add('carry.rule');
    if (!picked.length) add('way.atom');
  }

  const result = picked.slice(0, 4).map(stId => STATION_BY_ID.get(stId)).filter(Boolean);
  studyStationCache.set(id, result);
  return result;
}

export function dictionarySearchTextForStudy(study, info = null) {
  const stations = stationsForStudy(study, info);
  const parts = [];
  for (const s of stations) {
    parts.push(
      '#' + s.n,
      'station ' + s.n,
      s.id,
      s.head,
      s.kind,
      s.level,
      s.formula || '',
      ...(s.outside || []),
    );
    const ros = ROSETTA_BY_STATION.get(s.id);
    if (ros) {
      for (const r of ros) {
        parts.push(r.id, r.term);
      }
    }
  }
  return parts.join(' ').toLowerCase();
}

// Direct query match for #library-readout pill when user types a station ID, #n, headword, or Rosetta ID.
export function matchDictionaryQuery(rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return null;

  const ros = ROSETTA_BY_ID.get(q);
  if (ros) {
    const station = STATION_BY_ID.get(ros.station_id) || DICTIONARY_STATIONS[0];
    return { kind: 'rosetta', rosetta: ros, station };
  }

  const numMatch = q.match(/^#?(\d{1,2})$/);
  if (numMatch) {
    const idx = Number(numMatch[1]);
    if (idx >= 0 && idx < DICTIONARY_STATIONS.length) {
      return { kind: 'station', station: DICTIONARY_STATIONS[idx] };
    }
  }

  for (const s of DICTIONARY_STATIONS) {
    if (s.id.toLowerCase() === q || s.head.toLowerCase() === q) {
      return { kind: 'station', station: s };
    }
  }
  if (q.length >= 3) {
    for (const s of DICTIONARY_STATIONS) {
      if (s.id.toLowerCase().includes(q) || s.head.toLowerCase().includes(q)) {
        return { kind: 'station', station: s };
      }
    }
    for (const r of ROSETTA_ENTRIES) {
      if (r.id.toLowerCase() === q || r.term.toLowerCase() === q) {
        return { kind: 'rosetta', rosetta: r, station: STATION_BY_ID.get(r.station_id) || DICTIONARY_STATIONS[0] };
      }
    }
  }
  return null;
}

// ── Shared Palette & Math Helpers ──

const PAL = {
  blue: '#518bdc',
  gold: '#d89a43',
  carryGold: '#e4aa71',
  jade: '#58a882',
  coral: '#d46a6a',
  violet: '#9673d4',
  cyan: '#38bdf8',
  pink: '#e879a8',
  ivory: '#f4f5f1',
};
const gray = alpha => 'rgba(127,127,127,' + alpha.toFixed(3) + ')';
const ease = u => {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
};
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

// ── Study 1: formal-dictionary-zigzag (Formal Dictionary · 64 Stations, period: 64) ──

const TIP_TET = [[0, 0, 0]].concat([0, 1, 2].map(i => {
  const ang = Math.PI / 2 + (i * 2 * Math.PI) / 3;
  return [Math.cos(ang) / Math.sqrt(3), Math.sqrt(2 / 3), Math.sin(ang) / Math.sqrt(3)];
}));

const FROZEN_64 = DICTIONARY_STATIONS.slice(0, 64);

function carryDepth4(n) {
  if (n <= 0) return 0;
  let d = 0, m = n;
  while (m % 4 === 0 && d < 3) {
    d++;
    m /= 4;
  }
  return d;
}

function zigzagWorldToStage(p) {
  // Center the 64-station (-2)^k tetrahedral constellation cleanly inside [-0.88, +0.88]^3.
  const sc = 0.215;
  return [p[0] * sc, (p[1] - 1.05) * sc, (p[2] - 0.35) * sc];
}

const ZIGZAG_STAGE_POS = FROZEN_64.map(s => zigzagWorldToStage(s.pos));

function stationColor(s) {
  if (s.kind === 'WALL') return PAL.coral;
  if (s.kind === 'LADIDA') return PAL.pink;
  if (s.level === 'art') return s.kind === 'TURN_PROTOCOL' ? PAL.gold : PAL.cyan;
  if (s.n >= 32 && s.n <= 47) return (s.outside && s.outside.length) ? PAL.violet : PAL.blue;
  if (s.n >= 16 && s.n <= 31) return PAL.jade;
  const d = s.d4 || [0, 0, 0];
  let top = -1;
  for (let k = 0; k < 3; k++) if (d[k]) top = k;
  return top % 2 === 1 ? PAL.gold : PAL.blue;
}

function drawFormalDictionaryZigzag(a) {
  const period = 64;
  const n = ((a.turn % period) + period) % period;
  const nextN = (n + 1) % period;
  const col = c => (a.flag('color') ? c : null);
  const cur = FROZEN_64[n];
  const ancestors = transitiveAncestors(cur.id);
  const directDeps = new Set(cur.deps || []);

  // Tetrahedral scale frames at +1, -2, +4 around the shared (0,0,0) tip
  const drawTetFrame = (base, scaleFactor, shade, lw) => {
    const corners = TIP_TET.map(v => zigzagWorldToStage([
      base[0] + v[0] * scaleFactor,
      base[1] + v[1] * scaleFactor,
      base[2] + v[2] * scaleFactor,
    ]));
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) a.line(corners[i], corners[j], shade, lw);
    }
  };
  drawTetFrame([0, 0, 0], 1, gray(0.20), 0.75);
  drawTetFrame([0, 0, 0], -2, gray(0.15), 0.7);
  drawTetFrame([0, 0, 0], 4, gray(0.12), 0.7);

  if (a.flag('trails')) {
    const d = cur.d4;
    const localBase = [
      -2 * TIP_TET[d[1]][0] + 4 * TIP_TET[d[2]][0],
      -2 * TIP_TET[d[1]][1] + 4 * TIP_TET[d[2]][1],
      -2 * TIP_TET[d[1]][2] + 4 * TIP_TET[d[2]][2],
    ];
    drawTetFrame(localBase, 1, gray(0.36), 0.95);
  }

  // Faint full 64-station zigzag skeleton + vivid active prefix 0..n
  for (let i = 0; i < 63; i++) {
    const visited = i < n;
    if (!visited && !a.flag('trails')) continue;
    const d4 = carryDepth4(i + 1);
    const recent = i >= n - 6 && i < n;
    let stroke = gray(visited ? 0.28 : 0.10);
    let lw = visited ? 0.95 : 0.55;
    if (visited) {
      if (d4 >= 2) { stroke = col(PAL.jade); lw = recent ? 2.5 : 1.7; }
      else if (d4 === 1) { stroke = col(PAL.carryGold); lw = recent ? 2.1 : 1.35; }
      else if (recent) { stroke = gray(0.68); lw = 1.3; }
    }
    a.line(ZIGZAG_STAGE_POS[i], ZIGZAG_STAGE_POS[i + 1], stroke, lw);
  }

  // Animated Jazz Carry whip toward next station
  const nextD4 = carryDepth4(n + 1);
  const hold = nextD4 >= 2 ? 0.44 : nextD4 === 1 ? 0.36 : 0.26;
  const whip = ease((a.phase - hold) / (1 - hold));
  const headPos = n === 63
    ? mix3(ZIGZAG_STAGE_POS[63], ZIGZAG_STAGE_POS[0], whip)
    : mix3(ZIGZAG_STAGE_POS[n], ZIGZAG_STAGE_POS[nextN], whip);
  if (whip > 0.01) {
    const whipCol = nextD4 >= 2 ? col(PAL.jade) : nextD4 === 1 ? col(PAL.carryGold) : col(PAL.ivory);
    a.line(ZIGZAG_STAGE_POS[n], headPos, whipCol, nextD4 >= 1 ? 2.7 : 1.7);
  }

  // Directed dependency lineage arcs (transitive lineage faint + direct parents vivid with arrowheads)
  if (a.flag('trails')) {
    for (const s of FROZEN_64) {
      if (s.n > n) continue;
      const isActive = s.n === n;
      const inLineage = isActive || ancestors.has(s.id);
      if (!inLineage) continue;
      for (const depId of s.deps || []) {
        const dep = STATION_BY_ID.get(depId);
        if (!dep || dep.n >= 64) continue;
        const pFrom = ZIGZAG_STAGE_POS[dep.n];
        const pTo = ZIGZAG_STAGE_POS[s.n];
        const mid = mix3(pFrom, pTo, 0.5);
        const bow = [mid[0] * 0.86, mid[1] + 0.06, mid[2] * 0.86];
        const arcCol = isActive
          ? col(cur.level === 'art' ? PAL.cyan : PAL.violet)
          : gray(0.24);
        const lw = isActive ? 1.55 : 0.85;
        a.line(pFrom, bow, arcCol, lw);
        a.line(bow, pTo, arcCol, lw);
        if (isActive) {
          // Directed arrowhead near target station
          const tipPt = mix3(bow, pTo, 0.82);
          const backPt = mix3(bow, pTo, 0.66);
          const wing = [backPt[0] + 0.018, backPt[1] + 0.018, backPt[2]];
          const wing2 = [backPt[0] - 0.018, backPt[1] - 0.014, backPt[2]];
          a.line(wing, tipPt, arcCol, 1.35);
          a.line(wing2, tipPt, arcCol, 1.35);
        }
      }
    }
  }

  // All 64 station nodes: Rule-0 science (solid/wall-ring) vs art (ringed reading/ladida/protocol)
  for (let i = 0; i < 64; i++) {
    const s = FROZEN_64[i];
    const p = ZIGZAG_STAGE_POS[i];
    const isCur = i === n;
    const isDirectDep = directDeps.has(s.id);
    const isAnc = ancestors.has(s.id);
    const visited = i <= n;
    const baseCol = stationColor(s);

    if (!visited && !a.flag('trails')) continue;

    const r = isCur ? 5.6 : isDirectDep ? 4.2 : isAnc ? 3.2 : visited ? (i % 4 === 0 ? 3.0 : 2.3) : 1.5;
    const nodeCol = visited ? col(baseCol) : gray(0.22);
    const filled = s.kind !== 'WALL' && (s.level === 'science' || isCur);
    a.dot(p, r, nodeCol, filled);

    // Rule-0 art stations get an outer seam/reading ring; active station gets glowing double halo
    if (visited && s.level === 'art' && !isCur) {
      a.ring(p, 0.024, col(baseCol), 0.9);
    }
    if (isDirectDep) {
      a.ring(p, 0.036, col(PAL.violet), 1.15);
    }
    if (isCur) {
      a.ring(p, 0.052, col(cur.level === 'art' ? PAL.cyan : PAL.gold), 1.6);
      a.ring(p, 0.082, gray(0.36), 0.9);
    }

    if (isCur || isDirectDep || (i % 16 === 0 && visited)) {
      a.label([p[0], p[1] + (isCur ? 0.075 : 0.052), p[2]], '#' + s.n + ' ' + s.head);
    }
  }

  if (whip > 0.02) {
    a.dot(headPos, 4.2, col(PAL.ivory), true);
  }

  a.caption(`[#${cur.n} · ${cur.id}] ${cur.head} — ${cur.plain} (${cur.formula})`);
}

function clickFormalDictionaryZigzag({ x, y, turn, projectPoint }) {
  let best = null;
  let bestZ = -Infinity;
  for (let i = 0; i < 64; i++) {
    const [px, py, pz] = projectPoint(ZIGZAG_STAGE_POS[i]);
    if (Math.hypot(x - px, y - py) <= 20 && pz >= bestZ) {
      best = FROZEN_64[i];
      bestZ = pz;
    }
  }
  const target = best || FROZEN_64[((turn % 64) + 64) % 64];
  if (best && typeof location !== 'undefined') {
    location.assign('/dao/dictionary/?station=' + encodeURIComponent(target.id));
    return true;
  }
  return false;
}

// ── Study 2: rubik-carry-return (Rubik Carry · 42 × 64 Return, period: 64) ──

const RUBIK_FACES = [
  { name: '+X', code: 'R', u: [1, 0, 0], col: PAL.coral },
  { name: '+Y', code: 'U', u: [0, 1, 0], col: PAL.ivory },
  { name: '+Z', code: 'F', u: [0, 0, 1], col: PAL.jade },
  { name: '−X', code: 'L', u: [-1, 0, 0], col: PAL.gold },
  { name: '−Y', code: 'D', u: [0, -1, 0], col: '#e5c453' },
  { name: '−Z', code: 'B', u: [0, 0, -1], col: PAL.blue },
];

function ctzInt(t) {
  if (t <= 0) return 0;
  let c = 0, m = t;
  while ((m & 1) === 0) {
    c++;
    m >>= 1;
  }
  return c;
}

function rotAxisAngle(v, u, theta) {
  const ct = Math.cos(theta), st = Math.sin(theta);
  const par = dot3(v, u);
  const cr = cross3(v, u); // v x u gives CW 90° around outward normal u at theta = pi/2
  return [
    v[0] * ct + u[0] * par * (1 - ct) + cr[0] * st,
    v[1] * ct + u[1] * par * (1 - ct) + cr[1] * st,
    v[2] * ct + u[2] * par * (1 - ct) + cr[2] * st,
  ];
}

function rotVec90Int(v, u) {
  const par = dot3(v, u);
  const cr = cross3(v, u);
  return [par * u[0] + cr[0], par * u[1] + cr[1], par * u[2] + cr[2]];
}

function faceColorForNormal(nrm) {
  if (nrm[0] === 1) return PAL.coral;
  if (nrm[0] === -1) return PAL.gold;
  if (nrm[1] === 1) return PAL.ivory;
  if (nrm[1] === -1) return '#e5c453';
  if (nrm[2] === 1) return PAL.jade;
  return PAL.blue;
}

// Precompute all 65 discrete states (ticks 0..64) of the 3x3x3 carry-ruler drive.
const RUBIK_STATES_64 = (() => {
  const cubies0 = [];
  const stickers0 = [];
  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      for (const z of [-1, 0, 1]) {
        const norm1 = Math.abs(x) + Math.abs(y) + Math.abs(z);
        const homeParity = norm1 === 3 ? x * y * z : 0;
        cubies0.push({ home: [x, y, z], pos: [x, y, z], norm1, homeParity });
        for (const nrm of [[x, 0, 0], [0, y, 0], [0, 0, z]]) {
          if (nrm[0] === 0 && nrm[1] === 0 && nrm[2] === 0) continue;
          stickers0.push({
            homePos: [x, y, z],
            homeNormal: nrm,
            pos: [x, y, z],
            normal: nrm,
            col: faceColorForNormal(nrm),
          });
        }
      }
    }
  }
  const states = [{ cubies: cubies0, stickers: stickers0 }];
  for (let t = 1; t <= 64; t++) {
    const prev = states[t - 1];
    const f = RUBIK_FACES[Math.min(ctzInt(t), 5)];
    const nextCubies = prev.cubies.map(c => ({
      ...c,
      pos: dot3(c.pos, f.u) === 1 ? rotVec90Int(c.pos, f.u) : c.pos.slice(),
    }));
    const nextStickers = prev.stickers.map(s => ({
      ...s,
      pos: dot3(s.pos, f.u) === 1 ? rotVec90Int(s.pos, f.u) : s.pos.slice(),
      normal: dot3(s.pos, f.u) === 1 ? rotVec90Int(s.normal, f.u) : s.normal.slice(),
    }));
    states.push({ cubies: nextCubies, stickers: nextStickers });
  }
  return states;
})();

const OCTA_EDGES = [
  [[1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, -1, 0]], [[1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, -1]],
  [[-1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, -1]],
  [[0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, -1]], [[0, -1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]],
];

function drawRubikCarryReturn(a) {
  const period = 64;
  const turn = ((a.turn % period) + period) % period;
  const st = RUBIK_STATES_64[turn];
  const tickNext = turn + 1;
  const depth = ctzInt(tickNext);
  const activeFace = RUBIK_FACES[Math.min(depth, 5)];
  const theta = ease((a.phase - 0.18) / 0.74) * (Math.PI / 2);
  const col = c => (a.flag('color') ? c : null);
  const sc = 0.40;
  const toStage = p => [p[0] * sc, p[1] * sc, p[2] * sc];

  // 1) Fixed Way core (0,0,0) + 6 immovable octahedron axles
  a.dot([0, 0, 0], 4.8, col(PAL.gold), true);
  a.ring([0, 0, 0], 0.045, col(PAL.gold), 1.2);
  for (const f of RUBIK_FACES) {
    a.line([0, 0, 0], toStage(f.u), f === activeFace ? col(PAL.carryGold) : gray(0.28), f === activeFace ? 1.8 : 0.9);
  }
  if (a.flag('trails')) {
    for (const [p, q] of OCTA_EDGES) {
      a.line(toStage(p), toStage(q), gray(0.20), 0.75);
    }
  }

  // 2) 8 Parity-Tetrahedron Corner Cubies (blue T_even vs gold T_odd, ringed when swapped!)
  let swappedCorners = 0;
  for (const c of st.cubies) {
    if (c.norm1 !== 3) continue;
    const inLayer = dot3(c.pos, activeFace.u) === 1;
    const animPos = inLayer && theta > 0 ? rotAxisAngle(c.pos, activeFace.u, theta) : c.pos;
    const pt = toStage(animPos);
    const curParity = c.pos[0] * c.pos[1] * c.pos[2];
    const swapped = curParity !== c.homeParity;
    if (swapped) swappedCorners++;
    const birthCol = c.homeParity === 1 ? PAL.blue : PAL.gold;
    a.dot(pt, inLayer ? 4.4 : 3.4, col(birthCol), true);
    if (swapped) {
      a.ring(pt, 0.036, col(curParity === 1 ? PAL.blue : PAL.gold), 1.2);
    }
  }

  // 3) All 54 Outward Stickers on {-1, 0, +1}^3
  let homeStickers = 0;
  const half = 0.39;
  for (const s of st.stickers) {
    if (
      s.pos[0] === s.homePos[0] && s.pos[1] === s.homePos[1] && s.pos[2] === s.homePos[2] &&
      s.normal[0] === s.homeNormal[0] && s.normal[1] === s.homeNormal[1] && s.normal[2] === s.homeNormal[2]
    ) {
      homeStickers++;
    }
    const inLayer = dot3(s.pos, activeFace.u) === 1;
    const nrm = s.normal;
    const t1 = nrm[0] !== 0 ? [0, 1, 0] : [1, 0, 0];
    const t2 = cross3(nrm, t1);
    const center = [s.pos[0] + 0.52 * nrm[0], s.pos[1] + 0.52 * nrm[1], s.pos[2] + 0.52 * nrm[2]];

    const quad = [
      [-half, -half], [half, -half], [half, half], [-half, half],
    ].map(([u0, v0]) => {
      const raw = [
        center[0] + u0 * t1[0] + v0 * t2[0],
        center[1] + u0 * t1[1] + v0 * t2[1],
        center[2] + u0 * t1[2] + v0 * t2[2],
      ];
      const moved = inLayer && theta > 0 ? rotAxisAngle(raw, activeFace.u, theta) : raw;
      return toStage(moved);
    });

    a.face(quad, col(s.col));
    const edgeCol = inLayer ? col(PAL.carryGold) || gray(0.7) : gray(0.32);
    const lw = inLayer ? 1.25 : 0.75;
    for (let i = 0; i < 4; i++) a.line(quad[i], quad[(i + 1) % 4], edgeCol, lw);
  }

  a.caption(
    `Tick ${turn}/64 · ctz(${tickNext}) = ${depth} → ${activeFace.name} (${activeFace.code}) · ${homeStickers}/54 stickers home · ${swappedCorners}/8 corners swapped T_even ↔ T_odd\n` +
    `1 Way core + 6 octahedron axles stay fixed · ord(B₆₄) = 42 ⇒ all 54 stickers return home at 2,688 = 42 × 64`,
  );
}

// ── Hardened 0D <-> 5D Hyper-Rubik Algebra (exported for both Stage & /dao/dictionary/ Lab) ──

export const AXIS_NAMES = ['X', 'Y', 'Z', 'W', 'V'];
export const FACET_COLORS = {
  '+0': '#d96b6b', '-0': '#d89a43',
  '+1': '#f4f5f1', '-1': '#e5c453',
  '+2': '#58a882', '-2': '#518bdc',
  '+3': '#9b74d8', '-3': '#38bdf8',
  '+4': '#e879a8', '-4': '#2dd4bf',
};
export const ENTROPY_LABEL = [
  '0 bits (stillness)',
  '1 bit (Z₂ flip)',
  '2 bits (Z₄ turn i)',
  '65.23 bits (4.3×10¹⁹)',
  '399.44 bits (1.76×10¹²⁰)',
  '~2,140 bits (3⁵ penteract)',
];

export function buildHypercube(d) {
  if (d === 0) {
    return { d: 0, cubies: [{ home: [], pos: [], norm1: 0, homeParity: 1 }], stickers: [] };
  }
  const cubies = [];
  const stickers = [];
  const total = 3 ** d;
  for (let idx = 0; idx < total; idx++) {
    const coords = Array.from({ length: d }, () => 0);
    let tmp = idx, norm1 = 0, parity = 1;
    for (let k = 0; k < d; k++) {
      const v = (tmp % 3) - 1;
      coords[k] = v;
      tmp = Math.floor(tmp / 3);
      if (v !== 0) {
        norm1++;
        parity *= v;
      }
    }
    const c = {
      home: coords.slice(),
      pos: coords.slice(),
      norm1,
      homeParity: norm1 === d ? parity : 0,
    };
    cubies.push(c);
    for (let k = 0; k < d; k++) {
      if (coords[k] !== 0) {
        const normal = Array.from({ length: d }, () => 0);
        normal[k] = coords[k];
        stickers.push({
          homePos: coords.slice(),
          homeNormal: normal.slice(),
          pos: coords.slice(),
          normal: normal.slice(),
          faceKey: (coords[k] > 0 ? '+' : '-') + k,
          axisIdx: k,
          cubie: c,
        });
      }
    }
  }
  return { d, cubies, stickers };
}

export function cloneHypercube(cube) {
  const cubies = cube.cubies.map(c => ({
    home: c.home.slice(),
    pos: c.pos.slice(),
    norm1: c.norm1,
    homeParity: c.homeParity,
  }));
  const byHome = new Map(cubies.map(c => [c.home.join(','), c]));
  const stickers = cube.stickers.map(s => ({
    homePos: s.homePos.slice(),
    homeNormal: s.homeNormal.slice(),
    pos: s.pos.slice(),
    normal: s.normal.slice(),
    faceKey: s.faceKey,
    axisIdx: s.axisIdx,
    cubie: byHome.get(s.homePos.join(',')),
  }));
  return { d: cube.d, cubies, stickers };
}

export function applyMoveToCube(cube, mv) {
  if (mv.kind === 'flip1d') {
    for (const c of cube.cubies) c.pos[0] = -c.pos[0];
    for (const s of cube.stickers) {
      s.pos[0] = -s.pos[0];
      s.normal[0] = -s.normal[0];
    }
    return;
  }
  if (mv.kind === 'rot2d') {
    const dir = mv.dir;
    for (const c of cube.cubies) {
      const x = c.pos[0], y = c.pos[1];
      c.pos[0] = -dir * y;
      c.pos[1] = dir * x;
    }
    for (const s of cube.stickers) {
      const px = s.pos[0], py = s.pos[1];
      s.pos[0] = -dir * py;
      s.pos[1] = dir * px;
      const nx = s.normal[0], ny = s.normal[1];
      s.normal[0] = -dir * ny;
      s.normal[1] = dir * nx;
    }
    return;
  }
  const { c, layer, a, b, dir } = mv;
  for (const cb of cube.cubies) {
    if (cb.pos[c] === layer) {
      const va = cb.pos[a], vb = cb.pos[b];
      cb.pos[a] = -dir * vb;
      cb.pos[b] = dir * va;
    }
  }
  for (const s of cube.stickers) {
    if (s.pos[c] === layer) {
      const pa = s.pos[a], pb = s.pos[b];
      s.pos[a] = -dir * pb;
      s.pos[b] = dir * pa;
      const na = s.normal[a], nb = s.normal[b];
      s.normal[a] = -dir * nb;
      s.normal[b] = dir * na;
    }
  }
}

export function invertMove(mv) {
  if (mv.kind === 'flip1d') return { ...mv };
  const lbl = mv.label || '';
  return {
    ...mv,
    dir: -mv.dir,
    label: lbl.endsWith("'") ? lbl.slice(0, -1) : lbl + "'",
  };
}

function outwardFacet(position, normal) {
  let axis = -1;
  for (let k = 0; k < normal.length; k++) {
    if (normal[k] === 0) continue;
    if (axis !== -1 || (normal[k] !== -1 && normal[k] !== 1) || normal[k] !== position[k]) return false;
    axis = k;
  }
  return axis !== -1;
}

export function isWellFormedHypercube(cube) {
  if (!cube || !Number.isInteger(cube.d) || cube.d < 0) return false;
  const D = cube.d;
  if (!Array.isArray(cube.cubies) || !Array.isArray(cube.stickers)) return false;
  if (cube.cubies.length !== 3 ** D) return false;
  const expectedStickers = D === 0 ? 0 : 2 * D * (3 ** (D - 1));
  if (cube.stickers.length !== expectedStickers) return false;

  const cubieSet = new Set(cube.cubies);
  const seenHome = new Set();
  const seenPos = new Set();
  for (const c of cube.cubies) {
    if (!c || !Array.isArray(c.home) || !Array.isArray(c.pos) || c.home.length !== D || c.pos.length !== D) return false;
    let hNorm = 0, pNorm = 0;
    for (let k = 0; k < D; k++) {
      const hv = c.home[k], pv = c.pos[k];
      if ((hv !== -1 && hv !== 0 && hv !== 1) || (pv !== -1 && pv !== 0 && pv !== 1)) return false;
      if (hv !== 0) hNorm++;
      if (pv !== 0) pNorm++;
    }
    if (hNorm !== c.norm1 || pNorm !== hNorm) return false;
    seenHome.add(c.home.join(','));
    seenPos.add(c.pos.join(','));
  }
  if (seenHome.size !== 3 ** D || seenPos.size !== 3 ** D) return false;

  const seenStickerHome = new Set();
  const seenStickerCur = new Set();
  for (const s of cube.stickers) {
    if (!s || !cubieSet.has(s.cubie)) return false;
    if (!Array.isArray(s.pos) || !Array.isArray(s.normal) || s.pos.length !== D || s.normal.length !== D) return false;
    if (!Array.isArray(s.homePos) || !Array.isArray(s.homeNormal) || s.homePos.length !== D || s.homeNormal.length !== D) return false;
    if (s.cubie.pos.some((v, k) => v !== s.pos[k])) return false;
    if (s.cubie.home.some((v, k) => v !== s.homePos[k])) return false;
    if (!outwardFacet(s.homePos, s.homeNormal) || !outwardFacet(s.pos, s.normal)) return false;
    seenStickerHome.add(`${s.homePos.join(',')}|${s.homeNormal.join(',')}`);
    seenStickerCur.add(`${s.pos.join(',')}|${s.normal.join(',')}`);
  }
  return seenStickerHome.size === expectedStickers && seenStickerCur.size === expectedStickers;
}

export function explainContractionGuard(cube) {
  if (!isWellFormedHypercube(cube)) {
    return { ok: false, reason: 'Invalid hypercube state.' };
  }
  const D = cube.d;
  if (D === 0) {
    return { ok: false, reason: 'Locked at 0D Way (○): no allocated axis remains to contract.' };
  }
  const ax = AXIS_NAMES[D - 1] || `x_${D}`;
  let displacedLayerCubies = 0;
  let nonUniformCubies = 0;
  const sliceMap = new Map();
  for (const c of cube.cubies) {
    if (c.pos[D - 1] !== c.home[D - 1]) displacedLayerCubies++;
    const hKey = c.home.slice(0, D - 1).join(',');
    const pKey = c.pos.slice(0, D - 1).join(',');
    if (sliceMap.has(hKey) && sliceMap.get(hKey) !== pKey) nonUniformCubies++;
    else sliceMap.set(hKey, pKey);
  }
  let tiltedCaps = 0;
  let nonUniformStickers = 0;
  const stMap = new Map();
  for (const s of cube.stickers) {
    if (s.normal[D - 1] !== s.homeNormal[D - 1]) tiltedCaps++;
    if (s.homeNormal[D - 1] !== 0) {
      if (s.normal.some((v, k) => v !== s.homeNormal[k])) tiltedCaps++;
      continue;
    }
    const hKey = `${s.homePos.slice(0, D - 1).join(',')}|${s.homeNormal.slice(0, D - 1).join(',')}`;
    const cKey = `${s.pos.slice(0, D - 1).join(',')}|${s.normal.slice(0, D - 1).join(',')}`;
    if (stMap.has(hKey) && stMap.get(hKey) !== cKey) nonUniformStickers++;
    else stMap.set(hKey, cKey);
  }
  if (displacedLayerCubies > 0 || tiltedCaps > 0) {
    return {
      ok: false,
      reason: `Locked: ${displacedLayerCubies} cubies crossed ${ax}-layers and ${tiltedCaps} ±${ax} cap stickers tilted out of ±e_${ax}.`,
    };
  }
  if (nonUniformCubies > 0 || nonUniformStickers > 0) {
    return {
      ok: false,
      reason: `Locked: slices ${ax} ∈ {−1, 0, +1} disagree (${nonUniformCubies} cubie / ${nonUniformStickers} sticker mismatches across equator).`,
    };
  }
  return {
    ok: true,
    reason: `Unlocked: all three ${ax}-layers repeat the ${ax}=0 equator in place and ±${ax} caps stand outward.`,
  };
}

export function canContractTopAxis(cube) {
  return explainContractionGuard(cube).ok;
}

export function expandCube(cube) {
  const next = buildHypercube(cube.d + 1);
  if (cube.d === 0) return next;
  const cubieByHome = new Map(cube.cubies.map(c => [c.home.join(','), c]));
  for (const nc of next.cubies) {
    const base = cubieByHome.get(nc.home.slice(0, cube.d).join(','));
    for (let k = 0; k < cube.d; k++) nc.pos[k] = base.pos[k];
    nc.pos[cube.d] = nc.home[cube.d];
  }
  const stByHome = new Map(
    cube.stickers.map(s => [`${s.homePos.join(',')}|${s.homeNormal.join(',')}`, s]),
  );
  for (const ns of next.stickers) {
    for (let k = 0; k < cube.d; k++) ns.pos[k] = ns.cubie.pos[k];
    ns.pos[cube.d] = ns.cubie.pos[cube.d];
    if (ns.homeNormal[cube.d] !== 0) {
      ns.normal.fill(0);
      ns.normal[cube.d] = ns.homeNormal[cube.d];
    } else {
      const baseS = stByHome.get(`${ns.homePos.slice(0, cube.d).join(',')}|${ns.homeNormal.slice(0, cube.d).join(',')}`);
      for (let k = 0; k < cube.d; k++) ns.normal[k] = baseS.normal[k];
      ns.normal[cube.d] = 0;
    }
  }
  return next;
}

export function contractCube(cube) {
  if (!canContractTopAxis(cube)) throw new Error(`Axis ${cube.d} is still active — cannot contract yet.`);
  if (cube.d <= 1) return buildHypercube(0);
  const prev = buildHypercube(cube.d - 1);
  const eqCubies = new Map(
    cube.cubies.filter(c => c.home[cube.d - 1] === 0).map(c => [c.home.slice(0, cube.d - 1).join(','), c]),
  );
  for (const pc of prev.cubies) {
    const src = eqCubies.get(pc.home.join(','));
    for (let k = 0; k < prev.d; k++) pc.pos[k] = src.pos[k];
  }
  const eqStickers = new Map(
    cube.stickers
      .filter(s => s.homePos[cube.d - 1] === 0 && s.homeNormal[cube.d - 1] === 0)
      .map(s => [`${s.homePos.slice(0, cube.d - 1).join(',')}|${s.homeNormal.slice(0, cube.d - 1).join(',')}`, s]),
  );
  for (const ps of prev.stickers) {
    const src = eqStickers.get(`${ps.homePos.join(',')}|${ps.homeNormal.join(',')}`);
    for (let k = 0; k < prev.d; k++) {
      ps.pos[k] = src.pos[k];
      ps.normal[k] = src.normal[k];
    }
  }
  return prev;
}

// ── Study 3: hyper-jazz-rubik (Hyper-Jazz Rubik · 0D ↔ 5D, period: 24) ──

const HYPER_CHOREO = (() => {
  const mFlip1 = { kind: 'flip1d', dir: 1, label: 'Flip X (○↔●)' };
  const mRot2 = { kind: 'rot2d', dir: 1, label: 'Turn XY (i)' };
  const mRot2Inv = invertMove(mRot2);
  const mR = { kind: 'slice', c: 0, layer: 1, a: 1, b: 2, dir: 1, label: 'R_YZ' };
  const mRInv = invertMove(mR);
  const mU4 = { kind: 'slice', c: 1, layer: 1, a: 2, b: 3, dir: 1, label: 'U_ZW (3D→4D)' };
  const mU4Inv = invertMove(mU4);
  const mRYW = { kind: 'slice', c: 0, layer: 1, a: 1, b: 3, dir: 1, label: 'R_YW' };
  const mRYWInv = invertMove(mRYW);
  const mUXW = { kind: 'slice', c: 1, layer: 1, a: 0, b: 3, dir: 1, label: 'U_XW' };
  const mUXWInv = invertMove(mUXW);
  const mFWV = { kind: 'slice', c: 2, layer: 1, a: 3, b: 4, dir: 1, label: 'F_WV (4D↔5D)' };
  const mFWVInv = invertMove(mFWV);
  const mRZV = { kind: 'slice', c: 0, layer: 1, a: 2, b: 4, dir: 1, label: 'R_ZV (3D↔5D)' };
  const mRZVInv = invertMove(mRZV);

  // 24 deterministic steps covering 0D -> 1D -> 2D -> 3D -> 4D -> 5D -> Barrington return -> 0D
  const steps = [
    { kind: 'expand', axis: 0, note: '0D → 1D · unfold X segment (3 cubies, 2 stickers)' },
    { kind: 'move', mv: mFlip1, note: '1D · Z₂ flip exchanges ±X caps; resolve flip to unlock fold' },
    { kind: 'expand', axis: 1, note: '1D → 2D · unfold Y square (9 cubies, 12 stickers)' },
    { kind: 'move', mv: mRot2, note: '2D · Z₄ quarter-turn rotates 4 corners & 4 edges' },
    { kind: 'expand', axis: 2, note: '2D → 3D · unfold Z cube (27 cubies, 54 stickers)' },
    { kind: 'move', mv: mR, note: '3D · slice R_YZ swaps 4 corners T_even ↔ T_odd (65.23 bits)' },
    { kind: 'expand', axis: 3, note: '3D → 4D · Schlegel tesseract (81 cubies, 216 = 6³ stickers)' },
    { kind: 'move', mv: mU4, note: '4D · slice U_ZW swings into W (locks W contraction, 399.44 bits)' },
    { kind: 'move', mv: mRYW, note: '4D Barrington commutator [R_YW, U_XW] step 1/4 · R_YW' },
    { kind: 'move', mv: mUXW, note: '4D Barrington commutator [R_YW, U_XW] step 2/4 · U_XW' },
    { kind: 'move', mv: mRYWInv, note: '4D Barrington commutator [R_YW, U_XW] step 3/4 · R_YW′' },
    { kind: 'move', mv: mUXWInv, note: '4D Barrington [R_YW, U_XW] ([R,U]⁶ = I) isolates 4D seam' },
    { kind: 'expand', axis: 4, note: '4D → 5D · 5-cube penteract triad (243 cubies, 810 stickers)' },
    { kind: 'move', mv: mFWV, note: '5D · hyper-slice F_WV couples W ↔ V (locks V contraction)' },
    { kind: 'move', mv: mRZV, note: '5D · slice R_ZV swaps 16 corners T_even ↔ T_odd (1+10 spindle fixed)' },
    { kind: 'move', mv: mRZVInv, note: '5D · unwind R_ZV′ back toward V-equator uniformity' },
    { kind: 'move', mv: mFWVInv, note: '5D · unwind F_WV′ ⇒ all 3 V-layers uniform & ±V caps outward!' },
    { kind: 'contract', axis: 4, note: '5D → 4D · lossless equator contraction (243 → 81 cubies)' },
    { kind: 'seq', mvs: [mUXW, mRYW, mUXWInv, mRYWInv], mv: mUXW, note: '4D · inverse commutator [U_XW, R_YW] cancels 4D seam' },
    { kind: 'move', mv: mU4Inv, note: '4D · unwind U_ZW′ ⇒ all 3 W-layers match w=0 cube!' },
    { kind: 'contract', axis: 3, note: '4D → 3D · lossless equator contraction (81 → 27 cubies, R_YZ intact!)' },
    { kind: 'seqContract3to2', mvs: [mRInv], note: '3D → 2D · resolve R_YZ′ & contract Z onto z=0 square (27 → 9)' },
    { kind: 'seqContract2to1', mvs: [mRot2Inv], note: '2D → 1D · resolve XY′ & contract Y onto y=0 bar (9 → 3)' },
    { kind: 'seqContract1to0', mvs: [mFlip1], note: '1D → 0D · resolve X flip & fold back into 0D Way (○)' },
  ];

  const frames = [];
  let cur = buildHypercube(0);
  const unfold = [0, 0, 0, 0, 0];

  for (const st of steps) {
    const before = cloneHypercube(cur);
    const unfold0 = unfold.slice();
    let renderCube = before;
    let animMove = null;
    let expandAxis = -1;
    let contractAxis = -1;

    if (st.kind === 'expand') {
      cur = expandCube(cur);
      renderCube = cloneHypercube(cur);
      expandAxis = st.axis;
      unfold[st.axis] = 1;
    } else if (st.kind === 'move') {
      animMove = st.mv;
      applyMoveToCube(cur, st.mv);
    } else if (st.kind === 'contract') {
      contractAxis = st.axis;
      unfold[st.axis] = 0;
      cur = contractCube(cur);
    } else if (st.kind === 'seq') {
      for (const m of st.mvs) applyMoveToCube(cur, m);
      renderCube = cloneHypercube(cur);
    } else if (st.kind === 'seqContract3to2') {
      for (const m of st.mvs) applyMoveToCube(cur, m);
      renderCube = cloneHypercube(cur);
      contractAxis = 2;
      unfold[2] = 0;
      cur = contractCube(cur);
    } else if (st.kind === 'seqContract2to1') {
      for (const m of st.mvs) applyMoveToCube(cur, m);
      renderCube = cloneHypercube(cur);
      contractAxis = 1;
      unfold[1] = 0;
      cur = contractCube(cur);
    } else if (st.kind === 'seqContract1to0') {
      for (const m of st.mvs) applyMoveToCube(cur, m);
      renderCube = cloneHypercube(cur);
      contractAxis = 0;
      unfold[0] = 0;
      cur = contractCube(cur);
    }

    frames.push({
      before,
      renderCube,
      unfold0,
      unfold1: unfold.slice(),
      animMove,
      expandAxis,
      contractAxis,
      note: st.note,
    });
  }
  return frames;
})();

function map5DtoStage(v5, u) {
  const x = v5[0] * u[0];
  const y = v5[1] * u[1];
  const z = v5[2] * u[2];
  const w = v5[3] * u[3];
  const v = v5[4] * u[4];
  const r4 = 1 + 0.44 * w;
  const fit = 0.44 / (1 + 0.34 * u[3] + 0.92 * u[4]);
  return [
    (x * r4 + v * 3.15) * fit,
    (y * r4 + v * 0.46) * fit,
    (z * r4 - v * 0.65) * fit,
  ];
}

function animHyperVec(vec, cubiePos, mv, prog) {
  const out = [0, 0, 0, 0, 0];
  for (let k = 0; k < vec.length; k++) out[k] = vec[k];
  if (!mv || prog <= 0) return out;
  if (mv.kind === 'flip1d') {
    const th = prog * Math.PI;
    const x = out[0];
    out[0] = x * Math.cos(th);
    out[1] = x * Math.sin(th) * 0.42;
  } else if (mv.kind === 'rot2d') {
    const th = prog * (Math.PI / 2) * mv.dir;
    const ct = Math.cos(th), st = Math.sin(th);
    const x = out[0], y = out[1];
    out[0] = x * ct - y * st;
    out[1] = x * st + y * ct;
  } else if (cubiePos[mv.c] === mv.layer) {
    const th = prog * (Math.PI / 2) * mv.dir;
    const ct = Math.cos(th), st = Math.sin(th);
    const va = out[mv.a], vb = out[mv.b];
    out[mv.a] = va * ct - vb * st;
    out[mv.b] = va * st + vb * ct;
  }
  return out;
}

function drawHyperJazzRubik(a) {
  const period = 24;
  const turn = ((a.turn % period) + period) % period;
  const fr = HYPER_CHOREO[turn];
  const p = ease((a.phase - 0.12) / 0.78);
  const col = c => (a.flag('color') ? c : null);

  const u = [0, 1, 2, 3, 4].map(k => fr.unfold0[k] + (fr.unfold1[k] - fr.unfold0[k]) * p);
  const cube = fr.renderCube;
  const d = cube.d;

  // 1) 5D V-bridges & 4D Schlegel W-spokes
  if (a.flag('trails')) {
    if (d >= 5 && u[4] > 0.02) {
      const pL = map5DtoStage([0, 0, 0, 0, -1], u);
      const pM = map5DtoStage([0, 0, 0, 0, 0], u);
      const pR = map5DtoStage([0, 0, 0, 0, 1], u);
      a.line(pL, pM, col(PAL.gold), 1.3);
      a.line(pM, pR, col(PAL.cyan), 1.3);
    }
    if (d >= 4 && u[3] > 0.02) {
      const vList = d >= 5 ? [-1, 0, 1] : [0];
      for (const vv of vList) {
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            for (const sz of [-1, 1]) {
              a.line(
                map5DtoStage([sx, sy, sz, -1, vv], u),
                map5DtoStage([sx, sy, sz, 1, vv], u),
                col(PAL.violet) || gray(0.24),
                0.75,
              );
            }
          }
        }
      }
    }
  }

  // 2) Immovable 1 + 2d Cross-Polytope Spindle
  a.dot([0, 0, 0], d === 0 ? 7.2 : 4.6, col(PAL.gold), true);
  a.ring([0, 0, 0], d === 0 ? 0.08 : 0.042, col(PAL.gold), 1.25);
  for (let k = 0; k < d; k++) {
    for (const sgn of [-1, 1]) {
      const ax = [0, 0, 0, 0, 0];
      ax[k] = sgn;
      const axCol = k === 3 ? col(PAL.violet) : k === 4 ? col(PAL.cyan) : gray(0.32);
      a.line([0, 0, 0], map5DtoStage(ax, u), axCol, 1.0);
    }
  }

  // 3) 2^d Parity Demihypercube Corner Dots (blue T_even vs gold T_odd)
  if (d >= 1) {
    const dotR = d >= 5 ? 2.2 : d === 4 ? 2.9 : 3.7;
    for (const c of cube.cubies) {
      if (c.norm1 !== d) continue;
      const v5 = animHyperVec(c.pos, c.pos, fr.animMove, p);
      const pt = map5DtoStage(v5, u);
      a.dot(pt, dotR, col(c.homeParity === 1 ? PAL.blue : PAL.gold), true);
    }
  }

  // 4) All 2d * 3^(d-1) Hyper-Stickers
  const half = d >= 5 ? 0.25 : d === 4 ? 0.30 : 0.38;
  for (const s of cube.stickers) {
    const stCol = FACET_COLORS[s.faceKey] || PAL.ivory;
    if (d <= 2) {
      const centerD = s.pos.map((v, k) => v + 0.34 * s.normal[k]);
      const pt = map5DtoStage(animHyperVec(centerD, s.pos, fr.animMove, p), u);
      a.dot(pt, d === 1 ? 5.6 : 4.8, col(stCol), true);
      continue;
    }
    const nrm = s.normal;
    let dom = 0;
    for (let k = 0; k < d; k++) if (Math.abs(nrm[k]) > Math.abs(nrm[dom])) dom = k;
    const t1 = [0, 0, 0, 0, 0], t2 = [0, 0, 0, 0, 0];
    if (dom < 3) {
      t1[(dom + 1) % 3] = 1;
      t2[(dom + 2) % 3] = 1;
    } else {
      t1[0] = 0.76;
      t2[1] = 0.76;
    }
    const center5 = [0, 0, 0, 0, 0];
    for (let k = 0; k < d; k++) center5[k] = s.pos[k] + (k < 3 ? 0.48 : 0.16) * nrm[k];

    const quad = [
      [-half, -half], [half, -half], [half, half], [-half, half],
    ].map(([u0, v0]) => {
      const pt5 = [0, 0, 0, 0, 0];
      for (let k = 0; k < 5; k++) pt5[k] = center5[k] + u0 * t1[k] + v0 * t2[k];
      return map5DtoStage(animHyperVec(pt5, s.pos, fr.animMove, p), u);
    });
    a.face(quad, col(stCol));
    if (d <= 4 || (fr.animMove && s.pos[fr.animMove.c] === fr.animMove.layer)) {
      for (let i = 0; i < 4; i++) a.line(quad[i], quad[(i + 1) % 4], gray(d === 5 ? 0.25 : 0.34), 0.65);
    }
  }

  const guard = explainContractionGuard(fr.before);
  a.caption(
    `${d}D · ${cube.cubies.length} ${cube.cubies.length === 1 ? 'cubie' : 'cubies'} · ${cube.stickers.length} stickers · ${ENTROPY_LABEL[d]}\n` +
    `${fr.note} (${guard.ok ? 'equator uniform' : 'top axis active'})`,
  );
}

// ── Study 4: glyph-die-six (Glyph Die · ∆ ↻ ○ ∑ ∂ ⊥, period: 24) ──

export const GLYPH_ALPHABET = Object.freeze(['∆', '↻', '○', '∑', '∂', '⊥']);

const DIE_FACES = [
  { idx: 0, glyph: '∆', name: 'Front (+Z)', n: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0], euler: [0, 0] },
  { idx: 1, glyph: '↻', name: 'Right (+X)', n: [1, 0, 0], u: [0, 0, -1], v: [0, -1, 0], euler: [-Math.PI / 2, 0] },
  { idx: 2, glyph: '○', name: 'Top (+Y)', n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1], euler: [0, Math.PI / 2] },
  { idx: 3, glyph: '∑', name: 'Bottom (−Y)', n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, -1], euler: [0, -Math.PI / 2] },
  { idx: 4, glyph: '∂', name: 'Left (−X)', n: [-1, 0, 0], u: [0, 0, 1], v: [0, -1, 0], euler: [Math.PI / 2, 0] },
  { idx: 5, glyph: '⊥', name: 'Back (−Z)', n: [0, 0, -1], u: [-1, 0, 0], v: [0, -1, 0], euler: [Math.PI, 0] },
];

const DIE_PIPS = [
  [[0, 0]],
  [[-1, -1], [1, 1]],
  [[-1, -1], [0, 0], [1, 1]],
  [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
];

// 3D Vector strokes in local face tangent frame (s right, t down) in [-0.42, +0.42]^2
const GLYPH_STROKES_2D = (() => {
  const circle = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    circle.push([0.34 * Math.cos(a), 0.34 * Math.sin(a)]);
  }
  const turnArc = [];
  for (let i = 0; i <= 24; i++) {
    const a = -Math.PI * 0.72 + (i / 24) * Math.PI * 1.62;
    turnArc.push([0.33 * Math.cos(a), 0.33 * Math.sin(a)]);
  }
  const tipEnd = turnArc[turnArc.length - 1];
  const partialCurve = [];
  // Smooth mathematical ∂: upper hook arching right and closing into lower belly loop
  const partialPts = [
    [-0.16, -0.26], [-0.02, -0.38], [0.16, -0.34], [0.27, -0.18],
    [0.29, 0.04], [0.24, 0.25], [0.10, 0.37], [-0.10, 0.37],
    [-0.25, 0.26], [-0.26, 0.08], [-0.14, -0.04], [0.06, -0.05],
    [0.23, 0.05], [0.26, 0.18],
  ];
  for (let i = 0; i < partialPts.length; i++) partialCurve.push(partialPts[i]);

  return [
    // 0: ∆
    [[[0, -0.37], [0.35, 0.31], [-0.35, 0.31], [0, -0.37]]],
    // 1: ↻
    [
      turnArc,
      [[tipEnd[0] - 0.13, tipEnd[1] - 0.07], tipEnd, [tipEnd[0] + 0.04, tipEnd[1] - 0.15]],
    ],
    // 2: ○
    [circle],
    // 3: ∑
    [[
      [0.29, -0.26], [0.29, -0.35], [-0.29, -0.35],
      [0.08, 0.0],
      [-0.29, 0.35], [0.29, 0.35], [0.29, 0.26],
    ]],
    // 4: ∂
    [partialCurve],
    // 5: ⊥
    [
      [[0, -0.36], [0, 0.34]],
      [[-0.34, 0.34], [0.34, 0.34]],
    ],
  ];
})();

// Precompute rounded bevelled die shell patches (matching glyph-die.js rounded box geometry)
const DIE_SHELL_PATCHES = (() => {
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const unit = v => {
    const L = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / L, v[1] / L, v[2] / L];
  };
  const rounded = p => {
    const inner = p.map(v => clamp(v, -0.78, 0.78));
    const n = unit(p.map((v, i) => v - inner[i]));
    return { p: inner.map((v, i) => v + 0.22 * n[i]), n };
  };
  const steps = [-0.99, -0.89, -0.78, 0.78, 0.89, 0.99];
  const patches = [];
  for (const f of DIE_FACES) {
    const pt = (s, t) => [
      f.n[0] + s * f.u[0] + t * f.v[0],
      f.n[1] + s * f.u[1] + t * f.v[1],
      f.n[2] + s * f.u[2] + t * f.v[2],
    ];
    const grid = steps.map(t => steps.map(s => rounded(pt(s, t))));
    for (let j = 0; j + 1 < steps.length; j++) {
      for (let i = 0; i + 1 < steps.length; i++) {
        const c = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        const nAvg = unit([
          c[0].n[0] + c[1].n[0] + c[2].n[0] + c[3].n[0],
          c[0].n[1] + c[1].n[1] + c[2].n[1] + c[3].n[1],
          c[0].n[2] + c[1].n[2] + c[2].n[2] + c[3].n[2],
        ]);
        patches.push({ p: c.map(x => x.p), n: nAvg, faceIdx: f.idx, isCenter: i === 2 && j === 2 });
      }
    }
  }
  return patches;
})();

// 6-byte demonstration packet ("Way 1w" -> 24 base-6 throws across period: 24)
const DIE_PACKET_TEXT = 'Way 1w';
const DIE_PACKET_BYTES = [0x57, 0x61, 0x79, 0x20, 0x31, 0x77];
let dieInspectedFace = null;

function rotateDiePoint(p, ry, rx, scale = 0.56) {
  // Apply rigid body pitch rx then yaw ry so face.euler brings face normal toward +Z
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const x1 = p[0] * cy + p[2] * sy;
  const z1 = -p[0] * sy + p[2] * cy;
  const y2 = p[1] * cx - z1 * sx;
  const z2 = p[1] * sx + z1 * cx;
  return [x1 * scale, y2 * scale, z2 * scale];
}

function getDieAnglesForTurn(turn, phase) {
  if (dieInspectedFace !== null) {
    return DIE_FACES[dieInspectedFace].euler;
  }
  const curByte = DIE_PACKET_BYTES[Math.floor(turn / 4)];
  const curPlace = 3 - (turn % 4);
  const curDigit = Math.floor(curByte / (6 ** curPlace)) % 6;

  const prevTurn = (turn + 23) % 24;
  const prevByte = DIE_PACKET_BYTES[Math.floor(prevTurn / 4)];
  const prevPlace = 3 - (prevTurn % 4);
  const prevDigit = Math.floor(prevByte / (6 ** prevPlace)) % 6;

  const [y0, p0] = DIE_FACES[prevDigit].euler;
  const [y1, p1] = DIE_FACES[curDigit].euler;
  const s = ease(Math.min(1, phase / 0.58));
  const dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
  return [y0 + dy * s, p0 + (p1 - p0) * s];
}

const DIE_LIGHT = [-0.38, 0.80, 0.46];

function drawGlyphDieSix(a) {
  const period = 24;
  const turn = ((a.turn % period) + period) % period;
  const [ry, rx] = getDieAnglesForTurn(turn, a.phase);
  const sc = 0.56;
  const col = c => (a.flag('color') ? c : null);

  // Exact camera outward viewing ray in Stage world coordinates
  const cy = Math.cos(a.orbitYaw), sy = Math.sin(a.orbitYaw);
  const cp = Math.cos(a.orbitPitch), sp = Math.sin(a.orbitPitch);
  const viewDir = [sy * cp, sp, cy * cp];

  const byteIdx = Math.floor(turn / 4);
  const throwIdx = turn % 4;
  const byteVal = DIE_PACKET_BYTES[byteIdx];
  const digits4 = [3, 2, 1, 0].map(pl => Math.floor(byteVal / (6 ** pl)) % 6);
  const activeDigit = digits4[throwIdx];
  const focusFace = dieInspectedFace !== null ? dieInspectedFace : activeDigit;

  // 1) Solid backface-culled bevelled 3D die shell
  for (const patch of DIE_SHELL_PATCHES) {
    const nWorld = rotateDiePoint(patch.n, ry, rx, 1);
    if (dot3(nWorld, viewDir) <= 0.005) continue;
    const lum = Math.max(0.12, Math.min(1, 0.45 + 0.42 * dot3(nWorld, DIE_LIGHT) + 0.13 * dot3(nWorld, viewDir)));
    const boost = patch.isCenter && patch.faceIdx === focusFace ? 14 : 0;
    const baseR = Math.round(22 + 34 * lum + boost);
    const baseG = Math.round(23 + 35 * lum + Math.round(boost * 0.8));
    const baseB = Math.round(26 + 38 * lum + Math.round(boost * 0.5));
    const shade = `rgb(${baseR},${baseG},${baseB})`;
    const verts = patch.p.map(pt => rotateDiePoint(pt, ry, rx, sc));
    a.face(verts, a.flag('color') ? shade : gray(0.18 + 0.25 * lum));
    if (patch.isCenter) {
      for (let i = 0; i < 4; i++) {
        a.line(verts[i], verts[(i + 1) % 4], patch.faceIdx === focusFace ? col(PAL.carryGold) || gray(0.55) : gray(0.24), patch.faceIdx === focusFace ? 1.2 : 0.7);
      }
    }
  }

  // 2) Physically foreshortened 3D Geometry glyphs (∆ ↻ ○ ∑ ∂ ⊥) & corner pips on all visible faces
  for (const f of DIE_FACES) {
    const nWorld = rotateDiePoint(f.n, ry, rx, 1);
    if (dot3(nWorld, viewDir) <= 0.02) continue;
    const isFocus = f.idx === focusFace;
    const glyphCol = f.idx === 0
      ? col(PAL.carryGold)
      : isFocus
        ? col(PAL.ivory)
        : gray(0.80);
    const surf = (s, t) => rotateDiePoint([
      f.n[0] * 1.008 + s * f.u[0] + t * f.v[0],
      f.n[1] * 1.008 + s * f.u[1] + t * f.v[1],
      f.n[2] * 1.008 + s * f.u[2] + t * f.v[2],
    ], ry, rx, sc);

    for (const poly of GLYPH_STROKES_2D[f.idx]) {
      for (let i = 1; i < poly.length; i++) {
        a.line(surf(poly[i - 1][0], poly[i - 1][1]), surf(poly[i][0], poly[i][1]), glyphCol, isFocus ? 2.4 : 1.75);
      }
    }

    for (const [px, py] of DIE_PIPS[f.idx]) {
      a.dot(surf(-0.56 + 0.052 * px, -0.56 + 0.052 * py), isFocus ? 2.1 : 1.6, glyphCol, true);
    }
  }

  const packetWord = digits4.map((d, i) => (i === throwIdx ? `[${GLYPH_ALPHABET[d]}]` : GLYPH_ALPHABET[d])).join(' ');
  const ch = JSON.stringify(DIE_PACKET_TEXT[byteIdx]);
  if (dieInspectedFace !== null) {
    const f = DIE_FACES[dieInspectedFace];
    a.caption(
      `Inspecting Face ${f.idx + 1}/6 (${f.name}) · glyph ${f.glyph} = base-6 digit ${f.idx} (${f.idx + 1} corner ${f.idx === 0 ? 'pip' : 'pips'})\n` +
      `Click another face to turn die · click outside die to resume packet throws (4 throws = 1 byte)`,
    );
  } else {
    a.caption(
      `Byte ${byteIdx + 1}/6 (${ch} = 0x${byteVal.toString(16).toUpperCase()}) · throw ${throwIdx + 1}/4 → ${packetWord} (digit ${activeDigit} = ${GLYPH_ALPHABET[activeDigit]})\n` +
      `4 base-6 throws encode 1 byte (6⁴ = 1,296 ≥ 256) · 0 ∆ · 1 ↻ · 2 ○ · 3 ∑ · 4 ∂ · 5 ⊥ (click die to inspect faces)`,
    );
  }
}

function clickGlyphDieSix({ x, y, turn, projectPoint }) {
  const period = 24;
  const t = ((turn % period) + period) % period;
  const [ry, rx] = getDieAnglesForTurn(t, 1);
  const sc = 0.56;

  let bestFace = -1;
  let bestZ = -Infinity;
  let bestDist = Infinity;
  for (const f of DIE_FACES) {
    const center3 = rotateDiePoint(f.n, ry, rx, sc);
    const [cx, cy, cz] = projectPoint(center3);
    const dist = Math.hypot(x - cx, y - cy);
    if (dist < 110 && (cz > bestZ + 0.05 || (Math.abs(cz - bestZ) <= 0.05 && dist < bestDist))) {
      bestFace = f.idx;
      bestZ = cz;
      bestDist = dist;
    }
  }
  if (bestFace >= 0) {
    dieInspectedFace = dieInspectedFace === bestFace ? (bestFace + 1) % 6 : bestFace;
  } else {
    dieInspectedFace = null;
  }
  return true;
}

export const studies = [
  {
    id: 'formal-dictionary-zigzag',
    title: 'Formal Dictionary · 64 Stations',
    group: 'Formal dictionary',
    day: 10,
    period: 64,
    previewTurn: 29,
    turnMs: 860,
    style: '3d',
    source: 'Geometry of Nothing · Frozen Dictionary v1 & Complete v2',
    sourceUrl: '/dao/dictionary/?view=dictionary',
    details:
      'Places all 64 frozen dictionary stations on the injective (−2)^k base-4 tetrahedral zigzag p(n) = T[d₀] − 2T[d₁] + 4T[d₂] (zero collisions, unit minimum separation). Directed dependency chords trace each station’s lineage back to earlier stations while Rule-0 node styling separates checked science constructions and impossibility walls from readings, ladidas, and turn protocols. Click any station node to open it in the Dictionary Studio.',
    draw: drawFormalDictionaryZigzag,
    onClick: clickFormalDictionaryZigzag,
  },
  {
    id: 'rubik-carry-return',
    title: 'Rubik Carry · 42 × 64 Return',
    group: 'Formal dictionary',
    day: 10,
    period: 64,
    previewTurn: 15,
    turnMs: 740,
    style: '3d',
    source: 'Geometry of Nothing · Station #64 rubik.body27 & #65 rubik.ruler42',
    sourceUrl: '/dao/dictionary/?station=rubik.ruler42',
    details:
      'Midpoint-filled {−1, 0, +1}³ cube of 27 cubies (1 immovable Way core + 6 octahedron axles + 12 edges + 8 parity-tetrahedron corners, 54 outward stickers) driven by the binary carry-depth ruler ctz(t) wired to (+X, +Y, +Z, −X, −Y, −Z). Every 90° face turn swaps its four moved corners between T_even and T_odd, and 42 sixty-four-tick choruses (2,688 = 42 × 64 ticks) return all 54 stickers home.',
    draw: drawRubikCarryReturn,
  },
  {
    id: 'hyper-jazz-rubik',
    title: 'Hyper-Jazz Rubik · 0D ↔ 5D',
    group: 'Formal dictionary',
    day: 10,
    period: 24,
    previewTurn: 12,
    turnMs: 1150,
    style: '3d',
    source: 'Geometry of Nothing · Station #66 hyper.breath & #67 hyper.barrington',
    sourceUrl: '/dao/dictionary/?view=hypercube',
    details:
      'Unfolds the d-dimensional 3^d puzzle from 0D Way (1 dot, 0 stickers) through 1D (3, 2), 2D (9, 12), 3D (27, 54), 4D Schlegel tesseract (81, 216), and 5D penteract triad (243 cubies, 810 stickers), executes cross-dimensional slice turns and a Barrington commutator, restores equator uniformity across slices, and contracts losslessly back to 0D.',
    draw: drawHyperJazzRubik,
  },
  {
    id: 'glyph-die-six',
    title: 'Glyph Die · ∆ ↻ ○ ∑ ∂ ⊥',
    group: 'Formal dictionary',
    day: 10,
    period: 24,
    previewTurn: 2,
    turnMs: 1150,
    profile: 'solid',
    style: '3d',
    source: 'Geometry of Nothing · Compression Board & Six-Glyph Packet Die',
    sourceUrl: '/dao/dictionary/?view=glyphs',
    details:
      'Solid three-dimensional six-faced die inscribing the six Geometry marks (0 ∆, 1 ↻, 2 ○, 3 ∑, 4 ∂, 5 ⊥) directly in each face’s local tangent plane so marks and corner pips foreshorten rigidly in 3D. Four base-six throws encode each packet byte (6⁴ = 1,296 ≥ 256). Click the die to turn and inspect each face.',
    draw: drawGlyphDieSix,
    onClick: clickGlyphDieSix,
  },
];
