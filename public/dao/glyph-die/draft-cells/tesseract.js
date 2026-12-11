import {
  axes,
  identity,
  twist,
  inCell,
  onSlice,
  rotate,
  arrangePage,
  recoverPage,
} from './solari-geometry.js';
import { explainByte } from './packet-reader.js';
import { paintScene } from './solari-scene.js';
import { makeFlap, inscription } from './station-flap.js';

const $ = (id) => document.getElementById(id);
const tau = Math.PI * 2;
const home = () => ({ yaw: -0.55, pitch: 0.17, angle: 0, plane: [0, 3] });
const frameBasis = () => [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
];
export function mountTesseract() {
  const stage = $('solariStage'),
    field = $('solariSeats'),
    register = $('solariRegister');
  let camera = home(),
    slots = identity(),
    frames = slots.map(frameBasis),
    history = [],
    motion = null,
    animation = 0;
  let data = null,
    mode = 'text',
    page = 0,
    selected = 0,
    slice = 'all',
    drag = null,
    playTimer = null;
  const inDocument = () => !$('solariViewer').hidden;
  const total = () =>
    mode === 'packet'
      ? (data?.packet.bytes.length ?? 0) * 8
      : (data?.glyphs.length ?? 0);
  const pages = () => Math.max(1, Math.ceil(total() / 16));
  const glyphAt = (i) =>
    i >= total()
      ? null
      : mode === 'text'
        ? data.glyphs[i]
        : String((data.packet.bytes[Math.floor(i / 8)] >> (7 - (i % 8))) & 1);
  const address = (v) =>
    axes
      .split('')
      .map((_, i) => (v >> i) & 1)
      .join('');
  const draw = () => {
    if (inDocument())
      paintScene($('solariCanvas'), mounted, {
        slots,
        frames,
        motion,
        slice,
        camera,
        selected,
      });
  };
  const makeBank = (target, isRegister) =>
    identity().map((i) => {
      const flap = makeFlap();
      flap.button.dataset.source = i;
      flap.button.addEventListener('click', () => pick(i));
      flap.button.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        const next = (i + (e.key === 'ArrowRight' ? 1 : 15)) % 16;
        pick(next);
        (isRegister ? bank : mounted)[next].button.focus();
      });
      target.append(flap.button);
      return flap;
    });
  const mounted = makeBank(field, false),
    bank = makeBank(register, true);
  function pick(i) {
    selected = i;
    if (!onSlice(slots[i], slice)) {
      slice = slice[0] === 'w' ? 'w' + (slots[i] >> 3) : 'f' + (slots[i] >> 2);
      $('solariLens').value = slice;
    }
    render();
  }
  function render() {
    if (!inDocument()) return;
    page = Math.max(0, Math.min(page, pages() - 1));
    const values = Array.from(
      { length: Math.min(16, total() - page * 16) },
      (_, i) => glyphAt(page * 16 + i),
    );
    const placed = arrangePage(values, slots);
    for (let i = 0; i < 16; i++) {
      const { value } = placed[slots[i]];
      const hint =
        (value === null ? 'Padding' : inscription(value)) +
        ' · source ' +
        i +
        ' · slot ' +
        address(slots[i]) +
        ' (XYZW)';
      for (const flap of [mounted[i], bank[i]]) {
        flap.set(value);
        flap.button.setAttribute('aria-label', hint);
        flap.button.title = hint;
        flap.button.setAttribute('aria-pressed', String(i === selected));
      }
    }
    const decoded = recoverPage(placed);
    const exact =
      decoded.length === values.length &&
      values.every((v, i) => v === decoded[i]);
    $('solariRecovered').textContent =
      mode === 'text'
        ? decoded.join('')
        : decoded.join('').replace(/(.{8})(?=.)/g, '$1 ');
    $('solariRecovered').dir = mode === 'text' ? 'auto' : 'ltr';
    $('solariCheck').textContent = exact
      ? 'Source order verified · ' +
        values.length +
        (mode === 'text' ? ' glyphs' : ' bits')
      : 'Register mismatch';
    $('solariPage').value = page + 1;
    $('solariPage').max = pages();
    $('solariPage').disabled = pages() === 1;
    $('solariCount').textContent = '/ ' + pages().toLocaleString();
    $('solariPrev').disabled = page === 0;
    $('solariNext').disabled = page + 1 === pages();
    $('solariPlay').disabled = pages() === 1;
    $('solariUndo').disabled = !history.length || Boolean(motion);
    $('solariCW').disabled = $('solariCCW').disabled = Boolean(motion);
    const v = values[selected] ?? null,
      absolute = page * 16 + selected;
    const entry =
      v === null
        ? 'Padding'
        : mode === 'text'
          ? 'Glyph ' + (absolute + 1) + ' · ' + inscription(v)
          : 'Byte ' +
            (Math.floor(absolute / 8) + 1) +
            ' · bit ' +
            ((absolute % 8) + 1) +
            ' = ' +
            v;
    $('solariReadout').textContent =
      entry +
      ' · slot ' +
      address(slots[selected]) +
      ' (XYZW)' +
      (mode === 'packet' && v !== null
        ? ' · ' + explainByte(data.packet, Math.floor(absolute / 8))
        : '');
    $('solariMoves').textContent =
      history.length + ' ' + (history.length === 1 ? 'turn' : 'turns');
    draw();
  }
  function setPlaneChoices() {
    const axis = Number($('solariCell').value[0]),
      saved = $('solariTurnPlane').value;
    const pairs = ['01', '02', '03', '12', '13', '23'].filter(
      (pair) => !pair.includes(String(axis)),
    );
    $('solariTurnPlane').replaceChildren(
      ...pairs.map((p) => new Option(axes[p[0]] + axes[p[1]], p)),
    );
    if (pairs.includes(saved)) $('solariTurnPlane').value = saved;
  }
  for (let a = 0; a < 4; a++)
    for (let bit = 0; bit < 2; bit++)
      $('solariCell').add(new Option(axes[a] + ' = ' + bit, '' + a + bit));
  $('solariCell').value = '31';
  setPlaneChoices();
  $('solariCell').onchange = setPlaneChoices;
  function finishMove() {
    if (!motion) return;
    const { before, move } = motion;
    for (let i = 0; i < 16; i++)
      if (inCell(before[i], move))
        frames[i] = frames[i].map((basis) =>
          rotate(basis, move.plane, (move.dir * tau) / 4).map(Math.round),
        );
    motion = null;
    // Follow the selected flap when a turn carries it across the active slice.
    pick(selected);
  }
  function turn(dir, undo = false) {
    if (motion || (!history.length && undo)) return;
    const cell = $('solariCell').value;
    let move = {
      axis: Number(cell[0]),
      side: Number(cell[1]),
      plane: Array.from($('solariTurnPlane').value, Number),
      dir,
    };
    if (undo) {
      const last = history.pop();
      move = { ...last, dir: -last.dir };
    } else history.push(move);
    const before = slots;
    slots = twist(slots, move);
    motion = { before, move, angle: 0 };
    render();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishMove();
      return;
    }
    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / 480);
      motion.angle = ((move.dir * tau) / 4) * t * t * (3 - 2 * t);
      draw();
      if (t < 1) animation = requestAnimationFrame(step);
      else finishMove();
    }
    animation = requestAnimationFrame(step);
  }
  $('solariCW').onclick = () => turn(1);
  $('solariCCW').onclick = () => turn(-1);
  $('solariUndo').onclick = () => turn(0, true);
  $('solariLens').onchange = (e) => {
    slice = e.target.value;
    if (!onSlice(slots[selected], slice))
      selected = slots.findIndex((v) => onSlice(v, slice));
    render();
  };
  $('solariRotation').onchange = (e) => {
    camera.plane = Array.from(e.target.value, Number);
    draw();
  };
  $('solariAngle').oninput = (e) => {
    camera.angle = (Number(e.target.value) * tau) / 360;
    $('solariDegrees').textContent = e.target.value + '°';
    draw();
  };
  $('solariHome').onclick = () => {
    camera = home();
    $('solariRotation').value = '03';
    $('solariAngle').value = 0;
    $('solariDegrees').textContent = '0°';
    draw();
  };
  $('solariPrev').onclick = () => {
    page--;
    render();
  };
  $('solariNext').onclick = () => {
    page++;
    render();
  };
  $('solariPage').onchange = (e) => {
    page = Math.floor(Number(e.target.value) || 1) - 1;
    render();
  };
  function stopPlay() {
    clearInterval(playTimer);
    playTimer = null;
    $('solariPlay').textContent = 'Play pages';
    $('solariPlay').setAttribute('aria-pressed', 'false');
  }
  $('solariPlay').onclick = () => {
    if (playTimer) {
      stopPlay();
      return;
    }
    $('solariPlay').textContent = 'Pause';
    $('solariPlay').setAttribute('aria-pressed', 'true');
    playTimer = setInterval(() => {
      page = (page + 1) % pages();
      render();
    }, 1400);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPlay();
  });
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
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
    if (!drag || drag.id !== e.pointerId) return;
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
    'pointercancel',
    'lostpointercapture',
    'pointerleave',
  ])
    stage.addEventListener(event, (e) => {
      if (event === 'pointerleave' && stage.hasPointerCapture(e.pointerId))
        return;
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
      camera.yaw += delta[0];
      camera.pitch += delta[1];
      draw();
    }
    if (e.key === 'Home') {
      e.preventDefault();
      $('solariHome').click();
    }
  });
  new ResizeObserver(draw).observe(stage);
  return {
    show: render,
    hide() {
      stopPlay();
      cancelAnimationFrame(animation);
      finishMove();
    },
    setSource(next, reading) {
      if (data !== next || mode !== reading) {
        page = 0;
        stopPlay();
      }
      data = next;
      mode = reading;
      render();
    },
  };
}
