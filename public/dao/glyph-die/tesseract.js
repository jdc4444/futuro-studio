import { setInk, writeReading } from '/dao/glyphs/type.js';
import { axes, rotate } from './solari-geometry.js';
import {
  alphabet,
  surfaces,
  foldPoint,
  foldWeights,
  faceName,
  onCell,
  slotOf,
  turnSurfaces,
  retainFace,
  sourceAddress,
  inscription,
} from './die.js?v=face-take-1';
import { paintScene } from './solari-scene.js?v=face-take-1';
import { explainByte } from './packet-reader.js';

const $ = (id) => document.getElementById(id),
  pi = Math.PI;
const home = () => ({
  yaw: -0.56,
  pitch: 0.3,
  roll: 0,
  angle: (7.5 * Math.PI) / 180,
  plane: [0, 3],
});
const ease = (t) => t * t * (3 - 2 * t);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cellFrom = (value) => ({
  axis: Number(value[0]),
  sign: value[1] === '1' ? 1 : -1,
});
const ordered = (a, b) => a - b;

export function mountTesseract(onEndpoint) {
  const viewer = $('solariViewer'),
    stage = $('solariStage'),
    field = $('solariSeats'),
    register = $('solariRegister');
  let camera = home(),
    poses = surfaces,
    history = [],
    cell = { axis: 3, sign: 1 },
    opening = 0;
  let pivot = null,
    afterTwist = null,
    travel = null,
    destination = 1,
    frame = 0,
    twist = null,
    orbit = null,
    drag = null,
    playTimer = null;
  let data = null,
    mode = 'text',
    start = 0,
    selected = 0,
    lens = 'all',
    depthOrder = [],
    readings = [];
  const marks = [],
    bank = [];
  const length = () =>
    !data
      ? 0
      : mode === 'text'
        ? data.glyphs.length
        : data.packet.bytes.length * (mode === 'bits' ? 8 : 4);
  function valueAt(i) {
    if (i === null) return null;
    if (mode === 'text') return data.glyphs[i];
    if (mode === 'bits')
      return String(
        (data.packet.bytes[Math.floor(i / 8)] >> (7 - (i % 8))) & 1,
      );
    return alphabet[
      Math.floor(data.packet.bytes[Math.floor(i / 4)] / 6 ** (3 - (i % 4))) % 6
    ];
  }
  for (let i = 0; i < 24; i++)
    for (const [target, list] of [
      [field, marks],
      [register, bank],
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'face-ink';
      b.dataset.track = i;
      b.onclick = () => pick(i);
      target.append(b);
      list.push(b);
    }
  function pick(i) {
    selected = i;
    if (opening > 0 && opening < 1 && !onCell(poses[i], cell)) {
      pivot = { at: opening, from: foldWeights(cell, pivot, opening) };
      cell = retainFace(poses[i], cell);
    }
    if (opening === 0 && !onCell(poses[i], cell)) setDestination(1);
    refresh();
  }
  function focusFaces() {
    if (lens === 'face') return new Set([selected]);
    if (lens.startsWith('c')) {
      const c = cellFrom(lens.slice(1));
      return new Set(poses.flatMap((f, i) => (onCell(f, c) ? [i] : [])));
    }
    return null;
  }
  function lensIndices() {
    const live = poses
      .map((f, i) => i)
      .filter((i) => opening > 0 || onCell(poses[i], cell));
    if (lens === 'depth') return depthOrder;
    const scope = focusFaces();
    return live
      .filter((i) => !scope || scope.has(i))
      .sort((a, b) => slotOf(poses[a]) - slotOf(poses[b]));
  }
  function updateLens() {
    const list = lensIndices();
    writeReading($('lensWords'), list.map((i) => readings[i]?.value ?? ''));
    $('lensSize').textContent =
      list.length + ' ' + (list.length === 1 ? 'face' : 'faces');
    const unique = [
      ...new Set(list.map((i) => readings[i]?.index).filter((i) => i != null)),
    ].sort(ordered);
    writeReading($('solariRecovered'), unique.map(valueAt));
    const repeated = list.filter((i) => readings[i]?.echo).length;
    $('solariCheck').textContent = repeated
      ? repeated +
        ' repeated ' +
        (repeated === 1 ? 'inscription' : 'inscriptions')
      : '';
    const members = new Set(list);
    bank.forEach((b, i) => {
      b.dataset.inLens = members.has(i);
      b.dataset.closed = opening === 0 && !onCell(poses[i], cell);
    });
  }
  function draw(now = performance.now()) {
    if (viewer.hidden) return;
    const active = twist
      ? turnSurfaces(
          poses,
          twist.move,
          ((twist.move.dir * pi) / 2) *
            ease(Math.min(1, (now - twist.start) / 540)),
          false,
        )
      : poses;
    depthOrder = paintScene($('solariCanvas'), marks, {
      poses: active,
      opening,
      cell,
      fold: foldWeights(cell, pivot, opening),
      camera,
      selected,
      focus: focusFaces(),
    });
    updateLens();
  }
  function transportUI() {
    $('unfold').value = String(Math.round(opening * 1000));
    $('unfold').setAttribute(
      'aria-valuetext',
      Math.round(opening * 100) + ' percent open',
    );
    $('takePlay').textContent = travel
      ? 'Pause'
      : opening === 0
        ? 'Open die'
        : opening === 1
          ? 'Close to die'
          : destination === 1
            ? 'Continue opening'
            : 'Continue closing';
    $('takeReverse').disabled = opening === 0 || opening === 1;
    $('unfold').disabled = $('takePlay').disabled = Boolean(twist);
    const twisting = Boolean(twist) || opening !== 1 || Boolean(travel);
    $('solariCW').disabled = $('solariCCW').disabled = twisting;
    $('solariUndo').disabled = twisting || history.length === 0;
    $('solariAngle').disabled = $('solariRotation').disabled = opening === 0;
    $('figureNote').textContent =
      opening === 0
        ? 'Die · 6 faces'
        : opening === 1
          ? 'Tesseract · 24 square faces'
          : axes[cell.axis] + ' · ' + Math.round(opening * 100) + '%';
  }
  function refresh() {
    if (viewer.hidden) return;
    start = Math.max(0, Math.min(start, length() - 1));
    readings = poses.map((f, i) => {
      const address = sourceAddress(start, i, length()),
        value = valueAt(address.index);
      const location = faceName(f);
      const label =
        value === null
          ? 'Empty source'
          : inscription(value) +
            ' · ' +
            (address.echo ? 'repeat of ' : '') +
            (mode === 'text' ? 'glyph ' : mode === 'bits' ? 'bit ' : 'digit ') +
            (address.index + 1);
      for (const b of [marks[i], bank[i]]) {
        const visible = inscription(value);
        if (b.textContent !== visible) b.textContent = visible;
        b.setAttribute('aria-label', label + ' · ' + location);
        b.title = label + ' · ' + location;
        b.setAttribute('aria-pressed', String(selected === i));
        setInk(b, value);
        b.dataset.slot = slotOf(f);
        b.dataset.source = address.index ?? '';
        b.dataset.echo = address.echo;
        b.classList.toggle(
          'long-mark',
          visible.startsWith('U+'),
        );
      }
      return { ...address, value, label };
    });
    const read = readings[selected];
    $('solariReadout').textContent =
      read.label +
      ' · ' +
      faceName(poses[selected]) +
      (mode !== 'text' && read.index !== null
        ? ' · ' +
          explainByte(
            data.packet,
            Math.floor(read.index / (mode === 'bits' ? 8 : 4)),
          )
        : '');
    $('solariPage').value = length() ? start + 1 : 1;
    $('solariPage').max = Math.max(1, length());
    $('solariCount').textContent = '/ ' + length().toLocaleString();
    $('solariPrev').disabled = start === 0;
    $('solariNext').disabled = start + stepSize() >= length();
    $('solariPlay').disabled = length() <= stepSize();
    $('solariMoves').textContent =
      history.length + ' ' + (history.length === 1 ? 'turn' : 'turns');
    transportUI();
    draw();
  }
  function stopPages() {
    clearInterval(playTimer);
    playTimer = null;
    $('solariPlay').textContent = 'Play text';
    $('solariPlay').setAttribute('aria-pressed', 'false');
  }
  function cancelTravel() {
    travel = null;
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function chooseFold() {
    const f = poses[selected],
      preferred = lens.startsWith('c') ? cellFrom(lens.slice(1)) : cell;
    cell = retainFace(f, preferred);
  }
  function position(t, notify = false) {
    const prev = opening;
    opening = Math.max(0, Math.min(1, t));
    if (opening === 0 || opening === 1) pivot = null;
    if (prev === 0 || prev === 1 || opening === 0 || opening === 1) refresh();
    else {
      transportUI();
      draw();
    }
    if (notify && (opening === 0 || opening === 1)) onEndpoint(opening);
  }
  function tick(now) {
    if (!travel) return;
    const t = Math.min(1, (now - travel.time) / travel.duration),
      end = travel.to;
    position(travel.from + (end - travel.from) * ease(t));
    if (t < 1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    travel = null;
    position(end, true);
  }
  function setDestination(to, instant = false) {
    if (twist && !instant) {
      afterTwist = to;
      return;
    }
    if (twist) finishTwist();
    stopPages();
    cancelTravel();
    destination = to;
    if (opening === 1 && to < 1) chooseFold();
    if (instant || opening === to) {
      position(to, false);
      return;
    }
    // Reduced-motion visits start at their requested endpoint. The transport
    // is explicit playback; the range also gives direct frame-by-frame control.
    travel = {
      from: opening,
      to,
      time: performance.now(),
      duration: Math.max(350, Math.abs(to - opening) * 6200),
    };
    transportUI();
    frame = requestAnimationFrame(tick);
  }
  $('takePlay').onclick = () => {
    if (travel) {
      cancelTravel();
      transportUI();
      return;
    }
    setDestination(opening === 1 ? 0 : opening === 0 ? 1 : destination);
  };
  $('takeReverse').onclick = () => setDestination(destination === 1 ? 0 : 1);
  $('unfold').oninput = (e) => {
    if (twist) finishTwist();
    stopPages();
    cancelTravel();
    const n = Number(e.target.value) / 1000;
    if (opening === 1 && n < 1) chooseFold();
    destination = n >= opening ? 1 : 0;
    position(n, true);
  };
  function nowCell() {
    const value = $('solariCell').value;
    return cellFrom(value);
  }
  function planeOptions() {
    const a = nowCell().axis,
      old = $('solariTurnPlane').value;
    const pairs = ['01', '02', '03', '12', '13', '23'].filter(
      (p) => !p.includes(String(a)),
    );
    $('solariTurnPlane').replaceChildren(
      ...pairs.map((p) => new Option(axes[p[0]] + axes[p[1]], p)),
    );
    if (pairs.includes(old)) $('solariTurnPlane').value = old;
  }
  const cellOptions = document.createElement('optgroup');
  cellOptions.label = 'Six faces of one cubic cell';
  for (let a = 3; a >= 0; a--)
    for (const s of [1, 0]) {
      const key = '' + a + s,
        label = axes[a] + (s ? ' +' : ' −');
      $('solariCell').add(new Option(label, key));
      cellOptions.append(new Option(label, 'c' + key));
    }
  $('solariLens').append(cellOptions);
  $('solariCell').value = '31';
  planeOptions();
  $('solariCell').onchange = planeOptions;
  function finishTwist() {
    if (!twist) return;
    cancelAnimationFrame(twist.frame);
    poses = turnSurfaces(poses, twist.move);
    twist = null;
    refresh();
    if (afterTwist !== null) {
      const to = afterTwist;
      afterTwist = null;
      setDestination(to);
    }
  }
  function turn(dir, undo = false) {
    if (twist || opening !== 1 || travel || (undo && !history.length)) return;
    const last = undo ? history.pop() : null;
    const move = undo
      ? { ...last, dir: -last.dir }
      : {
          ...nowCell(),
          plane: Array.from($('solariTurnPlane').value, Number),
          dir,
        };
    if (!undo) history.push(move);
    twist = { start: performance.now(), move, frame: 0 };
    refresh();
    if (reduced()) {
      finishTwist();
      return;
    }
    function advance(now) {
      if (now - twist.start >= 540) {
        finishTwist();
        return;
      }
      draw(now);
      twist.frame = requestAnimationFrame(advance);
    }
    twist.frame = requestAnimationFrame(advance);
  }
  $('solariCW').onclick = () => turn(1);
  $('solariCCW').onclick = () => turn(-1);
  $('solariUndo').onclick = () => turn(0, true);
  $('solariLens').onchange = (e) => {
    lens = e.target.value;
    if (
      opening === 0 &&
      lens.startsWith('c') &&
      poses.filter((f) => onCell(f, cell) && onCell(f, cellFrom(lens.slice(1))))
        .length !== 6
    )
      setDestination(1);
    refresh();
  };
  $('solariRotation').onchange = (e) =>
    aim({ ...camera, plane: Array.from(e.target.value, Number) });
  $('solariAngle').oninput = (e) => {
    stopOrbit();
    camera.plane = Array.from($('solariRotation').value, Number);
    camera.angle = (Number(e.target.value) * pi) / 180;
    $('solariDegrees').textContent = e.target.value + '°';
    draw();
  };
  function stopOrbit() {
    if (orbit) cancelAnimationFrame(orbit);
    orbit = null;
  }
  function aim(target) {
    stopOrbit();
    const from = { ...camera },
      t0 = performance.now(),
      changePlane = from.plane.join() !== target.plane.join();
    const arc = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
    function advance(now) {
      const t = reduced() ? 1 : Math.min(1, (now - t0) / 600),
        s = ease(t);
      camera.yaw = from.yaw + arc(from.yaw, target.yaw) * s;
      camera.pitch = from.pitch + (target.pitch - from.pitch) * s;
      camera.roll = from.roll + arc(from.roll, target.roll) * s;
      // Change rotation planes at their common zero angle.
      camera.plane = changePlane && t < 0.5 ? from.plane : target.plane;
      camera.angle = changePlane
        ? t < 0.5
          ? from.angle * (1 - ease(t * 2))
          : target.angle * ease(2 * t - 1)
        : from.angle + (target.angle - from.angle) * s;
      const degrees = Math.round((camera.angle * 360) / pi) / 2;
      $('solariAngle').value = degrees;
      $('solariDegrees').textContent = degrees + '°';
      draw();
      orbit = t < 1 ? requestAnimationFrame(advance) : null;
    }
    orbit = requestAnimationFrame(advance);
  }
  $('solariHome').onclick = () => {
    $('solariRotation').value = '03';
    aim(home());
  };
  function stepSize() {
    return opening === 0 ? 6 : 24;
  }
  $('solariPrev').onclick = () => {
    stopPages();
    start = Math.max(0, start - stepSize());
    refresh();
  };
  $('solariNext').onclick = () => {
    stopPages();
    if (start + stepSize() < length()) start += stepSize();
    refresh();
  };
  $('solariPage').onchange = (e) => {
    stopPages();
    start = Math.floor(Number(e.target.value) || 1) - 1;
    refresh();
  };
  $('solariPlay').onclick = () => {
    if (playTimer) {
      stopPages();
      return;
    }
    $('solariPlay').textContent = 'Pause text';
    $('solariPlay').setAttribute('aria-pressed', 'true');
    playTimer = setInterval(() => {
      start = start + stepSize() < length() ? start + stepSize() : 0;
      refresh();
    }, 1550);
  };
  $('faceOn').onclick = () => {
    // Determine this face's normal after the 4D projection and before the 3D orbit.
    const f = poses[selected],
      lensAngle = camera.angle * opening;
    const spatial = (p) => {
      const q = rotate(
        foldPoint(p, opening, foldWeights(cell, pivot, opening)),
        camera.plane,
        lensAngle,
      );
      return q.slice(0, 3).map((n) => (3 * n) / (3 - q[3]));
    };
    const o = spatial(f.c),
      u = spatial(f.c.map((n, i) => n + 0.2 * f.u[i])).map((n, i) => n - o[i]),
      v = spatial(f.c.map((n, i) => n + 0.2 * f.v[i])).map((n, i) => n - o[i]);
    const n = [
        v[1] * u[2] - v[2] * u[1],
        v[2] * u[0] - v[0] * u[2],
        v[0] * u[1] - v[1] * u[0],
      ],
      norm = Math.hypot(...n);
    if (norm > 1e-9) {
      const yaw = -Math.atan2(n[0], n[2]),
        pitch = Math.asin(n[1] / norm);
      const right = u[0] * Math.cos(yaw) + u[2] * Math.sin(yaw);
      const depth = -u[0] * Math.sin(yaw) + u[2] * Math.cos(yaw);
      const up = u[1] * Math.cos(pitch) - depth * Math.sin(pitch);
      aim({ ...camera, yaw, pitch, roll: Math.atan2(up, right) });
    }
  };
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    stopOrbit();
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw: camera.yaw,
      pitch: camera.pitch,
      moved: false,
    };
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    if (!drag.moved) stage.setPointerCapture(e.pointerId);
    drag.moved = true;
    camera.yaw = drag.yaw + dx * 0.008;
    camera.pitch = drag.pitch + dy * 0.008;
    draw();
  });
  for (const event of [
    'pointerup',
    'lostpointercapture',
    'pointercancel',
    'pointerleave',
  ])
    stage.addEventListener(event, (e) => {
      if (event !== 'pointerleave' || !stage.hasPointerCapture(e.pointerId))
        drag = null;
    });
  stage.addEventListener('keydown', (e) => {
    const delta = {
      ArrowLeft: [-0.12, 0],
      ArrowRight: [0.12, 0],
      ArrowUp: [0, -0.12],
      ArrowDown: [0, 0.12],
    }[e.key];
    if (delta) {
      e.preventDefault();
      stopOrbit();
      camera.yaw += delta[0];
      camera.pitch += delta[1];
      draw();
    }
    if (e.key === 'Home') {
      e.preventDefault();
      $('solariHome').click();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopPages();
      if (travel) {
        cancelTravel();
        transportUI();
      }
    }
  });
  new ResizeObserver(() => {
    if (!viewer.hidden && readings.length) draw();
  }).observe(stage);
  return {
    show(to, animate) {
      if (to !== null) setDestination(to, !animate);
      refresh();
    },
    hide() {
      afterTwist = null;
      stopPages();
      stopOrbit();
      cancelTravel();
      finishTwist();
    },
    setSource(next, reading) {
      if (next !== data || reading !== mode) {
        stopPages();
        start = 0;
      }
      data = next;
      mode = reading;
      refresh();
    },
  };
}
