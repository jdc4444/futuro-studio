import { comparison } from './comparison.js';
import { scanSignal, probeOffset } from './rescan.js';
import {
  cathodes,
  picture,
  reference,
  selectCapture,
  loadSequence,
} from './reference.js';
import { instruments, instrument } from './instrument.js';
import { windingStats } from './windings.js';
import { lightRoom } from './studio.js';
import { channelParts, transfer } from './amplifier.js';
import { assemble, steps, adjusters } from './model.js';
import { glass } from './glass.js';
import {
  Chassis,
  modes,
  routes,
  routeNames,
  sweep,
  defaults,
  clamp,
} from './circuit.js';
const assetURL = (url) => window.crtAssets?.[url] || url;
const T = window.THREE,
  app = document.getElementById('crt-host')?.shadowRoot || document,
  $ = (k) => app.getElementById(k),
  q = (s) => [...app.querySelectorAll(s)],
  shell = $('crt-app') || document.body;
const problem = (e) => {
  $('error').hidden = false;
  $('error').textContent = e?.message || String(e);
};
// A file preview can have its own window scripts. Keep diagnostics local
// to this player. Errors elsewhere still go to the browser console.
const fail = (e) => {
  problem(e);
  throw e;
};
function buildRenderer() {
  try {
    return new T.WebGLRenderer({
      canvas: $('stage'),
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (e) {
    fail(e);
  }
}
const renderer = buildRenderer();
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(33, 1, 0.35, 6000),
  root = new T.Group(),
  crt = new Chassis(),
  surface = glass();
scene.add(root);
const room = lightRoom(scene, renderer);
$('lighting').onchange = (e) => room.set(+e.target.value);
const model = assemble(root, surface);
root.traverse((o) => {
  if (
    o.isMesh &&
    !o.material.isShaderMaterial &&
    !o.material.transparent &&
    !o.material.isMeshBasicMaterial
  ) {
    o.castShadow = true;
    o.receiveShadow = true;
  }
});
const film = document.createElement('video');
film.muted = true;
film.defaultMuted = true;
film.playsInline = true;
film.preload = 'auto';
film.loop = true;
const source = document.createElement('canvas'),
  ctx = source.getContext('2d', { willReadFrequently: true, alpha: false });
const films = [
  'One sky',
  'The mirage',
  'Three summits',
  'Crosshatch',
  'Fine grid',
  'Color bars',
  'White field',
  'Red pulse',
  'Black field',
  'SPICE · One sky',
];
const srcs = [
  '../drafts/motion/loop-giza-dawn-01-khufu-mp4.mp4',
  '../drafts/motion/loop-giza-dawn-02-khufu-mp4.mp4',
  './three-summits.mp4',
];
const histories = [
  'Baird comparison. Thirty bottom-to-top sweeps, advancing right to left at 12½ pictures per second. A neon disc display had a narrow 3∶7 window. The center crop preserves proportions.',
  'Takayanagi comparison. A 40-line monochrome receiving tube. The green tint, 4∶3 shape and 14 Hz playback are illustrative.',
  'The 1936 British 405-line standard. Two interleaved fields at 50 Hz, up to 385 active lines, 5∶4.',
  'American monochrome comparison. 525 total lines and 60 interleaved fields per second. This study uses 480 visible rows.',
  'Early NTSC color comparison. The luma detail survives more strongly than the color detail. 525 lines, 59.94 fields per second.',
  'Direct RGB. The chosen arcade timing scans 224 visible lines out of 264. The line period is 62.5 µs. The tube itself has no fixed pixel grid.',
  'Progressive comparison. 480 visible lines, 59.94 pictures per second. This requires different sweep electronics from the G07.',
  'The decoded film, limited by its source resolution, without the historical scan pattern. The drive controls remain active.',
];
const views = [
  // view name, yaw, pitch, camera distance, target, physical layer, description
  [
    'Monitor',
    0.465,
    0.152,
    892,
    [0, -2, -90],
    '',
    'A 19-inch color tube · drag to turn',
  ],
  [
    'Glass',
    0,
    0,
    580,
    [0, 0, 19],
    '',
    'Scroll or pinch to resolve the phosphors',
  ],
  [
    'Behind',
    -2.45,
    0.38,
    1050,
    [0, -24, -192],
    '',
    'Flyback, yoke and socket board',
  ],
  [
    'Section',
    1.12,
    0.225,
    969,
    [0, -27, -168],
    'section',
    'Follow the three beams from the gun to the screen',
  ],
  [
    'Main PCB',
    Math.PI,
    1.393,
    484,
    [0, -141, -219],
    'board',
    'SU-1133A · tap a component to trace it',
  ],
  [
    'Copper',
    0,
    -1.518,
    447,
    [0, -158, -220],
    'copper',
    'The solder side of SU-1133A',
  ],
  [
    'Socket',
    Math.PI,
    0.065,
    202,
    [0, 0, -390],
    'socket',
    'SU-3032A · cathode drive and cutoff',
  ],
  [
    'Gun',
    1.32,
    0.47,
    168,
    [0, 0, -309],
    'gun',
    'Three cathodes, heater, grids and focus lens',
  ],
  [
    'Mask',
    0,
    0,
    100,
    [0, 0, 13],
    'mask',
    'Slotted steel with horizontal ties · illustrative pitch',
  ],
  ['Phosphors', 0, 0.062, 28, [0, 57, 27], '', 'The same film at stripe scale'],
  [
    'Yoke',
    2.12,
    0.612,
    309,
    [0, 0, -221],
    'yoke',
    'Two series field windings on a flared ferrite core',
  ],
  [
    'Saddles',
    2.145,
    0.355,
    301,
    [0, 0, -223],
    'saddle',
    'Two parallel line windings under the ferrite',
  ],
  [
    'Flyback',
    0.62,
    0.36,
    149,
    [-116.144, -132, -249.6],
    'flyback',
    'T502 · Estimated winding schedule',
  ],
  [
    'Degauss',
    0.415,
    0.28,
    669,
    [0, 0, -68],
    'rim',
    'L01 · 91 turns beneath the wrap · estimated',
  ],
];
let wall = null,
  comparing = false,
  selection = 5,
  waiting = false,
  request = 0,
  loadFailed = false;
let tour = false,
  eraTimer = 0;
let sceneId = 0,
  view = 0,
  playing = true,
  movieTime = 0,
  sim = 0,
  slow = false,
  phase = 0.495,
  route = 'red',
  selected = '',
  build = 1,
  unfold = false,
  spread = 0,
  treatment = 1,
  panel = '',
  dirty = true,
  pending = false,
  scanInput,
  prevFrame = -1,
  cycle = -1;
let current = {
    yaw: 0.36,
    pitch: 0.105,
    d: 891,
    center: new T.Vector3(0, -2, -90),
  },
  target = { ...current, center: current.center.clone() },
  fit = 1,
  zoom = 1,
  layoutKey = '',
  fallback = false;
const picker = new T.Raycaster(),
  pointer = new T.Vector2(),
  pts = new Map();
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const V = (...p) => new T.Vector3(...p),
  norm = (n) => ((n % 1) + 1) % 1;
const connect = (k) => !crt.controls.open.has(k);
const button = (title, fn, cls) => {
  let b = document.createElement('button');
  b.textContent = title;
  b.onclick = fn;
  if (cls) b.className = cls;
  return b;
};
const option = (id, v, name) => $(id).add(new Option(name, v));
const on = (id, v) => {
  $(id).classList.toggle('on', !!v);
  $(id).setAttribute('aria-pressed', !!v);
};
function range(el, v = el.value) {
  el.value = v;
  el.style.setProperty(
    '--percent',
    (100 * (+el.value - Number(el.min))) / (Number(el.max) - Number(el.min)) +
      '%',
  );
}
function mark() {
  dirty = true;
  crt.changed = true;
}
function caption() {
  $('compare').hidden = sceneId !== 9 || build !== 1 || view > 1;
  $('compare').textContent = comparing ? 'Single view' : 'All eight styles';
  $('motto').textContent =
    build < 1
      ? steps[Math.min(11, Math.floor(build * 12))]
      : crt.capture && view <= 1
        ? 'One sky　·　SPICE'
        : view === 0 && sceneId < 3
          ? 'Dawn at Giza　·　' + films[sceneId]
          : view === 0
            ? films[sceneId]
            : views[view][0];
  $('tip').textContent =
    build < 1
      ? 'Assembly　·　' + Math.round(build * 100) + '%'
      : crt.status && crt.status !== 'Locked'
        ? crt.status
        : crt.capture && view <= 1
          ? waiting
            ? 'Loading circuit recording…'
            : loadFailed
              ? 'Playback paused · retry the recording'
              : comparing
                ? 'Choose a screen to see it full size'
                : tour
                  ? crt.m.label + '　·　' + (crt.m.id + 1) + ' / 8'
                  : crt.m.id === 5
                    ? '23 discrete transistors　·　' +
                      reference.length +
                      ' solved frames'
                    : 'G07 recording　·　' + crt.m.label
          : tour
            ? crt.m.label + '　·　' + (crt.m.id + 1) + ' / ' + modes.length
            : view === 12
              ? [
                  'Primary · 88 turns',
                  'Auxiliary, boost and heater · 5 / 8 / 2 turns',
                  'High voltage · 11 sections, 3,146 turns',
                ][depth] + ' · estimated'
              : selected
                ? selected
                    .replace('main.', 'SU-1133A · ')
                    .replace('neck.', 'SU-3032A · ')
                : views[view][6] || views[view][5];
}
function setTour(enabled) {
  tour = enabled;
  eraTimer = 0;
  if (tour) {
    setBuild(1);
    setTreatment(1);
    setSpread(0);
    setView(1);
    mode(0);
    if (sceneId === 9) movieTime = 0;
    setPlaying(true);
  } else {
    $('era').value = crt.m.id;
    caption();
  }
}
function mode(id) {
  crt.setMode(id);
  surface.bind(crt);
  $('era').value = tour ? 'tour' : id;
  $('history').textContent =
    sceneId === 9
      ? id === 5
        ? 'Recorded G07 cathodes. Select One sky for live input controls.'
        : id === 7
          ? 'Unscanned G07 signal at 24 fps, limited to the recorded 288 × 224 samples.'
          : histories[id] + ' Shown from the G07 recording.'
      : histories[id];
  source.width = crt.m.w;
  source.height = crt.m.h;
  ctx.imageSmoothingQuality = 'high';
  scanInput = null;
  prevFrame = -1;
  mark();
  caption();
}
function testPattern(c, w, h, index) {
  if (index === 9) {
    const pad = document.createElement('canvas');
    pad.width = 288;
    pad.height = 224;
    pad.getContext('2d').putImageData(new ImageData(picture, 288, 224), 0, 0);
    c.drawImage(pad, 0, 0, w, h);
    return;
  }
  c.fillStyle = '#020203';
  c.fillRect(0, 0, w, h);
  if (index === 3 || index === 4) {
    const step = index === 3 ? 12 : 24;
    c.fillStyle = '#fff';
    for (let i = 0; i <= step; i++)
      c.fillRect(
        Math.min(w - 1, Math.floor((i * w) / step)),
        0,
        Math.max(1, Math.round(w / 400)),
        h,
      );
    for (let i = 0; i <= (step * 3) / 4; i++)
      c.fillRect(
        0,
        Math.min(h - 1, Math.round((i * h) / ((step * 3) / 4))),
        w,
        Math.max(1, Math.round(h / 350)),
      );
  } else if (index === 5) {
    [
      '#fff',
      '#ffeb00',
      '#00ffff',
      '#00ff00',
      '#ff00ff',
      '#ff0000',
      '#0000ff',
      '#070707',
    ].forEach((v, i) => {
      c.fillStyle = v;
      c.fillRect((i * w) / 8, 0, w / 8, h);
    });
  } else if (index === 6) {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
  } else if (index === 7) {
    c.fillStyle = '#f00';
    c.fillRect(w >> 1, h >> 1, Math.max(1, Math.round(w / 260)), 1);
  }
}
function sample() {
  const { w, h, aspect, vertical } = crt.m;
  if (sceneId < 3 && (film.readyState < 2 || pending)) return false;
  if (sceneId === 9) {
    const index = clamp(
      Math.floor(movieTime * reference.fps + 1e-6),
      0,
      reference.length - 1,
    );
    if (!selectCapture(index)) {
      if (!waiting && !loadFailed) {
        waiting = true;
        const ticket = ++request;
        caption();
        loadSequence(index)
          .then(() => {
            if (ticket !== request) return;
            waiting = false;
            caption();
            mark();
          })
          .catch((error) => {
            if (ticket !== request) return;
            waiting = false;
            loadFailed = true;
            console.warn('G07 recording could not be loaded', error);
            setPlaying(false);
            caption();
            problem(
              'Recording unavailable. Press Play to retry or select One sky for live playback.',
            );
          });
      }
      return false;
    }
    scanInput = scanSignal(crt.m, cathodes, index);
    return true;
  }
  if (sceneId >= 3) testPattern(ctx, w, h, sceneId);
  else {
    ctx.save();
    const W = vertical ? h : w,
      H = vertical ? w : h;
    if (vertical) ctx.setTransform(0, -1, -1, 0, w, h);
    const a = film.videoWidth / film.videoHeight;
    // A physical center crop maintains the pyramid's slope on each aperture.
    const sw = film.videoWidth * Math.min(1, aspect / a),
      sh = film.videoHeight * Math.min(1, a / aspect);
    ctx.drawImage(
      film,
      (film.videoWidth - sw) / 2,
      (film.videoHeight - sh) / 2,
      sw,
      sh,
      0,
      0,
      W,
      H,
    );
    ctx.restore();
  }
  scanInput = ctx.getImageData(0, 0, w, h).data;
  prevFrame = film.currentTime;
  return true;
}
function setPlaying(v) {
  if (v && loadFailed) {
    loadFailed = false;
    $('error').hidden = true;
    mark();
  }
  playing = v;
  if (sceneId < 3 && v && build >= 1 && !pending) {
    film.play().catch((e) => {
      if (e.name === 'NotAllowedError') setPlaying(false);
      else if (e.name !== 'AbortError' && e.name !== 'NotSupportedError')
        problem(e);
    });
  } else film.pause();
  $('play')
    .querySelector('use')
    .setAttribute('href', playing ? '#i-pause' : '#i-play');
  $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
}
function filmSource(i, era) {
  if (comparing) setComparison(false);
  request++;
  waiting = false;
  loadFailed = false;
  const wasFixed = sceneId === 9;
  sceneId = (i + films.length) % films.length;
  $('source').value = sceneId;
  const fixed = sceneId === 9;
  crt.capture = fixed ? cathodes : null;
  $('era').querySelector('option[value="7"]').textContent = fixed
    ? 'Unscanned · 24 fps'
    : modes[7].label;
  if (fixed) {
    tour = false;
    mode(era ?? 5);
  } else if (wasFixed) {
    tour = false;
    mode(crt.m.id);
  }
  movieTime = 0;
  $('seek').disabled = false;
  $('solved').textContent = fixed ? 'Live controls' : 'Play SPICE film';
  $('solveNote').textContent = fixed ? 'Nominal · 23 BJTs' : 'One sky · 15 s';
  for (const k of [
    'drive',
    'red',
    'green',
    'blue',
    'redCut',
    'greenCut',
    'blueCut',
  ])
    $('p-' + k).disabled = fixed;
  $('partAdjust').disabled = fixed && !!$('p-' + adjusters[selected])?.disabled;
  if (!fixed) $('history').textContent = histories[crt.m.id];
  cycle = -1;
  film.pause();
  scanInput = null;
  prevFrame = -1;
  pending = sceneId < 3;
  fallback = false;
  if (sceneId < 3) {
    const alt = './media/dawn-' + (sceneId + 1) + '.webm';
    fallback = !film.canPlayType('video/mp4; codecs="avc1.64001f"');
    film.src = assetURL(fallback ? alt : srcs[sceneId]);
    film.load();
  } else {
    film.removeAttribute('src');
    film.load();
    mark();
  }
  $('error').hidden = true;
  caption();
  mark();
}
film.onloadeddata = () => {
  pending = false;
  mark();
  setPlaying(playing);
};
film.onseeked = () => {
  prevFrame = -1;
  mark();
};
film.onerror = () => {
  if (sceneId >= 3) return;
  if (!fallback) {
    fallback = true;
    film.src = assetURL('./media/dawn-' + (sceneId + 1) + '.webm');
    film.load();
  } else
    problem(
      'The film could not be decoded. Choose a test signal or open this study through the Studio server.',
    );
};
let depth = 2;
$('peel').onclick = () => {
  depth = (depth + 2) % 3;
  model.peel(depth);
  $('peel').textContent = [
    'Show high voltage',
    'Show primary',
    'Show inner windings',
  ][depth];
  renderer.shadowMap.needsUpdate = true;
  caption();
};
function setView(i, instant = false) {
  view = (i + views.length) % views.length;
  if (treatment < 0.46 && ![0, 2, 3].includes(view)) setTreatment(1);
  if (build < 1 && ![0, 2].includes(view)) setBuild(1);
  const [, yaw, pitch, d, c, kind] = views[view];
  $('peel').hidden = kind !== 'flyback';
  if (views[view][0] === 'Section' && !slow) {
    slow = true;
    phase = 0.495;
    on('slow', true);
  }
  if (
    kind === 'board' ||
    kind === 'gun' ||
    kind === 'mask' ||
    kind === 'copper' ||
    view === 6 ||
    view >= 9 ||
    view === 1
  )
    setSpread(0);
  if (view !== 3 && panel !== 'scope') {
    slow = false;
    crt.instant = false;
    on('instant', false);
    on('slow', false);
  }
  target = {
    yaw:
      current.yaw +
      Math.atan2(Math.sin(yaw - current.yaw), Math.cos(yaw - current.yaw)),
    pitch,
    d: d + spread * spreadDistance(),
    center: V(...c),
  };
  zoom = 1;
  if (instant) current = { ...target, center: target.center.clone() };
  selected = '';
  if (panel === 'scope') setRoute(route);
  else model.select('', '');
  [...$('views').children].forEach((b, j) =>
    b.classList.toggle('on', j === view),
  );
  $('views').children[view]?.scrollIntoView({
    block: 'nearest',
    inline: 'nearest',
  });
  shell.classList.toggle('detail', view === 8 || view === 9);
  refresh();
  caption();
}
const orbitStart = {};
function layout() {
  const r = $('transport').getBoundingClientRect(),
    pane = $('study-sheet').getBoundingClientRect(),
    portrait = pane.width > innerWidth * 0.85;
  const w = innerWidth,
    h = innerHeight,
    availW = w - (portrait ? 0 : pane.width),
    top = h < 540 ? 42 : 65,
    bottom = portrait
      ? pane.y - 7
      : r.height
        ? r.top - (h < 540 ? 4 : 49)
        : h - 14;
  const usable = Math.max(85, bottom - top),
    cx = availW / 2,
    cy = top + usable / 2;
  const key = [w, h, availW, usable, view, devicePixelRatio].join('/');
  if (key === layoutKey) return;
  layoutKey = key;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio, 2200 / w));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h);
  fit = Math.max(
    h / usable,
    ((view === 0 ? 1.078 : 1.36) * h) / (availW * 0.94),
  );
  camera.fov =
    (2 * Math.atan(Math.tan((33 * Math.PI) / 360) * fit) * 180) / Math.PI;
  camera.updateProjectionMatrix();
}
function orbit(dt) {
  const k = reduced.matches ? 1 : 1 - Math.exp(-dt * 8.5);
  for (let key of ['yaw', 'pitch'])
    current[key] += (target[key] - current[key]) * k;
  current.d = Math.exp(
    Math.log(current.d) * (1 - k) + Math.log(target.d * zoom) * k,
  );
  current.center.lerp(target.center, k);
  const { yaw, pitch, d, center } = current;
  camera.position
    .set(
      d * Math.sin(yaw) * Math.cos(pitch),
      d * Math.sin(pitch),
      d * Math.cos(yaw) * Math.cos(pitch),
    )
    .add(center);
  camera.lookAt(center);
  camera.updateMatrixWorld();
}
const cv = $('stage');
cv.onpointerdown = (e) => {
  cv.setPointerCapture(e.pointerId);
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  Object.assign(orbitStart, { x: e.clientX, y: e.clientY, drag: pts.size > 1 });
};
cv.onpointermove = (e) => {
  if (!pts.has(e.pointerId)) return;
  const [x, y] = pts.get(e.pointerId),
    dx = e.clientX - x,
    dy = e.clientY - y;
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (Math.hypot(e.clientX - orbitStart.x, e.clientY - orbitStart.y) > 4)
    orbitStart.drag = true;
  if (pts.size === 2) {
    const [a, b] = [...pts.entries()].find(([k]) => k !== e.pointerId)[1];
    zoom = clamp(
      (zoom * Math.hypot(x - a, y - b)) /
        Math.max(1, Math.hypot(e.clientX - a, e.clientY - b)),
      0.013,
      8,
    );
  } else if (
    e.shiftKey ||
    e.buttons === 2 ||
    view === 9 ||
    view === 8 ||
    (view === 1 && zoom < 0.72)
  ) {
    const u =
      (current.d * Math.tan((camera.fov * Math.PI) / 360) * 2) / innerHeight;
    target.center.add(V(-dx * u, dy * u, 0).applyQuaternion(camera.quaternion));
  } else {
    target.yaw -= dx * 0.008;
    target.pitch = clamp(target.pitch + dy * 0.007, -1.566, 1.566);
  }
};
cv.onpointercancel = (e) => pts.delete(e.pointerId);
cv.onpointerup = (e) => {
  pts.delete(e.pointerId);
  if (orbitStart.drag) return;
  pointer.set(
    (e.clientX / innerWidth) * 2 - 1,
    1 - (e.clientY / innerHeight) * 2,
  );
  picker.setFromCamera(pointer, camera);
  if ((view === 0 || view === 1 || view === 9) && !spread) return;
  const active = model.picks.filter((o) => {
    for (let node = o; node; node = node.parent)
      if (!node.visible) return false;
    return true;
  });
  const hit = picker
    .intersectObjects(active, false)
    .find(
      (i) =>
        i.object.userData.route ||
        i.object.userData.instances?.[i.instanceId]?.key,
    );
  if (!hit) return;
  const key =
    hit.object.userData.part ||
    hit.object.userData.instances?.[hit.instanceId]?.key;
  if (key && view < 2) return;
  showPanel('scope');
  if (key) choose(key, false);
  else setRoute(hit.object.userData.route);
};
cv.onwheel = (e) => {
  e.preventDefault();
  zoom = clamp(zoom * Math.exp(0.0019 * e.deltaY), 0.013, 8);
};
cv.oncontextmenu = (e) => e.preventDefault();
cv.ondblclick = () => setView(view);
const plain = new T.Group();
scene.add(plain);
const dots = new T.InstancedMesh(
  new T.SphereGeometry(2.1, 7, 6),
  new T.MeshBasicMaterial({ color: 0xe5cc98 }),
  Object.keys(model.parts).length,
);
dots.frustumCulled = false;
plain.add(dots);
const dot = new T.Object3D(),
  shellLines = [];
for (let j = 0; j < 9; j++) {
  const r = 26 + j * 16;
  for (let k = 0; k < 3; k++) {
    const path = Array.from({ length: 100 }, (_, i) => {
      let a = i * Math.PI * 0.02;
      return V(Math.cos(a) * r, Math.sin(a) * r, 0);
    });
    let line = new T.LineLoop(
      new T.BufferGeometry().setFromPoints(path),
      new T.LineBasicMaterial({
        color: 0x8a9eac,
        opacity: 0.32,
        transparent: true,
      }),
    );
    line.rotation.set(k === 1 ? Math.PI / 2 : 0, k === 2 ? Math.PI / 2 : 0, 0);
    line.position.z = -175;
    plain.add(line);
    shellLines.push(line);
  }
}
function setTreatment(t) {
  if (t < 0.46 && ![0, 2, 3].includes(view)) setView(0);
  renderer.shadowMap.needsUpdate = true;
  treatment = projectHomotopy(t);
  range($('treatment'), t);
  $('dim').textContent = t > 0.72 ? 'Dim' : t > 0.28 ? 'Lines' : 'Points';
  const blend = clamp(t / 0.44);
  root.visible = t > 0.12;
  plain.visible = t < 0.46;
  root.traverse((o) => {
    if (!o.material || !o.isMesh || o.material.isShaderMaterial) return;
    let m = o.material;
    m.userData.native ??= [m.transparent, m.opacity, m.depthWrite];
    let [tr, op, depth] = m.userData.native;
    m.wireframe = t < 0.7;
    m.transparent = tr || t < 0.7;
    m.opacity = t < 0.7 ? op * 0.43 * clamp((t - 0.12) / 0.25) : op;
    m.depthWrite = depth && t >= 0.7;
  });
  if (t < 0.46) {
    Object.values(model.parts).forEach((p, i) => {
      const a = i * 2.39996,
        n = i % 9,
        r = 26 + n * 16;
      const point = V(Math.cos(a) * r, Math.sin(a) * r, 0);
      if (n % 3 === 1) point.set(point.x, 0, point.y);
      else if (n % 3 === 2) point.set(0, point.y, point.x);
      point.z -= 175;
      dot.position.copy(point.lerp(model.registry[p.key].pos, blend));
      dot.updateMatrix();
      dots.setMatrixAt(i, dot.matrix);
    });
    dots.instanceMatrix.needsUpdate = true;
    shellLines.forEach((o) => (o.material.opacity = 0.3 * (1 - blend)));
  }
}
function spreadDistance() {
  return view === 2 ? 166 : view === 0 ? 190 : view === 3 ? 106 : 0;
}
function setSpread(v) {
  if (v > 0 && ![0, 2, 3].includes(view)) setView(2);
  target.d += (v - spread) * spreadDistance();
  spread = v;
  range($('split'), v);
  on('layer', v > 0);
  refresh();
}
function refresh() {
  const kind = views[view][5];
  renderer.shadowMap.needsUpdate = true;
  model.configure(build, spread, kind === 'section', kind);
}

function setBuild(t) {
  const was = build;
  build = clamp(t);
  range($('buildTime'), build * 1200);
  const idx = Math.min(11, Math.floor(12 * build));
  $('stepName').textContent = idx + 1 + ' / 12　' + steps[idx];
  q('#steps button').forEach((b, i) => b.classList.toggle('on', idx === i));
  if (build < 1 && was === 1) {
    film.pause();
    if (view !== 0 && view !== 2) setView(2);
  }
  if (build === 1 && was < 1) {
    unfold = false;
    $('unfold').textContent = 'Play assembly';
    setPlaying(playing);
    mark();
  }
  refresh();
  caption();
}
function showPanel(tab) {
  panel = tab;
  shell.classList.toggle('panel', !!tab);
  $('study-sheet').hidden = !tab;
  on('panel', !!tab);
  q('#study-sheet section').forEach((s) => (s.hidden = s.id !== tab));
  q('[data-tab]').forEach((b) =>
    b.classList.toggle('on', b.dataset.tab === tab),
  );
  if (tab === 'scope') {
    setRoute(route);
    updateMatches();
  } else {
    selected = '';
    model.select('', '');
    if (view !== 3) {
      slow = false;
      crt.instant = false;
      on('instant', false);
      on('slow', false);
    }
  }
  if (tab === 'build') setBuild(build);
  $('study-sheet').scrollTop = 0;
  layoutKey = '';
  caption();
}
function setRoute(name) {
  route = name;
  $('route').value = name;
  $('path').replaceChildren();
  model.select(selected, route);
  const field = adjusters[selected];
  $('partKnob').hidden = !field;
  if (field) {
    const input = $('p-' + field),
      adjust = $('partAdjust');
    adjust.disabled = input.disabled;
    $('partLabel').textContent = knobs.find((k) => k[0] === field)[1];
    for (const k of ['min', 'max', 'step']) adjust[k] = input[k];
    adjust.oninput = () => {
      input.value = adjust.value;
      input.dispatchEvent(new Event('input'));
    };
    knobValues();
  }
  for (const id of routes[route]) {
    const b = button(id, () => choose(id, true));
    if (adjusters[id]) b.title = 'Adjust on board';
    $('path').append(b);
    b.classList.toggle('on', id === selected);
  }
  $('break').textContent = connect(name) ? 'Open path' : 'Restore';
  on('break', !connect(name));
  $('probe').textContent =
    (selected ? selected + ' · ' : '') +
    (model.parts[selected]?.section || routeNames[route]) +
    (model.parts[selected]?.value ? '　' + model.parts[selected].value : '');
}
function choose(k, fly) {
  const tag = Object.keys(routes).find((j) => routes[j].includes(k)) || route;
  const found = model.registry[k];
  if (fly && found) {
    const v =
      k === 'L01'
        ? 13
        : k === 'main.T502'
          ? 12
          : ({ 'Neck board': 6, Components: 4, Gun: 7, Deflection: 10 }[
              found.g.name
            ] ?? 2);
    if (view !== v) setView(v);
    if (v < 12) target.center.copy(found.pos).add(found.g.position);
    target.d =
      v === 13
        ? 669
        : v === 12
          ? 149
          : v === 4
            ? 137
            : v === 6
              ? 91
              : v === 7
                ? 94
                : 456;
    zoom = 1;
    if ([4, 6, 7].includes(v)) shell.classList.add('detail');
  }
  selected = k;
  setRoute(tag);
  updateMatches();
  if (!Object.values(routes).some((a) => a.includes(k))) {
    model.select(k, '');
    $('probe').textContent =
      k +
      ' · ' +
      (model.parts[k]?.section || 'Fixture') +
      ' · ' +
      (model.parts[k]?.value || 'Drawing only');
  }
  caption();
}
function updateMatches() {
  const v = $('find').value.toLowerCase().trim();
  const list = Object.values(model.parts).filter((o) =>
    v
      ? (o.key + ' ' + o.section).toLowerCase().includes(v)
      : routes[route].includes(o.key),
  );
  $('partResults').replaceChildren(
    ...list
      .slice(0, 24)
      .map((p) =>
        button(p.key + '　' + (p.value || p.section), () =>
          choose(p.key, true),
        ),
      ),
  );
  if (!list.length) $('partResults').textContent = 'No matching component';
}
function scope(s) {
  const plot = $('scopeTrace'),
    z = plot.getContext('2d'),
    m = crt.m;
  z.clearRect(0, 0, 600, 172);
  z.strokeStyle = '#85898c40';
  z.lineWidth = 1;
  z.beginPath();
  for (let j = 0; j <= 600; j += 60) {
    z.moveTo(j, 0);
    z.lineTo(j, 172);
  }
  for (let j = 6; j < 172; j += 40) {
    z.moveTo(0, j);
    z.lineTo(600, j);
  }
  z.stroke();
  const y = clamp(Math.floor((m.vertical ? 1 - s.x : s.y) * m.h), 0, m.h - 1),
    x = clamp(Math.floor((m.vertical ? 1 - s.y : s.x) * m.w), 0, m.w - 1);
  const off = (y * m.w + x) * 4,
    j = Math.max(0, ['red', 'green', 'blue'].indexOf(route));
  const channel = $('scopeMode').value;
  $('traceUnits').textContent = instrument(z, channel);
  if (channel === 'live') {
    for (let k = 0; k < 3; k++) {
      z.strokeStyle = ['#f68068', '#72dca9', '#71afff'][k];
      z.lineWidth = 1.8;
      z.beginPath();
      for (let a = 0; a < m.w; a++)
        z.lineTo(
          (600 * a) / (m.w - 1),
          159 - (145 * crt.pixels[(y * m.w + a) * 4 + k]) / 255,
        );
      z.stroke();
    }
    z.strokeStyle = '#ffda8e';
    z.beginPath();
    z.moveTo((x / m.w) * 600, 0);
    z.lineTo((x / m.w) * 600, 172);
    z.stroke();
  }
  const drive = scanInput?.[off + j] || 0;
  const n = transfer(
      j,
      drive,
      crt.controls,
      connect(['red', 'green', 'blue'][j]),
    ),
    pin = channelParts[j];
  if (!crt.controls.power || crt.controls.open.has('mains')) {
    $('lamp').textContent =
      'Power off　·　' +
      crt.rail.toFixed(1) +
      ' V　' +
      (crt.hv / 1000).toFixed(1) +
      ' kV';
    return;
  }
  if (crt.capture) {
    $('lamp').textContent =
      'SPICE　·　' +
      reference.seconds.toFixed(3) +
      ' s　·　' +
      crt.status +
      '\n' +
      'B+ ' +
      reference.rail.toFixed(2) +
      ' V　·　' +
      (reference.hv / 1000).toFixed(2) +
      ' kV　·　T1 ' +
      reference.neck.toFixed(1) +
      ' V\n' +
      'G07 row ' +
      (Math.floor(probeOffset(m, x, y) / (3 * 288)) + 1) +
      '　·　' +
      ['RK', 'GK', 'BK'][j] +
      ' ' +
      (cathodes[probeOffset(m, x, y) + j] / 100).toFixed(2) +
      ' V　·　Recorded';
    return;
  }
  $('lamp').textContent =
    crt.status +
    '　·　' +
    crt.rail.toFixed(1) +
    ' V　' +
    (crt.hv / 1000).toFixed(1) +
    ' kV\n' +
    (m.lineHz / 1000).toFixed(3) +
    ' kHz　·　' +
    m.hz.toFixed(2) +
    ' Hz　·　' +
    (s.blank ? 'Retrace' : 'Line ' + (s.line + 1)) +
    '\n' +
    ['R', 'G', 'B'][j] +
    ' in ' +
    n.input.toFixed(2) +
    ' V　·　K ' +
    crt.volts[j][drive].toFixed(1) +
    ' V　·　' +
    (100 * crt.load).toFixed(1) +
    '% load' +
    '\n' +
    pin[0] +
    ' base ' +
    n.base.toFixed(2) +
    ' V　·　' +
    pin[2] +
    ' ' +
    n.send.toFixed(2) +
    ' V';
}
function powerLabel() {
  $('power').textContent = crt.controls.power ? 'Power on' : 'Power off';
  on('power', !crt.controls.power);
}
const knobs = [
  ['drive', 'Video drive', 0, 1.6],
  ['red', 'R105 · Red drive', 0.67, 1.54],
  ['green', 'R106 · Green drive', 0.67, 1.54],
  ['blue', 'Blue gain · source', 0, 1.6],
  ['cut', 'Cutoff bias', -0.27, 0.4],
  ['redCut', 'R114 · Red cutoff', 0, 5000, 10],
  ['greenCut', 'R115 · Green cutoff', 0, 5000, 10],
  ['blueCut', 'R113 · Blue cutoff', 0, 5000, 10],
  ['focus', 'R11 · Defocus', 0, 1],
  ['width', 'L503 · Width', 0.6, 1.3],
  ['height', 'R408 · Height', 0.6, 1.3],
  ['hCenter', 'Horizontal center', -0.28, 0.28],
  ['vCenter', 'Vertical center', -0.28, 0.28],
  ['convergence', 'Convergence error', -6, 6, 0.1],
  ['hum', 'Interference', 0, 1],
  ['b1', 'R909 · B+ (V)', 102, 145, 1],
];
function knobValues() {
  knobs.forEach(([k, , min, max]) => {
    const v = crt.controls[k];
    range($('p-' + k), v);
    const ohms = ['red', 'green'].includes(k)
      ? Math.round(transfer(k === 'red' ? 0 : 1, 255, crt.controls, true).wiper)
      : k.endsWith('Cut')
        ? v
        : null;
    const display =
      ohms === null ? Number(v).toFixed(k === 'b1' ? 0 : 2) : ohms + ' Ω';
    $('v-' + k).textContent = display;
    if (k === adjusters[selected]) {
      $('partValue').textContent = display;
      range($('partAdjust'), v);
    }
    const name = Object.keys(adjusters).find((id) => adjusters[id] === k);
    if (name)
      model.adjust(
        name,
        ['red', 'green'].includes(k) ? ohms / 200 : (v - min) / (max - min),
      );
  });
  renderer.shadowMap.needsUpdate = true;
}
for (const [k, name, min, max, step = 0.01] of knobs) {
  const label = document.createElement('label');
  label.innerHTML =
    name +
    '<output id="v-' +
    k +
    '"></output><input type="range" id="p-' +
    k +
    '" step="' +
    step +
    '" min="' +
    min +
    '" max="' +
    max +
    '">';
  $('knobs').append(label);
  $('p-' + k).oninput = (e) => {
    crt.controls[k] = Number(e.target.value);
    knobValues();
    mark();
  };
}
for (const [key, label] of instruments) option('scopeMode', key, label);
$('scopeMode').onchange = () => {
  $('scopeTrace').setAttribute(
    'aria-label',
    $('scopeMode').selectedOptions[0].textContent,
  );
  mark();
};
$('solved').onclick = () => {
  const entering = sceneId !== 9;
  filmSource(entering ? 9 : 0);
  showPanel('');
  setView(1);
  setPlaying(true);
};
$('instant').onclick = () => {
  crt.instant = !crt.instant;
  on('instant', crt.instant);
  if (crt.instant) {
    slow = true;
    on('slow', true);
    if (view !== 1) setView(1);
  }
  mark();
};
function describeSolve() {
  $('benchmark').textContent =
    reference.length.toLocaleString() +
    (reference.length === 1 ? ' Giza raster' : ' Giza rasters') +
    ' solved in ' +
    reference.steps.toLocaleString() +
    ' adaptive time steps. Each 16.5 ms solve scans 40 blank lines and 224 picture lines. The player reads all three cathode voltages at 288 positions along each line.';
}
describeSolve();
$('windings').textContent =
  ['H', 'V']
    .map((axis) => {
      const w = windingStats[axis];
      return (
        axis +
        ' · 2 × ' +
        w.turns +
        ' turns, ' +
        w.wire +
        ' mm copper, ' +
        w.metres.toFixed(1) +
        ' m, ' +
        w.ohms.toFixed(2) +
        ' Ω.'
      );
    })
    .join(' ') +
  ' Values use bare copper at 20 °C and exclude exits. The beam path follows a normalized air-core field calculation.';
const references = [
  [
    'Hitachi · HA11244 block diagram and timing',
    'https://www.pilianidis.gr/images/sync_products/03-HA11244/03-ha11244.pdf#page=2',
  ],
  [
    'Chakhovskoi et al. · P22 decay, table I',
    'https://www.ece.ucdavis.edu/huntgroup/wp-content/uploads/sites/6/2015/10/15_JVST-B_Andrei_Phos_Select.pdf#page=2',
  ],
  [
    'Hitachi · saddle and toroidal windings',
    'https://patents.google.com/patent/CA1128600A/en',
  ],
  [
    'Electrohome · schematic, p. 13',
    'https://www.arcade-museum.com/manuals-monitors/Electrohome-G0719-January-1981.pdf#page=13',
  ],
  [
    'Electrohome · board layouts, pp. 11–12',
    'https://www.thegeekpub.com/wp-content/uploads/2023/02/Electrohome-G07-13in-and-19in-Service-Manual.pdf#page=11',
  ],
  [
    'Midway · external shield, p. 45',
    'https://arcarc.xmission.com/PDF_Monitors/Bally%20Midways%20Trouble%20Shooting%20Monitors%20Part%202.pdf#page=48',
  ],
  [
    'RCA · in-line gun and mask, figs. 6–7',
    'https://earlytelevision.org/pdf/sect_1a_article.pdf#page=6',
  ],
  [
    'Baird · mechanical scanning standards',
    'https://www.earlytelevision.org/mechanical_standards.html',
  ],
  [
    'Takayanagi · 40-line tube',
    'https://www.kahaku.go.jp/exhibitions/vm/past_parmanent/rikou/electronics/takayanagitv.html',
  ],
  [
    'BBC · 1936 service parameters',
    'https://www.worldradiohistory.com/UK/BBC/BBC-Annual/BBC-Year-Book-1936.pdf#page=144',
  ],
  [
    'FCC · scanning standards, 1955',
    'https://docs.fcc.gov/public/attachments/FCC-55-1097A1.pdf#page=86',
  ],
  [
    'RCA · tube manufacture',
    'https://one-electron.com/Archives/Tube/RCA/RCA%20197-%20Color%20Television%20Picture%20Tube%20Manufacturing.pdf#page=34',
  ],
  [
    'García-Pérez and Peli · luminance artifacts',
    'https://pelilab.partners.org/papers/monitor/artifacts_cathode.pdf',
  ],
  [
    'MAME · arcade reference timing',
    'https://github.com/mamedev/mame/blob/master/src/mame/pacman/pacman.cpp#L3461',
  ],
  [
    'Three summits · original camera',
    '../drafts/paper/giza-dawn-03/index.html',
  ],
];
for (const [label, url] of references) {
  if (window.crtAssets && url.startsWith('.')) continue;
  const a = document.createElement('a');
  a.href = url;
  a.textContent = label + ' ↗';
  a.target = '_blank';
  a.rel = 'noopener';
  $('references').append(a);
}
$('count').textContent =
  model.counts.footprints +
  ' annotated board positions, ' +
  model.counts.wires +
  ' wire and coil paths, ' +
  model.counts.instances.toLocaleString() +
  ' instanced solids. The baseline is drawing 00-4147-04, with the external shield of the 19VJTP22.';
for (const [i, name] of films.entries()) {
  option('source', i, name);
  const b = button('', () => {
    filmSource(i);
    $('library').hidden = true;
    setPlaying(true);
  });
  if (i < 3) {
    const img = new Image();
    img.src = assetURL('./media/dawn-' + (i + 1) + '.jpg');
    img.alt = '';
    b.append(img);
  } else {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 200;
    testPattern(c.getContext('2d'), 320, 200, i);
    b.append(c);
  }
  b.append(document.createTextNode(name));
  $('cards').append(b);
}
option('era', 'compare', 'Compare · One sky');
option('era', 'tour', 'Play all eras');
for (const m of modes) option('era', m.id, m.label);
for (const [k, v] of Object.entries(routeNames)) option('route', k, v);
views.forEach(([name], i) => $('views').append(button(name, () => setView(i))));
steps.forEach((name, i) =>
  $('steps').append(
    button(String(i + 1).padStart(2, '0') + '　' + name, () => {
      unfold = false;
      setBuild((i + 1) / 12);
    }),
  ),
);
function setComparison(show, id = selection) {
  if (show) {
    if (sceneId !== 9) filmSource(9);
    selection = crt.m.id;
    if (!wall)
      wall = comparison(
        renderer,
        root.getObjectByName('Screen').geometry,
        $('wall'),
        (i) => setComparison(false, i),
      );
    tour = false;
    showPanel('');
    setBuild(1);
    setTreatment(1);
    setView(1, true);
    mode(5);
    $('era').value = 'compare';
  } else if (comparing) {
    mode(id);
    setView(1, true);
  }
  comparing = show;
  $('detailZoom').hidden = !show;
  shell.classList.toggle('comparing', show);
  $('wall').hidden = !show;
  layoutKey = '';
  caption();
  mark();
}
$('compare').onclick = () => setComparison(!comparing);
q('[data-zoom]').forEach(
  (button) =>
    (button.onclick = () => {
      wall.zoom(+button.dataset.zoom);
      for (const child of q('[data-zoom]'))
        child.classList.toggle('on', child === button);
      mark();
    }),
);
$('era').onchange = (e) => {
  const v = e.target.value;
  if (v === 'compare') {
    setComparison(true);
    return;
  }
  if (comparing) setComparison(false);
  setTour(v === 'tour');
  if (!tour) mode(+v);
};
$('source').onchange = (e) => filmSource(+e.target.value);
$('prev').onclick = () =>
  filmSource(sceneId < 3 ? (sceneId + 2) % 3 : sceneId - 1);
$('next').onclick = () =>
  filmSource(sceneId < 3 ? (sceneId + 1) % 3 : sceneId + 1);
$('play').onclick = () => {
  if (build < 1) {
    unfold = !unfold;
    return;
  }
  setPlaying(!playing);
};
let scrubbing = false;
$('seek').addEventListener('pointerdown', () => {
  scrubbing = true;
});
for (const event of ['pointerup', 'pointercancel', 'blur'])
  window.addEventListener(event, () => {
    scrubbing = false;
  });
$('seek').oninput = (e) => {
  const p = e.target.value / 1000;
  range(e.target);
  if (sceneId < 3 && film.duration) {
    film.currentTime = p * film.duration;
    movieTime = film.currentTime;
  } else if (sceneId === 9) {
    request++;
    waiting = false;
    loadFailed = false;
    $('error').hidden = true;
    movieTime = Math.round(p * (reference.length - 1)) / reference.fps;
  } else movieTime = p * 15;
  sim = movieTime;
  mark();
};
$('libraryButton').onclick = () => ($('library').hidden = false);
$('panel').onclick = () => showPanel(panel ? '' : 'tune');
$('layer').onclick = () => {
  if ([1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].includes(view)) setView(2);
  setSpread(spread > 0 ? 0 : 0.88);
};
$('dim').onclick = () =>
  setTreatment(treatment > 0.72 ? 0.49 : treatment > 0.28 ? 0 : 1);
$('inverse').onclick = () => {
  const b = shell.classList.toggle('light');
  on('inverse', b);
  dots.material.color.set(b ? 0x835821 : 0xe5cc98);
};
q('[data-tab]').forEach((b) => (b.onclick = () => showPanel(b.dataset.tab)));
q('[data-close]').forEach(
  (b) =>
    (b.onclick = () =>
      b.dataset.close === 'library'
        ? ($('library').hidden = true)
        : showPanel('')),
);
$('power').onclick = () => {
  crt.controls.power = !crt.controls.power;
  powerLabel();
  mark();
};
$('reset').onclick = () => {
  selected = '';
  crt.controls = defaults();
  crt.trip = false;
  crt.rail = 120;
  crt.age = 6;
  powerLabel();
  knobValues();
  setRoute('red');
  mark();
};
$('find').oninput = updateMatches;
$('route').onchange = (e) => {
  selected = '';
  setRoute(e.target.value);
  updateMatches();
  caption();
};
$('break').onclick = () => {
  const v = crt.controls.open;
  connect(route) ? v.add(route) : v.delete(route);
  setRoute(route);
  mark();
};
$('phase').oninput = (e) => {
  slow = true;
  phase = e.target.value / 100000;
  on('slow', true);
  setPlaying(false);
  range(e.target);
  mark();
};
$('slow').onclick = () => {
  slow = !slow;
  if (!slow) {
    crt.instant = false;
    on('instant', false);
  }
  on('slow', slow);
  mark();
};
$('lineStep').onclick = () => {
  slow = true;
  setPlaying(false);
  phase = norm(phase + 1 / crt.m.total);
  on('slow', true);
  mark();
};
$('treatment').oninput = (e) => setTreatment(+e.target.value);
$('buildTime').oninput = (e) => {
  unfold = false;
  $('unfold').textContent = 'Play assembly';
  setBuild(e.target.value / 1200);
};
$('split').oninput = (e) => setSpread(+e.target.value);
$('complete').onclick = () => {
  setBuild(1);
  setSpread(0);
  setTreatment(1);
  setView(0);
};
$('unfold').onclick = () => {
  if (build === 1) {
    setView(2);
    setBuild(0);
    setSpread(0.34);
  }
  unfold = !unfold;
  $('unfold').textContent = unfold ? 'Pause assembly' : 'Play assembly';
};
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (comparing) {
      setComparison(false);
      return;
    }
    $('library').hidden = true;
    showPanel('');
    return;
  }
  if (/INPUT|SELECT|BUTTON/.test(e.target.tagName)) return;
  if (e.code === 'Space') {
    e.preventDefault();
    $('play').click();
  }
  if (comparing) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
    setView(view + (e.key === 'ArrowRight' ? 1 : -1));
  if (e.key === 'Home') setView(0);
});
cv.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  problem('Restoring the drawing…');
});
cv.addEventListener('webglcontextrestored', () => {
  surface.bind(crt);
  mark();
  $('error').hidden = true;
});
const params = new URLSearchParams(location.search);
function integer(k, n, def) {
  const v = Number(params.get(k));
  return params.has(k) && Number.isInteger(v) && v >= 0 && v < n ? v : def;
}
mode(integer('era', modes.length, 5));
filmSource(integer('film', films.length, 9), crt.m.id);
setView(integer('view', views.length, 0), true);
knobValues();
powerLabel();
setPlaying(!params.has('paused'));
setBuild(1);
setTreatment(1);
if (params.has('timeline') || location.hash === '#timeline') {
  setTour(true);
  if (params.has('paused')) setPlaying(false);
}
if (params.has('compare')) setComparison(true);
let previous = performance.now(),
  lastScope = -1,
  oldStatus = '',
  frames = 0;
function tick(now) {
  try {
    renderFrame(now);
  } catch (err) {
    fail(err);
  }
}
function renderFrame(now) {
  const dt = clamp((now - previous) / 1000, 0.001, 0.1);
  previous = now;
  if (document.hidden) {
    requestAnimationFrame(tick);
    return;
  }
  const running = playing && build >= 1 && !waiting && !loadFailed;
  if (unfold) {
    setBuild(Math.min(1, build + dt / 30));
    if (build === 1) {
      setSpread(0);
      setView(0);
    }
  }
  if (tour && running && !pending) {
    eraTimer += dt;
    const duration = sceneId === 9 ? reference.duration : 4;
    if (eraTimer >= duration) {
      eraTimer -= duration;
      if (crt.m.id + 1 < modes.length) mode(crt.m.id + 1);
      else setTour(false);
    }
  }
  if (running) {
    sim += dt;
    phase = norm(phase + dt / 6);
    movieTime =
      sceneId < 3
        ? film.currentTime
        : sceneId === 9
          ? (movieTime + dt) % reference.duration
          : (movieTime + dt) % 15;
  }
  if (pending && film.readyState >= 2) {
    pending = false;
    setPlaying(playing);
    mark();
  }
  const a = crt,
    m = a.m,
    lastEnergy = a.energy;
  const time = slow ? (phase * m.fields) / m.hz : sim;
  const raster = sweep(m, time, a.controls);
  const frame = Math.floor(movieTime * Math.min(24, m.hz / m.fields) + 1e-6);
  if (dirty || !scanInput || cycle !== frame) {
    if (sample()) cycle = frame;
  }
  a.state(dt, reference);
  let changed = false;
  if (scanInput)
    changed = a.process(
      scanInput,
      sim,
      dt,
      dirty || Math.abs(lastEnergy - a.energy) > 0.0005,
    );
  if (!scanInput && pending) {
    a.pixels.fill(0);
    changed = true;
  }
  surface.update(a, raster, slow, sim, changed, build === 1 ? 1 : 0);
  model.update(
    a,
    raster,
    sim,
    view === 3 || (slow && view !== 1 && !a.instant),
    view === 1 || a.instant,
  );
  if (oldStatus !== a.status) {
    caption();
    oldStatus = a.status;
  }
  if (now - lastScope > 64 || dirty) {
    const total = sceneId < 3 ? film.duration || 15 : 15;
    if (!scrubbing)
      range(
        $('seek'),
        sceneId === 9
          ? (1000 * reference.index) / Math.max(1, reference.length - 1)
          : (movieTime * 1000) / total,
      );
    const displayTime =
      Math.floor(movieTime / 60) +
      ':' +
      String(Math.floor(movieTime % 60)).padStart(2, '0');
    if ($('clock').firstChild.data !== displayTime)
      $('clock').firstChild.data = displayTime;
    if (panel === 'scope') {
      scope(raster);
      range($('phase'), phase * 100000);
    }
    lastScope = now;
  }
  layout();
  orbit(dt);
  room.update(a, view, spread, treatment, build);
  if (comparing)
    wall.draw(movieTime, a.controls, a.heat, a.hv, dirty || a.load === 0);
  else renderer.render(scene, camera);
  dirty = false;
  frames++;
  requestAnimationFrame(tick);
}
// Read-only diagnostics expose field timing and the rendered signal for repeatable checks.
window.crtStudy = {
  get state() {
    return {
      frames,
      reference: !!crt.capture,
      steps: reference.steps,
      rasters: reference.length,
      captureIndex: reference.index,
      instant: !!crt.instant && slow,
      tour,
      view,
      sceneId,
      playing,
      movieTime,
      build,
      spread,
      treatment,
      phase,
      slow,
      panel,
      route,
      selected,
      comparing,
      waiting,
      loadFailed,
      resident: reference.resident,
      ready: !pending && !waiting && !loadFailed,
      source: window.crtAssets ? 'embedded' : film.currentSrc,
      m: crt.m.id,
      status: crt.status,
      load: crt.load,
      hv: crt.hv,
      draws: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      ...model.counts,
    };
  },
  samples: () => crt.pixels.slice(),
};
requestAnimationFrame(tick);
