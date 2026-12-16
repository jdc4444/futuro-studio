// Five-Axis Generative Taxonomy for futuro.studio/dao:
//   1. Big-Count Time-Based Drafts (R<round>:B<beat>, creation timeline, stepped draft chains)
//   2. Layers of Abstraction (L0 Seed/Bit -> L1 Axes/Stroke -> L2 Planar Cut -> L3 Ruled Frame
//                             -> L4 Mechanism/Game -> L5 Surveyed World -> L6 Unified Canon)
//   3. Spatial & Projective Dimensions (0D/1D, 2D, 3D, 4D)
//   4. Structural Isomorphisms (7 cross-domain equivalence classes + α-normalized shapeHash)
//   5. Big-Chart Clusters (10 domain clusters, with "Site & Process" as its own dedicated cluster)
//
// Plus the 6-bit generative postulate word [C, S, I, N, F, U] (Carry, Symmetry, Inversion,
// Within, Flow, Machine) and Gray-code neighbor navigation.

export const RULE_BITS = [
  { key: 'carry',     bit: 0, code: 'C', short: 'Carry',     label: 'Carry' },
  { key: 'symmetry',  bit: 1, code: 'S', short: 'Symmetry',  label: 'Symmetry' },
  { key: 'inversion', bit: 2, code: 'I', short: 'Inversion', label: 'Inversion' },
  { key: 'contains',  bit: 3, code: 'N', short: 'Within',    label: 'Within' },
  { key: 'flow',      bit: 4, code: 'F', short: 'Flow',      label: 'Flow' },
  { key: 'universal', bit: 5, code: 'U', short: 'Machine',   label: 'Machine' },
];

export const ORDER_MODES = [
  { key: 'bigcount',   label: 'Big Count' },
  { key: 'layer',      label: 'Layer' },
  { key: 'dimension',  label: 'Dimension' },
  { key: 'iso',        label: 'Isomorphism' },
  { key: 'cluster',    label: 'Cluster' },
  { key: 'complexity', label: 'Simplicity' },
  { key: 'rules',      label: 'Postulates' },
];

// Axis 2: Seven-rung Constructive Abstraction Ladder (L0..L6)
export const LAYERS_LADDER = [
  { level: 0, code: 'L0', short: 'Seed',      label: 'L0 · Seed & Bit (○/●)' },
  { level: 1, code: 'L1', short: 'Stroke',    label: 'L1 · Axes & Stroke (+)' },
  { level: 2, code: 'L2', short: 'Planar',    label: 'L2 · Planar Cut (△)' },
  { level: 3, code: 'L3', short: 'Ruled 3D',  label: 'L3 · 3D Ruled Frame (○)' },
  { level: 4, code: 'L4', short: 'Mechanism', label: 'L4 · Mechanism & Game (△▽)' },
  { level: 5, code: 'L5', short: 'Survey',    label: 'L5 · Surveyed World (÷7)' },
  { level: 6, code: 'L6', short: 'Canon',     label: 'L6 · Unified Canon & Proof (★)' },
];

// Axis 4: Seven Cross-Domain Structural Isomorphisms (+ α-normalized Visual Lean shapeHash)
export const ISOMORPHISMS = [
  {
    id: 'iso-carry',
    code: '0111→1000',
    short: 'Ripple Carry',
    label: 'Dyadic & Positional Ripple Carry (one whole turn counts as one)',
    shapeHash: '77e722d216c0c48c',
    color: '#d89a43',
  },
  {
    id: 'iso-pentad',
    code: 'E(P(y))=y',
    short: 'Split Idempotent',
    label: 'Lawvere Split Idempotent Pentad (Acoustics ≡ Clearing ≡ Lease ≡ Census ≡ Small Room)',
    shapeHash: '2873a7c149bb9d8e',
    color: '#38bdf8',
  },
  {
    id: 'iso-loom',
    code: '>< ↔ <>',
    short: 'Ruled Waist',
    label: 'Doubly Ruled Straight-Thread Waist >< ↔ Bicone Chamber <>',
    shapeHash: '2ea42bbc548b671d',
    color: '#24bc60',
  },
  {
    id: 'iso-turn',
    code: 'c ↔ −c',
    short: 'SO(4) / S³ Turn',
    label: 'Optical Afterimage, S³ Crease & SO(4) 1-3-3-1 Half-Turn Involution',
    shapeHash: 'e5ee16173e938801',
    color: '#9c44ee',
  },
  {
    id: 'iso-parity',
    code: 'V₄ · T₊⊔T₋',
    short: 'Dual Parity',
    label: 'Stella Octangula V₄ Parity Split & Interlocking Counter-Rotations',
    shapeHash: '14ee3668d9281684',
    color: '#f57018',
  },
  {
    id: 'iso-wave',
    code: '∑ Walsh/ω',
    short: 'Harmonic Field',
    label: 'Rademacher Square-Wave & Harmonic Field Superposition',
    shapeHash: '732fe1f181716610',
    color: '#346ef0',
  },
  {
    id: 'iso-star',
    code: '0* = 1',
    short: 'Star Closure',
    label: 'Kleene Star Idempotence (A*)* = A*, Self-Compilation & Version Carry',
    shapeHash: 'efa6518ceea4de88',
    color: '#de224c',
  },
];
export const ISO_BY_ID = Object.fromEntries(ISOMORPHISMS.map(x => [x.id, x]));

// Axis 5: Ten Clusters in "The Big Chart" (with "Site & Process" as its own dedicated cluster!)
export const BIG_CHART_CLUSTERS = [
  { id: 'dao-changes',      short: 'Dao & Changes',    label: 'Dao, Spheres & Book of Changes',   color: '#eebe18', index: 0 },
  { id: 'lightning-vortex', short: 'Lightning & ∞',    label: 'Lightning, Figure-Eight & Vortex', color: '#0eb2d6', index: 1 },
  { id: 'clocks-counters',  short: 'Clocks',           label: 'Clocks, Escapements & Counters',   color: '#f57018', index: 2 },
  { id: 'calendars-sky',    short: 'Calendars',        label: 'Calendars, Precession & Sky',      color: '#d89a43', index: 3 },
  { id: 'games-rooms',      short: 'Games & Rooms',    label: 'Games, Dice & Symmetric Rooms',    color: '#9c44ee', index: 4 },
  { id: 'engines-chips',    short: 'Engines & Chips',  label: 'Engines, Silicon & Visual Lean',   color: '#de224c', index: 5 },
  { id: 'fields-looms',     short: 'Fields & Looms',   label: 'Fields, Waves, Harps & Looms',     color: '#24bc60', index: 6 },
  { id: 'lattices-ladders', short: 'Lattices',         label: 'Lattices, Ladders & Glyphs',       color: '#346ef0', index: 7 },
  { id: 'temples-films',    short: 'Temples & Films',  label: 'Temples, Precincts & Early Films', color: '#14b8a6', index: 8 },
  { id: 'site-process',     short: 'Site & Process',   label: 'Site Architecture & Process Work', color: '#f4f5f1', index: 9 },
];
export const CLUSTER_BY_ID = Object.fromEntries(BIG_CHART_CLUSTERS.map(c => [c.id, c]));

// Stepped time-based draft threads (early Dao films + loop cuts + coin-figure 00..08 + versions)
export const THREADS = [
  {name: 'The Dao', face: 'film-early-inversion', steps: [
    'film-early-geometry-of-nothing', 'film-early-chapter-42', 'film-early-the-dao', 'film-early-futuro',
    'film-early-inversion', 'film-early-slow-cut', 'film-early-futuro-3d', 'film-early-the-dao-first',
    'film-early-flat-opening', 'film-early-continuous-verse', 'film-early-ten-thousand-things',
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
    'film-root-test-insert-first-redrawing', 'film-sol-3d-dao-3d-faceted-study-first-redrawing', 'film-root-test-composite-first-redrawing',
    'film-root-2d-local-rules-first-redrawing', 'film-sol-3d-dao-3d-faceted-study-v2-first-redrawing', 'film-root-3d-faceted-study-first-redrawing',
    'film-root-3d-slower-fill-first-redrawing', 'film-root-2d-slower-fill-first-redrawing', 'film-root-3d-first-redrawing', 'film-root-2d-first-redrawing',
    'film-root-2d-fluid-inversion-first-redrawing', 'film-root-3d-fluid-inversion-first-redrawing',
    'film-sol-2d-dao-2d-local-rules-first-redrawing', 'film-root-cellular-grain-first-redrawing',
  ]},
  {name: 'Three coins in SO(4)', face: 'coin-so4-pascal-horizon', steps: [
    'coin-so4-draft-00', 'coin-so4-draft-01', 'coin-so4-draft-02', 'coin-so4-draft-03',
    'coin-so4-draft-04', 'coin-so4-draft-05', 'coin-so4-draft-06', 'coin-so4-draft-07',
    'coin-so4-pascal-horizon',
  ]},
];
export const ENTRY = 'ase-qi';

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

const EXTRA_TAGS = {
  'wordcel': 'sator solari station letters fourth dimension hypercube glyph die transparent square faces game',
  'dual-tetrahedra': 'turing complete minsky two counter machine two tetrahedra two tetrahedrons pouring registers give take universal computation parity vs registers engine',
  'shapes-1-tetra': 'turing complete two pouring pyramids two tetrahedra two tetrahedrons minsky two counter give take inventory transfer registers engine',
  'two-registers': 'turing complete minsky two counter machine give take doubling program two registers universal computation engine',
  'verse-program': 'turing complete compiled give instructions self running verse machine engine',
  'compact-assembler': 'turing complete self compiling universal dot assembler compiler bitstream engine',
  'dots-compile': 'turing complete self hosting compiler dots compile themselves universal machine engine',
  'seed-handoff': 'self replicating seed handoff universal machine checkpoint engine',
  'one-two-three-link': 'turing interpreter wheel word printer host engine',
  'rps-bevel-gears': 'conic gears conical gears bevel gears coaxial tip to tip tetrahedral gears central pinion counter rotating rock paper scissors game mushiken',
  'rps-spur-gears': 'conic gears spur gears tetrahedral gears interlocking counter rotating rock paper scissors game mushiken',
  'rosetta-tip-to-tip': 'conic tip to tip budding tetrahedra two tetrahedrons',
  'rosetta-stella-36': 'stella octangula two interlocking tetrahedra two tetrahedrons dual parity',
  'rosetta-lightcone-36': 'conic vocal lightcone double cone tip to tip',
  'rosetta-nested-36': 'nested tetrahedra two tetrahedrons containment falsification',
  'plasma-dual-tetra-spout': 'two tetrahedrons dual tetrahedron fluid plasma spout lightning',
  'plasma-double-cone-spout': 'conic double cone lightcone helical fluid plasma spout',
  'simplex-in-cube': 'two tetrahedra two tetrahedrons stella octangula parity in cube',
  'smush-stella': 'stella octangula shared octahedron two tetrahedra stellation',
  'common-tip-inverse': 'inverse tetrahedra two tetrahedrons common tip inversion',
  'one-clock-carry-spheres': 'branching tetrahedra fractal carry spheres clock',
  'double-tetrahedron-whole-turn': 'double tetrahedron two tetrahedrons fourth bit carry',
  'four-bit-sections': 'double tetrahedron four bits 4d slice',
  'king-wen-pairs-3d': 'double tetrahedron two tetrahedrons king wen pairs i ching',
  'iching-unified-perspective': 'unified 2d 3d perspective reading angle stella octangula two cubes shuogua parity tetrahedra turnover i ching yijing',
  'xiantian-circle-square': 'shao yong xiantian circle square fangyuan tu leibniz bouvet binary 64 hexagrams i ching yijing shuogua antipodal clock calendar',
  'spiking-neuron-carry': 'spiking neuron lif leaky integrate and fire action potential refractory neural',
  'fitzhugh-nagumo-wave': 'fitzhugh nagumo excitable wave ring neural threshold',
  'mra-goosebumps-shell': 'mra cerebral arteries circle of willis frisson goosebumps cortical shell',
  'mra-laugh-release': 'mra cerebral arteries circle of willis laugh release zero reset',
  'spatial-tensor-ux': 'spatial tensor ternary logic gates neural',
  'shi-mikado-sticks': 'yarrow stalks dayan divination mikado sticks 50 49 game',
  'plexus-ruled-loom': 'string art hyperbolic paraboloid ruled surface saddle harp loom',
  'bottle-swirling-vortex': 'rankine vortex water tornado two bottles air core',
  'dbm-forked-lightning': 'dbm dielectric breakdown laplacian forked lightning',
  'null-lightning-back-forth': 'kirchhoff return stroke stepped leader null point lightning',
  'eight-fill-and-empty': 'bernoulli lemniscate figure eight figure 8',
  'free-will-peres-33': 'kochen specker peres 33 rays laplace demon free will theorem conway game',
  'angkor-wat-mandala-build': 'angkor wat pancaratha quincunx gpr sonnemann trouve gold axis temple',
  'angkor-wat-function-layers': 'angkor wat d4 dihedral mandala scan parity composable grammar temple',
  'angkor-wat-quarries-and-barays': 'angkor wat phnom kulen lidar spirals west baray east baray temple',
  'angkor-wat-corbel-and-sand-mechanics': 'angkor wat matric suction rankine corbel flying buttress heyman temple',
  'formal-dictionary-zigzag': 'formal dictionary 64 stations 72 stations jazz carry zigzag topological dag rule 0 science art rosetta postulates site process meta',
  'rubik-carry-return': 'rubik cube rubiks cube 3x3x3 27 cubies 54 stickers binary carry ruler ctz 42 64 2688 parity tetrahedra game',
  'hyper-jazz-rubik': 'hyper rubik hypercube 0d 1d 2d 3d 4d 5d tesseract penteract 81 216 243 810 barrington gray commutator equator contraction game',
  'glyph-die-six': 'glyph die six face die base 6 packet encoding solari compression delta turn way sigma partial ortho game',
  'first-question-favourite-colour': 'favorite favourite color colour wheel rgb cube hexagon hue afterimage complement grey gray first question start where you are',
  'endless-stair-hidden-carry': 'endless staircase penrose stairs necker cube schroder impossible figure illusion hexagon isometric hidden carry line of sight',
  'first-question-favourite-number': 'favorite favourite number count zero one two three four five six seven eight carry first question start where you are',
  'first-question-which-way': 'which way facing direction right left up down toward away axis cross first question start where you are',
  'first-question-favourite-shape': 'favorite favourite shape point line triangle square tetrahedron sphere first question start where you are',
  'first-question-left-or-right': 'left right yes no one bit flip first question start where you are',
  'first-question-how-old': 'how old age years count zero to sixty-three first question start where you are clock',
  'first-question-favourite-note': 'favorite favourite note sound do re mi fa sol la ti solfege scale degree first question start where you are',
  'first-question-which-month': 'which month twelve waxing waning year birthday first question start where you are calendar',
  'site-big-chart-constellation': 'big chart cluster map constellation site process meta overview',
  'site-dao-visual-standard': 'dao visual standard hairline whisper one shot process site meta',
  'site-superstack-0002-ledger': 'superstack 0002 stroke sequence figure ledger alt layer process site meta',
  'site-twelve-knot-project-atlas': 'twelve knots figure eight big picture project atlas site process meta',
  'site-isomorphism-pentad': 'shapehash pentad isomorphism five fields 2873a7c149bb9d8e site process meta',
  'site-stones-ring-69-home': 'stones ring 69 home 88 precedent primary source audit 1521 site process meta',
  'site-three-magi-beat-spiral': 'three magi fable astra carbon 179 beats router ring site process meta',
};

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
  'formal-dictionary-zigzag': 47,
  'rubik-carry-return': 15,
  'hyper-jazz-rubik': 15,
  'glyph-die-six': 15,
  'always-blue-carry-ball': 11,
  'coin-so4-pascal-horizon': 6,
  'small-room-hyperoctahedral': 10,
  'visual-lean-proof-engine': 47,
  'kleene-star-nothing-new-engine': 33,
  'wormhole-falcon-fly-loop': 20,
  'site-big-chart-constellation': 63,
  'site-dao-visual-standard': 22,
  'site-superstack-0002-ledger': 9,
  'site-twelve-knot-project-atlas': 29,
  'site-isomorphism-pentad': 43,
  'site-stones-ring-69-home': 9,
  'site-three-magi-beat-spiral': 49,
};

export function grayRank(mask) {
  let n = mask & 63, inv = 0;
  while (n) { inv ^= n; n >>= 1; }
  return inv;
}

export function hammingDistance(a, b) {
  let x = (a ^ b) & 63, d = 0;
  while (x) { x &= x - 1; d++; }
  return d;
}

// Assign every figure to its exact cluster in "The Big Chart" (with "Site & Process" dedicated!)
function assignCluster(id, modName, hay, draftOf) {
  const baseId = draftOf || id;

  // 10. Dedicated "Site & Process" Cluster (visuals ABOUT /dao & our generative process itself!)
  if (
    modName === 'site-and-process' ||
    baseId.startsWith('site-') ||
    baseId === 'formal-dictionary-zigzag' ||
    baseId === 'glyph-symbol-edition-reader'
  ) {
    return 'site-process';
  }

  // 4. Calendars & Sky
  if (
    /stonehenge|jantar-mantar|mayan-yuga|cosmic-turtle|great-year|return-waxing-waning|first-question-which-month|meru-babel-tree-galileo|axis-mundi-nut-ouroboros|antikythera|day-earth-notes/.test(baseId)
  ) {
    return 'calendars-sky';
  }

  // 3. Clocks & Counters
  if (
    /su-song|switch-twelve-face|sabbath-big-count|rosary-decade|clock-sphere|single-clock-branch|one-clock-carry|four-dials-machine|five-counting-machines|khipu|yupana|wampum|eight-turns|nested-eight|third-turn|first-question-how-old|first-question-favourite-number/.test(baseId) ||
    modName === 'counters' && !/two-registers|verse-program|dots-compile|compact-assembler|seed-handoff|dual-tetrahedra/.test(baseId)
  ) {
    return 'clocks-counters';
  }

  // 5. Games & Symmetric Rooms
  if (
    /always-blue|coin-so4|kind-move|babel-markov|small-room|rubik|glyph-die|sator|dreidel|wordcel|rps-bevel|rps-spur|shi-mikado|free-will|endless-stair/.test(baseId)
  ) {
    return 'games-rooms';
  }

  // 6. Engines, Silicon Chips & Visual Lean
  if (
    modName === 'chip-ladder' ||
    baseId.startsWith('chip-') ||
    /babbage|jacquard|tide-predicter|tide-gauge|two-registers|dual-tetrahedra|shapes-1-tetra|verse-program|dots-compile|compact-assembler|seed-handoff|one-two-three-link|visual-lean|kleene-star|wormhole-falcon|bypass-1-silicon|bypass-2-adaptive/.test(baseId)
  ) {
    return 'engines-chips';
  }

  // 2. Lightning, Figure-Eight & Vortex
  if (
    modName === 'vortex-lightning' ||
    /lightning|vortex|tornado|zen-eight|eight-fill|evoked-eight|plasma-/.test(baseId)
  ) {
    return 'lightning-vortex';
  }

  // 7. Fields, Waves, Harps & Ruled Looms
  if (
    modName === 'harp' ||
    modName === 'fields-and-waves' ||
    modName === 'neural' ||
    /plexus-|faraday|maxwell|fold-strip|places-are-waves|fidelity-dial|depends-on-your-angle|string-shape|string-octaves|cats-cradle|light-on-a-line|light-in-a-cube|spiking-neuron|fitzhugh|mra-|spatial-tensor/.test(baseId)
  ) {
    return 'fields-looms';
  }

  // 9. Temples, Surveyed Precincts & Early Films
  if (
    modName === 'films' ||
    baseId.startsWith('film-') ||
    /angkor-wat|giza-petrie|unbuilt-pyramid|postulate-ziggurat|regge-paper-dome|caral-teotihuacan-delphi|unified-all-eras/.test(baseId)
  ) {
    return 'temples-films';
  }

  // 1. Dao, Spheres & Book of Changes
  if (
    modName === 'spheres' ||
    modName === 'changes' ||
    /king-wen|hexagram|iching|i-ching|xiantian|ase-qi|decrease-increase|first-question/.test(baseId)
  ) {
    return 'dao-changes';
  }

  // 8. Lattices, Ladders & Glyphs
  return 'lattices-ladders';
}

// Assign every figure to its primary Structural Isomorphism class
function assignIsomorphism(id, clusterId, bits, hay) {
  if (/visual-lean|site-isomorphism-pentad|small-room|switch-twelve-face|glyph-witness|glyph-symbol|rosetta-double-blind/.test(id)) {
    return 'iso-pentad';
  }
  if (/kleene-star|dots-compile|compact-assembler|verse-program|two-registers|dual-tetrahedra|shapes-1-tetra|jacquard|babel-markov|site-superstack-0002|site-stones-ring|formal-dictionary/.test(id)) {
    return 'iso-star';
  }
  if (/plexus-|harp|bottle-swirling|lightcone|double-cone|site-dao-visual-standard|caral-teotihuacan/.test(id)) {
    return 'iso-loom';
  }
  if (/coin-so4|wormhole-falcon|first-question-favourite-colour|top-down-color|untilt-rgb|tilted-grayscale|zen-eight|eight-fill|evoked-eight|king-wen-pairs|common-tip-inverse|film-early-inversion|fluid-inversion/.test(id)) {
    return 'iso-turn';
  }
  if (/faraday|maxwell|fold-strip|places-are-waves|string-|cats-cradle|tide-|fitzhugh|mra-|great-year|sound|favourite-note/.test(id)) {
    return 'iso-wave';
  }
  if (/stella|simplex-in-cube|rps-|rubik|bcc-|angkor-wat-function|xiantian|dual-contouring|mc33|kind-move/.test(id) || (bits[1] && !bits[0])) {
    return 'iso-parity';
  }
  return 'iso-carry';
}

// Assign every figure to its primary Constructive Abstraction Layer (L0..L6)
function assignLayer(id, modName, dim, clusterId, isDraft) {
  if (/tiny-kernel|zero-to-one|one-dot-on-carry|carry-center|first-question-left-or-right/.test(id)) {
    return 0;
  }
  if (/visual-lean|kleene-star|site-big-chart|site-twelve-knot|site-isomorphism-pentad|ase-qi|king-wen-nested-spheres|formal-dictionary-zigzag/.test(id)) {
    return 6;
  }
  if (/angkor-wat|giza-petrie|caral-teotihuacan|antikythera|chip-cpu|chip-gpu|chip-counter|mra-|tide-predicter|glyph-witness|great-year/.test(id)) {
    return 5;
  }
  if (clusterId === 'clocks-counters' || clusterId === 'calendars-sky' || clusterId === 'games-rooms' || clusterId === 'engines-chips' || /site-superstack|site-three-magi/.test(id)) {
    return dim <= 1 ? 1 : 4;
  }
  if (dim === 1 || /fold-strip|word-writes-itself|four-writes|single-clock-branch/.test(id)) {
    return 1;
  }
  if (dim === 2 || isDraft && modName === 'films' && /2d|flat|polygon/.test(id)) {
    return 2;
  }
  return 3;
}

// Compute deterministic Big-Count time-based coordinate R0001:B0001 .. R0002:B0179
function computeBigCount(id, seqIdx, totalCount) {
  if (/site-big-chart|site-isomorphism-pentad|coin-so4|babel-markov|small-room|visual-lean|kleene-star|sabbath-big-count|great-year|site-three-magi/.test(id)) {
    return { round: 2, beat: 179, code: 'R0002:B0179', short: 'R2:B179' };
  }
  if (/site-twelve-knot|rosary-decade|switch-twelve-face|kind-move|giza-petrie|caral-teotihuacan/.test(id)) {
    return { round: 2, beat: 169, code: 'R0002:B0169', short: 'R2:B169' };
  }
  if (/site-dao-visual-standard|site-superstack-0002|site-stones-ring|wormhole-falcon|always-blue/.test(id)) {
    return { round: 2, beat: 141, code: 'R0002:B0141', short: 'R2:B141' };
  }
  const denom = Math.max(1, totalCount - 1);
  const beat = Math.max(1, Math.min(138, Math.round(1 + (seqIdx / denom) * 137)));
  const round = beat <= 64 ? 1 : 2;
  return {
    round,
    beat,
    code: 'R' + String(round).padStart(4, '0') + ':B' + String(beat).padStart(4, '0'),
    short: 'R' + round + ':B' + String(beat).padStart(3, '0'),
  };
}

export function classifyStudy(s, modName, is3D, viewNote = '', seqIdx = 0, totalCount = 300) {
  const id = s.id;
  const draftOf = s.versionOf || DRAFT_PARENTS[id] || null;
  const hay = [
    id,
    s.title,
    s.group || '',
    s.details || '',
    viewNote,
    EXTRA_TAGS[id] || '',
  ].join(' ').toLowerCase();

  // Axis 3: Spatial / Projective Dimension (1D, 2D, 3D, 4D)
  const baseCheck = draftOf || id;
  let dim = is3D ? 3 : 2;
  if (/4d|coin-so4-pascal|coin-so4-draft-0[4-7]|small-room|visual-lean|wormhole-falcon|wordcel|sator|hyper-jazz-rubik|plexus-|lightcone|four-bit-sections|evoked-earned-carry-cubes|nested-spheres-carry|king-wen-nested-spheres|third-turn/.test(id)) {
    dim = 4;
  } else if (/tiny-kernel|word-writes-itself|compact-assembler|dots-compile|bottlenecks|one-dot-on-carry|carry-center|zero-to-one|first-question-left-or-right|places-are-waves|fidelity-dial|string-shape|string-octaves/.test(baseCheck)) {
    dim = 1;
  } else if (!is3D || s.planar || s.profile || /2d|flat-opening|hexagram-projection|return-waxing-waning|first-question-which-month|first-question-how-old|first-question-favourite-note|king-wen-six-dots|xiantian-circle-square|chip-light-and-mask|tide-gauge|tide-predicter|faraday-filings|maxwell-vortices|cats-cradle|coin-so4-draft-0[0-2]/.test(id)) {
    dim = 2;
  }

  // 6 Generative Postulate Bits [C, S, I, N, F, U]
  const carry = /carry|overflow|eighth turn|ninth|next scale|next place|leap-across|third-turn|nested-eight|eight-turns|stellation|2\^k|dyadic|khipu|yupana|wampum|rosary|spiking-neuron|binary count|twelve-place|handoff|child|sabbath|switch-twelve/.test(hay);
  const symmetry = /parity|tetrahedr|stella|pillar|wheel|pair|dual|mirror|symmetric|reflected|reflection|even.*odd|checkerboard|bevel|spur|ichthys|king-wen|hexagram|equilateral|octahedr|antipodal|even-handed|small-room/.test(hay);
  const inversion = /inver|revers|oppos|turnover|180|lemniscate|figure-eight|eight-fill|zen-eight|evoked-eight|back-forth|bevel|spur|counterclockwise|antipodal|rp2|complement|flip|return-waxing|ricochet|waterspout|pullback|retreat|retract|diminish|afterimage|wormhole|so\(4\)/.test(hay);
  const contains = /nested|inside|contain|in-cube|octahedr|bcc|two-cubes|stacked|ziggurat|pyramid|dome|shells|multigrid|hierarchy|ladder|tree-3d|sphere-formation|subdivid|annulus|indra|giza|angkor|caral/.test(hay);
  const flow = /lightning|vortex|tornado|plasma|fluid|spout|glug|dbm|corona|magneto|lemniscate|zen-eight|harp|loom|wave|mra|frisson|laugh|ricochet|cellular|excitable|faraday|maxwell|tide/.test(hay);
  const universal = /turing|two-registers|dual-tetrahedra|shapes-1-tetra|pouring|inventory|give.*take|compiler|assembler|dots-compile|seed-handoff|verse-program|interpreter|peres|kochen|spin-101|dirac|qca|quantum|hilbert|visual-lean|kleene-star|babbage|jacquard|chip-/.test(hay);

  let bits = [carry, symmetry, inversion, contains, flow, universal];
  if (!bits.some(Boolean)) bits[0] = true;
  if (RULE_MASKS[id] != null) {
    const pinned = RULE_MASKS[id];
    bits = RULE_BITS.map((_, i) => Boolean(pinned & (1 << i)));
  }
  const hasFlow = bits[4];

  let mask = 0, weight = 0;
  bits.forEach((on, i) => { if (on) { mask |= 1 << i; weight++; } });

  const bitWord = bits.map(b => (b ? '1' : '0')).join('');
  const bitCodes = RULE_BITS.filter((_, i) => bits[i]).map(r => r.code).join('·');
  const bitNames = RULE_BITS.filter((_, i) => bits[i]).map(r => r.short).join(' · ');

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
  const isDraft = Boolean(draftOf);

  // Compute the 5 Organizational Axes
  const clusterId = assignCluster(id, modName, hay, draftOf);
  const clusterObj = CLUSTER_BY_ID[clusterId] || BIG_CHART_CLUSTERS[0];
  const layerLevel = assignLayer(id, modName, dim, clusterId, isDraft);
  const layerObj = LAYERS_LADDER[layerLevel];
  const isoId = assignIsomorphism(id, clusterId, bits, hay);
  const isoObj = ISO_BY_ID[isoId] || ISOMORPHISMS[0];
  const big = computeBigCount(id, seqIdx, totalCount);

  return {
    // Axis 1: Big-Count Time-Based Draft
    bigRound: big.round,
    bigBeat: big.beat,
    bigCount: big.code,
    bigCountShort: big.short,
    seqIndex: seqIdx,
    isDraft,
    draftOf,

    // Axis 2: Layer of Abstraction (L0..L6)
    layer: layerLevel,
    layerCode: layerObj.code,
    layerShort: layerObj.short,
    layerLabel: layerObj.label,

    // Axis 3: Spatial / Projective Dimension
    dim,
    dimLabel: dim + 'D',

    // Axis 4: Structural Isomorphism (+ shapeHash)
    isoId: isoObj.id,
    isoCode: isoObj.code,
    isoShort: isoObj.short,
    isoLabel: isoObj.label,
    shapeHash: isoObj.shapeHash,

    // Axis 5: Cluster in "The Big Chart"
    clusterId: clusterObj.id,
    clusterShort: clusterObj.short,
    clusterLabel: clusterObj.label,
    clusterIndex: clusterObj.index,
    clusterColor: clusterObj.color,

    // 6-Bit Postulate Signature
    mask,
    gray: grayRank(mask),
    weight,
    bitWord,
    bitCodes,
    bitNames,
    bits,
    containRank,
    complexity,
    tags: [
      EXTRA_TAGS[id] || '',
      clusterObj.short,
      clusterObj.label,
      layerObj.code,
      layerObj.short,
      isoObj.short,
      isoObj.shapeHash,
      big.code,
      big.short,
    ].join(' '),
  };
}
