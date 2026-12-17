import {
  windings,
  formerRadius,
  pins,
  windingStats,
  bending,
} from './windings.js';
import { surfaceMaterial } from './studio.js';
const T = window.THREE,
  vec = (p) => new T.Vector3(...p);
const horizontal = bending('H'),
  vertical = bending('V');
export const traceDeflection = (z, end) => [
  horizontal(z, end),
  vertical(z, end),
];
// Parallel-transport frame along the unbroken enamel wire. Using the actual
// centre line as the sweep path keeps rendering and the field solver aligned.
export function drawnWire(path, radius, sides) {
  const p = path.map(vec),
    count = p.length;
  const xyz = new Float32Array(count * sides * 3),
    ns = new Float32Array(xyz.length);
  const faces = new Uint32Array((count - 1) * sides * 6);
  const tangent = new T.Vector3(),
    normal = new T.Vector3(1, 0, 0),
    other = new T.Vector3(),
    v = new T.Vector3();
  let idx = 0;
  for (let k = 0; k < count; k++) {
    tangent
      .subVectors(p[Math.min(k + 1, count - 1)], p[Math.max(0, k - 1)])
      .normalize();
    normal.addScaledVector(tangent, -tangent.dot(normal)).normalize();
    other.crossVectors(tangent, normal);
    for (let j = 0; j < sides; j++) {
      const a = (j * 2 * Math.PI) / sides,
        i = sides * k + j,
        b = sides * k + ((j + 1) % sides);
      v.copy(normal)
        .multiplyScalar(Math.cos(a))
        .addScaledVector(other, Math.sin(a));
      v.toArray(ns, i * 3);
      v.multiplyScalar(radius)
        .add(p[k])
        .toArray(xyz, i * 3);
      if (k) {
        faces[idx++] = i - sides;
        faces[idx++] = b - sides;
        faces[idx++] = i;
        faces[idx++] = b - sides;
        faces[idx++] = b;
        faces[idx++] = i;
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(xyz, 3));
  geo.setAttribute('normal', new T.BufferAttribute(ns, 3));
  geo.setIndex(new T.BufferAttribute(faces, 1));
  return geo;
}
export function installYoke(g, { skin, ring, box, tube, anchor, picks }) {
  const coils = [],
    core = [],
    bridges = [];
  const profile = (z, r) => [formerRadius(z) + r, formerRadius(z) + r, z, 2];
  const sleeve = (a, b, r, s, color) => {
    const rows = [];
    for (let k = 0; k <= 12; k++) rows.push(profile(a + ((b - a) * k) / 12, r));
    for (let k = 12; k >= 0; k--) rows.push(profile(a + ((b - a) * k) / 12, s));
    rows.push(rows[0]);
    return skin(g, rows, color);
  };
  const former = sleeve(-254, -195, 0.22, 0.65, 0x643023);
  core.push(sleeve(-245.6, -203.4, 6.45, 12.45, 0x343b40));
  for (const [z, extra, r] of [
    [-254, 1, 1.36],
    [-195, 2, 1.85],
    [-245.25, 9.1, 0.54],
    [-203.75, 9.1, 0.54],
  ]) {
    const o = ring(g, [0, 0, z], formerRadius(z) + extra, r, 0xa67e45);
    if (extra > 3) core.push(o);
  }
  for (const [k, p] of Object.entries({ ...pins, join: windings[2].end })) {
    const x = p[0],
      y = p[1],
      z = p[2];
    box(g, [x, y, z + 1.9], [9, 6.6, 3.8], 0x643023);
    tube(g, p, 1.8, 6, 0xb89752, [0, 0, 1]);
    tube(g, [x, y, z - 3], 1.26, 1.4, 0xc0bdb1, [0, 0, 1]);
  }
  anchor(g, 'DY01.H', pins.Q1);
  anchor(g, 'DY01.V', pins.Q5);
  for (const coil of windings) {
    const H = coil.axis === 'H',
      tint = H ? 0xd26627 : 0xbd4e1b;
    const obj = new T.Mesh(
      drawnWire(coil.path, coil.wire / 2 + 0.013, 6),
      surfaceMaterial(tint, 'varnish'),
    );
    obj.name =
      (H ? 'Horizontal saddle ' : 'Vertical toroid ') +
      (coil.half ? 'lower' : 'upper');
    obj.userData.route = H ? 'horizontal' : 'vertical';
    obj.userData.winding = true;
    g.add(obj);
    picks.push(obj);
    coils.push({ obj, H });
    for (const [end, p] of [
      [coil.start, coil.path[0]],
      [coil.end, coil.path.at(-1)],
    ]) {
      const angle = Math.atan2(p[1], p[0]),
        target = Math.atan2(end[1], end[0]);
      const delta = Math.atan2(
        Math.sin(target - angle),
        Math.cos(target - angle),
      );
      const path = [vec(p)];
      const lip = H ? -199 : -248;
      const radial = (a, z, h) =>
        vec([
          Math.cos(a) * (formerRadius(z) + h),
          Math.sin(a) * (formerRadius(z) + h),
          z,
        ]);
      path.push(radial(angle, lip, H ? 5.6 : 11));
      for (let k = 0; k <= 20; k++) {
        const f = k / 20,
          a = angle + delta * f,
          z = lip + (-223 - lip) * f;
        path.push(
          radial(a, z, 14.7 + 0.8 * coil.half + 0.4 * Math.sin(Math.PI * f)),
        );
      }
      path.push(vec(end));
      const curve = new T.CatmullRomCurve3(path, false, 'centripetal');
      const lead = new T.Mesh(
        new T.TubeGeometry(curve, 52, coil.wire * 0.5 + 0.04, 6),
        surfaceMaterial(tint, 'varnish'),
      );
      lead.userData.route = obj.userData.route;
      g.add(lead);
      bridges.push(lead);
      picks.push(lead);
    }
  }
  return {
    stats: windingStats,
    update(kind, t, route, open) {
      const interior = kind === 'saddle';
      former.visible = !interior;
      for (const obj of core) obj.visible = !interior;
      for (const obj of bridges)
        obj.visible =
          (!interior || obj.userData.route === 'horizontal') && t >= 6 / 12;
      for (const { obj, H } of coils) {
        obj.visible = H || !interior;
        obj.material.emissive.setHex(
          obj.userData.route === route && !open.has(route) ? 0x401904 : 0,
        );
        const geo = obj.geometry;
        geo.setDrawRange(
          0,
          3 *
            Math.floor(
              (geo.index.count / 3) *
                Math.min(1, Math.max(0, (t * 12 - 5) * 2 - (H ? 0 : 1))),
            ),
        );
      }
    },
  };
}
