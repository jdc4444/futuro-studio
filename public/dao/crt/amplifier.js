// G07, sheet 00-4147-04. One channel, repeated with offsets +10,+20.
// Bias-referenced incremental model. Solve the first emitter-degenerated NPN,
// emitter follower and finite neck load at each sampled input voltage.
// Fixed Vbe and beta stand in for the unmeasured devices. No SPICE claim.
export const channelParts = [
  ['X101', 'X102', 'S2', 'R105', 'R108', 'R114', 'X102', 'R117', 'R120', 'RK'],
  ['X103', 'X104', 'S3', 'R106', 'R109', 'R115', 'X103', 'R118', 'R121', 'GK'],
  ['X105', 'X106', 'S4', 'R104', 'R107', 'R113', 'X101', 'R116', 'R119', 'BK'],
];
export const ladder = {
  bias: 120000,
  base: 4700,
  termination: 5600,
  emitter: 1068,
  collector: 1500,
  baseFeed: 680,
  baseReturn: 2200,
  pullup: 390,
  load: 10000,
  series: 3300,
  neckEmitter: 150,
  beta: 125,
  vbe: 0.635,
};
export function preamp(v, rail = 12) {
  const k = ladder,
    beta = k.beta,
    vt = k.vbe;
  // KCL at R101/R102 including base current through the 68 Ω + 1 kΩ return.
  const gin = 1 / k.base,
    gb = 1 / k.bias,
    ge = 1 / ((1 + beta) * k.emitter);
  const v0 = (v * gin + rail * gb) / (gin + gb);
  const base =
    v0 <= vt ? v0 : (v * gin + rail * gb + vt * ge) / (gin + gb + ge);
  const emitter = Math.max(0, base - vt);
  const ic = ((emitter / k.emitter) * beta) / (beta + 1);
  const gc = 1 / k.collector,
    gf = 1 / k.baseFeed,
    gr = 1 / k.baseReturn;
  const collector0 = (gc * rail - ic) / (gc + (gf * gr) / (gf + gr));
  const collector = Math.max(emitter + 0.18, collector0);
  const follower = (collector * gf) / (gf + gr);
  const send = Math.min(rail, follower + vt);
  return {
    base,
    emitter,
    ic,
    collector,
    follower,
    send,
    inputCurrent: v / k.termination + (v - base) * gin,
  };
}
export const voltageNodes = Array.from({ length: 256 }, (_, i) =>
  preamp((4 * i) / 255),
);
export const swing = voltageNodes[0].send - voltageNodes[255].send;
export function transfer(j, index, control, connected) {
  const gap = voltageNodes[0].send - voltageNodes[index].send;
  // Neck trimmers are in series with 150 Ω, not individual screen multipliers.
  // Neutral wipers are chosen for balance. Blue has a fixed 82 Ω resistor.
  const gain = [control.red, control.green, control.blue][j],
    nominal = 232;
  const wiper =
    j === 2
      ? 82
      : clipped(nominal / Math.max(0.00001, gain) - ladder.neckEmitter, 0, 200);
  const signal = connected ? gap * control.drive * (j === 2 ? gain : 1) : 0;
  const emitterDelta = signal / (ladder.neckEmitter + wiper);
  const normalized = emitterDelta / (swing / nominal);
  // The 5 kΩ cutoff trimmers have independent bias paths. The actual
  // operating point for each gun needs a measured black-level calibration.
  const trim = [control.redCut, control.greenCut, control.blueCut][j] ?? 2500;
  const cutoff = control.cut + (trim - 2500) / 10000;
  const cathodeCurrent = clipped(
    (180 - 158) / ladder.load + (normalized - cutoff) * 0.0083,
    0,
    0.0158,
  );
  const cathode = 180 - ladder.load * cathodeCurrent;
  return { wiper, cathodeCurrent, cathode };
}
function clipped(x, lo, hi) {
  return x < lo ? lo : x > hi ? hi : x;
}
