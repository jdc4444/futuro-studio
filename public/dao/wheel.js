// The ΙΧΘΥΣ wheel: five letters laid on one centre make four lines and a rim.
// Tilted, the same four lines are the cube's four pairs of opposite corners.
// Sources and what was read of them: research/claims-review/stairway-trail.md
// in the geometry-of-nothing repository.
const gold = '#d89a43', blue = '#518bdc';
const gray = alpha => 'rgba(127,127,127,' + alpha.toFixed(3) + ')';
const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (p, s) => [p[0] * s, p[1] * s, p[2] * s];
const bitsOf = w => w.toString(2).padStart(3, '0');
const ones = w => (w & 1) + (w >> 1 & 1) + (w >> 2 & 1);

// Eight ends of the wheel, clockwise from the top. End k and end k+4 are opposite.
const wheelEnd = Array.from({ length: 8 }, (_, k) => {
  const angle = Math.PI / 2 - k * Math.PI / 4;
  return [Math.cos(angle), Math.sin(angle), 0];
});

// The cube stood on its long diagonal, 000 at the foot and 111 at the head, radius one.
const up = [1, 1, 1].map(v => v / Math.sqrt(3));
const right = [-1, 1, 0].map(v => v / Math.sqrt(2));
const toward = [-1, -1, 2].map(v => v / Math.sqrt(6));
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function corner(w) {
  const c = [w >> 2 & 1, w >> 1 & 1, w & 1].map(b => 2 * b - 1);
  return [dot3(c, right), dot3(c, up), dot3(c, toward)].map(v => v / Math.sqrt(3));
}
// Which word sits on which end. Opposite ends carry complementary words, so every
// spoke joins a word to its opposite. The three words with two full places go to the
// upper right, the upper left and the right-hand end.
const upper = [3, 5, 6].sort((a, b) => corner(b)[0] - corner(a)[0]);
const wordAt = [7, upper[0], upper[1], 7 - upper[2], 0, 7 - upper[0], 7 - upper[1], upper[2]];
const endOf = Array.from({ length: 8 }, (_, w) => wordAt.indexOf(w));
const cubeEnd = wordAt.map(corner);
const cubeEdges = [];
for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if (ones(a ^ b) === 1) cubeEdges.push([endOf[a], endOf[b]]);

// The twenty-seven points of the three-by-three-by-three grid, in the same stance.
const grid = [];
for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
  const c = [x, y, z];
  grid.push({ c, p: [dot3(c, right), dot3(c, up), dot3(c, toward)].map(v => v / Math.sqrt(3)), kind: Math.abs(x) + Math.abs(y) + Math.abs(z) });
}

const letters = ['Ι', 'Χ', 'Θ', 'Υ', 'Ϲ'];
const lines = {
  1: 'Ι · one line through the centre',
  2: 'Χ · two more, crossing it',
  3: 'Θ · a circle, and a line across',
  4: 'Υ · along three of the spokes',
  5: 'Ϲ · along the rim',
  6: 'ΙΧΘΥΣ · four lines through one centre · eight spokes',
  7: 'the wheel of eight spokes · it is also drawn with twelve, and with twenty-four',
  8: 'tilt the wheel · the same four lines',
  9: 'eight corners · each spoke joins a word to its opposite',
  18: 'twenty-seven points, three by three by three · thirteen lines through the centre: 3, 6 and 4',
  19: 'one centre',
};

function drawWheel(a) {
  const period = 20, turn = ((a.turn % period) + period) % period, t = turn + a.phase;
  const col = c => (a.flag('color') ? c : null);
  const morph = ease(t - 8);                       // wheel to cube, during turn eight
  const fold = 1 - ease(t - 19);                   // everything returns to the centre
  const spin = Math.max(0, t - 8.4) * .16, lean = .24 * morph;
  const cs = Math.cos(spin), sn = Math.sin(spin), cl = Math.cos(lean), sl = Math.sin(lean);
  const place = p => {                             // turn about the upright, lean toward the eye, fold
    const x = p[0] * cs + p[2] * sn, z = -p[0] * sn + p[2] * cs;
    return mul([x, p[1] * cl - z * sl, p[1] * sl + z * cl], fold);
  };
  const end = k => place(mix(wheelEnd[k], cubeEnd[k], morph));
  const centre = [0, 0, 0];
  const strong = (j) => Math.max(0, 1 - Math.abs(t - j));     // 1 on the letter's own turn
  const shown = j => ease(t - (j - 1));                        // drawn during the turn before

  // Ι, Χ, Θ's bar: the four lines through the centre.
  const spokes = [[0, 1], [1, 2], [3, 2], [2, 3]];             // [end k, letter j]; its partner is k+4
  for (const [k, j] of spokes) {
    const grow = shown(j);
    if (grow <= 0) continue;
    const s = strong(j), from = end(k), to = end(k + 4);
    a.line(mix(centre, from, grow), mix(centre, to, grow), s > .02 ? col(gold) : null, 1.1 + 1.7 * s);
  }
  // Θ's circle, the rim. It fades as the wheel is tilted into the cube.
  const rim = shown(3) * (1 - morph);
  if (rim > .01) {
    const steps = 96, upTo = Math.round(steps * shown(3)), s = strong(3);
    for (let i = 0; i < upTo; i++) {
      const u = Math.PI / 2 - i * 2 * Math.PI / steps, v = Math.PI / 2 - (i + 1) * 2 * Math.PI / steps;
      a.line(place([Math.cos(u), Math.sin(u), 0]), place([Math.cos(v), Math.sin(v), 0]), s > .02 ? col(gold) : gray(.75 * (1 - morph)), 1.1 + 1.5 * s);
    }
  }
  // Υ lies on three spokes: upper left, upper right, and down.
  const upsilon = strong(4);
  if (upsilon > .02) for (const k of [7, 1, 4]) a.line(centre, mix(centre, end(k), shown(4)), col(gold), 1.2 + 2 * upsilon);
  // Ϲ, the lunate sigma, follows the rim and leaves it open on the right.
  const sigma = strong(5);
  if (sigma > .02) {
    const steps = 72, from = Math.PI / 4, sweep = 1.5 * Math.PI * shown(5);
    for (let i = 0; i < steps; i++) {
      const u = from + sweep * i / steps, v = from + sweep * (i + 1) / steps;
      a.line(place([Math.cos(u), Math.sin(u), 0]), place([Math.cos(v), Math.sin(v), 0]), col(gold), 1.2 + 2 * sigma);
    }
  }
  // The dharma wheel: hub, a second rim, and the sixteen further spokes of the wheel of twenty-four.
  const dharma = Math.max(0, 1 - Math.abs(t - 7)) * (1 - morph);
  if (dharma > .02) {
    for (const r of [.13, 1.09]) for (let i = 0; i < 72; i++) {
      const u = i * 2 * Math.PI / 72, v = (i + 1) * 2 * Math.PI / 72;
      a.line(place([r * Math.cos(u), r * Math.sin(u), 0]), place([r * Math.cos(v), r * Math.sin(v), 0]), gray(.7 * dharma), 1);
    }
    if (a.flag('trails')) for (let i = 0; i < 24; i++) {
      if (i % 3 === 0) continue;
      const u = Math.PI / 2 - i * 2 * Math.PI / 24;
      a.line(place([.13 * Math.cos(u), .13 * Math.sin(u), 0]), place([Math.cos(u), Math.sin(u), 0]), gray(.26 * dharma), .8);
    }
  }
  // The cube's twelve edges, once the wheel has been tilted.
  if (morph > .02 && a.flag('trails')) for (const [i, j] of cubeEdges) a.line(end(i), end(j), gray(.22 * morph), .9);

  // The twenty-seven points and the thirteen lines through the centre.
  const lattice = Math.max(0, 1 - Math.abs(t - 18.15) / .95);
  if (lattice > .02) {
    for (const g of grid) {
      if (g.kind === 3 || g.kind === 0) continue;               // corners and centre are drawn below
      const p = place(g.p);
      if (a.flag('trails') && (g.c[0] > 0 || (g.c[0] === 0 && (g.c[1] > 0 || (g.c[1] === 0 && g.c[2] > 0))))) a.line(p, mul(p, -1), gray(.2 * lattice), .8);
      a.dot(p, 2.2 * lattice + .6, null, g.kind === 1);
    }
  }

  // Counting from 000 to 111 and back to 000, turns ten to eighteen.
  const counting = t >= 10 && t < 18;
  if (counting || (t >= 18 && t < 19)) {
    const n = Math.min(8, Math.floor(t - 10));
    if (a.flag('trails')) for (let i = 0; i < n; i++) {
      const crossing = ones(i ^ ((i + 1) % 8)) === 3;
      a.line(end(endOf[i]), end(endOf[(i + 1) % 8]), crossing ? col(gold) : gray(.55), crossing ? 2 : 1.2);
    }
    if (counting) {
      const from = end(endOf[n]), to = end(endOf[(n + 1) % 8]), step = ease(a.phase);
      a.dot(mix(from, to, step), 7.5, col(gold), true);
      if (a.flag('trails') && step > .01) a.line(from, mix(from, to, step), ones(n ^ ((n + 1) % 8)) === 3 ? col(gold) : gray(.55), 1.6);
    }
  }

  // The eight ends. Words with an even number of full places are one tetrahedron, the rest the other.
  const ends = ease(t - 5.2) ;
  if (ends > .02) for (let k = 0; k < 8; k++) {
    const even = ones(wordAt[k]) % 2 === 0;
    a.dot(end(k), (3.2 + 1.6 * morph) * ends * fold + .5, morph > .5 ? col(even ? blue : gold) : null, morph > .5 ? true : even || t < 8);
    if (morph > .85 && fold > .9) a.label(mul(end(k), 1.17), bitsOf(wordAt[k]));
  }
  a.dot(centre, 3.4, null, true);
  if (t < 6 && turn >= 1 && turn <= 5 && fold > .9) a.label([0, 1.2, 0], letters.slice(0, turn).join(' '));

  // Captions.
  if (turn >= 10 && turn <= 17) {
    const n = turn - 10, next = (n + 1) % 8;
    a.caption(bitsOf(n) + ' → ' + bitsOf(next) + (ones(n ^ next) === 3
      ? (next === 0 ? ' · through the centre again · one whole turn' : ' · through the centre, along a spoke')
      : ones(n ^ next) === 2 ? ' · across a face' : ' · along an edge'));
  } else if (turn === 0) a.caption('Ephesus · a centre');
  else a.caption(lines[turn] || '');
}

export const studies = [{
  id: 'ichthys-wheel',
  title: 'ΙΧΘΥΣ · the wheel of eight',
  group: 'Wheels and stairways',
  period: 20,
  previewTurn: 6,
  turnMs: 1500,
  style: '3d',
  source: 'research/claims-review/stairway-trail.md',
  details: 'The five letters ΙΧΘΥΣ laid on one centre give four lines and a rim, the eight-spoked wheel carved at Ephesus and the wheel of the dharma. Tilted, the four lines are the cube’s four pairs of opposite corners. The count from 000 to 111 runs along two of them, through the centre.',
  draw: drawWheel,
}];
