import { drawnWire } from './coils.js';
import { surfaceMaterial } from './studio.js';
const T = window.THREE,
  tau = 2 * Math.PI;
// Estimated pack dimensions. A complete traverse is followed by a radial
// crossover and a return traverse. Never connect a layer by a chord.
function helix(turns, perLayer, r, h, pitch, step, res = 24) {
  const points = [];
  for (let i = 0; i <= turns * res; i++) {
    const turn = i / res,
      layer = Math.min(
        Math.ceil(turns / perLayer) - 1,
        Math.floor(turn / perLayer),
      );
    const u = turn - layer * perLayer;
    const atEnd = Math.min(1, Math.max(0, u - perLayer + 1));
    const radius =
      r +
      step * (layer + (layer < Math.ceil(turns / perLayer) - 1 ? atEnd : 0));
    const y = h + (layer % 2 ? perLayer - u : u) * pitch;
    points.push([
      radius * Math.cos(tau * turn),
      y,
      radius * Math.sin(tau * turn),
    ]);
  }
  return points;
}
function strand(parent, path, radius, color, sides = 6) {
  const o = new T.Mesh(
    drawnWire(path, radius, sides),
    surfaceMaterial(color, 'varnish'),
  );
  parent.add(o);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function choke(g, id, r, at, picks, key) {
  const paired = id === 'T501' || id === 'T503' || id === 'L901';
  const pitch = r * 0.049,
    turns = id === 'T501' ? 158 : paired ? 64 : 32;
  function winding(outer, count, diameter, color) {
    const path = helix(
      count,
      32,
      r * (outer ? 1.31 : 1.026),
      3,
      count < 32 ? (1.46 * r) / count : pitch,
      diameter * 1.13,
      20,
    );
    const side = outer ? 1 : -1;
    const w = path.map(([x, h, z]) => at(x * side, z * side, h));
    w.unshift(
      at(side * r * 0.75, -r * 0.75, 3),
      at(side * r * 1.1, -r * 0.22, 2.5),
    );
    w.push(
      at(side * r * 1.5, r * 0.26, 3 + r * 0.91),
      at(side * r * 1.48, r * 0.52, 3),
      at(side * r * 0.75, r * 0.75, 3),
    );
    const o = strand(g, w, diameter / 2, color);
    o.userData.route =
      id === 'T501' || id === 'L503' || id === 'L502'
        ? 'horizontal'
        : id === 'T503'
          ? 'vertical'
          : id === 'L901'
            ? 'mains'
            : 'output';
    o.userData.part = key;
    picks.push(o);
  }
  winding(false, turns, 0.043 * r, 0xc25820);
  if (paired)
    winding(
      true,
      id === 'T501' ? 10 : 32,
      id === 'T501' ? 0.11 * r : 0.043 * r,
      0xe48b42,
    );
}
export function heater(parent, x) {
  const path = helix(22, 22, 1.56, 0, 0.56, 0).map(([a, h, b]) => [
    x + a,
    b,
    -351 + h,
  ]);
  path.unshift([x + 1.5, -1.15, -355], [x + 1.5, -0.65, -352]);
  path.push(
    [x + 0.5, 0, -338],
    [x, 0, -338],
    [x, 0, -352],
    [x - 1.5, -1.15, -355],
  );
  const obj = strand(parent, path, 0.132, 0x897972);
  obj.material.emissive.set(0xff711b).convertSRGBToLinear();
  return obj;
}
// Cutaway at T502's board position. The integer ratios follow the model's
// sqrt(Ls/Lp). The core shapes, chambers and insulation gaps are estimates.
export function flyback(parent, origin, picks) {
  const group = new T.Group();
  parent.add(group);
  group.position.set(...origin);
  group.name = 'T502 · winding reconstruction';
  const low = new T.Group(),
    high = new T.Group();
  group.add(low, high);
  function part(g, geo, at, col, kind) {
    const obj = new T.Mesh(geo, surfaceMaterial(col, kind));
    obj.position.set(...at);
    g.add(obj);
    obj.castShadow = obj.receiveShadow = true;
    return obj;
  }
  const disc = (g, h, r, d, col = 0x763d26, kind = 'phenolic') =>
    part(g, new T.CylinderGeometry(r, r, d, 72), [0, h, 0], col, kind);
  const insulator = (g, h, r, d, color) => {
    const o = part(
      g,
      new T.TorusGeometry(r, d, 8, 80),
      [0, h, 0],
      color,
      'jacket',
    );
    o.rotation.x = Math.PI / 2;
    return o;
  };
  const brick = (x, y, z, w, h, d) =>
    part(group, new T.BoxGeometry(w, h, d), [x, y, z], 0x3f4142, 'ferrite');
  brick(-26, 26, 0, 7, 44, 11);
  brick(26, 26, 0, 7, 44, 11);
  for (const h of [5, 48]) brick(0, h, 0, 59, 5, 11);
  disc(group, 24, 7.4, 46, 0x373939, 'ferrite');
  disc(group, 23, 8.8, 32, 0x855534);
  disc(group, 2, 23.8, 2.7);
  disc(group, 7.95, 17.6, 1.1);
  for (let i = 0; i < 10; i++) {
    const angle = (tau * i) / 10;
    const post = disc(group, 0, 0.63, 9, 0xc1a170, 'tin');
    post.position.x = 22 * Math.cos(angle);
    post.position.z = 22 * Math.sin(angle);
    const collar = disc(group, 3.85, 1.35, 1.3, 0xba8b4e, 'copper');
    collar.position.x = post.position.x;
    collar.position.z = post.position.z;
  }
  function add(parent, points, r, c, route) {
    const obj = strand(parent, points, r, c);
    obj.userData.route = route;
    obj.userData.part = 'main.T502';
    picks.push(obj);
    return obj;
  }
  function winding(g, points, r, color, route, i, j) {
    const end = (k) => [
      22 * Math.cos((tau * k) / 10),
      4.2,
      22 * Math.sin((tau * k) / 10),
    ];
    const angle = (tau * i) / 10;
    const path = points.map(([x, y, z]) => [
      x * Math.cos(angle) - z * Math.sin(angle),
      y,
      x * Math.sin(angle) + z * Math.cos(angle),
    ]);
    path.unshift(end(i), [path[0][0], 6, path[0][2]]);
    const [x, y, z] = path.at(-1);
    path.push([x * 1.05, y + 0.45, z * 1.05], [x * 1.09, 6, z * 1.09], end(j));
    add(g, path, r, color, route);
  }
  winding(
    group,
    helix(88, 44, 9.32, 10, 0.62, 0.67, 40),
    0.275,
    0xd56727,
    'horizontal',
    1,
    2,
  );
  disc(low, 23.5, 10.46, 28, 0x965229);
  winding(
    low,
    helix(5, 5, 11.3, 10, 0.91, 0, 40),
    0.377,
    0xe6a358,
    'vertical',
    3,
    4,
  );
  winding(
    low,
    helix(8, 8, 11.3, 17, 0.91, 0, 40),
    0.365,
    0xa94716,
    'output',
    5,
    6,
  );
  winding(
    low,
    helix(2, 2, 11.64, 28, 2.36, 0, 48),
    1.03,
    0xc37231,
    'heater',
    7,
    8,
  );
  for (const y of [9.3, 15.65, 25.59, 34.5])
    insulator(low, y, 11.34, 0.62, 0xc99358);
  disc(high, 23.6, 16.88, 31.2, 0x8c4c2a);
  const secondary = [];
  // 11 sections, each with 11 layers of 26 turns. The crossover goes
  // outside each separator with a short return down its rear face.
  for (let i = 0; i < 11; i++) {
    const y = 9.5 + i * 2.62;
    const p = helix(286, 26, 17.3, y, 0.088, 0.13, 30);
    if (i) secondary.push([20.7, y - 0.29, 0], [20.7, y - 0.14, 0]);
    secondary.push(...p);
    disc(high, y - 0.17, 20.04, 0.138, 0x92512a);
  }
  secondary.unshift([22, 4.2, 0], [19, 8, 0], [17.3, 9, 0]);
  secondary.push([19.1, 38.38, 0], [18.9, 39, 1], [15, 40, 10], [11, 41, 11.8]);
  add(high, secondary, 0.039, 0xd5722d, 'anode');
  disc(high, 38.6, 20.04, 0.64, 0x98603f);
  for (const [h, r, d, col] of [
    [41, 4.9, 5, 0x8a462d],
    [44, 4.25, 2, 0x3b2922],
    [47, 3.6, 4.2, 0x9e5934],
    [51.2, 2.3, 7, 0xd44c31],
  ]) {
    const o = disc(high, h, r, d, col, 'jacket');
    o.position.x = 11;
    o.position.z = 11.8;
  }
  for (const sign of [-1, 1]) {
    part(
      group,
      new T.BoxGeometry(0.65, 41, 4),
      [sign * 29.7, 26, 0],
      0xbdac82,
      'tin',
    );
    for (const y of [6, 47])
      part(
        group,
        new T.BoxGeometry(5, 1.8, 6),
        [sign * 28, y, 0],
        0xa99d81,
        'tin',
      );
  }
  return (depth) => {
    low.visible = depth > 0;
    high.visible = depth > 1;
  };
}

// A flattened 7 × 13 pack under L01's jacket. Lay the wire back and
// forth through successive layers and bring both ends to the loom.
export function rim(parent, path, picks) {
  const curve = new T.CatmullRomCurve3(
    path.map((p) => new T.Vector3(...p)),
    true,
    'catmullrom',
    0.39,
  );
  curve.arcLengthDivisions = 2048;
  const points = [],
    N = 91,
    S = 176;
  const local = Array.from({ length: S }, (_, i) => {
    const t = (i / S + 0.929) % 1,
      p = curve.getPointAt(t),
      v = curve.getTangentAt(t);
    return { p, n: new T.Vector3(v.y, -v.x, 0).normalize() };
  });
  for (let i = 0; i <= S * N; i++) {
    const f = i / S,
      a = Math.min(6, Math.floor(f / 13)),
      u = f - 13 * a;
    const { p, n } = local[i % S],
      r = 0.443 * ((a % 2 ? 13 - u : u) - 6.5);
    const z = (a - 3 + Math.max(0, u - 12)) * 0.453;
    points.push([p.x + r * n.x, p.y + r * n.y, p.z + z]);
  }
  points.unshift([196, -99, -69]);
  points.push([196, -90, -69]);
  const obj = strand(parent, points, 0.207, 0xbe5921);
  obj.userData.route = 'degauss';
  picks.push(obj);
  const holders = new T.MeshStandardMaterial({
    color: 0x965735,
    roughness: 0.52,
  });
  for (let j = 0; j < 12; j++) {
    const { p, n } = local[Math.round((j * S) / 12)];
    const tie = new T.Mesh(new T.TorusGeometry(4.23, 0.74, 8, 32), holders);
    tie.position.copy(p);
    tie.quaternion.setFromUnitVectors(
      new T.Vector3(0, 0, 1),
      new T.Vector3(-n.y, n.x, 0),
    );
    parent.add(tie);
  }
}
