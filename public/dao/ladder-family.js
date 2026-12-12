import {glyphLadder, glyphPicture, glyphDreidel, glyphSator, glyphWordcel} from './glyph-ladder.js';
import {studies as gamesA} from './games-a.js';
import {studies as gamesB} from './games-b.js';
import {studies as gamesC} from './games-c.js';
import {studies as gamesD} from './games-d.js';
import {studies as gamesE} from './games-e.js';
import {studies as gamesF} from './games-f.js';
// Game figures drawn from zero. The ones listed here were named from the picture alone by readers who were given no captions.
const shownGames = {
  "glyph-to-jan-ken": "An alt of “From zero to a neural network”. It follows the ladder to the triangle, puts one throw at each corner and one beating arrow on each side, then plays three rounds: both hands shake for three beats and reveal together. Rock beats scissors, scissors beats paper, paper beats rock; the same throw draws. Three rounds is this figure’s choice. The hands are drawn as a palm with one stroke for each finger.",
  "glyph-to-sansukumi": "An alt of “From zero to a neural network”. The triangle is used three times over for three older hand games with the same three-way rule. Mushi-ken: frog beats slug, slug beats snake, snake beats frog. Kitsune-ken: fox beats headman, headman beats hunter, hunter beats fox. Tora-ken: mother beats warrior, warrior beats tiger, tiger beats mother. One round of each is played. The gestures themselves are not drawn.",
  "glyph-to-tic-tac-toe": "An alt of “From zero to a neural network”. It follows the ladder to the clean square, rules it into nine cells, and plays one game: two players take turns placing a mark, and the first line of three wins. Then the eight possible lines are counted one at a time.",
  "glyph-to-cubic-tic-tac-toe": "An alt of “From zero to a neural network”. It follows the ladder to the cube and sets 27 places in it. A short game ends on a line through the cube’s middle, and then all 49 straight lines of three are counted: 27 along the axes, 18 slanting across a face or a layer, 4 through the centre from corner to corner.",
  "glyph-to-lo-shu": "An alt of “From zero to a neural network”. It follows the ladder to the clean square and rules it into nine cells. The numbers 1 to 9 are set once each, and every row, every column and both diagonals add to 15: the same eight lines as tic-tac-toe, checked by their sums.",
  "glyph-to-chess": "An alt of “From zero to a neural network”. It follows the ladder to the clean square, rules it eight by eight, sets the thirty-two pieces one kind at a time, and plays the four-move game called Scholar’s Mate: 1 e4 e5 2 Bc4 Nc6 3 Qh5 Nf6 4 Qxf7. Each piece is a small mark of strokes and dots.",
  "glyph-to-life": "An alt of “From zero to a neural network”. It follows the ladder to the clean square and rules a grid. Every cell looks at its eight neighbours, and all cells change at once: a live cell stays on two or three live neighbours, an empty cell comes alive on exactly three. Shown: one cell’s eight neighbours, a blinker for two generations, a glider for four.",
  "glyph-to-seed-counting": "An alt of “From zero to a neural network”. It follows the ladder to the stroke and lays four pits along it. A heap of eleven seeds starts in the lowest pit. Any two seeds in one pit are exchanged for one seed in the next pit up, until every pit holds one seed or none. The pits then read 1011, which is eleven in binary. Eleven is this figure’s choice.",
  "glyph-to-tchoukaillon": "An alt of “From zero to a neural network”. It follows the ladder to the stroke and lays a store and six numbered pits along it. One player sows: choose a pit holding exactly as many seeds as its distance from the store, and drop one seed in each pit on the way; the last seed must land in the store. The game is won when every pit is empty. The starting board for six seeds was found by search.",
  "glyph-to-hanoi": "An alt of “From zero to a neural network”. It follows the ladder to the triangle, whose three corners become three pegs. Three disks start on one peg, smallest on top. One top disk moves at a time, onto an empty peg or a larger disk. The whole stack crosses in seven moves, the fewest possible for three disks.",
  "glyph-to-river-crossing": "An alt of “From zero to a neural network”. It follows the ladder to the stroke, which becomes the river. A ferryman, a wolf, a goat and a cabbage start on one bank; the boat carries the ferryman and at most one other; the wolf may not be left with the goat, nor the goat with the cabbage. All four are across in seven crossings.",
  "glyph-to-stag-hunt": "An alt of “From zero to a neural network”. It follows the ladder to the clean square, whose four cells hold the four outcomes for two hunters. Hunting stag pays 4 only if the other hunts stag too, and 0 otherwise; hunting hare pays 3 whatever the other does. If the other hunts stag three times in four, the two choices pay the same: 12 and 12 over four tries. The payoffs are the project’s own numbers.",
  "glyph-to-signaling-urns": "An alt of “From zero to a neural network”. It follows the ladder to the stroke. A hidden thing is drawn; the speaker draws a signal from that thing’s urn; the listener draws a guess from that signal’s urn. When the guess is the thing, one ball is added to each urn that was used, so that pairing becomes more likely. Two things, two signals, one ball of each kind to start and six fixed rounds are this figure’s choices.",
  "glyph-to-hopscotch": "An alt of “From zero to a neural network”. The ladder’s square shrinks to a key while a court of eight numbered squares grows, with home at the far end. A marker is tossed onto square 3. The player hops out square by square, skipping the marked one, turns in home, hops back and picks the marker up. The body is a walking figure reduced to its joints and bones.",
  "glyph-to-maypole": "An alt of “From zero to a neural network”. The ladder’s upright stroke is the pole. Four dancers each hold the end of a ribbon; two go one way round and two the other, passing alternately inside and outside, and the ribbons are woven down the pole. Eight passes are shown. The bodies are walking figures reduced to joints and bones.",
  "glyph-to-octave-fold": "An alt of “From zero to a neural network”. It starts from the ladder’s empty ring. The seven degrees Do Re Mi Fa Sol La Ti are set round it, and the eighth, the upper Do, lands on the first one’s place, one ring further out. Doubling a note’s frequency takes it once round to the same place: the degree stays and the octave count goes up by one. Turning the ring of letter names changes the letter under a degree without moving the degree. Shown in C major from C = 261.63 Hz, equal temperament.",
  "glyph-to-five-keys": "An alt of “From zero to a neural network”. It follows the ladder to the stroke and stands five keys on it, worth 1, 2, 4, 8 and 16. Each key is up or down, and the keys count from 0 to 8, one count a turn. A raised key counts; in a carry the lower keys fall and the next key rises."
};
const game = (s) => ({day: 12, source: 'Futuro · games from zero', ...s, details: shownGames[s.id] || s.details, turnMs: s.turnMs || (typeof s.turnDuration === 'number' ? s.turnDuration : 2600), turnDuration: typeof s.turnDuration === 'function' ? s.turnDuration : undefined});
// Seventeen more, finished later: these carry their own public notes.
const finishedGames = new Set(["glyph-to-hon-ken", "glyph-to-cats-cradle", "glyph-to-shoushiling", "glyph-to-slate-tick-tack", "glyph-to-go", "glyph-to-omweso", "glyph-to-three-pebbles", "glyph-to-matching-pennies", "glyph-to-prisoners-dilemma", "glyph-to-next-letter", "glyph-to-coin-cast", "glyph-to-ring-game", "glyph-to-hide-and-seek", "glyph-to-pythian-games", "glyph-to-handoff", "glyph-to-note-trials", "glyph-to-always-blue", "glyph-to-two-dancers"]);
const games = [...gamesA, ...gamesB, ...gamesC, ...gamesD, ...gamesE, ...gamesF].filter((s) => shownGames[s.id] || finishedGames.has(s.id)).map(game);

// Native 3D Stage studies for Jacob’s Ladder, calculus & Regge domes,
// Connes’s spectral triple, Ankh/Rosary carry loops, Wampum belts, and Inca Khipu & Yupana.
const tau = 2 * Math.PI, origin = [0, 0, 0];
const blue = '#518bdc', gold = '#d89a43', gray = '#82919d';
const violet = '#9673d4', jade = '#58a882', coral = '#d46a6a', ivory = '#f4f5f1';
const cyan = '#38bdf8', pink = '#e879a8', indigo = '#818cf8';
const quiet = 'rgba(127,127,127,.24)', ghost = 'rgba(127,127,127,.11)';

const seq = n => Array.from({ length: n }, (_, i) => i);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (p, s) => [p[0] * s, p[1] * s, p[2] * s];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const unit = p => mul(p, 1 / (Math.hypot(p[0], p[1], p[2]) || 1));
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rotY = (p, ang) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
};
const rotZ = (p, ang) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};

const axes = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const cube = seq(8).map(i => [1, 2, 4].map(mask => (i & mask ? 1 : -1)));
const even = [0, 3, 5, 6], odd = [1, 2, 4, 7];
const isEven = i => even.includes(i);

const frame = (a, period) => ((a.turn % period) + period) % period;
const rgb = (a, c) => (a.flag('color') ? c : null);
const caption = (a, text) => { if (a.flag('labels')) a.caption(text); };

function lines(a, pts, loop = false, color = null, width = 1) {
  if (!a.flag('edges') || pts.length < 2) return;
  const col = rgb(a, color);
  for (let i = 1; i < pts.length; i++) a.line(pts[i - 1], pts[i], col, width);
  if (loop && pts.length > 2) a.line(pts.at(-1), pts[0], col, width);
}

function quad(a, p0, p1, p2, p3, faceCol = null, edgeCol = null, width = 0.8) {
  if (faceCol && a.flag('faces')) a.face([p0, p1, p2, p3], rgb(a, faceCol));
  if (edgeCol) lines(a, [p0, p1, p2, p3], true, edgeCol, width);
}

function box3D(a, ctr, half, faceCol = null, edgeCol = gray, width = 0.85) {
  const [hx, hy, hz] = half;
  const v = [
    [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz],
    [-hx, hy, -hz], [hx, hy, -hz], [hx, hy, hz], [-hx, hy, hz],
  ].map(p => add(ctr, p));
  if (faceCol && a.flag('faces')) {
    const fc = rgb(a, faceCol);
    a.face([v[4], v[5], v[6], v[7]], fc);
    a.face([v[0], v[1], v[5], v[4]], fc);
    a.face([v[1], v[2], v[6], v[5]], fc);
    a.face([v[2], v[3], v[7], v[6]], fc);
    a.face([v[3], v[0], v[4], v[7]], fc);
  }
  if (edgeCol && a.flag('edges')) {
    lines(a, [v[0], v[1], v[2], v[3]], true, edgeCol, width);
    lines(a, [v[4], v[5], v[6], v[7]], true, edgeCol, width);
    for (let i = 0; i < 4; i++) a.line(v[i], v[i + 4], rgb(a, edgeCol), width);
  }
}

function polygon3D(a, ctr, r, n, ang = 0, color = gray, plane = 1, width = 0.9) {
  const pts = seq(n).map(i => {
    const u = r * Math.cos(ang + (tau * i) / n), v = r * Math.sin(ang + (tau * i) / n);
    return add(ctr, plane === 0 ? [u, v, 0] : plane === 1 ? [u, 0, v] : [0, u, v]);
  });
  if (color) lines(a, pts, true, color, width);
  return pts;
}

function sphereWire(a, ctr, r, color = gray, segs = 32) {
  if (!a.flag('edges')) return;
  a.ring(ctr, r, rgb(a, color), 0.75);
  polygon3D(a, ctr, r, segs, 0, color, 1, 0.75);
  polygon3D(a, ctr, r, segs, 0, color, 2, 0.55);
}

function discTier3D(a, ctr, y0, y1, r0, r1, sides, faceCol = blue, edgeCol = gray, ang = 0) {
  const bot = seq(sides).map(i => {
    const th = ang + (tau * i) / sides;
    return add(ctr, [r0 * Math.cos(th), y0, r0 * Math.sin(th)]);
  });
  const top = seq(sides).map(i => {
    const th = ang + (tau * i) / sides;
    return add(ctr, [r1 * Math.cos(th), y1, r1 * Math.sin(th)]);
  });
  if (faceCol && a.flag('faces')) {
    const fc = rgb(a, faceCol);
    if (r1 > 1e-4) a.face(top, fc);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      a.face([bot[i], bot[j], top[j], top[i]], fc);
    }
  }
  if (edgeCol) {
    lines(a, top, true, edgeCol, 0.85);
    lines(a, bot, true, edgeCol, 0.65);
    const stride = Math.max(1, Math.floor(sides / 8));
    for (let i = 0; i < sides; i += stride) lines(a, [bot[i], top[i]], false, edgeCol, 0.65);
  }
}

// True 3D cylindrical bead / collar / knot tube oriented along `axisDir`
function tubeBead3D(a, ctr, axisDir, radius, halfLen, faceCol, edgeCol = null, segs = 8) {
  const t = unit(axisDir);
  const ref = Math.abs(t[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
  const n1 = unit(cross3(t, ref));
  const n2 = cross3(t, n1);
  const endA = add(ctr, mul(t, -halfLen)), endB = add(ctr, mul(t, halfLen));
  const ringA = [], ringB = [];
  for (let i = 0; i < segs; i++) {
    const th = (tau * i) / segs;
    const radial = add(mul(n1, Math.cos(th) * radius), mul(n2, Math.sin(th) * radius));
    ringA.push(add(endA, radial));
    ringB.push(add(endB, radial));
  }
  if (faceCol && a.flag('faces')) {
    const fc = rgb(a, faceCol);
    for (let i = 0; i < segs; i++) {
      const j = (i + 1) % segs;
      a.face([ringA[i], ringA[j], ringB[j], ringB[i]], fc);
    }
    a.face(ringB, fc);
  }
  const ec = edgeCol || faceCol;
  if (ec && a.flag('edges')) {
    lines(a, ringA, true, ec, 0.85);
    lines(a, ringB, true, ec, 0.85);
    for (let i = 0; i < segs; i += 2) a.line(ringA[i], ringB[i], rgb(a, ec), 0.75);
  }
}

function parityCell3D(a, ctr, scale, opts = {}) {
  const pts = cube.map(c => add(ctr, mul(c, scale)));
  if (opts.cubeEdges !== false) {
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < i; j++) {
        if (a.hamming(i, j) === 1) lines(a, [pts[j], pts[i]], false, opts.cubeColor || quiet, 0.7);
      }
    }
  }
  for (const [gIdx, grp] of [even, odd].entries()) {
    const col = gIdx === 0 ? (opts.evenColor || blue) : (opts.oddColor || gold);
    const v = grp.map(i => pts[i]);
    if (opts.tetEdges !== false) {
      for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) lines(a, [v[j], v[i]], false, col, 1.15);
    }
    if (opts.faces && a.flag('faces')) {
      for (let j = 0; j < 4; j++) a.face(v.filter((_, k) => k !== j), rgb(a, col));
    }
  }
  if (opts.dots !== false) {
    pts.forEach((p, i) => {
      const col = isEven(i) ? (opts.evenColor || blue) : (opts.oddColor || gold);
      const act = opts.active === i;
      a.dot(p, act ? 4.8 : (opts.dotSize || 2.8), rgb(a, col), opts.lit ? opts.lit(i) : true);
    });
  }
  return pts;
}

function flammWell3D(a, ctr, rMax, depth, yBase, rings = 6, spokes = 16, col = gray) {
  const rMin = rMax * 0.16;
  const wellY = r => yBase - depth * Math.sqrt(Math.max(0, rMax / Math.max(r, rMin) - 0.95)) * 0.48;
  for (let k = 0; k <= rings; k++) {
    const r = rMin + ((rMax - rMin) * k) / rings;
    const y = wellY(r);
    polygon3D(a, [ctr[0], y, ctr[2]], r, 32, 0, k === rings ? col : quiet, 1, 0.75);
  }
  for (let s = 0; s < spokes; s++) {
    const th = (tau * s) / spokes;
    const pts = seq(rings + 1).map(k => {
      const r = rMin + ((rMax - rMin) * k) / rings;
      return [ctr[0] + r * Math.cos(th), wellY(r), ctr[2] + r * Math.sin(th)];
    });
    lines(a, pts, false, s % 4 === 0 ? col : quiet, 0.7);
  }
  return wellY;
}

function ziggurat3D(a, ctr, yBase, height, rBase, rTop, tiers = 7, faceCol = gold, edgeCol = gray) {
  const dh = height / tiers;
  for (let k = 0; k < tiers; k++) {
    const u0 = k / tiers, u1 = (k + 0.88) / tiers;
    const hw = rBase + (rTop - rBase) * u0;
    const yc = yBase + (u0 + u1) * 0.5 * height;
    box3D(a, [ctr[0], yc, ctr[2]], [hw, dh * 0.46, hw], faceCol, edgeCol, 0.8);
  }
}

// Precompute integer shells for nearest-neighbor pathseeker (exact whole numbers in Z^3)
const pathShells = [0, 1, 3, 9, 41, 81, 225].map(m => {
  const lim = Math.floor(Math.sqrt(m)), v = [];
  for (let x = -lim; x <= lim; x++) {
    for (let y = -lim; y <= lim; y++) {
      for (let z = -lim; z <= lim; z++) if (x * x + y * y + z * z === m) v.push([x, y, z]);
    }
  }
  let curr = v.reduce((best, p, i) => (p[0] > v[best][0] ? i : best), 0);
  const path = [];
  while (v.length) {
    const p = v.splice(curr, 1)[0];
    path.push(p);
    let best = Infinity;
    curr = 0;
    v.forEach((q, i) => {
      const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
      if (d < best) { best = d; curr = i; }
    });
  }
  return { m, r: Math.sqrt(m), path };
});

// ============================================================================
// GROUP 1 · LADDERS AND RETURNING PATHS
// ============================================================================

// Precomputed deterministic 4-quadrant earthly dust for Jacob's Stairway
const jacobDust = seq(36).map(i => {
  const th = i * 2.399963, r = 0.18 + 0.78 * Math.sqrt((i + 0.5) / 36);
  return [r * Math.cos(th), r * Math.sin(th), r];
});

function shuvLoop3D(a, yBase, sc, progU, active = true, showLabel = false) {
  // Closed returning loop passing directly through Origin Stone (0, yBase, 0) -> northeast (Haran) -> home!
  const lCx = 0.44 * sc, lCz = -0.34 * sc;
  const lR = Math.hypot(lCx, lCz), startA = Math.atan2(-lCz, -lCx);
  const col = active ? jade : ghost;
  const loopPts = seq(49).map(i => {
    const f = i / 48, ang = startA + f * tau;
    return [lCx + lR * Math.cos(ang), yBase + 0.13 * sc * Math.sin(f * Math.PI), lCz + lR * Math.sin(ang)];
  });
  lines(a, loopPts, false, col, active ? 2.2 : 0.7);
  const fNow = (progU * 0.28) % 1, aNow = startA + fNow * tau;
  const tPos = [lCx + lR * Math.cos(aNow), yBase + 0.13 * sc * Math.sin(fNow * Math.PI), lCz + lR * Math.sin(aNow)];
  a.dot(tPos, active ? 4.3 : 2.0, rgb(a, col), active);
  if (showLabel && active) a.label([lCx * 2.08, yBase + 0.15 * sc, lCz * 2.08], 'Return (shuv)');
}

function jacobsStairway(a) {
  const n = frame(a, 56), u = n + a.phase;
  // Turns 0..27: Complete Stage 5 monument (Ziggurat + W/E/N/S + Dome/Dust + Returning shuv loop)!
  // Turns 28..55: Step-by-step build Stages 1 -> 5
  const stage = n < 28 ? 5 : Math.min(5, 1 + Math.floor((n - 28) / 6));
  const sc = 0.68, y0 = -0.38, h = 0.96 * sc, tiers = 7;

  // Ground horizon ring
  polygon3D(a, [0, y0, 0], sc, 48, 0, quiet, 1, 0.8);

  // Stage 4+: Overarching Dome of Heaven meridian arches & pulsing Dust of the Earth
  if (stage >= 4) {
    for (const ang of [0, Math.PI / 2]) {
      const arch = seq(33).map(i => {
        const th = (i / 32) * Math.PI;
        return [sc * Math.cos(th) * Math.cos(ang), y0 + sc * Math.sin(th), sc * Math.cos(th) * Math.sin(ang)];
      });
      lines(a, arch, false, quiet, 0.9);
    }
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(u * 0.25));
    jacobDust.forEach(([dx, dz, dr]) => {
      a.dot([dx * sc, y0, dz * sc], 1.7, rgb(a, dr <= pulse ? ivory : gray), dr <= pulse);
    });
  }

  // Stage 3+: West <-> East (blue) & North <-> South (jade) cardinal cross
  if (stage >= 3) {
    const arm = 1.08 * sc;
    lines(a, [[-arm, y0, 0], [arm, y0, 0]], false, blue, 2.2);
    lines(a, [[0, y0, -arm], [0, y0, arm]], false, jade, 2.2);
    if (a.flag('labels')) {
      a.label([-arm - 0.10, y0, 0], 'West');
      a.label([arm + 0.10, y0, 0], 'East');
      a.label([0, y0, -arm - 0.09], 'North');
      a.label([0, y0, arm + 0.09], 'South');
    }
  } else {
    // 1D Beersheba -> Haran road before the 4-way cross opens
    lines(a, [[-0.82 * sc, y0, 0.34 * sc], [0.82 * sc, y0, -0.34 * sc]], false, quiet, 1.1);
  }

  // Stage 2+: 7-Tier Stepped Square Ziggurat (sullām) + Front Staircase + Up/Down Messengers
  if (stage >= 2) {
    for (let k = 0; k < tiers; k++) {
      const f0 = k / tiers, f1 = (k + 1) / tiers;
      const hw = 0.42 * sc * (1 - k / (tiers + 0.6));
      const yc = y0 + (f0 + f1) * 0.5 * h;
      box3D(a, [0, yc, 0], [hw, (h / tiers) * 0.48, hw], gold, gold, 1.05);
    }
    const ramp = [];
    for (let k = 0; k < tiers; k++) {
      const yA = y0 + (k / tiers) * h, yB = y0 + ((k + 1) / tiers) * h;
      const hw0 = 0.42 * sc * (1 - k / (tiers + 0.6)), hw1 = 0.42 * sc * (1 - (k + 1) / (tiers + 0.6));
      ramp.push([0, yA, hw0], [0, yB, hw0], [0, yB, hw1]);
    }
    lines(a, ramp, false, ivory, 1.9);
    lines(a, [[0, y0, 0], [0, y0 + 1.08 * sc, 0]], false, gold, 2.6);
    a.dot([0, y0 + 1.08 * sc, 0], 4.8, rgb(a, gold));
    if (a.flag('labels')) a.label([0, y0 + 1.18 * sc, 0], 'Gate of Heaven');

    for (let m = 0; m < 2; m++) {
      const upStep = Math.floor(((u * 0.09 + m * 0.5) % 1) * tiers) / tiers;
      const dnStep = Math.floor((1 - ((u * 0.09 + m * 0.5 + 0.25) % 1)) * tiers) / tiers;
      a.dot([-0.06 * sc, y0 + (upStep + 0.05) * h, 0.06 * sc], 3.8, rgb(a, blue));
      a.dot([0.06 * sc, y0 + (dnStep + 0.05) * h, -0.06 * sc], 3.8, rgb(a, violet));
    }
  }

  // Stage 5: Returning Covenant Loop (shuv — leaving Origin Stone to Haran and closing home to (0,0,0))
  if (stage >= 5) shuvLoop3D(a, y0, sc, u * 0.32, true, a.flag('labels'));

  // Stage 1+: Origin Stone at (0, 0, 0) — Ha-Maqom
  box3D(a, [0, y0, 0], [0.05 * sc, 0.038 * sc, 0.05 * sc], ivory, gold, 1.6);

  const stageCaps = [
    '',
    '1 · Foundation stone set at zero along a single road',
    '2 · Seven-tier stepped sullām with messengers rising and descending',
    '3 · West–East and North–South axes open at right angles',
    '4 · Overarching dome above and dust spreading across four quarters',
    'Genesis 28:10–17 · Seven-tier sullām, four-way cross, dust of the earth, and returning shuv loop to zero',
  ];
  caption(a, stageCaps[stage]);
}

function diotimaLadder(a) {
  const n = frame(a, 36), stage = Math.min(5, Math.floor(n / 6));
  const climb = (n + a.phase) / 6;
  const spine = [];
  for (let k = 0; k < 6; k++) {
    const y = -0.62 + k * 0.23, ang = k * 0.42 - 0.9;
    const ctr = [0.22 * Math.cos(ang), y, 0.22 * Math.sin(ang)];
    spine.push(ctr);
    const active = k <= stage, focus = k === stage;
    const col = focus ? gold : active ? blue : quiet;
    box3D(a, [ctr[0], y - 0.035, ctr[2]], [0.17 - k * 0.012, 0.018, 0.17 - k * 0.012], active ? quiet : null, col, 0.8);

    if (k === 0) a.dot([ctr[0], y + 0.03, ctr[2]], focus ? 4.8 : 3.2, rgb(a, col), active);
    else if (k === 1) {
      const p1 = add(ctr, [-0.09, 0.03, 0]), p2 = add(ctr, [0.09, 0.03, 0]);
      lines(a, [p1, p2], false, col, 1.2);
      a.dot(p1, 3.2, rgb(a, col), active); a.dot(p2, 3.2, rgb(a, col), active);
    } else if (k === 2) {
      const pts = polygon3D(a, add(ctr, [0, 0.03, 0]), 0.11, 8, a.t * 0.04, col, 1);
      pts.forEach(p => a.dot(p, 2.1, rgb(a, col), active));
    } else if (k === 3) {
      const oc = axes.map(v => add(ctr, add([0, 0.05, 0], mul(v, 0.09))));
      for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) if ((i >> 1) !== (j >> 1)) lines(a, [oc[i], oc[j]], false, col, 0.85);
    } else if (k === 4) {
      parityCell3D(a, add(ctr, [0, 0.06, 0]), 0.065, { cubeEdges: false, dots: false, evenColor: col, oddColor: active ? gold : quiet });
    } else {
      const crown = [0, y + 0.13, 0];
      sphereWire(a, crown, 0.16, focus ? gold : col, 28);
      a.dot(crown, focus ? 5.2 : 3.4, rgb(a, gold), active);
    }
  }
  lines(a, spine, false, gray, 1.1);
  const idx = Math.min(4, Math.floor(Math.min(5, climb)));
  const head = mix(spine[idx], spine[Math.min(5, idx + 1)], Math.min(1, climb - idx));
  a.dot(head, 4.2, rgb(a, gold));

  const titles = [
    '1 · One body',
    '2 · Two bodies sharing one form',
    '3 · What holds across all bodies',
    '4 · Practices and laws',
    '5 · The invariant sciences (mathēmata)',
    '6 · One form, unchanged from every sightline',
  ];
  caption(a, 'Symposium 211a–e · ' + titles[stage]);
}

function pathseekerOriginal(a) {
  const n = frame(a, 64), k = Math.floor(n / 8), phase = (n % 8 + a.phase) / 8;
  const activeShell = pathShells[Math.min(k, 6)];
  const sc = 0.88 / (a.flag('camera') ? Math.max(1.2, activeShell.r) : 15);
  for (let i = 0; i < 6; i += 2) lines(a, [mul(axes[i], 0.88), mul(axes[i + 1], 0.88)], false, quiet, 0.7);
  if (k < 7 && activeShell.r > 0) sphereWire(a, origin, activeShell.r * sc, quiet, 28);

  for (let j = 0; j <= Math.min(k, 6); j++) {
    const sh = pathShells[j];
    const lim = k === j ? Math.min(sh.path.length, 1 + Math.floor(phase * sh.path.length)) : sh.path.length;
    const pts = sh.path.map(p => {
      const v = mul(p, sc * (k === 7 ? 1 - phase : 1));
      return k === 7 ? rotY(v, phase * tau) : v;
    });
    pts.forEach((p, i) => a.dot(p, j === k && i === lim - 1 ? 4.4 : 1.75, rgb(a, i < lim ? (j === k ? gold : blue) : gray), i < lim));
    if (a.flag('trails') && (j === k || k === 7)) lines(a, pts.slice(0, lim), lim === pts.length && sh.m > 0, j === k ? gold : blue, 1.15);
  }
  a.dot(origin, k === 7 ? 4 + 3 * phase : 2.6, rgb(a, gold), true);
  caption(a, k === 7
    ? 'All seven integer shells fold back into the origin'
    : 'Whole-number shell x² + y² + z² = ' + activeShell.m + ' · ' + activeShell.path.length + ' points');
}

function teardropLocal(u, len, halfW, zBow = 0) {
  const th = u * tau, s = (1 - Math.cos(th)) * 0.5;
  return [len * Math.pow(s, 0.78), halfW * Math.sin(th) * Math.pow(s, 0.32), zBow * Math.sin(u * Math.PI)];
}

function draw3DAnkh(a, ctr, scale, col = gold) {
  const N = 24, segs = 6, rTube = 0.030 * scale;
  const spine = seq(N + 1).map(i => {
    const loc = teardropLocal(i / N, 0.56 * scale, 0.25 * scale, 0);
    return add(ctr, [-loc[1], loc[0], 0]);
  });
  // Continuous swept 3D tubular teardrop loop
  const rings = spine.map((pt, i) => {
    const prev = spine[Math.max(0, i - 1)], next = spine[Math.min(N, i + 1)];
    const t = unit(sub(next, prev));
    const n1 = [0, 0, 1];
    const n2 = unit(cross3(n1, t));
    return seq(segs).map(k => {
      const th = (tau * k) / segs;
      return add(pt, add(mul(n2, Math.cos(th) * rTube), mul(n1, Math.sin(th) * rTube)));
    });
  });
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < segs; k++) {
      const kn = (k + 1) % segs;
      if (a.flag('faces')) a.face([rings[i][k], rings[i][kn], rings[i + 1][kn], rings[i + 1][k]], rgb(a, col));
    }
    if (i % 2 === 0) lines(a, rings[i], true, col, 0.7);
  }
  for (let k = 0; k < segs; k += 2) lines(a, rings.map(r => r[k]), false, col, 0.85);

  // Continuous flaring horizontal arms & vertical shaft + ivory tied cord collar
  tubeBead3D(a, add(ctr, [-0.17 * scale, 0, 0]), [1, 0, 0], 0.028 * scale, 0.14 * scale, col, col, 6);
  tubeBead3D(a, add(ctr, [0.17 * scale, 0, 0]), [1, 0, 0], 0.028 * scale, 0.14 * scale, col, col, 6);
  tubeBead3D(a, add(ctr, [0, -0.28 * scale, 0]), [0, 1, 0], 0.031 * scale, 0.25 * scale, col, col, 6);
  tubeBead3D(a, ctr, [0, 1, 0], 0.054 * scale, 0.042 * scale, ivory, ivory, 8);
}

function draw3DRosary(a, ctr, rotAng, scale, activeBead) {
  const loopN = 55;
  const xfrm = p => add(ctr, rotZ(p, rotAng));
  const pts = seq(loopN).map(k => xfrm(teardropLocal(k / loopN, 0.56 * scale, 0.27 * scale, 0.06 * scale)));
  lines(a, pts, true, gray, 1.1);

  const stemEnd = xfrm([-0.48 * scale, 0, 0]);
  lines(a, [pts[0], stemEnd], false, gray, 1.2);
  [0.18, 0.34, 0.48, 0.62, 0.78].forEach((f, idx) => {
    const bp = xfrm([-0.48 * scale * f, 0, 0]);
    const big = idx === 0 || idx === 4;
    a.dot(bp, big ? 3.5 : 2.1, rgb(a, big ? gold : gray), true);
  });
  // 3D + Cross at tip of pendant stem
  const c0 = xfrm([-0.54 * scale, 0, 0]);
  lines(a, [xfrm([-0.46 * scale, 0, 0]), xfrm([-0.63 * scale, 0, 0])], false, gold, 2.2);
  lines(a, [xfrm([-0.54 * scale, -0.075 * scale, 0]), xfrm([-0.54 * scale, 0.075 * scale, 0])], false, gold, 2.2);
  a.dot(c0, 2.4, rgb(a, gold));

  pts.forEach((p, k) => {
    const hub = k === 0, pater = k > 0 && k % 11 === 0, now = k === activeBead;
    const col = hub ? blue : pater ? gold : now ? jade : (k <= activeBead ? blue : gray);
    a.dot(p, hub ? 5.2 : pater ? (now ? 5.2 : 3.9) : (now ? 4.2 : 2.1), rgb(a, col), k <= activeBead || hub || pater);
  });
}

function ankhCarryLoop(a) {
  const n = frame(a, 60), u = n + a.phase;
  if (n < 20) {
    const frac = Math.min(1, u / 16);
    const ang = frac * (Math.PI / 2);
    const bead = Math.floor((u * 3) % 55);
    draw3DRosary(a, [0, -0.04, 0], ang, 1.05, bead);
    caption(a, 'Decade carry loop turned ' + Math.round(frac * 90) + '° upright');
  } else if (n < 40) {
    const bead = Math.floor((u * 3) % 55);
    draw3DRosary(a, [-0.42, -0.02, 0], Math.PI / 2, 0.92, bead);
    draw3DAnkh(a, [0.42, -0.02, 0], 0.92, gold);
    if (a.flag('trails')) {
      lines(a, [[-0.42, 0.49, 0], [0.42, 0.49, 0]], false, quiet, 0.9);
      lines(a, [[-0.42, -0.02, 0], [0.42, -0.02, 0]], false, quiet, 0.9);
    }
    caption(a, 'Fifty-five-bead carry loop beside the tied cord of the Ankh');
  } else {
    const s = 0.5 - 0.5 * Math.cos(((u - 40) / 20) * tau);
    lines(a, [[-0.38, -0.05, 0], [0.38, -0.05, 0]], false, blue, 2.6);
    lines(a, [[0, -0.05, 0], [0, -0.62, 0]], false, jade, 2.6);
    polygon3D(a, [0, -0.05, 0], 0.12, 24, 0, quiet, 1, 0.8);
    for (const side of [-1, 1]) {
      const branch = seq(25).map(i => {
        const f = i / 24;
        const straight = [0, -0.05 + f * 0.58, 0];
        const loc = teardropLocal(side > 0 ? f * 0.5 : 1 - f * 0.5, 0.58, 0.26, side * 0.05 * Math.sin(f * Math.PI));
        const looped = [-loc[1], -0.05 + loc[0], loc[2]];
        return mix(straight, looped, s);
      });
      lines(a, branch, false, gold, 2.6);
    }
    a.dot([0, -0.05, 0], 5.2, rgb(a, ivory));
    caption(a, 'Open the upper ray of a cross into a returning loop and it forms ☥');
  }
}

function connectedDotsCircle(a) {
  const counts = [1, 2, 3, 4, 5, 6, 8, 12, 16, 24, 32, 48];
  const idx = Math.floor(frame(a, 36) / 3), count = counts[idx];
  const r = 0.62;
  a.dot(origin, 3.2, rgb(a, gold));
  if (count === 1) {
    a.dot(origin, 5.5, rgb(a, gold));
  } else {
    for (const [plane, col] of [[0, blue], [1, gold], [2, gray]]) {
      if (plane > 0 && idx < 4) continue;
      const pts = polygon3D(a, origin, r, count, 0, col, plane, plane === 0 ? 1.5 : 0.9);
      if (plane === 0 || count <= 16) pts.forEach(p => a.dot(p, count <= 8 ? 3.4 : 2.0, rgb(a, col)));
    }
  }
  caption(a, count === 1
    ? 'One point at zero before the first step'
    : count + ' corners per great circle · three perpendicular loops span the sphere');
}

function arrow3D(a, p1, p2, col, width = 1.8, headLen = 0.055) {
  lines(a, [p1, p2], false, col, width);
  const d = sub(p2, p1), len = Math.hypot(d[0], d[1], d[2]);
  if (len < 1e-4) return;
  const u = mul(d, 1 / len), hl = Math.min(headLen, len * 0.42);
  const ref = Math.abs(u[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0];
  const side = unit(cross3(u, ref));
  const base = sub(p2, mul(u, hl));
  const w1 = add(base, mul(side, hl * 0.52)), w2 = sub(base, mul(side, hl * 0.52));
  lines(a, [w1, p2, w2], false, col, width);
  if (a.flag('faces')) a.face([p2, w1, w2], rgb(a, col));
}

function pinchedMetricFloor3D(a, ctr, yBase, sc, active = true) {
  const col = active ? cyan : ghost;
  for (let g = -3; g <= 3; g++) {
    if (g === 0) continue;
    for (const swap of [false, true]) {
      const strip = seq(29).map(idx => {
        const s = idx - 14;
        const u = (s / 14) * 1.24, v = (g / 3) * 1.14;
        const x0 = swap ? v : u, z0 = swap ? u : v;
        const d2 = x0 * x0 + z0 * z0 + 0.32;
        const pinch = 1 - 0.20 / (d2 + 0.35);
        const dip = -0.15 / (d2 + 0.25);
        return [ctr[0] + x0 * pinch * sc, yBase + dip * sc, ctr[2] + z0 * pinch * sc];
      });
      lines(a, strip, false, col, active ? 0.95 : 0.55);
    }
  }
}

function splitLeibnizDome3D(a, yBase, R, active = true, showLabels = false) {
  const cLeft = active ? violet : ghost, cRight = active ? jade : ghost;
  const tiers = 6, halfSides = 5;

  // Left Hemisphere (x <= 0): 6-tier stepped 0/1 binary half-ziggurat (∆, ∑)
  for (let k = 0; k < tiers; k++) {
    const u0 = k / tiers, u1 = (k + 1) / tiers;
    const y0 = yBase + u0 * R, y1 = yBase + u1 * R;
    const rStep = R * Math.sqrt(Math.max(0, 1 - u0 * u0));
    const rNext = R * Math.sqrt(Math.max(0, 1 - u1 * u1));
    const shelf = seq(halfSides + 1).map(j => {
      const ang = Math.PI / 2 + (j / halfSides) * Math.PI;
      return [Math.cos(ang) * rStep, y1, Math.sin(ang) * rStep];
    });
    lines(a, shelf, false, cLeft, active ? 1.2 : 0.6);
    if (active && a.flag('faces')) {
      const inner = seq(halfSides + 1).map(j => {
        const ang = Math.PI / 2 + (j / halfSides) * Math.PI;
        return [Math.cos(ang) * rNext, y1, Math.sin(ang) * rNext];
      });
      for (let j = 0; j < halfSides; j++) a.face([shelf[j], shelf[j + 1], inner[j + 1], inner[j]], rgb(a, violet));
    }
    // Bold stepped z = 0 front staircase profile (-rStep, y0, 0) -> (-rStep, y1, 0) -> (-rNext, y1, 0)
    lines(a, [[-rStep, y0, 0], [-rStep, y1, 0], [-rNext, y1, 0]], false, cLeft, active ? 2.4 : 0.8);
  }

  // Right Hemisphere (x >= 0): Smooth symbolic calculus dome (dy/dx, ∂, ∫)
  for (const zLat of [0, 0.35, 0.70]) {
    const rLat = R * Math.sqrt(Math.max(0, 1 - zLat * zLat));
    const arc = seq(29).map(i => {
      const ang = -Math.PI / 2 + (i / 28) * Math.PI;
      return [Math.cos(ang) * rLat, yBase + zLat * R, Math.sin(ang) * rLat];
    });
    lines(a, arc, false, cRight, active ? (zLat === 0 ? 1.7 : 0.95) : 0.55);
  }
  for (const ang of [-Math.PI / 3, 0, Math.PI / 3]) {
    const mer = seq(25).map(i => {
      const th = (i / 24) * (Math.PI / 2);
      return [R * Math.cos(th) * Math.cos(ang), yBase + R * Math.sin(th), R * Math.cos(th) * Math.sin(ang)];
    });
    lines(a, mer, false, cRight, active ? (ang === 0 ? 2.5 : 0.9) : 0.55);
  }

  // Shaded ∫ meridian quadrant slice (z = 0, x >= 0)
  if (active && a.flag('faces')) {
    const ctr = [0, yBase, 0];
    for (let i = 0; i < 12; i++) {
      const t0 = (i / 12) * (Math.PI / 2), t1 = ((i + 1) / 12) * (Math.PI / 2);
      a.face([ctr, [R * Math.cos(t0), yBase + R * Math.sin(t0), 0], [R * Math.cos(t1), yBase + R * Math.sin(t1), 0]], rgb(a, jade));
    }
  }

  // Smooth ∂ (dy/dx) tangent vector at (0.6 R, yBase + 0.8 R, 0)
  const xT = 0.6 * R, yT = 0.8 * R, sl = -0.6 / 0.8, dxT = (0.22 * R) / Math.hypot(1, sl);
  const tMid = [xT, yBase + yT, 0];
  lines(a, [[xT - dxT, yBase + yT - sl * dxT, 0], [xT + dxT, yBase + yT + sl * dxT, 0]], false, active ? ivory : ghost, active ? 2.1 : 0.7);
  a.dot(tMid, active ? 3.8 : 2.0, rgb(a, cRight), active);

  if (showLabels && active) {
    a.label([-R * 0.98, yBase + 0.72 * R, 0], '0/1 · ∆ · ∑');
    a.label([xT + 0.26 * R, yBase + yT + 0.06 * R, 0], '∂ · ∫');
  }
}

function splitNewtonKeplerBelt3D(a, yBelt, aEll, eEll, flowAng, activeNewton = true, showKepler = false, activeKepler = true, showLabels = false) {
  const cEll = aEll * eEll, bEll = aEll * Math.sqrt(1 - eEll * eEll);
  const ellPt = E => [-cEll + aEll * Math.cos(E), yBelt, bEll * Math.sin(E)];
  const focusHub = [0, yBelt, 0];

  // Optional Kepler equal-area summed (∑) perihelion & aphelion sliver wedges around focus (0, yBelt, 0)
  if (showKepler) {
    const cKep = activeKepler ? pink : ghost;
    for (const M0 of [-0.24, Math.PI - 0.24]) {
      const SL = 7, wPts = [];
      for (let i = 0; i <= SL; i++) {
        const M = M0 + (i / SL) * 0.48;
        let E = M;
        for (let k = 0; k < 5; k++) E = M + eEll * Math.sin(E);
        wPts.push(ellPt(E));
      }
      if (activeKepler && a.flag('faces')) {
        for (let i = 0; i < SL; i++) a.face([focusHub, wPts[i], wPts[i + 1]], rgb(a, pink));
      }
      wPts.forEach(pt => lines(a, [focusHub, pt], false, cKep, activeKepler ? 0.95 : 0.5));
    }
  }

  const cOrb = activeNewton ? blue : (showKepler && activeKepler ? pink : ghost);
  const cTap = activeNewton ? coral : ghost;
  const nPoly = showKepler ? 6 : 5;
  const polyPts = seq(nPoly + 1).map(j => ellPt(Math.PI / 2 + (j / nPoly) * Math.PI));

  // Left Half (x <= 0): Principia discrete polygon chords + 2 equal-area radial triangles + 1/r² inward tap
  if (activeNewton && !showKepler && a.flag('faces')) {
    a.face([focusHub, polyPts[1], polyPts[2]], rgb(a, blue));
    a.face([focusHub, polyPts[2], polyPts[3]], rgb(a, coral));
  }
  lines(a, polyPts, false, cOrb, activeNewton ? 2.2 : 0.75);

  // Inertial ghost-coast extension Bc + inward 1/r² central tap arrow toward spine focus
  const v1 = polyPts[1], v2 = polyPts[2];
  const coast = add(v2, mul(sub(v2, v1), 0.55));
  if (activeNewton) lines(a, [v2, coast], false, quiet, 1.0);
  arrow3D(a, v2, mix(v2, focusHub, 0.38), cTap, activeNewton ? 2.1 : 0.7, 0.048);

  // Right Half (x >= 0): Smooth Fluxions arc (ẋ, ẏ flowing in flat external Time t)
  const rightArc = seq(37).map(i => ellPt(-Math.PI / 2 + (i / 36) * Math.PI));
  lines(a, rightArc, false, cOrb, activeNewton ? 2.3 : 0.75);

  // Moving planet transitioning live between Left polygonal chord-hops and Right smooth Fluxions flow
  const ang = ((flowAng % tau) + tau) % tau;
  let pos, vel;
  if (ang >= Math.PI / 2 && ang <= (3 * Math.PI) / 2) {
    const frac = (ang - Math.PI / 2) / Math.PI;
    const seg = Math.min(nPoly - 1, Math.floor(frac * nPoly));
    const subF = frac * nPoly - seg;
    pos = mix(polyPts[seg], polyPts[seg + 1], subF);
    vel = mul(unit(sub(polyPts[seg + 1], polyPts[seg])), 0.16);
  } else {
    pos = ellPt(ang);
    vel = mul(unit([-aEll * Math.sin(ang), 0, bEll * Math.cos(ang)]), 0.16);
  }
  if (activeNewton) arrow3D(a, pos, add(pos, vel), blue, 1.8, 0.042);
  a.dot(pos, activeNewton ? 4.3 : 2.2, rgb(a, activeNewton ? ivory : ghost), activeNewton);

  if (showLabels && activeNewton) {
    a.label(add(v2, [-0.10, 0.04, 0]), '1/r²');
  }
}

function einsteinHelixAndCone3D(a, ctr, yBase, yTop, sc, basePhi, active = true, showLabels = false) {
  const col = active ? cyan : ghost;
  const epsGR = 0.11, eOrb = 0.25, pOrb = 0.80 * sc;
  const rAt = ph => pOrb / (1 + eOrb * Math.cos((1 - epsGR) * ph));
  const spanPhi = Math.PI * 3.7, steps = 96;

  // Floor rosette projection (y = yBase) showing relativistic perihelion precession
  for (let i = 0; i < steps; i += 2) {
    const p0 = basePhi + (i / steps) * spanPhi, p1 = basePhi + ((i + 1) / steps) * spanPhi;
    const r0 = rAt(p0), r1 = rAt(p1);
    lines(a, [
      [ctr[0] + r0 * Math.cos(p0), yBase, ctr[2] + r0 * Math.sin(p0)],
      [ctr[0] + r1 * Math.cos(p1), yBase, ctr[2] + r1 * Math.sin(p1)],
    ], false, active ? quiet : ghost, 0.9);
  }

  // Force-free 3D + Time (ct↑) helical geodesic worldline rising around the spine
  const helix = seq(steps + 1).map(i => {
    const frac = i / steps, ph = basePhi + frac * spanPhi, rr = rAt(ph);
    return [ctr[0] + rr * Math.cos(ph), yBase + 0.03 + frac * (yTop - yBase - 0.03), ctr[2] + rr * Math.sin(ph)];
  });
  lines(a, helix, false, col, active ? 2.5 : 0.75);

  // Current 4D spacetime event + miniature 3D ds² = 0 future Light Cone at head of worldline
  const head = helix.at(-1);
  const cR = 0.072 * sc, cH = 0.088 * sc, rimY = head[1] + cH;
  const rimCol = active ? gold : ghost;
  polygon3D(a, [head[0], rimY, head[2]], cR, 18, 0, rimCol, 1, active ? 1.2 : 0.6);
  for (let k = 0; k < 4; k++) {
    const th = (tau * k) / 4;
    lines(a, [head, [head[0] + cR * Math.cos(th), rimY, head[2] + cR * Math.sin(th)]], false, rimCol, active ? 1.2 : 0.6);
  }
  a.dot(head, active ? 4.6 : 2.2, rgb(a, col), active);
  if (showLabels && active) a.label([head[0] + 0.14, rimY + 0.045, head[2]], 'ds² = 0');
}

function laddersSpine3D(a, yBase, yTop, sc, progU, active = true, withZiggurat = false, showLabels = false) {
  const col = active ? gold : ghost;
  // Base W–E and N–S cardinal cross (y = yBase)
  const arm = 1.20 * sc;
  lines(a, [[-arm, yBase, 0], [arm, yBase, 0]], false, active ? gold : ghost, active ? 1.4 : 0.6);
  lines(a, [[0, yBase, -arm], [0, yBase, arm]], false, active ? gold : ghost, active ? 1.4 : 0.6);

  // Optional inner 7-tier square Mesopotamian ziggurat + front stepped ramp inscribed inside the dome
  if (withZiggurat) {
    const zTiers = 7, zH = (yTop - yBase) * 0.86;
    for (let k = 0; k < zTiers; k++) {
      const f0 = k / zTiers, f1 = (k + 1) / zTiers;
      const hw = 0.54 * sc * (1 - k / (zTiers + 0.5));
      const yc = yBase + (f0 + f1) * 0.5 * zH;
      box3D(a, [0, yc, 0], [hw, (zH / zTiers) * 0.48, hw], active ? gold : null, col, active ? 1.05 : 0.55);
    }
    // Front stepped staircase ramp climbing +Z face
    const ramp = [];
    for (let k = 0; k < zTiers; k++) {
      const y0 = yBase + (k / zTiers) * zH, y1 = yBase + ((k + 1) / zTiers) * zH;
      const hw0 = 0.54 * sc * (1 - k / (zTiers + 0.5)), hw1 = 0.54 * sc * (1 - (k + 1) / (zTiers + 0.5));
      ramp.push([0, y0, hw0], [0, y1, hw0], [0, y1, hw1]);
    }
    lines(a, ramp, false, active ? ivory : ghost, active ? 1.8 : 0.6);
  }

  // Central Vertical Spine (0, yBase, 0) <-> (0, yTop, 0)
  lines(a, [[0, yBase, 0], [0, yTop, 0]], false, col, active ? 2.8 : 1.0);

  // Foundation 0D Stone at (0, yBase, 0)
  box3D(a, [0, yBase, 0], [0.045 * sc, 0.035 * sc, 0.045 * sc], active ? ivory : null, col, 1.4);

  // Diotima's one-way upward invariance arrow (-X side of spine)
  const spanH = yTop - yBase;
  arrow3D(a, [-0.11 * sc, yBase + 0.08 * spanH, 0], [-0.11 * sc, yBase + 0.84 * spanH, 0], col, active ? 1.9 : 0.65, 0.05);

  // Jacob & Dao 42 two-way ascending (gold) & descending (jade) pulses (+X side of spine)
  const upF = (progU * 0.45) % 0.82, dnF = 0.82 - ((progU * 0.45 + 0.41) % 0.82);
  a.dot([0.10 * sc, yBase + (0.06 + upF) * spanH, 0], active ? 3.5 : 1.8, rgb(a, col), active);
  a.dot([0.10 * sc, yBase + (0.06 + dnF) * spanH, 0], active ? 3.5 : 1.8, rgb(a, active ? jade : ghost), active);

  // Returning shuv covenant loop passing through Origin Stone (0, yBase, 0) & returning home
  shuvLoop3D(a, yBase, sc, progU * 2.2, active, false);

  // Apex Invariant 1 Sphere (Mono-eidēs / Gate)
  const apex = [0, yTop + 0.055 * sc, 0];
  sphereWire(a, apex, 0.095 * sc, col, 20);
  a.dot(apex, active ? 4.2 : 2.2, rgb(a, col), active);
  if (showLabels && active) a.label([0, apex[1] + 0.14 * sc, 0], 'Invariant 1');
}

function coherentNewtonLeibniz(a) {
  const n = frame(a, 48), u = n + a.phase;
  // Turns 0..23: All 3 layers together; 24..31: 1. Ladders; 32..39: 2. Leibniz; 40..47: 3. Newton
  const mode = n < 24 ? 'all' : n < 32 ? 'ladders' : n < 40 ? 'leibniz' : 'newton';
  const sc = 0.62, yBase = -0.34, yTop = yBase + 1.12 * sc;

  splitLeibnizDome3D(a, yBase, sc, mode === 'all' || mode === 'leibniz', mode !== 'newton');
  splitNewtonKeplerBelt3D(a, yBase + 0.36 * sc, 1.08 * sc, 0, u * 0.24, mode === 'all' || mode === 'newton', false, false, mode !== 'leibniz');
  laddersSpine3D(a, yBase, yTop, sc, u * 0.12, mode === 'all' || mode === 'ladders', true, mode === 'all' || mode === 'ladders');

  const caps = {
    all: 'Seven-tier ziggurat & returning loop (0 ↔ 1) · Leibniz dome (0/1 ∆,∑ → ∂,∫) · Newton ring (1/r² taps → Fluxions)',
    ladders: '1 · Ladders: seven-tier ziggurat, Diotima’s climb, Jacob’s two-way steps, four-way cross, and returning loop',
    leibniz: '2 · Leibniz: discrete 0/1 steps (∆, ∑) at left meet the smooth dome (∂, ∫) across the center seam',
    newton: '3 · Newton: straight coasts and 1/r² taps at left meet smooth Fluxions (ẋ, ẏ) at right',
  };
  caption(a, caps[mode]);
}

function coherentAllFour(a0) {
  // Lean: strokes thicker than 2 drop to 1.3, and at most two words-on-figure per turn (only the layer being introduced).
  const a = new Proxy(a0, { get: (t, k) => (k === 'line' ? (p, q, c, w) => t.line(p, q, c, w > 2 ? 1.3 : w) : (typeof t[k] === 'function' ? t[k].bind(t) : t[k])) });
  const n = frame(a, 64), u = n + a.phase;
  // Turns 0..31: All 4 layers together; 32..39: Ladders; 40..47: Leibniz; 48..55: Newton; 56..63: Einstein
  const mode = n < 32 ? 'all' : n < 40 ? 'ladders' : n < 48 ? 'leibniz' : n < 56 ? 'newton' : 'einstein';
  // While all four are drawn, name only the layer reached so far in the same order the later turns use.
  const named = mode === 'all' ? ['ladders', 'leibniz', 'newton', 'einstein'][Math.floor(n / 8)] : mode;
  const sc = 0.60, yBase = -0.35, yTop = yBase + 1.14 * sc;

  pinchedMetricFloor3D(a, origin, yBase, sc, mode === 'all' || mode === 'einstein');
  splitLeibnizDome3D(a, yBase, sc, mode === 'all' || mode === 'leibniz', named === 'leibniz');
  splitNewtonKeplerBelt3D(a, yBase + 0.28 * sc, 1.12 * sc, 0, u * 0.22, mode === 'all' || mode === 'newton', false, false, named === 'newton');
  einsteinHelixAndCone3D(a, origin, yBase, yTop - 0.04, sc, u * 0.18 - Math.PI * 3.7, mode === 'all' || mode === 'einstein', named === 'einstein');
  laddersSpine3D(a, yBase, yTop, sc, u * 0.12, mode === 'all' || mode === 'ladders' || mode === 'einstein', true, named === 'ladders');

  const caps = {
    all: 'Seven-tier ziggurat & returning loop · Leibniz dome (0/1 ∆,∑ → ∂,∫) · Newton ring (1/r² taps → Fluxions) · Einstein rising ds² helix · apex Invariant 1',
    ladders: '1 · Ladders: seven-tier sullām, Diotima’s climb, Jacob’s two-way steps, four-way cross, and returning loop',
    leibniz: '2 · Leibniz (height z): discrete 0/1 terraces (∆, ∑) meet the smooth dome (∂, ∫) across the center seam',
    newton: '3 · Newton (flat plane + external time t): polygon chords and 1/r² taps meet smooth Fluxions (ẋ, ẏ)',
    einstein: '4 · Einstein (seam: vertical axis shifts to ct): curved floor, precessing rosette, and free rising ds² helix',
  };
  caption(a, caps[mode]);
}

function unifiedMasterFramework(a) {
  const n = frame(a, 54), focus = Math.floor(n / 6);
  // Central Regime 0: {0,1}^3 dual-parity tetrahedra
  parityCell3D(a, origin, 0.19, { faces: true, active: n % 8 });

  const names = [
    '1 · Binary carry {0,1}³',
    '2 · Integer shells Z³',
    '3 · Jacob’s stepped sullām',
    '4 · Diotima’s invariance crown',
    '5 · Stepped calculus dome (∆ · ∑ · ∂ · ∫)',
    '6 · Newton discrete area orbit',
    '7 · Regge hinged curvature triangles',
    '8 · Connes taut D-chain & spectral triple',
    '9 · Quantum Hilbert unit sphere',
  ];

  for (let k = 0; k < 9; k++) {
    const th = (tau * k) / 9 + a.t * 0.012;
    const ctr = [0.68 * Math.cos(th), 0.18 * Math.sin(th * 2), 0.68 * Math.sin(th)];
    const hi = k === focus, col = hi ? gold : gray;
    lines(a, [origin, ctr], false, hi ? gold : quiet, hi ? 1.4 : 0.7);
    if (k === 0) parityCell3D(a, ctr, 0.075, { cubeEdges: false, dots: false, evenColor: col, oddColor: hi ? blue : quiet });
    else if (k === 1) { sphereWire(a, ctr, 0.10, col, 16); a.dot(ctr, 2.8, rgb(a, col)); }
    else if (k === 2) ziggurat3D(a, ctr, ctr[1] - 0.07, 0.14, 0.09, 0.03, 4, hi ? gold : null, col);
    else if (k === 3) { polygon3D(a, ctr, 0.10, 12, 0, col, 1); a.dot(add(ctr, [0, 0.08, 0]), 3.2, rgb(a, col)); }
    else if (k === 4) discTier3D(a, ctr, -0.05, 0.05, 0.10, 0.05, 8, hi ? blue : null, col);
    else if (k === 5) polygon3D(a, ctr, 0.11, 6, 0, col, 1, 1.2);
    else if (k === 6) {
      const apex = add(ctr, [0, 0.08, 0]), base = polygon3D(a, add(ctr, [0, -0.04, 0]), 0.10, 5, 0, col, 1);
      base.forEach(b => lines(a, [apex, b], false, col, 0.85));
    } else if (k === 7) {
      lines(a, [add(ctr, [-0.10, 0, 0]), add(ctr, [0.10, 0, 0])], false, hi ? jade : col, 2);
      a.dot(add(ctr, [-0.10, 0, 0]), 2.6, rgb(a, col)); a.dot(add(ctr, [0.10, 0, 0]), 2.6, rgb(a, col));
    } else {
      sphereWire(a, ctr, 0.10, hi ? violet : col, 16);
      lines(a, [ctr, add(ctr, [0.06, 0.07, 0.03])], false, hi ? violet : col, 1.5);
    }
  }
  caption(a, 'Nine regimes around the {0,1}³ parity core · ' + names[focus]);
}

// ============================================================================
// GROUP 2 · CURVES AND GRAVITY
// ============================================================================

function sixErasCurve(a) {
  const n = frame(a, 48), era = Math.floor(n / 8), subU = (n % 8 + a.phase) / 8;
  if (era === 0) {
    // Era 1: Egyptian Rhind Papyrus Problem 48 (9x9 grid & 8/9 octagon prism)
    for (let i = -3; i <= 3; i += 2) {
      lines(a, [[i * 0.18, -0.15, -0.54], [i * 0.18, -0.15, 0.54]], false, quiet, 0.8);
      lines(a, [[-0.54, -0.15, i * 0.18], [0.54, -0.15, i * 0.18]], false, quiet, 0.8);
    }
    const o = 0.54, t = 0.18;
    const oct = [[o, 0, t], [t, 0, o], [-t, 0, o], [-o, 0, t], [-o, 0, -t], [-t, 0, -o], [t, 0, -o], [o, 0, -t]];
    const bot = oct.map(p => [p[0], -0.15, p[2]]), top = oct.map(p => [p[0], 0.12, p[2]]);
    if (a.flag('faces')) a.face(top, rgb(a, gold));
    lines(a, bot, true, gold, 1.1); lines(a, top, true, gold, 1.4);
    for (let i = 0; i < 8; i++) lines(a, [bot[i], top[i]], false, gold, 0.9);
    polygon3D(a, [0, 0.12, 0], 0.54, 48, 0, blue, 1, 1.0);
    caption(a, '1 · Rhind Papyrus (c. 1650 BCE) · 8/9-diameter octagonal slab on a 9×9 grid');
  } else if (era === 1) {
    const sides = [6, 8, 12, 16, 24][Math.min(4, Math.floor(subU * 5))];
    discTier3D(a, origin, -0.28, 0.28, 0.50 * Math.cos(Math.PI / sides), 0.50 * Math.cos(Math.PI / sides), sides, blue, blue);
    discTier3D(a, origin, -0.28, 0.28, 0.50 / Math.cos(Math.PI / sides), 0.50 / Math.cos(Math.PI / sides), sides, null, gold);
    polygon3D(a, [0, 0.28, 0], 0.50, 48, 0, ivory, 1, 1.0);
    caption(a, '2 · Archimedes & Liu Hui · inscribed and circumscribed ' + sides + '-gon cylinders');
  } else if (era === 2) {
    const sun = [-0.22, 0, 0];
    a.dot(sun, 5.2, rgb(a, gold));
    const ell = seq(48).map(i => [0.68 * Math.cos((tau * i) / 48), 0.08 * Math.sin((tau * i) / 48), 0.50 * Math.sin((tau * i) / 48)]);
    lines(a, ell, true, blue, 1.3);
    for (const base of [0, 22]) {
      const tri = [sun, ell[base], ell[(base + 2) % 48], ell[(base + 4) % 48]];
      if (a.flag('faces')) a.face(tri, rgb(a, gold));
      lines(a, [sun, ell[base]], false, gold, 1); lines(a, [sun, ell[(base + 4) % 48]], false, gold, 1);
    }
    a.dot(ell[Math.floor(subU * 48) % 48], 4.4, rgb(a, blue));
    caption(a, '3 · Kepler (1609) · elliptical focus and equal swept-area sectors');
  } else if (era === 3) {
    splitNewtonKeplerBelt3D(a, 0, 0.64, 0.22, subU * tau, true, false, false, true);
    a.dot(origin, 4.8, rgb(a, gold));
    caption(a, '4 · Newton Principia Prop. 1 (1687) · inertial coast plus 1/r² central impulse → Fluxions');
  } else if (era === 4) {
    const curve = seq(56).map(i => {
      const th = (tau * i) / 55;
      return [0.58 * Math.cos(th), -0.32 + 0.64 * (i / 55), 0.58 * Math.sin(th)];
    });
    lines(a, curve, false, blue, 1.5);
    const idx = Math.min(53, 2 + Math.floor(subU * 50));
    const p = curve[idx], dp = mul(unit(sub(curve[idx + 1], p)), 0.28);
    lines(a, [p, [p[0] + dp[0], p[1], p[2]]], false, gold, 1.8);
    lines(a, [[p[0] + dp[0], p[1], p[2]], [p[0] + dp[0], p[1] + dp[1], p[2]]], false, jade, 1.8);
    lines(a, [[p[0] + dp[0], p[1] + dp[1], p[2]], add(p, dp)], false, coral, 1.8);
    lines(a, [p, add(p, dp)], false, ivory, 2.2);
    a.dot(p, 4.4, rgb(a, gold));
    caption(a, '5 · Leibniz & Noether · local 3D differential triad (dx, dy, dz) and tangent');
  } else {
    const wellY = flammWell3D(a, origin, 0.80, 0.52, 0.16, 7, 18, blue);
    a.dot([0, wellY(0.12), 0], 5.5, rgb(a, gold));
    const geo = seq(40).map(i => {
      const x = -0.74 + (1.48 * i) / 39;
      const b = 0.28 + 0.12 * (1 / (1 + x * x * 3));
      const r = Math.hypot(x, b);
      return [x, wellY(r) + 0.02, b];
    });
    lines(a, geo, false, jade, 2.0);
    a.dot(geo[Math.floor(subU * 39)], 4.4, rgb(a, jade));
    caption(a, '6 · Einstein (1915) · free geodesic riding curved 3D spacetime geometry');
  }
}

function steppedDomeCore(a, tiers, sides, showSymbols = false) {
  const yBase = -0.44, R = 0.66;
  for (let k = 0; k < tiers; k++) {
    const u0 = k / tiers, u1 = (k + 1) / tiers;
    const y0 = yBase + u0 * R, y1 = yBase + u1 * R;
    const r = R * Math.sqrt(Math.max(0, 1 - u0 * u0));
    const hi = showSymbols && k === Math.floor(tiers * 0.45);
    discTier3D(a, origin, y0, y1, r, r, sides, hi ? gold : blue, hi ? gold : gray);
  }
  // Smooth continuous limit envelope
  for (const ang of [0, Math.PI / 2]) {
    const arch = seq(33).map(i => {
      const th = (Math.PI * i) / 32;
      const x = R * Math.cos(th), y = yBase + R * Math.sin(th);
      return ang === 0 ? [x, y, 0] : [0, y, x];
    });
    lines(a, arch, false, gold, 1.1);
  }
}

function simpleDeltaSigma(a) {
  const tiersList = [3, 4, 5, 6, 8, 10, 14, 18];
  const idx = Math.floor(frame(a, 32) / 4), tiers = tiersList[idx];
  steppedDomeCore(a, tiers, Math.max(8, tiers * 2), true);
  caption(a, tiers + ' horizontal stone terraces · step height ∆y = 1/' + tiers + ' approaches smooth hill');
}

function deltaSigmaPartial(a) {
  const n = frame(a, 36), u = (n + a.phase) / 36;
  const surf = (x, z) => 0.34 - 0.68 * (x * x + z * z);
  // Base discrete Riemann columns
  for (let ix = -2; ix <= 2; ix++) {
    for (let iz = -2; iz <= 2; iz++) {
      const x = ix * 0.22, z = iz * 0.22, topY = surf(x, z);
      if (topY > -0.44) box3D(a, [x, (topY - 0.46) * 0.5, z], [0.095, (topY + 0.46) * 0.5, 0.095], null, quiet, 0.65);
    }
  }
  const x0 = 0.26 * Math.cos(u * tau), z0 = 0.26 * Math.sin(u * tau), y0 = surf(x0, z0);
  // Slice z = z0 (∂f/∂x in blue) and slice x = x0 (∂f/∂z in gold)
  const sliceX = seq(25).map(i => { const x = -0.60 + (1.20 * i) / 24; return [x, surf(x, z0), z0]; });
  const sliceZ = seq(25).map(i => { const z = -0.60 + (1.20 * i) / 24; return [x0, surf(x0, z), z]; });
  lines(a, sliceX, false, blue, 2.0);
  lines(a, sliceZ, false, gold, 2.0);

  // 3D Tangent plane patch spanned by ∂/∂x and ∂/∂z at (x0, y0, z0)
  const dfdx = -1.36 * x0, dfdz = -1.36 * z0, d = 0.22;
  const tp = [
    [x0 - d, y0 - dfdx * d - dfdz * d, z0 - d],
    [x0 + d, y0 + dfdx * d - dfdz * d, z0 - d],
    [x0 + d, y0 + dfdx * d + dfdz * d, z0 + d],
    [x0 - d, y0 - dfdx * d + dfdz * d, z0 + d],
  ];
  quad(a, tp[0], tp[1], tp[2], tp[3], jade, jade, 1.3);
  a.dot([x0, y0, z0], 4.8, rgb(a, ivory));
  caption(a, 'Orthogonal 3D slices ∂y/∂x and ∂y/∂z span the local tangent plane above stacked ∑ columns');
}

function sigmaSumShape(a) {
  const total = 10, filled = 1 + (frame(a, 24) % total);
  const yBase = -0.46, R = 0.68;
  sphereWire(a, [0, yBase, 0], 0.02, quiet, 8);
  for (let k = 0; k < filled; k++) {
    const u0 = k / total, u1 = (k + 0.92) / total;
    const r = R * Math.sqrt(Math.max(0, 1 - u0 * u0));
    discTier3D(a, origin, yBase + u0 * R, yBase + u1 * R, r, r, 16, k === filled - 1 ? gold : blue, gray);
  }
  const arch = seq(25).map(i => [R * Math.cos((Math.PI * i) / 24), yBase + R * Math.sin((Math.PI * i) / 24), 0]);
  lines(a, arch, false, quiet, 1);
  caption(a, '∑ accumulation · ' + filled + ' of ' + total + ' 3D cylindrical slabs stacked toward ∫ volume');
}

function unifiedDomeSymbols(a) {
  const steps = [4, 5, 6, 8, 12, 18];
  const m = steps[Math.floor(frame(a, 36) / 6)];
  const tiers = Math.max(3, Math.floor(m * 0.65));
  steppedDomeCore(a, tiers, m, false);
  // Base shadow polygon (Top View projection) + Side staircase shadow
  polygon3D(a, [0, -0.56, 0], 0.66, m, 0, blue, 1, 1.4);
  caption(a, m + '-gon stepped dome · turn overhead for polygon to circle, in profile for stair to arch');
}

function calculusSlider(a) {
  const s = 0.5 - 0.5 * Math.cos(((frame(a, 32) + a.phase) / 32) * tau);
  const sides = Math.round(4 + s * 24), tiers = Math.round(3 + s * 13);
  steppedDomeCore(a, tiers, sides, false);
  caption(a, sides + ' sides × ' + tiers + ' tiers · discrete ∆/∑ blocks refine continuously into ∂/∫ hemisphere');
}

function newtonVsEinstein(a) {
  const n = frame(a, 48), u = n + a.phase, ang = (u / 48) * tau * 2;
  // Left (-X): Newton (1687) flat 90° Euclidean grid + separate clock t + 1/r² pull arrow
  const lc = [-0.48, -0.06, 0], rc = [0.46, -0.34, 0];
  for (let i = -3; i <= 3; i++) {
    lines(a, [add(lc, [i * 0.11, 0, -0.33]), add(lc, [i * 0.11, 0, 0.33])], false, quiet, 0.75);
    lines(a, [add(lc, [-0.33, 0, i * 0.11]), add(lc, [0.33, 0, i * 0.11])], false, quiet, 0.75);
  }
  a.dot(lc, 5.0, rgb(a, gold));
  const eN = 0.24, aN = 0.29, bN = aN * Math.sqrt(1 - eN * eN), cN = aN * eN;
  const nOrb = seq(48).map(i => {
    const th = (tau * i) / 48;
    return add(lc, [-cN + aN * Math.cos(th), 0, bN * Math.sin(th)]);
  });
  lines(a, nOrb, true, blue, 1.6);
  const np = add(lc, [-cN + aN * Math.cos(ang), 0, bN * Math.sin(ang)]);
  const coast = add(np, mul(unit([-aN * Math.sin(ang), 0, bN * Math.cos(ang)]), 0.15));
  lines(a, [np, coast], false, gray, 1.1);
  arrow3D(a, np, mix(np, lc, 0.46), coral, 2.1, 0.045);
  a.dot(np, 4.3, rgb(a, ivory));
  if (a.flag('labels')) a.label(add(lc, [0, -0.22, 0.34]), 'Flat space + 1/r² force');

  // Right (+X): Einstein (1915) pinched spatial floor + Sun ct↑ worldline pillar + force-free rising ds² helix & light cone!
  pinchedMetricFloor3D(a, rc, rc[1], 0.31, true);
  lines(a, [rc, [rc[0], 0.38, rc[2]]], false, gold, 2.4);
  arrow3D(a, [rc[0], 0.30, rc[2]], [rc[0], 0.43, rc[2]], gold, 1.8, 0.045);
  einsteinHelixAndCone3D(a, rc, rc[1], 0.36, 0.34, u * 0.20 - Math.PI * 3.7, true, false);
  if (a.flag('labels')) a.label([rc[0], -0.49, 0.30], 'Curved metric + ct↑ helix');

  caption(a, 'Newton: flat 3D grid + external 1/r² force (left) · Einstein: Sun ct↑ worldline + force-free precessing ds² helix (right)');
}

function monument3D(a, withInnerZiggurat) {
  const n = frame(a, 64), u = n + a.phase;
  // Turns 0..28: All 7 eras together; 29..63: 7 x 5-turn era spotlights
  const keys = ['rhind', 'euclid', 'ladders', 'kepler', 'leibniz', 'newton', 'einstein'];
  const focus = n < 29 ? 'all' : keys[Math.min(6, Math.floor((n - 29) / 5))];
  const on = k => focus === 'all' || focus === k;
  const sc = 0.57, yBase = -0.35, yTop = yBase + 1.14 * sc;

  // 7A. Einstein pinched Cartesian metric well beneath the plinth
  pinchedMetricFloor3D(a, origin, yBase - 0.02, sc, on('einstein'));

  // 1. Rhind Papyrus 9×9 trisected square plinth + chopped area-63 octagon (y = yBase)
  const rhS = 1.04 * sc, t3 = rhS / 3, cRh = on('rhind') ? gold : ghost;
  for (const frac of [-1, -1 / 3, 1 / 3, 1]) {
    const c = frac * rhS;
    lines(a, [[-rhS, yBase, c], [rhS, yBase, c]], false, on('rhind') ? quiet : ghost, 0.75);
    lines(a, [[c, yBase, -rhS], [c, yBase, rhS]], false, on('rhind') ? quiet : ghost, 0.75);
  }
  const oct = [[-t3, -rhS], [t3, -rhS], [rhS, -t3], [rhS, t3], [t3, rhS], [-t3, rhS], [-rhS, t3], [-rhS, -t3]]
    .map(([x, z]) => [x, yBase, z]);
  if (focus === 'rhind' && a.flag('faces')) a.face(oct, rgb(a, gold));
  lines(a, oct, true, cRh, focus === 'rhind' ? 2.2 : 1.25);

  // 2. Euclid inscribed & circumscribed hexagon exhaustion trap (y = yBase + 0.02)
  const cEu = on('euclid') ? indigo : ghost;
  polygon3D(a, [0, yBase + 0.018, 0], sc, 6, Math.PI / 6, cEu, 1, focus === 'euclid' ? 2.0 : 1.15);
  polygon3D(a, [0, yBase + 0.018, 0], sc / Math.cos(Math.PI / 6), 6, 0, cEu, 1, focus === 'euclid' ? 1.6 : 0.9);

  // 5. Leibniz outer split dome (Left 0/1 steps ∆,∑ -> Right smooth ∂,∫) arching over the ziggurat
  splitLeibnizDome3D(a, yBase, sc, on('leibniz'), focus === 'leibniz');

  // 4 & 6. Kepler off-center focal ellipse (e = 0.28, spine at focus!) + Newton Left Principia / Right Fluxions
  splitNewtonKeplerBelt3D(
    a, yBase + 0.30 * sc, 1.14 * sc, 0.28, u * 0.21,
    on('newton'), true, on('kepler'), focus === 'newton'
  );

  // 7B. Einstein force-free rising ds² helical geodesic worldline + ds² = 0 light cone
  einsteinHelixAndCone3D(a, origin, yBase, yTop - 0.03, sc, u * 0.18 - Math.PI * 3.7, on('einstein'), focus === 'einstein');

  // 3. Central spine & Ladders (with inner 7-tier square Mesopotamian ziggurat + front ramp when enabled!)
  laddersSpine3D(a, yBase, yTop, sc, u * 0.12, on('ladders') || focus === 'einstein', withInnerZiggurat, focus === 'ladders');

  const caps = {
    all: (withInnerZiggurat ? '7-tier square ziggurat inside ' : 'All 7 eras · ')
      + 'Rhind 9×9 octagon · Euclid trap · Kepler focus · Leibniz 0/1→∂/∫ dome · Newton ring · Einstein ct↑ helix',
    rhind: '1 · Rhind Papyrus (c. 1650 BCE): 9×9 trisected square chopped into an area-63 ≈ 8² octagon',
    euclid: '2 · Euclid (c. 300 BCE): circle bounded strictly between inscribed and circumscribed polygons',
    ladders: '3 · Stepped sullām & Diotima’s ladder: ' + (withInnerZiggurat ? '7 square ziggurat terraces ' : 'axial spine ') + 'between (0,0,0) and Invariant 1',
    kepler: '4 · Kepler (1609): spine sits at one ellipse focus · summed (∑) perihelion and aphelion wedges sweep equal area',
    leibniz: '5 · Leibniz (1684–1703): binary step-dome (∆, ∑) meets the smooth limit (∂, ∫) along the central seam',
    newton: '6 · Newton (1665–1687): Left Principia polygon + 1/r² taps toward focus · Right smooth Fluxions (ẋ, ẏ)',
    einstein: '7 · Einstein (1905–1915, vertical axis = ct): pinched metric grid, floor rosette & rising ds² geodesic with light cone',
  };
  caption(a, caps[focus]);
}

function reggePaperDome(a) {
  const s = 0.5 - 0.5 * Math.cos(((frame(a, 40) + a.phase) / 40) * tau);
  const petals = 7, r1 = 0.36, r2 = 0.68;
  // Snip deficit angle epsilon_h -> fold flat Euclidean triangles up in 3D!
  const lift1 = 0.22 * s, lift2 = 0.46 * s;
  const apex = [0, lift2 * 0.55 - 0.12, 0];
  const gap = (1 - s) * 0.11;

  for (let k = 0; k < petals; k++) {
    const a0 = (tau * k) / petals + gap * 0.5;
    const a1 = (tau * (k + 1)) / petals - gap * 0.5;
    const p0 = [r1 * (1 - 0.14 * s) * Math.cos(a0), apex[1] - lift1, r1 * (1 - 0.14 * s) * Math.sin(a0)];
    const p1 = [r1 * (1 - 0.14 * s) * Math.cos(a1), apex[1] - lift1, r1 * (1 - 0.14 * s) * Math.sin(a1)];
    if (a.flag('faces')) a.face([apex, p0, p1], rgb(a, blue));
    lines(a, [apex, p0, p1], true, blue, 1.1);

    // Outer simplicial ring
    const q0 = [r2 * (1 - 0.18 * s) * Math.cos(a0), apex[1] - lift2, r2 * (1 - 0.18 * s) * Math.sin(a0)];
    const q1 = [r2 * (1 - 0.18 * s) * Math.cos(a1), apex[1] - lift2, r2 * (1 - 0.18 * s) * Math.sin(a1)];
    const qm = mix(q0, q1, 0.5);
    if (a.flag('faces')) {
      a.face([p0, q0, qm], rgb(a, quiet));
      a.face([p0, qm, p1], rgb(a, blue));
      a.face([p1, qm, q1], rgb(a, quiet));
    }
    lines(a, [p0, q0, qm, q1, p1], false, gray, 0.9);
    lines(a, [p0, qm, p1], false, gray, 0.8);
    if (gap > 0.01) lines(a, [apex, p1], false, coral, 1.6);
  }
  a.dot(apex, 4.5, rgb(a, gold));
  caption(a, 'Regge calculus (1961) · closing hinge deficit angles ε_h folds flat triangles into 3D curvature (' + Math.round(s * 100) + '%)');
}

// ============================================================================
// GROUP 3 · COUNTING, CORDS AND SPECTRAL GEOMETRY
// ============================================================================

function fourDialsMachine(a) {
  const n = frame(a, 32), dial = Math.floor(n / 8);
  // H_d: 3D state lattice
  parityCell3D(a, origin, 0.30, { faces: dial === 0, active: n % 8 });
  // Delta: resolution shell
  const segs = [8, 14, 24, 36][n % 4];
  sphereWire(a, origin, 0.58, dial === 1 ? gold : quiet, dial === 1 ? segs : 24);
  // Q: symmetry invariant ring
  polygon3D(a, origin, 0.72, 36, a.t * 0.03, dial === 2 ? blue : quiet, 1, dial === 2 ? 1.8 : 0.8);
  // S: least-action 3D geodesic vs. detour
  const pA = mul(cube[0], 0.30), pB = mul(cube[7], 0.30);
  lines(a, [pA, origin, pB], false, dial === 3 ? jade : gray, dial === 3 ? 2.4 : 1.0);
  if (dial === 3) lines(a, [pA, mul(cube[1], 0.30), mul(cube[3], 0.30), pB], false, coral, 1.3);
  const labels = [
    'H_d · discrete 3D state space ({0,1}³ dual tetrahedra)',
    'Δ · mesh scale and continuum refinement',
    'Q · Noether / parity invariant preserved across steps',
    'S · variational action selecting the minimal 3D path',
  ];
  caption(a, 'M = (H_d, Δ, Q, S) · ' + labels[dial]);
}

function tuplePrecedents(a) {
  const n = frame(a, 40), focus = Math.floor(n / 10);
  const ctrs = [[-0.44, 0.16, -0.22], [0.44, 0.16, -0.22], [-0.44, -0.20, 0.22], [0.44, -0.20, 0.22]];

  // 1. Regge simplicial cluster
  const c0 = ctrs[0], ap = add(c0, [0, 0.14, 0]);
  const b0 = polygon3D(a, add(c0, [0, -0.05, 0]), 0.20, 5, 0, focus === 0 ? gold : gray, 1);
  b0.forEach((p, i) => {
    if (focus === 0 && a.flag('faces')) a.face([ap, p, b0[(i + 1) % 5]], rgb(a, gold));
    lines(a, [ap, p], false, focus === 0 ? gold : gray, 1);
  });

  // 2. Wilson 3D cubic lattice gauge plaquette U_□
  const c1 = ctrs[1], s = 0.15;
  box3D(a, c1, [s, s, s], null, focus === 1 ? blue : gray, 1);
  const plaq = [[-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]].map(p => add(c1, p));
  quad(a, plaq[0], plaq[1], plaq[2], plaq[3], focus === 1 ? gold : null, focus === 1 ? gold : quiet, 1.8);

  // 3. Marsden & West discrete symplectic orbit
  const c2 = ctrs[2];
  a.dot(c2, 3.6, rgb(a, gold));
  const orb = polygon3D(a, c2, 0.21, 8, a.t * 0.03, focus === 2 ? jade : gray, 1, 1.3);
  if (focus === 2 && a.flag('faces')) a.face([c2, orb[0], orb[1]], rgb(a, jade));

  // 4. Connes spectral triple {0,1}^3 parity core
  parityCell3D(a, ctrs[3], 0.14, { faces: focus === 3, evenColor: focus === 3 ? blue : gray, oddColor: focus === 3 ? gold : quiet });

  const titles = [
    'Regge (1961) · simplicial hinge deficit action',
    'Wilson (1974) · 3D lattice gauge plaquettes U_□',
    'Marsden & West (2001) · discrete variational Noether mechanics',
    'Connes (1994–1997) · spectral triple (A, H, D, J, γ)',
  ];
  caption(a, titles[focus]);
}

function connesFiveLetters(a) {
  const n = frame(a, 40), letter = Math.floor(n / 8);
  const pts = parityCell3D(a, origin, 0.44, {
    faces: letter === 4 || letter === 2,
    cubeEdges: true,
    cubeColor: letter === 2 ? coral : quiet,
    dotSize: 3.4,
  });

  // 12 directed 1-bit cube edges for D (every hop crosses Even <-> Odd tetrahedron!)
  const edges = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < i; j++) if (a.hamming(i, j) === 1) edges.push([j, i]);

  if (letter === 0 && a.flag('labels')) {
    pts.forEach((p, i) => a.label(mul(p, 1.18), i.toString(2).padStart(3, '0')));
  } else if (letter === 1) {
    pts.forEach((p, i) => a.ring(p, 0.06 + 0.03 * Math.sin(a.t * 0.4 + i), rgb(a, violet), 1.4));
  } else if (letter === 2) {
    const [u, v] = edges[n % edges.length];
    const head = mix(pts[u], pts[v], a.phase);
    lines(a, [pts[u], pts[v]], false, jade, 2.6);
    a.dot(head, 5.2, rgb(a, jade));
  } else if (letter === 3) {
    a.dot(origin, 5.0, rgb(a, ivory));
    for (let i = 0; i < 4; i++) lines(a, [pts[i], pts[7 - i]], false, gold, 1.8);
  }

  const desc = [
    'A · algebra of 3D corner addresses 000–111',
    'H · complex Hilbert amplitudes ℂ⁸ across the 8 corners',
    'D · Dirac 1-bit edge hops (every hop flips Blue ↔ Gold pyramid)',
    'J · real structure antipodal inversion through the origin',
    'γ · chirality grading splitting {0,1}³ into Even (+1) and Odd (−1) tetrahedra',
  ];
  caption(a, '(A, H, D, J, γ) · ' + desc[letter]);
}

function whatIsDChain(a) {
  const N = 28, qIdx = 4 + (frame(a, 36) % 11); // 4..14
  const shortHops = qIdx, longHops = N - qIdx;
  const unitLen = 0.082, span = shortHops * unitLen;
  const p0 = [-span * 0.5, 0.20, 0], q0 = [span * 0.5, 0.20, 0];

  // Taut upper geodesic chain (|[D, f]| = 1 on every link)
  const taut = seq(shortHops + 1).map(i => mix(p0, q0, i / shortHops));
  lines(a, taut, false, jade, 2.4);
  taut.forEach((p, i) => a.dot(p, i === 0 || i === shortHops ? 5.0 : 3.0, rgb(a, i === 0 ? blue : i === shortHops ? gold : jade)));

  // Slack 3D hanging catenary on the long side (drapes in -Y and bows in +Z)
  const sag = Math.min(0.68, 0.12 + (longHops - shortHops) * 0.032);
  const slack = seq(longHops + 1).map(i => {
    const u = i / longHops;
    return [p0[0] + u * span, p0[1] - Math.sin(u * Math.PI) * sag, 0.16 * Math.sin(u * Math.PI)];
  });
  lines(a, slack, false, gray, 1.2);
  slack.slice(1, -1).forEach(p => a.dot(p, 2.2, rgb(a, gray)));

  caption(a, 'Connes distance d(p, q) = ' + shortHops + ' taut links · long side (' + longHops + ' links) hangs slack in 3D');
}

function originSpectralMath(a) {
  const n = frame(a, 40), stage = Math.floor(n / 8), u = (n % 8 + a.phase) / 8;
  if (stage === 0) {
    const h = [0.42, 0.28, 0.32];
    box3D(a, origin, h, null, gray, 0.9);
    const p0 = [-h[0], -h[1], -h[2]], p1 = [h[0], h[1], h[2]];
    lines(a, [p0, [h[0], -h[1], -h[2]], [h[0], h[1], -h[2]], p1], false, blue, 1.8);
    lines(a, [p0, p1], false, gold, 2.4);
    a.dot(p0, 4, rgb(a, gold)); a.dot(p1, 4, rgb(a, gold));
    caption(a, '1 · Pythagoras in 3D · ds² = dx² + dy² + dz² along the box diagonal');
  } else if (stage === 1) {
    parityCell3D(a, origin, 0.28, { faces: false });
    polygon3D(a, origin, 0.56, 36, u * tau, blue, 0, 1.5);
    polygon3D(a, origin, 0.56, 36, u * tau, gold, 1, 1.5);
    polygon3D(a, origin, 0.56, 36, u * tau, violet, 2, 1.5);
    caption(a, '2 · Clifford & Dirac (1928) · D = γ¹∂_x + γ²∂_y + γ³∂_z takes the square root of Pythagoras');
  } else if (stage === 2) {
    for (let lat = -3; lat <= 3; lat++) {
      const phi = (lat * Math.PI) / 8;
      const r = 0.56 * Math.cos(phi) * (1 + 0.14 * Math.cos(3 * phi + u * tau));
      polygon3D(a, [0, 0.56 * Math.sin(phi), 0], Math.abs(r), 32, 0, lat % 2 ? gold : blue, 1, 1.1);
    }
    caption(a, '3 · Weyl & Kac (1966) · resonant eigenvalue spectrum of D encodes geometric shape');
  } else if (stage === 3) {
    parityCell3D(a, [-0.44, 0, 0], 0.22, { faces: true });
    sphereWire(a, [0.44, 0, 0], 0.32, blue, 24);
    lines(a, [[-0.16, 0, 0], [0.10, 0, 0]], false, gold, 1.8);
    caption(a, '4 · Gelfand & Naimark (1943) · commutative wave algebras reconstruct point spaces');
  } else {
    sphereWire(a, origin, 0.64, blue, 32);
    parityCell3D(a, origin, 0.26, { faces: true, active: n % 8 });
    caption(a, '5 · Chamseddine & Connes (1997) · Tr f(D/Λ) unites smooth manifold and discrete finite core');
  }
}

function rosarySpectralCarry(a) {
  const n = frame(a, 55), wave = (n + a.phase);
  // 3D draped Rosary loop tilted in (X, Y, Z)
  const pts = seq(55).map(k => {
    const th = (tau * k) / 55;
    return [0.58 * Math.sin(th), 0.12 - 0.50 * Math.cos(th), 0.14 * Math.sin(2 * th)];
  });
  lines(a, pts, true, gray, 1.1);

  // Hub at bottom (k = 0 -> [0, -0.38, 0]) + hanging 3D pendant stem & + cross
  const hub = pts[0];
  lines(a, [hub, [0, -0.74, 0.14]], false, gray, 1.3);
  [0.25, 0.45, 0.60, 0.75].forEach((f, idx) => {
    a.dot(mix(hub, [0, -0.70, 0.12], f), idx === 0 ? 3.4 : 2.1, rgb(a, idx === 0 ? gold : gray));
  });
  lines(a, [[-0.07, -0.73, 0.14], [0.07, -0.73, 0.14]], false, gold, 2.2);
  lines(a, [[0, -0.67, 0.12], [0, -0.80, 0.16]], false, gold, 2.2);

  pts.forEach((p, k) => {
    const isHub = k === 0, pater = k > 0 && k % 11 === 0, now = k === n;
    // Counter-propagating quantum walk amplitude around the 55-cycle
    const d1 = Math.min(Math.abs(k - wave), 55 - Math.abs(k - wave));
    const c2 = (55 - wave) % 55;
    const d2 = Math.min(Math.abs(k - c2), 55 - Math.abs(k - c2));
    const qAmp = Math.exp(-(d1 * d1) / 9) + Math.exp(-(d2 * d2) / 9);

    if (qAmp > 0.35 && a.flag('trails')) a.ring(p, 0.028 * qAmp, rgb(a, violet), 1.0);
    const col = isHub ? blue : pater ? gold : now ? jade : (k <= n ? blue : gray);
    a.dot(p, isHub ? 5.4 : pater ? (now ? 5.6 : 4.0) : (now ? 4.4 : 2.2), rgb(a, col), k <= n || isHub || pater);
  });

  const dec = Math.min(5, Math.floor(n / 11) + 1), rem = n % 11;
  caption(a, n === 0
    ? 'Hub closed · 55-bead 3D carry loop and refocusing Hilbert wave'
    : rem === 0
      ? 'Carry bead ' + (n / 11) + ' of 4 · 10 small steps promote to 1 decade'
      : 'Decade ' + dec + ' · bead ' + rem + ' of 10');
}

function fiveCountingMachines(a) {
  const n = frame(a, 50), mach = Math.floor(n / 10), val = 14 + (n % 10) * 3;
  if (mach === 0) {
    draw3DRosary(a, [0, 0.04, 0], Math.PI / 2, 0.95, (val * 2) % 55);
    caption(a, '1 · 1D prayer-bead carry loop (mālā & Rosary) · serial tactile hops');
  } else if (mach === 1) {
    // 2. 3D Dual-Deck Suanpan Abacus (wooden frame + reckoning beam + 5 rods + 3D bi-conical beads!)
    box3D(a, origin, [0.62, 0.44, 0.05], null, gold, 1.3);
    box3D(a, [0, 0.14, 0], [0.62, 0.022, 0.055], gold, gold, 1.1);
    const digits = String(val).padStart(5, '0').split('').map(Number);
    for (let c = 0; c < 5; c++) {
      const x = -0.44 + c * 0.22, d = digits[c];
      lines(a, [[x, -0.42, 0], [x, 0.42, 0]], false, gray, 1.2);
      // Binary Heaven bead (0/1, weight 5)
      const hy = d >= 5 ? 0.22 : 0.35;
      tubeBead3D(a, [x, hy, 0], [0, 1, 0], 0.062, 0.032, d >= 5 ? gold : gray, null, 8);
      // 4 Unary Earth beads (weight 1 each)
      const ones = d % 5;
      for (let b = 0; b < 4; b++) {
        const active = b < ones;
        const ey = active ? (0.05 - b * 0.085) : (-0.11 - b * 0.085);
        tubeBead3D(a, [x, ey, 0], [0, 1, 0], 0.062, 0.030, active ? blue : quiet, gray, 8);
      }
    }
    caption(a, '2 · 2D Suanpan abacus · 1 binary Heaven bead (5) + 4 Earth beads per rod · register ' + val);
  } else if (mach === 2) {
    // 3. 3D Pascaline meshing carry gears (1642)
    for (let g = 0; g < 3; g++) {
      const x = (g - 1) * 0.46, ang = (a.t * (g === 0 ? 0.5 : g === 1 ? 0.12 : 0.03));
      discTier3D(a, [x, -0.04, 0], -0.08, 0.08, 0.20, 0.20, 10, g === 0 ? blue : gold, gray, ang);
      // Sautoir gravity carry pawl bridging wheels
      if (g < 2) {
        const lift = g === 0 && (n % 5 === 4) ? 0.12 : 0.03;
        lines(a, [[x + 0.16, 0.12 + lift, 0.06], [x + 0.30, 0.08, 0.06]], false, coral, 2.2);
        a.dot([x + 0.16, 0.12 + lift, 0.06], 3.4, rgb(a, coral));
      }
    }
    caption(a, '3 · Pascaline (1642) · mechanical toothed wheels and sautoir gravity carry pawl');
  } else if (mach === 3) {
    // 4. 3D von Neumann binary ripple-carry adder cubes
    for (let b = 0; b < 4; b++) {
      const x = -0.48 + b * 0.32, bitOn = Boolean((val >> (3 - b)) & 1);
      box3D(a, [x, 0, 0], [0.11, 0.11, 0.11], bitOn ? blue : null, bitOn ? blue : gray, 1.1);
      a.dot([x, 0, 0], bitOn ? 4.8 : 2.4, rgb(a, bitOn ? gold : gray), bitOn);
      if (b < 3) lines(a, [[x + 0.11, 0, 0], [x + 0.21, 0, 0]], false, jade, 1.8);
    }
    caption(a, '4 · Stored-program binary ripple-carry register · ' + val.toString(2).padStart(6, '0'));
  } else {
    // 5. 3D Feynman/Deutsch multi-qubit Bloch spheres
    for (let q = 0; q < 3; q++) {
      const ctr = [(q - 1) * 0.52, 0, 0];
      sphereWire(a, ctr, 0.21, violet, 20);
      const th = a.t * 0.35 + q * 1.3, ph = a.t * 0.22 + q;
      const tip = add(ctr, [0.21 * Math.sin(th) * Math.cos(ph), 0.21 * Math.cos(th), 0.21 * Math.sin(th) * Math.sin(ph)]);
      lines(a, [ctr, tip], false, gold, 2.0);
      a.dot(tip, 4.2, rgb(a, gold));
    }
    lines(a, [[-0.31, 0, 0], [-0.21, 0, 0]], false, violet, 1.4);
    lines(a, [[0.21, 0, 0], [0.31, 0, 0]], false, violet, 1.4);
    caption(a, '5 · Quantum qubit register · coherent amplitudes across 2ⁿ Hilbert basis states');
  }
}

// ============================================================================
// NEW INDIGENOUS 3D BEAD & CORD ARCHITECTURES: WAMPUM & INCA KHIPU + YUPANA
// ============================================================================

function wampumBit(kind, r, c, cols) {
  if (kind === 0) return (r === 2 || r === 3 || r === 5 || r === 6) ? 1 : 0; // Two Row Kaswentha (9 rows: 0,1 white; 2,3 purple; 4 white; 5,6 purple; 7,8 white)
  // Hiawatha Confederacy Belt (11 rows x 29 cols): 4 Nation squares + central Tree of Peace + open White path
  const midR = 5, midC = Math.floor(cols / 2);
  if (r === midR && Math.abs(c - midC) > 2) return 0;
  const dc = Math.abs(c - midC), dr = Math.abs(r - midR);
  if (dc === 0 && dr <= 4) return 0;
  if (dc === 1 && (dr === 1 || dr === 3)) return 0;
  if (dc === 2 && dr === 2) return 0;
  for (const sc of [4, 9, 19, 24]) {
    const sdc = Math.abs(c - sc), sdr = Math.abs(r - midR);
    if ((sdc === 2 && sdr <= 2) || (sdr === 2 && sdc <= 2)) return 0;
  }
  return 1;
}

function wampumBinaryBelt(a) {
  const n = frame(a, 48);
  if (n < 12) {
    // Stage 1: 1D Haudenosaunee Condolence Strings hanging in 3D from a top leather thong
    const tie = seq(17).map(i => {
      const u = (i / 16) * 2 - 1;
      return [u * 0.56, 0.48, 0.10 * (1 - u * u)];
    });
    lines(a, tie, false, gold, 2.0);
    const activeBead = n;
    for (let s = 0; s < 5; s++) {
      const u = (s / 4) * 2 - 1;
      const top = [u * 0.46, 0.48, 0.10 * (1 - u * u)];
      lines(a, [top, [top[0], -0.52, top[2] + 0.04]], false, gray, 1.1);
      for (let b = 0; b < 11; b++) {
        const bit = (s + b) % 3 === 0 ? 1 : 0;
        const pos = [top[0], 0.40 - b * 0.082, top[2] + b * 0.004];
        const col = bit ? violet : ivory;
        tubeBead3D(a, pos, [0, 1, 0], b === activeBead ? 0.032 : 0.023, 0.028, col, bit ? violet : gray, 6);
      }
    }
    caption(a, 'Haudenosaunee Condolence Strings · white whelk (0) and purple quahog (1) shell beads');
    return;
  }

  // Stage 2 & 3: Curved 3D Woven Wampum Belt suspended in (X, Y, Z)
  const hiawatha = n >= 28;
  const rows = hiawatha ? 11 : 9, cols = hiawatha ? 29 : 25;
  const beltW = 1.44, beltH = hiawatha ? 0.56 : 0.48;
  const curvePt = (u, y) => [u * beltW * 0.5, y, 0.22 * Math.cos(u * Math.PI * 0.5) - 0.08];
  const curveTan = u => unit([beltW * 0.5, 0, -0.22 * (Math.PI * 0.5) * Math.sin(u * Math.PI * 0.5)]);

  // 3D Horizontal leather warp thongs (with fringed leather tails at both ends)
  for (let r = 0; r <= rows; r++) {
    const y = beltH * 0.5 - (r / rows) * beltH;
    const warp = seq(21).map(i => curvePt((i / 20) * 2.24 - 1.12, y));
    lines(a, warp, false, quiet, 0.8);
  }
  // 3D Vertical fiber weft threads
  for (let c = 0; c <= cols; c += 2) {
    const u = (c / cols) * 2 - 1;
    lines(a, [curvePt(u, beltH * 0.5), curvePt(u, -beltH * 0.5)], false, quiet, 0.65);
  }

  // 3D Cylindrical drilled shell beads locked into the (x, y) warp-weft grid
  const stepHalfLen = (beltW / cols) * 0.36;
  const beadRad = (beltH / rows) * 0.34;
  const sweepCol = hiawatha ? (n - 28) * 1.5 : (n - 12) * 1.6;
  for (let r = 0; r < rows; r++) {
    const y = beltH * 0.5 - ((r + 0.5) / rows) * beltH;
    for (let c = 0; c < cols; c++) {
      const u = ((c + 0.5) / cols) * 2 - 1;
      const bit = wampumBit(hiawatha ? 1 : 0, r, c, cols);
      const col = bit ? violet : ivory;
      const edge = bit ? (hiawatha ? quiet : violet) : ivory;
      const pulse = Math.abs(c - sweepCol) < 1.2 ? 1.18 : 1.0;
      tubeBead3D(a, curvePt(u, y), curveTan(u), beadRad * pulse, stepHalfLen, col, edge, 6);
    }
  }

  caption(a, hiawatha
    ? 'Hiawatha Belt (Ayenwatha) · five nations joined on one woven binary field of white and purple shell'
    : 'Two Row Wampum (Kaswentha, 1613) · two parallel purple paths held apart by three bands of white');
}

function draw3DKnot(a, pos, digit, placeIdx, col) {
  if (digit === 0) {
    // Positional zero = empty unknotted cord gap marked by a quiet 3D ring
    a.ring(pos, 0.032, rgb(a, quiet), 0.9);
    return;
  }
  if (placeIdx > 0) {
    // Cluster of 1..9 Single overhand knots (S)
    const sp = digit <= 4 ? 0.026 : 0.018;
    const y0 = pos[1] + ((digit - 1) * sp) * 0.5;
    for (let i = 0; i < digit; i++) a.dot([pos[0], y0 - i * sp, pos[2]], 2.8, rgb(a, col), true);
  } else if (digit === 1) {
    // Figure-eight knot (E = 1)
    a.dot(add(pos, [0, 0.016, 0]), 2.7, rgb(a, col), true);
    a.dot(add(pos, [0, -0.016, 0]), 2.7, rgb(a, col), true);
  } else {
    // Long wrapped cylindrical knot (L = 2..9 turns)
    tubeBead3D(a, pos, [0, 1, 0], 0.024, Math.min(0.065, 0.014 + digit * 0.006), col, ivory, 6);
  }
}

function incaKhipuTree(a) {
  const n = frame(a, 48);
  const p1 = 198 + (n % 16); // Steps smoothly across 200 & 210 carries (showing empty 0 gaps!)
  const pendants = [p1, 135, 62, 108, 140];
  const sum = pendants.reduce((s, v) => s + v, 0);

  const rArc = 0.56, yTop = 0.46, yBot = -0.52;
  const tierY = [0.16, -0.14, -0.40]; // 10^2, 10^1, 10^0

  // Semicircular 3D Primary Cord arching in (X, Z) + quiet decimal tier arcs
  const mainArc = seq(29).map(i => {
    const th = -1.15 + (2.30 * i) / 28;
    return [rArc * Math.sin(th), yTop, rArc * Math.cos(th) * 0.45];
  });
  lines(a, mainArc, false, ivory, 2.6);
  for (const ty of tierY) {
    const guide = seq(25).map(i => {
      const th = -1.15 + (2.30 * i) / 24;
      return [rArc * Math.sin(th), ty, rArc * Math.cos(th) * 0.45];
    });
    lines(a, guide, false, quiet, 0.7);
  }

  // 5 Hanging 3D Pendant Cords + recursive Subsidiary Cords
  const hitchPts = [];
  pendants.forEach((val, idx) => {
    const th = -0.92 + (1.84 * idx) / 4;
    const x = rArc * Math.sin(th), z = rArc * Math.cos(th) * 0.45;
    const top = [x, yTop, z], bot = [x * 1.04, yBot, z * 1.04];
    hitchPts.push(top);
    const col = idx === 0 ? blue : gold;
    lines(a, [top, bot], false, idx === 0 ? blue : gray, 1.4);
    a.dot(top, 3.6, rgb(a, col));

    const d2 = Math.floor(val / 100), d1 = Math.floor((val % 100) / 10), d0 = val % 10;
    draw3DKnot(a, mix(top, bot, (yTop - tierY[0]) / (yTop - yBot)), d2, 2, col);
    draw3DKnot(a, mix(top, bot, (yTop - tierY[1]) / (yTop - yBot)), d1, 1, col);
    draw3DKnot(a, mix(top, bot, (yTop - tierY[2]) / (yTop - yBot)), d0, 0, col);

    // Recursive 3D subsidiary tree cords branching outward in +Z
    if (idx === 1 || idx === 3) {
      const attach = [x, 0.04, z];
      const subMid = [x + 0.08, -0.14, z + 0.16], subEnd = [x + 0.11, -0.42, z + 0.22];
      lines(a, [attach, subMid, subEnd], false, violet, 1.2);
      draw3DKnot(a, subMid, 2, 1, violet);
      draw3DKnot(a, subEnd, 4, 0, violet);
    }
  });

  // 3D Top Summation Cord (∑) gathering all 5 pendants and arching upward!
  lines(a, hitchPts, false, jade, 1.8);
  const sumCord = [hitchPts.at(-1), [0.36, 0.62, 0.05], [0, 0.68, 0.08], [-0.36, 0.64, 0.05]];
  lines(a, sumCord, false, jade, 2.2);
  draw3DKnot(a, [0.22, 0.64, 0.06], Math.floor(sum / 100), 2, jade);
  draw3DKnot(a, [0, 0.68, 0.08], Math.floor((sum % 100) / 10), 1, jade);
  draw3DKnot(a, [-0.24, 0.65, 0.06], sum % 10, 0, jade);

  caption(a, 'Inca Khipu · P₁ = ' + p1 + ' (ring marks an empty zero place) · top cord sums ∑ = ' + sum);
}

function incaYupanaKhipu(a) {
  const n = frame(a, 40), val = 16 + Math.floor(n / 2); // 16..35 (carries at 20 and 30!)
  const tens = Math.floor(val / 10), ones = val % 10;
  const weights = [5, 3, 2, 1];
  const decomp = d => {
    let rem = d;
    return weights.map(w => { if (rem >= w) { rem -= w; return 1; } return 0; });
  };

  // Left: 3D Carved Stepped Stone Yupana Tray (Guaman Poma 1615 [5, 3, 2, 1] x 3 decimal rows)
  const rowDigits = [0, tens, ones];
  for (let r = 0; r < 3; r++) {
    const used = decomp(rowDigits[r]);
    const z = (r - 1) * 0.28;
    for (let c = 0; c < 4; c++) {
      const x = -0.68 + c * 0.19;
      // Carved stone terrace rises higher for larger weights [5, 3, 2, 1] and higher rows!
      const terraceH = 0.04 + (3 - c) * 0.025 + (2 - r) * 0.03;
      const yTop = -0.34 + terraceH * 2;
      const active = used[c] === 1;
      box3D(a, [x, -0.34 + terraceH, z], [0.082, terraceH, 0.11], active ? gold : quiet, active ? gold : gray, 0.85);

      const w = weights[c];
      for (let p = 0; p < w; p++) {
        const px = x + ((p % 2) - 0.5) * 0.055;
        const pz = z + (Math.floor(p / 2) - (w > 2 ? 0.6 : 0)) * 0.052;
        a.dot([px, yTop + 0.02, pz], active ? 3.1 : 1.7, rgb(a, active ? gold : gray), active);
      }
    }
  }

  // Carry arc animation when ones === 0 (carry just jumped to tens row!)
  if (ones === 0 && a.flag('trails')) {
    const hop = seq(17).map(i => {
      const u = i / 16;
      return [-0.30, -0.14 + Math.sin(u * Math.PI) * 0.26, 0.28 * (1 - u)];
    });
    lines(a, hop, false, coral, 2.0);
  }

  // Right: Paired 3D Khipu Cord locking the Yupana register into permanent ROM knots
  const kx = 0.48;
  lines(a, [[kx - 0.18, 0.42, 0], [kx + 0.18, 0.42, 0]], false, ivory, 2.6);
  lines(a, [[kx, 0.42, 0], [kx, -0.46, 0]], false, blue, 1.8);
  a.dot([kx, 0.42, 0], 4.0, rgb(a, blue));

  const ky = [0.16, -0.10, -0.36];
  draw3DKnot(a, [kx, ky[0], 0], 0, 2, blue);
  draw3DKnot(a, [kx, ky[1], 0], tens, 1, blue);
  draw3DKnot(a, [kx, ky[2], 0], ones, 0, blue);

  // Handoff lines from Yupana decimal terraces (RAM) -> Khipu knot tiers (ROM)
  if (a.flag('trails')) {
    for (let r = 0; r < 3; r++) {
      lines(a, [[-0.02, -0.20 + (2 - r) * 0.06, (r - 1) * 0.28], [kx - 0.05, ky[r], 0]], false, jade, 1.0);
    }
  }

  caption(a, 'Guaman Poma (1615) · live carries on the stepped Yupana stone tray (' + val + ') tied into Khipu knots');
}

// ============================================================================
// THE UNBUILT PYRAMID (CHOI 2021 · DUBRAY & CHOI 202609.1287 v2 · DAMILEE 2026)
// ============================================================================

const UNBUILT_SCALE_M = 255;
const UNBUILT_Y_FLOOR = -0.20;
const UNBUILT_OUTCROP_MT = 0.45;

function unbuiltTablelandY(x, z) {
  return UNBUILT_Y_FLOOR - 0.032 * x - 0.026 * z + 0.024 * Math.cos(x * 1.35 + 0.35) * Math.cos(z * 1.45 - 0.2);
}

// 11 macro-steps on Khufu (440 / 11 = 40 royal cubits per step):
//   Step 9 sits at exact 9/11 * 146.6 m = 119.95 m (229.1 cubits) where pyramid width = 80.00 cubits (41.87 m)!
const UNBUILT_KHUFU    = { b: 230.3,  h: 146.6, tFull: 80.0, stubTier: 9, M: 5.80, dM_full: 2.79, dM_stub: 0.073, courses: 11, notchRatio: 0.082, pos: [-0.36,  0.04] };
const UNBUILT_KHAFRE   = { b: 215.25, h: 136.4, tFull: 68.0, M: 4.88, W: 6.50, courses: 9,  notchRatio: 0.080, pos: [ 0.42, -0.16] };
const UNBUILT_MENKAURE = { b: 103.4,  h: 65.5,  tFull: 34.0, M: 0.60, W: 0.80, courses: 6,  notchRatio: 0.080, pos: [ 0.90, -0.44] };
const UNBUILT_QUARRY_POS = [-0.56, 0.56];
const UNBUILT_Y_BASE = unbuiltTablelandY(UNBUILT_KHUFU.pos[0], UNBUILT_KHUFU.pos[1]) - 0.008;

const clampUnit = v => Math.max(0, Math.min(1, v));
const spanUnit = (u, lo, hi) => clampUnit((u - lo) / (hi - lo));
const lerpNum = (a, b, t) => a + (b - a) * t;

function unbuiltStepGeomM(site, k, mode) {
  const N = site.courses, u0 = k / N, u1 = (k + 1) / N, um = (k + 0.5) / N;
  const nr = site.notchRatio || 0.08;
  if (mode === 'stub' && site === UNBUILT_KHUFU) {
    if (k < UNBUILT_KHUFU.stubTier) return { stepped: false, w0: site.b * (1 - u0), w1: site.b * (1 - u1), notchM: 0 };
    const wStub = site.b * (1 - UNBUILT_KHUFU.stubTier / N);
    const wComp = wStub / Math.sqrt(1 - 4 * nr * nr);
    return { stepped: true, w0: wComp, w1: wComp, notchM: nr * wComp };
  }
  const wMid = site.b + (site.tFull - site.b) * um;
  const wComp = wMid / Math.sqrt(1 - 4 * nr * nr);
  return { stepped: true, w0: wComp, w1: wComp, notchM: nr * wComp };
}

// Build 3D solid triangular WEDGE TONGUES flush against the stepped risers (Video 11:48-11:56 + Preprint Fig. 8)
function buildUnbuiltTongues(site, mode) {
  const tan7 = Math.tan((7 * Math.PI) / 180);
  const N = site.courses, dh = site.h / N;
  const list = [];
  for (let k = 0; k < N; k++) {
    const g = unbuiltStepGeomM(site, k, mode);
    const yBase = k * dh;
    const widthM = site === UNBUILT_KHUFU ? (yBase < 43 ? 9.0 : 3.6) : (site.b * 0.032);
    const faces = (mode === 'stub' && site === UNBUILT_KHUFU)
      ? [0]
      : (site !== UNBUILT_KHUFU ? [0, 1, 2, 3] : (k < 4 ? [0, 1, 2, 3] : (k < 8 ? [0, 1] : [0])));
    const clearSpanM = Math.max(18, g.w0 - 2 * g.notchM - 2.0);
    const legs = Math.max(1, Math.ceil((dh / tan7) / clearSpanM));
    const riseM = dh / legs, runM = riseM / tan7;
    for (let leg = 0; leg < legs; leg++) {
      const f0 = leg / legs, f1 = (leg + 1) / legs;
      const y0 = yBase + f0 * dh, y1 = yBase + f1 * dh;
      const hw0 = 0.5 * lerpNum(g.w0, g.w1, f0), hw1 = 0.5 * lerpNum(g.w0, g.w1, f1);
      const dir = (k + leg) % 2 === 0 ? 1 : -1;
      const sEnd = dir * Math.min(0.5 * clearSpanM, 0.5 * runM), sStart = sEnd - dir * runM;
      const laneOff = leg * (widthM * 0.42);
      for (const face of faces) {
        const mapF = (lat, out, yy) => face === 0 ? [lat, yy, out] : face === 1 ? [out, yy, -lat] : face === 2 ? [-lat, yy, -out] : [-out, yy, lat];
        const r0In = mapF(sStart, hw0 + laneOff, y0), r0Out = mapF(sStart, hw0 + laneOff + widthM, y0);
        const r1Out = mapF(sEnd, hw1 + laneOff + widthM, y1), r1In = mapF(sEnd, hw1 + laneOff, y1);
        const cBotEndIn = mapF(sEnd, hw1 + laneOff, y0), cBotEndOut = mapF(sEnd, hw1 + laneOff + widthM, y0);
        list.push({
          k, leg, legs, face, widthM, riseM, runM, y0, y1,
          r0In, r0Out, r1Out, r1In, cBotEndIn, cBotEndOut,
          midStart: mapF(sStart, hw0 + laneOff + widthM * 0.5, y0 + 0.6),
          midEnd: mapF(sEnd, hw1 + laneOff + widthM * 0.5, y1 + 0.6),
          postM: mapF(sEnd + dir * Math.max(2.2, g.notchM * 0.45), hw1 - Math.max(0, g.notchM * 0.35) + laneOff * 0.3, y1),
        });
      }
    }
  }
  const meanDeg = list.reduce((acc, t) => acc + (Math.atan2(t.riseM, t.runM) * 180) / Math.PI, 0) / list.length;
  return { list, gradeDeg: meanDeg };
}

const UNBUILT_TONGUES = {
  frustum: buildUnbuiltTongues(UNBUILT_KHUFU, 'frustum'),
  stub: buildUnbuiltTongues(UNBUILT_KHUFU, 'stub'),
  khafre: buildUnbuiltTongues(UNBUILT_KHAFRE, 'frustum'),
  menkaure: buildUnbuiltTongues(UNBUILT_MENKAURE, 'frustum'),
};
const UNBUILT_PYR_DEG = (Math.atan2(UNBUILT_KHUFU.h, UNBUILT_KHUFU.b / 2) * 180) / Math.PI;

// Measure exact surplus volume directly from our drawn 12-gon notched steps (Check #2!)
function unbuiltSlabSurplusM3(mode) {
  const b = UNBUILT_KHUFU.b, h = UNBUILT_KHUFU.h, N = UNBUILT_KHUFU.courses, dh = h / N;
  let vEnv = 0;
  for (let k = 0; k < N; k++) {
    const g = unbuiltStepGeomM(UNBUILT_KHUFU, k, mode);
    if (!g.stepped) vEnv += (dh / 3) * (g.w0 * g.w0 + g.w0 * g.w1 + g.w1 * g.w1);
    else vEnv += dh * (g.w0 * g.w0 - 4 * g.notchM * g.notchM);
  }
  return vEnv - (b * b * h) / 3;
}
const UNBUILT_SURPLUS = { frustum: unbuiltSlabSurplusM3('frustum'), stub: unbuiltSlabSurplusM3('stub') };

export function unbuiltPyramidState(u) {
  // Turns 0..47: Choi 80 m stepped scaffolding + video plateau loop; Turns 48..63: Preprint §4a 42 m stub above 120 m (38x cheaper!)
  const inStub = u >= 48;
  const sch = inStub ? 'stub' : 'frustum';
  const dM1 = inStub ? UNBUILT_KHUFU.dM_stub : UNBUILT_KHUFU.dM_full;
  const W1  = UNBUILT_KHUFU.M + dM1;

  const pTerrace = inStub ? 1 : spanUnit(u, 0.35, 6);
  const pBuild1  = inStub ? spanUnit(u, 48, 56) : spanUnit(u, 6, 20);
  const pCarve1  = inStub ? spanUnit(u, 56, 62) : spanUnit(u, 20, 34);
  const pBuild2  = inStub ? 0 : spanUnit(u, 31, 40);
  const pCarve2  = inStub ? 0 : spanUnit(u, 40, 46);
  const pBuild3  = inStub ? 0 : spanUnit(u, 43, 46);
  const pCarve3  = inStub ? 0 : spanUnit(u, 46, 48);

  const shaved = UNBUILT_OUTCROP_MT * pTerrace;
  const staging = shaved * (1 - pBuild1);
  const drawn1 = W1 * pBuild1, rel1 = dM1 * pCarve1, mass1 = drawn1 - rel1;
  if (inStub) {
    const quarryExcavated = staging + drawn1;
    const bedrock = 14.00 - quarryExcavated;
    return { sch, inStub, pTerrace, pBuild1, pCarve1, pBuild2: 0, pCarve2: 0, pBuild3: 0, pCarve3: 0,
      bedrock, staging, quarryExcavated, mass1, mass2: 0, mass3: 0, annexMass: rel1, transit: 0, remainder: 0, total: bedrock + staging + mass1 + rel1 };
  }

  const abs1 = Math.min(rel1, dM1 * pBuild2), transit12 = rel1 - abs1;
  const drawn2 = (6.50 - dM1) * pBuild2, rel2 = 1.62 * pCarve2;
  const mass2 = abs1 + drawn2 - rel2;
  const toMenk  = Math.min((0.80 / 1.62) * rel2, 0.80 * pBuild3);
  const toAnnex = Math.min((0.82 / 1.62) * rel2, 0.82 * pBuild3);
  const transit23 = rel2 - toMenk - toAnnex;

  const rel3 = 0.20 * pCarve3, mass3 = toMenk - rel3;
  const drawn3 = 0.70 * pBuild3;
  const annexMass = toAnnex + rel3 + drawn3;
  const remainder = 1.00 * pCarve3;
  const quarryExcavated = staging + drawn1 + drawn2 + drawn3 + remainder;
  const bedrock = 14.00 - quarryExcavated;
  const transit = transit12 + transit23;
  const total = bedrock + staging + mass1 + mass2 + mass3 + annexMass + transit + remainder;

  return { sch, inStub, pTerrace, pBuild1, pCarve1, pBuild2, pCarve2, pBuild3, pCarve3, bedrock, staging, quarryExcavated, mass1, mass2, mass3, annexMass, transit, remainder, total };
}

function drawUnbuiltEarthworks(a, st, u, cutaway) {
  const [kx, kz] = UNBUILT_KHUFU.pos, baseHW = (0.5 * UNBUILT_KHUFU.b) / UNBUILT_SCALE_M;
  const [qx, qz] = UNBUILT_QUARRY_POS, pT = st.pTerrace;
  const excFrac = clampUnit((st.quarryExcavated - st.staging) / 13.4);

  // Continuous sloping Mokattam limestone tableland (ZERO pre-piled mounds at Turn 0!)
  const terrainY = (x, z) => {
    let y = unbuiltTablelandY(x, z);
    if (pT > 0.001) {
      const boxDist = Math.max(Math.abs(x - kx), Math.abs(z - kz));
      if (boxDist < baseHW * 1.12) {
        const isCore = boxDist < baseHW * 0.66;
        const tgtY = isCore ? (UNBUILT_Y_BASE + (7.6 / UNBUILT_SCALE_M) * (boxDist < baseHW * 0.36 ? 1.0 : 0.55)) : UNBUILT_Y_BASE;
        const blend = boxDist > baseHW * 1.04 ? (1 - (boxDist - baseHW * 1.04) / (baseHW * 0.08)) : 1.0;
        y = lerpNum(y, tgtY, pT * clampUnit(blend));
      }
    }
    if (excFrac > 0.001) {
      const qdx = (x - qx) / 0.28, qdz = (z - qz) / 0.19, th = Math.atan2(qdz, qdx);
      const horse = 1 + 0.14 * Math.cos(2 * th) - 0.22 * Math.max(0, -Math.sin(th));
      const rNorm = Math.hypot(qdx, qdz) / horse;
      if (rNorm < 1.0) y -= excFrac * 0.145 * (0.25 + 0.75 * (Math.floor((1 - rNorm) * 4.5) / 4.5));
    }
    return y;
  };

  for (let iz = 0; iz <= 10; iz++) {
    const z = lerpNum(-0.76, 0.82, iz / 10);
    lines(a, seq(25).map(ix => { const x = lerpNum(-1.14, 1.20, ix / 24); return [x, terrainY(x, z), z]; }), false, quiet, 0.75);
  }
  for (let ix = 0; ix <= 12; ix++) {
    const x = lerpNum(-1.14, 1.20, ix / 12);
    lines(a, seq(21).map(iz => { const z = lerpNum(-0.76, 0.82, iz / 20); return [x, terrainY(x, z), z]; }), false, quiet, 0.7);
  }

  // Level perimeter socket & 7.5 m living-bedrock core knoll left inside Khufu's base
  if (pT > 0.02) {
    const sHW = baseHW * 1.03;
    lines(a, [[kx - sHW, UNBUILT_Y_BASE, kz - sHW], [kx + sHW, UNBUILT_Y_BASE, kz - sHW], [kx + sHW, UNBUILT_Y_BASE, kz + sHW], [kx - sHW, UNBUILT_Y_BASE, kz + sHW]], true, gold, 1.05);
    const xClip = cutaway ? kx + 0.01 : Infinity;
    for (const [fw, hM] of [[0.64, 4.2], [0.36, 7.6]]) {
      const hw = baseHW * fw, yh = UNBUILT_Y_BASE + (hM / UNBUILT_SCALE_M) * pT, xR = Math.min(kx + hw, xClip);
      if (xR > kx - hw) quad(a, [kx - hw, yh, kz - hw], [xR, yh, kz - hw], [xR, yh, kz + hw], [kx - hw, yh, kz + hw], gray, gray, 0.8);
    }
  }

  // Horseshoe quarry benches appear only AFTER quarrying begins (excFrac > 0.02)
  if (excFrac > 0.02) {
    for (let r = 1; r <= 4; r++) {
      const rf = r / 4, rx = 0.27 * (1 - 0.58 * rf), rz = 0.18 * (1 - 0.58 * rf);
      const pts = seq(25).map(i => {
        const th = (i / 24) * tau, horse = 1 + 0.14 * Math.cos(2 * th) - 0.22 * Math.max(0, -Math.sin(th));
        const px = qx + rx * horse * Math.cos(th), pz = qz + rz * horse * Math.sin(th);
        return [px, terrainY(px, pz), pz];
      });
      lines(a, pts, false, gold, 0.95);
    }
  }

  if (st.staging > 0.01) {
    const sProg = st.staging / UNBUILT_OUTCROP_MT;
    const sx = kx - baseHW - 0.14, sz = kz + 0.18, shw = 0.066 * Math.sqrt(sProg), sh = 0.020 * sProg;
    box3D(a, [sx, unbuiltTablelandY(sx, sz) + sh, sz], [shw, sh, shw], gold, gold, 0.85);
  }

  // Quarry limestone arc + Aswan red-granite monolith delivery arc (43..64 m Pagoda!)
  const yBuiltM = st.pBuild1 * UNBUILT_KHUFU.h;
  const b1 = st.pBuild1 > 0.01 && st.pBuild1 < 0.99 && st.pCarve1 < 0.02;
  const b2 = !st.inStub && st.pBuild2 > 0.01 && st.pBuild2 < 0.99;
  if (b1 || b2) {
    const tgt = b1
      ? [kx, UNBUILT_Y_BASE + (UNBUILT_KHUFU.h / UNBUILT_SCALE_M) * st.pBuild1, kz + 0.08]
      : [UNBUILT_KHAFRE.pos[0], unbuiltTablelandY(UNBUILT_KHAFRE.pos[0], UNBUILT_KHAFRE.pos[1]) + (UNBUILT_KHAFRE.h / UNBUILT_SCALE_M) * st.pBuild2, UNBUILT_KHAFRE.pos[1] + 0.08];
    const src = [qx, terrainY(qx, qz), qz];
    const pk  = [(src[0] + tgt[0]) * 0.5, Math.max(tgt[1], UNBUILT_Y_BASE) + 0.18, (src[2] + tgt[2]) * 0.5];
    const arcPts = seq(13).map(s => { const t = s / 12, mt = 1 - t; return [mt*mt*src[0]+2*mt*t*pk[0]+t*t*tgt[0], mt*mt*src[1]+2*mt*t*pk[1]+t*t*tgt[1], mt*mt*src[2]+2*mt*t*pk[2]+t*t*tgt[2]]; });
    lines(a, arcPts, false, gold, 1.3);
  }
  if (b1 && yBuiltM >= 38.0 && yBuiltM <= 68.0) {
    const aSrc = [0.55, unbuiltTablelandY(0.55, 0.72), 0.72], pTgt = [kx + 0.01, UNBUILT_Y_BASE + yBuiltM / UNBUILT_SCALE_M, kz - 0.03];
    const mid = [0.10, pTgt[1] + 0.22, 0.38];
    const gPts = seq(13).map(s => { const t = s / 12, mt = 1 - t; return [mt*mt*aSrc[0]+2*mt*t*mid[0]+t*t*pTgt[0], mt*mt*aSrc[1]+2*mt*t*mid[1]+t*t*pTgt[1], mt*mt*aSrc[2]+2*mt*t*mid[2]+t*t*pTgt[2]]; });
    lines(a, gPts, false, coral, 1.5);
    for (let d = 0; d < 3; d++) {
      const t = (u * 0.55 + d / 3) % 1, mt = 1 - t;
      a.dot([mt*mt*aSrc[0]+2*mt*t*mid[0]+t*t*pTgt[0], mt*mt*aSrc[1]+2*mt*t*mid[1]+t*t*pTgt[1], mt*mt*aSrc[2]+2*mt*t*mid[2]+t*t*pTgt[2]], 3.1, rgb(a, coral), true);
    }
  }
}

// Khufu's Interior Passages & 5-Tier Aswan Red-Granite King's Chamber Pagoda (+43.0..65.0 m), rising course-by-course with yBuiltM!
function drawUnbuiltInteriorPagoda(a, st, u = 0, cutaway = false) {
  const [kx, kz] = UNBUILT_KHUFU.pos, y0 = UNBUILT_Y_BASE;
  const toW = (xm, ym, zm) => [kx + xm / UNBUILT_SCALE_M, y0 + ym / UNBUILT_SCALE_M, kz + zm / UNBUILT_SCALE_M];
  const boxM = (xC, yBot, zC, wx, hy, wz, fCol, eCol) => {
    box3D(a, toW(xC, yBot + hy * 0.5, zC), [wx * 0.5 / UNBUILT_SCALE_M, hy * 0.5 / UNBUILT_SCALE_M, wz * 0.5 / UNBUILT_SCALE_M], fCol, eCol, 0.95);
  };
  const pT = st.pTerrace, yBuiltM = st.pBuild1 * UNBUILT_KHUFU.h;

  // Subterranean shaft & -30 m chamber cut into living rock during Stage 1
  if (pT > 0.05) {
    const sp = clampUnit((pT - 0.05) / 0.90);
    lines(a, [toW(3.5, 0, 67.3), toW(3.5, -30.0 * sp, lerpNum(67.3, 6.4, sp))], false, cyan, 1.45);
    if (sp > 0.82) boxM(1.5, -32.5, -5.5, 14.0, 5.0, 8.5, blue, cyan);
  }
  if (yBuiltM <= 0.5) return;

  // Descending upper leg (+17 m North Entrance), Ascending Passage (+6..21.4 m), Queen's Chamber (+21.4 m), Corbelled Grand Gallery (+21.4..43 m)
  const yDesc = Math.min(17.0, yBuiltM);
  lines(a, [toW(3.5, 0, 67.3), toW(3.5, yDesc, lerpNum(67.3, 101.8, yDesc / 17.0))], false, cyan, 1.45);
  if (yBuiltM > 6.0) {
    const fA = clampUnit((yBuiltM - 6.0) / 15.4);
    lines(a, [toW(3.5, 6.0, 79.5), toW(3.5, lerpNum(6.0, 21.4, fA), lerpNum(79.5, 48.2, fA))], false, cyan, 1.5);
  }
  if (yBuiltM > 21.4) {
    const fQ = clampUnit((yBuiltM - 21.4) / 6.2);
    lines(a, [toW(3.5, 21.4, 48.2), toW(3.5, 21.4, 2.8)], false, cyan, 1.3);
    boxM(1.5, 21.4, 0.0, 6.5, 4.8 * fQ, 5.6, ivory, ivory);
    const fGG = clampUnit((yBuiltM - 21.4) / 21.6), zE = lerpNum(48.2, 5.5, fGG), yE = lerpNum(21.4, 43.0, fGG);
    quad(a, toW(3.5, 21.4, 48.2), toW(3.5, yE, zE), toW(3.5, Math.min(yBuiltM, yE + 8.5), zE), toW(3.5, Math.min(yBuiltM, 30.0), 48.2), gold, ivory, 1.2);
  }

  // THE 5-TIER RED-GRANITE KING'S CHAMBER PAGODA (+43.0 m -> +65.2 m: Davison, Wellington, Nelson, Lady Arbuthnot, Campbell + Chevron Gable!)
  if (yBuiltM > 42.5) {
    const zKC = -8.5, xKC = 1.0, wEW = 12.8, wNS = 7.2;
    const hKC = Math.min(6.0, Math.max(0.4, yBuiltM - 43.0));
    boxM(2.5, 43.0, 1.0, 3.6, Math.min(3.8, hKC), 3.4, coral, coral); // Antechamber
    boxM(xKC, 43.0, zKC, wEW, hKC, wNS, coral, ivory);                // Red-granite King's Chamber
    if (yBuiltM > 43.8) boxM(xKC - 3.2, 43.2, zKC, 2.4, 1.3, 1.3, ivory, ivory); // Sarcophagus
    const beamCounts = [9, 9, 9, 8, 8];
    for (let tIdx = 0; tIdx < 5; tIdx++) {
      const ty = 49.2 + tIdx * 2.4;
      if (yBuiltM < ty) break;
      const bp = clampUnit((yBuiltM - ty) / 1.4);
      const eaveEW = (wEW + 2.6 - tIdx * 0.18), eaveNS = wNS + 2.4 - tIdx * 0.12;
      boxM(xKC, ty, zKC, eaveEW * bp, 1.15, eaveNS, coral, ivory);
      // Draw the exact 9, 9, 9, 8, 8 = 43 individual North-South Aswan granite ceiling monoliths!
      const nB = beamCounts[tIdx];
      for (let jb = 1; jb < nB; jb++) {
        const bx = xKC - eaveEW * 0.5 + (jb / nB) * eaveEW;
        if (Math.abs(bx - xKC) <= eaveEW * 0.5 * bp) {
          lines(a, [toW(bx, ty + 1.16, zKC - eaveNS * 0.5), toW(bx, ty + 1.16, zKC + eaveNS * 0.5)], false, ivory, 0.75);
        }
      }
    }
    if (yBuiltM > 60.1) {
      const gP = clampUnit((yBuiltM - 60.1) / 4.2), yRidge = lerpNum(60.2, 65.4, gP);
      const xL = xKC - (wEW * 0.5 + 1.4), xR = xKC + (wEW * 0.5 + 1.4), zN = zKC + (wNS * 0.5 + 2.4), zS = zKC - (wNS * 0.5 + 2.4);
      const nw = toW(xL, 60.2, zN), ne = toW(xR, 60.2, zN), sw = toW(xL, 60.2, zS), se = toW(xR, 60.2, zS), rW = toW(xL, yRidge, zKC), rE = toW(xR, yRidge, zKC);
      quad(a, nw, ne, rE, rW, gold, ivory, 1.3);
      quad(a, se, sw, rW, rE, gold, ivory, 1.3);
      // 11 East-West paired limestone gable rafters (22 blocks) + load-diversion arch thrust vectors above the Grand Gallery!
      for (let pr = 1; pr < 11; pr++) {
        const rx = lerpNum(xL, xR, pr / 11);
        lines(a, [toW(rx, 60.2, zN), toW(rx, yRidge, zKC), toW(rx, 60.2, zS)], false, ivory, 0.7);
      }
      if (cutaway && yBuiltM > 72.0) {
        const pTop = toW(xKC, Math.min(yBuiltM, 86.0), zKC), pAp = toW(xKC, 65.6, zKC);
        const pNOut = toW(xKC, 57.5, zN + 6.5), pSOut = toW(xKC, 57.5, zS - 6.5);
        lines(a, [pTop, pAp], false, gold, 1.4);
        lines(a, [pAp, pNOut], false, jade, 1.55);
        lines(a, [pAp, pSOut], false, jade, 1.55);
        const f = (u * 0.8) % 1;
        a.dot(mix(pAp, pNOut, f), 2.5, rgb(a, jade), true);
        a.dot(mix(pAp, pSOut, f), 2.5, rgb(a, jade), true);
      }
    }
    if (yBuiltM > 45.0) {
      const ySh = Math.min(79.5, yBuiltM), dy = ySh - 45.0;
      lines(a, [toW(xKC, 45.0, zKC + wNS * 0.5), toW(xKC, ySh, zKC + wNS * 0.5 + dy / Math.tan((32.5 * Math.PI) / 180))], false, cyan, 1.15);
      lines(a, [toW(xKC, 45.0, zKC - wNS * 0.5), toW(xKC, ySh, zKC - wNS * 0.5 - dy)], false, cyan, 1.15);
    }
  }
}

// Khafre's Ground-Level Bedrock-Trench Belzoni Gable (0 m, 16 rafters, SF 7.3x) & Menkaure's -15.5 m Red-Granite Barrel-Vault Gable (18 blocks, SF 51.6x)!
function drawUnbuiltKhafreMenkaureVaults(a, st, cutaway = false) {
  if (st.inStub) return;
  const showInside = cutaway || !a.flag('faces');
  // 1. Khafre: Belzoni's Chamber sunk into living bedrock trench (zero superstructure beam settlement!) + 8 pairs (16 blocks) of 53° limestone gable rafters
  if (st.pBuild2 > 0.005 && (showInside || st.pBuild2 < 0.22)) {
    const [hx, hz] = UNBUILT_KHAFRE.pos, yH = unbuiltTablelandY(hx, hz);
    const toH = (xm, ym, zm) => [hx + xm / UNBUILT_SCALE_M, yH + ym / UNBUILT_SCALE_M, hz + zm / UNBUILT_SCALE_M];
    box3D(a, toH(0, -1.6, 0), [7.1 / UNBUILT_SCALE_M, 2.2 / UNBUILT_SCALE_M, 2.6 / UNBUILT_SCALE_M], gray, cyan, 0.9);
    const gP = clampUnit(st.pBuild2 / 0.10), yR = lerpNum(0.5, 4.6, gP);
    const nw = toH(-7.2, 0.4, 3.2), ne = toH(7.2, 0.4, 3.2), sw = toH(-7.2, 0.4, -3.2), se = toH(7.2, 0.4, -3.2);
    const rW = toH(-7.2, yR, 0), rE = toH(7.2, yR, 0);
    quad(a, nw, ne, rE, rW, ivory, gold, 1.15);
    quad(a, se, sw, rW, rE, ivory, gold, 1.15);
    for (let pr = 1; pr < 8; pr++) {
      const rx = lerpNum(-7.2, 7.2, pr / 8);
      lines(a, [toH(rx, 0.4, 3.2), toH(rx, yR, 0), toH(rx, 0.4, -3.2)], false, gold, 0.65);
    }
    lines(a, [toH(4.5, 11.5 * Math.min(1, st.pBuild2 * 8), 96.0), toH(4.5, -1.5, 22.0), toH(0, -1.5, 2.6)], false, cyan, 1.2);
  }
  // 2. Menkaure: Subterranean -15.5 m Red-Granite Burial Chamber + 9 pairs (18 blocks) of cantilevered red-granite gable rafters hollowed into a barrel vault!
  if (st.pBuild3 > 0.005 || st.pCarve2 > 0.85) {
    const [mx, mz] = UNBUILT_MENKAURE.pos, yM = unbuiltTablelandY(mx, mz);
    const toM = (xm, ym, zm) => [mx + xm / UNBUILT_SCALE_M, yM + ym / UNBUILT_SCALE_M, mz + zm / UNBUILT_SCALE_M];
    if (showInside || st.pBuild3 < 0.25) {
      box3D(a, toM(-1.0, -14.2, 0), [4.2 / UNBUILT_SCALE_M, 2.0 / UNBUILT_SCALE_M, 2.2 / UNBUILT_SCALE_M], coral, ivory, 0.95);
      const nw = toM(-5.2, -12.2, 2.4), ne = toM(3.2, -12.2, 2.4), sw = toM(-5.2, -12.2, -2.4), se = toM(3.2, -12.2, -2.4);
      const rW = toM(-5.2, -9.4, 0), rE = toM(3.2, -9.4, 0);
      quad(a, nw, ne, rE, rW, coral, ivory, 1.15);
      quad(a, se, sw, rW, rE, coral, ivory, 1.15);
      for (let pr = 1; pr < 9; pr++) {
        const rx = lerpNum(-5.2, 3.2, pr / 9);
        lines(a, [toM(rx, -12.2, 2.4), toM(rx, -9.4, 0), toM(rx, -12.2, -2.4)], false, ivory, 0.65);
      }
      lines(a, [toM(0, 4.0 * Math.min(1, st.pBuild3 * 6), 44.0), toM(0, -13.5, 4.0)], false, cyan, 1.2);
    }
  }
}

function drawUnbuiltNotchedStep(a, cx, cz, y0, y1, hw, cn, innerNextHW, cutaway = false) {
  const s = Math.max(0, hw - cn);
  if (cutaway) {
    const westPts = cn > 1e-4
      ? [[0, hw], [-s, hw], [-s, s], [-hw, s], [-hw, -s], [-s, -s], [-s, -hw], [0, -hw]]
      : [[0, hw], [-hw, hw], [-hw, -hw], [0, -hw]];
    for (let i = 0; i < westPts.length - 1; i++) {
      const [xA, zA] = westPts[i], [xB, zB] = westPts[i + 1];
      const bA = [cx + xA, y0, cz + zA], bB = [cx + xB, y0, cz + zB], tA = [cx + xA, y1, cz + zA], tB = [cx + xB, y1, cz + zB];
      if (a.flag('faces')) a.face([bA, bB, tB, tA], rgb(a, gold));
      lines(a, [tA, tB], false, gold, 0.85);
    }
    lines(a, [[cx, y0, cz + hw], [cx, y1, cz + hw]], false, ivory, 1.15);
    lines(a, [[cx, y0, cz - hw], [cx, y1, cz - hw]], false, ivory, 1.15);
    const inHW = Math.max(0, Math.min(s, innerNextHW));
    if (a.flag('faces') && s - inHW > 0.002) {
      a.face([[cx - s, y1, cz + inHW], [cx, y1, cz + inHW], [cx, y1, cz + hw], [cx - s, y1, cz + hw]], rgb(a, gold));
      a.face([[cx - s, y1, cz - hw], [cx, y1, cz - hw], [cx, y1, cz - inHW], [cx - s, y1, cz - inHW]], rgb(a, gold));
      a.face([[cx - hw, y1, cz - s], [cx - inHW, y1, cz - inHW], [cx - inHW, y1, cz + inHW], [cx - hw, y1, cz + s]], rgb(a, gold));
    }
    return;
  }
  const ringXZ = cn > 1e-4 ? [
    [-s,  hw], [ s,  hw], [ s,  s], [ hw,  s],
    [ hw, -s], [ s, -s], [ s, -hw], [-s, -hw],
    [-s, -s], [-hw, -s], [-hw,  s], [-s,  s],
  ] : [[-hw, hw], [hw, hw], [hw, -hw], [-hw, -hw]];
  const M = ringXZ.length;
  for (let i = 0; i < M; i++) {
    const [xA, zA] = ringXZ[i], [xB, zB] = ringXZ[(i + 1) % M];
    const bA = [cx + xA, y0, cz + zA], bB = [cx + xB, y0, cz + zB];
    const tA = [cx + xA, y1, cz + zA], tB = [cx + xB, y1, cz + zB];
    if (a.flag('faces')) a.face([bA, bB, tB, tA], rgb(a, gold));
    lines(a, [tA, tB], false, gold, 0.85);
    if (i % 3 === 0 || cn <= 1e-4) lines(a, [bA, tA], false, gold, 0.65);
  }
  const inHW = Math.max(0, Math.min(s, innerNextHW));
  if (a.flag('faces') && s - inHW > 0.002) {
    const strips = [
      [[-s, inHW], [ s, inHW], [ s,  hw], [-s,  hw]],
      [[-s, -hw],  [ s, -hw],  [ s, -inHW], [-s, -inHW]],
      [[ inHW, -inHW], [ hw, -s], [ hw,  s], [ inHW,  inHW]],
      [[-hw, -s], [-inHW, -inHW], [-inHW,  inHW], [-hw,  s]],
    ];
    for (const stXZ of strips) a.face(stXZ.map(([dx, dz]) => [cx + dx, y1, cz + dz]), rgb(a, gold));
  }
}

function drawUnbuiltSite(a, site, pBuild, pCarve, mode, tPack, withSeams, u, cutaway = false) {
  if (pBuild <= 1e-4) return;
  const [cx, cz] = site.pos;
  const isKhufu = site === UNBUILT_KHUFU;
  const isKhafre = site === UNBUILT_KHAFRE;
  const isMenkaure = site === UNBUILT_MENKAURE;
  const isCut = cutaway;
  const yOrigin = isKhufu ? UNBUILT_Y_BASE : unbuiltTablelandY(cx, cz);
  const H = site.h / UNBUILT_SCALE_M, B = site.b / UNBUILT_SCALE_M, N = site.courses;
  const uBuilt = clampUnit(pBuild);
  const tipPeek = (pBuild >= 0.95 && pCarve < 0.09) ? 0.09 * spanUnit(pBuild, 0.95, 1.0) : 0;
  const effCarve = Math.max(pCarve, tipPeek);
  const uCut = 1 - effCarve;
  const scaffTopU = Math.min(uBuilt, uCut);
  const yTopM = scaffTopU * site.h;
  const isBuildingNow = pBuild > 0.01 && pBuild < 0.99 && pCarve < 0.02;
  const isCarvingNow  = pCarve > 0.01 && pCarve < 0.99;

  const maxScaffTiers = Math.ceil(scaffTopU * N - 1e-6);
  let activeDeckHW = 0, activeDeckCN = 0, activeDeckY = yOrigin;

  for (let k = 0; k < maxScaffTiers; k++) {
    const u0 = k / N, u1 = Math.min((k + 1) / N, scaffTopU);
    if (u1 - u0 <= 1e-4) continue;
    const tierFrac = (u1 - u0) * N;
    const y0 = yOrigin + u0 * H, y1 = yOrigin + u1 * H;
    const g = unbuiltStepGeomM(site, k, mode);
    if (!g.stepped) {
      const hw0 = 0.5 * B * (1 - u0), hw1 = 0.5 * B * (1 - u1);
      const b0 = [cx - hw0, y0, cz - hw0], b1 = [cx + hw0, y0, cz - hw0], b2 = [cx + hw0, y0, cz + hw0], b3 = [cx - hw0, y0, cz + hw0];
      const t0 = [cx - hw1, y1, cz - hw1], t1 = [cx + hw1, y1, cz - hw1], t2 = [cx + hw1, y1, cz + hw1], t3 = [cx - hw1, y1, cz + hw1];
      quad(a, b0, b1, t1, t0, ivory, null, 0.6);
      quad(a, b1, b2, t2, t1, ivory, null, 0.6);
      quad(a, b2, b3, t3, t2, ivory, null, 0.6);
      quad(a, b3, b0, t0, t3, ivory, null, 0.6);
      activeDeckHW = hw1; activeDeckCN = 0; activeDeckY = y1;
    } else {
      const fullHW = (0.5 * g.w0) / UNBUILT_SCALE_M, fullCN = g.notchM / UNBUILT_SCALE_M;
      const isTop = (k === maxScaffTiers - 1);
      const shaveIn = (isTop && isCarvingNow && tierFrac < 0.35) ? (tierFrac / 0.35) : 1.0;
      const hw = lerpNum(0.5 * B * (1 - u0), fullHW, shaveIn), cn = fullCN * shaveIn;
      const nextIn = !isTop ? (0.5 * unbuiltStepGeomM(site, k + 1, mode).w0) / UNBUILT_SCALE_M : (uBuilt > uCut ? 0.5 * B * (1 - u1) : 0);
      drawUnbuiltNotchedStep(a, cx, cz, y0, y1, hw, cn, nextIn, isCut);
      activeDeckHW = hw; activeDeckCN = cn; activeDeckY = y1;
    }
  }

  if (activeDeckHW > 0.005 && effCarve < 0.99) {
    const s = Math.max(0, activeDeckHW - activeDeckCN);
    const ring = activeDeckCN > 1e-4 ? [
      [-s, activeDeckHW], [s, activeDeckHW], [s, s], [activeDeckHW, s],
      [activeDeckHW, -s], [s, -s], [s, -activeDeckHW], [-s, -activeDeckHW],
      [-s, -s], [-activeDeckHW, -s], [-activeDeckHW, s], [-s, s],
    ] : [[-activeDeckHW, activeDeckHW], [activeDeckHW, activeDeckHW], [activeDeckHW, -activeDeckHW], [-activeDeckHW, -activeDeckHW]];
    lines(a, ring.map(([dx, dz]) => [cx + dx, activeDeckY, cz + dz]), true, isCarvingNow ? coral : ivory, isCarvingNow ? 1.5 : 1.3);
    if (a.flag('faces') && uBuilt <= uCut + 1e-4) {
      a.face([[-s, -s], [s, -s], [s, s], [-s, s]].map(([dx, dz]) => [cx + dx, activeDeckY, cz + dz]), rgb(a, gold));
    }
    if (isCarvingNow) {
      const pyrHW = 0.5 * B * (1 - scaffTopU);
      for (let side = 0; side < 4; side++) {
        const pulse = (u * 1.3 + side * 0.25) % 1, rad = lerpNum(pyrHW, activeDeckHW * 1.04, pulse), drop = pulse * 0.024, lat = Math.sin(u * 2.1 + side) * s * 0.45;
        const pt = side === 0 ? [cx + lat, activeDeckY - drop, cz + rad] : side === 1 ? [cx + rad, activeDeckY - drop, cz - lat] : side === 2 ? [cx - lat, activeDeckY - drop, cz - rad] : [cx - rad, activeDeckY - drop, cz + lat];
        a.dot(pt, 2.7, rgb(a, gold), true);
      }
    }
  }

  // Smoothly plane-clipped 3D triangular WEDGE TONGUES + sledges climbing UP (Build) or descending DOWN (Carve)
  if (tPack) {
    for (const tg of tPack.list) {
      if (yTopM <= tg.y0 + 0.05) continue;
      if (isCut && (tg.face === 1 || ((tg.face === 0 || tg.face === 2) && tg.r0In[0] > 8 && tg.r1In[0] > 8))) continue;
      const fClip = clampUnit((yTopM - tg.y0) / (tg.y1 - tg.y0));
      const clampX = m => isCut ? [Math.min(0, m[0]), m[1], m[2]] : m;
      const toW = m => { const cm = clampX(m); return [cx + cm[0] / UNBUILT_SCALE_M, yOrigin + cm[1] / UNBUILT_SCALE_M, cz + cm[2] / UNBUILT_SCALE_M]; };
      const rClipIn = mix(tg.r0In, tg.r1In, fClip), rClipOut = mix(tg.r0Out, tg.r1Out, fClip);
      const cBotIn = mix(tg.r0In, tg.cBotEndIn, fClip), cBotOut = mix(tg.r0Out, tg.cBotEndOut, fClip);
      const rq = [tg.r0In, tg.r0Out, rClipOut, rClipIn].map(toW), ct = [tg.r0Out, cBotOut, rClipOut].map(toW), eq = [cBotOut, cBotIn, rClipIn, rClipOut].map(toW);
      quad(a, rq[0], rq[1], rq[2], rq[3], blue, blue, 0.95);
      if (a.flag('faces')) {
        a.face(ct, rgb(a, gold));
        a.face(eq, rgb(a, fClip < 0.98 && isCarvingNow ? coral : gold));
      }
      lines(a, [ct[0], ct[1], ct[2]], false, gold, 0.8);
      if (fClip > 0.92) {
        const p3 = toW(tg.postM);
        a.dot([p3[0], p3[1] + 0.004, p3[2]], 2.0, rgb(a, ivory), true);
      }
      if ((isBuildingNow || isCarvingNow) && tg.face === 0 && fClip > 0.25) {
        const rawP = (u * 0.9 + tg.k * 0.37 + tg.leg * 0.5) % 1;
        const sF = (isCarvingNow ? (1 - rawP) : rawP) * fClip;
        a.dot(toW(mix(tg.midStart, tg.midEnd, sF)), 2.5, rgb(a, isCarvingNow ? gold : ivory), true);
      }
    }
  }

  // Smooth, un-stepped, razor-sharp inner pyramid emerging above the lowering scaffolding collar (with Aswan red-granite lower courses on Menkaure & Khafre!)
  if (uBuilt > uCut + 1e-4) {
    const bands = 6;
    for (let b = 0; b < bands; b++) {
      const v0 = lerpNum(uCut, uBuilt, b / bands), v1 = lerpNum(uCut, uBuilt, (b + 1) / bands);
      const vMid = 0.5 * (v0 + v1);
      const isGraniteBand = pCarve >= 0.08 && ((isMenkaure && vMid < 0.245) || (isKhafre && vMid < 0.035));
      const pCol = pCarve < 0.08 ? gold : (isGraniteBand ? coral : ivory);
      const y0 = yOrigin + v0 * H, y1 = yOrigin + v1 * H;
      const hw0 = 0.5 * B * (1 - v0), hw1 = 0.5 * B * (1 - v1);
      const xR0 = isCut ? 0 : hw0, xR1 = isCut ? 0 : hw1;
      const p0 = [cx - hw0, y0, cz - hw0], p1 = [cx + xR0, y0, cz - hw0], p2 = [cx + xR0, y0, cz + hw0], p3 = [cx - hw0, y0, cz + hw0];
      const q0 = [cx - hw1, y1, cz - hw1], q1 = [cx + xR1, y1, cz - hw1], q2 = [cx + xR1, y1, cz + hw1], q3 = [cx - hw1, y1, cz + hw1];
      if (a.flag('faces')) {
        if (hw1 < 1e-4) {
          const ap = [cx, y1, cz];
          const tris = isCut ? [[p0, p1, ap], [p2, p3, ap], [p3, p0, ap]] : [[p0, p1, ap], [p1, p2, ap], [p2, p3, ap], [p3, p0, ap]];
          tris.forEach(tri => a.face(tri, rgb(a, pCol)));
        } else {
          const qds = isCut ? [[p0, p1, q1, q0], [p2, p3, q3, q2], [p3, p0, q0, q3]] : [[p0, p1, q1, q0], [p1, p2, q2, q1], [p2, p3, q3, q2], [p3, p0, q0, q3]];
          qds.forEach(qd => a.face(qd, rgb(a, pCol)));
        }
      }
    }
    const yCollar = yOrigin + uCut * H, hwCollar = 0.5 * B * (1 - uCut);
    const yPeak   = yOrigin + uBuilt * H, hwPeak = 0.5 * B * (1 - uBuilt);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) =>
      lines(a, [[cx + sx * hwPeak, yPeak, cz + sz * hwPeak], [cx + sx * hwCollar, yCollar, cz + sz * hwCollar]], false, ivory, 1.55));
    lines(a, [[cx - hwCollar, yCollar, cz - hwCollar], [cx + hwCollar, yCollar, cz - hwCollar], [cx + hwCollar, yCollar, cz + hwCollar], [cx - hwCollar, yCollar, cz + hwCollar]], true, ivory, 1.15);
  }

  // Four exterior sight lines to apex (Preprint §4)
  if (site === UNBUILT_KHUFU && pBuild >= 0.95 && pCarve < 0.92) {
    const apex = [cx, yOrigin + H, cz], out = 0.5 * B * 1.16;
    [[-out, -out], [out, -out], [out, out], [-out, out]].forEach(([ox, oz]) =>
      lines(a, [[cx + ox, yOrigin, cz + oz], apex], false, jade, 0.9));
  }

  if (withSeams && pCarve > 0.35) {
    for (const off of [-0.24, 0.21]) {
      for (let face = 0; face < 4; face++) {
        for (let s = 1; s < 7; s += 2) {
          const uu0 = Math.max(uCut + 0.02, 0.10 + (s / 7) * 0.75);
          const uu1 = Math.max(uCut + 0.02, 0.10 + ((s + 0.65) / 7) * 0.75);
          if (uu1 <= uu0 + 0.01) continue;
          const ptAt = uu => {
            const hw = 0.5 * B * (1 - uu) + 0.003, lat = off * B * (1 - uu), yy = yOrigin + uu * H;
            return face === 0 ? [cx + lat, yy, cz + hw] : face === 1 ? [cx + lat, yy, cz - hw]
              : face === 2 ? [cx + hw, yy, cz + lat] : [cx - hw, yy, cz + lat];
          };
          lines(a, [ptAt(uu0), ptAt(uu1)], false, blue, 1.1);
        }
      }
    }
  }
}

function unbuiltPyramid(a, uOffset = 0, period = 64, cutaway = false, lean = false) {
  const n = frame(a, period), u = Math.min(63.999, uOffset + n + a.phase);
  const st = unbuiltPyramidState(u);

  // 1. Continuous sloping Mokattam tableland (Turn 0 untouched -> perimeter socket cut + flush quarry opening)
  drawUnbuiltEarthworks(a, st, u, cutaway);

  // 2. Sites + Khufu Interior Passages & 5-Tier Aswan Red-Granite King's Chamber Pagoda (+43..65 m)
  const tPack = UNBUILT_TONGUES[st.sch];
  drawUnbuiltSite(a, UNBUILT_KHUFU, st.pBuild1, st.pCarve1, st.sch, tPack, false, u, cutaway);
  drawUnbuiltInteriorPagoda(a, st, u, cutaway);
  if (!st.inStub) {
    drawUnbuiltSite(a, UNBUILT_KHAFRE, st.pBuild2, st.pCarve2, 'frustum', UNBUILT_TONGUES.khafre, true, u, cutaway);
    drawUnbuiltSite(a, UNBUILT_MENKAURE, st.pBuild3, st.pCarve3, 'frustum', UNBUILT_TONGUES.menkaure, false, u, cutaway);
    drawUnbuiltKhafreMenkaureVaults(a, st, cutaway);
  }

  // 3. Unbuilt scaffolding offcut haul streams from active carving collar
  const haul = (fromS, yOrig, toXZ, active, prog) => {
    if (!active && !a.flag('trails')) return;
    const yCol = yOrig + (fromS.h / UNBUILT_SCALE_M) * Math.max(0.06, 1 - prog);
    const hwCol = (0.5 * fromS.b / UNBUILT_SCALE_M) * Math.min(0.95, 0.35 + 0.65 * prog);
    const p0 = [fromS.pos[0] + hwCol * 0.7, yCol, fromS.pos[1]];
    const pm = [(p0[0] + toXZ[0]) * 0.5, UNBUILT_Y_FLOOR + 0.025, (p0[2] + toXZ[1]) * 0.5];
    const p1 = [toXZ[0], UNBUILT_Y_FLOOR + 0.02, toXZ[1]];
    lines(a, [p0, pm, p1], false, active ? gold : quiet, active ? 1.2 : 0.75);
    if (active) {
      for (let b = 0; b < 5; b++) {
        const f = (u * 0.48 + b / 5) % 1;
        a.dot(f < 0.5 ? mix(p0, pm, f * 2) : mix(pm, p1, (f - 0.5) * 2), 2.8, rgb(a, gold), true);
      }
    }
  };
  haul(UNBUILT_KHUFU, UNBUILT_Y_BASE, st.inStub ? [0.22, 0.44] : UNBUILT_KHAFRE.pos, st.pCarve1 > 0.01 && (st.inStub ? st.pCarve1 < 0.99 : st.pBuild2 < 0.99), st.pCarve1);
  if (!st.inStub) haul(UNBUILT_KHAFRE, UNBUILT_Y_FLOOR, UNBUILT_MENKAURE.pos, st.pCarve2 > 0.01 && st.pBuild3 < 0.99, st.pCarve2);

  // 4. Annexes / 4th-Dynasty absorption & Video 13:16 1.00 Mt stacked reusable stone grid
  if (st.annexMass > 0.01) {
    const g = Math.min(1.2, Math.max(0.25, st.annexMass / 1.72));
    box3D(a, [0.22, UNBUILT_Y_FLOOR + 0.020 * g, 0.44], [0.12 * g, 0.020 * g, 0.060 * g], jade, jade, 0.85);
  }
  if (st.remainder > 0.02) {
    const rows = Math.max(1, Math.round(4 * st.remainder));
    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < rows; r++) {
        const bx = 0.86 + (c - 1) * 0.055, by = UNBUILT_Y_FLOOR + r * 0.018 + 0.012, bz = 0.34;
        quad(a, [bx - 0.02, by, bz - 0.016], [bx + 0.02, by, bz - 0.016], [bx + 0.02, by, bz + 0.016], [bx - 0.02, by, bz + 0.016], gold, gold, 0.85);
      }
    }
  }

  // 5. Optional guides (8:02 base-angle error missing apex + Preprint Fig. 17 5.38M m³ straight-ramp earth cube) under `trails`
  if (a.flag('trails')) {
    const [cx, cz] = UNBUILT_KHUFU.pos, B = UNBUILT_KHUFU.b / UNBUILT_SCALE_M, H = UNBUILT_KHUFU.h / UNBUILT_SCALE_M;
    const eL = [cx - 0.055, UNBUILT_Y_BASE + H * 1.06, cz + 0.03], eR = [cx + 0.065, UNBUILT_Y_BASE + H * 0.95, cz - 0.03];
    lines(a, [[cx - B * 0.5, UNBUILT_Y_BASE, cz], eL], false, coral, 1.2);
    lines(a, [[cx + B * 0.5, UNBUILT_Y_BASE, cz], eR], false, coral, 1.2);
    a.dot(eL, 2.8, rgb(a, coral), false);
    a.dot(eR, 2.8, rgb(a, coral), false);
    const side = Math.cbrt(5.38e6) / UNBUILT_SCALE_M;
    box3D(a, [-1.04, UNBUILT_Y_FLOOR + side * 0.5, -0.36], [side * 0.5, side * 0.5, side * 0.5], null, coral, 0.85);
  }

  // `lean` (pagoda study only): at most two labels on the figure, the pagoda first; the rest are spoken in the caption.
  const leanWords = [];
  const rawLabel = a.label.bind(a);
  const leanLabels = [];
  if (lean) a = new Proxy(a, { get: (t, k) => (k === 'label' ? (p, text) => { leanLabels.push([p, text]); } : (typeof t[k] === 'function' ? t[k].bind(t) : t[k])) });
  if (a.flag('labels')) {
    if (u < 0.36 && !st.inStub) {
      a.label([0, unbuiltTablelandY(0, 0) + 0.12, 0], 'Turn 0 · Untouched sloping Mokattam tableland');
    } else {
      a.label([UNBUILT_KHUFU.pos[0], UNBUILT_Y_FLOOR - 0.07, UNBUILT_KHUFU.pos[1] + 0.50],
        `Khufu ${st.mass1.toFixed(2)} Mt (${st.inStub ? '42 m collar above 120 m' : '80 m stepped collar'})`);
    }
    if ((st.quarryExcavated - st.staging) > 0.15) {
      a.label([UNBUILT_QUARRY_POS[0], UNBUILT_Y_FLOOR - 0.16, UNBUILT_QUARRY_POS[1] + 0.14],
        `Quarry −${(st.quarryExcavated - st.staging).toFixed(2)} Mt · zero imported fill`);
    }
    if (st.pBuild1 * UNBUILT_KHUFU.h > 43.0 && (cutaway || !a.flag('faces'))) {
      a.label([UNBUILT_KHUFU.pos[0] + 0.10, UNBUILT_Y_BASE + 56 / UNBUILT_SCALE_M, UNBUILT_KHUFU.pos[1] - 0.05],
        `King’s Chamber five-tier pagoda (+43–64 m · 9 m → 3.6 m ramps)`);
    }
    if (!st.inStub && st.pBuild2 > 0.02) {
      a.label([UNBUILT_KHAFRE.pos[0], UNBUILT_Y_FLOOR - 0.06, UNBUILT_KHAFRE.pos[1] + 0.44], `Khafre ${st.mass2.toFixed(2)} Mt`);
      if (st.pBuild3 > 0.02) a.label([UNBUILT_MENKAURE.pos[0], UNBUILT_Y_FLOOR - 0.05, UNBUILT_MENKAURE.pos[1] + 0.24], `Menkaure ${st.mass3.toFixed(2)} Mt`);
    }
  }

  if (lean && leanLabels.length) {
    // Pagoda label (the part under construction) leads, then the rest in order; show two, speak the others.
    const ordered = [...leanLabels.filter(l => l[1].startsWith('King')), ...leanLabels.filter(l => !l[1].startsWith('King'))];
    ordered.slice(0, 2).forEach(([p, text]) => rawLabel(p, text));
    ordered.slice(2).forEach(([, text]) => leanWords.push(text));
  }

  const builtSum = st.staging + st.mass1 + st.mass2 + st.mass3 + st.annexMass;
  const surpTxt = st.inStub
    ? `collar surplus ${(UNBUILT_SURPLUS.stub / 1e3).toFixed(1)}k m³ (38× less)`
    : `collar surplus ${(UNBUILT_SURPLUS.frustum / 1e6).toFixed(2)}M m³ (47%)`;
  if (leanWords.length) caption(a, leanWords.join(' · '));
  caption(a, `Stone balance: ${st.bedrock.toFixed(2)} bedrock + ${builtSum.toFixed(2)} built + ${st.transit.toFixed(2)} in transit + ${st.remainder.toFixed(2)} reserve = ${st.total.toFixed(2)} Mt · ${surpTxt} · wedge ramps ${tPack.gradeDeg.toFixed(1)}° · face ${UNBUILT_PYR_DEG.toFixed(2)}°`);
}

// An alt of The unbuilt pyramid: Khufu with its collar half down, looked at closer and closer, all the way down.
// The seams are drawn in gold for now. The figure's own: masonry on bedrock, collar against finished face, the
// quarry's edge. The drawing's: outline to courses, courses to stones, the collar to its stones, the earth to its
// surface, and at the last the stones of the faces to every stone behind them. The last turn returns.
const STONE_COURSES = 210, STONE_WIDTH_M = 1.27, STONE_HEIGHT_M = UNBUILT_KHUFU.h / STONE_COURSES;
const STONES = { faces: null };
const stonesInCourse = k => Math.max(1, Math.round(UNBUILT_KHUFU.b * (1 - (k + .5) / STONE_COURSES) / STONE_WIDTH_M));
function stonesBuild() {
  if (STONES.faces) return;
  const S = UNBUILT_SCALE_M, [cx, cz] = UNBUILT_KHUFU.pos, H = UNBUILT_KHUFU.h / S, B = UNBUILT_KHUFU.b / S, w = STONE_WIDTH_M / S;
  // one ring of a course, `deep` stones in from the face: the stones on the four sides of a square
  const ringOf = (k, deep, put) => {
    const n = stonesInCourse(k), m = n - 2 * deep, hw = .5 * B * (1 - (k + .5) / STONE_COURSES), y = UNBUILT_Y_BASE + (k + .5) / STONE_COURSES * H;
    const at = i => -hw + (i + .5) * 2 * hw / n;
    if (m === 1) { put(cx + at(deep), y, cz + at(deep)); return; }
    for (let i = deep; i < n - 1 - deep; i++) {
      put(cx + at(i), y, cz + at(deep)); put(cx + at(n - 1 - deep), y, cz + at(i));
      put(cx + at(n - 1 - i), y, cz + at(n - 1 - deep)); put(cx + at(deep), y, cz + at(n - 1 - i));
    }
  };
  // 1. the stones of the four faces, from the top course down
  const faces = [], facesUpTo = new Int32Array(STONE_COURSES + 1);
  for (let j = 0; j < STONE_COURSES; j++) { ringOf(STONE_COURSES - 1 - j, 0, (x, y, z) => faces.push(x, y, z)); facesUpTo[j + 1] = faces.length / 3; }
  // 2. every stone behind the faces, ordered by how many stones deep it lies
  const deepest = Math.floor((stonesInCourse(0) - 1) / 2), perDepth = new Int32Array(deepest + 2);
  for (let k = 0; k < STONE_COURSES; k++) { const n = stonesInCourse(k); for (let d = 1; 2 * d < n; d++) { const m = n - 2 * d; perDepth[d] += m === 1 ? 1 : 4 * (m - 1); } }
  const innerUpTo = new Int32Array(deepest + 2);
  for (let d = 1; d <= deepest; d++) innerUpTo[d] = innerUpTo[d - 1] + perDepth[d];
  const inner = new Float32Array(innerUpTo[deepest] * 3), cursor = Int32Array.from(innerUpTo);
  for (let k = 0; k < STONE_COURSES; k++) { const n = stonesInCourse(k); for (let d = 1; 2 * d < n; d++) ringOf(k, d, (x, y, z) => { const o = cursor[d - 1]++ * 3; inner[o] = x; inner[o + 1] = y; inner[o + 2] = z; }); }
  // 3. the collar's stones: the walls and the deck of each of its tiers, tier by tier from the top, each from its top down
  const N = UNBUILT_KHUFU.courses, dh = UNBUILT_KHUFU.h / N, collar = [], heights = [], tierFrom = new Int32Array(N + 1);
  for (let k = N - 1; k >= 0; k--) {
    tierFrom[N - 1 - k] = collar.length / 3;
    const g = unbuiltStepGeomM(UNBUILT_KHUFU, k, 'frustum'), hwM = .5 * g.w0, sM = hwM - g.notchM, yTopM = (k + 1) * dh;
    const inM = k < N - 1 ? .5 * unbuiltStepGeomM(UNBUILT_KHUFU, k + 1, 'frustum').w0 : .5 * UNBUILT_KHUFU.b * (1 - (k + 1) / N);
    const put = (xm, ym, zm) => { collar.push(cx + xm / S, UNBUILT_Y_BASE + ym / S, cz + zm / S); heights.push(ym); };
    // the deck, just under the tier's top: a lattice between this tier's wall and the next tier's
    const per = Math.max(2, Math.round(2 * hwM / STONE_WIDTH_M));
    for (let i = 0; i < per; i++) for (let j = 0; j < per; j++) {
      const xm = -hwM + (i + .5) * 2 * hwM / per, zm = -hwM + (j + .5) * 2 * hwM / per, ax = Math.abs(xm), az = Math.abs(zm);
      if (Math.max(ax, az) > inM && !(ax > sM && az > sM)) put(xm, yTopM - .01, zm);
    }
    // the walls: the twelve-sided notched ring, course by course from the top of the tier
    const ringM = [[-sM, hwM], [sM, hwM], [sM, sM], [hwM, sM], [hwM, -sM], [sM, -sM], [sM, -hwM], [-sM, -hwM], [-sM, -sM], [-hwM, -sM], [-hwM, sM], [-sM, sM]];
    const rows = Math.max(1, Math.round(dh / STONE_HEIGHT_M));
    for (let c = 0; c < rows; c++) {
      const ym = yTopM - (c + .5) * dh / rows;
      for (let e = 0; e < 12; e++) {
        const [x0, z0] = ringM[e], [x1, z1] = ringM[(e + 1) % 12], len = Math.hypot(x1 - x0, z1 - z0), count = Math.max(1, Math.round(len / STONE_WIDTH_M));
        for (let i = 0; i < count; i++) { const f = (i + .5) / count; put(x0 + (x1 - x0) * f, ym, z0 + (z1 - z0) * f); }
      }
    }
  }
  tierFrom[N] = collar.length / 3;
  // 4. the earth: the tableland's surface at the stone's own spacing, outward from Khufu's foot; not under the
  //    three pyramids, not in the socket round Khufu, not in the quarry
  const baseHW = .5 * B, [qx, qz] = UNBUILT_QUARRY_POS, bins = 256, far = 1.57, binOf = d => Math.min(bins - 1, Math.max(0, Math.floor((d - baseHW * 1.12) / (far - baseHW * 1.12) * bins)));
  const inQuarry = (x, z) => { const qdx = (x - qx) / .28, qdz = (z - qz) / .19, th = Math.atan2(qdz, qdx); return Math.hypot(qdx, qdz) / (1 + .14 * Math.cos(2 * th) - .22 * Math.max(0, -Math.sin(th))) < 1; };
  const under = (site, x, z) => Math.max(Math.abs(x - site.pos[0]), Math.abs(z - site.pos[1])) < .5 * site.b / S * 1.05;
  const perBin = new Int32Array(bins + 1), keepE = [];
  for (let x = -1.14 + w / 2; x < 1.20; x += w) for (let z = -.76 + w / 2; z < .82; z += w) {
    const d = Math.max(Math.abs(x - cx), Math.abs(z - cz));
    if (d < baseHW * 1.12 || under(UNBUILT_KHAFRE, x, z) || under(UNBUILT_MENKAURE, x, z) || inQuarry(x, z)) continue;
    keepE.push(x, z, binOf(d)); perBin[binOf(d) + 1]++;
  }
  const earthUpTo = new Int32Array(bins + 1);
  for (let b = 1; b <= bins; b++) earthUpTo[b] = earthUpTo[b - 1] + perBin[b];
  const earth = new Float32Array(earthUpTo[bins] * 3), spot = Int32Array.from(earthUpTo);
  for (let i = 0; i < keepE.length; i += 3) { const o = spot[keepE[i + 2]]++ * 3; earth[o] = keepE[i]; earth[o + 1] = unbuiltTablelandY(keepE[i], keepE[i + 1]) + .002; earth[o + 2] = keepE[i + 1]; }
  Object.assign(STONES, { faces: Float32Array.from(faces), facesUpTo, inner, innerUpTo, deepest, collar: Float32Array.from(collar), collarHeights: Float32Array.from(heights), tierFrom,
    earth, earthUpTo, bins, earthNear: baseHW * 1.12, earthFar: far, scratch: new Float32Array(60000 * 3) });
}
// How close the figure stands at the start of each turn: it travels in as the detail deepens, so that at the
// highest level a stone is several pixels wide, and stands there three turns before it returns.
const STONE_LENS = [1, 1.25, 1.6, 1.6, 1.6, 1.7, 1.8, 1.9, 2, 2.1, 2.2, 2.2, 2.7, 2.7, 2.7, 2.7], STONE_PERIOD = 16;
function stoneLens(turn, phase) {
  const t = ((turn % STONE_PERIOD) + STONE_PERIOD) % STONE_PERIOD, ph = clampUnit(phase), e = ph * ph * (3 - 2 * ph);
  const k = lerpNum(STONE_LENS[t], STONE_LENS[(t + 1) % STONE_PERIOD], e), g = (k - 1) / 1.7;
  const [cx, cz] = UNBUILT_KHUFU.pos;
  return [k, cx * g, (UNBUILT_Y_BASE + .12 * UNBUILT_KHUFU.h / UNBUILT_SCALE_M) * g, cz * g];
}
function everyStone(stage) {
  const [lens, lx, ly, lz] = stoneLens(stage.turn, stage.phase), near = q => [(q[0] - lx) * lens, (q[1] - ly) * lens, ((q[2] || 0) - lz) * lens];
  const a = Object.create(stage);
  a.line = (p, q, c = null, w = 1) => stage.line(near(p), near(q), c, w);
  a.dot = (p, r = 3, c = null, f = true) => stage.dot(near(p), r, c, f);
  a.face = (ps, c = null) => stage.face(ps.map(near), c);
  a.ring = (p, r, c = null, w = 1) => stage.ring(near(p), r * lens, c, w);
  a.cloud = (pts, from, to, light = 1, back = .3, still = false) => stage.cloud(pts, from, to, light * lens * lens, back, still, lens, lx, ly, lz);
  const t = frame(a, STONE_PERIOD), ph = clampUnit(a.phase), e = ph * ph * (3 - 2 * ph);
  // the base figure's own clock: held at 27, then on to 34 as the collar comes down, held, and back
  const U = t < 4 ? 27 : t < 11 ? 27 + (t - 4) + ph : t < 15 ? 34 : 34 - 7 * e;
  const view = Object.create(a);
  view.turn = Math.floor(Math.min(U, 63.999)); view.phase = U - view.turn; view.label = () => {}; view.caption = () => {};
  unbuiltPyramid(view, 0, 64);
  stonesBuild();
  const S = UNBUILT_SCALE_M, [cx, cz] = UNBUILT_KHUFU.pos, H = UNBUILT_KHUFU.h / S, B = UNBUILT_KHUFU.b / S, N = UNBUILT_KHUFU.courses;
  const cut = 1 - unbuiltPyramidState(U).pCarve1, back = t === 15;
  // the five seams of the drawing, each a number that only moves
  const s1 = t === 0 ? 1 - (1 - cut) * e : back ? Math.max(cut, (e - .35) / .65) : cut;      // outline below, courses above
  const s2 = t === 0 ? 1 : t === 1 ? 1 - (1 - cut) * e : back ? Math.max(cut, e) : cut;      // courses below, stones above
  const s3 = t < 2 || back ? 0 : t === 2 ? e : 1;                                     // how far down the collar its stones are shown
  const s4 = t < 3 ? 0 : t === 3 ? e : back ? 1 - e : 1;                                     // how far out over the earth
  const s5 = t < 11 ? 0 : t === 11 ? e : back ? Math.max(0, 1 - 2 * e) : 1;                  // how deep into the pyramid
  const ring = (v, color, width) => {
    const hw = .5 * B * (1 - v), y = UNBUILT_Y_BASE + v * H;
    if (hw > 1e-4) lines(a, [[cx - hw, y, cz - hw], [cx + hw, y, cz - hw], [cx + hw, y, cz + hw], [cx - hw, y, cz + hw]], true, color, width);
  };
  // every course between the first two seams: a ring of four lines
  for (let k = 0; k < STONE_COURSES; k++) { const v = (k + .5) / STONE_COURSES; if (v >= s1 && v < s2) ring(v, quiet, .5); }
  // every stone of the faces above the second seam
  const top = STONE_COURSES - Math.max(0, Math.min(STONE_COURSES, Math.ceil(STONE_COURSES * s2 - .5)));
  const shownFaces = top > 0 ? STONES.facesUpTo[top] : 0;
  if (shownFaces) a.cloud(STONES.faces, 0, shownFaces, .14, 1, true);
  // the collar's stones, from its top down to the third seam; the tier being taken down is drawn in as the base draws it
  let shownCollar = 0;
  const collarTopM = cut * UNBUILT_KHUFU.h, tiers = Math.ceil(cut * N - 1e-6), lowM = collarTopM * (1 - s3);
  if (s3 > 0 && tiers > 0) {
    const Hs = STONES.collarHeights, firstBelow = (from, to, yM) => { let lo = from, hi = to; while (lo < hi) { const mid = (lo + hi) >> 1; if (Hs[mid] > yM) lo = mid + 1; else hi = mid; } return lo; };
    for (let k = tiers - 1; k >= 0; k--) {
      const from = STONES.tierFrom[N - 1 - k], to = STONES.tierFrom[N - k];
      const i0 = firstBelow(from, to, collarTopM), i1 = firstBelow(from, to, lowM);          // heights fall along a tier's stones
      if (i1 <= i0) continue;
      const frac = (Math.min((k + 1) / N, cut) - k / N) * N;
      if (k === tiers - 1 && frac < .35) {
        // this tier is being shaved in toward the face: move its stones in with it
        const g = unbuiltStepGeomM(UNBUILT_KHUFU, k, 'frustum'), fullHW = .5 * g.w0 / S, hw = lerpNum(.5 * B * (1 - k / N), fullHW, frac / .35), f = hw / fullHW;
        const src = STONES.collar, dst = STONES.scratch, count = Math.min(i1 - i0, dst.length / 3);
        for (let i = 0; i < count; i++) { const o = (i0 + i) * 3, q = i * 3; dst[q] = cx + (src[o] - cx) * f; dst[q + 1] = src[o + 1]; dst[q + 2] = cz + (src[o + 2] - cz) * f; }
        a.cloud(dst, 0, count, .14, 1); shownCollar += count;
      } else { a.cloud(STONES.collar, i0, i1, .14, 1, true); shownCollar += i1 - i0; }
    }
  }
  // the earth's surface, out to the fourth seam
  const reach = STONES.earthNear + (STONES.earthFar - STONES.earthNear) * s4;
  const shownEarth = s4 > 0 ? STONES.earthUpTo[Math.min(STONES.bins, Math.ceil(s4 * STONES.bins))] : 0;
  if (shownEarth) a.cloud(STONES.earth, 0, shownEarth, .05 / lens, 1, true);     // the ground stays a quiet sheet as the figure nears
  // every stone behind the faces, in to the fifth seam
  const depth = Math.min(STONES.deepest, Math.floor(s5 * STONES.deepest + 1e-9)), shownInner = STONES.innerUpTo[depth];
  if (shownInner) a.cloud(STONES.inner, 0, shownInner, .0028, 1, true);
  // the seams, in gold for now
  ring(0, gold, 1.6);                                                                       // masonry on bedrock
  if (cut > .002 && cut < .998) ring(cut, gold, 1.6);                                       // collar against finished face
  const [qx, qz] = UNBUILT_QUARRY_POS;                                                      // the quarry's edge
  lines(a, seq(25).map(i => { const th = i / 24 * tau, horse = 1 + .14 * Math.cos(2 * th) - .22 * Math.max(0, -Math.sin(th)), x = qx + .28 * horse * Math.cos(th), z = qz + .19 * horse * Math.sin(th); return [x, unbuiltTablelandY(x, z), z]; }), false, gold, 1.6);
  if (s1 < .998 && s1 > cut + .002) ring(s1, gold, 1.2);
  if (s2 < .998 && s2 > Math.max(s1, cut) + .002) ring(s2, gold, 1.2);
  if (s3 > .002 && s3 < .998) {                                                             // travelling down the collar
    const k = Math.min(N - 1, Math.floor(lowM / (UNBUILT_KHUFU.h / N))), hw = .5 * unbuiltStepGeomM(UNBUILT_KHUFU, k, 'frustum').w0 / S, y = UNBUILT_Y_BASE + lowM / S;
    lines(a, [[cx - hw, y, cz - hw], [cx + hw, y, cz - hw], [cx + hw, y, cz + hw], [cx - hw, y, cz + hw]], true, gold, 1.2);
  }
  if (s4 > .002 && s4 < .998) {                                                             // travelling out over the earth
    const side = (x0, z0, x1, z1) => seq(9).map(i => { const x = lerpNum(x0, x1, i / 8), z = lerpNum(z0, z1, i / 8); return [x, unbuiltTablelandY(x, z) + .004, z]; });
    const inX = x => Math.max(-1.14, Math.min(1.20, x)), inZ = z => Math.max(-.76, Math.min(.82, z));     // not past the tableland's edge
    for (const [x0, z0, x1, z1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) lines(a, side(inX(cx + x0 * reach), inZ(cz + z0 * reach), inX(cx + x1 * reach), inZ(cz + z1 * reach)), false, gold, 1.2);
  }
  if (s5 > .002 && s5 < .998) {                                                             // travelling in: a smaller pyramid
    const inM = depth * STONE_WIDTH_M, hw = (.5 * UNBUILT_KHUFU.b - inM) / S, apex = [cx, UNBUILT_Y_BASE + H * (1 - 2 * inM / UNBUILT_KHUFU.b), cz];
    if (hw > 1e-3) {
      const y0 = UNBUILT_Y_BASE; lines(a, [[cx - hw, y0, cz - hw], [cx + hw, y0, cz - hw], [cx + hw, y0, cz + hw], [cx - hw, y0, cz + hw]], true, gold, 1.2);
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) lines(a, [[cx + sx * hw, y0, cz + sz * hw], apex], false, gold, 1.2); }
  }
  const num = v => v.toLocaleString('en-US'), coursePx = STONE_HEIGHT_M * a.scale * lens / S, stonePx = STONE_WIDTH_M * a.scale * lens / S, facesAll = STONES.facesUpTo[STONE_COURSES];
  caption(a, t === 0 ? 'Khufu with its collar half down · seams in gold · the outline'
    : t === 1 ? 'Every course above the collar · ' + coursePx.toFixed(2) + ' px each on this screen'
    : t === 2 ? num(shownFaces) + ' stones of the faces above the collar · next, the collar\'s own'
    : t === 3 ? num(shownFaces) + ' stones of the faces · ' + num(shownCollar) + ' of the collar · next, the earth'
    : t < 11 ? num(shownFaces) + ' of ' + num(facesAll) + ' stones of the faces · ' + num(shownCollar) + ' of the collar · the collar comes down'
    : t === 11 ? 'All ' + num(facesAll) + ' stones of the faces · next, every stone behind them'
    : t < 15 ? 'Every stone, inside and out · ' + num(facesAll + STONES.innerUpTo[STONES.deepest]) + ' · a stone is ' + stonePx.toFixed(1) + ' px here'
    : 'The return');
}

// ============================================================================
// CATALOG EXPORT (29 NATIVE 3D STAGE STUDIES)
// ============================================================================

const make = (id, title, group, period, previewTurn, sourceFile, details, draw, extra = {}) => ({
  id,
  title,
  group,
  period,
  previewTurn,
  style: '3d',
  source: 'archive/three-axes-and-spheres/' + sourceFile + '.html',
  details,
  draw,
  ...extra,
});

const LADDERS = 'Ladders and returning paths';
const CURVES = 'Curves and gravity';
const CORDS = 'Counting, cords and spectral geometry';

const diceStudies = [
  ['glyph-die', 'Glyph die', 'Turn six engraved faces through your own Unicode text and its reversible base-six packet.'],
  ['wordcel', 'Wordcel · the opening die', 'A six-faced glyph die opens continuously into a transparent tesseract. Read all 24 inscribed squares, a cubic cell, or the letters along your sightline.'],
  ['dreidel', 'Dreidel', 'Spin the four Hebrew letter faces of the Hanukkah top and read the rule for the pot.'],
].map(([id, title, details]) => ({
  id, title, details, group: 'Inscribed dice', standalone: true, period: 1,
  sharedPage: 'glyph-die', previewImage: '/dao/glyph-die/previews/' + id + '.png',
}));

export const studies = [
  ...diceStudies,
  // 1 · Ladders and returning paths
  glyphLadder,
  glyphPicture,
  glyphDreidel,
  glyphSator,
  glyphWordcel,
  ...games,
  make('jacobs-stairway-axes', 'Jacob’s Ladder · Stairway and return', LADDERS, 56, 10, 'jacobs_stairway_axes',
    'Set a foundation stone at zero along a single road, raise a seven-tier stepped sullām with messengers climbing and descending, open the four cardinal axes at right angles beneath an overarching dome, and close the returning shuv loop back to the stone (Genesis 28:10–17).',
    jacobsStairway),
  make('diotima-invariance-ladder', 'Diotima’s ladder', LADDERS, 36, 28, 'diotima_invariance_ladder',
    'Six rising steps from Symposium 211a–e: one body, two bodies sharing a form, what holds across all bodies, laws and practices, the invariant sciences, and one sphere unchanged from every sightline.',
    diotimaLadder),
  make('nearest-neighbor-pathseeker', 'Integer shells · Nearest-neighbor tour', LADDERS, 64, 42, 'outward_pathhome_3d',
    'Whole-number lattice points satisfying x² + y² + z² ∈ {0, 1, 3, 9, 41, 81, 225} form seven concentric shells, each walked by a nearest-neighbor tour before folding back to zero.',
    pathseekerOriginal),
  make('ankh-and-carry-loop', 'Ankh and the carry loop', LADDERS, 60, 34, 'ankh_and_carry_loop',
    'Turn a fifty-five-bead decade carry loop upright and its returning ring, three-way knot, and pendant stem align with the tied-cord form of the Egyptian Ankh (Gardiner S34).',
    ankhCarryLoop, { day: 9 }),
  make('coherent-ladders-newton-leibniz', 'The ladders, Leibniz, and Newton', LADDERS, 48, 8, 'coherent_ladders_newton_leibniz',
    'Three constructions share one vertical spine: Diotima’s climb and Jacob’s two-way sullām between zero and one; Leibniz’s dome split between discrete 0/1 steps (∆, ∑) and smooth calculus (∂, ∫); and Newton’s orbit split between polygonal 1/r² impulses and smooth Fluxions. Past turn 24, each layer lights in turn.',
    coherentNewtonLeibniz),
  make('coherent-all-four', 'The ladders, Leibniz, Newton, and Einstein', LADDERS, 64, 10, 'coherent_all_four',
    'Join Einstein’s curved metric floor, precessing rosette, and rising ds² helical worldline to the ladder spine, Leibniz’s split dome, and Newton’s split ring. Seam: placing four-dimensional spacetime on a three-dimensional spine shares the vertical axis across ladder height, dome height z, metric dip, and time ct. Past turn 32, each layer lights in turn.',
    coherentAllFour),
  make('connected-dots-circle', 'Connecting the points · Three great circles', LADDERS, 36, 22, 'connected_dots_circle',
    'From one point at zero, regular polygons double their corners along three perpendicular great circles until returning loops span the sphere.',
    connectedDotsCircle),
  make('unified-master-framework', 'Nine figures around the parity core', LADDERS, 54, 27, 'unified_master_framework',
    'Nine constructions—binary carry, integer shells, stepped ziggurat, invariant crown, terraced dome, equal-area polygon, hinged Regge cone, taut Dirac chain, and quantum state sphere—orbit the central {0,1}³ parity tetrahedra.',
    unifiedMasterFramework),
  make('unbuilt-pyramid', 'The unbuilt pyramid · Collar, carve, and stone balance', LADDERS, 64, 25, 'unbuilt_pyramid',
    'Choi’s top-down masonry-collar construction (Choi 2021; Dubray & Choi 2026 preprint) paired with DamiLee’s plateau stone-cascade model. Level a perimeter socket around a living-rock knoll, quarry south of Khufu with zero imported earth fill, raise a notched stepped masonry collar with wedge ramps (9 m wide below +43 m, 3.6 m above), and unbuild the collar top-down as the smooth 51.85° pyramid emerges; turns 48–63 show the 38×-smaller 42 m collar above 120 m. Seam: the 7° ramp grade and three-pyramid 14.00 Mt stone cascade come from the video model; Khafre’s bonding seams are supplied.',
    a => unbuiltPyramid(a, 0, 64), { day: 9 }),
  make('unbuilt-pyramid-every-stone', 'The unbuilt pyramid · Seams shown, down to the stone', LADDERS, STONE_PERIOD, 13, 'unbuilt_pyramid',
    'An alt of The unbuilt pyramid. Khufu with its masonry collar half down, looked at closer and closer, with the seams drawn in gold for now. The figure\'s own seams: masonry on bedrock, collar against finished face, the quarry\'s edge. The drawing\'s seams travel: from the apex down, leaving every one of the 210 courses as a ring of four lines; again, leaving every stone of the faces as a point; down the collar, to its stones; out over the tableland, to the earth\'s surface at the stone\'s own spacing. Then the collar comes the rest of the way down by the figure\'s own motion, until all 75,334 stones of the four faces are shown; and a last seam travels inward, to every stone behind them, about 2.3 million in all. The figure travels in as it goes, so that at the last a stone is several pixels wide, stands there three turns, and returns. Seam: 210 courses and a mean block 1.27 m square are round figures, not a survey; the stones are a lattice and real courses and blocks vary; the inside is drawn solid, without its chambers and its bedrock core; Khafre and Menkaure stay as the figure draws them.',
    everyStone, { day: 9, turnMs: 2400, animateStep: true, lensAt: stoneLens }),
  make('unbuilt-pyramid-earthworks', 'The unbuilt pyramid · Tableland, rock core, and quarry', LADDERS, 14, 0, 'unbuilt_pyramid',
    'Begin at turn 0 on Giza’s untouched sloping limestone tableland: cut a level 230.3 m perimeter socket around a 7.5 m living-bedrock core, drive the 26.2° descending shaft to the −30 m chamber, and open the horseshoe quarry south of Khufu.',
    a => unbuiltPyramid(a, 0, 14, true), { day: 9 }),
  make('unbuilt-pyramid-pagoda', 'The unbuilt pyramid · Five-tier granite chamber cutaway', LADDERS, 22, 5, 'unbuilt_pyramid',
    'Cut the pyramid along its meridian as courses rise under open sky: Queen’s Chamber (+21.4 m), corbelled Grand Gallery (+21.4–43.0 m), and the red-granite King’s Chamber crowned by five relieving tiers of forty-three granite beams and a pitched limestone gable (+43.0–64.5 m)—the exact level where exterior ramps narrow from 9.0 m to 3.6 m before the outer collar unbuilds downward.',
    a => unbuiltPyramid(a, 8, 22, true, true), { day: 9 }),
  make('unbuilt-pyramid-plateau-loop', 'The unbuilt pyramid · Three-pyramid stone cascade', LADDERS, 18, 12, 'unbuilt_pyramid',
    'Follow conserved plateau limestone across turns 30–47: as Khufu’s 2.79 Mt outer collar unbuilds from apex to base, its cut blocks pass into Khafre (4.88 Mt final + 1.62 Mt collar), Menkaure (0.60 Mt), and a 1.00 Mt reserve yard while keeping total plateau stone at 14.00 Mt.',
    a => unbuiltPyramid(a, 30, 18), { day: 9 }),
  make('unbuilt-pyramid-stub', 'The unbuilt pyramid · Upper 42 m collar above 120 m', LADDERS, 16, 10, 'unbuilt_pyramid',
    'Build smooth courses directly to 120 m (width 41.9 m = 80 royal cubits) and use a stepped masonry collar only for the top 26.6 m (Dubray & Choi 2026, §4a), cutting temporary collar stone thirty-eight-fold from 1.21M m³ to 31.2k m³.',
    a => unbuiltPyramid(a, 48, 16), { day: 9 }),

  // 2 · Curves and gravity
  make('six-eras-of-curve', 'Six eras of the curve', CURVES, 48, 35, 'six_eras_of_curve',
    'Six constructions of curvature in turn: the Rhind 8/9 octagon on a 9×9 grid, Archimedes and Liu Hui’s bounding polygons, Kepler’s equal-area ellipse, Newton’s polygonal impulses, Leibniz’s differential triad, and Einstein’s curved metric well.',
    sixErasCurve),
  make('simple-delta-sigma-partial', 'From staircase to hill', CURVES, 32, 14, 'simple_delta_sigma_partial',
    'Concentric stone terraces halve their step height ∆y as stacked layers ∑ approach a smooth hemispherical dome.',
    simpleDeltaSigma),
  make('delta-sigma-partial', 'Step, sum, and slice', CURVES, 36, 20, 'delta_sigma_partial',
    'Two perpendicular cutting planes (∂y/∂x and ∂y/∂z) sweep across a dome above stacked columns to span the tangent plane at their meeting point.',
    deltaSigmaPartial),
  make('sigma-sum-shape', 'The shape of a sum', CURVES, 24, 15, 'sigma_sum_shape',
    'Polygonal slabs stack tier by tier inside a hemispherical shell, showing ∑ as accumulated solid volume.',
    sigmaSumShape),
  make('unified-dome-three-symbols', 'The stepped dome', CURVES, 36, 18, 'unified_dome_three_symbols',
    'One terraced ziggurat dome holds two limits at once: seen from above, polygons approach a circle; seen from the side, steps approach an arch.',
    unifiedDomeSymbols),
  make('calculus-slider', 'From steps to hemisphere', CURVES, 32, 18, 'calculus_slider',
    'Refine a four-sided stepped pyramid continuously in sides and tiers until flat blocks pass into a smooth hemisphere.',
    calculusSlider),
  make('newton-vs-einstein-gravity', 'Newton and Einstein', CURVES, 48, 24, 'newton_vs_einstein_gravity',
    'Set Newton’s closed ellipse on a flat grid pulled by inward 1/r² impulses at left beside Einstein’s curved spatial grid, upright solar worldline (ct↑), and force-free precessing helical path at right.',
    newtonVsEinstein),
  make('unified-all-eras-3d', 'Seven eras on one spine', CURVES, 64, 10, 'unified_all_eras_3d',
    'Gather the Rhind 9×9 octagon, Euclid’s bounding hexagons, the ladder spine, Kepler’s focal wedges, Leibniz’s split dome, Newton’s split orbit, and Einstein’s rising ct↑ helix onto one axis (turns 29–63 light each era in turn; spatial height z and time ct share the vertical spine).',
    a => monument3D(a, false)),
  make('unified-all-eras-ziggurat-3d', 'Seven eras with the ziggurat', CURVES, 64, 12, 'unified_all_eras_ziggurat_3d',
    'Inscribe the seven-tier square ziggurat and its front stair directly inside Leibniz’s split 0/1-to-smooth dome across all seven eras (turns 29–63 light each era in turn).',
    a => monument3D(a, true)),
  make('regge-paper-dome', 'Regge’s paper dome', CURVES, 40, 26, 'regge_paper_dome',
    'Curvature without coordinates (Regge 1961): snip a wedge at each hinge and draw the edges together so flat Euclidean triangles fold upward into a curved dome.',
    reggePaperDome),

  // 3 · Counting, cords and spectral geometry
  make('four-dials-machine', 'Four dials · State, scale, invariant, path', CORDS, 32, 20, 'four_dials_machine',
    'Four parts of one rule M = (H_d, Δ, Q, S): the {0,1}³ dual-tetrahedron state space, refinement scale Δ, conserved invariant ring Q, and shortest action path S.',
    fourDialsMachine),
  make('tuple-precedents-rosetta', 'Four precedents in discrete geometry', CORDS, 40, 25, 'tuple_precedents_rosetta',
    'Four discrete constructions side by side: Regge’s hinged triangles, Wilson’s cubic gauge plaquette, Marsden and West’s area-preserving polygon orbit, and Connes’s spectral triple on {0,1}³.',
    tuplePrecedents),
  make('connes-five-letters', 'Connes’s five letters', CORDS, 40, 24, 'connes_five_letters',
    'Alain Connes’s spectral triple (A, H, D, J, γ) drawn on one cube: corner addresses A, complex quantum amplitudes H, one-bit Dirac edge hops D flipping between blue and gold tetrahedra, antipodal inversion J through zero, and even/odd parity grading γ.',
    connesFiveLetters),
  make('what-is-d-chain', 'Taut chain and slack arc · Dirac distance', CORDS, 36, 22, 'what_is_d_chain',
    'Pull two points of a closed 28-link chain apart: distance d(p, q) is measured by the short arc pulled taut at unit slope (|[D, f]| = 1), while the remaining links drape slack below.',
    whatIsDChain),
  make('origin-of-spectral-math', 'Five steps to spectral geometry', CORDS, 40, 32, 'origin_of_spectral_math',
    'From Pythagoras’s box diagonal and Dirac’s first-order square root D to Weyl and Kac’s resonant modes, Gelfand–Naimark algebra-to-space recovery, and Chamseddine and Connes’s union of smooth sphere and discrete parity core.',
    originSpectralMath),
  make('rosary-spectral-carry', 'Rosary and counter-running wave', CORDS, 55, 22, 'rosary_spectral_carry',
    'Fifty-five beads in a draped loop with three-way hub and pendant cross step through five ten-bead carries while two counter-running quantum wave packets part and refocus at the hub.',
    rosarySpectralCarry),
  make('five-counting-machines', 'Five counting instruments', CORDS, 50, 16, 'five_counting_machines',
    'One count carried through five instruments: a prayer-bead loop, a two-deck Suanpan abacus (one five-bead above four unit beads), Pascal’s toothed carry wheels, four ripple-carry binary cubes, and three coupled quantum Bloch spheres.',
    fiveCountingMachines),
  make('wampum-binary-belt', 'Wampum · White and purple shell', CORDS, 48, 36, 'wampum_and_khipu',
    'Cylindrical white whelk (0) and purple quahog (1) shell beads move from hanging Haudenosaunee Condolence Strings into the two parallel paths of the Two Row Kaswentha (1613) and the five-nation Hiawatha Confederacy belt.',
    wampumBinaryBelt, { day: 9 }),
  make('inca-khipu-tree', 'Inca Khipu · Knots, empty zero, and sum cord', CORDS, 48, 28, 'wampum_and_khipu',
    'Five pendant cords hang from an arched primary cord in base-ten tiers—single knots, figure-eight ones, wrapped long knots, and an unknotted ring marking empty zero—while an upper summation cord ties their live total ∑ Pᵢ.',
    incaKhipuTree, { day: 9 }),
  make('inca-yupana-khipu', 'Inca Yupana and Khipu · Stone tray to knotted cord', CORDS, 40, 22, 'wampum_and_khipu',
    'Guaman Poma’s (1615) paired Andean reckoning tools: seeds step and carry across the carved [5, 3, 2, 1] terraces of the Yupana stone tray at left, while each settled decimal row is tied into permanent Khipu knots at right.',
    incaYupanaKhipu, { day: 9 }),
];
