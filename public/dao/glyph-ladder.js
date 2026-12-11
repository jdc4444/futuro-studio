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

export const glyphLadderFlat = {
  id: 'glyph-to-network-flat',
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
// and a picture on it, one mark at a time, and returns the way it came to the point it began from.
// One gold marker carries the action: it brings the order, hands the picture on, clears the dots.
const T = { DOTS: 4, ROWS: 5, GO: 6, UNI: 7, PLACE: 8, ASK: 9, TINT: 10, AGAIN: 11, TWO: 12, DEPTH: 13, GLASS: 14, FRAME: 15, CLEAR: 16, BACK: 17 };
const PIC = (() => {
  const C = [corner(0), corner(1), corner(2)];
  const F = at(0.754, 0.469), f = 0.2529;
  const P = C.map((c) => mix(c, F, f));
  const cols = 12, rows = 10, s = 0.1;
  const g = (i, j) => at(C[0][0] + i * s, C[0][1] + j * s);
  const side = (p, a, b) => (p[0] - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (p[1] - b[1]);
  const inside = (p, X) => {
    const d = [side(p, X[0], X[1]), side(p, X[1], X[2]), side(p, X[2], X[0])];
    return !(d.some((v) => v < 0) && d.some((v) => v > 0));
  };
  const Q = [at(-0.06, -0.44), at(0.44, -0.02), at(-0.12, 0.2)];
  const G = [at(-0.36, -0.07), at(0.21, -0.36), at(0.13, 0.16)];
  const first = [], second = [], glass = [], marked = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const p = g(i, j), a = inside(p, P), b = inside(p, Q), c = inside(p, G);
      if (a) first.push([i, j]);
      if (b) second.push([i, j, a]);
      if (c) glass.push([i, j]);
      if (a || b || c) marked.push(i + ',' + j);
    }
  const PG = at(C[0][0] - 0.4, C[0][1]), SW = at(0.72, -0.42);
  return { C, F, P, Q, G, cols, rows, s, g, first, second, glass, marked, PG, SW };
})();
const picCaptions = [
  ['0 · Nothing', 'An empty place on the page. Watch its centre.', ''],
  ['A point', 'The page holds a shape as points. Pull a stroke from the first to the second.', 'vertex · buffer'],
  ['Two points', 'Keep the stroke. Open a second arm to the third point.', 'vertex attribute'],
  ['Three points', 'The order of the points, and the rule that every three make a triangle, say what joins. Close the figure.', 'index buffer · primitive mode'],
  ['The screen · dot {k} of 12', 'A screen is dots. The first lies where the gold point is. The rest are laid one at a time.', 'pixel'],
  ['The screen · row {k} of 10', 'A finished row counts as one. Ten rows make 120 dots, in a frame on a stand.', 'display · framebuffer'],
  ['Go', 'The page says draw. The gold mark is that order, on its way to the chip.', 'draw call · browser · graphics API · driver · GPU'],
  ['One value for every corner', 'A uniform: set for this draw, and the same for all three. It stays where it is.', 'uniform'],
  ['Place the corners · {k} of 3', 'Recipe one runs once for each corner, with the same value.', 'vertex shader · view and projection'],
  ['Which dots does the shape cover?', 'The chip works it out from the three corners. This is the first covered dot.', 'rasterization · fragment'],
  ['What colour is it?', 'Recipe two runs for this covered dot and answers.', 'fragment shader'],
  ['Again · dot {k} of ' + PIC.first.length, 'Recipe two runs once for each covered dot. No other dot is asked.', 'fragment shader'],
  ['A second shape, further away', 'A second order, placed the same way. Its edges cross the first.', 'draw call'],
  ['Nearest wins · dot {k} of ' + PIC.second.length, 'With depth kept, a dot that already holds something nearer keeps it.', 'depth test · depth buffer'],
  ['See-through · dot {k} of ' + PIC.glass.length, 'A third shape in front, see-through. It adds a ring to whatever a dot already holds, and replaces nothing.', 'blending'],
  ['One frame · a diagram', 'The picture is whole and is handed on: a small copy leaves the screen. A real screen shows it at the next refresh.', 'frame'],
  ['Clear · dot {k} of ' + PIC.marked.length + ' · a diagram', 'Before the next frame every dot is set back to the ground. On a real screen nothing need be seen to happen.', 'clear'],
  ['Back to the point · a diagram', 'Every stroke returns the way it came, to the point it began from. Then the next frame begins.', 'each frame'],
];
function picture(a) {
  const turn = a.turn, ph = a.phase;
  const say = (k) => { const [t, r, terms] = picCaptions[turn]; a.caption(t.replace('{k}', k) + '\n' + r + (terms ? '\nTerms · ' + terms : '')); };
  const base = (t, p) => { const v = Object.create(a); v.turn = t; v.phase = p; v.caption = () => {}; v.label = () => {}; draw(v); };
  if (turn < T.DOTS) { base(turn, ph); say(''); return; }
  const raw = (i) => (i < turn ? 1 : i === turn ? ph : 0);
  const ez = (v) => ramp(v, 0, 1), lin = (v, lo, hi) => clamp((v - lo) / (hi - lo));
  const { C, F, P, Q, G, cols, rows, s, g, first, second, glass, marked, PG, SW } = PIC;
  const back = turn === T.BACK;
  // the last turn: the marker goes home, then every stroke returns on its own track, then the base figure runs backwards, then the ring is held
  if (back && ph >= 0.54) {
    const t = 4 * (1 - lin(ph, 0.54, 0.94)), bt = Math.min(3, Math.floor(t));
    base(bt, t - bt); say(''); return;
  }
  const undo = back ? 1 - ramp(ph, 0.06, 0.18) : 1;
  const nRow = back ? (1 - lin(ph, 0.42, 0.54)) * cols : raw(T.DOTS) * cols;
  const nCol = back ? 1 + (1 - lin(ph, 0.26, 0.42)) * (rows - 1) : 1 + lin(raw(T.ROWS), 0, 0.72) * (rows - 1);
  const body = back ? 1 - ramp(ph, 0.18, 0.26) : lin(raw(T.ROWS), 0.72, 1);
  const small = 1.25, big = 3.1, mark = 3.2;
  // how far each marked dot has been cleared: the first alone, then the rest as the marker reaches them
  const M = marked.length, v = lin(ph, 0.3, 0.92) * (M - 1);
  const cleared = (i, j) => {
    if (turn < T.CLEAR) return 0;
    if (turn > T.CLEAR) return 1;
    const m = marked.indexOf(i + ',' + j);
    return m === 0 ? ramp(ph, 0.2, 0.3) : ez(clamp((v - (m - 0.5)) * 2));
  };
  // the screen: a row laid dot by dot, then rows laid one by one, each sliding out of the one below
  if (nRow > 0)
    for (let j = 0; j < Math.ceil(nCol); j++)
      for (let i = 0; i < Math.ceil(nRow); i++) {
        const grow = ez(clamp(nRow - i)), rise = j === 0 ? 0 : ez(clamp(nCol - j));
        const r = small * grow;
        if (r > 0.46 && (j === 0 || rise > 0)) a.dot(g(i, Math.max(0, j - 1 + rise)), r, guide);
      }
  // the screen's own outline: a frame round the dots, a stem and a foot
  const m = 0.06, x0 = C[0][0] - m, y0 = C[0][1] - m, x1 = C[0][0] + (cols - 1) * s + m, y1 = C[0][1] + (rows - 1) * s + m, xm = (x0 + x1) / 2;
  const R = [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
  const strokes = (list, q, color, width) => list.forEach(([p, e], k) => { const u = ramp(q, k / list.length, (k + 1) / list.length); if (u > 0) a.line(p, mix(p, e, u), color, width); });
  if (body > 0) strokes([[R[0], R[1]], [R[1], R[2]], [R[2], R[3]], [R[3], R[0]], [at(xm, y0), at(xm, y0 - 0.09)], [at(xm - 0.16, y0 - 0.09), at(xm + 0.16, y0 - 0.09)]], body, guide, 0.9);
  // the page: a small outlined square the order leaves from
  const pg = (turn === T.GO ? ramp(ph, 0, 0.25) : turn > T.GO ? 1 : 0) * undo, h = 0.04;
  if (pg > 0) { const S = [at(PG[0] - h, PG[1] - h), at(PG[0] + h, PG[1] - h), at(PG[0] + h, PG[1] + h), at(PG[0] - h, PG[1] + h)]; strokes([[S[0], S[1]], [S[1], S[2]], [S[2], S[3]], [S[3], S[0]]], pg, guide, 0.9); }
  // the shared value: a ring that stays put, and a ray to each corner while they are placed
  const uni = raw(T.UNI), place = raw(T.PLACE);
  const fr = 0.035 * ramp(uni, 0, 0.25) * undo;
  if (fr > 0.0005) a.ring(F, fr, ink, 1.1);
  const corners = C.map((c, k) => mix(c, P[k], ez(clamp((place / 0.8) * 3 - k)) * undo));
  const rays = 1 - ramp(place, 0.8, 1);
  if (uni > 0 && rays > 0)
    C.forEach((c, k) => { const q = ramp(uni, 0.25 + 0.25 * k, 0.5 + 0.25 * k) * rays; if (q > 0) a.line(F, mix(F, corners[k], q), guide, 0.8); });
  // the triangle, in the base figure's own strokes
  a.line(corners[0], corners[1], ink, 1.35);
  a.line(corners[0], corners[2], ink, 1.35);
  a.line(corners[1], corners[2], gold, 1.6);
  a.dot(corners[1], 3.45); a.dot(corners[2], 3.45);
  a.dot(corners[0], 5.2, gold); a.ring(corners[0], 0.063, gold, 1.35);
  // the covered dots and their colour: one dot, then its colour, then the rest in turn
  const ask = raw(T.ASK), tint = raw(T.TINT), again = raw(T.AGAIN) * (first.length - 1);
  first.forEach(([i, j], n) => {
    const p = g(i, j), q = n === 0 ? ask : ez(clamp((again - (n - 1)) * 2)), c = n === 0 ? tint : ez(clamp((again - (n - 1)) * 2 - 1));
    if (q > 0 && c < 1) a.ring(p, 0.032 * ez(q) * (1 - c), ink, 1);
    const r = small + (big - small) * c * (1 - cleared(i, j));
    if (c > 0 && r > small + 0.01) a.dot(p, r, ink);
  });
  // a second shape behind: its edges, then its dots, each kept only where nothing nearer holds the place
  const edge = turn === T.CLEAR ? 1 - ramp(ph, 0.92, 1) : turn > T.CLEAR ? 0 : 1;
  const two = raw(T.TWO) * edge, near = raw(T.DEPTH) * second.length;
  if (two > 0) strokes([[Q[0], Q[1]], [Q[1], Q[2]], [Q[2], Q[0]]], two, blue, 1.2);
  second.forEach(([i, j, held], n) => {
    const p = g(i, j), q = clamp(near - n);
    if (q <= 0) return;
    if (q < 1) a.ring(p, (held ? 0.04 : 0.032) * ramp(q, 0, 0.5) * (1 - ramp(q, 0.5, 1)), blue, 1);
    if (held) return;
    const r = small + (big - small) * ramp(q, 0.5, 1) * (1 - cleared(i, j));
    if (r > small + 0.01) a.dot(p, r, blue);
  });
  // a third shape in front, see-through: it adds a ring to whatever each dot holds
  const gl = raw(T.GLASS), seen = lin(gl, 0.3, 1) * glass.length;
  if (gl > 0 && edge > 0) strokes([[G[0], G[1]], [G[1], G[2]], [G[2], G[0]]], ramp(gl, 0, 0.3) * edge, ink, 0.8);
  glass.forEach(([i, j], n) => { const q = ez(clamp(seen - n)) * (1 - cleared(i, j)); if (q > 0) a.ring(g(i, j), 0.03 * q, ink, 0.9); });
  // the finished picture handed on: a small copy outside the screen
  const sw = (turn === T.FRAME ? ramp(ph, 0.6, 1) : turn > T.FRAME ? 1 : 0) * undo;
  if (sw > 0) {
    const w = 0.07, e = 0.055, B = [at(SW[0] - w, SW[1] - e), at(SW[0] + w, SW[1] - e), at(SW[0] + w, SW[1] + e), at(SW[0] - w, SW[1] + e)];
    strokes([[B[0], B[1]], [B[1], B[2]], [B[2], B[3]], [B[3], B[0]], [at(SW[0] - 0.035, SW[1] - 0.03), at(SW[0] + 0.03, SW[1] - 0.03)], [at(SW[0] - 0.035, SW[1] - 0.03), at(SW[0] - 0.035, SW[1] + 0.035)], [at(SW[0] + 0.03, SW[1] - 0.03), at(SW[0] - 0.035, SW[1] + 0.035)]], sw, guide, 0.8);
  }
  // the gold marker: the order, the handing on, the clearing, and the way home
  const spot = (k) => { const [i, j] = marked[k].split(',').map(Number); return g(i, j); };
  let at0 = null, size = mark;
  if (turn === T.GO) {
    const u = ramp(ph, 0.25, 0.75);
    if (ph > 0.25 && u < 1) { at0 = mix(PG, C[0], u); size = mark * Math.min(1, (ph - 0.25) * 20); }
    const rip = 0.09 * ramp(ph, 0.75, 0.88) * (1 - ramp(ph, 0.88, 1));
    if (rip > 0.001) a.ring(C[0], 0.063 + rip, gold, 1.1);
  } else if (turn === T.FRAME) { if (ph > 0) at0 = mix(corners[0], SW, ramp(ph, 0, 0.6)); }
  else if (turn === T.CLEAR) {
    if (ph < 0.2) at0 = mix(SW, spot(0), ramp(ph, 0, 0.2));
    else if (ph < 0.3) at0 = spot(0);
    else { const k = Math.min(M - 2, Math.floor(v)); at0 = mix(spot(k), spot(k + 1), ez(clamp(v - k))); }
  } else if (back && ph < 0.06) at0 = mix(spot(M - 1), corners[0], ramp(ph, 0, 0.06));
  if (at0) a.dot(at0, Math.max(0.5, size), gold);
  const k = turn === T.DOTS ? Math.max(1, Math.ceil(nRow)) : turn === T.ROWS ? Math.ceil(nCol) : turn === T.PLACE ? Math.min(3, 1 + Math.floor((place / 0.8) * 3))
    : turn === T.AGAIN ? Math.min(first.length, 2 + Math.floor(again)) : turn === T.DEPTH ? Math.min(second.length, 1 + Math.floor(near))
    : turn === T.GLASS ? Math.max(1, Math.min(glass.length, Math.ceil(seen))) : turn === T.CLEAR ? Math.min(M, 1 + Math.floor(v + 0.5)) : '';
  say(k);
}
export const glyphPictureFlat = {
  id: 'glyph-to-picture-flat',
  title: 'From zero to a picture on a screen',
  group: 'Ladders and returning paths',
  day: 11,
  planar: true,
  period: picCaptions.length,
  turnMs: 4200,
  turnDuration: (turn) => [2450, 2500, 2700, 2850, 5200, 6200, 4200, 4200, 4600, 3000, 3000, 7400, 3600, 7400, 6200, 4600, 9000, 11000][turn] ?? 4200,
  animateStep: true,
  source: 'Geometry of Nothing · our parlance for the drawing machine',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/blob/main/archive/dictionary/parlance/README.md',
  // the official terms hung on each turn, for later detail
  glossary: picCaptions.map(([title, , terms], turn) => ({ turn, title: title.replace(/ · .*$/, ''), terms: terms ? terms.split(' · ') : [] })),
  details:
    'An alt of “From zero to a neural network”. Its first four turns are that figure’s own: nothing, a point, a stroke, a triangle. Then a screen is laid one dot at a time and one row at a time. A gold mark brings the order to draw; one shared value places the three corners; the chip finds the dots the shape covers, and a second recipe gives each its colour. A second shape goes behind and each dot keeps what is nearest; a third, see-through, adds to what is there. The gold mark hands the finished picture on, clears the dots one by one, and goes home, and every stroke returns the way it came. The last three turns are a diagram of a frame and its restart, not something a screen is seen to do.',
  draw: picture,
};

// Three more alts of the ladder above, for the inscribed dice. Each keeps the ladder's own turns
// up to the shape it needs (a square, or the sixteen corners), does its own work there one mark at
// a time, and runs the ladder backwards to the ring it began from.
function ladderBase(a, turn, phase, tf) {
  const v = Object.create(a);
  v.turn = turn; v.phase = phase; v.caption = () => {}; v.label = () => {};
  if (tf) {
    v.line = (p, q, c, w) => a.line(tf(p), tf(q), c, w);
    v.dot = (p, r, c, f) => a.dot(tf(p), r, c, f);
    v.ring = (p, r, c, w) => a.ring(tf(p), r, c, w);
  }
  draw(v);
}
function ladderBack(a, u, top) {
  const t = top * (1 - clamp(u)), bt = Math.min(top - 1, Math.floor(t));
  ladderBase(a, bt, t - bt);
}
// A letter cannot grow on this stage. A ring opens at its place, the letter is set, the ring closes.
function setLetter(a, p, text, q) {
  if (q <= 0) return;
  const r = 0.05 * ramp(q, 0, 0.5) * (1 - ramp(q, 0.5, 1));
  if (r > 0.0005) a.ring(p, r, ink, 0.9);
  if (q >= 0.5) a.label(p, text);
}
const span = (v, lo, hi) => clamp((v - lo) / (hi - lo));
const ladderOpening = [
  ['0 · Nothing', 'An empty place. Watch its centre.'],
  ['A point', 'Pull a stroke from it.'],
  ['A stroke', 'Open a second arm from the gold end.'],
  ['An angle', 'Join the two free tips.'],
  ['A triangle', 'Grow a square outward on each side.'],
  ['Three squares', 'Keep both legs. Pull the fourth corner across.'],
];

// ---- the dreidel: a square seen from above, four letters, a pot and a pile ----
const TOP = (() => {
  const O = mix(corner(0), corner(3), 0.5), R = 0.545;
  const letters = [['נ', 'Nun'], ['ג', 'Gimel'], ['ה', 'Hei'], ['ש', 'Shin']];
  const slot = ([row, k]) => at(0.6 + 0.06 * (k % 5), (row === 0 ? 0.14 : -0.2) - 0.06 * Math.floor(k / 5));
  const lay = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4]];
  const after = (from, moves) => { const s = from.map((v) => [...v]); moves.forEach(([n, to]) => { s[n] = to; }); return s; };
  const moves = [[[8, [0, 4]]], [[8, [1, 4]], [3, [1, 5]], [2, [1, 6]]], [], [[1, [1, 7]], [0, [1, 8]]]];
  const states = [lay];
  moves.forEach((m) => states.push(after(states[states.length - 1], m)));
  return { O, R, letters, slot, states, moves, mark: at(O[0] + 0.67, O[1]), th: [0, 810, 1620, 2520, 3510],
    face: [3, 2, 0, 1], rule: ['put one piece in', 'take half the pot, rounding up', 'nothing moves', 'take the whole pot'], pot: [4, 5, 2, 2, 0], pile: [5, 4, 7, 7, 9] };
})();
const topCaptions = [
  ...ladderOpening,
  ['A square', 'Four sides. Seen from above, this is the top.'],
  ['Four letters · {k} of 4', 'Each side takes one: Nun, Gimel, Hei, Shin.'],
  ['A pot and a pile · {k} of 9', 'One ring is one piece: four in the pot, five in the pile. The ring at the right is where the top is read.'],
  ...[0, 1, 2, 3].map((n) => ['Spin {k} of 4 · ' + TOP.letters[TOP.face[n]][1], TOP.letters[TOP.face[n]][1] + ': ' + TOP.rule[n] + '. Pot ' + TOP.pot[n + 1] + ', pile ' + TOP.pile[n + 1] + '.']),
  ['Back to the point', 'The pieces go back, the letters lift, and every stroke returns the way it came.'],
];
function dreidelTop(a) {
  const turn = a.turn, ph = a.phase, { O, R, letters, slot, states, moves, mark, th } = TOP;
  const say = (k) => { const [t, r] = topCaptions[turn]; a.caption(t.replace('{k}', k) + '\n' + r); };
  if (turn < 7) { ladderBase(a, turn, ph); say(''); return; }
  const back = turn === 13, raw = (i) => (i < turn ? 1 : i === turn ? ph : 0);
  if (back && ph >= 0.42) { ladderBack(a, span(ph, 0.42, 0.94), 7); say(''); return; }
  const n = turn - 9;
  const deg = turn < 9 ? 0 : back ? th[4] + 90 * ramp(ph, 0.34, 0.42) : th[n] + (th[n + 1] - th[n]) * (1 - Math.pow(1 - span(ph, 0, 0.7), 3));
  const rad = (deg * Math.PI) / 180, cs = Math.cos(rad), sn = Math.sin(rad);
  ladderBase(a, 7, 0, (p) => at(O[0] + (p[0] - O[0]) * cs - (p[1] - O[1]) * sn, O[1] + (p[0] - O[0]) * sn + (p[1] - O[1]) * cs, p[2]));
  const lq = back ? 1 - span(ph, 0.24, 0.34) : raw(7);
  letters.forEach(([ch], k) => { const g = rad + (k * Math.PI) / 2; setLetter(a, at(O[0] + R * Math.cos(g), O[1] + R * Math.sin(g)), ch, clamp(lq * 4 - k)); });
  const lay = back ? 1 - span(ph, 0.12, 0.24) : raw(8);
  const g0 = ramp(lay * 10, 0, 1);
  if (g0 > 0.01) a.ring(mark, 0.03 * g0, guide, 0.9);
  // when the top stops, the reading mark answers with one ripple
  const rip = turn >= 9 && !back ? 0.035 * ramp(ph, 0.62, 0.7) * (1 - ramp(ph, 0.7, 0.8)) : 0;
  if (rip > 0.001) a.ring(mark, 0.03 + rip, gold, 1);
  const going = turn >= 9 && !back ? moves[n].map(([id]) => id) : [];
  states[0].forEach((home, id) => {
    const g = ramp(lay * 10 - (id + 1), 0, 1);
    if (g <= 0.01) return;
    let p;
    if (turn < 9) p = slot(home);
    else if (back) p = mix(slot(states[4][id]), slot(home), ramp(ph, 0, 0.12));
    else { const j = going.indexOf(id), q = j < 0 ? 0 : ramp(span(ph, 0.7, 1) * going.length - j, 0, 1); p = mix(slot(states[n][id]), slot(states[n + 1][id]), q); }
    a.ring(p, 0.02 * g, ink, 1);
  });
  say(turn === 7 ? Math.max(1, Math.min(4, Math.ceil(lq * 4))) : turn === 8 ? Math.max(1, Math.min(9, Math.ceil(lay * 10) - 1)) : turn <= 12 ? n + 1 : '');
}
export const glyphDreidelFlat = {
  id: 'glyph-to-dreidel-flat', title: 'From zero to a dreidel', group: 'Ladders and returning paths', day: 11, planar: true,
  period: topCaptions.length, turnMs: 4200,
  turnDuration: (turn) => [2450, 2500, 2700, 2850, 3950, 4400, 3200, 4200, 5200, 5200, 6000, 4600, 5600, 10500][turn] ?? 4200,
  animateStep: true,
  source: 'Futuro · the inscribed dice', sourceUrl: 'https://futuro.studio/dao/dreidel/',
  details: 'An alt of “From zero to a neural network”, which it follows as far as the square. Seen from above the square is a four-sided top. Each side takes a letter. A pot of four pieces and a pile of five are laid one ring at a time. The top is spun four times and each letter’s rule is carried out one piece at a time: Shin puts one in, Hei takes half, Nun takes nothing, Gimel takes the pot. Then everything returns the way it came. The shaded top with its controls stays at /dao/dreidel/.',
  draw: dreidelTop,
};

// ---- the Sator square: five rows of five, read round the outside and through the middle ----
const SAT = (() => {
  const c = corner(0), w = 0.87 / 5, text = 'SATORAREPOTENETOPERAROTAS';
  const cell = (i, j) => at(c[0] + (i + 0.5) * w, c[1] + 0.87 - (j + 0.5) * w);
  const lines = [];
  for (let k = 1; k < 5; k++) lines.push([at(c[0] + k * w, c[1]), at(c[0] + k * w, c[1] + 0.87)]);
  for (let k = 1; k < 5; k++) lines.push([at(c[0], c[1] + 0.87 - k * w), at(c[0] + 0.87, c[1] + 0.87 - k * w)]);
  const run = (from, to) => Array.from({ length: 5 }, (_, k) => [from[0] + ((to[0] - from[0]) * k) / 4, from[1] + ((to[1] - from[1]) * k) / 4]);
  const walks = [run([0, 0], [4, 0]), run([4, 0], [4, 4]), run([4, 4], [0, 4]), run([0, 4], [0, 0]), run([0, 2], [4, 2])];
  return { c, cell, lines, text, walks, word: (walk) => walk.map(([i, j]) => text[j * 5 + i]).join('') };
})();
const satCaptions = [
  ...ladderOpening,
  ['A square', 'Rule it into five rows of five.'],
  ['Five by five · line {k} of 8', 'Four lines down and four across make twenty-five places.'],
  ['Twenty-five letters · {k} of 25', 'Set a letter in each place, row by row.'],
  ['Across the top · {k}', 'The gold ring leaves the point and reads the top row from the left.'],
  ['Down the right · {k}', 'It turns the corner and reads down.'],
  ['Back along the bottom · {k}', 'It turns again and reads from right to left.'],
  ['Up the left · {k}', 'And up, back to where the reading began. Round the outside: SATOR, ROTAS, SATOR, ROTAS.'],
  ['Through the middle · {k}', 'The middle row reads the same both ways, and so does the middle column. N stays at the centre.'],
  ['Back to the point', 'The ring goes home, the letters lift, the lines draw back, and every stroke returns the way it came.'],
];
function satorSquare(a) {
  const turn = a.turn, ph = a.phase, { c, cell, lines, text, walks, word } = SAT;
  const say = (k) => { const [t, r] = satCaptions[turn]; a.caption(t.replace('{k}', k) + '\n' + r); };
  if (turn < 7) { ladderBase(a, turn, ph); say(''); return; }
  const back = turn === 14, raw = (i) => (i < turn ? 1 : i === turn ? ph : 0);
  if (back && ph >= 0.42) { ladderBack(a, span(ph, 0.42, 0.94), 7); say(''); return; }
  ladderBase(a, 7, 0);
  const lq = (back ? 1 - span(ph, 0.3, 0.42) : raw(7)) * 8;
  lines.forEach(([p, e], k) => { const u = ramp(lq - k, 0, 1); if (u > 0) a.line(p, mix(p, e, u), guide, 0.8); });
  const tq = (back ? 1 - span(ph, 0.08, 0.3) : raw(8)) * 25;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) setLetter(a, cell(i, j), text[j * 5 + i], clamp(tq - (j * 5 + i)));
  let k = '';
  if (turn >= 9 && turn <= 13) {
    const walk = walks[turn - 9], lead = turn === 9 || turn === 13 ? 0.22 : 0, u = span(ph, lead, 0.9) * 4, tail = span(ph, lead + 0.3, 1) * 4;
    const from = turn === 9 ? c : turn === 13 ? cell(0, 0) : null;
    const first = cell(...walk[0]);
    let p;
    if (from && ph < lead) p = mix(from, first, ramp(ph, 0, lead));
    else { const s = Math.min(3, Math.floor(u)); p = mix(cell(...walk[s]), cell(...walk[s + 1]), ramp(u - s, 0, 1)); }
    if (turn > 9 || ph > 0) a.ring(p, 0.063, gold, 1.35);
    // the trail: a gold hairline from where the ring was a moment ago to where it is
    if (u > tail) { const A0 = cell(...walk[0]), A1 = cell(...walk[4]); a.line(mix(A0, A1, tail / 4), mix(A0, A1, u / 4), gold, 1); }
    k = ph < lead ? '' : word(walk).slice(0, Math.min(5, 1 + Math.floor(u + 0.5)));
  } else if (back && ph < 0.08) a.ring(mix(cell(4, 2), c, ramp(ph, 0, 0.08)), 0.063, gold, 1.35);
  say(turn === 7 ? Math.max(1, Math.min(8, Math.ceil(lq))) : turn === 8 ? Math.max(1, Math.min(25, Math.ceil(tq))) : k);
}
export const glyphSatorFlat = {
  id: 'glyph-to-sator-flat', title: 'From zero to the Sator square', group: 'Ladders and returning paths', day: 11, planar: true,
  period: satCaptions.length, turnMs: 4200,
  turnDuration: (turn) => [2450, 2500, 2700, 2850, 3950, 4400, 3200, 4600, 9000, 4600, 3600, 3600, 3600, 4600, 11500][turn] ?? 4200,
  animateStep: true,
  source: 'Futuro · the inscribed dice', sourceUrl: 'https://futuro.studio/dao/wordcel/?draft=square',
  details: 'An alt of “From zero to a neural network”, which it follows as far as the square. The square is ruled into five rows of five, one line at a time, and the twenty-five letters of the Sator square are set one at a time. A gold ring then reads it: across the top, down the right, back along the bottom and up the left, and through the middle. Then everything returns the way it came. The twenty-five dice with their controls stay at /dao/wordcel/?draft=square.',
  draw: satorSquare,
};

// ---- the turning Wordcel: sixteen letters on sixteen corners, and one cell turned four times ----
const CEL = (() => {
  const text = 'SATORAREPOTENETO';
  const turnOnce = (id) => (id & 8 ? (id & ~3) | (1 - ((id >> 1) & 1)) | ((id & 1) << 1) : id);
  const place = [Array.from({ length: 16 }, (_, id) => id)];
  for (let k = 0; k < 4; k++) place.push(place[k].map(turnOnce));
  const read = (k) => { const slots = Array(16); place[k].forEach((at16, id) => { slots[at16] = text[id]; }); return slots.join(''); };
  return { text, place, read };
})();
const celCaptions = [
  ...ladderOpening,
  ['A square', 'Hold its four corners still and draw out four copies.'],
  ['Four corners', 'Four old corners and four copies make a cube. Hold the cube still and draw out its twin.'],
  ['A cube', 'Eight old corners and eight copies make sixteen. The smaller cube is the copy.'],
  ['Sixteen letters · {k} of 16', 'Set a letter on each corner, in the order of the corners’ addresses.'],
  ...[1, 2, 3, 4].map((n) => ['Quarter turn ' + n + ' of 4 · {k}', n < 4 ? 'The smaller cube turns a quarter. Its eight letters each move one corner on. The other eight stay.' : 'The fourth quarter brings every letter home. One whole turn counts as one.']),
  ['Back to the point', 'The letters lift, and every stroke returns the way it came.'],
];
function turningWordcel(a) {
  const turn = a.turn, ph = a.phase, { text, place, read } = CEL, P = poses[9];
  const say = (k) => { const [t, r] = celCaptions[turn]; a.caption(t.replace('{k}', k) + '\n' + r); };
  if (turn < 9) { ladderBase(a, turn, ph); say(''); return; }
  const back = turn === 14;
  if (back && ph >= 0.25) { ladderBack(a, span(ph, 0.25, 0.94), 9); say(''); return; }
  ladderBase(a, 9, 0);
  const tq = (back ? 1 - span(ph, 0, 0.25) : turn === 9 ? ph : 1) * 16;
  const n = turn - 10, moving = n >= 0 && n < 4, u = moving ? ramp(ph, 0.08, 0.92) : 0;
  // letters of the big cube sit outside it and letters of the small cube inside it, so the two sets never touch
  const mid = (ids) => ids.reduce((c, id) => at(c[0] + P[id][0] / ids.length, c[1] + P[id][1] / ids.length), at(0, 0));
  const big = mid([0, 1, 2, 3, 4, 5, 6, 7]), little = mid([8, 9, 10, 11, 12, 13, 14, 15]);
  const off = (p, c, d) => { const dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy) || 1; return at(p[0] + (d * dx) / l, p[1] + (d * dy) / l, p[2]); };
  const go = moving ? 0.05 * ramp(ph, 0, 0.08) * (1 - ramp(ph, 0.92, 1)) : 0;
  for (let id = 0; id < 16; id++) {
    const p = moving ? mix(P[place[n][id]], P[place[n + 1][id]], u) : P[id];
    const q = id & 8 ? off(p, little, -0.055) : off(p, big, 0.06);
    setLetter(a, q, text[id], clamp(tq - id));
    if (id & 8 && go > 0.001) a.ring(q, go, gold, 1);
  }
  say(turn === 9 ? Math.max(1, Math.min(16, Math.ceil(tq))) : moving ? read(ph < 0.92 ? n : n + 1) : '');
}
export const glyphWordcelFlat = {
  id: 'glyph-to-wordcel-flat', title: 'From zero to the turning Wordcel', group: 'Ladders and returning paths', day: 11, planar: true,
  period: celCaptions.length, turnMs: 4200,
  turnDuration: (turn) => [2450, 2500, 2700, 2850, 3950, 4400, 3850, 7100, 7900, 7400, 4200, 4200, 4200, 4600, 13000][turn] ?? 4200,
  animateStep: true,
  source: 'Futuro · the inscribed dice', sourceUrl: 'https://futuro.studio/dao/wordcel/',
  details: 'An alt of “From zero to a neural network”, which it follows as far as the sixteen corners of the cube and its twin. A letter is set on each corner, one at a time. Then the smaller cube is turned a quarter, four times: each time its eight letters move one corner on and the other eight stay, and the fourth quarter brings every letter home. This is the Wordcel of December 10 whose cubic cell could be turned, sixteen letters on sixteen small cubes; that page was replaced the same day by the opening die at /dao/wordcel/ and is kept as a draft at /dao/glyph-die/draft-cells/.',
  draw: turningWordcel,
};
// For the game lanes: the ladder's own tools, so a new module can make an alt of it without copying it.
export { ladderBase, ladderBack, setLetter, ladderOpening, corner, poses, mix, ramp, clamp, span, at, gold, blue, ink, guide };



// Independent depth studies: the original drawing and shared game tools above remain untouched.
function pose3(turn, id) {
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
    const outer = at(x, y, -0.87 * i);
    return turn === 9 && id & 8
      ? mix(at(-0.195, -0.085, -0.435), outer, 0.46)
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
  if (turn <= 20) { const p = inputs(id); return at(p[0], p[1], 0.3); }
  return origin;
}

const poses3 = captions.map((_, turn) => Array.from({ length: 16 }, (_, id) => pose3(turn, id)));
function network3(a, t, p, line, casePosition) {
  if (t <= 14 || t >= 21) return;
  const opening = ramp(t, 14, 15),
    closing = 1 - ramp(t, 20, 21);
  const build = (parent, target, start, end) =>
    mix(parent, mix(origin, target, closing), ramp(t, 14 + start, 14 + end));
  const sum = build(p[0], at(-0.3, 0.02, 0.3), 0, 0.55);
  const h0 = build(sum, at(0.25, 0.4), 0.23, 0.81),
    h1 = build(sum, at(0.25, -0.4), 0.23, 0.81);
  const out = build(mix(h0, h1, 0.5), at(0.95, 0.02, -0.3), 0.55, 1);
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
function draw3(a) {
  // The final point returns to the empty ring before the loop wraps.
  if (a.turn === captions.length - 1) {
    const u = ramp(a.phase, 0.12, 0.88);
    if (u < 1) a.dot(origin, 5.2 * (1 - u), gold);
    a.ring(origin, 0.063 + 0.087 * u, gold, 1.35 + 0.10 * u);
    const [title, rule] = captions[a.turn];
    a.caption(title + '\n' + rule);
    return;
  }
  const turn = a.turn,
    next = Math.min(turn + 1, captions.length - 1);
  const u = ramp(a.phase, 0.16, 0.88),
    t = turn + (next - turn) * u;
  const p = poses3[turn].map((v, id) => mix(v, poses3[next][id], u));
  const line = pen(a);
  geometry(t, p, line);
  area(a, t, p, line);
  const casePosition = Math.min(3, Math.max(0, t - 15));
  network3(a, t, p, line, casePosition);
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

function ladderBase3(a, turn, phase) {
  const v = Object.create(a); v.turn = turn; v.phase = phase; v.caption = () => {}; v.label = () => {};
  draw3(v);
}
function ladderBack3(a, u, top) {
  const t = top * (1 - clamp(u)), bt = Math.min(top - 1, Math.floor(t));
  ladderBase3(a, bt, t - bt);
}
function picture3(a) {
  const turn = a.turn, ph = a.phase;
  const say = (k) => { const [t, r, terms] = picCaptions[turn]; a.caption(t.replace('{k}', k) + '\n' + r + (terms ? '\nTerms · ' + terms : '')); };
  const base = (t, p) => { const v = Object.create(a); v.turn = t; v.phase = p; v.caption = () => {}; v.label = () => {}; draw(v); };
  if (turn < T.DOTS) { base(turn, ph); say(''); return; }
  const raw = (i) => (i < turn ? 1 : i === turn ? ph : 0);
  const ez = (v) => ramp(v, 0, 1), lin = (v, lo, hi) => clamp((v - lo) / (hi - lo));
  const { C, F, P, Q, G, cols, rows, s, g, first, second, glass, marked, PG, SW } = PIC;
  const back = turn === T.BACK;
  // the last turn: the marker goes home, then every stroke returns on its own track, then the base figure runs backwards, then the ring is held
  if (back && ph >= 0.54) {
    const t = 4 * (1 - lin(ph, 0.54, 0.94)), bt = Math.min(3, Math.floor(t));
    base(bt, t - bt); say(''); return;
  }
  const undo = back ? 1 - ramp(ph, 0.06, 0.18) : 1;
  const nRow = back ? (1 - lin(ph, 0.42, 0.54)) * cols : raw(T.DOTS) * cols;
  const nCol = back ? 1 + (1 - lin(ph, 0.26, 0.42)) * (rows - 1) : 1 + lin(raw(T.ROWS), 0, 0.72) * (rows - 1);
  const body = back ? 1 - ramp(ph, 0.18, 0.26) : lin(raw(T.ROWS), 0.72, 1);
  const small = 1.25, big = 3.1, mark = 3.2;
  // how far each marked dot has been cleared: the first alone, then the rest as the marker reaches them
  const M = marked.length, v = lin(ph, 0.3, 0.92) * (M - 1);
  const cleared = (i, j) => {
    if (turn < T.CLEAR) return 0;
    if (turn > T.CLEAR) return 1;
    const m = marked.indexOf(i + ',' + j);
    return m === 0 ? ramp(ph, 0.2, 0.3) : ez(clamp((v - (m - 0.5)) * 2));
  };
  // the screen: a row laid dot by dot, then rows laid one by one, each sliding out of the one below
  if (nRow > 0)
    for (let j = 0; j < Math.ceil(nCol); j++)
      for (let i = 0; i < Math.ceil(nRow); i++) {
        const grow = ez(clamp(nRow - i)), rise = j === 0 ? 0 : ez(clamp(nCol - j));
        const r = small * grow;
        if (r > 0.46 && (j === 0 || rise > 0)) a.dot(g(i, Math.max(0, j - 1 + rise)), r, guide);
      }
  // the screen's own outline: a frame round the dots, a stem and a foot
  const m = 0.06, x0 = C[0][0] - m, y0 = C[0][1] - m, x1 = C[0][0] + (cols - 1) * s + m, y1 = C[0][1] + (rows - 1) * s + m, xm = (x0 + x1) / 2;
  const R = [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)];
  const strokes = (list, q, color, width) => list.forEach(([p, e], k) => { const u = ramp(q, k / list.length, (k + 1) / list.length); if (u > 0) a.line(p, mix(p, e, u), color, width); });
  if (body > 0) strokes([[R[0], R[1]], [R[1], R[2]], [R[2], R[3]], [R[3], R[0]], [at(xm, y0), at(xm, y0 - 0.09)], [at(xm - 0.16, y0 - 0.09), at(xm + 0.16, y0 - 0.09)]], body, guide, 0.9);
  // the page: a small outlined square the order leaves from
  const pg = (turn === T.GO ? ramp(ph, 0, 0.25) : turn > T.GO ? 1 : 0) * undo, h = 0.04;
  if (pg > 0) { const S = [at(PG[0] - h, PG[1] - h), at(PG[0] + h, PG[1] - h), at(PG[0] + h, PG[1] + h), at(PG[0] - h, PG[1] + h)]; strokes([[S[0], S[1]], [S[1], S[2]], [S[2], S[3]], [S[3], S[0]]], pg, guide, 0.9); }
  // the shared value: a ring that stays put, and a ray to each corner while they are placed
  const uni = raw(T.UNI), place = raw(T.PLACE);
  const fr = 0.035 * ramp(uni, 0, 0.25) * undo;
  if (fr > 0.0005) a.ring(F, fr, ink, 1.1);
  const corners = C.map((c, k) => mix(c, at(P[k][0], P[k][1], 0.35), ez(clamp((place / 0.8) * 3 - k)) * undo));
  const rays = 1 - ramp(place, 0.8, 1);
  if (uni > 0 && rays > 0)
    C.forEach((c, k) => { const q = ramp(uni, 0.25 + 0.25 * k, 0.5 + 0.25 * k) * rays; if (q > 0) a.line(F, mix(F, corners[k], q), guide, 0.8); });
  // the triangle, in the base figure's own strokes
  a.line(corners[0], corners[1], ink, 1.35);
  a.line(corners[0], corners[2], ink, 1.35);
  a.line(corners[1], corners[2], gold, 1.6);
  a.dot(corners[1], 3.45); a.dot(corners[2], 3.45);
  a.dot(corners[0], 5.2, gold); a.ring(corners[0], 0.063, gold, 1.35);
  // Project each raised corner straight back to the screen.
  corners.forEach((p) => { if (p[2] > 0.001) a.line(at(p[0], p[1]), p, guide, 0.8); });
  // the covered dots and their colour: one dot, then its colour, then the rest in turn
  const ask = raw(T.ASK), tint = raw(T.TINT), again = raw(T.AGAIN) * (first.length - 1);
  first.forEach(([i, j], n) => {
    const p = g(i, j), q = n === 0 ? ask : ez(clamp((again - (n - 1)) * 2)), c = n === 0 ? tint : ez(clamp((again - (n - 1)) * 2 - 1));
    if (turn === T.ASK && n === 0 && q > 0 && q < 1) a.line(p, at(p[0], p[1], 0.35 * Math.sin(Math.PI * q)), guide, 0.8);
    if (q > 0 && c < 1) a.ring(p, 0.032 * ez(q) * (1 - c), ink, 1);
    const r = small + (big - small) * c * (1 - cleared(i, j));
    if (c > 0 && r > small + 0.01) a.dot(p, r, ink);
  });
  // a second shape behind: its edges, then its dots, each kept only where nothing nearer holds the place
  const edge = turn === T.CLEAR ? 1 - ramp(ph, 0.92, 1) : turn > T.CLEAR ? 0 : 1;
  const two = raw(T.TWO) * edge, near = raw(T.DEPTH) * second.length;
  const Q3 = Q.map(p => at(p[0], p[1], 0.2));
  if (two > 0) strokes([[Q3[0], Q3[1]], [Q3[1], Q3[2]], [Q3[2], Q3[0]]], two, blue, 1.2);
  second.forEach(([i, j, held], n) => {
    const p = g(i, j), q = clamp(near - n);
    if (q <= 0) return;
    if (q < 1) a.ring(p, (held ? 0.04 : 0.032) * ramp(q, 0, 0.5) * (1 - ramp(q, 0.5, 1)), blue, 1);
    if (held) return;
    const r = small + (big - small) * ramp(q, 0.5, 1) * (1 - cleared(i, j));
    if (r > small + 0.01) a.dot(p, r, blue);
  });
  // a third shape in front, see-through: it adds a ring to whatever each dot holds
  const gl = raw(T.GLASS), seen = lin(gl, 0.3, 1) * glass.length;
  const G3 = G.map(p => at(p[0], p[1], 0.55));
  if (gl > 0 && edge > 0) strokes([[G3[0], G3[1]], [G3[1], G3[2]], [G3[2], G3[0]]], ramp(gl, 0, 0.3) * edge, ink, 0.8);
  glass.forEach(([i, j], n) => { const q = ez(clamp(seen - n)) * (1 - cleared(i, j)); if (q > 0) a.ring(g(i, j), 0.03 * q, ink, 0.9); });
  // the finished picture handed on: a small copy outside the screen
  const sw = (turn === T.FRAME ? ramp(ph, 0.6, 1) : turn > T.FRAME ? 1 : 0) * undo;
  if (sw > 0) {
    const w = 0.07, e = 0.055, B = [at(SW[0] - w, SW[1] - e), at(SW[0] + w, SW[1] - e), at(SW[0] + w, SW[1] + e), at(SW[0] - w, SW[1] + e)];
    strokes([[B[0], B[1]], [B[1], B[2]], [B[2], B[3]], [B[3], B[0]], [at(SW[0] - 0.035, SW[1] - 0.03), at(SW[0] + 0.03, SW[1] - 0.03)], [at(SW[0] - 0.035, SW[1] - 0.03), at(SW[0] - 0.035, SW[1] + 0.035)], [at(SW[0] + 0.03, SW[1] - 0.03), at(SW[0] - 0.035, SW[1] + 0.035)]], sw, guide, 0.8);
  }
  // the gold marker: the order, the handing on, the clearing, and the way home
  const spot = (k) => { const [i, j] = marked[k].split(',').map(Number); return g(i, j); };
  let at0 = null, size = mark;
  if (turn === T.GO) {
    const u = ramp(ph, 0.25, 0.75);
    if (ph > 0.25 && u < 1) { at0 = mix(PG, C[0], u); size = mark * Math.min(1, (ph - 0.25) * 20); }
    const rip = 0.09 * ramp(ph, 0.75, 0.88) * (1 - ramp(ph, 0.88, 1));
    if (rip > 0.001) a.ring(C[0], 0.063 + rip, gold, 1.1);
  } else if (turn === T.FRAME) { if (ph > 0) at0 = mix(corners[0], SW, ramp(ph, 0, 0.6)); }
  else if (turn === T.CLEAR) {
    if (ph < 0.2) at0 = mix(SW, spot(0), ramp(ph, 0, 0.2));
    else if (ph < 0.3) at0 = spot(0);
    else { const k = Math.min(M - 2, Math.floor(v)); at0 = mix(spot(k), spot(k + 1), ez(clamp(v - k))); }
  } else if (back && ph < 0.06) at0 = mix(spot(M - 1), corners[0], ramp(ph, 0, 0.06));
  if (at0) a.dot(at0, Math.max(0.5, size), gold);
  const k = turn === T.DOTS ? Math.max(1, Math.ceil(nRow)) : turn === T.ROWS ? Math.ceil(nCol) : turn === T.PLACE ? Math.min(3, 1 + Math.floor((place / 0.8) * 3))
    : turn === T.AGAIN ? Math.min(first.length, 2 + Math.floor(again)) : turn === T.DEPTH ? Math.min(second.length, 1 + Math.floor(near))
    : turn === T.GLASS ? Math.max(1, Math.min(glass.length, Math.ceil(seen))) : turn === T.CLEAR ? Math.min(M, 1 + Math.floor(v + 0.5)) : '';
  say(k);
}
function satorSquare3(a) {
  const turn = a.turn, ph = a.phase, { c, cell, lines, text, walks, word } = SAT;
  const say = (k) => { const [t, r] = satCaptions[turn]; a.caption(t.replace('{k}', k) + '\n' + r); };
  if (turn < 7) { ladderBase(a, turn, ph); say(''); return; }
  const back = turn === 14, raw = (i) => (i < turn ? 1 : i === turn ? ph : 0);
  if (back && ph >= 0.42) { ladderBack(a, span(ph, 0.42, 0.94), 7); say(''); return; }
  ladderBase(a, 7, 0);
  const lq = (back ? 1 - span(ph, 0.3, 0.42) : raw(7)) * 8;
  lines.forEach(([p, e], k) => { const u = ramp(lq - k, 0, 1); if (u > 0) a.line(p, mix(p, e, u), guide, 0.8); });
  const tq = (back ? 1 - span(ph, 0.08, 0.3) : raw(8)) * 25;
  const lift = turn === 13 ? ramp(ph, 0, 0.2) : back ? 1 - ramp(ph, 0, 0.08) : 0;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
    const base = cell(i, j), p = at(base[0], base[1], (i === 2 || j === 2) ? 0.14 * lift : 0);
    if (p[2] > 0.001) a.line(base, p, guide, 0.8);
    setLetter(a, p, text[j * 5 + i], clamp(tq - (j * 5 + i)));
  }
  let k = '';
  if (turn >= 9 && turn <= 13) {
    const walk = walks[turn - 9], lead = turn === 9 || turn === 13 ? 0.22 : 0, u = span(ph, lead, 0.9) * 4, tail = span(ph, lead + 0.3, 1) * 4;
    const from = turn === 9 ? c : turn === 13 ? cell(0, 0) : null;
    const first = cell(...walk[0]);
    let p;
    if (from && ph < lead) p = mix(from, first, ramp(ph, 0, lead));
    else { const s = Math.min(3, Math.floor(u)); p = mix(cell(...walk[s]), cell(...walk[s + 1]), ramp(u - s, 0, 1)); }
    if (turn > 9 || ph > 0) a.ring(at(p[0], p[1], 0.1), 0.063, gold, 1.35);
    // the trail: a gold hairline from where the ring was a moment ago to where it is
    if (u > tail) { const A0 = cell(...walk[0]), A1 = cell(...walk[4]); a.line(mix(at(A0[0], A0[1], 0.1), at(A1[0], A1[1], 0.1), tail / 4), mix(at(A0[0], A0[1], 0.1), at(A1[0], A1[1], 0.1), u / 4), gold, 1); }
    k = ph < lead ? '' : word(walk).slice(0, Math.min(5, 1 + Math.floor(u + 0.5)));
  } else if (back && ph < 0.08) a.ring(mix(at(cell(4, 2)[0], cell(4, 2)[1], 0.1), at(c[0], c[1], 0.1), ramp(ph, 0, 0.08)), 0.063, gold, 1.35);
  say(turn === 7 ? Math.max(1, Math.min(8, Math.ceil(lq))) : turn === 8 ? Math.max(1, Math.min(25, Math.ceil(tq))) : k);
}
function turningWordcel3(a) {
  const turn = a.turn, ph = a.phase, { text, place, read } = CEL, P = poses3[9];
  const say = (k) => { const [t, r] = celCaptions[turn]; a.caption(t.replace('{k}', k) + '\n' + r); };
  if (turn < 9) { ladderBase3(a, turn, ph); say(''); return; }
  const back = turn === 14;
  if (back && ph >= 0.25) { ladderBack3(a, span(ph, 0.25, 0.94), 9); say(''); return; }
  const n = turn - 10, moving = n >= 0 && n < 4, u = moving ? ramp(ph, 0.08, 0.92) : 0;
  const centre = at(-0.195, -0.085, -0.435);
  const rotate = q => {
    if (!moving || !P.slice(8).some(p => p.every((v, i) => Math.abs(v - q[i]) < 1e-8))) return q;
    const angle = Math.PI / 2 * (n + u), x = q[0] - centre[0], z = q[2] - centre[2];
    return at(centre[0] + x * Math.cos(angle) - z * Math.sin(angle), q[1], centre[2] + x * Math.sin(angle) + z * Math.cos(angle));
  };
  const v = Object.create(a);
  v.line = (p, q, c, w) => a.line(rotate(p), rotate(q), c, w);
  v.dot = (p, r, c, f) => a.dot(rotate(p), r, c, f);
  v.ring = (p, r, c, w) => a.ring(rotate(p), r, c, w);
  ladderBase3(v, 9, 0);
  const tq = (back ? 1 - span(ph, 0, 0.25) : turn === 9 ? ph : 1) * 16;
  // The slot bits for the inner cube name x, z and y; rotation is about y.
  const physical = id => (id & 9) | ((id & 2) << 1) | ((id & 4) >> 1);
  const go = moving ? 0.05 * ramp(ph, 0, 0.08) * (1 - ramp(ph, 0.92, 1)) : 0;
  for (let id = 0; id < 16; id++) {
    let q = P[physical(moving ? place[n][id] : id)];
    if (moving && (id & 8) && u === 1) q = P[physical(place[n + 1][id])];
    else if (moving && (id & 8)) {
      const angle = Math.PI / 2 * u, x = q[0] - centre[0], z = q[2] - centre[2];
      q = at(centre[0] + x * Math.cos(angle) - z * Math.sin(angle), q[1], centre[2] + x * Math.sin(angle) + z * Math.cos(angle));
    }
    setLetter(a, q, text[id], clamp(tq - id));
    if (id & 8 && go > 0.001) a.ring(q, go, gold, 1);
  }
  say(turn === 9 ? Math.max(1, Math.min(16, Math.ceil(tq))) : moving ? read(ph < 0.92 ? n : n + 1) : '');
}
export const glyphLadder = { ...glyphLadderFlat, id: 'glyph-to-network', planar: false, view: [0.38, 0.26], draw: draw3 };
export const glyphPicture = { ...glyphPictureFlat, id: 'glyph-to-picture', planar: false, view: [0.4, 0.22], draw: picture3 };
export const glyphSator = { ...glyphSatorFlat, id: 'glyph-to-sator', planar: false, view: [0.35, 0.24], draw: satorSquare3 };
export const glyphWordcel = { ...glyphWordcelFlat, id: 'glyph-to-wordcel', planar: false, view: [0.45, 0.3], draw: turningWordcel3 };

function dreidelTop3(a) {
  const turn = a.turn, ph = a.phase, { O, letters, states, moves, th } = TOP;
  const say = (k) => { const [t, original] = topCaptions[turn]; const r = turn === 6 ? 'Four sides grow into a four-sided top.' : turn === 8 ? 'One ring is one piece: four in the pot, five in the pile.' : original; a.caption(t.replace('{k}', k) + '\n' + r); };
  if (turn < 7) { ladderBase(a, turn, ph); say(''); return; }
  const back = turn === 13, raw = i => i < turn ? 1 : i === turn ? ph : 0;
  if (back && ph >= 0.42) { ladderBack(a, span(ph, 0.42, 0.94), 7); say(''); return; }
  const n = turn - 9, spin = turn >= 9 && !back;
  const tip = spin ? (n ? 1 - ramp(ph, 0, 0.14) + ramp(ph, 0.68, 0.78) : ramp(ph, 0.68, 0.78)) : (back ? 1 - ramp(ph, 0.24, 0.34) : 0);
  const deg = turn < 9 ? 0 : back ? th[4] + 90 * ramp(ph, 0.34, 0.42) : th[n] + (th[n + 1] - th[n]) * (1 - Math.pow(1 - span(ph, n ? 0.14 : 0, 0.68), 3));
  const rad = deg * Math.PI / 180, cs = Math.cos(rad), sn = Math.sin(rad);
  const build = back ? 1 - ramp(ph, 0.34, 0.42) : ramp(raw(7), 0, 0.5);
  const half = 0.435, y0 = O[1], depth = -0.435 * build;
  const point = (x, y, z) => {
    const xx = x * cs - z * sn, zz = x * sn + z * cs;
    const ang = -tip * Math.PI / 3, yy = y * Math.cos(ang) - zz * Math.sin(ang), z2 = y * Math.sin(ang) + zz * Math.cos(ang);
    const lowest = Math.max(half * (Math.cos(ang) + Math.abs(Math.sin(ang))), (half + 0.22 * build) * Math.cos(ang));
    const groundShift = build * (-0.72 - (y0 - lowest));
    return at(O[0] + xx, y0 + yy + groundShift, depth + z2 * build);
  };
  // The original square remains the front face as the body grows backward.
  ladderBase(a, 7, 0, p => point(p[0] - O[0], p[1] - y0, half));
  const front = [], rear = [];
  for (const [x, y] of [[-half,-half],[half,-half],[-half,half],[half,half]]) {
    front.push(point(x,y,half)); rear.push(point(x,y,half - 0.87 * build));
  }
  if (build > 0) {
    for (const [i,j] of [[0,1],[0,2],[1,3],[2,3]]) a.line(rear[i], rear[j], ink, 1.2);
    for (let i = 0; i < 4; i++) a.line(front[i], rear[i], ink, 1.2);
    const stem = point(0, half, 0), top = point(0, half + 0.18 * build, 0), apex = point(0, -half - 0.22 * build, 0);
    a.line(stem, top, ink, 1.2);
    for (const p of [front[0], front[1], rear[0], rear[1]]) a.line(p, apex, ink, 1.2);
  }
  const lq = back ? 1 - span(ph, 0.24, 0.34) : raw(7);
  letters.forEach(([ch], k) => { const angle = (k + 1) * Math.PI / 2; setLetter(a, point(half * Math.cos(angle), 0, half * Math.sin(angle)), ch, clamp(lq * 4 - k)); });
  const lay = back ? 1 - span(ph, 0.12, 0.24) : raw(8);
  // Positions use the same pot/pile slots as the game, on the x-z ground.
  const groundSlot = ([row, k]) => at((row ? 0.5 : 0) + (k % 5 - 2) * 0.11, -0.72, 0.45 + Math.floor(k / 5) * 0.11);
  const going = spin ? moves[n].map(([id]) => id) : [];
  const returning = [0, 1, 2, 3];
  const previous = turn >= 10 ? moves[Math.min(3, n - 1)].map(([id]) => id) : [];
  states[0].forEach((home, id) => {
    const g = ramp(lay * 10 - (id + 1), 0, 1); if (g <= 0.01) return;
    let p, q = 0, moved = false;
    if (turn < 9) p = groundSlot(home);
    else if (back) {
      const j = returning.indexOf(id);
      q = j < 0 ? 0 : ramp(span(ph, 0, 0.12) * returning.length - j, 0, 1);
      p = mix(groundSlot(states[4][id]), groundSlot(home), q);
      moved = j >= 0 && q > 0;
    } else {
      const j = going.indexOf(id);
      q = j < 0 ? 0 : ramp(span(ph, 0.7, 1) * going.length - j, 0, 1);
      p = mix(groundSlot(states[n][id]), groundSlot(states[n + 1][id]), q);
      moved = j >= 0 && q > 0;
    }
    p[1] += 0.08 * Math.sin(Math.PI * q);
    // A previous gold overlay contracts at the start of the next turn.
    const highlight = moved ? 1 : previous.includes(id) ? 1 - ramp(ph, 0, 0.14) : 0;
    const token = (scale, color) => {
      const radius = 0.04 * g * scale, height = 0.03 * g * scale;
      if (scale <= 0) return;
      for (let k = 0; k < 12; k++) {
        const t0 = 2 * Math.PI * k / 12, t1 = 2 * Math.PI * (k + 1) / 12;
        a.line(at(p[0] + radius * Math.cos(t0), p[1], p[2] + radius * Math.sin(t0)), at(p[0] + radius * Math.cos(t1), p[1], p[2] + radius * Math.sin(t1)), color, 1);
      }
      const top = at(p[0], p[1] + height, p[2]);
      a.line(p, top, color, 1);
      a.dot(top, 2.6 * g * scale, color);
    };
    token(1, ink);
    token(highlight, gold);
  });
  say(turn === 7 ? Math.max(1, Math.min(4, Math.ceil(lq * 4))) : turn === 8 ? Math.max(1, Math.min(9, Math.ceil(lay * 10) - 1)) : turn <= 12 ? n + 1 : '');
}
export const glyphDreidel = { ...glyphDreidelFlat, id: 'glyph-to-dreidel', planar: false, view: [0.4, 0.34], details: 'An alt of “From zero to a neural network”, which follows the ladder to the square. The square grows into a four-sided top. Four spins land on Shin, Hei, Nun and Gimel; the pot and pile follow each rule before the figure returns to the point.', draw: dreidelTop3 };
