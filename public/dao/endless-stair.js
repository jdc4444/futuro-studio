// Native 3D Orthographic Stage study: the endless stair.
//   endless-stair-hidden-carry — the cube seen down its long diagonal, walked round one triangle
//
// Jos, December 10, 2026: "the numorphic translator that reveals the endless illusion ... an endless optical
// illusion that contains all other optical illusions and uses those to translate between representations."
//
// One figure, unfolded in the order it is made. A cube seen down its long diagonal is a hexagon in six
// triangles, with its near and far corners on one point. A walker takes a step along x, a step along y, a step
// along z: on the page it is home again, and it can go round for ever. Tilt, and the walker was never home: each
// whole turn climbed one storey along the line of sight, and the cubes it climbed through are stacked corner to
// corner behind the one hexagon. The page keeps the place and hides the count. Click to read the depth the other
// way: the same drawing descends. Every change is one rigid tilt, one line growing from where it starts, or the
// depth passing through the flat page; the eight turns go out and come back, so the loop has no cut.
//
// All coordinates lie in Stage space (+Y up, +X right, +Z toward the viewer), bounded within [-0.92, +0.92].
// The counts are checked in archive/endless-illusion/illusions.py of the research repository (F4, G4, Q5).

const S3 = Math.sqrt(3), SCALE = 0.47, LAPS = 2;
const E1 = [2 / Math.sqrt(6), -1 / Math.sqrt(6), -1 / Math.sqrt(6)];
const E2 = [0, 1 / Math.SQRT2, -1 / Math.SQRT2];
const E3 = [1 / S3, 1 / S3, 1 / S3];                                     // the line of sight
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = t => (1 - Math.cos(Math.PI * clamp(t, 0, 1))) / 2;
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const gold = '#d89a43', jade = '#58a882', ivory = '#e4e2dc';
const gray = alpha => 'rgba(127,127,127,' + alpha.toFixed(3) + ')';

const PERIOD = 8, LAST = 4;                 // turns 0..4 are the five states; four turns out, four back
const CAPTIONS = [
  'The point · a cube seen down its long diagonal, before it is drawn',
  'The cube, end on · a hexagon in six triangles; the near corner and the far corner are one point',
  'One whole turn · a step along x, a step along y, a step along z: home on the page',
  'Again · the same three steps, the same triangle: the page shows nothing new',
  'Tilt · the walker was never home: two storeys up the line of sight. One whole turn counts as one',
];
const CORNERS = [];
for (let i = 0; i < 8; i++) CORNERS.push([(i >> 2) & 1, (i >> 1) & 1, i & 1]);
const EDGES = [];
for (const a of CORNERS) for (let i = 0; i < 3; i++) if (!a[i]) { const b = a.slice(); b[i] = 1; EDGES.push([a, b]); }
const level = b => b[0] + b[1] + b[2];
const STEPS = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const PATH = [[0, 0, 0]];
for (let n = 0; n < 3 * LAPS; n++) PATH.push(add3(PATH[n], STEPS[n % 3]));

const along = t => { const m = ((t % PERIOD) + PERIOD) % PERIOD; return m <= LAST ? m : PERIOD - m; };
const tiltAt = u => (Math.PI / 3) * ease(u - 3);
const walked = u => clamp((u - 1) * 3, 0, 3 * LAPS);                     // steps taken, as a real number
const reading = { now: 1, want: 1 };                                    // +1 climbs toward the viewer; -1 reads the depth the other way

function place(p, u, r = reading.now) {                                 // a lattice point to Stage space
  const x = dot3(E1, p), y = dot3(E2, p), z = (dot3(E3, p) - LAPS * S3 / 2) * r, f = tiltAt(u), cf = Math.cos(f), sf = Math.sin(f);
  return [SCALE * x, SCALE * (y * cf + z * sf), SCALE * (z * cf - y * sf)];
}
function walker(u) {
  const w = walked(u), n = Math.min(3 * LAPS - 1, Math.floor(w));
  return lerp3(PATH[n], PATH[n + 1], ease(w - n));
}

function drawEndlessStair(a) {
  const u = along(a.t);
  if (Math.abs(reading.want - reading.now) > 1e-3) reading.now += (reading.want - reading.now) * 0.16; else reading.now = reading.want;
  const tone = a.flag('color');

  // the cubes: the first grows out of the point; each later one grows as the walker starts its turn through it.
  // seen end on they are drawn on the same lines
  for (let lap = 0; lap < LAPS; lap++) {
    const base = [lap, lap, lap], start = lap === 0 ? 0 : lap + 1;
    for (const [p, q] of EDGES) {
      const g = ease((u - start) * 3 - (level(q) - 1)); if (g <= 0) continue;
      a.line(place(add3(base, p), u), place(add3(base, lerp3(p, q, g)), u), gray(lap === 0 ? 0.62 : 0.46), 1.0);
    }
  }
  // the line of sight: always there; end on it is the point
  a.line(place([0, 0, 0], u), place([LAPS, LAPS, LAPS], u), gray(0.9), 1.6);
  a.dot(place([0, 0, 0], u), 3.2, null, true);

  // the stair: each step grows from where the last one ended
  const w = walked(u);
  for (let n = 0; n < 3 * LAPS; n++) {
    const g = ease(w - n); if (g <= 0) continue;
    a.line(place(PATH[n], u), place(lerp3(PATH[n], PATH[n + 1], g), u), tone ? gold : null, 2.6);
  }
  // a storey is marked where a whole turn ends
  const tilted = tiltAt(u) > 1.02;
  for (let lap = 1; lap <= LAPS; lap++) {
    const g = ease(w - 3 * lap + 1); if (g <= 0) continue;
    const p = place([lap, lap, lap], u);
    a.dot(p, 4.4 * g, tone ? jade : null, true);
    if (tilted) a.label([p[0] + 0.1, p[1], p[2]], String(lap));
  }
  if (tilted) { const p = place([0, 0, 0], u); a.label([p[0] + 0.1, p[1], p[2]], '0'); }
  if (u > 1) a.dot(place(walker(u), u), 6.2, tone ? ivory : null, true);

  const n = clamp(Math.ceil(u - 1e-6), 0, LAST), steps = Math.round(w - 0.5 + 1e-9 < 0 ? 0 : Math.floor(w + 1e-9));
  const onPage = ['home', 'one step from home', 'two steps from home'][steps % 3];
  a.caption('Endless stair · ' + (n + 1) + ' of ' + (LAST + 1) + ' · ' + CAPTIONS[n]);
  if (u > 1) a.caption('steps ' + steps + ' · on the page: ' + onPage + ' · whole turns: ' + Math.floor(steps / 3)
    + (reading.want < 0 ? ' · read the other way: descending' : '') + (n === LAST ? ' · click to read the depth the other way' : ''));
}

export const GRP_ILLUSION = 'Illusions · One figure, many readings';

export const studies = [{
  id: 'endless-stair-hidden-carry',
  title: 'Endless stair · The carry hidden on the line of sight',
  group: GRP_ILLUSION,
  period: PERIOD,
  previewTurn: 4,
  turnMs: 2100,
  day: 11,
  style: '3d',
  source: 'Geometry of Nothing · the endless illusion (illusions.py F4, G4, Q5) · Necker (1832) · Schröder (1858) · Penrose & Penrose (1958)',
  sourceUrl: 'https://github.com/jdc4444/geometry-of-nothing/tree/main/archive/endless-illusion',
  details: 'One figure, unfolded in the order it is made, four turns out and four back with no cut. A cube seen down its long diagonal is a hexagon in six triangles; its near corner and its far corner fall on one point. A walker takes a step along x, a step along y, a step along z, and on the page is home again; it can go round for ever, and the page shows nothing new. Tilt, and the walker was never home: each whole turn climbed one storey along the line of sight, and the cubes it climbed through stand corner to corner behind the one hexagon. The page keeps the place, the step within the turn, and hides the count of whole turns: the carry. One whole turn counts as one. Click to read the depth the other way, through the flat page: the same drawing descends. The six lines of the word are the count of whole turns and the place within the turn.',
  wordAt: turn => { const s = Math.floor(walked(along(turn)) + 1e-9); return Math.floor(s / 3).toString(2).padStart(3, '0') + (s % 3).toString(2).padStart(3, '0'); },
  activeMotion: () => Math.abs(reading.want - reading.now) > 1e-3,
  onClick() { reading.want = -reading.want; return true; },
  draw: drawEndlessStair,
}];

// for checks outside the browser
export const _internals = { place, along, tiltAt, walked, walker, PATH, CORNERS, E1, E2, E3, PERIOD, LAST, LAPS, SCALE };
