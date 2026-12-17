import { benchTrace as bench } from './benchTrace.js';
import { p22, impulse } from './phosphor.js';
export const instruments = [
  ['live', 'RGB · selected scan line'],
  ['decay', 'P22 · emission after excitation'],
  ['v(hot)', 'X01 · flyback'],
  ['i(lhtop)', 'H · one saddle'],
  ['i(lv1)', 'V · both windings'],
  ['v(s1)', 'S1 · blanking'],
  ['v(xred.base)', 'X101 · red input'],
  ['v(xred.send)', 'S2 · red drive'],
  ['v(kr)', 'RK · red cathode'],
  ['v(kg)', 'GK · green cathode'],
  ['v(kb)', 'BK · blue cathode'],
  ['v(raw)', 'C904 · bridge'],
  ['v(rail)', 'B+ · regulator'],
  ['v(eht)', 'EHT · anode'],
  ['v(neck)', 'T1 · video supply'],
  ['v(filament)', 'R1 · heater'],
  ['v(hs)', 'X301 · horizontal sync'],
  ['v(vs)', 'X302 · vertical sync'],
  ['v(stop)', 'X701 · run pin'],
];
const colors = ['#f68068', '#72dca9', '#71afff'];
export function instrument(ctx, key) {
  if (key === 'live') return '';
  function plot(samples, min, max, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    samples.forEach((v, i) =>
      ctx.lineTo(
        (600 * i) / (samples.length - 1),
        158 - (144 * (v - min)) / (max - min),
      ),
    );
    ctx.stroke();
  }
  if (key === 'decay') {
    p22.forEach((tau, j) =>
      plot(
        Array.from({ length: 601 }, (_, i) => impulse((0.001 * i) / 600, tau)),
        0,
        1,
        colors[j],
      ),
    );
    return '0–1 ms　·　Estimated τ in µs　 R 200　 G 45　 B 35';
  }
  const data = bench.traces[key];
  const lo = Math.min(...data),
    hi = Math.max(...data);
  const unit = key.startsWith('i') ? 'mA' : key === 'v(eht)' ? 'kV' : 'V';
  const scale = unit === 'mA' ? 1000 : unit === 'kV' ? 0.001 : 1;
  plot(data, lo, hi, '#efca8e');
  return (
    'SPICE test pulses　·　' +
    (data.length === 257 ? '62.5 µs' : '16.5 ms') +
    '\n' +
    (lo * scale).toFixed(2) +
    ' to ' +
    (hi * scale).toFixed(2) +
    ' ' +
    unit +
    '　·　Fixed bench trace'
  );
}
