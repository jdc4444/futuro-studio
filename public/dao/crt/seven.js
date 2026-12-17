import {
  sets,
  cameraFields,
  Receiver,
  clamp,
  cursor,
  fract,
  transistor,
  valve,
  operatingPoint,
} from './receiver.js';
import { T, V } from './construction.js';
import { early } from './mechanical.js';
import { inside } from './benchParts.js';
import { television } from './racks.js';
import { exposure } from './exposure.js';
import { lightRoom } from './studio.js';
import { Chassis, sweep } from './circuit.js';
import { assemble } from './model.js';
import { glass } from './glass.js';
import {
  loadSequence,
  selectCapture,
  cathodes,
  reference,
} from './reference.js';
const inputPath = '../drafts/motion/loop-giza-dawn-01-khufu-mp4.mp4';
const asset = (url) => window.crtAssets?.[url] || url;
const create = (type) => document.createElement(type);
export const film = create('video');
film.muted = film.playsInline = film.loop = true;
film.preload = 'auto';
film.src = asset(
  film.canPlayType('video/mp4') ? inputPath : './media/dawn-1.webm',
);
const sampler = create('canvas'),
  ctx = sampler.getContext('2d', { willReadFrequently: true, alpha: false });
export function crop(m) {
  const w = m.id < 2 ? (m.id ? 336 : 180) : m.w,
    h = m.id < 2 ? (m.id ? 240 : 420) : m.h;
  if (sampler.width !== w || sampler.height !== h) {
    sampler.width = w;
    sampler.height = h;
    ctx.imageSmoothingQuality = 'high';
  }
  const W = film.videoWidth,
    H = film.videoHeight,
    cw = Math.min(W, H * m.aspect),
    ch = Math.min(H, W / m.aspect);
  ctx.drawImage(film, (W - cw) * 0.5, (H - ch) * 0.5, cw, ch, 0, 0, w, h);
  return [ctx.getImageData(0, 0, w, h).data, w, h];
}
export async function seekFilm(t) {
  if (film.readyState < 2)
    await new Promise((ok, fail) => {
      film.addEventListener('loadeddata', ok, { once: true });
      film.addEventListener('error', fail, { once: true });
    });
  if (Math.abs(t - film.currentTime) < 0.00005 && !film.seeking) return;
  await new Promise((ok) => {
    film.addEventListener('seeked', ok, { once: true });
    film.currentTime = t;
  });
}
// A keyed component (including every stripe and both leads) goes in at once.
// Split the original GPU batches by keyed part while retaining instancing.
function g07() {
  const root = new T.Group(),
    a = new Chassis(),
    surface = glass(),
    model = assemble(root, surface);
  a.capture = cathodes;
  surface.bind(a);
  model.configure(1, 0, false, '');
  const rows = [],
    fixed = [],
    batches = [],
    keys = new Map();
  function record(chapter, key) {
    if (key && keys.has(key)) return keys.get(key);
    const i = rows.length;
    rows.push({ name: key || chapter + ' · ' + (i + 1), chapter });
    if (key) keys.set(key, i);
    return i;
  }
  for (const g of model.stages) {
    if (g.name === 'Beam') continue;
    g.traverse((o) => {
      if (
        !o.isMesh ||
        o.isInstancedMesh ||
        !o.visible ||
        o.material.depthTest === false
      )
        return;
      const name = o.name || o.userData.route || '';
      fixed.push({
        o,
        idx: record(
          g.name,
          name ? g.name + ' · ' + name + ' ' + (rows.length + 1) : '',
        ),
      });
    });
    for (const { g: owner, a: items, q } of model.batches.values())
      if (owner === g) {
        const values = items
          .map((v) => ({ v, idx: record(g.name, v.key) }))
          .sort((a, b) => a.idx - b.idx);
        values.forEach(({ v }, j) => {
          q.setMatrixAt(j, v.matrix);
          q.setColorAt(j, new T.Color(v.color).convertSRGBToLinear());
        });
        q.instanceMatrix.needsUpdate = true;
        if (q.instanceColor) q.instanceColor.needsUpdate = true;
        batches.push({ q, values });
      }
  }
  root.traverse((o) => {
    if (o.isMesh && !o.material.transparent && !o.material.isShaderMaterial)
      o.castShadow = o.receiveShadow = true;
  });
  rows.push({ name: 'Apply power', chapter: 'Raster' });
  let n = rows.length;
  const build = (count) => {
    n = count;
  };
  function update({
    time,
    slow,
    on,
    cut,
    spread,
    complete,
    changed,
    fault,
    preview,
  }) {
    model.configure(1, spread, cut, '');
    if (fault) a.controls.open.add('red');
    else a.controls.open.delete('red');
    a.controls.power = on;
    a.state(1 / 24, reference);
    if (!on) a.energy = 0;
    else if (complete) {
      a.heat = 1;
      a.hv = reference.hv;
      a.energy = reference.hv / 24000;
    }
    const s = sweep(a.m, time, a.controls);
    a.instant = slow === 2;
    if (preview && changed) {
      // These RGBs already include the solved neck stage and gun curve.
      if (sampler.width !== 288) sampler.width = 288;
      if (sampler.height !== 224) sampler.height = 224;
      ctx.drawImage(preview, 0, 0, 288, 224);
      a.pixels.set(ctx.getImageData(0, 0, 288, 224).data);
    } else if (!preview && (changed || !on))
      a.process(null, time, 1 / 24, true);
    surface.update(
      a,
      s,
      slow > 0,
      time,
      changed || !on,
      complete && on ? 1 : 0,
    );
    model.update(a, s, time, cut, true);
    for (const { o, idx } of fixed) o.visible = n > idx;
    for (const { q, values } of batches) {
      let j = 0;
      while (j < values.length && values[j].idx < n) j++;
      q.count = j;
    }
  }
  return {
    root,
    rows,
    build,
    update,
    a,
    model,
    center: [0, 0, -164],
    bounds: [492, 395, 491],
    picture: [0, 0, 0, 405, 318],
    partAim: [-54, -131, -201, 312],
  };
}
export function instrument(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.07, 12000);
  const room = lightRoom(scene, renderer);
  room.set(1.1);
  // Keep selection separate from the batched geometry so one electrode can
  // be identified even when many parts share a draw call.
  const overlay = new T.Group(),
    ray = new T.Raycaster();
  scene.add(overlay);
  const gold = new T.MeshBasicMaterial({
    color: 0xffc064,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -3,
  });
  function unpick() {
    overlay.clear();
    state.picked = null;
  }
  function pick(x, y) {
    unpick();
    if (!sub) return;
    const { packed, single, rows } = selection,
      targets = new Map();
    for (const { items, mesh } of packed)
      if (mesh.visible && mesh.count) targets.set(mesh, items);
    for (const item of single) if (item.o.visible) targets.set(item.o, [item]);
    ray.setFromCamera({ x, y }, camera);
    const hits = ray.intersectObjects(Array.from(targets.keys()), false);
    // Prefer the solid part behind a transparent bulb or passivation layer.
    const hit = hits.find((h) => !h.object.material.transparent) || hits[0];
    if (!hit) return;
    const idx = targets.get(hit.object)[hit.instanceId ?? 0]?.part;
    if (!rows[idx] || idx >= Math.ceil(state.part)) return;
    state.picked = idx;
    for (const [obj, items] of targets)
      items.forEach(({ part }, i) => {
        if (part !== idx || i >= obj.count) return;
        const mark = new T.Mesh(obj.geometry, gold);
        mark.matrixAutoUpdate = false;
        mark.matrix.copy(obj.matrixWorld);
        if (obj.isInstancedMesh) {
          const local = new T.Matrix4();
          obj.getMatrixAt(i, local);
          mark.matrix.multiply(local);
        }
        mark.renderOrder = 30;
        overlay.add(mark);
      });
  }
  const cache = new Map();
  let current,
    selection,
    sub = false,
    last = -1,
    previous = -1,
    active = -1;
  const state = {
    id: 0,
    view: 'Machine',
    yaw: 0,
    pitch: 0,
    factor: 1,
    panX: 0,
    panY: 0,
    spread: 0,
    slow: 0,
    power: true,
    fault: false,
    part: 0,
    dim: 0,
    time: 0,
    phase: 0,
    level: 0,
    scanTime: 0,
  };
  function resize(w, h, dpr = 1) {
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const show = (v) => {
    unpick();
    if (selection) scene.remove(selection.root);
    sub = v === 'Inside';
    state.view = v;
    selection = sub ? current.detail : current.machine;
    scene.add(selection.root);
    state.part = selection.rows.length;
    const id = state.id;
    state.factor = 1;
    state.panX = state.panY = 0;
    [state.yaw, state.pitch] =
      v === 'Behind'
        ? [Math.PI + 0.48, 0.26]
        : v === 'Picture'
          ? [0, 0]
          : v === 'Section'
            ? [id === 0 ? 1.15 : -1.09, 0.25]
            : v === 'Drive'
              ? [
                  id === 1 ? 0.21 : id === 0 ? 2.47 : 2.64,
                  id === 5 ? 0.84 : id === 1 ? 0.14 : 0.38,
                ]
              : sub
                ? [id === 1 ? 1.28 : 0.41, 0.28]
                : [id === 2 ? -0.33 : 0.36, id === 2 ? 0.073 : 0.178];
    if (id === 0 && v === 'Machine') state.yaw = -0.32;
    state.spread = 0;
    state.dim = 0;
    treatment(0);
    last = -1;
    previous = -1;
    renderer.shadowMap.needsUpdate = true;
  };
  function select(id, v = 'Machine') {
    if (!cache.has(id)) {
      const m = sets[id],
        signal = id === 5 ? null : new Receiver(m),
        display = signal ? exposure(signal, m) : null;
      const machine =
        id === 5
          ? g07()
          : id < 2
            ? early(id, display)
            : television(id, display);
      cache.set(id, { machine, signal, display, m, detail: inside(id) });
    }
    current = cache.get(id);
    state.id = id;
    state.power = true;
    state.fault = false;
    state.slow = 0;
    active = -1;
    show(v);
  }
  function frame(t, scan = t, force = false, exposed = false, preview = null) {
    const { id, view, spread, slow, power, fault } = state;
    const { m, signal, display, machine } = current,
      n = clamp(state.part, 0, selection.rows.length);
    const complete = n >= selection.rows.length,
      on = power && complete;
    const movieIndex = clamp(Math.floor(t * 24 + 1e-5), 0, 359);
    const frozen = (fault || !on) && id < 2,
      phase = frozen ? state.phase : scan;
    const c = cursor(m, phase),
      turn = phase * m.hz;
    const image = id < 2 ? Math.floor(t * m.hz) : movieIndex;
    const key = [
      image,
      on,
      fault,
      view,
      slow,
      !!preview,
      Math.floor(t * m.hz),
    ].join('/');
    const changed = force || key !== last;
    if (id === 5 && !preview && !selectCapture(movieIndex)) return false;
    if (id !== 5 && film.readyState < 2) return false;
    if (changed) {
      if (signal && !exposed) {
        if (!frozen || last === -1 || force)
          signal.feed(
            ...crop(m),
            t,
            force || last === -1 || fault !== active,
            fault,
          );
      }
      last = key;
      active = fault;
    }
    const idx =
      id === 0
        ? c.k * 70 + clamp(Math.floor(c.progress * 70), 0, 69)
        : clamp(c.k, 0, m.h - 1) * m.w +
          clamp(Math.floor(c.u * m.w), 0, m.w - 1);
    const level =
      on && !preview && !frozen && !c.blank
        ? signal
          ? Math.max(0, signal.voltage[idx])
          : clamp((182 - cathodes[3 * idx] * 0.01) / 94)
        : 0;
    const cut = view === 'Section';
    selection.build(n);
    state.time = t;
    state.level = level;
    state.probe =
      id === 5 && !preview && !c.blank && on && !fault
        ? operatingPoint(cathodes[3 * idx] * 0.01)
        : null;
    state.current =
      id === 5
        ? state.probe?.ic || 0
        : m.id === 6
          ? transistor(0.52 + level * 0.22)
          : valve(level) * 0.008;
    state.scanTime = phase;
    state.line = c.k;
    if (sub) selection.update(level, spread, state.current, scan, n);
    else {
      const shift = fault && id === 2 ? fract(t * 0.32) : 0;
      if (display) {
        display.update(
          c,
          on && !frozen && !(id === 3 && fault),
          id === 0 ? 0 : slow,
          shift,
          changed,
        );
        display.U.field.value = id === 6 && fault ? 1 : 0;
      }
      machine.update({
        preview,
        view,
        source: sampler,
        turn,
        time: phase,
        c,
        slow,
        on: on && !frozen,
        level,
        cut,
        spread,
        complete,
        changed,
        fault,
      });
    }
    if (previous !== n || state.split !== spread) {
      renderer.shadowMap.needsUpdate = true;
      previous = n;
      state.split = spread;
    }
    const { bounds, center, picture, partAim } = machine;
    let focus = sub ? selection.aim : picture.slice(0, 3);
    const tight = view === 'Picture',
      drive = view === 'Drive';
    if (!sub && !tight) focus = drive ? partAim.slice(0, 3) : center;
    if (sub && spread && id >= 5) focus = [0, 0, 0];
    if (!sub && cut && id === 1) focus = [194, 62, -163 + spread * 171];
    let span = sub
      ? selection.size
      : tight
        ? picture[4]
        : drive
          ? partAim[3]
          : bounds[1];
    let xspan = sub
      ? selection.size * (id === 1 ? 1.1 : 0.8)
      : tight
        ? picture[3]
        : drive
          ? partAim[3] * 1.3
          : bounds[0];
    let depth = tight || sub || drive ? 0 : bounds[2];
    if (!sub && cut && id === 1) {
      span = 213;
      xspan = 412;
      depth = 100;
    }
    if (id === 2 && !tight && !drive && !sub) depth += 21;
    if (id === 5 && tight && spread) {
      span += 24;
      focus[1] -= 13;
    }
    // At the three-quarter angle, the front corner of a deep cabinet
    // projects past its nominal width on a portrait screen.
    if (view === 'Machine' && (id === 3 || id === 4 || id === 6))
      xspan += depth * 0.24;
    let dist =
      (Math.max(span, xspan / camera.aspect) * 1.85 + depth * 0.54) *
      (1 + spread * 0.25);
    if (id === 2 && tight) dist = clamp(dist, 460, 1900);
    dist *= state.factor;
    camera.near = clamp(dist * 0.001, 0.025, 2);
    camera.far = dist + 4200;
    camera.updateProjectionMatrix();
    const point = V(...focus),
      p = state.pitch,
      a = state.yaw + (sub && spread && id >= 5 ? 0.58 : 0);
    camera.position
      .copy(point)
      .add(
        V(
          Math.sin(a) * Math.cos(p),
          Math.sin(p),
          Math.cos(a) * Math.cos(p),
        ).multiplyScalar(dist),
      );
    camera.lookAt(point);
    camera.translateX(state.panX * dist);
    camera.translateY(state.panY * dist);
    room.update({ load: level, energy: +on }, 4, 0, 1, 1);
    renderer.render(scene, camera);
    return true;
  }
  function treatment(level) {
    state.dim = level;
    room.set(level === 1 ? 0.37 : 1.1);
    selection.root.traverse((o) => {
      if (!o.isMesh || o.material.isShaderMaterial) return;
      o.material.wireframe = level === 2;
    });
  }
  return {
    state,
    pick,
    unpick,
    select,
    show,
    resize,
    frame,
    treatment,
    renderer,
    camera,
    scene,
    get selection() {
      return selection;
    },
    get current() {
      return current;
    },
    get sub() {
      return sub;
    },
    get ready() {
      return !!current;
    },
    async capture(t, scan = t) {
      const { m, signal } = current;
      if (!signal) return this.render(t, scan);
      let first = true;
      for (const { frame: index, at } of cameraFields(m, t)) {
        await seekFilm((index + 0.5) / 24);
        signal.feed(...crop(m), at, first, state.fault);
        first = false;
      }
      if (!frame(t, scan, true, true)) throw Error('Missing field');
    },
    async render(t, scan = t) {
      if (state.id === 5)
        await loadSequence(clamp(Math.floor(t * 24 + 1e-5), 0, 359));
      else await seekFilm(t);
      if (!frame(t, scan, true)) throw Error('Receiver has no input');
    },
  };
}
