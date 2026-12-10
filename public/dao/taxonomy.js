// Generative taxonomy, 6-bit rule signatures, containment chain ranks,
// spatial dimensions, and early film-draft lineage for all Dao studies.
//
// Rule bits (6-bit generative word [C, S, I, N, F, U]):
//   C (bit 0) · Carry       — +1 overflow promotes a completed turn to the next place, shell, or scale
//   S (bit 1) · Symmetry    — V4 parity split (dual tetrahedra), reflections, bilateral pillars, wheel/pair symmetry
//   I (bit 2) · Inversion   — x -> -x through 0, +/-omega conic bevel gears, 180 deg turnover, figure-8, pullback
//   N (bit 3) · Contains    — A subset B: simplex-in-cube, octahedron-in-cube, nested spheres, BCC center, tiered shells
//   F (bit 4) · Flow        — continuous field, Rankine vortex, DBM/null lightning, plasma/fluid spout, harmonic strings
//   U (bit 5) · Universal   — Minsky two-register GIVE/TAKE pouring tetrahedra, self-compiling dots, quantum rays

export const RULE_BITS = [
  { key: 'carry',     bit: 0, code: 'C', short: 'Carry',     label: 'Carry' },
  { key: 'symmetry',  bit: 1, code: 'S', short: 'Symmetry',  label: 'Symmetry' },
  { key: 'inversion', bit: 2, code: 'I', short: 'Inversion', label: 'Inversion' },
  { key: 'contains',  bit: 3, code: 'N', short: 'Within',    label: 'Within' },
  { key: 'flow',      bit: 4, code: 'F', short: 'Flow',      label: 'Flow' },
  { key: 'universal', bit: 5, code: 'U', short: 'Machine',   label: 'Machine' },
];

export const ORDER_MODES = [
  { key: 'created',    label: 'First drawn' },
  { key: 'complexity', label: 'Simplicity' },
  { key: 'dimension',  label: 'Dimension' },
  { key: 'contains',   label: 'Scale' },
  { key: 'rules',      label: 'Postulates' },
];

// The first Dao animation is "Geometry of Nothing". Its cuts are two threads, each listed here step by step in the
// order it was made: the eleven first films, and the twenty cuts of the loop (seventeen loop films and the three
// cell studies made for them). Each thread has one face, the cut that stands for it in the gallery; every other step
// is tucked behind its face as a draft, in order. /dao opens on the face of the first thread.
// Jos, 10 December 2026: "i like 5 and 18 as the faces for their threads"; "the answer is always "each step in order"".
export const THREADS = [
  {name: 'First films', face: 'film-early-inversion', steps: [
    'film-early-geometry-of-nothing', 'film-early-chapter-42', 'film-early-the-dao', 'film-early-futuro', 'film-early-inversion',
    'film-early-slow-cut', 'film-early-futuro-3d', 'film-early-the-dao-first', 'film-early-flat-opening', 'film-early-continuous-verse',
    'film-early-ten-thousand-things',
    // the gallery's own first redrawings of these films, 9 December 2026: cut down to a point, a ring and a disc
    'film-early-geometry-of-nothing-first-redrawing', 'film-early-chapter-42-first-redrawing', 'film-early-the-dao-first-redrawing',
    'film-early-futuro-first-redrawing', 'film-early-inversion-first-redrawing', 'film-early-slow-cut-first-redrawing',
    'film-early-futuro-3d-first-redrawing', 'film-early-the-dao-first-first-redrawing', 'film-early-flat-opening-first-redrawing',
    'film-early-continuous-verse-first-redrawing', 'film-early-ten-thousand-things-first-redrawing',
  ]},
  {name: 'The loop', face: 'film-root-3d-faceted-study', steps: [
    'film-root-test-insert', 'film-sol-2d-dao-2d-local-rules', 'film-sol-3d-dao-3d-faceted-study', 'film-root-test-composite',
    'film-root-2d-local-rules', 'film-sol-3d-dao-3d-faceted-study-v2', 'film-root-3d-faceted-study', 'film-root-3d-slower-fill',
    'film-root-2d-slower-fill', 'film-root-3d', 'film-root-2d', 'film-root-2d-fluid-inversion', 'film-root-3d-fluid-inversion',
    'film-root-final-2d', 'film-root-final', 'film-root-final-sliding-verse', 'film-root-zero-to-one', 'film-root-short-cut',
    'film-root-verse-handoff', 'film-root-cellular-grain',
    // the gallery's own first redrawings of fourteen of these, 9 December 2026
    'film-root-test-insert-first-redrawing', 'film-sol-3d-dao-3d-faceted-study-first-redrawing', 'film-root-test-composite-first-redrawing',
    'film-root-2d-local-rules-first-redrawing', 'film-sol-3d-dao-3d-faceted-study-v2-first-redrawing', 'film-root-3d-faceted-study-first-redrawing',
    'film-root-3d-slower-fill-first-redrawing', 'film-root-2d-slower-fill-first-redrawing', 'film-root-3d-first-redrawing', 'film-root-2d-first-redrawing',
    'film-root-2d-fluid-inversion-first-redrawing', 'film-root-3d-fluid-inversion-first-redrawing',
    'film-sol-2d-dao-2d-local-rules-first-redrawing', 'film-root-cellular-grain-first-redrawing',
  ]},
];
export const ENTRY = THREADS[0].face;

// Other iterative film cuts and workprint composites, mapped to their canonical milestone.
// - 1-layer commentary tests for The Returning Line
// - 3/7/8-layer commentary build-ups for Indra's Net and the Living Mirror
// - alternate polygon-interpolation cuts alongside To All Things (and Original Fill, preferred draft)
export const DRAFT_PARENTS = {
  ...Object.fromEntries(THREADS.flatMap(t => t.steps.filter(id => id !== t.face).map(id => [id, t.face]))),

  'film-text-studies-wang-bi-cellular-grain-comparison': 'film-text-studies-the-returning-line',
  'film-text-studies-zhuangzi-cellular-grain-comparison': 'film-text-studies-the-returning-line',
  'film-text-studies-liu-hui-across-the-seam': 'film-text-studies-the-returning-line',

  'film-geometry-of-nothing-sourcebook-infinite-angles': 'film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror',
  'film-geometry-of-nothing-sourcebook-infinite-angles-and-no-angle': 'film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror',
  'film-geometry-of-nothing-sourcebook-dao-42-and-the-returning-passages': 'film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror',
  'film-geometry-of-nothing-sourcebook-passages-in-turn': 'film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror',
  'film-geometry-of-nothing-sourcebook-passages-in-turn-chaptered': 'film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror',

  'film-polygons-radial-polygons': 'film-polygons-to-all-things',
  'film-polygons-the-fourth-corner': 'film-polygons-to-all-things',
  'film-polygons-one-edge-at-a-time': 'film-polygons-to-all-things',
  'film-polygons-open-circle': 'film-polygons-to-all-things',
};

// Explicit concept & synonym keywords so natural recall ("turing complete two tetrahedrons",
// "conic gears", "lightning", "minsky", "pouring", "figure 8") finds the exact study immediately.
const EXTRA_TAGS = {
  'dual-tetrahedra': 'turing complete minsky two counter machine two tetrahedra two tetrahedrons pouring registers give take universal computation parity vs registers',
  'shapes-1-tetra': 'turing complete two pouring pyramids two tetrahedra two tetrahedrons minsky two counter give take inventory transfer registers',
  'two-registers': 'turing complete minsky two counter machine give take doubling program two registers universal computation',
  'verse-program': 'turing complete compiled give instructions self running verse machine',
  'compact-assembler': 'turing complete self compiling universal dot assembler compiler bitstream',
  'dots-compile': 'turing complete self hosting compiler dots compile themselves universal machine',
  'seed-handoff': 'self replicating seed handoff universal machine checkpoint',
  'one-two-three-link': 'turing interpreter wheel word printer host',
  'rps-bevel-gears': 'conic gears conical gears bevel gears coaxial tip to tip tetrahedral gears central pinion counter rotating rock paper scissors',
  'rps-spur-gears': 'conic gears spur gears tetrahedral gears interlocking counter rotating rock paper scissors',
  'rosetta-tip-to-tip': 'conic tip to tip budding tetrahedra two tetrahedrons',
  'rosetta-stella-36': 'stella octangula two interlocking tetrahedra two tetrahedrons dual parity',
  'rosetta-lightcone-36': 'conic vocal lightcone double cone tip to tip',
  'rosetta-nested-36': 'nested tetrahedra two tetrahedrons containment falsification',
  'plasma-dual-tetra-spout': 'two tetrahedrons dual tetrahedron fluid plasma spout lightning',
  'plasma-double-cone-spout': 'conic double cone lightcone helical fluid plasma spout',
  'simplex-in-cube': 'two tetrahedra two tetrahedrons stella octangula parity in cube',
  'smush-stella': 'stella octangula shared octahedron two tetrahedra stellation',
  'common-tip-inverse': 'inverse tetrahedra two tetrahedrons common tip inversion',
  'one-clock-carry-spheres': 'branching tetrahedra fractal carry spheres',
  'double-tetrahedron-whole-turn': 'double tetrahedron two tetrahedrons fourth bit carry',
  'four-bit-sections': 'double tetrahedron four bits 4d slice',
  'king-wen-pairs-3d': 'double tetrahedron two tetrahedrons king wen pairs i ching',
  'iching-unified-perspective': 'unified 2d 3d perspective reading angle stella octangula two cubes shuogua parity tetrahedra turnover i ching yijing',
  'xiantian-circle-square': 'shao yong xiantian circle square fangyuan tu leibniz bouvet binary 64 hexagrams i ching yijing shuogua antipodal',
  'spiking-neuron-carry': 'spiking neuron lif leaky integrate and fire action potential refractory neural',
  'fitzhugh-nagumo-wave': 'fitzhugh nagumo excitable wave ring neural threshold',
  'mra-goosebumps-shell': 'mra cerebral arteries circle of willis frisson goosebumps cortical shell',
  'mra-laugh-release': 'mra cerebral arteries circle of willis laugh release zero reset',
  'spatial-tensor-ux': 'spatial tensor ternary logic gates neural',
  'shi-mikado-sticks': 'yarrow stalks dayan divination mikado sticks 50 49',
  'plexus-ruled-loom': 'string art hyperbolic paraboloid ruled surface saddle harp',
  'bottle-swirling-vortex': 'rankine vortex water tornado two bottles air core',
  'dbm-forked-lightning': 'dbm dielectric breakdown laplacian forked lightning',
  'null-lightning-back-forth': 'kirchhoff return stroke stepped leader null point lightning',
  'eight-fill-and-empty': 'bernoulli lemniscate figure eight figure 8',
  'free-will-peres-33': 'kochen specker peres 33 rays laplace demon free will theorem conway',
  'angkor-wat-mandala-build': 'angkor wat pancaratha quincunx gpr sonnemann trouve gold axis',
  'angkor-wat-function-layers': 'angkor wat d4 dihedral mandala scan parity composable grammar',
  'angkor-wat-quarries-and-barays': 'angkor wat phnom kulen lidar spirals west baray east baray',
  'angkor-wat-corbel-and-sand-mechanics': 'angkor wat matric suction rankine corbel flying buttress heyman',
};

// Explicit 6-bit generative rule masks [C, S, I, N, F, U] (bits 0..5) pinned where
// lyrical Elements prose deliberately omits raw keyword tokens.
const RULE_MASKS = {
  'nested-spheres-carry': 13,
  'single-clock-branch': 1,
  'sphere-formation-3d-clean': 8,
  'lightning-vs-carry': 17,
  'tree-3d': 24,
  'calm-shapes': 1,
  'nested-eight': 11,
  'third-turn': 1,
  'two-registers': 32,
  'seven-space-eight-turns': 5,
  'four-writes': 1,
  'carry-one-corner': 1,
  'carry-driven-tips': 5,
  'double-tetrahedron-whole-turn': 11,
  'dimensional-lift': 1,
  'sphere-kernel': 5,
  'across-square': 14,
  'fourth-point': 1,
  'fourth-corner-fork': 10,
  'clock-sphere': 1,
  'shared-event': 2,
  'film-polygons-the-fourth-corner': 1,
  'film-polygons-open-circle': 8,
  'film-root-2d-slower-fill': 1,
  'film-root-2d': 1,
  'film-root-3d-faceted-study': 8,
  'film-root-3d-fluid-inversion': 22,
  'film-root-3d-slower-fill': 2,
  'film-root-3d': 1,
  'film-root-cellular-grain': 20,
  'film-root-final-2d': 2,
  'film-root-final-sliding-verse': 6,
  'film-root-zero-to-one': 4,
  'film-root-test-composite': 1,
  'film-root-test-insert': 1,
  'film-sol-3d-dao-3d-faceted-study-v2': 3,
  'film-sol-3d-dao-3d-faceted-study': 3,
  'film-text-studies-liu-hui-across-the-seam': 1,
  'film-text-studies-the-returning-line': 1,
  'film-early-chapter-42': 1,
  'film-early-continuous-verse': 2,
  'film-early-ten-thousand-things': 1,
  'film-early-the-dao-first': 1,
  'film-geometry-of-nothing-sourcebook-infinite-angles-and-no-angle': 1,
  'film-geometry-of-nothing-sourcebook-infinite-angles': 1,
  'film-geometry-of-nothing-sourcebook-indras-net-and-the-living-mirror': 10,
  'film-geometry-of-nothing-sourcebook-dao-42-and-the-returning-passages': 1,
  'untilt-rgb-cube': 1,
  'bcc-multigrid-prolongation': 10,
  'mc33-decider': 2,
  'dual-contouring': 2,
  'rosetta-double-blind': 10,
  'rosetta-minimal-10': 11,
  'rosetta-minimal-16': 10,
  'ase-qi': 5,
  'decrease-increase-crowley': 2,
  'return-waxing-waning': 6,
  'king-wen-pairs-3d': 7,
  'hexagram-projection': 22,
  'king-wen-six-dots': 2,
  'king-wen-nested-spheres': 11,
  'unified-master-framework': 42,
  'unbuilt-pyramid': 8,
  'four-dials-machine': 1,
  'connes-five-letters': 6,
  'five-counting-machines': 3,
  'inca-khipu-tree': 1,
  'inca-yupana-khipu': 1,
  'mra-goosebumps-shell': 17,
  'spatial-tensor-ux': 17,
  'plexus-rank1-pinch': 16,
  'shi-mikado-sticks': 1,
  'bottle-swirling-vortex': 24,
  'zen-eight-pure-bolt': 20,
  'rps-bevel-gears': 7,
  'rps-spur-gears': 7,
  'free-will-spin-101': 39,
  'free-will-peres-33': 39,
  'free-will-twin-lightcones': 3,
  'rosetta-tip-to-tip': 3,
  'rosetta-stella-36': 15,
  'rosetta-nested-36': 11,
  'relation-eigen-3d': 3,
  'relation-sky-earth-wheel': 3,
  'ladder-bcc-isotropy': 27,
  'ladder-unitary-dirac': 44,
  'ladder-pauli-shells': 8,
  'ladder-higgs-gauge': 8,
  'angkor-wat-function-layers': 10,
  'angkor-wat-quarries-and-barays': 8,
};

// Inverse 6-bit Gray code rank so adjacent masks in "Rule Bits" ordering differ by 1 bit.
export function grayRank(mask) {
  let n = mask & 63;
  let inv = 0;
  while (n) {
    inv ^= n;
    n >>= 1;
  }
  return inv;
}

export function hammingDistance(a, b) {
  let x = (a ^ b) & 63;
  let d = 0;
  while (x) {
    x &= x - 1;
    d++;
  }
  return d;
}

export function classifyStudy(s, modName, is3D, viewNote = '') {
  const id = s.id;
  const hay = [
    id,
    s.title,
    s.group || '',
    s.details || '',
    viewNote,
    EXTRA_TAGS[id] || '',
  ].join(' ').toLowerCase();

  // Dimension: 1 = 0D/1D bit/tape/point, 2 = 2D planar, 3 = 3D spatial, 4 = 4D / multi-scale tower / spacetime lightcone
  let dim = is3D ? 3 : 2;
  if (/4d|plexus-|lightcone|four-bit-sections|evoked-earned-carry-cubes|nested-spheres-carry|king-wen-nested-spheres|third-turn/.test(id)) {
    dim = 4;
  } else if (!is3D && /tiny-kernel|word-writes-itself|compact-assembler|dots-compile|bottlenecks|one-dot-on-carry|carry-center|zero-to-one/.test(id)) {
    dim = 1;
  }

  // 6 Generative Rule Bits [C, S, I, N, F, U]
  const carry = /carry|overflow|eighth turn|ninth|next scale|next place|leap-across|third-turn|nested-eight|eight-turns|stellation|2\^k|dyadic|khipu|yupana|wampum|rosary|spiking-neuron|binary count|twelve-place|handoff|child/.test(hay);
  const symmetry = /parity|tetrahedr|stella|pillar|wheel|pair|dual|mirror|symmetric|reflected|reflection|even.*odd|checkerboard|bevel|spur|ichthys|king-wen|hexagram|equilateral|octahedr|antipodal/.test(hay);
  const inversion = /inver|revers|oppos|turnover|180|lemniscate|figure-eight|eight-fill|zen-eight|evoked-eight|back-forth|bevel|spur|counterclockwise|antipodal|rp2|complement|flip|return-waxing|ricochet|waterspout|pullback|retreat|retract|diminish/.test(hay);
  const contains = /nested|inside|contain|in-cube|octahedr|bcc|two-cubes|stacked|ziggurat|pyramid|dome|shells|multigrid|hierarchy|ladder|tree-3d|sphere-formation|subdivid|annulus|indra/.test(hay);
  const flow = /lightning|vortex|tornado|plasma|fluid|spout|glug|dbm|corona|magneto|lemniscate|zen-eight|harp|loom|wave|mra|frisson|laugh|ricochet|cellular|excitable/.test(hay);
  const universal = /turing|two-registers|dual-tetrahedra|shapes-1-tetra|pouring|inventory|give.*take|compiler|assembler|dots-compile|seed-handoff|verse-program|interpreter|peres|kochen|spin-101|dirac|qca|quantum|hilbert/.test(hay);

  let bits = [carry, symmetry, inversion, contains, flow, universal];
  if (!bits.some(Boolean)) bits[0] = true; // minimal unit/carry tick
  if (RULE_MASKS[id] != null) {
    const pinned = RULE_MASKS[id];
    bits = RULE_BITS.map((_, i) => Boolean(pinned & (1 << i)));
  }
  const hasFlow = bits[4];

  let mask = 0;
  let weight = 0;
  bits.forEach((on, i) => {
    if (on) {
      mask |= 1 << i;
      weight++;
    }
  });

  const bitWord = bits.map(b => (b ? '1' : '0')).join('');
  const bitCodes = RULE_BITS.filter((_, i) => bits[i]).map(r => r.code).join('·');
  const bitNames = RULE_BITS.filter((_, i) => bits[i]).map(r => r.short).join(' · ');

  // Containment chain rank (0 = Point/Origin -> 8 = Continuous Field / 4D Loom)
  let containRank = 4;
  if (/zero-to-one|one-dot-on-carry|tiny-kernel|carry-center|geometry-of-nothing|chapter-42/.test(id)) containRank = 0;
  else if (dim === 1) containRank = 1;
  else if (dim === 2 && modName === 'films') containRank = 2;
  else if (dim === 2) containRank = 2.5;
  else if (/tetra|rps-|common-tip|shapes-1|rosetta-tip|fourth-point/.test(id)) containRank = 3;
  else if (/cross-|six-vs-eight|smush-stella|octahedr|inverted-faces/.test(id)) containRank = 4;
  else if (/simplex-in-cube|honest-cube|untilt-rgb|tilted-grayscale|top-down-color|rgb-hsl|mc33|dual-contouring/.test(id)) containRank = 5;
  else if (/bcc-|two-cubes|tree-|ziggurat|pyramid|ladder-|jacobs-|ankh|coherent-|unified-|glyph-ladder/.test(id)) containRank = 6;
  else if (/nested-spheres|king-wen-nested|evoked-earned|third-turn|pure-math-3d|one-clock-carry|i-ching-64|hexagram-projection|iching-unified-perspective|xiantian-circle-square|ase-qi/.test(id)) containRank = 7;
  else if (hasFlow || dim === 4) containRank = 8;

  const complexity = weight * 10 + dim * 3 + Math.min(9, Math.log2(Math.max(2, s.period || 8)));
  const draftOf = DRAFT_PARENTS[id] || null;

  return {
    dim,
    dimLabel: dim + 'D',
    mask,
    gray: grayRank(mask),
    weight,
    bitWord,
    bitCodes,
    bitNames,
    bits,
    containRank,
    complexity,
    isDraft: Boolean(draftOf),
    draftOf,
    tags: EXTRA_TAGS[id] || '',
  };
}
