// Native 3D Orthographic Stage study: the first question.
//   first-question-favourite-colour — "What is your favourite colour?"
//
// Jos, December 10, 2026: "i was originally thinking supermodal front desk could start with 'whats your favorite
// color' and maybe other unbelievably basic child or small talk type questions that help you start passing your
// own little pebbles across the portal."
//
// The colour cube unfolds from a point in the order it is made: the point (every grey, seen down the line from
// black to white), the line (tilted), three ways out of black, the cube, down the line again (a hexagon), the
// answer (a place on the page), its afterimage (the half-turn), and what the page hides (how light it is: the
// count along the line of sight). Every change is one rigid tilt or one line growing from where it starts; the
// fourteen turns go out and come back the same way, so the loop has no cut. Click the figure to give your answer.
//
// All coordinates lie in Stage space (+Y up, +X right, +Z toward the viewer), bounded within [-0.92, +0.92].
// Checked by archive/pensieve-fork/first_question.py in the research repository (6 of 6).

const S3 = Math.sqrt(3), SCALE = 0.74;
const E1 = [2 / Math.sqrt(6), -1 / Math.sqrt(6), -1 / Math.sqrt(6)];   // across the page: red to the right
const E2 = [0, 1 / Math.SQRT2, -1 / Math.SQRT2];                         // up the page
const E3 = [1 / S3, 1 / S3, 1 / S3];                                     // the line of sight: black to white
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = t => (1 - Math.cos(Math.PI * clamp(t, 0, 1))) / 2;
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');

const PERIOD = 14, LAST = 7;                // turns 0..7 are the eight states; seven turns out, seven back
const NAMES = { '000': 'black', '100': 'red', '110': 'yellow', '010': 'green', '011': 'cyan', '001': 'blue', '101': 'magenta', '111': 'white' };
const CORNERS = Object.keys(NAMES).map(k => k.split('').map(Number));
const EDGES = [];
for (const a of CORNERS) for (let i = 0; i < 3; i++) if (!a[i]) { const b = a.slice(); b[i] = 1; EDGES.push([a, b]); }
const level = b => b[0] + b[1] + b[2];
const CAPTIONS = [
  'The point · every grey at once, seen down the line from black to white',
  'The line · tilt, and the point is a line: black below, white above',
  'Three ways out of black · red, green, blue',
  'The cube · eight corners, three bits each',
  'Down the line again · the cube is a hexagon, and black and white are one point',
  'Your colour · a place on the page (click the figure to answer)',
  'Its afterimage · the same line carried through the centre: the half-turn',
  'What the page hides · tilt once more: how light it is, the count along the line',
];

// out for seven turns and back for seven: one closed motion. At a whole turn k the figure rests in state k
const along = t => { const m = ((t % PERIOD) + PERIOD) % PERIOD; return m <= LAST ? m : PERIOD - m; };
const tiltAt = u => (Math.PI / 3) * (ease(u) - ease(u - 3) + ease(u - 6));
const grown = (lv, u) => lv === 1 ? ease(u - 1) : lv === 2 ? ease((u - 2) * 2) : ease((u - 2.5) * 2);

function place(c, u) {                                                   // a colour in [0,1]^3 to Stage space
  const x = dot3(E1, c), y = dot3(E2, c), z = dot3(E3, c) - S3 / 2, f = tiltAt(u), cf = Math.cos(f), sf = Math.sin(f);
  return [SCALE * x, SCALE * (y * cf + z * sf), SCALE * (z * cf - y * sf)];
}
const after = c => c.map(v => 1 - v);
const corner = c => c.map(v => (v >= 0.5 ? 1 : 0));
const count = c => Math.round((c[0] + c[1] + c[2]) * 255);

const answer = { chosen: [0.2, 0.4, 0.8], shown: [0.2, 0.4, 0.8] };
const apart = () => Math.hypot(...answer.chosen.map((v, i) => v - answer.shown[i]));

function drawFirstQuestion(a) {
  const u = along(a.t);
  if (apart() > 1e-3) answer.shown = lerp3(answer.shown, answer.chosen, 0.2); else answer.shown = answer.chosen.slice();
  const c = answer.shown, tone = a.flag('color');

  // the grey line: always there; seen end on it is the point
  const N = 12;
  for (let i = 0; i < N; i++) {
    const g0 = i / N, g1 = (i + 1) / N, mid = (g0 + g1) / 2;
    a.line(place([g0, g0, g0], u), place([g1, g1, g1], u), tone ? hex([mid, mid, mid]) : null, 3.2);
  }
  a.dot(place([0.5, 0.5, 0.5], u), 3.6, tone ? '#808080' : null, true);

  // the cube's edges, each growing from the corner it starts at
  for (const [p, q] of EDGES) {
    const g = grown(level(q), u); if (g <= 0) continue;
    a.line(place(p, u), place(lerp3(p, q, g), u), 'rgba(127,127,127,0.62)', 1.05);
  }
  // a dot grows where an edge arrives; its name is inscribed once it is whole
  for (const b of CORNERS) {
    const lv = level(b), g = lv === 0 || lv === 3 ? ease(u) : grown(lv, u); if (g <= 0) continue;
    const p = place(b, u);
    a.dot(p, 6.5 * g, tone ? hex(b) : null, tone || lv > 0);
    if (g > 0.985) {
      // inscriptions stand clear of the dots: beside them, or above and below for the two ends of the line
      const out = lv === 3 ? [0, 0.085] : lv === 0 ? [0, -0.085] : Math.abs(p[0]) > 0.05 ? [Math.sign(p[0]) * 0.2, 0] : [0, Math.sign(p[1] || 1) * 0.085];
      a.label([p[0] + out[0], p[1] + out[1], p[2]], NAMES[b.join('')] + ' ' + b.join(''));
    }
  }

  // the answer: a line grows from the grey line out to it; then the same line through the centre
  const gy = ease(u - 4), ga = ease(u - 5);
  const m = (c[0] + c[1] + c[2]) / 3, foot = [m, m, m], ghost = after(c), ghostFoot = [1 - m, 1 - m, 1 - m];
  if (gy > 0) {
    const tip = place(lerp3(foot, c, gy), u);
    a.line(place(foot, u), tip, tone ? hex(c) : null, 2);
    a.dot(tip, 8 * gy, tone ? hex(c) : null, true);
  }
  if (ga > 0) {
    const tip = place(lerp3(ghostFoot, ghost, ga), u);
    a.line(place(ghostFoot, u), tip, tone ? hex(ghost) : null, 1.4);
    a.dot(tip, 8 * ga, tone ? hex(ghost) : null, false);
    a.ring(tip, 0.034 * ga, tone ? hex(ghost) : null, 2.2);
  }

  const n = clamp(Math.ceil(u - 1e-6), 0, LAST), b = corner(answer.chosen), gb = corner(after(answer.chosen));   // moving toward state n, or resting in it
  const px = dot3(E1, answer.chosen), py = dot3(E2, answer.chosen), far = Math.hypot(px, py) / Math.sqrt(2 / 3);
  const where = far < 0.02 ? 'the centre, on the line of sight'
    : (((Math.atan2(py, px) * 180 / Math.PI) + 360) % 360).toFixed(0) + '° round, ' + far.toFixed(2) + ' of the way out';
  a.caption('First question · ' + (n + 1) + ' of ' + (LAST + 1) + ' · ' + CAPTIONS[n]);
  if (u > 4) a.caption(hex(answer.chosen) + ' · ' + where + ' · count ' + count(answer.chosen) + ' of 765 · '
    + NAMES[b.join('')] + ' ' + b.join('') + (u > 5 ? ' → ' + NAMES[gb.join('')] + ' ' + gb.join('') : ''));
}

// the answer is given on the figure itself: the colour whose place is nearest the click, keeping its lightness
// where the page cannot tell (seen end on, a whole line of greys-to-colours shares each point)
function pick(ev) {
  const u = along(ev.turn + (ev.phase || 0)), now = answer.chosen[0] + answer.chosen[1] + answer.chosen[2];
  let best = null, bestScore = Infinity, bestPx = Infinity;
  for (let r = 0; r <= 16; r++) for (let g = 0; g <= 16; g++) for (let b = 0; b <= 16; b++) {
    const c = [r / 16, g / 16, b / 16], p = ev.projectPoint(place(c, u));
    const px2 = (p[0] - ev.x) ** 2 + (p[1] - ev.y) ** 2, score = px2 + 4 * (c[0] + c[1] + c[2] - now) ** 2;
    if (score < bestScore) { bestScore = score; best = c; bestPx = px2; }
  }
  if (!best || bestPx > 28 * 28) return false;
  answer.chosen = best;
  return true;
}

export const GRP_FIRST = 'First questions · Start where you are';

export const studies = [{
  id: 'first-question-favourite-colour',
  title: 'First question · What is your favourite colour?',
  group: GRP_FIRST,
  period: PERIOD,
  previewTurn: 6,
  turnMs: 1500,
  day: 11,
  style: '3d',
  source: 'Geometry of Nothing · the pensieve fork (first_question.py, 6 checks) · the endless illusion (the cube seen down its long diagonal)',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/tree/main/archive/pensieve-fork',
  details: 'Start where you are, with the plainest question there is. The colour cube unfolds from a point in the order it is made, seven turns out and seven back with no cut: every grey at once seen down the line from black to white; the same point tilted into a line; three ways out of black; the cube of eight corners, three bits each; down the line again, where the cube is a hexagon and black and white are one point. Click the figure to answer. Your colour is a place on that page: an angle round and a distance out. Its afterimage (each channel turned over) is the same line carried through the centre, the half-turn, and the afterimage of corner n is corner 7 − n. What the page does not show is how light the colour is: tilt once more and it is the count along the line of sight, from black (0) to white (765). Someone who answers grey has no place on the page at all, only a count. The six lines of the word are the answer’s nearest corner and its afterimage’s.',
  wordAt: () => corner(answer.chosen).join('') + corner(after(answer.chosen)).join(''),
  activeMotion: () => apart() > 1e-3,
  onClick: pick,
  draw: drawFirstQuestion,
}];

// for checks outside the browser
export const _internals = { place, along, tiltAt, after, corner, count, E1, E2, E3, PERIOD, LAST };
