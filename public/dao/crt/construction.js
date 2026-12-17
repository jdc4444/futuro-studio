// Build ledger. A named part may contain several primitives. Its complete
// geometry is seated in one operation, and can be independently unwound.
import { surfaceMaterial, linear } from './studio.js';
import { PI, TAU } from './receiver.js';
export const T = window.THREE,
  V = (...a) => new T.Vector3(...a);
export const palette = {
  steel: 0x94a0a2,
  tin: 0xd6d4c7,
  iron: 0x333a40,
  black: 0x151819,
  phen: 0x483327,
  coal: 0x242728,
  brass: 0xd6a458,
  copper: 0xce713a,
  red: 0xbf4230,
  green: 0x2e544c,
  wire: 0x976a38,
  cream: 0xeee0bd,
  glass: 0xacd2d5,
  blue: 0x367995,
  wood: 0x764126,
};
const shade = new Map(
  Object.entries(palette).map(([k, v]) => [
    v,
    {
      steel: 'steel',
      tin: 'tin',
      iron: 'iron',
      black: 'rubber',
      phen: 'phenolic',
      coal: 'iron',
      brass: 'copper',
      copper: 'copper',
      green: 'phenolic',
      cream: 'ceramic',
      glass: 'glass',
      wood: 'varnish',
    }[k] || 'jacket',
  ]),
);
const UP = V(0, 1, 0);
const flat = new T.BoxGeometry(1, 1, 1),
  round = new T.CylinderGeometry(1, 1, 1, 32),
  fine = new T.CylinderGeometry(1, 1, 1, 10);
let grain;
function walnut() {
  if (grain) return grain;
  const N = 512,
    p = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const w =
        x +
        6 * Math.cos((TAU * y) / N) +
        4 * Math.sin(0.12 * x + 0.016 * y) +
        1.7 * Math.sin(0.2 * x - 0.038 * y);
      const v =
        0.49 +
        0.07 * Math.sin(w * 0.64) +
        0.035 * Math.cos(w * 0.19) +
        0.032 * Math.sin(w * 2.2) +
        0.045 * Math.sin(w * 7.352 + 0.14 * y) +
        0.035 * Math.cos(y * 4.22 + x);
      const i = 4 * (x + y * N);
      p[i] = v * 255;
      p[i + 1] = v * 145;
      p[i + 2] = v * 78;
      p[i + 3] = 255;
    }
  grain = new T.DataTexture(p, N, N);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipMapLinearFilter;
  grain.generateMipmaps = true;
  grain.encoding = T.sRGBEncoding;
  grain.needsUpdate = true;
  return grain;
}
export function kit() {
  const root = new T.Group(),
    rows = [],
    bin = new Map(),
    bundles = new Map(),
    single = [],
    materials = new Map(),
    obj = new T.Object3D();
  const group = (name, parent = root, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    g.name = name;
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  };
  let chapter = '',
    part = -1,
    parent = root;
  function mountGroup(g, name) {
    parent = g;
    if (name) chapter = name;
  }
  function add(name, dir = [0, 44, 0]) {
    part = rows.length;
    rows.push({ name, chapter, dir: V(...dir), layer: parent });
    return part;
  }
  function material(c, opacity = 1, finish = shade.get(c) || 'jacket') {
    if (typeof c === 'object') return c;
    const key = c + ':' + opacity + ':' + finish;
    if (!materials.has(key))
      materials.set(
        key,
        c === palette.wood
          ? surfaceMaterial(0xffffff, 'varnish', 1, walnut())
          : surfaceMaterial(c, finish, opacity),
      );
    return materials.get(key);
  }
  function custom(
    geometry,
    color,
    pos = [0, 0, 0],
    rot = [0, 0, 0],
    layer = parent,
  ) {
    const o = new T.Mesh(geometry, material(color));
    o.position.set(...pos);
    o.rotation.set(...rot);
    layer.add(o);
    single.push({ o, part, home: o.position.clone() });
    o.receiveShadow = !o.material.isShaderMaterial;
    o.castShadow = !o.material.transparent && !o.material.isShaderMaterial;
    return o;
  }
  function inst(geometry, c, pos, scale, rot = null) {
    const finish = shade.get(c) || 'jacket',
      key = [
        parent.id,
        geometry.id,
        finish,
        c === palette.wood ? 'wood' : '',
      ].join('/');
    if (!bin.has(key))
      bin.set(key, {
        parent,
        geometry,
        finish,
        items: [],
        wood: c === palette.wood,
      });
    obj.position.set(...pos);
    obj.scale.set(...scale);
    if (rot?.isQuaternion) obj.quaternion.copy(rot);
    else obj.rotation.set(...(rot || [0, 0, 0]));
    obj.updateMatrix();
    bin.get(key).items.push({ part, c, matrix: obj.matrix.clone() });
  }
  const box = (x, y, z, w, h, d, c, rot) =>
    inst(flat, c, [x, y, z], [w, h, d], rot);
  const cyl = (x, y, z, r, h, c, axis = 'y') =>
    inst(
      r < 1.5 ? fine : round,
      c,
      [x, y, z],
      [r, h, r],
      axis === 'z'
        ? [PI / 2, 0, 0]
        : axis === 'x'
          ? [0, 0, PI / 2]
          : axis === 'y'
            ? null
            : axis,
    );
  function rod(a, b, r, c) {
    const A = V(...a),
      B = V(...b),
      L = A.distanceTo(B);
    if (L > 0.00001)
      inst(
        r < 2 ? fine : round,
        c,
        A.clone().lerp(B, 0.5).toArray(),
        [r, L, r],
        new T.Quaternion().setFromUnitVectors(UP, B.sub(A).normalize()),
      );
  }
  function ring(x, y, z, r, gauge, c, axis = 'z', n = 64) {
    const t = [r, gauge, n].join('/');
    if (!bundles.has(t)) bundles.set(t, new T.TorusGeometry(r, gauge, 8, n));
    inst(
      bundles.get(t),
      c,
      [x, y, z],
      [1, 1, 1],
      axis === 'z' ? null : axis === 'y' ? [PI / 2, 0, 0] : [0, PI / 2, 0],
    );
  }
  function wire(points, r, c, segments = Math.max(12, points.length * 5)) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => V(...p)),
      false,
      'catmullrom',
      0.32,
    );
    const mesh = custom(new T.TubeGeometry(curve, segments, r, 7, false), c);
    mesh.castShadow = false;
    return mesh;
  }
  function helix(x, y, z, r, len, turns, gauge, c, ax = 'y') {
    const pts = [];
    for (let i = 0; i <= turns * 14; i++) {
      const a = (TAU * i) / 14,
        b = len * (i / (turns * 14) - 0.5),
        dx = r * Math.cos(a),
        dz = r * Math.sin(a);
      pts.push(
        ax === 'y'
          ? [x + dx, y + b, z + dz]
          : ax === 'x'
            ? [x + b, y + dx, z + dz]
            : [x + dx, y + dz, z + b],
      );
    }
    return wire(pts, gauge, c, turns * 14);
  }
  function bolt(x, y, z, r = 3, axis = 'z', name = 'Slotted machine screw') {
    add(name, axis === 'z' ? [0, 0, 45] : [0, 40, 0]);
    cyl(x, y, z, r * 1.24, r * 0.21, palette.iron, axis);
    cyl(
      x,
      y + (axis === 'y' ? r * 0.43 : 0),
      z + (axis === 'z' ? r * 0.43 : 0),
      r,
      r * 0.7,
      palette.tin,
      axis,
    );
    box(
      x,
      y + (axis === 'y' ? r * 0.8 : 0),
      z + (axis === 'z' ? r * 0.8 : 0),
      r * 1.45,
      r * 0.17,
      r * 0.17,
      palette.coal,
    );
  }
  function lathe(
    points,
    c,
    pos,
    rotate = [PI / 2, 0, 0],
    span = TAU,
    steps = 72,
  ) {
    return custom(
      new T.LatheGeometry(
        points.map(([r, h]) => new T.Vector2(r, h)),
        steps,
        0,
        span,
      ),
      c,
      pos,
      rotate,
    );
  }
  function finish() {
    const packed = [];
    for (const { items, geometry, parent, finish, wood } of bin.values()) {
      const mesh = new T.InstancedMesh(
        geometry,
        wood ? material(palette.wood) : surfaceMaterial(0xffffff, finish),
        items.length,
      );
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = true;
      items.forEach(({ matrix, c }, i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, linear(wood ? 0xffffff : c));
      });
      mesh.name = parent.name;
      parent.add(mesh);
      packed.push({ items, mesh, last: -1 });
    }
    let prev = -1;
    function build(n) {
      if (n === prev) return;
      prev = n;
      const count = Math.ceil(n),
        fly = Math.floor(n),
        e = (1 - (n - fly)) ** 2;
      for (const q of packed) {
        const { items, mesh } = q;
        if (q.last >= 0)
          for (let i = q.last; i < items.length && items[i].part === q.key; i++)
            mesh.setMatrixAt(i, items[i].matrix);
        let a = 0,
          b = items.length;
        while (a < b) {
          const j = (a + b) >> 1;
          if (items[j].part < count) a = j + 1;
          else b = j;
        }
        mesh.count = a;
        mesh.visible = a > 0;
        let i = a;
        while (i > 0 && items[i - 1].part === fly) i--;
        if (i < a || q.last >= 0) mesh.instanceMatrix.needsUpdate = true;
        q.last = i < a ? i : -1;
        q.key = fly;
        for (; i < a; i++) {
          const m = items[i].matrix.clone(),
            d = rows[fly].dir;
          m.elements[12] += d.x * e;
          m.elements[13] += d.y * e;
          m.elements[14] += d.z * e;
          mesh.setMatrixAt(i, m);
        }
      }
      for (const { o, part, home } of single) {
        o.visible = part < count;
        o.position.copy(home);
        if (part === fly) o.position.addScaledVector(rows[part].dir, e);
      }
    }
    // Separate a small cutaway by physical layer. Always start from the
    // original local transform so scrubbing or toggling cannot accumulate drift.
    function separate(offset) {
      for (const q of packed) {
        for (let j = 0; j < q.mesh.count; j++) {
          const { matrix, part } = q.items[j],
            m = matrix.clone(),
            p = offset(part, rows[part]);
          m.elements[12] += p[0];
          m.elements[13] += p[1];
          m.elements[14] += p[2];
          q.mesh.setMatrixAt(j, m);
        }
        q.mesh.instanceMatrix.needsUpdate = true;
      }
      for (const { o, home, part } of single)
        o.position.copy(home).add(V(...offset(part, rows[part])));
      prev = -1;
    }
    return { root, rows, build, packed, single, separate };
  }
  return {
    root,
    rows,
    add,
    group,
    mountGroup,
    custom,
    material,
    box,
    cyl,
    wire,
    helix,
    lathe,
    rod,
    bolt,
    ring,
    finish,
  };
}
export function luminous(tone, power = 0.35) {
  return new T.MeshStandardMaterial({
    color: linear(tone),
    emissive: linear(tone),
    emissiveIntensity: power,
    side: T.DoubleSide,
    roughness: 0.28,
  });
}
// Parametric shallow face, v=1 at the top. All display materials sample a
// post-receiver buffer, never the film's RGB texture.
export function faceGeometry(w, h, sag, roundness = 0) {
  const g = new T.PlaneGeometry(w, h, 80, 60),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) * 2) / w,
      v = (p.getY(i) * 2) / h;
    p.setXYZ(
      i,
      u * w * 0.5 * (1 - roundness * v ** 6),
      v * h * 0.5 * (1 - roundness * u ** 6),
      -sag * (u * u + v * v),
    );
  }
  g.computeVertexNormals();
  return g;
}
export function panel(k, x, y, z, w, h, d, t, c) {
  k.box(x - w / 2 - t / 2, y, z, t, h + 2 * t, d, c);
  k.box(x + w / 2 + t / 2, y, z, t, h + 2 * t, d, c);
  k.box(x, y + h / 2 + t / 2, z, w, t, d, c);
  k.box(x, y - h / 2 - t / 2, z, w, t, d, c);
}
export function cable(k, name, a, b, c, r = 1.35, bow = 20) {
  k.add(name, [0, -42, 0]);
  const A = V(...a),
    B = V(...b),
    p = A.clone().lerp(B, 0.24),
    q = A.clone().lerp(B, 0.76);
  p.y += bow;
  q.y += bow;
  p.z -= bow * 0.36;
  q.z -= bow * 0.36;
  k.wire([a, p.toArray(), q.toArray(), b], r, c, 26);
  for (const pt of [a, b]) k.cyl(...pt, r * 1.8, 3 * r, palette.tin);
}

// Ink on the part itself. One local texture per engraved nameplate.
export function plate(k, x, y, z, w, h, title, sub = '', dark = true) {
  const cv = document.createElement('canvas');
  cv.width = 768;
  cv.height = Math.round((768 * h) / w);
  const g = cv.getContext('2d'),
    H = cv.height;
  g.fillStyle = dark ? '#1c2021' : '#d8caa4';
  g.fillRect(0, 0, 768, H);
  g.fillStyle = g.strokeStyle = dark ? '#e0bd7e' : '#332c27';
  g.lineWidth = 3;
  g.strokeRect(8, 8, 752, H - 16);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = 'bold ' + Math.min(124, H * (sub ? 0.39 : 0.61)) + 'px Georgia';
  g.fillText(title, 384, H * (sub ? 0.36 : 0.51), 686);
  if (sub) {
    g.font = '500 ' + Math.min(63, H * 0.19) + 'px sans-serif';
    g.fillText(sub, 384, H * 0.735, 675);
  }
  const map = new T.CanvasTexture(cv);
  map.encoding = T.sRGBEncoding;
  map.anisotropy = 4;
  k.add(title + ' · nameplate', [0, 0, 21]);
  k.custom(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }), [
    x,
    y,
    z,
  ]);
  for (const s of [-1, 1])
    k.cyl(
      x + s * (w * 0.468),
      y,
      z + 0.27,
      Math.min(w * 0.014, 1.55),
      0.64,
      palette.brass,
      'z',
    );
}
