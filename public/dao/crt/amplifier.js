import { graySweep } from './graySweep.js';
import { spiceGrid as grid } from './spiceGrid.js';
// G07, drawing 00-4147-04. Three physical instances of the same topology.
export const channelParts = [
  ['X101', 'X102', 'S2', 'R105', 'R108', 'R114', 'X102', 'R117', 'R120', 'RK'],
  ['X103', 'X104', 'S3', 'R106', 'R109', 'R115', 'X103', 'R118', 'R121', 'GK'],
  ['X105', 'X106', 'S4', 'R104', 'R107', 'R113', 'X101', 'R116', 'R119', 'BK'],
];

// Trilinear interpolation of the ngspice sweep. Bias and drive coordinates
// are resistances, the video coordinate is a voltage at the input header.
const N = grid.base.length,
  stride = N * 3,
  block = stride * grid.cut.length;
function axis(a, x) {
  const end = a.length - 1;
  if (x <= a[0]) return 0;
  if (x >= a[end]) return end;
  let i = 0;
  while (x > a[i + 1]) i++;
  return i + (x - a[i]) / (a[i + 1] - a[i]);
}
const mix = (a, b, t) => a + (b - a) * t;
export function transfer(j, index, control, connected = true) {
  const gain = j === 0 ? control.red : j === 1 ? control.green : control.blue;
  const wiper =
    j === 2
      ? 82
      : Math.max(0, Math.min(200, 232 / Math.max(0.00001, gain) - 150));
  const trim =
    j === 0 ? control.redCut : j === 1 ? control.greenCut : control.blueCut;
  const input = connected
    ? Math.min(6.4, ((4 * index) / 255) * control.drive * (j === 2 ? gain : 1))
    : 0;
  const d = axis(grid.drive, wiper),
    c = axis(grid.cut, trim);
  const di = Math.min(Math.floor(d), grid.drive.length - 2),
    ci = Math.min(Math.floor(c), grid.cut.length - 2);
  const x = input / grid.step,
    n = Math.min(Math.floor(x), N - 2),
    u = x - n;
  const start = di * block + ci * stride + n * 3;
  const a = grid.samples;
  const line = (i) => mix(a[i], a[i + 3], u);
  const cut = (i) => mix(line(i), line(i + stride), c - ci);
  const node = (i) =>
    0.001 * mix(cut(start + i), cut(start + i + block), d - di);
  // Keep the DC change caused by the two trimmers, but use the running
  // receiver's blanking, supply and clamp bias at the neutral setting.
  const level = Math.min(255, (input * 255) / 4),
    code = Math.min(254, Math.floor(level));
  const running =
    0.01 * mix(graySweep[code], graySweep[code + 1], level - code);
  const neutral = 0.001 * line(4 * block + 8 * stride + n * 3 + 2);
  const overdrive =
    input > 4 ? neutral - 0.001 * a[4 * block + 8 * stride + 80 * 3 + 2] : 0;
  const cathode = running + node(2) - neutral + overdrive;
  return {
    wiper,
    input,
    base: 0.001 * mix(grid.base[n], grid.base[n + 1], u),
    collector: node(0),
    send: node(1),
    dc: node(2),
    cathode: connected ? cathode : black,
  };
}
// Normalize emission to the 0 and 4 V endpoints of the gray staircase.
const black = graySweep[0] * 0.01,
  span = black - graySweep[255] * 0.01;
export function gun(k, c, energy) {
  const beam = Math.max(0, Math.min(1.3, (black - k) / span - c.cut));
  return Math.round(255 * Math.min(1, beam ** c.gamma * energy) ** (1 / 2.2));
}
