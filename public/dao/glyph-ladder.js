// Each address keeps its vertex for the entire take. Adding a bit separates
// coincident copies; forgetting a bit brings the partners back together.
const gold = '#cf9746';
const blue = '#648dc5';
const ink = 'rgba(127,127,127,.78)';
const guide = 'rgba(127,127,127,.44)';
const at = (x, y, z = 0) => [x, y, z];
const mix = (p, q, u) => p.map((v, d) => v + (q[d] - v) * u);
const clamp = (v) => Math.max(0, Math.min(1, v));
function ramp(t, start, end) {
  const u = clamp((t - start) / (end - start));
  return u * u * (3 - 2 * u);
}
const origin = at(0, 0);
const cases = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];
const gametes = ['AB', 'Ab', 'aB', 'ab'];
const left = [
  [1, 1],
  [0, 1],
];
const right = [
  [1, 0],
  [1, 1],
];
const term = (i, j, k) => left[i][j] * right[j][k];
const inputs = (id) => at(-0.96, 0.61 - 0.4 * (((id >> 2) & 1) * 2 + (id & 1)));

function corner(id, size = 0.87, x = -0.63, y = -0.52) {
  return at(x + (id & 1) * size, y + ((id >> 1) & 1) * size);
}
function pose(turn, id) {
  const b = id & 3,
    j = (id >> 1) & 1,
    i = (id >> 2) & 1,
    k = id & 1;
  if (turn < 2) return turn === 0 ? origin : corner(0);
  if (turn === 2) return corner(b & 2);
  if (turn < 5) return corner(b === 3 ? 2 : b);
  if (turn === 5) return corner(b === 3 ? 2 : b, 0.59, -0.22, -0.18);
  if (turn <= 7) return corner(b);
  if (turn <= 9) {
    const [x, y] = corner(b);
    const outer = at(x + 0.42 * i, y + 0.37 * i, 0.62 * i);
    // Show the fourth axis by projecting the second cube inside the first.
    return turn === 9 && id & 8
      ? mix(at(0.22, 0.11, -0.75), outer, 0.46)
      : outer;
  }
  if (turn === 10) return at((b - 1.5) * 0.48, ((id >> 2) - 1.5) * 0.42);
  if (turn <= 12)
    return at(
      (j - 0.5) * 1.23 + (k - 0.5) * 0.45,
      (i - 0.5) * 0.77 + (j - 0.5) * 0.21,
      0.18 * j,
    );
  if (turn <= 14) return at((k - 0.5) * 0.94, (i - 0.5) * 0.82);
  if (turn <= 20) return inputs(id);
  return origin;
}

const captions = [
  ['0 · Empty', 'The ring marks an empty place. Watch its center.'],
  ['• · A point', 'The gold point stays with us. Pull a stroke from it.'],
  [
    'I · A stroke',
    'Keep the first stroke. Open a second arm from the gold endpoint.',
  ],
  [
    '∠ · An angle',
    'Two arms share one endpoint. Join their free tips to close the figure.',
  ],
  [
    '△ · A triangle',
    'The angle at A is a right angle. Grow a square outward on each side.',
  ],
  [
    'a² + b² = c²',
    'The two smaller squares each have area 1. The square on the diagonal has area 2.',
  ],
  [
    '□ · The fourth corner',
    'Keep both legs. Pull the fourth corner across to complete a square.',
  ],
  [
    'Aa × Aa · Four choices',
    'Each corner is one pick from each parent. Hold these four corners still and draw out four copies.',
  ],
  [
    '2³ · Cube',
    'Four old corners plus four copies make eight. Now keep this whole cube still and draw out its twin.',
  ],
  [
    '2⁴ · Tesseract',
    'Eight old corners plus eight copies make sixteen. The smaller cube is the copy. Follow the gold corner into the table.',
  ],
  [
    '4 × 4 · The same sixteen',
    'Two bits name a row and two name a column. Fold one bit away by bringing matching rows together.',
  ],
  [
    'i → j → k · Two routes',
    'Eight addresses remain. Left sheet goes through j = 0, right through j = 1. Each sheet has the same four endpoints (i, k).',
  ],
  [
    'Tᵢⱼₖ = Lᵢⱼ Rⱼₖ',
    'Each route contributes a product. Watch the two bottom-left corners meet. Both contribute 1.',
  ],
  [
    'Cᵢₖ = Σⱼ Tᵢⱼₖ',
    'The sheets land on each other. At the gold corner, 1 + 1 = 2 routes from 0 to 0.',
  ],
  [
    'XOR · Do the bits differ?',
    'Keep these four addresses. Write 1 when the bits differ and 0 when they match.',
  ],
  ...cases.map(([x, y]) => [
    'XOR · ' + x + ' ' + y + ' → ' + (x ^ y),
    [
      'Follow 00 from the gold corner. Both hidden values are 0, so the output is 0.',
      'For 01, the sum is 1. The upper branch carries 1 and the lower carries 0.',
      'For 10, the sum is also 1. The very same two branches give the same answer.',
      'For 11, the sum is 2. The lower branch subtracts twice 1, bringing the answer back to 0.',
    ][2 * x + y],
  ]),
  [
    'Learn the two weights',
    'Set the two output weights to zero. Fit them using all four examples.',
  ],
  [
    '160 updates · The fitted rule',
    'The weights have returned to nearly +1 and −2. Draw the rule back into the point that started the take.',
  ],
  [
    '• · One rule to carry',
    'Four answers fit in one rule. Its output can be an input on the next turn.',
  ],
];
const poses = captions.map((_, turn) =>
  Array.from({ length: 16 }, (_, id) => pose(turn, id)),
);

function train() {
  const history = [],
    w = [0, 0];
  for (let step = 0; step <= 160; step++) {
    const g = [0, 0];
    let loss = 0;
    for (const [x, y] of cases) {
      const s = x + y,
        h = [s, Math.max(0, s - 1)];
      const e = w[0] * h[0] + w[1] * h[1] - (x ^ y);
      loss += (e * e) / 4;
      for (let n = 0; n < 2; n++) g[n] += (e * h[n]) / 2;
    }
    history.push({ w: [...w], loss });
    for (let n = 0; n < 2; n++) w[n] -= 0.35 * g[n];
  }
  return history;
}
const training = train();
const pointKey = (p) => p.map((v) => Math.round(v * 100000)).join(',');
function pen(a) {
  const used = new Set();
  return (p, q, amount = 1, color = ink, width = 1.35) => {
    if (amount <= 0) return;
    const end = amount >= 1 ? q : mix(p, q, amount);
    const from = pointKey(p),
      to = pointKey(end);
    if (from === to) return;
    const key = from < to ? from + '/' + to : to + '/' + from;
    if (used.has(key)) return;
    used.add(key);
    a.line(p, end, color, width);
  };
}

function geometry(t, p, line) {
  // The four low-bit edges of the first square are also the original cube face.
  const highEdges = 1 - ramp(t, 9.55, 10);
  const square = ramp(t, 5, 6);
  for (const offset of [0, 4, 8, 12]) {
    line(p[offset], p[offset + 2], highEdges);
    line(p[offset], p[offset + 1], highEdges);
    line(p[offset + 2], p[offset + 3], square * highEdges);
    line(p[offset + 1], p[offset + 3], square * highEdges);
  }
  line(p[1], p[2], ramp(t, 3, 4) * (1 - ramp(t, 5.45, 6.85)), gold, 1.6);
  for (const axis of [4, 8]) {
    for (let id = 0; id < 16; id++) {
      if (!(id & axis))
        line(
          p[id],
          p[id + axis],
          highEdges,
          id === 0 ? gold : blue,
          id === 0 ? 2.2 : 1.4,
        );
    }
  }
  // The table mesh opens around the same sixteen points. Retract it as each
  // fourth-bit pair joins and the two middle-index sheets take shape.
  const mesh = ramp(t, 9.55, 10) * (1 - ramp(t, 10, 10.85));
  if (mesh)
    for (let id = 0; id < 16; id++) {
      if ((id & 3) < 3) line(p[id], p[id + 1], mesh, guide);
      if (id < 12) line(p[id], p[id + 4], mesh, guide);
    }
  const sheets = ramp(t, 10, 10.9) * (1 - ramp(t, 14, 15));
  if (sheets) {
    for (const j of [0, 2]) {
      for (const [u, v] of [
        [0, 1],
        [0, 4],
        [1, 5],
        [4, 5],
      ])
        line(p[u + j], p[v + j], sheets);
    }
    const join = ramp(t, 11, 12);
    for (const id of [0, 1, 4, 5])
      line(
        p[id],
        p[id + 2],
        join,
        id === 0 ? gold : blue,
        id === 0 ? 2.2 : 1.35,
      );
  }
}
function area(a, t, p, line) {
  const h = ramp(t, 4, 5) * (1 - ramp(t, 5, 6));
  if (!h) return;
  for (const [u, v] of [
    [0, 1],
    [1, 2],
    [2, 0],
  ]) {
    const first = p[u],
      last = p[v];
    const dx = (last[1] - first[1]) * h,
      dy = (first[0] - last[0]) * h;
    const f = at(first[0] + dx, first[1] + dy),
      l = at(last[0] + dx, last[1] + dy);
    const color = u === 1 ? gold : blue;
    line(first, f, 1, color);
    line(f, l, 1, color);
    line(l, last, 1, color);
    if (h > 0.74) a.label(mix(first, l, 0.5), u === 1 ? '2' : '1');
  }
}

const genes = (row, col) =>
  gametes[row]
    .split('')
    .map((s, n) => [s, gametes[col][n]].sort().join(''))
    .join('');
function annotate(a, stage, p) {
  const label = (id, v, dy = 0.105) => {
    const [x, y, z] = p[id];
    a.label(at(x, y + dy, z), v);
  };
  if (stage === 4)
    ['A', 'B', 'C'].forEach((name, id) =>
      label(id, name, id === 2 ? 0.105 : -0.105),
    );
  if (stage === 7)
    ['AA', 'Aa', 'aA', 'aa'].forEach((name, id) =>
      label(id, name, id < 2 ? -0.12 : 0.12),
    );
  if (stage === 8 || stage === 9) {
    const bits = stage === 8 ? 3 : 4;
    label(0, '0'.repeat(bits), -0.12);
    const twin = 1 << (bits - 1);
    label(twin, twin.toString(2), stage === 8 ? -0.12 : 0.12);
  }
  if (stage === 10)
    p.forEach((_, id) => label(id, genes(id >> 2, id & 3), 0.11));
  if (stage === 11 || stage === 12) {
    for (let id = 0; id < 8; id++) {
      const i = id >> 2,
        j = (id >> 1) & 1,
        k = id & 1;
      label(
        id,
        stage === 11
          ? '' + i + '→' + j + '→' + k
          : left[i][j] + ' × ' + right[j][k],
        i ? 0.12 : -0.12,
      );
    }
    for (const j of [0, 1]) a.label(at((j - 0.5) * 1.23, 0.76), 'j = ' + j);
  }
  if (stage === 13 || stage === 14)
    for (const [i, k] of cases) {
      const v = stage === 13 ? term(i, 0, k) + term(i, 1, k) : i ^ k;
      label(4 * i + k, '' + i + k + ' → ' + v, i ? 0.13 : -0.13);
    }
}

function network(a, t, p, line, casePosition) {
  if (t <= 14 || t >= 21) return;
  const opening = ramp(t, 14, 15),
    closing = 1 - ramp(t, 20, 21);
  const build = (parent, target, start, end) =>
    mix(parent, mix(origin, target, closing), ramp(t, 14 + start, 14 + end));
  const sum = build(p[0], at(-0.3, 0.02), 0, 0.55);
  const h0 = build(sum, at(0.25, 0.4), 0.23, 0.81),
    h1 = build(sum, at(0.25, -0.4), 0.23, 0.81);
  const out = build(mix(h0, h1, 0.5), at(0.95, 0.02), 0.55, 1);
  const [x, y] = cases[Math.round(casePosition)],
    s = x + y;
  for (const [i, k] of cases) line(p[4 * i + k], sum, ramp(t, 14, 14.6), guide);
  for (const h of [h0, h1]) {
    line(sum, h, 1, ink);
    line(h, out, ramp(t, 14.55, 15), ink);
  }
  const birth = opening * closing;
  for (const [n, pt] of [sum, h0, h1, out].entries()) {
    const growth = ramp(t, 14 + [0, 0.23, 0.23, 0.55][n], 15);
    if (growth * closing > 0.01) a.dot(pt, 4 * growth * closing, blue);
  }
  if (birth > 0.82) {
    const label = (pt, text, dy) => a.label(at(pt[0], pt[1] + dy, pt[2]), text);
    for (const [i, k] of cases) label(p[4 * i + k], '' + i + k, 0.107);
    const low = Math.floor(casePosition),
      high = Math.ceil(casePosition);
    const casePt = (q) => p[4 * (q >> 1) + (q & 1)];
    if (t <= 19)
      a.ring(
        mix(casePt(low), casePt(high), casePosition - low),
        0.083 * ramp(birth, 0.82, 1) * (1 - ramp(t, 18, 19)),
        blue,
        1.5,
      );
    const step = Math.round(160 * clamp(t - 19));
    const weights =
      t < 19 ? [1, -2].map((w) => w * (1 - ramp(t, 18, 19))) : training[step].w;
    label(sum, 's = ' + s, 0.12);
    label(h0, 'max(0, s) = ' + s, 0.13);
    label(h1, 'max(0, s − 1) = ' + Math.max(0, s - 1), -0.13);
    const output = weights[0] * s + weights[1] * Math.max(0, s - 1);
    label(out, 'out = ' + (t <= 18 ? output : output.toFixed(2)), 0.14);
    label(
      mix(h0, out, 0.54),
      (weights[0] >= 0 ? '+' : '') + weights[0].toFixed(t <= 18 ? 0 : 2),
      0.09,
    );
    label(mix(h1, out, 0.54), weights[1].toFixed(t <= 18 ? 0 : 2), -0.09);
    if (t >= 19)
      a.label(
        at(0.12, 0.79),
        'step ' + step + '   ·   MSE ' + training[step].loss.toExponential(1),
      );
  }
}
function draw(a) {
  const turn = a.turn,
    next = Math.min(turn + 1, captions.length - 1);
  const u = ramp(a.phase, 0.16, 0.88),
    t = turn + (next - turn) * u;
  const p = poses[turn].map((v, id) => mix(v, poses[next][id], u));
  const line = pen(a);
  geometry(t, p, line);
  area(a, t, p, line);
  const casePosition = Math.min(3, Math.max(0, t - 15));
  network(a, t, p, line, casePosition);
  if (t < 1) a.ring(p[0], 0.15 * (1 - ramp(t, 0, 1)), gold, 1.45);
  const seen = new Set([pointKey(p[0])]);
  for (const pt of p) {
    const key = pointKey(pt);
    if (!seen.has(key)) {
      a.dot(pt, 3.45);
      seen.add(key);
    }
  }
  if (t > 0) {
    const radius = ramp(t, 0, 1);
    a.dot(p[0], 5.2 * radius, gold);
    a.ring(p[0], 0.063 * radius, gold, 1.35);
  }
  annotate(a, Math.round(t), p);
  let captionTurn = turn;
  if (turn >= 15 && turn <= 18) {
    // The selector reaches the next example mid-turn. Training starts as soon
    // as the readout weights begin to change. Both cues follow the geometry.
    captionTurn = t > 18 ? 19 : 15 + Math.round(casePosition);
  }
  const [title, rule] = captions[captionTurn];
  a.caption(title + '\n' + rule);
}

export const glyphLadder = {
  id: 'glyph-to-network',
  title: 'From zero to a neural network',
  group: 'Ladders and returning paths',
  day: 10,
  planar: true,
  period: captions.length,
  turnMs: 4300,
  turnDuration: (turn) =>
    [
      2450, 2500, 2700, 2850, 3950, 4400, 3850, 7100, 7900, 8100, 6150, 5350,
      6450, 4650, 6150, 3450, 3450, 3450, 4300, 6950, 5300,
    ][turn] ?? 4300,
  stopOnLast: true,
  animateStep: true,
  source: 'Geometry of Nothing · the chart, matrix and network',
  sourceUrl:
    'https://github.com/jdc4444/geometry-of-nothing/blob/main/research/claims-review/two-level-review.md#1316-the-overflow',
  details:
    'One uninterrupted construction. Follow the gold point from the first stroke through an angle and a right triangle. Watch four corners gain twins, then eight gain twins. Regroup the sixteen addresses, fold two sheets of products together, and carry the four remaining addresses into a network that learns XOR.',
  draw,
};

// An alt of the figure above. Its first four turns are that figure's own, unchanged:
// nothing, a point, a stroke, a triangle. From the triangle it goes on to a screen of dots
// and a picture on it, one mark at a time, and folds back into the point it began from.
const PIC = (() => {
  const C = [corner(0), corner(1), corner(2)];
  const F = at(0.754, 0.469), f = 0.2529;
  const P = C.map((c) => mix(c, F, f));
  const cols = 12, rows = 10, s = 0.1;
  const g = (i, j) => at(C[0][0] + i * s, C[0][1] + j * s);
  const side = (p, a, b) => (p[0] - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (p[1] - b[1]);
  const inside = (p, T) => {
    const d = [side(p, T[0], T[1]), side(p, T[1], T[2]), side(p, T[2], T[0])];
    return !(d.some((v) => v < 0) && d.some((v) => v > 0));
  };
  const Q = [at(-0.06, -0.44), at(0.44, -0.02), at(-0.12, 0.2)];
  const first = [], second = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const p = g(i, j);
      if (inside(p, P)) first.push([i, j]);
      if (inside(p, Q)) second.push([i, j, inside(p, P)]);
    }
  return { C, F, f, P, Q, cols, rows, s, g, first, second };
})();
const picCaptions = [
  ['0 · Nothing', 'An empty place on the page. Watch its centre.'],
  ['A point', 'The page holds a shape as points. Pull a stroke from the first to the second.'],
  ['Two points', 'Keep the stroke. Open a second arm to the third point.'],
  ['Three points', 'The order of the points says what joins. Close the figure: one triangle.'],
  ['The screen · dot {k} of 12', 'A screen is dots. The first lies where the gold point is. The rest are laid one at a time.'],
  ['The screen · row {k} of 10', 'A finished row counts as one. Ten rows make 120 dots, in a frame on a stand.'],
  ['Go', 'The page says draw. The order passes through the browser, the system and the driver to the chip.'],
  ['One value for every corner', 'A uniform: set once for this draw. It stays where it is.'],
  ['Place the corners · {k} of 3', 'Recipe one runs once for each corner, with the same value.'],
  ['Is this dot inside the shape?', 'The chip asks it of each dot. This one is inside.'],
  ['What colour is it?', 'Recipe two answers for this one dot.'],
  ['Again · dot {k} of ' + PIC.first.length, 'The same two questions for every dot the shape covers.'],
  ['A second shape, further away', 'It is placed the same way. Its edges cross the first.'],
  ['Nearest wins · dot {k} of ' + PIC.second.length, 'A dot that already holds something nearer keeps it.'],
  ['One frame', 'The picture is whole and goes to the screen: once round. The next begins at the next refresh.'],
  ['Wipe', 'Every dot is set back before the next frame.'],
  ['Back to the point', 'The screen folds into its first dot, and the shape into its first point.'],
];
function picture(a) {
  const turn = a.turn, ph = a.phase;
  const say = (k) => { const [t, r] = picCaptions[turn]; a.caption(t.replace('{k}', k) + '\n' + r); };
  const base = (t, p) => { const v = Object.create(a); v.turn = t; v.phase = p; v.caption = () => {}; v.label = () => {}; draw(v); };
  if (turn < 4) { base(turn, ph); say(''); return; }
  const raw = (i) => (i < turn ? 1 : i === turn ? ph : 0);
  const ez = (v) => ramp(v, 0, 1);
  const { C, F, f, P, Q, cols, rows, s, g, first, second } = PIC;
  // turn 16: un-place and fold the screen (first 30%), then the base figure run backwards to nothing
  const back = raw(16), fold = ramp(back, 0, 0.3);
  if (back >= 0.3) {
    const t = 4 * (1 - (back - 0.3) / 0.7), bt = Math.min(3, Math.floor(t));
    base(bt, t - bt); say(''); return;
  }
  const wipe = raw(15);
  const sweep = C[0][0] - 0.12 + (cols * s + 0.2) * ramp(wipe, 0.08, 0.92);
  const gone = (x) => (turn < 15 ? 0 : turn > 15 ? 1 : clamp((sweep - x) / 0.07));
  // the screen: a row laid dot by dot, then rows laid one by one, each sliding out of the one below
  const nRow = raw(4) * cols, nCol = 1 + clamp(raw(5) / 0.72) * (rows - 1);
  const small = 1.25;
  if (raw(4) > 0)
    for (let j = 0; j < Math.ceil(nCol); j++)
      for (let i = 0; i < Math.ceil(nRow); i++) {
        const grow = ez(clamp(nRow - i)), rise = j === 0 ? 0 : ez(clamp(nCol - j));
        const p = mix(g(i, Math.max(0, j - 1 + rise)), C[0], fold);
        const r = small * grow;
        if (r > 0.46 && (j === 0 || rise > 0)) a.dot(p, r, guide);
      }
  // the order arrives at the gold point
  const go = raw(6);
  if (go > 0 && turn === 6) {
    // a stroke comes in to the gold point, the point answers with one ripple, and the stroke is drawn in after it
    a.line(at(C[0][0] - 0.5 + 0.5 * ramp(go, 0.6, 1), C[0][1]), at(C[0][0] - 0.5 + 0.5 * ramp(go, 0, 0.5), C[0][1]), gold, 1.1);
    const rip = 0.09 * ramp(go, 0.5, 0.75) * (1 - ramp(go, 0.75, 1));
    if (rip > 0.001) a.ring(C[0], 0.063 + rip, gold, 1.1);
  }
  // the shared value: a ring that stays put, and a ray to each corner
  const uni = raw(7), place = raw(8);
  const unplace = turn === 16 ? fold : 0;
  const fr = 0.035 * ramp(uni, 0, 0.25) * (1 - unplace);
  if (fr > 0.0005) a.ring(F, fr, ink, 1.1);
  const corners = C.map((c, k) => mix(c, P[k], ez(clamp((place / 0.8) * 3 - k)) * (1 - unplace)));
  const rays = (1 - ramp(place, 0.8, 1));
  if (uni > 0 && rays > 0)
    C.forEach((c, k) => { const q = ramp(uni, 0.25 + 0.25 * k, 0.5 + 0.25 * k) * rays; if (q > 0) a.line(F, mix(F, corners[k], q), guide, 0.8); });
  // the triangle, in the base figure's own strokes
  a.line(corners[0], corners[1], ink, 1.35);
  a.line(corners[0], corners[2], ink, 1.35);
  a.line(corners[1], corners[2], gold, 1.6);
  a.dot(corners[1], 3.45); a.dot(corners[2], 3.45);
  a.dot(corners[0], 5.2, gold); a.ring(corners[0], 0.063, gold, 1.35);
  // which dots it covers, and their colour: one dot, then its colour, then the rest in turn
  const ask = raw(9), tint = raw(10), again = raw(11) * (first.length - 1);
  first.forEach(([i, j], n) => {
    const p = g(i, j), q = n === 0 ? ask : ez(clamp((again - (n - 1)) * 2)), c = n === 0 ? tint : ez(clamp((again - (n - 1)) * 2 - 1));
    const out = gone(p[0]);
    if (q > 0 && c < 1) a.ring(p, 0.032 * ez(q) * (1 - c), ink, 1);
    const r = small + (3.1 - small) * c * (1 - out);
    if (c > 0 && r > small + 0.01) a.dot(p, r, ink);
  });
  // a second shape behind: its edges, then its dots, each kept only where nothing nearer holds the place
  const two = raw(12), near = raw(13) * second.length, off = turn === 15 ? ramp(wipe, 0.1, 0.9) : turn > 15 ? 1 : 0;
  if (two > 0 && off < 1)
    [[0, 1], [1, 2], [2, 0]].forEach(([u, v], k) => { const q = ramp(two, k / 3, (k + 1) / 3) * (1 - off); if (q > 0) a.line(Q[u], mix(Q[u], Q[v], q), blue, 1.2); });
  second.forEach(([i, j, held], n) => {
    const p = g(i, j), q = clamp(near - n), out = gone(p[0]);
    if (q <= 0) return;
    if (held) { if (q < 1) a.ring(p, 0.04 * ramp(q, 0, 0.5) * (1 - ramp(q, 0.5, 1)), blue, 1); return; }
    if (q < 1) a.ring(p, 0.032 * ramp(q, 0, 0.5) * (1 - ramp(q, 0.5, 1)), blue, 1);
    const r = small + (3.1 - small) * ramp(q, 0.5, 1) * (1 - out);
    if (r > small + 0.01) a.dot(p, r, blue);
  });
  // the screen's own outline: a frame round the dots, a stem and a foot, drawn stroke by stroke once the rows are laid
  const m = 0.06, x0 = C[0][0] - m, y0 = C[0][1] - m, x1 = C[0][0] + (cols - 1) * s + m, y1 = C[0][1] + (rows - 1) * s + m, xm = (x0 + x1) / 2;
  const R = [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
  const body = clamp((raw(5) - 0.72) / 0.28) * (1 - fold);
  if (body > 0) {
    const strokes = [[R[0], R[1]], [R[1], R[2]], [R[2], R[3]], [R[3], R[0]], [at(xm, y0), at(xm, y0 - 0.09)], [at(xm - 0.16, y0 - 0.09), at(xm + 0.16, y0 - 0.09)]];
    strokes.forEach(([p, q], k) => { const u = ramp(body, k / 6, (k + 1) / 6); if (u > 0) a.line(p, mix(p, q, u), guide, 0.9); });
  }
  // one frame: a gold stroke goes once round the screen
  const lap = raw(14);
  if (turn === 14 && lap > 0 && lap < 1) {
    const len = [x1 - x0, y1 - y0, x1 - x0, y1 - y0], L = 2 * (x1 - x0 + y1 - y0);
    const head = L * ramp(lap, 0, 0.85), tail = L * ramp(lap, 0.15, 1);
    let d = 0;
    for (let k = 0; k < 4; k++) {
      const lo = Math.max(tail, d), hi = Math.min(head, d + len[k]);
      if (hi > lo) a.line(mix(R[k], R[(k + 1) % 4], (lo - d) / len[k]), mix(R[k], R[(k + 1) % 4], (hi - d) / len[k]), gold, 1.3);
      d += len[k];
    }
  }
  if (turn === 15) {
    const h = 0.5 * (rows * s + 0.1) * ramp(wipe, 0, 0.08) * (1 - ramp(wipe, 0.92, 1)), y = C[0][1] + (rows - 1) * s / 2;
    if (h > 0) a.line(at(sweep, y - h), at(sweep, y + h), gold, 1.1);
  }
  const k = turn === 4 ? Math.max(1, Math.ceil(nRow)) : turn === 5 ? Math.ceil(nCol) : turn === 8 ? Math.min(3, 1 + Math.floor((place / 0.8) * 3)) : turn === 11 ? Math.min(first.length, 2 + Math.floor(again)) : turn === 13 ? Math.min(second.length, 1 + Math.floor(near)) : '';
  say(k);
}
export const glyphPicture = {
  id: 'glyph-to-picture',
  title: 'From zero to a picture on a screen',
  group: 'Ladders and returning paths',
  day: 11,
  planar: true,
  period: picCaptions.length,
  turnMs: 4200,
  turnDuration: (turn) => [2450, 2500, 2700, 2850, 5200, 5200, 3200, 4200, 4600, 3000, 3000, 7400, 3600, 7800, 3600, 4200, 8200][turn] ?? 4200,
  animateStep: true,
  source: 'Geometry of Nothing · our parlance for the drawing machine',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/archive/dictionary/parlance/README.md',
  details:
    'An alt of “From zero to a neural network”. Its first four turns are that figure’s own: nothing, a point, a stroke, a triangle. Then a screen is laid one dot at a time and one row at a time, the page says draw, one shared value places the three corners, and the chip asks two questions of each dot: is it inside, and what colour is it. A second shape goes behind and each dot keeps what is nearest. The frame is shown, wiped, and the whole figure folds back into the point it began from.',
  draw: picture,
};
