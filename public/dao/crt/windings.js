// Conductor centre lines, in mm. The frame is +Z toward the faceplate.
// A29779-D is listed without a winding schedule. Turns, gauges and form
// dimensions below are reconstruction parameters, not factory measurements.
const pi = Math.PI,
  tau = 2 * pi;
const xyz = (theta, r, z) => [Math.cos(theta) * r, Math.sin(theta) * r, z];
const bell = (z) => 22.5 + 43 * Math.pow(Math.max(0, (z + 254) / 59), 1.29);
export const pins = {
  Q1: [55, 11, -223],
  Q4: [55, 3, -223],
  Q3: [-55, 11, -223],
  Q5: [-55, 3, -223],
};
const vtap = [-55, -4, -223];
function saddle(half) {
  // Active conductors run axially on the inner former. The ends flare up
  // out of the beam aperture. Successive layers reverse the laying direction.
  const turns = 72,
    wire = 0.296,
    path = [];
  for (let i = 0; i <= turns * 48; i++) {
    const k = i / 48,
      a = k * tau;
    const layer = Math.min(3, Math.floor(k / 18)),
      u = k / 18 - layer;
    const p = layer % 2 ? 1 - u : u;
    const lift = layer + Math.max(0, Math.min(1, (u - 0.94444) * 18));
    const x = Math.sin(a),
      y = Math.cos(a);
    const shape = (v) => v / Math.pow(0.055 + 0.945 * v ** 6, 1 / 6);
    const theta = pi / 2 + half * pi + shape(x) * (0.83 + 0.309 * p);
    const z = -224 + shape(y) * (20.3 + 6.6 * p);
    const r = bell(z) + 1.45 + lift * 0.54 + Math.abs(y) ** 9 * 1.7;
    path.push(xyz(theta, r, z));
  }
  if (half) path.reverse();
  return { axis: 'H', half, turns, wire, path, start: pins.Q1, end: pins.Q4 };
}
function toroid(half) {
  // A continuous helical path around the inner and outer faces of the
  // ferrite flare, with round returns at both ends. The two halves are series.
  const turns = 130,
    wire = 0.115,
    path = [];
  const section = [
    [0, 0],
    [0.2, 0],
    [0.4, 0],
    [0.6, 0],
    [0.8, 0],
    [1, 0],
    [1.02, 0.42],
    [1.027, 1.6],
    [1.027, 5.8],
    [1.02, 7.08],
    [1, 7.5],
    [0.8, 7.5],
    [0.6, 7.5],
    [0.4, 7.5],
    [0.2, 7.5],
    [0, 7.5],
    [-0.019, 7],
    [-0.028, 5.7],
    [-0.028, 1.7],
    [-0.019, 0.42],
  ];
  for (let i = 0; i <= turns * section.length; i++) {
    const [t, y] = section[i % section.length];
    const f = i / (turns * section.length);
    const theta =
      pi / 2 + half * pi + (f - 0.5) * 2.45 + 0.043 * Math.sin(f * tau);
    const z = -246 + 43 * t;
    path.push(xyz(theta, bell(z) + 5.75 + y, z));
  }
  if (half) path.reverse();
  return {
    axis: 'V',
    half,
    turns,
    wire,
    path,
    start: half ? vtap : pins.Q3,
    end: half ? pins.Q5 : vtap,
  };
}
export function lengthMetres(path) {
  let l = 0;
  for (let i = 1; i < path.length; i++)
    l += Math.hypot(...path[i].map((x, j) => x - path[i - 1][j]));
  return l / 1000;
}
export const windings = [saddle(0), saddle(1), toroid(0), toroid(1)];
// Midpoint Biot–Savart integration for a one ampere test current. Air core,
// active turns only. No assumed relative permeability or hidden field map.
export function field(coil, at) {
  let B = [0, 0, 0];
  for (let k = 1; k < coil.path.length; k++) {
    const a = coil.path[k - 1],
      b = coil.path[k];
    const x = at[0] - (a[0] + b[0]) * 0.5,
      y = at[1] - (a[1] + b[1]) * 0.5,
      z = at[2] - (a[2] + b[2]) * 0.5;
    const u = b[0] - a[0],
      v = b[1] - a[1],
      w = b[2] - a[2];
    const factor = 1e-4 / Math.pow(x * x + y * y + z * z, 1.5);
    B[0] += (v * z - w * y) * factor;
    B[1] += (w * x - u * z) * factor;
    B[2] += (u * y - v * x) * factor;
  }
  return B;
}
export function pairField(axis, z) {
  const [a, b] = windings
    .filter((c) => c.axis === axis)
    .map((c) => field(c, [0, 0, z]));
  return a.map((v, i) => (v + b[i]) * (axis === 'H' ? 0.5 : 1));
}
export const windingStats = Object.fromEntries(
  ['H', 'V'].map((axis) => {
    const coils = windings.filter((c) => c.axis === axis);
    const lengths = coils.map((c) => lengthMetres(c.path));
    const R = lengths.map(
      (l, i) => (0.01724 * l) / (pi * (coils[i].wire * 0.5) ** 2),
    );
    const ohms = axis === 'H' ? 1 / (1 / R[0] + 1 / R[1]) : R[0] + R[1];
    return [
      axis,
      {
        turns: coils[0].turns,
        wire: coils[0].wire,
        metres: lengths[0] + lengths[1],
        ohms,
        field: pairField(axis, -224),
      },
    ];
  }),
);
// Integrate the axial field profile twice to obtain the path of a paraxial
// ray. Normalize at the glass, retaining the same raster endpoint as the
// screen shader. The two fields have different longitudinal distributions.
export function bending(axis) {
  let cumulative = 0,
    angle = 0;
  const values = [0];
  const j = axis === 'H' ? 1 : 0;
  for (let z = -339; z <= 36; z += 3) {
    angle += pairField(axis, z)[j];
    cumulative += angle;
    values.push(cumulative);
  }
  const sample = (z) => {
    const n = Math.max(0, Math.min((z + 342) / 3, values.length - 1.00001)),
      i = Math.floor(n);
    return values[i] + (values[i + 1] - values[i]) * (n - i);
  };
  return (z, end) => sample(z) / sample(end);
}
export const formerRadius = bell;
