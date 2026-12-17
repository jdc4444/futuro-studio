import { boards, parts, headers, headerKey, resistance } from './boards.js';
import { traces } from './traces.js';
import { routes, clamp } from './circuit.js';
const T = window.THREE,
  V = (...p) => new T.Vector3(...p),
  pi = Math.PI,
  tau = 2 * pi;
const steel = 0x727b7c,
  tin = 0xc0bdb1,
  iron = 0x343b40,
  rubber = 0x171c1f,
  porcelain = 0xe0d8b6,
  copper = 0xb75d28,
  brass = 0xb89752,
  pcb = 0x244e40;
export const adjusters = {
  'neck.R105': 'red',
  'neck.R106': 'green',
  'neck.R113': 'blueCut',
  'neck.R114': 'redCut',
  'neck.R115': 'greenCut',
  'main.R909': 'b1',
  'main.R408': 'height',
  R11: 'focus',
  'main.L503': 'width',
};
const plus = [0, 1, 0],
  front = [0, 0, 1],
  right = [1, 0, 0];
const RGB = [0xf55a3a, 0x60cf8c, 0x53a5ff];
const unit = V(0, 1, 0);
export const steps = [
  'Faceplate',
  'Phosphors',
  'Shadow mask',
  'Glass funnel',
  'Cathodes & grids',
  'Yoke',
  'Chassis',
  'Printed copper',
  'Components',
  'Socket board',
  'Harness',
  'Power & raster',
];
export function assemble(root, picture) {
  const stages = [],
    picks = [],
    batches = new Map(),
    geo = {},
    mats = {},
    wires = [],
    motion = [],
    mounts = {},
    registry = {},
    slices = [],
    names = [],
    diodes = [];
  const add = (parent, obj) => {
    parent.add(obj);
    return obj;
  };
  const group = (name, no, shift = [0, 0, 0]) => {
    const g = add(root, new T.Group());
    g.name = name;
    g.userData = { no, shift: V(...shift) };
    stages.push(g);
    return g;
  };
  const face = group('Faceplate', 0, [0, 8, 150]),
    light = group('Phosphors', 1, [0, 8, 156]),
    mask = group('Shadow mask', 2, [0, 4, 67]),
    shell = group('Funnel', 3, [0, 0, -12]),
    gun = group('Gun', 4, [0, 6, -156]),
    yoke = group('Deflection', 5, [0, 13, -56]),
    chassis = group('Frame', 6, [0, -24, 0]),
    base = group('Main board', 7, [0, -100, -8]),
    devices = group('Components', 8, [0, -100, -8]),
    neck = group('Neck board', 9, [0, 4, -232]),
    loom = group('Harness', 10),
    beam = group('Beam', 11);
  function mat(col, alpha = 1, shine = 34) {
    const key = col + ':' + alpha + ':' + shine;
    return (mats[key] ??= new T.MeshPhongMaterial({
      color: col,
      shininess: shine,
      specular: 0x21242a,
      side: T.DoubleSide,
      transparent: alpha < 1,
      opacity: alpha,
      depthWrite: alpha === 1,
    }));
  }
  function mesh(g, geometry, m) {
    return add(g, new T.Mesh(geometry, m));
  }
  const scratch = new T.Object3D(),
    slots = new Map();
  function item(g, type, color, pos, scale, axis = plus, key = '') {
    const id = g.name + type;
    if (!batches.has(id)) batches.set(id, { g, type, a: [] });
    scratch.position.set(...pos);
    scratch.scale.set(...scale);
    scratch.quaternion.setFromUnitVectors(unit, V(...axis).normalize());
    scratch.updateMatrix();
    batches.get(id).a.push({ matrix: scratch.matrix.clone(), color, key });
    if (key && !registry[key]) registry[key] = { g, pos: V(...pos) };
  }
  const box = (g, p, d, c, k) => item(g, 'box', c, p, d, plus, k);
  const tube = (g, p, r, h, c, axis = plus, k = '') =>
    item(g, r >= 5 ? 'round' : 'rod', c, p, [r, h, r], axis, k);
  function rod(g, a, b, r, c, k = '') {
    const l = V(...b).sub(V(...a));
    tube(
      g,
      l
        .clone()
        .multiplyScalar(0.5)
        .add(V(...a))
        .toArray(),
      r,
      l.length(),
      c,
      l.normalize().toArray(),
      k,
    );
  }
  function ring(g, p, rad, r, c) {
    const q = mesh(g, new T.TorusGeometry(rad, r, 9, 72), mat(c));
    q.position.set(...p);
    return q;
  }
  function cable(g, points, r, c, tag = '', closed = false, segments = 40) {
    const curve = new T.CatmullRomCurve3(
      points.map((a) => V(...a)),
      closed,
      'catmullrom',
      0.39,
    );
    const o = mesh(
      g,
      new T.TubeGeometry(curve, segments, r, 8, closed),
      mat(c, 1, 22),
    );
    if (tag) {
      o.material = o.material.clone();
      o.userData = { route: tag };
      wires.push({ o, curve, tag, c });
      picks.push(o);
    }
    return o;
  }
  function anchor(g, key, pos) {
    registry[key] = { g, pos: V(...pos) };
  }
  // A swept superellipse changes continuously from the faceplate to a circular neck.
  function shellGeo(profiles, res = 112) {
    const a = [],
      uv = [],
      idx = [];
    profiles.forEach(([w, h, z, n], k) => {
      for (let i = 0; i <= res; i++) {
        const theta = (tau * i) / res,
          x = Math.cos(theta),
          y = Math.sin(theta);
        a.push(
          w * Math.sign(x) * Math.abs(x) ** (2 / n),
          h * Math.sign(y) * Math.abs(y) ** (2 / n),
          z,
        );
        uv.push(i / res, k / (profiles.length - 1));
        if (i && k) {
          const j = k * (res + 1) + i;
          idx.push(j - res - 2, j - res - 1, j, j - res - 2, j, j - 1);
        }
      }
    });
    return buffer(a, uv, idx);
  }
  function buffer(a, uv, idx) {
    const o = new T.BufferGeometry();
    o.setAttribute('position', new T.Float32BufferAttribute(a, 3));
    o.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    o.setIndex(idx);
    o.computeVertexNormals();
    return o;
  }
  function skin(g, profiles, col, alpha = 1) {
    const o = mesh(g, shellGeo(profiles), mat(col, alpha, 70));
    slices.push(o);
    return o;
  }
  // Keep the electron landing surface in the same space as the glass.
  const glassZ = (x, y) => 29 - 13 * (x / 196) ** 2 - 10 * (y / 147) ** 2;
  function panel() {
    const a = [],
      uv = [],
      idx = [];
    for (let j = 0; j <= 80; j++)
      for (let i = 0; i <= 100; i++) {
        const u = i / 50 - 1,
          v = j / 40 - 1,
          x = u * 196 * (1 - 0.058 * v ** 8),
          y = v * 147 * (1 - 0.067 * u ** 8);
        a.push(x, y, glassZ(x, y));
        uv.push(i / 100, j / 80);
        if (j && i) {
          const q = j * 101 + i;
          idx.push(q - 102, q - 101, q, q - 102, q, q - 1);
        }
      }
    return buffer(a, uv, idx);
  }
  const pictureMesh = mesh(light, panel(), picture.material);
  pictureMesh.name = 'Screen';
  skin(
    face,
    [
      [194, 145, 6, 8],
      [200, 152, 5, 8],
      [204, 156, 0, 8],
      [206, 158, -17, 8],
      [205, 157, -37, 8],
    ],
    0x242a2b,
  );
  skin(
    face,
    [
      [206, 158, -17, 8],
      [207, 159, -19, 8],
      [207, 159, -37, 8],
      [205, 157, -38, 8],
    ],
    0x76807d,
  );
  skin(
    face,
    [
      [206, 158, -38, 8],
      [206, 158, -44, 8],
    ],
    rubber,
  );
  const perforation = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader:
      'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;void main(){
  vec2 st=q*vec2(480.,205.);
  vec2 w=fwidth(st);st.y+=.5*mod(floor(st.x),2.);
  vec2 edge=abs(fract(st)-.5);
  float slot=step(edge.x,.303)*step(edge.y,.432);
  if(w.x<.57&&slot>.5)discard;
  float v=mix(.17,.085,smoothstep(.15,.75,w.x));
  gl_FragColor=vec4(v*.89,v,v*1.12,1.);}`,
  });
  const foil = mesh(mask, panel(), perforation);
  foil.position.z = -15;
  foil.scale.set(0.978, 0.978, 1);
  skin(
    mask,
    [
      [192, 144, -13, 8],
      [192, 144, -31, 8],
      [189, 141, -32, 8],
    ],
    0x515757,
  );
  const bell = skin(
    shell,
    [
      [204, 156, -44, 8],
      [204, 156, -57, 8],
      [197, 150, -70, 7],
      [177, 138, -90, 5],
      [144, 117, -118, 4],
      [101, 87, -156, 3.1],
      [61, 56, -195, 2.5],
      [32, 32, -224, 2],
      [19, 19, -243, 2],
      [15, 15, -253, 2],
    ],
    0x414848,
  );
  skin(
    shell,
    [
      [203, 155, -57, 8],
      [202, 155, -64, 8],
      [178, 140, -92, 5],
      [144, 119, -122, 4],
      [122, 104, -140, 3.6],
    ],
    0x4d5553,
  );
  skin(
    shell,
    [
      [15, 15, -252, 2],
      [15, 15, -365, 2],
      [14, 14, -370, 2],
    ],
    0x879b99,
    0.24,
  );
  // Stamped frame and mounting ears.
  for (const side of [-1, 1]) {
    const x = side * 210;
    for (const y of [-143, 143]) {
      box(chassis, [x, y, -28], [28, 34, 4], steel);
      tube(chassis, [x + side * 3, y, -23], 7, 5, rubber, front);
      tube(chassis, [x + side * 3, y, -19], 5, 4, tin, front);
      box(chassis, [x + side * 3, y, -16.7], [6, 0.95, 0.55], iron);
      box(chassis, [x + side * 3, y, -16.6], [0.95, 6, 0.55], iron);
    }
    box(chassis, [x, 0, -33], [5, 330, 28], steel);
    box(chassis, [x, -172, -186], [9, 15, 335], iron);
    box(chassis, [x, -179, -186], [29, 3, 335], steel);
    const s = new T.Shape();
    s.moveTo(-40, 155);
    s.lineTo(-75, 147);
    s.lineTo(-339, -149);
    s.lineTo(-339, -169);
    s.lineTo(-41, -169);
    s.closePath();
    const hole = new T.Path();
    hole.moveTo(-70, 93);
    hole.lineTo(-270, -132);
    hole.lineTo(-70, -132);
    hole.closePath();
    s.holes.push(hole);
    const plate = mesh(
      chassis,
      new T.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false }),
      mat(0x858d8e),
    );
    plate.rotation.y = -pi / 2;
    plate.position.x = x;
    for (let j = 0; j < 4; j++) {
      tube(chassis, [x + side * 3, -145 + j * 72, -56], 4.2, 5, tin, right);
      tube(chassis, [x + side * 6, -145 + j * 72, -56], 2, 1, iron, right);
    }
    rod(chassis, [x, 145, -65], [x, -151, -337], 3.1, 0xabb3b2);
    for (let j = 0; j < 8; j++)
      box(chassis, [x + side * 1.25, -151, -97 - 26 * j], [3.8, 6, 17], iron);
  }
  for (let z of [-57, -111, -328]) {
    box(chassis, [0, -181, z], [423, 4, 39], steel);
    box(chassis, [0, -173, z - 18], [412, 17, 3], 0x68716f);
    for (let x of [-183, -148, 148, 183]) {
      tube(chassis, [x, -177, z], 5, 3, tin);
      box(chassis, [x, -175, z], [6, 0.8, 1], iron);
    }
  }
  // Rim degaussing turns and spring ground.
  const path = [];
  for (let i = 0; i < 60; i++) {
    const k = (i * tau) / 60;
    path.push([
      202 * Math.sign(Math.cos(k)) * Math.abs(Math.cos(k)) ** 0.32,
      153 * Math.sign(Math.sin(k)) * Math.abs(Math.sin(k)) ** 0.32,
      -68 + 2 * Math.cos(2 * k),
    ]);
  }
  cable(shell, path, 5.5, rubber, 'degauss', true, 120);
  anchor(shell, 'L01', path[0]);
  for (let i = 0; i < 60; i += 5)
    tube(
      shell,
      path[i],
      6.3,
      9,
      0x9a8460,
      V(...path[(i + 1) % 60])
        .sub(V(...path[(i + 59) % 60]))
        .normalize()
        .toArray(),
    );
  const spring = [
    [197, 133, -67],
    [134, 90, -122],
    [80, 45, -178],
    [20, 5, -245],
    [-44, -33, -212],
    [-126, -80, -134],
    [-196, -134, -68],
  ];
  cable(shell, spring, 1.65, steel, 'ground');
  anchor(shell, 'STRAP', spring[1]);
  const cup = [44, 132, -100];
  for (let i = 0; i < 5; i++)
    tube(
      shell,
      [44, 132 + i * 2, -100],
      22 - i * 3,
      2.3,
      0x202123,
      [0, 0.83, -0.56],
    );
  anchor(shell, 'EHT', cup);
  // In-line cathodes, ceramic supports, grids, common lens and getter.
  for (let i = 0; i < 3; i++) {
    let x = (i - 1) * 6.7;
    tube(gun, [x, 0, -344], 2.5, 22, porcelain, front);
    for (let j = 0; j < 22; j++)
      tube(gun, [x, 0, -351 + j * 0.585], 1.65, 0.34, copper, front);
    for (let j = 0; j < 6; j++) {
      tube(gun, [x, 0, -333 + j * 8], 3.1, 4.1, j % 2 ? steel : brass, front);
      tube(gun, [x, 0, -330.8 + j * 8], 1.6, 0.35, rubber, front);
    }
    rod(gun, [x, -1, -356], [x, -6, -369], 0.44, brass);
    anchor(gun, ['V01.RK', 'V01.GK', 'V01.BK'][i], [x, 0, -343]);
    const filament = mesh(
      gun,
      new T.SphereGeometry(1.9, 12, 8),
      new T.MeshBasicMaterial({ color: 0xff973c }),
    );
    filament.position.set(x, 0, -332);
    diodes.push(filament);
  }
  for (let y of [-7, 7]) box(gun, [0, y, -319], [18, 1.7, 68], porcelain);
  for (let i = 0; i < 4; i++) {
    tube(gun, [0, 0, -285 + i * 7], 11.5, 4.9, 0x8c8475, front);
    ring(gun, [0, 0, -282 + i * 7], 9.7, 0.76, brass);
  }
  ring(gun, [0, 0, -258], 12, 1.55, steel);
  tube(gun, [0, 0, -364], 14, 9, 0x34312c, front);
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    tube(gun, [10 * Math.cos(a), 10 * Math.sin(a), -374], 0.85, 20, tin, front);
  }
  // The yoke has two opposed pairs of saddle windings, ferrite and clamp rings.
  skin(
    yoke,
    [
      [67, 64, -193, 2],
      [69, 65, -201, 2],
      [57, 55, -205, 2],
      [35, 35, -236, 2],
      [24, 24, -259, 2],
    ],
    0x55321d,
  );
  for (let i = 0; i < 64; i++) {
    let a = (i * tau) / 64;
    const pts = Array.from({ length: 8 }, (_, j) => {
      let f = j / 7,
        r = 64 - 38 * f + 2 * Math.sin(pi * f);
      return [r * Math.cos(a), r * Math.sin(a), -201 - 53 * f];
    });
    for (let j = 0; j < 7; j++)
      rod(yoke, pts[j], pts[j + 1], 1.18, i % 5 ? 0xb96931 : 0xd8984c);
  }
  for (let side of [-1, 1])
    for (let k = 0; k < 2; k++)
      for (let j = 0; j < 13; j++) {
        const a = (k * pi) / 2 + (side === 1 ? pi : 0),
          span = 0.55 + j * 0.014;
        let path = [];
        for (let n = 0; n < 32; n++) {
          const t = (n * tau) / 32,
            th = a + span * Math.sin(t),
            f = 0.5 + 0.5 * Math.cos(t),
            r = 30 + f * 43 + j * 0.28;
          path.push([
            r * Math.cos(th),
            r * Math.sin(th),
            -253 + f * 53 - j * 0.15,
          ]);
        }
        for (let n = 0; n < 32; n++)
          rod(yoke, path[n], path[(n + 1) % 32], 0.84, k ? 0xd47d3a : 0xb45825);
      }
  for (let [z, r, rim, c] of [
    [-195, 68, 4, porcelain],
    [-222, 57, 4, iron],
    [-230, 51, 5, iron],
    [-251, 31, 4, porcelain],
    [-262, 23, 3, tin],
    [-270, 22, 2, rubber],
    [-277, 22, 2, steel],
    [-282, 23, 2, copper],
    [-288, 24, 2, steel],
  ])
    ring(yoke, [0, 0, z], r, rim, c);
  for (let j = 0; j < 4; j++) {
    const a = (j * pi) / 2;
    box(
      yoke,
      [Math.cos(a) * 56, Math.sin(a) * 56, -219],
      [9, 9, 17],
      porcelain,
    );
  }
  anchor(yoke, 'DY01.H', [50, 9, -224]);
  anchor(yoke, 'DY01.V', [-50, 9, -224]);

  // Populate both circuit boards from the annotated placement table. Every
  // instanced component retains its board-scoped identity for picking.
  const coord = (b, x, y, h = 0) =>
    b
      ? [-(x - 444) * 0.193, (374 - y) * 0.193, -381 - h]
      : [-(x - 800) * 0.244, -157 + h, -96 - (y - 130) * 0.24];
  function board(b, g, hardware, bounds) {
    const [x0, y0, x1, y1] = bounds,
      dx = x1 - x0,
      dy = y1 - y0;
    const u = b ? 0.193 : 0.244,
      lift = b ? front.map((x) => -x) : plus,
      across = b ? plus : front;
    const point = (x, y, h) => coord(b, x, y, h);
    let tex = document.createElement('canvas');
    tex.width = dx * 2;
    tex.height = dy * 2;
    const cx = tex.getContext('2d');
    cx.scale(2, 2);
    cx.translate(-x0, -y0);
    cx.fillStyle = b ? '#4a301d' : '#142c26';
    cx.fillRect(x0, y0, dx, dy);
    cx.beginPath();
    for (const path of traces[b]) {
      cx.moveTo(path[0], path[1]);
      for (let i = 2; i < path.length; i += 2) cx.lineTo(path[i], path[i + 1]);
      cx.closePath();
    }
    cx.fillStyle = b ? '#946537' : '#3e684e';
    cx.fill('evenodd');
    cx.lineWidth = 0.75;
    cx.strokeStyle = b ? '#e9c880' : '#8bb191';
    cx.stroke();
    const reverse = document.createElement('canvas');
    reverse.width = tex.width;
    reverse.height = tex.height;
    const rx = reverse.getContext('2d');
    rx.drawImage(tex, 0, 0);
    rx.globalCompositeOperation = 'source-atop';
    rx.fillStyle = '#b68b382b';
    rx.fillRect(0, 0, tex.width, tex.height);
    // Soft contact below the board-mounted packages.
    for (const { x, y, id } of boards[b]) {
      const r =
        id === 'C904'
          ? 134
          : id === 'T502'
            ? 143
            : id === 'V01'
              ? 94
              : /^[CLTX]/.test(id)
                ? 32
                : 21;
      const shade = cx.createRadialGradient(x, y, 0, x, y, r);
      shade.addColorStop(0, '#0b0e0bba');
      shade.addColorStop(1, '#0b0e0b00');
      cx.fillStyle = shade;
      cx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    cx.font = 'bold 9px monospace';
    cx.fillStyle = '#e5e2c7';
    cx.textAlign = 'center';
    for (const p of boards[b]) {
      let { x, y, id, key, vertical, value } = p;
      const at = (X = 0, Y = 0, H = 0) => point(x + X / u, y + Y / u, H);
      const bx = (X, Y, h, w, d, t, col) =>
        box(hardware, at(X, Y, h), b ? [w, d, t] : [w, t, d], col, key);
      const dot = (X, Y, h, r, l, c, axis = lift) =>
        tube(hardware, at(X, Y, h), r, l, c, axis, key);
      const pin = (X, Y, z = 3) => {
        dot(X, Y, -0.1, 1.27, 0.7, brass);
        dot(X, Y, -2.6, 0.99, 0.8, tin);
        dot(X, Y, (z - 3) * 0.5, 0.34, z + 3, tin);
      };
      const pair = (off, z = 2) => {
        for (let s of [-1, 1])
          pin(vertical ? 0 : off * s, vertical ? off * s : 0, z);
      };
      registry[key] = { g: hardware, pos: V(...at(0, 0, 5)) };
      cx.fillText(id, x + (vertical ? 13 : 0), y + (vertical ? 0 : -11));
      const axis = vertical ? across : right;
      if (id === 'V01') {
        dot(0, 0, 4, 17, 9, porcelain);
        dot(0, 0, 9, 12, 3, iron);
        for (let i = 0; i < 12; i++) {
          let t = (i * tau) / 12;
          pin(13 * Math.cos(t), 13 * Math.sin(t), 9);
        }
      } else if (id === 'IC501') {
        bx(0, 0, 3.7, 7.8, 21, 5.5, rubber);
        for (let i = 0; i < 8; i++)
          for (let s of [-1, 1]) {
            let y = (i - 3.5) * 2.54;
            pin(s * 4.7, y);
            bx(s * 4, y, 3, 1.7, 1, 0.55, tin);
          }
        dot(2, 8, 6.55, 0.8, 0.4, porcelain);
      } else if (headers[id] || id === 'S3') {
        const pins = headers[id] || [
          [1382, 252],
          [1330, 252],
          [1287, 252],
          [1245, 252],
        ];
        const first = pins[0],
          last = pins.at(-1);
        bx(
          ((first[0] + last[0]) / 2 - x) * u,
          ((first[1] + last[1]) / 2 - y) * u,
          3,
          Math.abs(first[0] - last[0]) * u + 6,
          Math.abs(first[1] - last[1]) * u + 6,
          5.2,
          porcelain,
        );
        pins.forEach(([px, py], i) => {
          if (id === 'Q' && i === 1) return; // keyway
          const a = (px - x) * u,
            d = (py - y) * u;
          pin(a, d, 12);
          dot(a, d, 8, 0.66, 7, brass);
          if (headers[id])
            anchor(hardware, headerKey(id, i + 1), point(px, py, 11));
        });
      } else if (id === 'T502') {
        dot(0, 0, 18, 27, 34, 0x241f1d);
        dot(0, 0, 38, 23, 11, iron);
        for (let j = 0; j < 11; j++)
          dot(0, 0, 10 + j * 2.05, 27.35, 0.75, 0x4e3324);
        bx(0, 0, 49, 56, 12, 9, iron);
        for (let s of [-1, 1]) bx(s * 24, 0, 27, 7, 12, 46, iron);
        dot(11, 12, 47, 5, 18, 0x743931);
        dot(11, 12, 56, 3, 2, rubber);
        for (let i = 0; i < 10; i++)
          pin(24 * Math.cos((i * tau) / 10), 24 * Math.sin((i * tau) / 10));
      } else if (id.startsWith('T') || id.startsWith('L')) {
        let r = id === 'L901' || id === 'T503' ? 12 : id === 'T501' ? 8 : 4;
        bx(0, 0, r + 2, 2 * r, 2 * r, 1.9 * r, iron);
        for (let j = 0; j < 11; j++)
          dot(0, 0, 3 + j * r * 0.15, r * 1.08, r * 0.12, copper);
        bx(0, 0, 2 * r + 2, 2 * r, 4, 2, iron);
        for (let j of [-1, 1])
          for (let k of [-1, 1]) pin(j * r * 0.75, k * r * 0.75);
      } else if (id.startsWith('X')) {
        for (let j = -1; j <= 1; j++) pin(j * 2.2, Math.abs(j) - 1, 5);
        if (['X401', 'X402', 'X501'].includes(id) || b) {
          bx(0, 0, 10, 9, 4, 11, rubber);
          bx(0, -2.3, 13, 9, 1, 16, steel);
          dot(0, -2.7, 18, 1.4, 1, iron, across);
          if (!b)
            for (let j = -2; j <= 2; j++) bx(j * 3, -7, 11, 1.3, 10, 21, iron);
        } else {
          dot(0, 0, 7, 2.9, 5, rubber);
          bx(0, 0.75, 7, 5, 3.7, 5, rubber);
        }
      } else if (id.startsWith('C')) {
        let r = {
          C904: 22,
          C905: 8,
          C407: 4.5,
          C403: 5,
          C412: 7,
          C511: 10,
          C521: 10,
          C517: 9,
          C518: 7,
          C411: 10,
          C107: 5,
          C302: 6,
          C520: 5,
          C523: 4.7,
          C701: 4,
        }[id];
        if (r) {
          pair(r * 0.49);
          let h = r * 2.7 + 5;
          dot(0, 0, h / 2 + 1, r, h, 0x243a44);
          dot(0, 0, h + 1, r * 0.89, 0.6, steel);
          dot(0, 0, h - 1, r * 1.015, 0.9, iron);
          bx(0, r * 0.96, h * 0.51, r * 0.39, 0.57, h * 0.92, 0x8eaba8);
          for (let s of [0, 1])
            bx(
              0,
              0,
              h + 1.36,
              s ? 0.27 : r * 1.25,
              s ? r * 1.25 : 0.27,
              0.16,
              iron,
            );
        } else if (/^C5(1[2-5]|3\d)|C902|C903|C907/.test(id)) {
          pair(6);
          bx(0, 0, 7, 15, 5, 13, 0xb26b39);
        } else {
          pair(1.75);
          dot(0, 0, 5, 2.76, 1.55, 0xc18f53, across);
        }
      } else if (
        id === 'VR501' ||
        /^R(422|406|408|504|909)$/.test(id) ||
        (b && /^R(105|106|113|114|115)$/.test(id))
      ) {
        pair(4);
        pin(0, 3);
        bx(0, 0, 3.6, 10, 7, 6, 0x2b656e);
        dot(0, 0, 7, 3.6, 2, porcelain);
        if (adjusters[key]) {
          const slot = mesh(
            hardware,
            new T.BoxGeometry(...(b ? [5, 0.95, 0.33] : [5, 0.33, 0.95])),
            mat(iron),
          );
          slot.position.set(...at(0, 0, 8.1));
          slots.set(key, { slot, b });
        } else bx(0, 0, 8.1, 5, 0.95, 0.33, iron);
      } else if (id.startsWith('F') && !id.startsWith('FR')) {
        pair(9, 4);
        dot(0, 0, 4, 2.6, 18, 0x62797a, axis);
        for (let s of [-1, 1])
          dot(vertical ? 0 : 8 * s, vertical ? 8 * s : 0, 4, 3.2, 4, tin, axis);
      } else if (id.startsWith('W')) {
        let vertical = [
          'W403',
          'W404',
          'W405',
          'W406',
          'W407',
          'W409',
          'W412',
          'W417',
          'W418',
          'W419',
          'W425',
          'W902',
          'W903',
          'W904',
          'W907',
        ].includes(id);
        const z = vertical ? 6 : 0,
          a = vertical ? 0 : 6;
        pin(a, z);
        pin(-a, -z);
        rod(hardware, at(-a, -z, 3), at(a, z, 3), 0.38, tin, key);
      } else {
        const diode = id.startsWith('D'),
          large =
            [
              'R902',
              'R903',
              'FR901',
              'R904',
              'R509',
              'R514',
              'R515',
              'R116',
              'R117',
              'R118',
            ].includes(id) &&
            (!id.startsWith('R11') || b);
        const r = large ? 2.45 : diode ? 1.24 : 1.13,
          h = r + 1.7,
          l = large ? 13 : 6.6;
        pair(l * 0.65, h);
        dot(0, 0, h, 0.33, l * 1.31, tin, axis);
        dot(0, 0, h, r, l, diode ? rubber : large ? 0xb0b39d : 0xd0ad70, axis);
        const digits = resistance(value);
        if (!diode && !digits) continue;
        const exp = digits > 0 ? Math.floor(Math.log10(digits)) : 0;
        const val = Math.round(digits * 10 ** (1 - exp)),
          mult = exp - 1;
        const code = [
          0x191816, 0x6c3925, 0xb02d1f, 0xe17932, 0xe2c145, 0x3d7b43, 0x345e94,
          0x704d85, 0x858585, 0xece4d9,
        ];
        const colors = diode
          ? [tin]
          : [
              code[Math.floor(val / 10) % 10],
              code[val % 10],
              code[mult] ?? brass,
              brass,
            ];
        colors.forEach((col, j) => {
          let a = l * [-0.33, -0.13, 0.06, 0.34][j];
          dot(
            vertical ? 0 : a,
            vertical ? a : 0,
            h,
            r * 1.04,
            l * 0.071,
            col,
            axis,
          );
        });
      }
    }
    const ctr = point((x0 + x1) / 2, (y0 + y1) / 2, -1.3);
    box(g, ctr, b ? [dx * u, dy * u, 2] : [dx * u, 2, dy * 0.24], pcb);
    for (let side of [0, 1]) {
      const a = [];
      for (const [u, v] of [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ])
        a.push(...point(u, v, side ? -2.38 : 0.01));
      const t = new T.CanvasTexture(side ? reverse : tex);
      t.anisotropy = 4;
      mesh(
        g,
        buffer(a, [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 2, 0, 2, 3]),
        new T.MeshPhongMaterial({ map: t, side: T.DoubleSide, shininess: 9 }),
      );
    }
  }
  board(0, base, devices, [157, 131, 1442, 1156]);
  board(1, neck, neck, [181, 153, 688, 618]);
  // Side-mounted power devices, heater supply, focus divider and anode boot.
  for (const [x, key] of [
    [-205, 'X01'],
    [205, 'X04'],
  ]) {
    box(chassis, [x, -127, -233], [6, 48, 67], steel);
    for (let i = -3; i <= 3; i++)
      box(chassis, [x * 0.956, -127, -233 + i * 8], [17, 43, 2], iron);
    tube(chassis, [x * 0.902, -126, -235], 10, 6, tin, right, key);
    for (let j of [-1, 1])
      tube(chassis, [x * 0.894, -126 + j * 14, -235], 2.3, 4, tin, right);
  }
  box(chassis, [-184, -111, -316], [40, 80, 37], iron, 'R11');
  for (let y of [-97, -124]) {
    tube(chassis, [-184, y, -340], 10, 11, rubber, front, 'R11');
    box(chassis, [-184, y, -346], [11, 2, 1], porcelain, 'R11');
  }
  const terminal = (id) => [registry[id].g, registry[id].pos.toArray()];
  anchor(gun, 'V01.H', [0, 0, -350]);
  anchor(gun, 'V01.G2', [0, 0, -324]);
  anchor(gun, 'V01.F', [0, 0, -288]);
  anchor(shell, 'V01.A', cup);
  anchor(neck, 'V01.E', coord(1, 310, 595, 3));
  anchor(neck, 'R1', coord(1, 300, 242, 4));
  anchor(neck, 'R2', coord(1, 371, 242, 4));
  // Outside ends of the mains lead and RGB loom.
  for (let [y, w, h] of [
    [-125, 13, 18],
    [-157, 15, 14],
  ]) {
    box(chassis, [199, y, -358], [w, h, 15], rubber);
    box(chassis, [199, y, -366], [w - 2, h - 2, 3], iron);
    for (let z = 0; z < (y === -125 ? 6 : 2); z++)
      tube(
        chassis,
        [
          199,
          y + (z - (y === -125 ? 2.5 : 0.5)) * (y === -125 ? 2.1 : 6),
          -369,
        ],
        0.79,
        5,
        brass,
        front,
      );
  }
  for (let j = 0; j < 3; j++)
    box(
      yoke,
      [Math.sin((j * tau) / 3) * 61, Math.cos((j * tau) / 3) * 61, -201],
      [8, 8, 14],
      0x655241,
    );

  // Each harness wire is a continuous, individually addressable curve. Ends
  // follow moving assemblies in the exploded view.
  const links = [];
  function link(tag, start, end, via, c, r = 1.34) {
    const a = V(...start[1]),
      b = V(...end[1]);
    const o = cable(loom, [start[1], ...via, end[1]], r, c, tag);
    links.push({
      a,
      b,
      via: via.map((q) => V(...q)),
      g: start[0],
      h: end[0],
      o,
      r,
      wire: wires.at(-1),
    });
  }
  const main = (x, y, z = 10) => [devices, coord(0, x, y, z)],
    socket = (x, y, z = 4) => [neck, coord(1, x, y, z)];
  const fb = main(1276, 770, 45);
  // Tube-side solder cups and insulated wire ferrules.
  const socketContact = (x, y) => {
    tube(neck, coord(1, x, y, 1), 1.88, 2.5, brass, front);
    tube(neck, coord(1, x, y, 2.7), 1.47, 2.1, tin, front);
    return socket(x, y, 3.7);
  };
  link(
    'anode',
    main(1276 + 11 / 0.244, 770 + 12 / 0.244, 56),
    [shell, cup],
    [
      [-157, -58, -275],
      [-176, 36, -215],
      [-148, 135, -159],
      [-54, 162, -137],
      [41, 152, -119],
    ],
    0xb03624,
    3.65,
  );
  for (let [j, tag, x, y, color] of [
    [0, 'blank', 529, 589, 0x825136],
    [1, 'red', 670, 475, RGB[0]],
    [2, 'green', 668, 546, RGB[1]],
    [3, 'blue', 625, 590, RGB[2]],
    [4, 'ground', 364, 194, 0xe3dccc],
  ]) {
    link(
      tag,
      terminal('S' + (j + 1)),
      socketContact(x, y),
      [
        [51 + j * 4, -113, -238],
        [77 + j * 3, -74, -315],
        [39 + j * 3, -62, -362],
        [-7 + j * 3, -57, -395],
      ],
      color,
      1.17,
    );
  }
  for (let j = 0; j < 6; j++) {
    const tag = ['red', 'green', 'blue', 'ground', 'vertical', 'horizontal'][j];
    link(
      tag,
      [chassis, [199, -130 + j * 2, -356]],
      terminal('J201.' + (j + 1)),
      [
        [159, -115 + j * 2, -320],
        [126, -107 + j * 2, -236],
        [96 + j * 3, -113, -197],
      ],
      [...RGB, rubber, 0xddcd94, 0xd1a245][j],
      1.15,
    );
  }
  for (let j = 0; j < 4; j++) {
    const v = j < 2;
    link(
      v ? 'vertical' : 'horizontal',
      terminal(['Q5', 'Q3', 'Q4', 'Q1'][j]),
      [yoke, [v ? -46 : 46, 7 + j * 2, -224]],
      [
        [-126 + j * 3, -119, -325],
        [-103 + j * 4, -61, -268],
        [-72 + j * 7, -20, -247],
      ],
      [0x4267bb, 0x969567, 0xcb4432, 0xf2cf64][j],
      1.68,
    );
  }
  for (let j = 0; j < 2; j++) {
    link(
      'mains',
      [chassis, [200, -160 + j * 5, -362]],
      terminal('P901.' + (j + 1)),
      [
        [147, -134 + j * 5, -365],
        [123, -131 + j * 6, -345],
      ],
      j ? 0x382820 : rubber,
      2.35,
    );
    link(
      'degauss',
      terminal('I' + (j + 1)),
      [shell, [196, -99 + j * 9, -69]],
      [
        [170, -94 + j * 3, -259],
        [195, -124 + j * 3, -169],
      ],
      j ? rubber : 0x805039,
      1.6,
    );
    link(
      'heater',
      main(1240 + j * 28, 874, 4),
      socketContact(300 + j * 71, 242),
      [
        [-91 + j * 5, -90, -360],
        [-84 + j * 5, -4, -386],
        [2 + j * 4, 52, -399],
      ],
      j ? 0xe8ddbb : rubber,
    );
    link(
      'lens',
      [chassis, [-181, -108 + j * 18, -302]],
      socketContact(j ? 551 : 599, j ? 257 : 172),
      [
        [-148, -55 + j * 8, -337],
        [-105, -9 + j * 9, -361],
        [-67, 47 + j * 6, -383],
      ],
      j ? 0xc49339 : 0x904327,
      1.9,
    );
    link(
      'output',
      terminal('T' + (j + 1)),
      socketContact(239 + 39 * j, 195),
      [
        [-99, -117 + j * 5, -355],
        [-74, -70 + j * 6, -393],
        [17, -25 + j * 5, -410],
      ],
      j ? rubber : 0xb73427,
    );
  }
  link(
    'ground',
    [shell, spring[1]],
    socketContact(310, 598),
    [
      [135, 119, -217],
      [114, 56, -299],
      [61, -24, -390],
    ],
    iron,
    1.55,
  );
  link(
    'lens',
    fb,
    [chassis, [-180, -121, -313]],
    [[-153, -110, -289]],
    0x9c4f2f,
    2.4,
  );
  for (let side of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      link(
        side < 0 ? 'horizontal' : 'regulate',
        [chassis, [side * 187, -124, -227 + i * 5]],
        side < 0 ? main(1382 - i * 48, 252) : terminal('B' + (i + 1)),
        [[side * 161, -126 + i * 3, -247]],
        [rubber, 0xce783d, 0x827545][i],
        1.15,
      );
  }
  // Oscilloscope tracer, not a visible stream of colored electrons.
  const ghost = add(root, new T.Group());
  for (const [i, g] of [shell, yoke, face].entries()) {
    for (const o of g.children)
      if (o.isMesh && !o.userData.route && !o.isInstancedMesh) {
        const shape = mesh(
          ghost,
          o.geometry,
          new T.MeshPhongMaterial({
            color: i === 1 ? 0xe6975b : 0x829d9e,
            shininess: 28,
            opacity: i === 1 ? 0.19 : 0.105,
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
          }),
        );
        shape.position.copy(o.position);
        shape.rotation.copy(o.rotation);
        shape.userData.source = g;
      }
  }
  const rays = [],
    targets = [];
  for (let j = 0; j < 3; j++) {
    const data = new Float32Array(3 * 55),
      geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.BufferAttribute(data, 3));
    const ray = add(
      beam,
      new T.Line(
        geom,
        new T.LineBasicMaterial({
          color: 0xfff0cc,
          transparent: true,
          opacity: 0.76,
          depthTest: false,
        }),
      ),
    );
    ray.frustumCulled = false;
    ray.renderOrder = 10;
    rays.push(ray);
    const ball = mesh(
      beam,
      new T.SphereGeometry(1.95, 12, 8),
      new T.MeshBasicMaterial({ color: RGB[j], depthTest: false }),
    );
    ball.renderOrder = 11;
    targets.push(ball);
  }
  // Draw repeated parts with one call for each stage and primitive family.
  geo.box = new T.BoxGeometry(1, 1, 1);
  geo.round = new T.CylinderGeometry(1, 1, 1, 28);
  geo.rod = new T.CylinderGeometry(1, 1, 1, 10);
  for (const batch of batches.values()) {
    const { g, type, a } = batch;
    let q = add(
      g,
      new T.InstancedMesh(
        geo[type],
        new T.MeshPhongMaterial({ shininess: 41, specular: 0x1f2224 }),
        a.length,
      ),
    );
    q.frustumCulled = false;
    q.userData.instances = a;
    a.forEach((v, i) => {
      q.setMatrixAt(i, v.matrix);
      q.setColorAt(i, new T.Color(v.color));
    });
    picks.push(q);
    batch.q = q;
  }
  const pickHalo = mesh(
    root,
    new T.TorusGeometry(7, 0.54, 6, 40),
    new T.MeshBasicMaterial({
      color: 0xffd48c,
      depthTest: false,
      transparent: true,
    }),
  );
  pickHalo.renderOrder = 20;
  pickHalo.visible = false;
  const pulses = wires.map(() =>
    mesh(
      loom,
      new T.SphereGeometry(1.92, 8, 6),
      new T.MeshBasicMaterial({
        color: 0xffdf99,
        transparent: true,
        depthTest: false,
      }),
    ),
  );
  const signalMarker = new T.SphereGeometry(1.3, 14, 8);
  const markerMaterial = new T.MeshBasicMaterial({
    color: 0xffd496,
    transparent: true,
    opacity: 0.82,
    depthTest: false,
  });
  const highlight = add(root, new T.Group());
  let selected = '',
    route = '',
    cut = false,
    spread = -1,
    progress = -1,
    layer = '';
  function select(key, tag) {
    selected = key;
    route = tag;
    highlight.clear();
    for (const k of routes[tag] || []) {
      if (k === key) continue;
      const pin = registry[k];
      if (!pin) continue;
      const o = mesh(highlight, signalMarker, markerMaterial);
      o.renderOrder = 19;
      o.userData.pin = pin;
    }
  }
  function configure(t, separate, section, kind) {
    if (
      progress === t &&
      separate === spread &&
      cut === section &&
      kind === layer
    )
      return;
    const shifted = spread !== separate;
    progress = t;
    spread = separate;
    cut = section;
    layer = kind;
    ghost.visible = section && t >= 0.99;
    ghost.children.forEach((o) =>
      o.position
        .copy(o.userData.source.userData.shift)
        .multiplyScalar(separate),
    );
    for (const g of stages) {
      const n = g.userData.no,
        p = clamp(t * 12 - n);
      g.position.copy(g.userData.shift).multiplyScalar(separate);
      g.visible = p > 0;
      g.scale.setScalar(0.0001 + 0.9999 * Math.min(1, p * 3));
      if (section && [0, 2, 3, 5, 6, 10].includes(n)) g.visible = false;
      if (section && n === 1) g.visible = p > 0;
      if (kind === 'copper' && [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11].includes(n))
        g.visible = false;
      if (kind === 'board' && g !== base && g !== devices) g.visible = false;
      if (kind === 'socket' && g !== neck) g.visible = false;
      if (kind === 'gun' && ![4, 11].includes(n)) g.visible = false;
      if (kind === 'mask' && ![2].includes(n)) g.visible = false;
    }
    for (const { q, a, g } of batches.values())
      q.count = Math.floor(a.length * clamp(t * 12 - g.userData.no));
    if (shifted)
      for (let { a, b, via, g, h, o, r, wire } of links) {
        const A = g.position,
          B = h.position;
        const curve = new T.CatmullRomCurve3(
          [
            a.clone().add(A),
            ...via.map((p, i) =>
              p.clone().add(A.clone().lerp(B, (i + 1) / (via.length + 1))),
            ),
            b.clone().add(B),
          ],
          false,
          'catmullrom',
          0.39,
        );
        o.geometry.dispose();
        o.geometry = new T.TubeGeometry(curve, 40, r, 8, false);
        wire.curve = curve;
        if (
          curve.getPoint(0).distanceTo(a.clone().add(A)) > 1e-5 ||
          curve.getPoint(1).distanceTo(b.clone().add(B)) > 1e-5
        )
          throw Error('Detached ' + wire.tag + ' lead');
      }
    for (let { o } of wires) o.visible = kind !== 'gun' && kind !== 'mask';
    for (let { o } of wires)
      o.geometry.setDrawRange(
        0,
        Math.floor((clamp(t * 12 - 10) * o.geometry.index.count) / 3) * 3,
      );
  }
  function adjust(key, fraction) {
    const target = slots.get(key);
    if (!target) return;
    target.slot.rotation[target.b ? 'z' : 'y'] = (fraction - 0.5) * pi * 1.55;
  }
  function update(a, s, time, showBeam) {
    const c = a.controls;
    diodes.forEach((o) =>
      o.material.color.setRGB(1, 0.32, 0.057).multiplyScalar(a.heat ** 3),
    );
    wires.forEach(({ tag, o, c: color, curve }, i) => {
      let match = tag === route;
      const cut = c.open.has(tag);
      o.material.color.set(cut ? 0x232527 : color);
      o.material.emissive.set(match && !cut ? 0x944619 : 0);
      const v = pulses[i];
      v.visible = match && !cut && c.power && progress === 1;
      if (v.visible) {
        curve.getPoint((time * 0.42 + i * 0.143) % 1, v.position);
        v.renderOrder = 18;
      }
    });
    const pin = registry[selected];
    pickHalo.visible = !!pin && pin.g.visible;
    if (pickHalo.visible) {
      pickHalo.position.copy(pin.pos).add(pin.g.position);
      pickHalo.rotation.x = pin.g === devices ? pi / 2 : 0;
    }
    for (const o of highlight.children) {
      const p = o.userData.pin;
      o.visible = p.g.visible;
      o.position.copy(p.pos).add(p.g.position);
    }
    beam.visible =
      showBeam &&
      a.energy > 0.01 &&
      progress > 0.99 &&
      !s.blank &&
      ['', 'section', 'gun'].includes(layer);
    if (!beam.visible) return;
    for (let j = 0; j < 3; j++) {
      let u = s.x,
        v = s.y;
      const bloom = 1 + 0.025 * a.load,
        aspect = a.m.aspect / (4 / 3);
      const tx =
        382 * ((u - 0.5) * c.width * bloom * Math.min(1, aspect) + c.hCenter) +
        (j - 1) * c.convergence * 0.8;
      const ty =
          286 *
            ((0.5 - v) * c.height * bloom * Math.min(1, 1 / aspect) +
              c.vCenter) +
          8 * spread,
        tz = glassZ(tx, ty) + 156 * spread;
      const attr = rays[j].geometry.attributes.position;
      for (let i = 0; i < 55; i++) {
        const z = -340 - 156 * spread + ((tz + 340 + 156 * spread) * i) / 54;
        const dist = clamp((z + 235 + 56 * spread) / (tz + 235 + 56 * spread));
        const f = dist < 0.1 ? dist ** 2 / 0.19 : (dist - 0.05) / 0.95;
        attr.setXYZ(i, (j - 1) * 6.7 * (1 - f) + tx * f, ty * f, z);
      }
      attr.needsUpdate = true;
      targets[j].position.set(tx, ty, tz);
    }
  }
  for (const id of new Set(Object.values(routes).flat()))
    if (!registry[id]) throw Error('Missing electrical endpoint ' + id);
  return {
    stages,
    adjust,
    select,
    update,
    configure,
    picks,
    registry,
    wires,
    pictureMesh,
    parts,
    batches,
    counts: {
      footprints: boards.flat().length,
      instances: Array.from(batches.values()).reduce(
        (s, v) => s + v.a.length,
        0,
      ),
      wires: wires.length,
      leads: links.length,
    },
  };
}
