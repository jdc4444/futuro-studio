import { film, instrument } from './seven.js';
import { sets, clamp, fract } from './receiver.js';
import { reference, loadSequence, bufferRecording } from './reference.js';
const dom = document.getElementById('crt-host')?.shadowRoot || document,
  $ = (id) => dom.getElementById(id),
  host = $('crt-app') || document.body;
const cv = $('stage'),
  app = instrument(cv),
  s = app.state;
const names = [
  'Baird',
  'Takayanagi',
  'Marconi',
  '630TS',
  'CT-100',
  'G07',
  'VGA',
];
const faults = [
  'Stop shaft',
  'Stop scanner',
  'Lose line lock',
  'Open video',
  'Lose color burst',
  'Open red',
  'Open green',
];
const devices = [
  'Flat neon lamp',
  'Braun tube',
  'Valve',
  'Valve',
  'Valve',
  'NPN transistor',
  'NPN transistor',
];
const parts = [
  'The discharge follows the brightness signal. The moving hole limits what reaches your eye. See one neon spot by choosing Instant and Picture.',
  'A heater frees electrons. The control electrode regulates the beam and orthogonal plates deflect it. The 1925 drawing identifies gas focusing. The pale green emission is an estimate.',
  'The heater warms the cathode. An adjustable electric field at the helical control grid meters current to the plate. Layer separates the internal elements.',
  'The active silicon is enlarged. The emitter fingers inject carriers across the thin base, and the collector is connected through the back of the die. Use Layer to separate the contacts and junctions.',
];
const notes = [
  'A 508 mm disc with 30 graduated apertures. The outer six are wider. Picture integrates light over a turn. The lens profile, motor dimensions, neon response and bench layout are reconstructed.',
  'Forty apertures and 14 revolutions per second. A moving Giza transparency substitutes for the original mica slide. Photocell response and component values are estimates.',
  'A 405-line positive vision envelope with a valve transfer curve and interlaced sweep. The virtual image is reflected from the physical tube plane. The 240-line option and sound circuitry are omitted.',
  'A negative-modulation video envelope drives a single gun. The valve rack and connections are representative. This is a 1946 implementation of the 1941 line standard.',
  'A four-samples-per-subcarrier composite encode and quadrature decode drive a delta-gun display. The filter bandwidths, phosphor spacing and convergence are estimates.',
  'The 23 discrete transistors use approximate models. Each 16.5 ms field starts warm. Timing IC internals and some networks are behavioral. The NPN interior illustrates construction at enlarged scales.',
  'Analog RGB source and load termination plus a finite-bandwidth amplifier. The board is illustrative. The discrete device is a representative vertical NPN package.',
];
const refs = [
  [
    'Baird · operating instructions, scan 6',
    'https://www.earlytelevision.org/pdf/baird_televisor_brochure.pdf#page=6',
  ],
  [
    'Takayanagi Foundation · figures 3–7',
    'https://takayanagi.or.jp/sub/pdf/book/visual.pdf#page=22',
  ],
  [
    'Television · December 1936, p. 695',
    'https://earlytelevision.org/pdf/sw-tv_12-36.pdf#page=3',
  ],
  [
    'RCA 630TS · tube placement chart',
    'https://earlytelevision.org/pdf/rca_630ts_sams_54.pdf#page=5',
  ],
  [
    'RCA service data · figure 44',
    'https://www.earlytelevision.org/pdf/rca_ctc2_service_data.pdf#page=26',
  ],
  [
    'Electrohome · service drawing',
    'https://www.arcade-museum.com/manuals-monitors/Electrohome-G0719-January-1981.pdf#page=13',
  ],
  [
    'IBM · display timings',
    'https://www.ibm.com/docs/en/power11/9242-21T?topic=display-supported-resolution-timing-charts',
  ],
];
const btn = (parent, text, fn) => {
  const el = document.createElement('button');
  el.textContent = text;
  el.onclick = fn;
  $(parent).append(el);
  return el;
};
const pressed = (id, value) =>
  $(id).setAttribute('aria-pressed', String(!!value));
function progress(id, n) {
  const el = $(id);
  el.value = n;
  el.style.setProperty(
    '--progress',
    (100 * el.value) / Math.max(1, +el.max) + '%',
  );
}
const params = new URLSearchParams(location.search),
  embedded = !!window.crtAssets;
let playing = !params.has('paused'),
  buildPlay = false,
  buildOpen = false,
  t = 0,
  scan = 0,
  last = performance.now(),
  refresh = -1,
  load = 0,
  ready = false;
const viewNames = [
  'Machine',
  'Picture',
  'Behind',
  'Section',
  'Drive',
  'Inside',
];
const saved = new Map();
// The opening film can play before the full centivolt recording arrives.
// A measurement, seek or change of view always goes to the raw recording.
let preview = null;
function endPreview() {
  if (!preview) return;
  preview.pause();
  preview = null;
  $('loading').hidden = true;
  describe();
}
function startPreview() {
  const video = document.createElement('video');
  if (embedded || !video.canPlayType('video/mp4')) return;
  preview = video;
  video.muted = video.loop = video.playsInline = true;
  video.src = './media/g07-display.mp4';
  $('loading').hidden = false;
  video.onerror = endPreview;
  video
    .play()
    .then(async () => {
      if (!preview) return;
      $('loading').hidden = true;
      $('tip').textContent = 'SPICE replay · Buffering voltage data';
      if (await bufferRecording(() => !!preview)) endPreview();
    })
    .catch(endPreview);
}
const key = () => s.id + '/' + app.sub;
function storeBuild() {
  if (app.ready) saved.set(key(), s.part);
}
function total() {
  return app.selection.rows.length;
}
function printBuild() {
  clearPick();
  const rows = app.selection.rows,
    i = clamp(Math.ceil(s.part) - 1, 0, rows.length - 1),
    row = rows[i];
  const chapter = Array.from($('chapter').options).findLast(
    (q) => +q.value <= i,
  );
  if (chapter) $('chapter').value = chapter.value;
  $('part').textContent = s.part > 0 ? row.name : 'Bare bench';
  $('count').textContent = Math.ceil(s.part) + ' / ' + rows.length;
  progress('parts', Math.ceil(s.part));
  $('auto').textContent = buildPlay
    ? 'Pause'
    : s.part >= rows.length
      ? 'Replay'
      : 'Build';
  $('auto').setAttribute(
    'aria-label',
    buildPlay ? 'Pause build' : 'Play build',
  );
  $('forward').disabled = s.part >= total();
  $('back').disabled = s.part <= 0;
}
function ledger() {
  $('chapter').replaceChildren();
  const rows = app.selection.rows;
  rows.forEach(({ chapter }, i) => {
    if (i === 0 || rows[i - 1].chapter !== chapter) {
      const el = document.createElement('option');
      el.textContent = chapter;
      el.value = i;
      $('chapter').append(el);
    }
  });
  $('parts').max = rows.length;
  printBuild();
}
function clearPick() {
  if (s.picked != null) app.unpick();
  $('inspect').hidden = true;
  $('tip').hidden = false;
}
function identify(e) {
  if (!app.sub || buildPlay) return;
  const rect = cv.getBoundingClientRect();
  app.pick(
    ((e.clientX - rect.left) * 2) / rect.width - 1,
    1 - ((e.clientY - rect.top) * 2) / rect.height,
  );
  if (s.picked == null) return clearPick();
  $('tip').hidden = true;
  $('inspect').hidden = false;
  $('inspect').textContent =
    app.selection.rows[s.picked].name + '　·　Step ' + (s.picked + 1) + ' ↗';
}
$('inspect').onclick = () => {
  const n = s.picked;
  if (n == null) return;
  if (!buildOpen) toggleBuild(true, false);
  fit(n + 1);
};
function describe() {
  clearPick();
  const id = s.id,
    m = sets[id];
  const views = [
    m.label + '　·　' + m.device,
    m.clock,
    id === 0
      ? 'Armature, brushes and phonic wheel'
      : id === 1
        ? 'Photocell, valve rack and tube socket'
        : 'Chassis, socket and harness',
    id === 0 ? 'Lamp, apertures and viewing lens' : 'Gun and deflection path',
    id === 0
      ? 'Synchronising magnets'
      : id === 1
        ? 'Input slide · lamp withdrawn · aperture marked'
        : id === 2
          ? 'Vision chassis'
          : 'Timebase and amplifiers',
    devices[id] + '　·　Tap a part to identify it',
  ];
  $('setName').textContent = m.name;
  $('year').textContent = m.year;
  $('tip').textContent = !s.power
    ? 'Power off'
    : s.fault
      ? [
          'Shaft stopped',
          'Scanner stopped',
          'Line lock lost',
          'Video open',
          'Color burst off',
          'Red channel open',
          'Green channel open',
        ][id]
      : s.part < total()
        ? 'Assembling　·　' + Math.ceil(s.part) + ' / ' + total()
        : views[viewNames.indexOf(s.view)];
  $('phaseRow').hidden = !s.slow;
  $('read').hidden = !app.sub;
  $('machine').textContent = m.name;
  $('story').textContent = m.note;
  $('device').textContent =
    parts[id < 2 ? id : id < 5 ? 2 : 3] +
    (id === 5
      ? ' The currents are inferred from the recorded cathode voltage using a coupled DC sweep of neck.X102. Moving dots indicate relative current.'
      : '');
  $('openDevice').textContent = 'Inside · ' + devices[id] + ' ↗';
  $('power').textContent = s.power ? 'Power off' : 'Power on';
  $('fault').textContent = s.fault ? 'Restore' : faults[id];
  pressed('fault', s.fault);
  $('limit').textContent =
    notes[id] +
    ' The assembly order illustrates the construction. The internal device view is a teaching model.';
  const a = document.createElement('a');
  a.href = refs[id][1];
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = refs[id][0] + ' ↗';
  $('source').replaceChildren(a);
  for (const [j, q] of Array.from($('views').children).entries()) {
    q.classList.toggle('active', s.view === viewNames[j]);
    q.setAttribute('aria-pressed', String(s.view === viewNames[j]));
    if (j === 4)
      q.textContent = id === 0 ? 'Motor' : id === 1 ? 'Scanner' : 'Chassis';
    if (j === 5)
      q.textContent =
        id === 0 ? 'Lamp' : id === 1 ? 'Tube' : id < 5 ? 'Valve' : 'Transistor';
  }
  for (const parent of ['receivers', 'shelf'])
    Array.from($(parent).children).forEach((q, i) =>
      q.classList.toggle('active', i === id),
    );
  pressed('layer', s.spread);
  pressed('dim', s.dim);
  pressed('construct', buildOpen);
}
function resize() {
  const top = $('top').getBoundingClientRect().bottom,
    bottom = $('controls').getBoundingClientRect().top;
  const h = Math.max(100, bottom - top);
  cv.style.top = top + 'px';
  cv.style.height = h + 'px';
  cv.style.width = innerWidth + 'px';
  app.resize(innerWidth, h, Math.min(2, devicePixelRatio || 1));
}
function change(v, id = s.id) {
  endPreview();
  storeBuild();
  buildPlay = false;
  if (!app.ready || id !== s.id) {
    app.select(id, v);
    $('scan').value = 0;
    scan = t;
    load++;
    ready = false;
    $('loading').hidden = true;
    $('error').hidden = true;
  } else app.show(v);
  s.part = saved.get(key()) ?? total();
  if (!buildOpen && s.part < total()) toggleBuild(true, false);
  ledger();
  describe();
  resize();
  syncFilm();
}
function toggleBuild(open, begin = true) {
  buildOpen = open;
  $('assembler').hidden = !open;
  if (!open) {
    buildPlay = false;
    s.part = total();
    storeBuild();
  } else if (begin) {
    if (s.part >= total()) {
      s.part = 0;
      buildPlay = true;
    }
  }
  printBuild();
  describe();
  resize();
}
function fit(value) {
  buildPlay = false;
  s.part = clamp(value, 0, total());
  printBuild();
  describe();
}
function syncFilm() {
  $('play')
    .querySelector('use')
    .setAttribute('href', playing ? '#i-pause' : '#i-play');
  $('play').title = playing ? 'Pause film' : 'Play film';
  $('play').setAttribute('aria-label', $('play').title);
  if (playing && s.id !== 5) {
    if (Math.abs(film.currentTime - t) > 0.11) film.currentTime = t;
    film.play().catch((err) => {
      if (err.name === 'NotAllowedError') {
        playing = false;
        syncFilm();
      }
    });
  } else {
    film.pause();
    if (s.id !== 5 && Math.abs(film.currentTime - t) > 0.035)
      film.currentTime = t;
  }
}
$('stepLine').onclick = () => {
  playing = false;
  syncFilm();
  const m = sets[s.id];
  scan = (Math.floor(scan * m.lineHz + 0.000001) + 1.5) / m.lineHz;
};
$('phase').oninput = (e) => {
  playing = false;
  syncFilm();
  scan = +e.target.value / 100000 / sets[s.id].hz;
};
function error(e) {
  $('error').hidden = false;
  $('error').textContent = e.message || String(e);
}
window.daoFrames = () => ({
  count:360, index:Math.round(t*24)%360,
  label:i=>Math.floor(i/24)+' s · '+String(i%24).padStart(2,'0'),
  machines:sets.map(m=>m.year+' · '+m.name), machine:s.id,
  video:s.id===5 ? './media/g07-display.mp4' : film.currentSrc,
  seek(i) {
    playing=false;
    endPreview();
    syncFilm();
    $('time').value=i;
    $('time').dispatchEvent(new Event('input'));
  },
});
function machine(id) {
  $('library').hidden = true;
  change('Machine', (id + 7) % 7);
}
viewNames.forEach((v) => btn('views', v, () => change(v)));
sets.forEach((m, i) => {
  const b = btn('receivers', names[i], () => machine(i)),
    date = document.createElement('small');
  date.textContent = m.year;
  b.prepend(date);
  const row = btn('shelf', m.year + '　　' + m.name, () => machine(i));
  const info = document.createElement('small');
  info.textContent = m.label + '　·　' + m.device;
  row.append(info);
});
$('prev').onclick = () => machine(s.id - 1);
$('next').onclick = () => machine(s.id + 1);
$('play').onclick = () => {
  playing = !playing;
  $('error').hidden = true;
  $('loading').hidden = true;
  load++;
  syncFilm();
};
$('time').oninput = (e) => {
  endPreview();
  t = Number(e.target.value) / 24;
  scan = t;
  load++;
  $('loading').hidden = true;
  if (s.id !== 5) film.currentTime = t;
  progress('time', t * 24);
};
$('construct').onclick = () => toggleBuild(!buildOpen);
$('zero').onclick = () => fit(0);
$('finish').onclick = () => fit(total());
$('forward').onclick = () => fit(Math.ceil(s.part) + 1);
$('back').onclick = () => fit(Math.ceil(s.part) - 1);
$('auto').onclick = () => {
  if (s.part >= total()) s.part = 0;
  buildPlay = !buildPlay;
  if (!buildPlay) s.part = Math.ceil(s.part);
  printBuild();
};
$('parts').oninput = (e) => fit(+e.target.value);
$('chapter').onchange = (e) => fit(+e.target.value + 1);
$('layer').onclick = () => {
  s.spread = 1 - s.spread;
  describe();
};
$('inverse').onclick = () => pressed('inverse', host.classList.toggle('light'));
$('dim').onclick = () => {
  app.treatment(window.projectHomotopy(s.dim));
  describe();
};
$('list').onclick = () => {
  $('library').hidden = false;
};
$('cancel').onclick = () => {
  $('library').hidden = true;
};
$('panel').onclick = () => {
  $('study-sheet').hidden = false;
};
$('close').onclick = () => {
  $('study-sheet').hidden = true;
};
$('openDevice').onclick = () => {
  $('study-sheet').hidden = true;
  change('Inside');
};
$('fault').onclick = () => {
  s.phase = scan;
  s.fault = !s.fault;
  describe();
};
$('power').onclick = () => {
  s.phase = scan;
  s.power = !s.power;
  describe();
};
$('scan').onchange = (e) => {
  s.slow = Number(e.target.value);
  scan = s.slow ? 0.5 / sets[s.id].lineHz : t;
  describe();
};
if (embedded) {
  $('lab').href = './G07-Lab.html';
  dom.querySelector('.title a').onclick = (e) => {
    e.preventDefault();
    $('list').click();
  };
}
const fingers = new Map();
let start = null;
cv.onpointerdown = (e) => {
  start = fingers.size || e.button !== 0 ? null : [e.clientX, e.clientY];
  cv.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
};
cv.onpointermove = (e) => {
  const from = fingers.get(e.pointerId);
  if (!from) return;
  if (start && Math.hypot(start[0] - e.clientX, start[1] - e.clientY) > 4)
    start = null;
  const [x, y] = from,
    dx = e.clientX - x,
    dy = e.clientY - y;
  if (fingers.size === 2) {
    const [a, b] = Array.from(fingers.entries()).find(
      ([j]) => j !== e.pointerId,
    )[1];
    s.factor = clamp(
      (s.factor * Math.hypot(x - a, y - b)) /
        Math.max(1, Math.hypot(e.clientX - a, e.clientY - b)),
      0.03,
      5,
    );
  } else if (e.shiftKey || e.buttons === 2) {
    s.panX -= (dx * 0.57) / cv.clientHeight;
    s.panY += (dy * 0.57) / cv.clientHeight;
  } else {
    s.yaw -= dx * 0.007;
    s.pitch = clamp(s.pitch + dy * 0.007, -1.55, 1.55);
  }
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
};
cv.onlostpointercapture =
  cv.onpointercancel =
  cv.onpointerup =
    (e) => {
      if (e.type === 'pointerup' && start && fingers.has(e.pointerId))
        identify(e);
      start = null;
      fingers.delete(e.pointerId);
    };
cv.onwheel = (e) => {
  e.preventDefault();
  s.factor = clamp(s.factor * Math.exp(e.deltaY * 0.00165), 0.03, 6);
};
cv.ondblclick = () => change(s.view);
cv.oncontextmenu = (e) => e.preventDefault();
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    $('library').hidden = $('study-sheet').hidden = true;
    return;
  }
  if (['SELECT', 'INPUT', 'BUTTON'].includes(e.composedPath()[0]?.tagName))
    return;
  if (e.key === ' ') {
    e.preventDefault();
    $('play').click();
  }
  if (e.key === 'ArrowRight') $(buildOpen ? 'forward' : 'next').click();
  if (e.key === 'ArrowLeft') $(buildOpen ? 'back' : 'prev').click();
});
function tick(now) {
  try {
    const dt = clamp((now - last) / 1000, 0, 0.1);
    last = now;
    if (buildPlay) {
      s.part = Math.min(total(), s.part + dt * Number($('rate').value));
      if (s.part === total()) buildPlay = false;
      printBuild();
      $('tip').textContent =
        s.part === total()
          ? sets[s.id].label
          : 'Assembling　·　' + Math.ceil(s.part) + ' / ' + total();
    }
    if (
      preview &&
      (!playing ||
        buildOpen ||
        s.slow ||
        s.fault ||
        !s.power ||
        !$('study-sheet').hidden)
    )
      endPreview();
    if (playing && $('loading').hidden) {
      t = preview
        ? Math.min(preview.currentTime, 14.99999)
        : s.id === 5
          ? (t + dt) % 15
          : Math.min(film.currentTime, 14.99999);
      if (!s.slow) scan = t;
      else scan += dt / (6 * sets[s.id].hz);
    }
    if ($('loading').hidden) {
      ready = app.frame(t, scan, false, false, preview);
      if (!ready && s.id === 5) {
        const ticket = ++load;
        $('loading').hidden = false;
        loadSequence(clamp(Math.floor(t * 24 + 1e-5), 0, 359))
          .then(() => {
            if (load === ticket) $('loading').hidden = true;
          })
          .catch((e) => {
            if (load === ticket) {
              playing = false;
              syncFilm();
              error(e);
            }
          });
      }
    }
    if (now - refresh > 70) {
      refresh = now;
      progress('time', Math.floor(t * 24 + 1e-5));
      $('clock').textContent = '0:' + String(Math.floor(t)).padStart(2, '0');
      const m = sets[s.id];
      if (s.slow) {
        progress('phase', Math.floor(fract(s.scanTime * m.hz) * 1e5));
        $('scanInfo').textContent =
          s.line >= (s.id === 0 ? 30 : m.h)
            ? 'Retrace'
            : (s.id < 2 ? 'Aperture ' : 'Line ') +
              (s.line + 1) +
              ' / ' +
              (s.id === 0 ? 30 : m.h);
      }
      if (app.sub) {
        const d = s.probe;
        $('read').textContent =
          s.part < total()
            ? $('part').textContent
            : s.id === 5
              ? d
                ? 'X102 · DC　' +
                  (d.vbe * 1000).toFixed(0) +
                  ' mV BE　B ' +
                  (d.ib * 1e6).toFixed(1) +
                  ' µA　C ' +
                  (d.ic * 1e3).toFixed(2) +
                  ' mA　E ' +
                  (d.ie * 1e3).toFixed(2) +
                  ' mA' +
                  (d.limited ? ' · limit' : '')
                : 'X102　·　blanked'
              : s.id > 1
                ? 'Illustrative current　' +
                  (s.current * 1e3).toFixed(2) +
                  ' mA'
                : 'Beam position　' +
                  (s.line + 1) +
                  '　·　Drive ' +
                  (100 * s.level).toFixed(1) +
                  '%';
      }
      if (!$('study-sheet').hidden)
        $('measurements').textContent =
          m.clock +
          '\n' +
          m.lineHz.toLocaleString(undefined, { maximumFractionDigits: 2 }) +
          ' lines/s　·　' +
          m.hz.toFixed(2) +
          (m.fields === 2 ? ' fields/s' : ' frames/s') +
          '\nLine ' +
          (s.line + 1) +
          '　·　' +
          (s.id === 5
            ? (reference.hv / 1000).toFixed(2) + ' kV'
            : (s.level * 100).toFixed(1) + '% drive') +
          (app.sub && s.id >= 2
            ? '\nIllustrative current　' + (1000 * s.current).toFixed(2) + ' mA'
            : '');
    }
  } catch (e) {
    error(e);
    console.error(e);
    return;
  }
  requestAnimationFrame(tick);
}
window.sevenStudy = {
  get state() {
    return {
      ...s,
      preview: !!preview,
      ready,
      playing,
      buildPlay,
      buildOpen,
      total: total(),
      index: Math.floor(t * 24 + 1e-5),
      fitted: Math.ceil(s.part),
      draws: app.renderer.info.render.calls,
      triangles: app.renderer.info.render.triangles,
    };
  },
};
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe($('controls'));
film.addEventListener('error', () =>
  error(new Error('The Giza source could not load.')),
);
try {
  // Explicit machine, camera and build links keep their original framing.
  const opening = !['machine', 'camera', 'build'].some((key) =>
    params.has(key),
  );
  change(
    opening
      ? 'Picture'
      : viewNames.includes(params.get('camera'))
        ? params.get('camera')
        : 'Machine',
    opening ? 5 : clamp(Math.trunc(Number(params.get('machine')) || 0), 0, 6),
  );
  if (params.has('layer') ? params.get('layer') !== '0' : opening) {
    s.spread = 1;
    describe();
  }
  if (params.has('build')) toggleBuild(true);
  if (s.id === 5 && s.view === 'Picture' && playing && !buildOpen)
    startPreview();
  requestAnimationFrame(tick);
} catch (e) {
  error(e);
  throw e;
}
