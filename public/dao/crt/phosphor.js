// Literature decay values used as effective e-folding times. The individual
// sample here was not measured. SI units throughout, including retrace.
export const p22 = [200e-6, 45e-6, 35e-6];
const mono = (t) => [t, t, t];
const decay = [
  mono(30e-6),
  mono(0.002),
  mono(0.0002),
  mono(0.0002),
  p22,
  p22,
  p22,
  mono(0.000001),
];
export const timeConstants = (id) => decay[id];
export const impulse = (age, tau) => Math.exp(-Math.max(0, age) / tau);
export function residual(m) {
  const visit = m.fields / m.hz;
  return decay[m.id].map((tau) => impulse(visit, tau));
}
// Integrate a unit-area exponential over one revisit period, with any
// remaining excitation from the preceding visit. Only encode after adding
// the linear contributions. Negligible carry at ordinary P22 scan rates.
export function integrate(code, previous, hold) {
  if (hold < 1e-8) return code;
  return Math.round(
    (code ** 2.2 * (1 - hold) + previous ** 2.2 * hold) ** (1 / 2.2),
  );
}
