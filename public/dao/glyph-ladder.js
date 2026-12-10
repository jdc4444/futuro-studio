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
