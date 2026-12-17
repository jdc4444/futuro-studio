import {
  kit,
  T,
  V,
  palette as C,
  panel,
  cable,
  faceGeometry,
  plate,
} from './construction.js';
import { PI, TAU, clamp } from './receiver.js';
import { control, valveUnit, transformer } from './benchParts.js';
// Reference points digitised from RCA service layouts. x and z coordinates
// are mapped into the chassis reference rectangle before placing sockets.
const ctPoints = [
  [236, 201],
  [373, 211],
  [283, 246],
  [340, 246],
  [401, 245],
  [229, 294],
  [302, 316],
  [395, 317],
  [234, 353],
  [375, 349],
  [354, 380],
  [390, 381],
  [160, 405],
  [204, 405],
  [259, 405],
  [240, 435],
  [295, 432],
  [313, 448],
  [379, 447],
  [416, 429],
  [504, 429],
  [254, 467],
  [309, 480],
  [337, 460],
  [381, 481],
  [414, 472],
  [478, 453],
  [516, 486],
  [351, 512],
  [384, 508],
  [414, 510],
  [200, 549],
  [257, 560],
  [316, 563],
  [363, 552],
  [386, 560],
  [408, 547],
  [438, 566],
];
const monoPoints = [
  [42, 44],
  [111, 42],
  [186, 43],
  [255, 45],
  [320, 40],
  [386, 39],
  [62, 116],
  [143, 111],
  [226, 109],
  [307, 112],
  [387, 100],
  [34, 222],
  [46, 283],
  [43, 347],
  [40, 419],
  [40, 489],
  [107, 348],
  [105, 414],
  [110, 484],
  [185, 424],
  [182, 489],
  [343, 416],
  [339, 481],
  [409, 339],
  [413, 417],
  [406, 489],
  [470, 281],
  [470, 354],
  [473, 429],
  [473, 490],
];
function deck(k, id, base, w, d, y) {
  const { add, box, cyl, bolt, wire, mountGroup, rod } = k;
  mountGroup(base, 'Chassis');
  add('Folded chassis tray');
  box(0, y, -d / 2, w, 4, d, C.steel);
  for (const a of [-1, 1]) {
    add('Return flange');
    box(a * (w / 2 - 2), y - 26, -d / 2, 4, 55, d, C.steel);
    add('Chassis runner');
    box(a * (w / 2 - 14), y - 53, -d / 2, 31, 4, d, C.iron);
    for (let j = 0; j < 4; j++)
      bolt(a * (w / 2 - 13), y + 3, -d * (0.07 + 0.286 * j), 3, 'y');
  }
  for (const z of [-d + 2, -3]) {
    add('Folded edge');
    box(0, y - 26, z, w, 55, 3, C.steel);
  }
  mountGroup(base, 'Point-to-point wiring');
  for (let j = 0; j < 5; j++) {
    const z = (-d * (j + 1)) / 6;
    add('Phenolic tag strip ' + (j + 1));
    box(0, y - 15, z, w * 0.79, 6, 18, C.phen);
    for (let i = 0; i < 15; i++) {
      const x = (i - 7) * w * 0.05;
      add(
        ['Grid return', 'Coupling capacitor', 'Cathode bypass', 'Plate load'][
          (j + i) % 4
        ] +
          ' · ' +
          (j * 15 + i + 1),
        [0, -46, 0],
      );
      cyl(
        x,
        y - 27,
        z + 18,
        3 + (i % 3) * 0.63,
        22,
        i % 3 === 0 ? C.wire : C.cream,
        'z',
      );
      for (const a of [-1, 1]) {
        cyl(x, y - 19, z + 18 + 14 * a, 1.6, 19, C.tin);
        rod(
          [x, y - 27, z + 18 + 14 * a],
          [x, y - 27, z + 18 + 11 * a],
          0.55,
          C.tin,
        );
      }
      for (let b = 0; b < 3; b++)
        cyl(
          x,
          y - 27,
          z + 12 + b * 5,
          3.2 + (i % 3) * 0.63,
          1.98,
          [C.iron, C.red, C.copper, C.blue, C.green][(b + j + i) % 5],
          'z',
        );
    }
    for (let b = 0; b < 4; b++) {
      add('Insulated bus ' + (j * 4 + b + 1));
      const x = (b - 1.5) * w * 0.191;
      wire(
        [
          [x - 27, y - 23, z + 5],
          [x - 40, y - 36, z - 6],
          [x + 4, y - 43, z - d * 0.09],
          [x + 8, y - 24, z - d * 0.145],
        ],
        1.31,
        [C.red, C.green, C.cream, C.wire][b],
      );
    }
  }
}
function service(k, id, base, tubes, w, d, y) {
  const { mountGroup, add, box, cyl, ring } = k;
  const points =
    id === 4
      ? ctPoints.map(([x, z]) => [((x - 336) / 410) * w, ((z - 608) / 426) * d])
      : id === 3
        ? monoPoints.map(([x, z]) => [
            ((x - 253) / 548) * w,
            ((z - 537) / 563) * d,
          ])
        : Array.from({ length: 21 }, (_, i) => [
            ((i % 7) - 3) * 59,
            -(68 + Math.floor(i / 7) * 66),
          ]);
  for (let i = 0; i < points.length; i++) {
    const [coordinate, z] = points[i];
    let x = coordinate;
    if (id === 3 && Math.abs(x) < 120 && z > -295) x += x < 0 ? -97 : 97;
    const stem = valveUnit(
      k,
      x,
      y + 2,
      z,
      id === 4 ? 0.98 + (i % 4) * 0.032 : id === 2 ? 1.59 : 1.09,
      'Valve ' + (i + 1),
    );
    tubes.add(stem);
  }
  mountGroup(tubes, 'High voltage');
  const ix = w * 0.338,
    iz = id === 2 ? -d * 0.81 : -d * 0.777;
  transformer(k, id === 3 ? ix : -ix, y + 2, iz, id === 4 ? 1.43 : 1.28);
  add('Flyback cage');
  const x = id === 3 ? -ix : ix;
  for (const a of [-1, 1]) box(x + 44 * a, y + 55, iz, 2, 106, 97, C.iron);
  for (let j = 0; j < 12; j++)
    box(x, y + 108, iz + (j - 5.5) * 8, 89, 2, 4.3, C.steel);
  add('High-voltage winding');
  cyl(x, y + 55, iz, 37, 49, C.phen, 'z');
  for (let i = 0; i < 29; i++)
    ring(x, y + 55, iz - 21 + 1.5 * i, 37.4, 0.67, C.copper);
  for (let j = 0; j < 5; j++) {
    mountGroup(tubes, 'Filter bank');
    add('Filter can ' + (j + 1));
    const q = (j - 2) * 38;
    cyl(q, y + 39, -d + 31, 14.6, 72, C.tin);
    cyl(q, y + 5, -d + 31, 16, 6, C.black);
    ring(q, y + 74, -d + 31, 14.3, 1.29, C.steel, 'y', 30);
  }
}
function pcb(k, g, w, d, y) {
  const { mountGroup, add, box, cyl, ring } = k;
  mountGroup(g, 'Video PCB');
  add('Etched board');
  box(0, y, -d / 2, w, 2.4, d, C.green);
  for (let i = 0; i < 16; i++) {
    const z = -35 - i * 21;
    add('Copper bus ' + (i + 1));
    box(0, y - 1.36, z, 356, 0.22, 0.88, C.copper);
    for (let j = 0; j < 12; j++) {
      const x = (j - 5.5) * 28,
        part = (i * 3 + j * 7) % 19,
        kind =
          part < 9
            ? 'Resistor'
            : part < 13
              ? 'Electrolytic'
              : part < 16
                ? 'Film capacitor'
                : part < 18
                  ? 'Diode'
                  : 'Transistor';
      add(kind + ' · ' + (i * 12 + j + 1));
      for (const a of [-1, 1]) {
        cyl(x + a * 7, y - 2, z, 1.7, 1.3, C.tin);
        cyl(x + a * 7, y + 3, z, 0.43, 11, C.tin);
      }
      if (part < 9 || part === 16 || part === 17) {
        cyl(x, y + 7, z, 2.41, 11, part < 9 ? C.cream : C.black, 'x');
        cyl(x, y + 7, z, 0.49, 14, C.tin, 'x');
        for (let a = 0; a < 3; a++)
          cyl(
            x - 3 + 2.7 * a,
            y + 7,
            z,
            2.6,
            1.2,
            part < 9
              ? [C.copper, C.red, C.iron, C.green, C.brass][(a + part) % 5]
              : C.tin,
            'x',
          );
      } else if (part < 13) {
        cyl(x, y + 12, z, 6.6, 21, C.coal);
        cyl(x, y + 23, z, 6, 1, C.tin);
        box(x, y + 23.6, z, 7, 0.3, 0.57, C.iron);
      } else if (part < 16) box(x, y + 9, z, 16, 12, 6, C.red);
      else {
        box(x, y + 14, z, 11, 12, 6, C.black);
        cyl(x, y + 4, z, 0.55, 12, C.tin);
      }
    }
  }
  mountGroup(g, 'Line and frame drive');
  add('Finned heatsink');
  box(152, y + 42, -309, 6, 82, 138, C.steel);
  for (let j = 0; j < 19; j++)
    box(164, y + 42, -369 + j * 7, 25, 82, 1.5, C.tin);
  add('Flyback');
  cyl(-143, y + 51, -302, 29, 101, C.coal);
  for (let i = 0; i < 27; i++)
    ring(-143, y + 26 + i * 2.3, -302, 29, 0.94, C.iron, 'y', 36);
  add('High voltage cup');
  cyl(-143, y + 105, -302, 12, 17, C.red);
  add('Controller IC');
  box(-65, y + 10, -94, 19, 10, 67, C.black);
  for (let j = 0; j < 22; j++)
    for (const a of [-1, 1])
      box(-65 + 10 * a, y + 5, -125 + j * 2.91, 2.9, 11, 1.23, C.tin);
  add('DE-15 input');
  box(38, y + 17, -d, 46, 23, 12, C.tin);
  box(38, y + 17, -d - 7, 29, 14, 3, C.blue);
  for (let i = 0; i < 15; i++)
    cyl(
      28 + 4.8 * (i % 5),
      y + 13 + 4 * Math.floor(i / 5),
      -d - 9,
      1,
      2,
      C.iron,
      'z',
    );
}
function kinescope(k, id, g, w, h, L, display) {
  const {
    add,
    box,
    cyl,
    ring,
    material,
    lathe,
    wire,
    custom,
    mountGroup,
    rod,
  } = k;
  const r = w * 0.613,
    mono = id < 4,
    vga = id === 6;
  const body = k.group('Outer bulb', g),
    electrodes = k.group('Electron gun', g),
    optics = k.group('Deflection', g),
    screen = k.group('Screen', g);
  mountGroup(electrodes, 'Gun assembly');
  const gun =
    id === 4
      ? [
          [0, 8],
          [-7, -4],
          [7, -4],
        ]
      : vga
        ? [
            [-6, 0],
            [0, 0],
            [6, 0],
          ]
        : [[0, 0]];
  for (let i = 0; i < gun.length; i++) {
    const [x, y] = gun[i],
      tag = mono ? '' : ' · ' + ['R', 'G', 'B'][i];
    add('Cathode' + tag, [0, 0, -79]);
    cyl(x, y, -L + 44, 3.4, 14, C.cream, 'z');
    k.helix(x, y, -L + 33, 1.35, 11, 11, 0.39, C.copper, 'z');
    for (let j = 0; j < 5; j++) {
      add(
        [
          'Control grid',
          'Screen grid',
          'Focus cylinder',
          'Accelerator',
          'Final anode',
        ][j] + tag,
        [0, 0, -67],
      );
      const z = -L + 55 + 12 * j;
      ring(x, y, z, 3.49, 0.54, C.tin);
      lathe(
        [
          [3, z],
          [3, z + 9],
        ],
        j === 2 ? C.brass : C.steel,
        [x, y, 0],
        [PI / 2, 0, 0],
        TAU,
        20,
      );
    }
  }
  add('Glass support rods');
  for (const s of [-1, 1]) cyl(13 * s, 0, -L + 79, 1.45, 89, C.glass, 'z');
  mountGroup(body, 'Vacuum envelope');
  add('Glass neck');
  lathe(
    [
      [1, -L + 10],
      [17, -L + 14],
      [19, -L + 20],
      [19, -L + L * 0.304],
      [22, -L * 0.64],
    ],
    material(C.glass, 0.31),
    [0, 0, 0],
  );
  add('Graphite-coated cone', [0, 0, -82]);
  const profile = vga
    ? [
        [20, -L * 0.67],
        [28, -L * 0.57],
        [r * 0.84, -L * 0.19],
        [r, -39],
        [r, -21],
      ]
    : [
        [20, -L * 0.68],
        [30, -L * 0.58],
        [r * 0.47, -L * 0.38],
        [r * 0.84, -L * 0.18],
        [r, -49],
        [r, -18],
      ];
  if (vga) {
    const geom = new T.LatheGeometry(
      profile.map(([x, z]) => new T.Vector2(x, z)),
      96,
    );
    const p = geom.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        rr = Math.hypot(x, z),
        u = x / rr,
        v = z / rr,
        s = 1 / Math.pow(u ** 6 + v ** 6, 1 / 6),
        q = clamp((rr - 22) / (r - 22));
      p.setXYZ(
        i,
        x * (1 + (s * 0.847 - 1) * q),
        p.getY(i),
        z * (1 + (s * 0.652 - 1) * q),
      );
    }
    geom.computeVertexNormals();
    custom(geom, C.iron, [0, 0, 0], [PI / 2, 0, 0]);
  } else lathe(profile, C.iron, [0, 0, 0]);
  add('Final-anode connector');
  cyl(-r * 0.59, 0, -L * 0.325, 17, 13, C.black, 'x');
  add('Faceplate seal');
  if (!vga) {
    ring(0, 0, -19, r, 5, C.iron);
    cyl(0, 0, -14, r, 10, C.coal, 'z');
    ring(0, 0, -7, r * 0.99, 3.2, C.steel);
  } else {
    box(0, 0, -17, w + 15, h + 14, 20, C.coal);
    panel(k, 0, 0, -11, w + 15, h + 13, 16, 4, C.steel);
  }
  mountGroup(optics, 'Magnetic deflection');
  for (let i = 0; i < 2; i++) {
    const z = -L * 0.647 + i * 26,
      rad = 34 + i * 12;
    add('Insulating former');
    cyl(0, 0, z, rad, 29, C.phen, 'z');
    for (let j = 0; j < 2; j++) {
      add((i ? 'Vertical' : 'Horizontal') + ' coil ' + (j + 1));
      for (let u = 0; u < 10; u++) {
        const pts = [];
        const a = PI * j + (i * PI) / 2;
        for (let t = 0; t <= 32; t++) {
          const q = (TAU * t) / 32,
            angle = a + 0.94 * Math.sin(q),
            s = Math.cos(q),
            R = rad + 2.8 + u * 0.85 + 3 * s;
          pts.push([Math.cos(angle) * R, Math.sin(angle) * R, z + 18 * s]);
        }
        wire(pts, 0.74, u % 3 === 0 ? C.wire : C.copper, 38);
      }
    }
    add('Laminated yoke');
    ring(0, 0, z, rad + 12, 4, C.coal);
  }
  if (id === 4) {
    for (let j = 0; j < 3; j++) {
      const a = (j * TAU) / 3;
      add('Convergence magnet ' + (j + 1));
      rod(
        [24 * Math.sin(a), 24 * Math.cos(a), -L * 0.74],
        [48 * Math.sin(a), 48 * Math.cos(a), -L * 0.74],
        9,
        C.iron,
      );
    }
  }
  mountGroup(electrodes, 'Tube socket');
  add('Keyed socket');
  cyl(0, 0, -L + 6, 23, 18, C.phen, 'z');
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    add('Stem pin ' + (i + 1));
    cyl(14 * Math.cos(a), 14 * Math.sin(a), -L + 6, 1.34, 35, C.tin, 'z');
  }
  if (vga) {
    add('Neck PCB');
    box(0, 0, -L - 9, 126, 87, 2, C.green);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 8; i++) {
        add(['Red', 'Green', 'Blue'][j] + ' amplifier · ' + (i + 1));
        cyl(
          (j - 1) * 39 + (i % 2) * 18 - 9,
          14 * Math.floor(i / 2) - 22,
          -L - 18,
          4,
          14,
          i % 2 ? C.black : C.cream,
          'z',
        );
      }
  }
  mountGroup(screen, 'Faceplate');
  if (!mono) {
    add('Perforated mask');
    box(0, 0, -8, w * 0.94, h * 0.94, 1, C.iron);
  }
  add(mono ? 'White phosphor' : id === 4 ? 'Dot triads' : 'RGB phosphors');
  const light = custom(
    faceGeometry(w, h, 4.4, 0.045),
    display.material,
    [0, 0, 1],
  );
  const rays = gun.map(() => {
    const p = new T.BufferGeometry().setFromPoints(
      Array.from({ length: 48 }, () => V(0, 0, 0)),
    );
    const o = new T.Line(
      p,
      new T.LineBasicMaterial({
        color: 0xffdc90,
        depthTest: false,
        transparent: true,
        opacity: 0.96,
      }),
    );
    o.frustumCulled = false;
    o.renderOrder = 20;
    g.add(o);
    return o;
  });
  function update(c, cut, on, spread) {
    body.visible = optics.visible = !cut;
    electrodes.position.z = -spread * 88;
    screen.position.z = spread * 84;
    rays.forEach((o, j) => {
      o.visible = on && cut && !c.blank;
      if (!o.visible) return;
      const p = o.geometry.attributes.position;
      for (let i = 0; i < 48; i++) {
        const z = -L + 48 + ((L - 48) * i) / 47,
          d = clamp((z + 0.632 * L) / (0.632 * L));
        p.setXYZ(
          i,
          gun[j][0] * (1 - d) + (c.u - 0.5) * w * d,
          gun[j][1] * (1 - d) + (0.5 - c.v) * h * d,
          z,
        );
      }
      p.needsUpdate = true;
    });
  }
  return { update, light };
}
function cabinet(k, g, w, h, y, z, id) {
  const { mountGroup, add, box, cyl } = k;
  mountGroup(g, 'Fascia');
  const isV = id === 6,
    isCt = id === 4,
    c = isV ? 0xd6d3c1 : C.wood;
  const a = id === 3 ? 220 : isCt ? 296 : w - 65,
    b = id === 3 ? 163 : isCt ? 224 : h - 112;
  const borders = [(w - a) / 2, (h - b) / 2];
  for (const s of [-1, 1]) {
    add('Side stile');
    box(((w + a) * s) / 4, y, z, borders[0], b + 50, 32, c);
    add('Cross rail');
    box(0, y + s * (b / 2 + 15), z, a, 30, 32, c);
  }
  add('Inner reveal');
  panel(k, 0, y, z + 13, a - 5, b - 5, 7, 6, C.iron);
  add('Screen surround');
  panel(k, 0, y, z + 15, a + 8, b + 8, 6, 3, isV ? C.tin : C.brass);
  const t = y - b / 2 - 55;
  add('Control fascia');
  box(0, t, z, w, 50, 32, c);
  for (const s of [-1, 1])
    control(
      k,
      s * (w / 2 - 48),
      t,
      z + 15,
      16,
      s === 1 ? 'Tuning' : 'Contrast',
    );
  if (isV) {
    for (let j = 0; j < 5; j++) {
      add('Geometry trimmer');
      cyl(60 + j * 13, t, z + 18, 4, 6, C.coal, 'z');
    }
    add('Power indicator');
    cyl(-110, t, z + 18, 3.3, 5, 0x68b570, 'z');
  } else {
    add('Loudspeaker grille');
    box(0, t, z + 16, 149, 33, 3, C.phen);
    for (let j = 0; j < 29; j++)
      box((j - 14) * 5, t, z + 18, 2.1, 32, 2, C.brass);
  }
}
export function television(id, display) {
  const k = kit(),
    { group, mountGroup, box, cyl, add, ring, rod, bolt, wire, custom } = k;
  const mirror = id === 2,
    ct = id === 4,
    vga = id === 6;
  const [w, h, L, cw, cd, cy] = mirror
    ? [241.3, 203.2, 580, 484, 385, -641]
    : ct
      ? [298, 224, 576, 546, 564, -231]
      : vga
        ? [320, 240, 387, 390, 411, -155]
        : [221, 166, 436, 469, 453, -153];
  const base = group('Chassis'),
    rack = group('Receivers'),
    support = group('Fittings'),
    body = group('Picture tube'),
    leads = group('Harness'),
    cab = group('Cabinet'),
    lid = group('Mirror lid');
  if (mirror) {
    body.rotation.x = -PI / 2;
    for (const o of [base, rack]) o.position.z = cd / 2;
  }
  if (!vga) {
    deck(k, id, base, cw, cd, cy);
    service(k, id, base, rack, cw, cd, cy);
  } else {
    mountGroup(base, 'Chassis');
    add('Monitor tray');
    box(0, cy - 16, -cd * 0.5, cw, 4, cd, C.iron);
    for (const s of [-1, 1]) {
      add('Edge riser');
      box(s * (cw * 0.5 - 6), cy - 5, -cd / 2, 7, 24, cd, C.tin);
    }
    pcb(k, rack, cw - 28, cd, cy);
  }
  const tube = kinescope(k, id, body, w, h, L, display);
  mountGroup(support, 'Mounts');
  if (mirror) {
    for (const a of [-1, 1]) {
      add('Tube trunnion');
      box(168 * a, -308, 0, 21, 612, 51, C.iron);
      rod([168 * a, -12, -13], [209 * a, 19, -186], 6, C.brass);
      rod([168 * a, -338, 0], [209 * a, 19, -186], 5, C.iron);
      box(168 * a, -629, 0, 55, 10, 158, C.coal);
      for (const z of [-57, 57]) bolt(168 * a, -623, z, 4, 'y');
      add('Focus strap');
      rod([168 * a, -419, 0], [35 * a, -419, 0], 7, C.brass);
    }
    add('Tension ring');
    ring(0, -29, 0, 161, 4, C.tin, 'y');
    mountGroup(cab, 'Walnut cabinet');
    for (const s of [-1, 1]) {
      add('Veneered side panel');
      box(s * 255, -338, 0, 19, 747, 421, C.wood);
      add('Edge moulding');
      box(s * 243, -338, 218, 5, 747, 9, C.phen);
    }
    add('Horizontal tube surround');
    for (const s of [-1, 1]) {
      box(s * 205, -6, 0, 88, 21, 403, C.coal);
      box(0, -6, s * 181, 322, 21, 40, C.phen);
    }
    plate(
      k,
      0,
      -172,
      224,
      191,
      36,
      'MARCONIPHONE',
      'MODEL 702   •   TELEVISION',
    );
    add('Front baffle');
    box(0, -345, 207, 498, 714, 19, C.wood);
    add('Escutcheon');
    box(0, -77, 221, 392, 87, 8, C.phen);
    for (let j = 0; j < 4; j++)
      control(
        k,
        (-1.5 + j) * 97,
        -75,
        227,
        21,
        ['Sound', 'Vision', 'Height', 'Focus'][j],
      );
    add('Speaker cloth');
    box(0, -380, 219, 394, 400, 8, C.phen);
    for (let j = 0; j < 21; j++) {
      add('Walnut grille slat ' + (j + 1));
      box((j - 10) * 18, -380, 225, 10, 398, 12, C.wood);
    }
    add('Skirting');
    box(0, -716, 0, 540, 29, 449, C.phen);
    mountGroup(lid, 'Reflector');
    lid.rotation.x = PI / 4;
    lid.position.set(0, 208, 0);
    for (const s of [-1, 1]) {
      add('Hinge link');
      rod([s * 209, -243, 3], [s * 209, -265, -4], 6, C.brass);
    }
    add('Lid frame');
    panel(k, 0, 0, 0, 368, 418, 23, 41, C.wood);
    add('Silver backing');
    box(0, 0, -6, 372, 421, 8, C.iron);
    add('45° mirror');
    const silver = display.material.clone();
    silver.uniforms = {
      ...display.U,
      mirror: { value: 1 },
      distanceToLid: { value: 207 },
    };
    custom(new T.PlaneGeometry(366, 414), silver);
  } else {
    const r = vga ? 174 : w * 0.622;
    for (const s of [-1, 1]) {
      add('Front support');
      box(s * (r + 9), cy * 0.4, -31, 11, -1.2 * cy, 22, C.steel);
      add('Rear brace');
      rod(
        [s * (r + 9), -cy * 0.43, -31],
        [s * (cw * 0.5 - 15), cy + 8, -cd * 0.69],
        6,
        C.steel,
      );
      for (const t of [-1, 1])
        bolt(s * (r + 9), cy * 0.4 + t * cy * 0.54, -19, 4);
      add('Neck support');
      rod([s * 72, cy + 5, -L * 0.69], [s * 24, -21, -L * 0.69], 5, C.iron);
    }
    add('Clamp');
    ring(0, 0, -L * 0.691, 26, 4, C.phen);
    cabinet(k, cab, cw + 22, vga ? 350 : ct ? 340 : 256, 0, 19, id);
    mountGroup(cab, 'Case');
    const top = ct ? 199 : vga ? 155 : 153,
      low = ct ? -294 : vga ? -192 : -210;
    for (const s of [-1, 1]) {
      add('Side rail');
      box(
        s * (cw / 2 + 7),
        (top + low) / 2,
        -cd * 0.49,
        15,
        top - low,
        cd + 3,
        vga ? 0xc8caba : C.wood,
      );
      if (vga) {
        add('Vent slots');
        for (let j = 0; j < 33; j++)
          box(s * (cw / 2 + 15), 77, -60 - j * 9, 2.2, 57, 3.5, C.iron);
      }
    }
    const dh = top - (vga ? 150 : ct ? 142 : 111.5);
    add('Upper frieze');
    box(0, top - dh / 2, 19, cw + 22, dh + 1, 32, vga ? 0xd6d3c1 : C.wood);
    if (!vga) {
      for (let j = 0; j < 3; j++)
        box(0, top - j * 3, 36, cw + 20, 1.6, 2, C.phen);
      plate(
        k,
        0,
        top - dh * 0.57,
        35.3,
        ct ? 138 : 103,
        ct ? 26 : 20,
        'RCA VICTOR',
        ct ? 'COLOR TELEVISION' : '630 TS',
      );
      for (const s of [-1, 1]) {
        const a = ct ? 205 : 177;
        add('Reeded side trim');
        for (let j = -5; j <= 5; j++)
          box(s * a + j * 8, 0, 35, 2, ct ? 258 : 196, 2.2, C.phen);
        box(s * (cw * 0.5 + 4), -35, 34, 3, top * 2 + 62, 4, C.brass);
      }
    } else plate(k, -50, -175, 37, 84, 16, 'ANALOG RGB', '640  ×  480', false);
    add('Top cover');
    box(0, top + 6, -cd * 0.49, cw + 30, 13, cd + 4, vga ? 0xd6d3c1 : C.wood);
    add('Base');
    box(0, low, -cd * 0.49, cw + 30, 18, cd + 5, vga ? 0xbebfaf : C.phen);
    if (!vga) {
      add('Lower front');
      box(
        0,
        (low + (id === 3 ? -160 : -190)) / 2,
        18,
        cw + 20,
        (id === 3 ? -160 : -190) - low,
        29,
        C.wood,
      );
      for (const a of [-1, 1]) {
        add('Plinth foot');
        box(a * (cw / 2 - 40), low - 12, -cd / 2, 55, 31, cd * 0.91, C.phen);
      }
      if (ct) {
        add('Tuning scale');
        box(0, -238, 34, 462, 63, 6, C.phen);
        for (let j = 0; j < 4; j++) {
          add('Dial window');
          box((j - 1.5) * 112, -238, 39, 108, 51, 6, C.cream);
          for (let t = 0; t < 18; t++)
            box(
              (j - 1.5) * 112 + (t - 8.5) * 5,
              -244,
              42.5,
              0.66,
              10 + (t % 3 === 0 ? 7 : 0),
              1,
              C.iron,
            );
        }
      }
    } else {
      add('Swivel bearing');
      cyl(0, low - 21, -180, 112, 30, C.iron);
      add('Pedestal');
      cyl(0, low - 40, -180, 154, 16, 0xc7c7b6);
    }
  }
  mountGroup(leads, 'Harness');
  for (let j = 0; j < 10; j++) {
    const end = mirror
      ? [Math.cos((j * TAU) / 10) * 17, -L, Math.sin((j * TAU) / 10) * 17]
      : [Math.cos((j * TAU) / 10) * 19, Math.sin((j * TAU) / 10) * 19, -L - 6];
    const start = mirror
      ? [-171 + 37 * j, cy, -61]
      : [-135 + 30 * j, cy, -cd * 0.894];
    const mid = mirror
      ? [end[0] + 22, -L - 27, -37 - 4 * j]
      : [end[0] + 12, -68 - 2 * j, -L - 40];
    add('Socket lead ' + (j + 1));
    wire(
      [start, [start[0] * 0.65, cy + 12, mid[2]], mid, end],
      1.43,
      [C.red, C.cream, C.blue, C.green, C.phen, C.black, C.copper][j % 7],
    );
  }
  const hv = mirror
    ? [cw * 0.338, cy + 62, -cd * 0.31]
    : [id === 3 ? -cw * 0.338 : vga ? -143 : cw * 0.338, cy + 91, -cd * 0.777];
  const end = mirror
    ? [-w * 0.366, -L * 0.325, 0]
    : [-w * 0.366, 0, -L * 0.325];
  add('EHT lead');
  wire(
    [
      hv,
      [hv[0], hv[1] + 87, hv[2] - 32],
      mirror ? [-184, -362, -12] : [-w * 0.36, 69, -L * 0.57],
      end,
    ],
    4.3,
    C.red,
    38,
  );
  for (let a = 0; a < 4; a++) {
    const start = mirror
      ? [149, cy, -50 + a * 7]
      : [113 + a * 9, cy, -cd * 0.714];
    const e = mirror ? [40, -L * 0.63 + a * 5, 0] : [43, -1 + a * 4, -L * 0.63];
    cable(
      k,
      'Yoke lead ' + (a + 1),
      start,
      e,
      [C.blue, C.red, C.cream, C.green][a],
      1.84,
      26,
    );
  }
  const built = k.finish();
  return {
    ...built,
    screen: tube.light,
    center: mirror ? [0, -157, 0] : [0, ct ? -71 : -39, -cd * 0.48],
    bounds: mirror
      ? [570, 1184, 491]
      : [cw + 42, ct ? 498 : vga ? 421 : 368, cd + 122],
    picture: mirror ? [0, 208, 0, 363, 272] : [0, 0, 1, w + 28, h + 20],
    partAim: mirror ? [0, -550, -16, 457] : [0, cy + 31, -cd * 0.58, cw * 0.92],
    update({ c, cut, on, spread, view, complete }) {
      cab.visible = !cut && !spread && view !== 'Behind' && view !== 'Drive';
      support.visible = !cut;
      leads.visible = !spread && !cut;
      lid.visible = !cut;
      body.position[mirror ? 'y' : 'z'] = spread * 93;
      rack.position.y = -spread * 108;
      base.position.y = -spread * 108;
      tube.update(c, cut, complete && on, spread);
    },
  };
}
