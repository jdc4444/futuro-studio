// Light: two kinds of mark handing along a line, then the same cell in three
// dimensions, then the things it was first seen in. Everything drawn here is
// run, not sketched; see docs/dao-fields-and-waves.md for sources and marks.
import * as W from './waves-core.js';
import {treatmentControl, rgba, ink} from './chip-ladder.js';

const blue = '#518bdc', gold = '#d89a43', gray = '#82919d', paper = '#e9e6dc';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const T = () => treatmentControl.get();
const NAMES = ['Dots and lines', 'Lines', 'Outlines', 'Surfaces', 'Full finish'];
const level = () => NAMES[Math.round(T())];

// ── F1 · light on a line ────────────────────────────────────────────────────
const R = 40, RAD = .98;
const LINE = (() => {
  // one pulse going each way round the ring: with the magnetic mark turned over it goes the other way
  const Ea = W.PULSE(R), Eb = W.shift(W.PULSE(R), 18), E = Ea.map((v, i) => v + Eb[i]), B = Ea.map((v, i) => v - W.shift(Eb, -1)[i]);
  const frames = [[E, B]]; let cur = [E, B];
  for (let t = 0; t < R + 1; t++) { cur = W.yeeStep(cur[0], cur[1]); frames.push(cur); }
  return frames;
})();
function drawLightOnALine(a) {
  const t = T(), turn = a.turn, ph = a.flag('interpolate') ? a.phase : 0;
  const at = (i, r = RAD, z = 0) => { const u = 2 * Math.PI * i / R - Math.PI / 2; return [r * Math.cos(u), r * Math.sin(u) + .1, z]; };
  let text;
  if (turn === 0) { a.dot(at(0), 4, null, true); text = 'A point: one place.'; }
  else {
    const reach = turn === 1 ? (ph || 1) : 1, n = Math.ceil(reach * R), run = turn >= 2 ? turn - 2 : -1;
    const [E0, B0] = LINE[Math.max(0, run)], [E1, B1] = LINE[Math.max(0, run) + 1], k = run < 0 ? 0 : ph;
    for (let i = 0; i < n; i++) {
      a.line(at(i), at(i + 1), ink(a, .3), .8);
      const e = E0[i] + (E1[i] - E0[i]) * k, b = B0[i] + (B1[i] - B0[i]) * k, s = .075;
      // the electric mark on the place, in the plane; the magnetic mark between places, out of the plane
      if (t > .5) {
        if (Math.abs(e) > .01) a.line(at(i), at(i, RAD + e * s), rgba(a, gold, 1), t > 2.5 ? 3 : 1.6);
        if (Math.abs(b) > .01) a.line(at(i + .5), at(i + .5, RAD, b * s), rgba(a, blue, 1), t > 2.5 ? 3 : 1.6);
        if (t > 3.5 && Math.abs(e) > .01) a.dot(at(i, RAD + e * s), 2.4, rgba(a, gold, 1), true);
        if (t > 3.5 && Math.abs(b) > .01) a.dot(at(i + .5, RAD, b * s), 2.4, rgba(a, blue, 1), true);
      }
      a.dot(at(i), t > .5 ? 1.6 : 1.5 + 2.2 * Math.abs(e), rgba(a, gold, 1), e > .01);
      if (t <= .5 || Math.abs(b) > .01) a.dot(at(i + .5, RAD * .93), t > .5 ? 1.2 : 1.2 + 2.2 * Math.abs(b), rgba(a, blue, 1), b > .01);
    }
    text = turn === 1 ? 'A line: forty places in a ring. Electric marks sit on the places, magnetic marks between them, half a tick later.'
      : 'Tick ' + run + ' of 40: each pulse moves exactly one place per tick, unchanged. The one whose magnetic mark is turned over goes the other way; they pass through each other.';
  }
  a.caption(text + (turn >= 2 ? ' [SIMULATED, exact in whole numbers: each mark changes by the difference of the other kind on its two sides]' : '')
    + '\n' + level() + ' · light on a line: two rows of marks handing along');
}

export function lightStudies(make) {
  return [
    make('light-on-a-line', 'Light on a line: two rows of marks', 42, 7, 'waves.py V14, V15 · the scheme of Yee (1966) on a line',
      'On a line, at the step where time and space are counted alike, the electric mark sits on the places and the magnetic mark between them, half a tick later; each changes by the difference of the other kind on its two sides. A pulse moves exactly one place per tick, unchanged; with the magnetic mark turned over it goes the other way [SIMULATED, exact in whole numbers].',
      drawLightOnALine),
  ];
}
