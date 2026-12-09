// Carles Simó's initial conditions, published in Chenciner and Montgomery (2000), Fig. 1.
// Normalized Newtonian units: G = 1 and all three masses = 1.
const simulationPeriod = 6.32591398;
const loopSeconds = 36;
const steps = 1536;
const initial = [
  -0.97000436, 0.24308753, 0.97000436, -0.24308753, 0, 0,
  -0.466203685, -0.43236573, -0.466203685, -0.43236573, 0.93240737, 0.86473146,
];

function derivative(state) {
  const rate = [...state.slice(6), 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 6; i += 2) {
    for (let j = i + 2; j < 6; j += 2) {
      const dx = state[j] - state[i];
      const dy = state[j + 1] - state[i + 1];
      const inverseCube = (dx * dx + dy * dy) ** -1.5;
      rate[6 + i] += dx * inverseCube;
      rate[7 + i] += dy * inverseCube;
      rate[6 + j] -= dx * inverseCube;
      rate[7 + j] -= dy * inverseCube;
    }
  }
  return rate;
}

function integrate() {
  const dt = simulationPeriod / steps;
  const offset = (state, rate, amount) => state.map((value, i) => value + amount * rate[i]);
  const path = [];
  let state = initial;

  for (let i = 0; i <= steps; i++) {
    path.push([state[0], state[1], 0]);
    if (i === steps) break;
    const a = derivative(state);
    const b = derivative(offset(state, a, dt / 2));
    const c = derivative(offset(state, b, dt / 2));
    const d = derivative(offset(state, c, dt));
    state = state.map((value, j) => value + dt * (a[j] + 2 * b[j] + 2 * c[j] + d[j]) / 6);
  }
  return path;
}

// The choreography gives each body the same trajectory, offset by a third of a period.
const orbit = integrate();
const sections = 240;
const gray = alpha => `rgba(127,127,127,${alpha})`;
const trackInk = gray(.37);
const triangleInk = gray(.17);
const trailingInk = Array.from({length: 24}, (_, i) => gray(.77 - .6 * i / 24));

function pointAt(phase) {
  const position = (phase - Math.floor(phase)) * steps;
  const index = Math.min(steps - 1, Math.floor(position));
  const weight = position - index;
  const a = orbit[index], b = orbit[index + 1];
  return [a[0] + (b[0] - a[0]) * weight, a[1] + (b[1] - a[1]) * weight, 0];
}

const track = Array.from({length: sections + 1}, (_, i) => pointAt(i / sections));

function draw(api) {
  for (let i = 1; i < track.length; i++) api.line(track[i - 1], track[i], trackInk, .85);

  const phase = (api.t % loopSeconds) / loopSeconds;
  const bodies = [pointAt(phase), pointAt(phase + 1 / 3), pointAt(phase + 2 / 3)];
  for (let i = 0; i < bodies.length; i++) {
    api.line(bodies[i], bodies[(i + 1) % bodies.length], triangleInk, .65);
    if (api.flag('trails')) {
      let ahead = bodies[i];
      for (let j = 0; j < trailingInk.length; j++) {
        const behind = pointAt(phase + i / 3 - (j + 1) / 192);
        api.line(ahead, behind, trailingInk[j], 1.5);
        ahead = behind;
      }
    }
  }
  const radius = Math.min(6, Math.max(3, api.scale * .021));
  for (const body of bodies) api.dot(body, radius);
  api.caption('Three-Body Problem\nThree equal masses in a figure-eight orbit');
}

export const studies = [{
  id: 'three-body-problem',
  title: 'Three-Body Problem',
  source: 'Chenciner and Montgomery · Annals of Mathematics, 2000',
  sourceUrl: 'https://annals.math.princeton.edu/articles/12364',
  details: 'Mutual Newtonian gravity carries three equal masses around the same closed path, a third of a period apart. The gallery plays one full orbit in 36 seconds.',
  period: loopSeconds,
  turnMs: 1000,
  previewTurn: 8,
  day: 9,
  profile: true,
  stageScale: 1.17,
  draw,
}];
