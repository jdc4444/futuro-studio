import { palette as C, kit, T, luminous } from './construction.js';
import { PI, TAU, clamp } from './receiver.js';
export function plinth(k, w, y, d, z = -112) {
  const { add, box, bolt, cyl } = k;
  for (const x of [-1, 1])
    for (const v of [-1, 1]) {
      add('Rubber isolator');
      cyl(x * (w / 2 - 32), y - 20, z + v * (d / 2 - 27), 16, 20, C.black);
    }
  add('Walnut base board');
  box(0, y - 5, z, w, 22, d, C.wood);
  add('Ebonite plinth');
  box(0, y - 16, z, w + 6, 5, d + 6, C.phen);
  add('Beaded front edge');
  box(0, y + 4, z + d / 2, w, 3, 3, C.brass);
  for (const x of [-1, 1])
    for (const v of [-1, 1])
      bolt(x * (w / 2 - 32), y + 6, z + v * (d / 2 - 27), 4, 'y');
}
export function valveUnit(k, x, y, z, s = 1, tag = 'Triode', detailed = false) {
  const { add, box, cyl, lathe, material, ring, helix, rod } = k;
  const stem = k.group(tag, k.root, x, y, z);
  stem.scale.setScalar(s);
  // When used in a rack the caller reparents the complete valve below.
  k.mountGroup(stem, tag);
  add('Octal socket');
  cyl(0, 1, 0, 15, 5, C.phen);
  ring(0, 3, 0, 12, 0.8, C.brass, 'y', 28);
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8,
      b = Math.cos(a) * 8,
      d = Math.sin(a) * 8;
    if (detailed) add('Pin ' + (i + 1));
    cyl(b, 0, d, 1.03, 15, C.tin);
    cyl(b, 4, d, 1.5, 1.5, C.brass);
  }
  add('Bakelite base');
  cyl(0, 8, 0, 12, 8, C.black);
  cyl(0, 12, 0, 12.1, 1.9, C.tin);
  add('Pressed glass stem');
  cyl(0, 15, 0, 6, 6, C.glass);
  for (const b of [-1, 1]) {
    if (detailed) add('Mica support rod');
    cyl(8 * b, 28, 0, 0.56, 30, C.tin);
    rod([b * 6, 12, 0], [b * 1.2, 21, 0], 0.38, C.copper);
  }
  add('Heater winding');
  if (detailed) helix(0, 30, 0, 1.36, 23, 18, 0.29, 0xff9443);
  else cyl(0, 29, 0, 1.1, 26, 0xea7c34);
  add('Oxide cathode');
  cyl(0, 30, 0, 1.9, 20, C.cream);
  add('Control grid');
  if (detailed) helix(0, 30, 0, 3.32, 22, 25, 0.145, C.brass);
  else
    for (let i = 0; i < 7; i++)
      ring(0, 22 + i * 2.5, 0, 3.3, 0.19, C.brass, 'y', 16);
  for (const b of [-1, 1]) cyl(b * 3.4, 29, 0, 0.27, 29, C.copper);
  add('Anode');
  lathe(
    [
      [7, -10],
      [7, 10],
    ],
    C.iron,
    [0, 30, 0],
    [0, 0, 0],
    detailed ? PI * 1.08 : TAU,
    24,
  );
  for (const b of [-1, 1]) box(7.7 * b, 30, 0, 2, 19, 0.5, C.iron);
  add('Mica spacers');
  for (const h of [18, 42]) cyl(0, h, 0, 9.2, 0.56, C.cream);
  add('Getter loop');
  ring(0, 46, 0, 5, 0.49, C.tin, 'y', 24);
  cyl(4, 44, 0, 0.37, 5, C.tin);
  add('Glass envelope');
  lathe(
    [
      [11, 11],
      [11.8, 15],
      [11.8, 44],
      [11, 48],
      [9, 51],
      [5, 53],
      [1.2, 54],
      [0.1, 56],
    ],
    material(C.glass, 0.21),
    [0, 0, 0],
    [0, 0, 0],
    detailed ? PI * 1.36 : TAU,
    32,
  );
  add('Silver getter flash');
  lathe(
    [
      [11.1, 47],
      [9, 50.5],
      [5, 52.9],
      [0.2, 54],
    ],
    material(C.steel, 0.7),
    [0, 0, 0],
    [0, 0, 0],
    TAU,
    32,
  );
  return stem;
}
export function transformer(k, x, y, z, s = 1) {
  const { add, box, cyl, ring } = k;
  add('Transformer foot');
  box(x, y + 2, z, 62 * s, 4, 54 * s, C.iron);
  add('Laminated iron core');
  box(x, y + 30 * s, z, 46 * s, 50 * s, 32 * s, C.coal);
  for (let j = 0; j < 9; j++)
    box(x, y + 10 * s + j * 5 * s, z, 47 * s, 1 * s, 33 * s, C.steel);
  for (const a of [-1, 1]) {
    add('Varnished winding');
    cyl(x + a * 16 * s, y + 30 * s, z, 15 * s, 40 * s, C.phen);
    for (let j = 0; j < 18; j++)
      ring(
        x + a * 16 * s,
        y + (12 + 2 * j) * s,
        z,
        15 * s,
        0.79 * s,
        C.copper,
        'y',
        30,
      );
    add('Insulating cheek');
    for (const b of [10, 50])
      cyl(x + a * 16 * s, y + b * s, z, 17 * s, 2 * s, C.black);
  }
  add('Steel clamp');
  box(x, y + 56 * s, z, 57 * s, 8 * s, 44 * s, C.iron);
  for (const a of [-1, 1]) k.bolt(x + 22 * a * s, y + 60 * s, z, 2.8 * s, 'y');
}
export function control(k, x, y, z, r, tag) {
  const { add, cyl, box } = k;
  add(tag + ' · shaft', [0, 0, 37]);
  cyl(x, y, z, r * 0.28, 28, C.tin, 'z');
  cyl(x, y, z + 4, r * 1.18, 2.7, C.brass, 'z');
  add(tag + ' · knob', [0, 0, 45]);
  cyl(x, y, z + 14, r, 16, C.coal, 'z');
  cyl(x, y, z + 23, r * 0.73, 2, C.phen, 'z');
  for (let j = 0; j < 30; j++)
    cyl(
      x + Math.cos((j * TAU) / 30) * r,
      y + Math.sin((j * TAU) / 30) * r,
      z + 14,
      r * 0.049,
      13,
      C.iron,
      'z',
    );
  box(x, y + r * 0.57, z + 24, r * 0.12, r * 0.62, 0.8, C.cream);
}
export function motor(k, x, y, z, rotor, tx = false) {
  const { add, box, cyl, ring, rod } = k;
  add('Motor soleplate');
  box(x, y - 61, z - 113, 146, 12, 118, C.coal);
  for (const a of [-1, 1]) {
    add('Pole shoe');
    box(x + a * 52, y, z - 109, 25, 109, 83, C.iron);
    add('Field bobbin');
    cyl(x + a * 47, y, z - 109, 27, 43, C.phen, 'x');
    for (let j = 0; j < 17; j++)
      ring(x + a * (27 + 2.35 * j), y, z - 109, 28, 1.14, C.copper, 'x', 44);
    add('Laminated bridge');
    box(x, y + a * 54, z - 109, 108, 12, 76, C.iron);
  }
  const arm = k.group('Armature', rotor);
  k.mountGroup(arm, 'Motor rotor');
  arm.position.set(-x, -y, -z);
  add('Armature winding');
  cyl(x, y, z - 106, 30, 75, C.iron, 'z');
  for (let j = 0; j < 18; j++) {
    const a = (j * TAU) / 18;
    cyl(
      x + 30 * Math.cos(a),
      y + 30 * Math.sin(a),
      z - 107,
      2.3,
      74,
      C.copper,
      'z',
    );
  }
  add('Commutator');
  cyl(x, y, z - 161, 19, 25, C.phen, 'z');
  for (let j = 0; j < 24; j++) {
    const a = (j * TAU) / 24;
    cyl(
      x + 19 * Math.cos(a),
      y + 19 * Math.sin(a),
      z - 161,
      2.2,
      24,
      C.copper,
      'z',
    );
  }
  k.mountGroup(rotor.parent, 'Motor');
  for (const a of [-1, 1]) {
    add('Carbon brush');
    box(x + 30 * a, y, z - 161, 23, 11, 13, C.black);
    cyl(x + 45 * a, y, z - 161, 7, 11, C.brass, 'x');
  }
  add('Steel shaft', [0, 0, -80]);
  cyl(x, y, z - 93, 7, 206, C.steel, 'z');
  for (const p of [-181, -57]) {
    add('Bearing housing');
    cyl(x, y, z + p, 23, 10, C.iron, 'z');
    cyl(x, y, z + p, 11, 14, C.brass, 'z');
    for (const s of [-1, 1])
      rod([x, y, z + p], [x + 51 * s, y - 60, z + p], 6, C.iron);
  }
  if (!tx) {
    k.mountGroup(arm, 'Motor rotor');
    add('Phonic wheel', [0, 0, -60]);
    cyl(x, y, z - 36, 43, 9, C.iron, 'z');
    for (let i = 0; i < 30; i++) {
      const a = (i * TAU) / 30;
      box(x + 46 * Math.cos(a), y + 46 * Math.sin(a), z - 36, 9, 4, 8, C.tin, [
        0,
        0,
        a,
      ]);
    }
    k.mountGroup(rotor.parent, 'Motor');
    for (const s of [-1, 1]) {
      add('Synchronising magnet');
      cyl(x + 80 * s, y, z - 36, 11, 55, C.iron, 'x');
      for (let j = 0; j < 22; j++)
        ring(x + s * (61 + 1.7 * j), y, z - 36, 15, 0.8, C.copper, 'x', 28);
      add('Magnet bracket');
      box(x + 99 * s, y - 32, z - 36, 8, 74, 25, C.coal);
    }
  }
}
export function inside(id) {
  const k = kit(),
    { add, box, cyl, wire, lathe, ring, helix } = k;
  let face = null;
  if (id === 0) {
    k.mountGroup(k.root, 'Flat neon lamp');
    add('Insulating base');
    box(0, -39, 0, 46, 14, 26, C.black);
    for (const s of [-1, 1]) {
      add('Lead-in wire');
      cyl(s * 8, -34, 0, 1.1, 47, C.tin);
      add('Nickel electrode');
      box(0, 4, s * 2, 24, 52, 0.61, C.steel);
    }
    add('Neon discharge');
    face = luminous(0xff5913);
    k.custom(new T.BoxGeometry(22, 50, 0.27), face, [0, 4, 2.52]);
    add('Sealed glass bulb');
    lathe(
      [
        [9, -37],
        [11, -31],
        [17, -25],
        [17, 29],
        [14, 35],
        [6, 38],
        [1, 39],
        [0.1, 42],
      ],
      k.material(C.glass, 0.2),
      [0, 0, 0],
      [0, 0, 0],
    );
  } else if (id === 1) {
    k.mountGroup(k.root, 'Braun tube');
    add('Heater');
    helix(0, 0, -82, 3, 12, 10, 0.39, C.copper, 'z');
    add('Thermionic cathode');
    cyl(0, 0, -74, 4.5, 6, C.cream, 'z');
    for (let j = 0; j < 2; j++) {
      add(j ? 'Anode' : 'Control electrode');
      ring(0, 0, -65 + j * 14, 6.5, 2, C.steel);
    }
    for (let j = 0; j < 2; j++)
      for (const h of [-1, 1]) {
        add(j ? 'Vertical deflector' : 'Horizontal deflector');
        box(
          j ? 0 : h * 10,
          j ? h * 11 : 0,
          -31 + j * 25,
          j ? 26 : 1,
          j ? 1 : 26,
          20,
          C.brass,
        );
      }
    add('Gas-filled envelope');
    lathe(
      [
        [1, -91],
        [17, -88],
        [19, -6],
        [24, 9],
        [45, 55],
        [51, 73],
        [50, 82],
      ],
      k.material(C.glass, 0.23),
      [0, 0, 0],
      [PI / 2, 0, 0],
      PI * 1.19,
    );
    add('Fluorescent layer');
    cyl(0, 0, 82, 50, 0.91, C.cream, 'z');
  } else if (id < 5) {
    valveUnit(k, 0, -27, 0, 1, 'Amplifier valve', true);
  } else {
    k.mountGroup(k.root, 'Vertical NPN · cross section');
    for (let i = 0; i < 3; i++) {
      add(['Emitter lead', 'Collector tab', 'Base lead'][i]);
      box((i - 1) * 30, -21, 0, 7, 74, 2.6, C.tin);
    }
    for (const a of [-1, 1]) {
      add(a < 0 ? 'Emitter bond pad' : 'Base bond pad');
      box(30 * a, 11, 1.6, 9, 8, 1.3, C.brass);
    }
    add('Copper die paddle');
    box(0, 25, 0, 48, 46, 4, C.copper);
    add('Collector solder');
    box(0, 25, 2.8, 38, 34, 1.6, C.tin);
    add('n+ collector substrate');
    box(0, 25, 5, 36, 32, 2.8, 0x416c89);
    add('n− epitaxial collector');
    box(0, 25, 9, 36, 32, 5.2, 0x6898b4);
    add('p base diffusion');
    box(-1, 25, 12.2, 30, 27, 1.25, 0xb76969);
    for (let i = 0; i < 4; i++) {
      add('n+ emitter finger ' + (i + 1));
      box(-5, 14 + i * 7, 13.1, 21, 3, 0.65, 0x386a89);
    }
    add('Field oxide');
    // Oxide insulates the comb buses. Leave contact windows down to the
    // base and emitter fingers, and insulate the collector at the margins.
    for (let i = 0; i < 3; i++) {
      box(-12.75, 17.5 + i * 7, 13.23, 6.5, 4, 0.84, C.glass);
      for (const side of [-1, 1])
        box(2.2, 17.5 + i * 7 + 1.37 * side, 13.18, 23.4, 1.18, 0.75, C.glass);
    }
    for (let i = 0; i < 4; i++) box(10, 14 + i * 7, 13.23, 8, 3, 0.84, C.glass);
    add('Emitter metallisation');
    box(-13, 25, 14.1, 6.4, 29, 0.8, C.tin);
    for (let j = 0; j < 4; j++) {
      box(-4, 14 + j * 7, 14, 18, 1.9, 0.9, C.tin);
      box(-5, 14 + j * 7, 13.5, 19, 1.35, 0.25, C.tin);
    }
    add('Base metallisation');
    box(11, 25, 14.15, 5.6, 27, 0.8, C.brass);
    for (let j = 0; j < 3; j++) {
      box(1, 17.5 + j * 7, 14, 20, 1.6, 0.82, C.brass);
      box(1.5, 17.5 + j * 7, 13.2, 19.4, 1.28, 0.86, C.brass);
    }
    for (const j of [-1, 1]) {
      add(j === 1 ? 'Base bond wire' : 'Emitter bond wire');
      wire(
        [
          [j * 12, 25, 15],
          [j * 15, 25, 22],
          [j * 25, 24, 26],
          [j * 30, 10, 2],
        ],
        0.83,
        C.brass,
        40,
      );
      cyl(j * 12, 25, 15, 1.65, 1, C.brass, 'z');
    }
    add('Passivation');
    const coat = k.material(C.glass, 0.12);
    for (const s of [-1, 1])
      k.custom(new T.BoxGeometry(35, 13, 0.36), coat, [0, 25 + 9 * s, 14.8]);
    k.custom(new T.BoxGeometry(19, 5, 0.36), coat, [0, 25, 14.8]);
    // Show a removable cut-back overmould, leaving the junctions exposed.
    add('Moulded package · cut away');
    box(0, 21, -7, 78, 69, 8, C.black);
    for (const s of [-1, 1]) box(s * 38, 21, 6, 3.5, 69, 21, C.coal);
  }
  const result = k.finish();
  const points = new T.BufferGeometry(),
    positions = new Float32Array(24 * 3);
  points.setAttribute('position', new T.BufferAttribute(positions, 3));
  const carriers = new T.Points(
    points,
    new T.PointsMaterial({
      color: 0xffdd83,
      transparent: true,
      opacity: 0.88,
      depthTest: false,
      size: 1.24,
    }),
  );
  carriers.frustumCulled = false;
  carriers.renderOrder = 40;
  k.root.add(carriers);
  let layered = false;
  function update(v, spacing, amps, time, n) {
    if (face) face.emissiveIntensity = 0.1 + v * 1.8;
    if (spacing || layered) {
      result.separate((p, row) => {
        const name = row.name;
        if (id === 0)
          return [0, 0, p === 3 ? -28 : p === 5 ? 19 : p === 6 ? 34 : 0].map(
            (a) => spacing * a,
          );
        if (id === 1)
          return [
            0,
            spacing *
              (name.includes('envelope')
                ? 50
                : name.includes('deflector')
                  ? 15
                  : 0),
            0,
          ];
        if (id < 5) {
          const u =
            name.includes('Glass envelope') || name.includes('flash')
              ? 21
              : name === 'Anode'
                ? 12
                : name.includes('grid')
                  ? 5
                  : name.includes('cathode')
                    ? -5
                    : name.includes('Heater')
                      ? -10
                      : 0;
          return [u * spacing, 0, 0];
        }
        const depth =
          p <= 5
            ? -20
            : p === 6
              ? -13
              : p === 7
                ? -7
                : p === 8
                  ? 0
                  : p === 9
                    ? 9
                    : p <= 13
                      ? 17
                      : p <= 16
                        ? 26
                        : p <= 18
                          ? 33
                          : p === 19
                            ? 39
                            : -33;
        return [0, 0, spacing * depth];
      });
      layered = !!spacing;
    }
    const dose = id === 5 ? clamp(amps / 0.009) : clamp(v);
    carriers.visible =
      n >= result.rows.length && dose > 0.012 && id > 0 && !spacing;
    if (carriers.visible) {
      points.setDrawRange(0, Math.max(1, Math.round(dose * 24)));
      for (let j = 0; j < 24; j++) {
        const u = (j * 0.127 + time * (0.54 + dose)) % 1;
        const a = j * 2.4 + time * 0.73;
        let pt;
        if (id >= 5)
          pt = [
            -11 + (16 * ((j * 7) % 23)) / 23,
            14 + 7 * (j % 4),
            13.25 - 10 * u,
          ];
        else if (id === 1)
          pt = [Math.sin(a) * 3, Math.cos(a) * 3, -73 + 152 * u];
        else
          pt = [
            (2 + 4.7 * u) * Math.cos(a),
            -5 + (17 * (j % 9)) / 8,
            (2 + 4.7 * u) * Math.sin(a),
          ];
        positions.set(pt, 3 * j);
      }
      points.attributes.position.needsUpdate = true;
    }
  }
  return {
    ...result,
    update,
    aim: [0, 0, 0],
    size: [130, 218, 78, 78, 78, 152, 152][id],
  };
}
