import {
  palette as C,
  kit,
  T,
  V,
  luminous,
  panel,
  cable,
  faceGeometry,
  plate,
} from './construction.js';
import {
  plinth,
  control,
  transformer,
  valveUnit,
  motor,
} from './benchParts.js';
import { TAU, discs, aperture, clamp } from './receiver.js';
function rotor(k, g, id) {
  const d = discs[id],
    R = id ? 196 : 254;
  k.mountGroup(g, 'Scanning disc');
  k.add(
    id ? '40 apertures and timing tracks' : 'Graduated 20-inch disc',
    [0, 0, 110],
  );
  const shape = new T.Shape();
  shape.absarc(0, 0, R, 0, TAU, false);
  const round = (x, y, r) => {
    const h = new T.Path();
    h.absarc(x, y, r, 0, TAU, true);
    shape.holes.push(h);
  };
  round(0, 0, 7);
  if (!id) {
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5 + 0.235,
        b = ((i + 1) * TAU) / 5 - 0.235,
        h = new T.Path();
      h.moveTo(32 * Math.cos(a), 32 * Math.sin(a));
      h.absarc(0, 0, 32, a, b, false);
      h.lineTo(191 * Math.cos(b + 0.154), 191 * Math.sin(b + 0.154));
      h.absarc(0, 0, 191, b + 0.154, a - 0.154, true);
      h.closePath();
      shape.holes.push(h);
    }
  }
  for (const { r, width, angle } of d.slots) {
    const h = new T.Path(),
      dx = width * 0.494,
      dy = id ? 0.215 : 0.302;
    for (const [a, b] of [
      [-dx, -dy],
      [-dx, dy],
      [dx, dy],
      [dx, -dy],
    ]) {
      const X = (r + a) * Math.cos(angle) - b * Math.sin(angle),
        Y = (r + a) * Math.sin(angle) + b * Math.cos(angle);
      if (!h.curves.length && a === -dx && b === -dy) h.moveTo(X, Y);
      else h.lineTo(X, Y);
    }
    h.closePath();
    shape.holes.push(h);
    if (id) round(192 * Math.cos(angle), 192 * Math.sin(angle), 0.76);
  }
  if (id) round(164, 0, 1.6);
  const wheel = k.custom(
    new T.ExtrudeGeometry(shape, {
      depth: 0.85,
      bevelEnabled: false,
      curveSegments: 62,
    }),
    id ? C.iron : C.steel,
  );
  wheel.castShadow = false;
  // Scribed witness lines bound the hole track. The indexing marks make
  // rotation readable when individual holes are smaller than a screen pixel.
  for (const r of [
    R - 2.5,
    d.radius - d.span * 0.5 - 3.2,
    d.radius + d.span * 0.5 + 2.3,
  ])
    k.ring(0, 0, 0.83, r, 0.25, id ? C.steel : C.iron, 'z', 192);
  for (let j = 0; j < d.n; j++) {
    const a = d.slots[j].angle,
      r = R - 6.7;
    k.box(
      r * Math.cos(a),
      r * Math.sin(a),
      0.88,
      3.9,
      j % 5 === 0 ? 1.25 : 0.67,
      0.16,
      id ? C.tin : C.iron,
      [0, 0, a],
    );
  }
  for (let j = 0; j < 5; j++) {
    const a = (TAU / 5) * j;
    k.cyl(40 * Math.cos(a), 40 * Math.sin(a), 1.1, 2.6, 2.1, C.tin, 'z');
    k.cyl(40 * Math.cos(a), 40 * Math.sin(a), 2.3, 1.45, 0.5, C.iron, 'z');
  }
  k.box(0, R - 25, 1, 1.7, 14, 0.3, C.brass);
  if (id)
    for (const r of [54, 57, 122, 151])
      k.ring(0, 0, 0.9, r, 0.32, C.steel, 'z', 128);
  k.add('Clamping flange', [0, 0, 64]);
  k.cyl(0, 0, 2, 28, 4, C.iron, 'z');
  k.cyl(0, 0, 5, 17, 4, C.brass, 'z');
  k.cyl(0, 0, 9, 9, 5, C.tin, 'z');
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6;
    k.bolt(22 * Math.cos(a), 22 * Math.sin(a), 4, 2.6);
  }
}
function support(k, x, y, z, base) {
  const { add, box, bolt, rod } = k;
  for (const b of [-1, 1]) {
    add('Bearing pedestal');
    box(
      x + b * 52,
      (base + y - 64) / 2,
      z - 103,
      17,
      y - 64 - base,
      89,
      C.iron,
    );
    add('Gusset');
    rod(
      [x + 52 * b, y - 61, z - 61],
      [x + 106 * b, base + 5, z - 42],
      6,
      C.steel,
    );
    add('Mounting shoe');
    box(x + 72 * b, base + 6, z - 102, 91, 9, 151, C.coal);
    for (const a of [-1, 1])
      bolt(x + 92 * b, base + 11, z - 103 + 61 * a, 3, 'y');
  }
}
function table(k, x, y, z) {
  const { add, cyl, box } = k;
  add('Terminal strip');
  box(x, y, z, 139, 34, 9, C.phen);
  for (let i = 0; i < 6; i++) {
    const u = x - 56 + i * 22;
    add('Binding post ' + (i + 1));
    cyl(u, y, z + 7, 5, 15, C.brass, 'z');
    cyl(u, y, z + 16, 6, 10, [C.red, C.coal, C.brass][i % 3], 'z');
    cyl(u, y, z + 22, 3, 3, C.tin, 'z');
  }
}
export function early(id, display) {
  const k = kit(),
    {
      group,
      box,
      ring,
      add,
      bolt,
      cyl,
      wire,
      material,
      custom,
      rod,
      mountGroup,
    } = k;
  const base = group('Base'),
    drive = group('Motor'),
    opt = group('Optics'),
    tx = group('Source'),
    tubes = group('Amplifier'),
    leads = group('Wiring'),
    rails = group('Supports');
  const x = id ? -207 : 0,
    y = id ? 25 : 0,
    z = id ? -116 : -20,
    deck = id ? -188 : -274;
  const wheel = group('Nipkow', drive, x, y, z);
  const lamp = luminous(0xff6b21, 0.5),
    bulb = luminous(0xffd299, 2);
  mountGroup(base, 'Bench');
  plinth(k, id ? 884 : 632, deck, id ? 508 : 380, id ? -145 : -104);
  mountGroup(rails, 'Supports');
  support(k, x, y, z, deck + 6);
  mountGroup(drive, 'Drive');
  motor(k, x, y, z, wheel, id === 1);
  rotor(k, wheel, id);
  let exposure, beam, casework, gun, hood, slide, spot;
  if (!id) {
    mountGroup(rails, 'Lamp cradle');
    for (const a of [-1, 1]) {
      add('Brass lamp rail');
      box(231 + 26 * a, -119, -59, 7, 296, 8, C.brass);
      add('Lens upright');
      box(231 + 26 * a, -111, 12, 6, 312, 7, C.iron);
      for (const Z of [-59, 12]) {
        add('Foot');
        box(231 + 26 * a, -263, Z, 20, 9, 30, C.coal);
        bolt(231 + 26 * a, -257, Z + 8, 3, 'y');
      }
    }
    mountGroup(opt, 'Modulated neon');
    add('Lamp socket');
    box(231, -37, -50, 51, 15, 21, C.phen);
    for (const a of [-1, 1]) {
      add('Lamp contact');
      cyl(231 + 8 * a, -31, -47, 2, 23, C.brass);
    }
    add('Flat cathode');
    box(231, 0, -41, 26, 53, 1.2, C.iron);
    add('Neon discharge');
    custom(new T.BoxGeometry(25, 51, 1), lamp, [231, 0, -38]);
    add('Lamp envelope');
    custom(
      new T.BoxGeometry(28, 56, 8),
      material(C.glass, 0.18),
      [231, 0, -39],
    );
    add('Aperture stop');
    panel(k, 231, 0, -27, 21.1, 46.1, 3, 8, C.black);
    mountGroup(opt, 'Viewing optics');
    add('Window');
    panel(k, 231, 0, -13.5, 20.4, 46, 4, 11, C.coal);
    add('Brass retaining frame');
    panel(k, 231, 0, -10, 20.9, 46.5, 3, 2, C.brass);
    add('Integrated light at the window');
    exposure = custom(
      faceGeometry(20.4, 46, 0.04),
      display.material,
      [231, 0, -14.8],
    );
    for (const a of [-1, 1]) {
      add('Lens carrier');
      rod([231 + 24 * a, 0, 10], [231 + 19 * a, 0, -12], 2, C.brass);
    }
    add('Magnifier rim');
    ring(231, 0, 10, 36, 2.2, C.brass);
    ring(231, 0, 13, 35, 1.6, C.iron);
    add('Reading lens');
    const lens = custom(
      new T.SphereGeometry(35, 56, 22),
      material(C.glass, 0.067),
      [231, 0, 11],
    );
    lens.scale.z = 0.105;
    for (const a of [-1, 1])
      for (const b of [-1, 1]) bolt(231 + 16 * a, 28 * b, -10, 2.2);
    mountGroup(tx, 'Speed rheostat');
    add('Rheostat bracket');
    box(-186, -216, -97, 99, 88, 7, C.iron);
    for (let j = 0; j < 2; j++) {
      add('Porcelain winding former');
      cyl(-205 + 44 * j, -216, -149, 17, 99, C.cream, 'z');
      add('Wirewound resistance');
      k.helix(-205 + 44 * j, -216, -149, 17.6, 86, 36, 0.7, C.copper, 'z');
    }
    plate(k, -186, -187, -93, 89, 17, 'BAIRD', 'TELEVISOR');
    control(k, -185, -218, -93, 22, 'Motor speed');
    table(k, 32, -245, 18);
    mountGroup(leads, 'Wiring');
    for (let j = 0; j < 6; j++) {
      const end = [
        [-183, -220, -111],
        [-206, -220, -166],
        [-94, 0, -56],
        [94, 0, -56],
        [223, -36, -50],
        [239, -36, -50],
      ][j];
      const a = -24 + 22 * j;
      add(
        [
          'Series rheostat',
          'Motor return',
          'Left sync coil',
          'Right sync coil',
          'Neon lead',
          'Neon return',
        ][j],
      );
      wire(
        [
          [a, -245, 13],
          [a, -251, -45],
          [end[0] * 0.72, -250 + j, -59],
          [end[0] + 7, -211, -63],
          end,
        ],
        1.63,
        [C.red, C.black, C.cream, C.wire, C.red, C.black][j],
      );
    }
    cable(
      k,
      'Armature feed',
      [-197, -213, -170],
      [-46, 0, -181],
      C.red,
      1.68,
      -12,
    );
    cable(
      k,
      'Brush return',
      [-179, -222, -160],
      [46, 0, -181],
      C.black,
      1.68,
      -40,
    );
  } else {
    mountGroup(tx, 'Optical transmitter');
    for (const v of [-55, -167]) {
      add('Optical column');
      cyl(x, 9, v, 6, 380, C.brass);
      cyl(x, -178, v, 19, 11, C.iron);
      add('V-block');
      box(x, 181, v, 52, 10, 35, C.iron);
    }
    hood = group('Sliding illuminator', tx);
    mountGroup(hood, 'Optical transmitter');
    add('Projection lamp housing');
    cyl(x, 204, -34, 24, 47, C.coal, 'z');
    for (let j = 0; j < 9; j++) ring(x, 204, -15 - 4 * j, 24.6, 0.66, C.steel);
    cyl(x, 204, -10, 12, 3, C.brass, 'z');
    add('Filament');
    custom(new T.SphereGeometry(12, 24, 12), bulb, [x, 204, -62]);
    add('Condensing lens');
    cyl(x, 204, -72, 20, 4, C.glass, 'z');
    ring(x, 204, -71, 21, 2, C.brass);
    mountGroup(tx, 'Optical transmitter');
    add('Transparency gate');
    panel(k, x, 204, -102, 27, 19.2, 5, 8, C.phen);
    slide = custom(
      new T.PlaneGeometry(discs[1].radius * discs[1].arc, discs[1].span),
      new T.MeshBasicMaterial({ color: 0xffefd6, side: T.DoubleSide }),
      [x, 204, -101.5],
    );
    spot = new T.Mesh(
      new T.RingGeometry(0.43, 0.66, 32),
      new T.MeshBasicMaterial({
        color: 0xffffda,
        depthTest: false,
        transparent: true,
      }),
    );
    spot.renderOrder = 16;
    tx.add(spot);
    add('Collector lens');
    cyl(x, 204, -135, 19, 4, C.glass, 'z');
    ring(x, 204, -138, 21, 3, C.brass);
    add('Photoelectric cell');
    cyl(x, 204, -171, 21, 57, C.iron, 'z');
    cyl(x, 204, -149, 22, 5, C.brass, 'z');
    for (const [r, i] of [
      [192, 0],
      [164, 1],
    ]) {
      add(i ? 'Frame sync pickup' : 'Line sync pickup');
      for (const s of [-1, 1]) {
        cyl(x + r, y, z + 13 * s, 4, 15, C.tin, 'z');
        box(x + r, y - 104, z + 17 * s, 4, 208, 5, C.iron);
      }
    }
    mountGroup(tubes, 'Video amplifier');
    add('Amplifier shelf');
    box(184, -148, 11, 440, 51, 103, C.wood);
    for (const a of [-1, 1]) {
      add('Chassis standoff');
      cyl(184 + 195 * a, -178, 9, 9, 16, C.iron);
    }
    add('Ebonite socket panel');
    box(184, -120, 11, 441, 6, 104, C.phen);
    for (let j = 0; j < 5; j++) {
      const o = valveUnit(k, 47 + j * 64, -117, 4, 1.7, 'Valve ' + (j + 1));
      tubes.add(o);
    }
    mountGroup(tubes, 'Signal controls');
    for (let j = 0; j < 4; j++)
      control(
        k,
        38 + 94 * j,
        -146,
        64,
        14,
        ['Gain', 'Line phase', 'Field phase', 'Bias'][j],
      );
    plate(k, 374, -146, 65, 98, 24, '濱松高工', 'TELEVISION   •   1926');
    mountGroup(tubes, 'Power');
    transformer(k, 362, -117, 0, 1.1);
    mountGroup(rails, 'Tube cradle');
    for (const [v, h] of [
      [-60, 80],
      [-297, 32],
    ]) {
      for (const s of [-1, 1]) {
        add('Cradle standard');
        box(194 + s * h, -61, v, 12, 241, 13, C.iron);
        add('Cradle foot');
        box(194 + s * h, -177, v, 44, 9, 47, C.iron);
        bolt(194 + s * h, -171, v + 14, 3, 'y');
      }
      add('Felt collar');
      ring(194, 62, v, h, 4, C.phen);
      ring(194, 62, v + 3, h + 1, 2, C.brass);
    }
    gun = group('Gun', opt, 194, 62, 0);
    mountGroup(gun, 'Electron optics');
    add('Heated cathode');
    k.helix(0, 0, -328, 4, 16, 11, 0.68, C.copper, 'z');
    cyl(0, 0, -315, 6, 11, C.cream, 'z');
    for (let i = 0; i < 2; i++) {
      add(i ? 'Accelerating anode' : 'Modulating grid');
      ring(0, 0, -305 + 24 * i, 9, 2.5, C.tin);
    }
    for (let a = 0; a < 2; a++)
      for (const s of [-1, 1]) {
        add(a ? 'Vertical deflection plate' : 'Horizontal deflection plate');
        box(
          a ? 0 : 14 * s,
          a ? 16 * s : 0,
          -248 + 38 * a,
          a ? 33 : 1.4,
          a ? 1.4 : 32,
          31,
          C.brass,
        );
        rod(
          [a ? 0 : 14 * s, a ? 16 * s : 0, -248 + 38 * a],
          [a ? 0 : 40 * s, a ? 39 * s : 0, -248 + 38 * a],
          0.91,
          C.tin,
        );
      }
    add('Glass stem');
    cyl(0, 0, -336, 22, 9, C.phen);
    for (let j = 0; j < 6; j++)
      cyl(
        12 * Math.sin((j * TAU) / 6),
        12 * Math.cos((j * TAU) / 6),
        -352,
        1.7,
        30,
        C.brass,
        'z',
      );
    casework = group('Envelope', opt, 194, 62, 0);
    mountGroup(casework, 'Glass bulb');
    add('Gas-focused Braun tube');
    k.lathe(
      [
        [0.1, -347],
        [24, -342],
        [28, -334],
        [29, -180],
        [34, -154],
        [53, -113],
        [82, -60],
        [100, -21],
        [103, -8],
        [101, -1],
        [0.1, 1],
      ],
      material(C.glass, 0.24),
      [0, 0, 0],
    );
    add('Phosphor support');
    cyl(0, 0, 0, 99, 5, C.coal, 'z');
    ring(0, 0, 1, 100, 3, C.iron);
    mountGroup(gun, 'Image');
    add('Fluorescent screen');
    exposure = custom(
      faceGeometry(156, 116, 3.8, 0.086),
      display.material,
      [0, 0, 11],
    );
    mountGroup(leads, 'Signal wiring');
    for (let i = 0; i < 5; i++) {
      const start = [
        [x, 204, -190],
        [x + 192, y, -133],
        [x + 164, y, -133],
        [x, -24, z - 172],
        [x, 24, z - 172],
      ][i];
      add(
        [
          'Photocurrent',
          'Horizontal pulse',
          'Frame pulse',
          'Drive lead',
          'Motor return',
        ][i],
      );
      wire(
        [
          start,
          [start[0] + 27, -74, -287],
          [start[0] + 51, -160, -282],
          [56 + 62 * i, -169, -156],
          [47 + i * 64, -130, -31],
        ],
        1.64,
        [C.cream, C.red, C.green, C.wire, C.black][i],
      );
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      add('Deflection and bias lead ' + (i + 1));
      wire(
        [
          [51 + i * 58, -134, -41],
          [39 + i * 58, -161, -205],
          [135 + i * 14, -97, -374],
          [194 + 12 * Math.sin(a), 62 + 12 * Math.cos(a), -366],
        ],
        1.62,
        [C.red, C.blue, C.black, C.wire, C.cream, C.red][i],
      );
    }
    const geom = new T.BufferGeometry().setFromPoints(
      Array.from({ length: 36 }, () => V(0, 0, 0)),
    );
    beam = new T.Line(
      geom,
      new T.LineBasicMaterial({
        color: 0xffdf9e,
        transparent: true,
        opacity: 0.85,
        depthTest: false,
      }),
    );
    beam.frustumCulled = false;
    beam.renderOrder = 12;
    gun.add(beam);
  }
  const built = k.finish();
  const groups = [base, drive, rails, tx, tubes, opt, leads];
  return {
    ...built,
    rotor: wheel,
    screen: exposure,
    groups,
    center: id ? [0, 5, -108] : [0, -5, -73],
    bounds: id ? [930, 480, 500] : [642, 587, 387],
    picture: id ? [194, 62, 7, 177, 135] : [231, 0, -13, 31, 59],
    partAim: id ? [x - 6, 204, -109, 78] : [0, 0, -94, 319],
    update({
      view,
      source,
      changed,
      turn,
      c,
      slow,
      on,
      level,
      cut,
      spread,
      complete,
    }) {
      const a = aperture(id, turn);
      wheel.rotation.z = a.angle;
      drive.position.z = spread * 80;
      opt.position.z = spread * 171;
      leads.visible = !spread;
      tx.position.z = -spread * 107;
      rails.visible = !cut;
      base.visible = !cut;
      tubes.visible = !cut;
      if (casework) {
        casework.visible = drive.visible = tx.visible = !cut;
        leads.visible = !spread && !cut;
        const close = view === 'Drive';
        hood.position.x = close ? -57 : 0;
        // For inspection the lamp slides clear of the input gate. The reticle
        // uses the aperture's position on the disc, including its curved travel.
        if (!slide.material.map) {
          const tex = new T.CanvasTexture(source);
          tex.encoding = T.sRGBEncoding;
          tex.generateMipmaps = false;
          tex.minFilter = T.LinearFilter;
          slide.material.map = tex;
          slide.material.needsUpdate = true;
        }
        if (changed) slide.material.map.needsUpdate = true;
        spot.visible = close && complete && on && a.open;
        if (spot.visible) spot.position.set(x + a.x, 204 + a.y, -100);
      }
      if (beam) {
        beam.visible = cut && complete && on && !c.blank;
        const p = beam.geometry.attributes.position;
        for (let i = 0; i < 36; i++) {
          const z = -313 + (i * 320) / 35;
          p.setXYZ(
            i,
            (c.u - 0.5) * 156 * clamp((z + 248) / 255),
            (0.5 - c.v) * 116 * clamp((z + 210) / 217),
            z,
          );
        }
        p.needsUpdate = true;
      }
      lamp.emissiveIntensity = complete && on ? Math.pow(level, 1.3) * 3 : 0;
      bulb.emissiveIntensity = on ? 1.7 : 0;
      if (!id) exposure.visible = complete && on && slow !== 2 && !spread;
      if (!on) lamp.color.setRGB(0.012, 0.006, 0.002);
      else lamp.color.setRGB(0.64, 0.056, 0.004);
    },
  };
}
