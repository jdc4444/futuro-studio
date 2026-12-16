// Opening angles in gallery coordinates, adapted from the source projection.
const cameras = {
  'iching-unified-perspective':[0,0],
  'xiantian-circle-square':[0,0], 'first-question-how-old':[0,0], 'first-question-favourite-note':[0,0],
  'hexagram-projection':[0,0],
  'decrease-increase-crowley':[.58,.28], 'i-ching-64':[.58,.28],
  'king-wen-nested-spheres':[.58,.33], 'nested-spheres-carry':[.58,.33], 'cross-meets-pyramids':[.56,.34], 'cross-spheres':[.58,.32],
  'six-vs-eight':[.54,.32], 'smush-stella':[.56,.34], 'simplex-in-cube':[.62,.35],
  'pure-math-3d-time':[.58,.36], 'single-clock-branch':[.52,.32], 'dual-tetrahedra':[.48,.36],
  'sphere-formation-3d':[.55,.32], 'sphere-formation-3d-clean':[0,0],
  'step6-to-7-decision':[.56,.32], 'outward-pathhome-3d':[.56,.34],
  'tree-3d':[.58,.28], 'hilbert-space-vs-3d':[.62,.36],
  'honest-cube-pillars':[0,0], 'honest-cube-star':[0,Math.PI/2], 'honest-cube-3d':[.52,.30],
  'rosetta-double-blind':[.65,.48], 'rosetta-minimal-10':[-.6,.45], 'rosetta-minimal-16':[-.62,-.48],
  'two-cubes-tree':[Math.PI/4,Math.atan(1/Math.sqrt(2))], 'two-cubes-3d':[.54,.28], 'two-cubes-flat-face':[0,0],
  'shapes-1-tetra':[.52,.34], 'four-writes':[-.46,-.23],
  'carry-center':[26*Math.PI/180,.38], 'seven-space-eight-turns':[.55,.38], 'one-dot-on-carry':[.55,.38],
  'carry-driven-tips':[-26*Math.PI/180,.33], 'stellation-height':[-26*Math.PI/180,.33],
  'jacobs-stairway-axes':[.62,.34], 'diotima-invariance-ladder':[.54,.28], 'nearest-neighbor-pathseeker':[.58,.34],
  'ankh-and-carry-loop':[.36,.22], 'coherent-ladders-newton-leibniz':[.22,.34], 'coherent-all-four':[.22,.36],
  'connected-dots-circle':[.52,.32], 'unified-master-framework':[.56,.34],
  'unbuilt-pyramid':[.60,.36], 'unbuilt-pyramid-earthworks':[.68,.30], 'unbuilt-pyramid-pagoda':[.82,.24], 'unbuilt-pyramid-plateau-loop':[.58,.36], 'unbuilt-pyramid-stub':[.60,.34],
  'six-eras-of-curve':[.56,.34], 'simple-delta-sigma-partial':[.56,.32], 'delta-sigma-partial':[.62,.34],
  'sigma-sum-shape':[.60,.35], 'unified-dome-three-symbols':[.58,.38], 'calculus-slider':[.56,.34],
  'newton-vs-einstein-gravity':[.20,.34], 'unified-all-eras-3d':[.24,.37], 'unified-all-eras-ziggurat-3d':[.24,.38],
  'regge-paper-dome':[.56,.38],
  'four-dials-machine':[.56,.34], 'tuple-precedents-rosetta':[.54,.33], 'connes-five-letters':[.58,.34],
  'what-is-d-chain':[.38,.22], 'origin-of-spectral-math':[.56,.33], 'rosary-spectral-carry':[.42,.26],
  'five-counting-machines':[.44,.28], 'wampum-binary-belt':[.38,.26], 'inca-khipu-tree':[.42,.24],
  'inca-yupana-khipu':[.54,.38],
  'cortical-carry-laugh':[.24,.18], 'spiking-neuron-carry':[.18,.14],
  'laugh-and-goosebumps':[-.94,.22], 'mra-neural-laugh':[-.88,.20], 'mra-goosebumps-shell':[-.96,.24],
  'plexus-vector-loom':[.38,.18], 'plexus-atrium-prism':[.42,.22], 'plexus-rank1-pinch':[.36,.24], 'plexus-horizon-saddle':[.34,.20],
  'shi-sticks-harp':[.22,.14], 'shi-mikado-sticks':[.26,.34], 'shi-mod4-loom':[.38,.24],
  'fable-air-core-hyperboloid':[.48,.24], 'fable-robinson-hopf':[.54,.30], 'fable-leap-stella':[.56,.28],
  'null-lightning-back-forth':[.46,.22], 'null-lightning-carry-strike':[.54,.30], 'null-lightning-scale-surge':[.48,.24],
  'dbm-forked-lightning':[.44,.22], 'dbm-corona-bush':[.50,.26], 'dbm-magneto-pinch':[.52,.28],
  'bottle-swirling-vortex':[.44,.22], 'bottle-null-vortex-lightning':[.46,.22], 'bottle-choked-glug':[.38,.18],
  'fluid-lightning-turnover':[.45,.20], 'fluid-lightning-waterspout':[.45,.20],
  'eight-fill-and-empty':[.46,.22], 'zen-eight-pure-bolt':[.44,.20], 'zen-eight-branched':[.46,.22],
  'zen-eight-tesla-coil':[.48,.24], 'zen-eight-standing-flow':[.46,.22], 'evoked-eight-pathhome':[.52,.22], 'evoked-earned-carry-cubes':[.54,.32],
  'plasma-smoked-quartz-turnover':[.45,.20], 'plasma-spiral-galaxy-turnover':[.46,.26], 'plasma-smoked-quartz-spout':[.45,.20],
  'plasma-dual-tetra-spout':[.52,.24], 'plasma-double-cone-spout':[.46,.22],
  'rps-bevel-gears':[.42,.34], 'rps-spur-gears':[.32,.76],
  'free-will-spin-101':[.52,.30], 'free-will-peres-33':[.56,.34], 'free-will-twin-lightcones':[.24,.20],
  'rosetta-tip-to-tip':[.54,.28], 'rosetta-stella-36':[.58,.32], 'rosetta-lightcone-36':[.46,.26], 'rosetta-nested-36':[.54,.30],
  'relation-eigen-3d':[.55,.32], 'relation-sky-earth-wheel':[.48,.30],
  'ladder-higgs-gauge':[.50,.32], 'ladder-regge-bcc-gravity':[.54,.32],
  'first-question-favourite-number':[0,0], 'endless-stair-hidden-carry':[0,Math.PI/2],
  'first-question-which-way':[.58,.32], 'first-question-favourite-shape':[.52,.30],
  'formal-dictionary-zigzag':[.44,.28], 'rubik-carry-return':[.52,.32], 'hyper-jazz-rubik':[.48,.30], 'glyph-die-six':[.50,.32],
  'great-year-precession-wheel':[.42,.26], 'rosary-decade-carry':[.34,.20],
  'switch-twelve-face-clock':[.40,.28], 'sabbath-big-count-clock':[.46,.30],
  'always-blue-carry-ball':[.48,.28], 'coin-so4-pascal-horizon':[0,0],
  'kind-move-prisoners-dilemma':[.46,.24], 'babel-markov-blanket-cut':[.36,.22],
  'small-room-hyperoctahedral':[.48,.28], 'visual-lean-proof-engine':[.38,.22],
  'kleene-star-nothing-new-engine':[.36,.32], 'wormhole-falcon-fly-loop':[0,0],
  'giza-petrie-210-survey':[.56,.28], 'caral-teotihuacan-delphi-axes':[.52,.34],
  'site-big-chart-constellation':[.42,.34], 'site-dao-visual-standard':[.36,.22],
  'site-superstack-0002-ledger':[.44,.24], 'site-twelve-knot-project-atlas':[.44,.20],
  'site-isomorphism-pentad':[.40,.28], 'site-stones-ring-69-home':[.46,.28],
  'site-three-magi-beat-spiral':[.44,.24],
};
for(const id of ['eight-turns','nested-eight','third-turn','sphere-return','two-registers']) cameras[id]=[2*Math.PI-5.7,-.3];
for(const id of ['carry-one-corner','one-clock-carry-spheres','flip-carry-edges']) cameras[id]=[24*Math.PI/180,-16*Math.PI/180];
for(const id of ['chip-layers-on-rock','chip-one-transistor','chip-one-gate','chip-counter-carry','chip-cpu-tinyqv','chip-gpu-tinygpu']) cameras[id]=[.24,.36];
cameras['chip-light-and-mask']=[0,0];
for(const id of ['fold-strip-is-the-counter','light-on-a-line']) cameras[id]=[.3,.3];
cameras['light-in-a-cube-cell']=[.5,.34];
for(const id of ['faraday-ring-1831','faraday-filings-lines','maxwell-vortices-1861']) cameras[id]=[0,0];
for(const id of ['places-are-waves','fidelity-dial','depends-on-your-angle','string-shape-travels','string-octaves','cats-cradle-loop','tide-gauge-palmer','tide-predicter-thomson']) cameras[id]=[0,0];

const front = new Set([
  'hexagram-projection','return-waxing-waning','first-question-which-month','king-wen-six-dots','ase-qi',
  'three-becomes-one','one-crossing-one-flip','first-question-left-or-right','fastest-circle','hoop-vs-ball','lightning-vs-carry',
  'handoff-only','one-two-three-link','bottlenecks','shapes-2-bottleneck','shapes-3-relay','calm-shapes',
  'bcc-2-meshing','bcc-2-clear','mc33-decider','dual-contouring','bypass-1-silicon','bypass-2-adaptive',
  'tree-lightning-flash','tree-vs-numogram','angelic-script-guide','compact-assembler','dots-compile',
  'ichthys-wheel',
]);
const openings = {
  'iching-unified-perspective':40,'xiantian-circle-square':32,'first-question-how-old':19,'first-question-favourite-note':4,
  'king-wen-pairs-3d':40,'king-wen-pairs':40,'third-turn':63,'carry-center':8,'king-wen-nested-spheres':40,'nested-spheres-carry':8,'simplex-in-cube':6,'pure-math-3d-time':1,
  'fastest-circle':2,'step6-to-7-decision':16,'smush-stella':10,'hoop-vs-ball':4,'morton-vs-pyramids':3,'stellation-height':6,
  'regge-paper-dome':10,'wampum-binary-belt':12,'inca-khipu-tree':2,'inca-yupana-khipu':8,
  'unbuilt-pyramid':25,'unbuilt-pyramid-pagoda':5,'unbuilt-pyramid-plateau-loop':10,'unbuilt-pyramid-stub':9,
  'rosetta-minimal-10':26,'rosetta-minimal-16':20,'rosetta-tip-to-tip':10,'evoked-eight-pathhome':34,'evoked-earned-carry-cubes':28,
  'fable-leap-stella':40,'dbm-forked-lightning':14,'dbm-corona-bush':14,'dbm-magneto-pinch':14,
  'fluid-lightning-waterspout':20,'plasma-smoked-quartz-turnover':10,'plasma-spiral-galaxy-turnover':9,'plasma-smoked-quartz-spout':22,'plasma-dual-tetra-spout':14,'plasma-double-cone-spout':14,'spatial-tensor-ux':6,'ladder-regge-bcc-gravity':14,
};
const originalNotes = {
  'tilted-grayscale-pillar':'Stand the cube on its dark corner, with white directly above. Six remaining corners fall into two triangles of light and shade between the poles.',
  'top-down-color-wheel':'Sight down the dark–white axis. Depth collapses, and the six remaining corners stand at equal steps around a wheel.',
  'untilt-rgb-cube':'Release the tilt. Pillar and wheel resolve into the same eight corners of a three-axis cube.',
  'rosetta-double-blind':'Two hands build from one written rule without seeing each other. What matches belongs to the rule; what differs marks a drawing choice.',
  'rosetta-minimal-16':'Sixteen lines of rule carry the count across a shell seam into a larger solid without naming its coordinates.',
  'rosetta-minimal-10':'Ten lines of rule test how little must be said before one whole turn hands off to the next scale.',
};
// Figures whose filled planes bury their own lines open with the Planes layer off. The layer is still there:
// turn it on from the layers panel to see the fuller figure.
const leanPlanes = new Set([
  'a-turn-apart','returning-branch','ricochet','common-vertex','inverted-faces',
  'sphere-formation-3d','sphere-formation-3d-clean','first-question-favourite-shape','step6-to-7-decision',
  'film-sol-3d-dao-3d-faceted-study','film-sol-3d-dao-3d-faceted-study-v2',
  'plasma-smoked-quartz-spout','plasma-double-cone-spout',
]);
export function intendedView(s) {
  const flat = Boolean(s.profile || s.planar || front.has(s.id));
  const [yaw,pitch] = cameras[s.id] || cameras[s.versionOf] || (flat ? [0,s.readingPitch || 0] : [.55,.27]);
  return {yaw,pitch,turn:openings[s.id] || 0, note:originalNotes[s.id] || s.details,
    framing: s.objectOrbit ? 'Helical axis · drag to turn' : s.planar ? 'Fixed in the plane' : (cameras[s.id] || cameras[s.versionOf]) ? 'Set sightline · drag to turn' : flat ? 'In the plane' : 'Oblique elevation · drag to turn',
    flags: {geometry:true,edges:true,faces:!leanPlanes.has(s.id),color:true,camera:true,interpolate:true,
      shading:s.profile==='solid' || s.style==='3d' || s.id==='bcc-1-sampling',
      grain:Boolean(s.grain || s.profile==='grain' || ['tile','3d','dao','first'].includes(s.style)),
      trails:!s.planar && s.id!=='carry-driven-tips', labels:s.style!=='insert',
    },
  };
}
