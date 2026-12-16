// Unified Glyph Die & 4D Solari Hypercube Compression Board controller.
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const svg = (name, attrs = {}) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    return node;
  };
  const vertices = Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].map(axis => (i >> axis) & 1));
  const edges = [];
  for (let i = 0; i < 16; i++) {
    for (let axis = 0; axis < 4; axis++) {
      if (vertices[i][axis] === 0) edges.push([i, i + (1 << axis), axis]);
    }
  }
  const nf = new Intl.NumberFormat();
  const records = Array.isArray(globalThis.CUBE_CORPUS) ? globalThis.CUBE_CORPUS : [];
  const queryParams = new URLSearchParams(location.search);
  const glyphDie = globalThis.mountGlyphDie();
  const glyphView = 5;

  const initialViewParam = queryParams.get('view');
  const startInSolari =
    initialViewParam === 'solari' ||
    ((queryParams.get('example') === 'fold' || queryParams.has('record')) && initialViewParam !== 'glyphs');

  const st = {
    view: startInSolari ? 4 : glyphView,
    slice: 0,
    angle: 0,
    yaw: -0.54,
    pitch: 0.2,
    packet: null,
    page: 0,
    bit: 0,
    timer: null,
    encodeTimer: null,
    recordId: null,
    limit: 28,
    throw: 0,
    slots: vertices.map((_, i) => i),
    moves: [],
    animation: null,
    frame: null,
  };

  const flaps = [];
  let lastDrawingSize = '';
  let stageWidth = 0;
  let stageHeight = 0;
  let foldSource = null;
  let displayedText = '';
  let encodedText = '';
  let sourceRevision = 0;
  let dragging = null;

  const pages = () => (st.packet ? Math.ceil(st.packet.bytes.length / 2) : 0);
  const bitAt = i => {
    const k = 16 * st.page + i;
    if (!st.packet || k >= st.packet.bytes.length * 8) return null;
    return (st.packet.bytes[Math.floor(k / 8)] >> (7 - (k % 8))) & 1;
  };
  function sliceFor(i) {
    return st.view === 2 ? i >> 2 : i >> 3;
  }
  function isVisible(i) {
    return st.view === 4 || sliceFor(i) === st.slice;
  }
  function setBit(i) {
    st.bit = i;
    if (st.view === 1 && bitAt(i) !== null && (st.throw >= 4) !== (i >= 8)) st.throw = i >= 8 ? 4 : 0;
    if (st.view === 2 || st.view === 3) {
      st.slice = sliceFor(st.slots[i]);
      setLayerControl();
      el('slice').value = String(st.slice);
    }
    renderPage();
  }

  function initFlaps() {
    for (let i = 0; i < 16; i++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'flap';
      button.dataset.vertex = String(i);
      button.append(document.createElement('span'));
      button.addEventListener('click', () => setBit(i));
      button.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const j = (16 + i + (e.key === 'ArrowRight' ? 1 : -1)) % 16;
        setBit(j);
        flaps[j].focus();
      });
      el('flaps').append(button);
      flaps.push(button);
    }
  }

  function project([x, y, z, w], view = st.view, angle = st.angle, yaw = st.yaw, pitch = st.pitch) {
    if (view === 2) return { x, y: -y, depth: 0 };
    let px = x, py = y, pz = z;
    if (view === 4) {
      const a = (angle * Math.PI) / 180;
      const rx = x * Math.cos(a) - w * Math.sin(a);
      const rw = x * Math.sin(a) + w * Math.cos(a);
      const perspective = 3 / (3 - rw);
      px = rx * perspective;
      py = y * perspective;
      pz = z * perspective;
    }
    const u = px * Math.cos(yaw) + pz * Math.sin(yaw);
    const v = -px * Math.sin(yaw) + pz * Math.cos(yaw);
    return {
      x: u,
      y: -(py * Math.cos(pitch) - v * Math.sin(pitch)),
      depth: py * Math.sin(pitch) + v * Math.cos(pitch),
    };
  }

  const pipLayouts = [
    [[0, 0]],
    [[-1, -1], [1, 1]],
    [[-1, -1], [0, 0], [1, 1]],
    [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]],
  ];

  function renderDie(target) {
    const total = st.packet?.bytes.length || 0;
    const byteIndex = st.page * 2 + Math.floor(st.throw / 4);
    const place = st.throw % 4;
    const value = st.packet?.bytes[byteIndex];
    const square = Math.max(80, Math.min(stageWidth - 96, stageHeight - 92));
    const scene = document.createDocumentFragment();
    scene.append(
      svg('rect', {
        x: (stageWidth - square) / 2,
        y: (stageHeight - square) / 2,
        width: square,
        height: square,
        rx: square * 0.12,
        class: 'throw-die',
      }),
    );
    if (value !== undefined) {
      const digit = Math.floor(value / (6 ** (3 - place))) % 6;
      for (const [x, y] of pipLayouts[digit]) {
        scene.append(
          svg('circle', {
            class: 'throw-pip',
            cx: stageWidth / 2 + x * square * 0.246,
            cy: stageHeight / 2 + y * square * 0.246,
            r: square * 0.083,
          }),
        );
      }
      el('stageHint').textContent =
        'Byte ' + nf.format(byteIndex + 1) + ' / ' + nf.format(total) + ' · ' +
        value.toString(16).padStart(2, '0').toUpperCase() + ' hex';
      el('dieLegend').textContent = 'Digit ' + digit + ' → ' + (digit + 1) + (digit === 0 ? ' pip' : ' pips');
      el('throwState').value = 'Throw ' + (place + 1) + ' / 4';
    } else {
      el('stageHint').textContent = 'No packet';
      el('throwState').value = '—';
      el('dieLegend').textContent = '';
    }
    const cursor = 8 * st.page + st.throw;
    el('prevThrow').disabled = !total || cursor === 0;
    el('nextThrow').disabled = !total || cursor + 1 >= total * 4;
    const text =
      value !== undefined
        ? 'Die · byte ' + (byteIndex + 1) + ', throw ' + (place + 1) + ', ' +
          pipLayouts[Math.floor(value / (6 ** (3 - place))) % 6].length + ' pips'
        : 'Die · no packet';
    el('stage').setAttribute('aria-label', text + '. Use left and right arrows to step between throws.');
    target.replaceChildren(scene);
  }

  function advanceThrow(delta) {
    const total = st.packet?.bytes.length || 0;
    if (!total) return;
    const cursor = Math.min(total * 4 - 1, Math.max(0, 8 * st.page + st.throw + delta));
    st.page = Math.floor(cursor / 8);
    st.throw = cursor % 8;
    st.bit = Math.floor(st.throw / 4) * 8 + (st.bit % 8);
    renderPage();
  }

  function draw() {
    if (st.view === glyphView) return;
    const target = el('drawing');
    const rect = target.getBoundingClientRect();
    stageWidth = Math.round(rect.width) || 650;
    stageHeight = Math.round(rect.height) || 330;
    const size = stageWidth + ' ' + stageHeight;
    if (size !== lastDrawingSize) {
      target.setAttribute('viewBox', '0 0 ' + size);
      lastDrawingSize = size;
    }
    if (st.view === 1) {
      renderDie(target);
      return;
    }
    const visible = vertices.map((_, i) => i).filter(isVisible);
    const atSlot = slot => vertices[slot].map(v => 2 * v - 1);
    const points = new Map(visible.map(i => [i, project(atSlot(i))]));
    const movingPoints = new Map();
    if (st.animation) {
      const { before, side, dir, start } = st.animation;
      const elapsed = Math.min(1, (performance.now() - start) / 320);
      const angle = ((dir * Math.PI) / 2) * elapsed * elapsed * (3 - 2 * elapsed);
      for (let i = 0; i < 16; i++) {
        const slot = before[i];
        if (vertices[slot][3] !== side || !isVisible(slot)) continue;
        const [x, y, z, w] = atSlot(slot);
        movingPoints.set(
          i,
          project([x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle), z, w]),
        );
      }
      if (elapsed >= 1) st.animation = null;
    }
    const projected = [...points.values()];
    const xmin = Math.min(...projected.map(p => p.x));
    const xmax = Math.max(...projected.map(p => p.x));
    const ymin = Math.min(...projected.map(p => p.y));
    const ymax = Math.max(...projected.map(p => p.y));
    const scale = Math.min(
      (stageWidth - 90) / Math.max(xmax - xmin, 0.01),
      (stageHeight - 84) / Math.max(ymax - ymin, 0.01),
    );
    for (const p of [...projected, ...movingPoints.values()]) {
      p.x = stageWidth / 2 + (p.x - (xmin + xmax) / 2) * scale;
      p.y = stageHeight / 2 + (p.y - (ymin + ymax) / 2) * scale;
    }
    const scene = document.createDocumentFragment();
    if (st.view === 2) {
      const pts = [0, 1, 3, 2].map(i => points.get((st.slice << 2) + i));
      const pad = 19;
      scene.append(
        svg('rect', {
          class: 'die-plate',
          x: pts[0].x - pad,
          y: pts[3].y - pad,
          width: pts[1].x - pts[0].x + 2 * pad,
          height: pts[0].y - pts[3].y + 2 * pad,
          rx: 16,
        }),
      );
    }
    for (const [a, b, axis] of edges) {
      if (!points.has(a) || !points.has(b)) continue;
      const p = points.get(a), q = points.get(b);
      scene.append(
        svg('line', {
          x1: p.x,
          y1: p.y,
          x2: q.x,
          y2: q.y,
          class: axis === 3 ? 'edge w-edge' : 'edge',
          'data-from': a,
          'data-to': b,
        }),
      );
    }
    const slotOf = st.slots;
    const sources = slotOf.map((_, i) => i).filter(i => points.has(slotOf[i]));
    const projectSource = i => movingPoints.get(i) || points.get(slotOf[i]);
    sources.sort((a, b) => projectSource(a).depth - projectSource(b).depth);
    const bitPos = sources.indexOf(st.bit);
    if (bitPos >= 0) {
      sources.splice(bitPos, 1);
      sources.push(st.bit);
    }
    for (const i of sources) {
      const p = projectSource(i);
      const b = bitAt(i);
      const width = st.view === 2 ? 34 : stageWidth < 395 ? 17 : 21;
      const height = width + 2;
      const group = svg('g', {
        transform: 'translate(' + p.x + ' ' + p.y + ')',
        'data-vertex': i,
        'data-slot': slotOf[i],
        class: 'node' + (b === 1 ? ' on' : b === null ? ' pad' : '') + (i === st.bit ? ' selected' : ''),
      });
      const title = svg('title');
      title.textContent =
        'Source ' + i + ' · slot ' + slotOf[i] + ' · (' + vertices[slotOf[i]].join(',') + ') · ' +
        (b === null ? 'padding' : 'bit ' + b);
      const tile = svg('rect', { class: 'tile', x: -width / 2, y: -height / 2, width, height, rx: 2 });
      const ring = svg('rect', {
        class: 'node-ring',
        x: -width / 2 - 2.5,
        y: -height / 2 - 2.5,
        width: width + 5,
        height: height + 5,
        rx: 3,
      });
      const digit = svg('text', { x: 0, y: 0, 'text-anchor': 'middle', dy: '.35em' });
      digit.textContent = b === null ? '·' : String(b);
      if (st.view === 2) {
        const dotNode = svg('circle', { r: 11, class: 'die-pip' });
        const halo = svg('circle', { r: 15, class: 'node-ring' });
        group.append(title, halo, dotNode);
        if (b === null) group.append(digit);
      } else {
        group.append(
          title,
          ring,
          tile,
          digit,
          svg('line', { x1: -width / 2 + 1, x2: width / 2 - 1, y1: 0.5, y2: 0.5 }),
        );
      }
      scene.append(group);
    }
    target.replaceChildren(scene);
    if (st.animation && st.frame === null) {
      st.frame = requestAnimationFrame(() => {
        st.frame = null;
        draw();
      });
    }
  }

  function renderPage() {
    if (st.view === glyphView) return;
    const count = pages();
    for (let i = 0; i < 16; i++) {
      const button = flaps[i];
      const b = bitAt(i);
      const printed = b === null ? '·' : String(b);
      const changed = button.firstChild.textContent !== printed;
      button.classList.toggle('on', b === 1);
      button.classList.toggle('padding', b === null);
      button.classList.remove('flip');
      if (changed) {
        const span = document.createElement('span');
        span.textContent = printed;
        button.replaceChildren(span);
        button.classList.add('flip');
      }
      button.setAttribute('aria-pressed', String(i === st.bit));
      button.setAttribute('aria-label', 'Vertex ' + i + ', ' + (b === null ? 'padding' : 'bit ' + b));
    }
    el('address').textContent =
      'v' + String(st.bit).padStart(2, '0') + ' → slot ' + st.slots[st.bit] +
      ' (' + vertices[st.slots[st.bit]].join(',') + ')';
    const selected = bitAt(st.bit);
    const firstBit = 16 * st.page;
    el('bitValue').textContent = !count
      ? 'No packet'
      : selected === null
        ? 'Display padding'
        : 'Bit ' + nf.format(firstBit + st.bit) + ' = ' + selected;
    el('pageRange').textContent = count
      ? 'bits ' + nf.format(firstBit) + '–' + nf.format(Math.min(firstBit + 15, st.packet.bytes.length * 8 - 1))
      : '—';
    el('pageCount').textContent = count ? nf.format(st.page + 1) + ' / ' + nf.format(count) : '—';
    el('pageSlider').max = String(Math.max(count, 1));
    el('pageSlider').value = String(st.page + 1);
    el('pageSlider').disabled = count < 2;
    el('play').disabled = st.view === 1 ? !st.packet?.bytes.length : count < 2;
    el('prev').disabled = st.page === 0;
    el('next').disabled = st.page + 1 >= count;
    draw();
  }

  function updateView() {
    for (const button of el('viewButtons').children) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.view) === st.view));
    }
    const showingGlyphs = st.view === glyphView;
    el('glyphViewer').hidden = !showingGlyphs;
    el('packetViewer').hidden = showingGlyphs;
    el('packetCaption').hidden = showingGlyphs;
    globalThis.dispatchEvent(new CustomEvent('dao-board-viewchange', {
      detail: { mode: showingGlyphs ? 'glyphs' : 'solari', view: st.view },
    }));
    if (showingGlyphs) {
      glyphDie.show();
      return;
    }
    const viewText = {
      1: ['Die · single face', 'Base 6 / four throws per byte'],
      2: ['Square face', '4 vertices / 4 edges'],
      3: ['Cube slice', '8 vertices / 12 edges'],
      4: ['Solari 4D Tesseract', '16 vertices / 32 edges'],
    }[st.view];
    el('viewName').textContent = viewText[0];
    el('viewCounts').textContent = viewText[1];
    setLayerControl();
    el('angleRow').hidden = st.view !== 4;
    el('sliceRow').hidden = st.view !== 2 && st.view !== 3;
    el('throwRow').hidden = st.view !== 1;
    el('moveTools').hidden = st.view === 1;
    el('dieLegend').hidden = st.view !== 1;
    el('stage').setAttribute(
      'aria-label',
      st.view === 2
        ? 'XY face of selected coordinate slice.'
        : 'Cube projection. Use arrow keys to orbit and Home to reset.',
    );
    el('resetView').hidden = st.view < 3;
    el('axisLegend').hidden = st.view !== 4;
    el('stageHint').textContent =
      st.view === 2 ? 'XY face · filled 1 / hollow 0' : 'Drag or use arrow keys to orbit';
    el('angle').value = String(st.angle);
    el('angleValue').value = st.angle + '°';
    if (st.view === 2 || st.view === 3) {
      const slices = st.view === 2 ? 4 : 2;
      el('slice').replaceChildren(
        ...Array.from(
          { length: slices },
          (_, i) => new Option(st.view === 2 ? 'z=' + (i & 1) + ' · w=' + (i >> 1) : 'w=' + i, String(i)),
        ),
      );
      el('slice').value = String(st.slice);
    }
    draw();
  }

  function setLayerControl() {
    const side = el('turnSide');
    if (st.view !== 4) side.value = String(st.view === 2 ? st.slice >> 1 : st.slice);
    side.disabled = st.view !== 4;
  }

  function applyMove(side, dir) {
    stop();
    const before = st.slots;
    st.slots = before.map(slot => globalThis.CubeCodec.turnVertex(slot, 3, side, 0, 1, dir));
    st.animation = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? null
      : { before, side, dir, start: performance.now() };
    const home = st.slots.every((slot, i) => slot === i);
    const count = st.moves.length;
    el('turnCount').value = home ? 'Home (exact packet preserved)' : nf.format(count) + (count === 1 ? ' W-turn' : ' W-turns');
    el('undoTurn').disabled = !count;
    renderPage();
  }

  function stop() {
    clearInterval(st.timer);
    st.timer = null;
    el('play').firstElementChild.textContent = '▶';
    el('playLabel').textContent = 'Play';
    el('play').setAttribute('aria-label', 'Play pages');
  }

  function go(page) {
    st.page = Math.max(0, Math.min(Math.max(0, pages() - 1), page));
    if (st.view === 1) {
      st.throw = Math.min(st.throw, Math.max(0, 4 * ((st.packet?.bytes.length || 0) - 2 * st.page) - 1));
      st.bit = Math.floor(st.throw / 4) * 8 + (st.bit % 8);
    }
    renderPage();
  }

  function paintSourceGraph(info, bits, t) {
    const graph = el('sourceGraph');
    const w = Math.max(180, Math.round(graph.getBoundingClientRect().width) || 260);
    const h = 178;
    graph.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    if (!info) {
      const note = svg('text', { x: w / 2, y: h / 2, 'text-anchor': 'middle', class: 'fold-message' });
      note.textContent = bits.length ? '8 literal bits' : 'Empty source';
      graph.replaceChildren(note);
      return;
    }
    const original = vertices.map(v => v.map(c => 2 * c - 1));
    const toPlane = coords => project(coords, 4, 0, -0.54, 0.2);
    const extents = original.map(toPlane);
    const xmax = Math.max(...extents.map(p => Math.abs(p.x)));
    const ymax = Math.max(...extents.map(p => Math.abs(p.y)));
    const fit = Math.min((w - 35) / (2 * xmax), (h - 30) / (2 * ymax));
    const pts = original.map(coords => {
      const p = toPlane(coords.map((v, a) => (info.mask & (1 << a) ? v * (1 - t) - t : v)));
      return { x: w / 2 + p.x * fit, y: h / 2 + p.y * fit };
    });
    const fragment = document.createDocumentFragment();
    for (const [i, j, a] of edges) {
      fragment.append(
        svg('line', {
          x1: pts[i].x,
          y1: pts[i].y,
          x2: pts[j].x,
          y2: pts[j].y,
          class: info.mask & (1 << a) ? 'folding-edge' : 'retained-edge',
        }),
      );
    }
    const addresses = [...vertices.keys()].sort(
      (a, b) => Number(info.vertices.includes(a)) - Number(info.vertices.includes(b)),
    );
    for (const i of addresses) {
      const representative = i & ~info.mask;
      const group = svg('g', {
        transform: 'translate(' + pts[i].x + ' ' + pts[i].y + ')',
        'data-source-vertex': i,
        'data-representative': representative,
        'data-source-bit': bits[i],
        class: (bits[i] ? 'one' : 'zero') + (representative === i ? ' representative' : ''),
      });
      const title = svg('title');
      title.textContent = 'v' + i + ' → v' + representative + ' = ' + bits[i];
      const digit = svg('text', { 'text-anchor': 'middle', dy: '.34em' });
      digit.textContent = String(bits[i]);
      group.append(title, svg('circle', { r: 6.4 }), digit);
      fragment.append(group);
    }
    graph.replaceChildren(fragment);
  }

  function renderSourceFold() {
    if (!el('foldInspect').open) return;
    if (!foldSource) {
      foldSource = st.packet ? globalThis.CubeCodec.decodeBytes(st.packet.bytes) : new Uint8Array();
    }
    const count = Math.ceil(foldSource.length / 2);
    const page = Math.max(1, Math.min(count, Math.trunc(Number(el('sourcePage').value) || 1)));
    const field = el('sourcePage');
    field.max = String(Math.max(1, count));
    field.value = count ? String(page) : '';
    field.disabled = count < 2;
    el('sourcePageTotal').textContent = '/ ' + nf.format(count);
    const pair = foldSource.subarray((page - 1) * 2, page * 2);
    const bits = Array.from(pair, b => b.toString(2).padStart(8, '0'))
      .join('')
      .split('')
      .map(Number);
    const info = pair.length === 2 ? globalThis.CubeFold.inspect(pair[0] * 256 + pair[1]) : null;
    const groupBits = arr => (arr.join('').match(/.{1,8}/g) || []).join(' ');
    el('sourceHex').textContent = pair.length
      ? Array.from(pair, b => b.toString(16).padStart(2, '0')).join(' ') + ' hex'
      : '';
    el('sourceBits').textContent = groupBits(bits) || '—';
    el('sourceMask').textContent = info ? info.mask.toString(2).padStart(4, '0') : '—';
    el('sourceAxes').textContent = info
      ? ['X', 'Y', 'Z', 'W'].filter((_, a) => info.mask & (1 << a)).join(', ') || 'None'
      : '—';
    el('sourceReps').textContent = info
      ? info.vertices.map((v, i) => 'v' + v + '=' + info.labels[i]).join('  ')
      : '—';
    const labels = info ? new Map(info.vertices.map((v, i) => [v, info.labels[i]])) : null;
    const recovered = info ? bits.map((_, i) => labels.get(i & ~info.mask)) : bits;
    el('sourceRecovery').textContent = groupBits(recovered) || '—';
    el('foldProgress').disabled = !info?.mask;
    const t = info?.mask ? Number(el('foldProgress').value) / 100 : 0;
    el('foldPercent').value = Math.round(t * 100) + '%';
    if (info) {
      el('foldCost').textContent =
        'Q4 codeword: 4 mask bits + ' + info.labels.length + ' representative bit' +
        (info.labels.length === 1 ? '' : 's') + ' = ' + (4 + info.labels.length) +
        ' bits before framing and final byte padding.';
    } else {
      el('foldCost').textContent = pair.length
        ? 'Odd final source byte. All eight bits are stored literally.'
        : 'The empty source has no pages to fold.';
    }
    paintSourceGraph(info, bits, t);
  }

  function showMeasure(packet) {
    const sourceBytes = packet?.rawBytes;
    const stored = packet?.bytes.length;
    el('sourceBytes').textContent = packet ? nf.format(sourceBytes) : '—';
    el('packetBytes').textContent = packet ? nf.format(stored) : '—';
    el('codecName').textContent = packet ? packet.mode : '—';
    const candidates = packet?.candidateBytes;
    el('candidateSizes').replaceChildren();
    for (const [key, label] of [
      ['literal', 'Literal'],
      ['frozen', 'Frozen phrases'],
      ['copy', 'Back-reference'],
      ['fold', 'Q4 fold'],
    ]) {
      if (!candidates || !Number.isFinite(candidates[key])) continue;
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = nf.format(candidates[key]) + ' B';
      row.append(dt, dd);
      el('candidateSizes').append(row);
    }
    if (!packet) {
      el('delta').textContent = '—';
    } else {
      const diff = stored - sourceBytes;
      const percent = sourceBytes
        ? ' (' + (diff > 0 ? '+' : '') + ((100 * diff) / sourceBytes).toFixed(1) + '%)'
        : '';
      el('delta').textContent = (diff > 0 ? '+' : '') + nf.format(diff) + ' B' + percent;
    }
  }

  function encodeText(input = el('source').value, imported = null) {
    clearTimeout(st.encodeTimer);
    stop();
    if (imported) {
      el('importMode').hidden = false;
      el('encodingChoice').value = 'imported';
    } else {
      if (el('encodingChoice').value === 'imported') el('encodingChoice').value = 'auto';
      el('importMode').hidden = true;
    }
    let status;
    try {
      if (!globalThis.CubeCodec) throw new Error('The local codec is unavailable.');
      const packet =
        imported ||
        globalThis.CubeCodec.encode(input, el('encodingChoice').value === 'fold' ? 'fold' : undefined);
      if (
        !(packet.bytes instanceof Uint8Array) ||
        !Number.isSafeInteger(packet.rawBytes) ||
        packet.rawBytes < 0
      ) {
        throw new Error('Invalid packet metadata.');
      }
      const decoded = globalThis.CubeCodec.decode(packet.bytes);
      if (decoded !== input) {
        throw new Error('The decoded text differs from the input.');
      }
      st.packet = packet;
      encodedText = input;
      displayedText = el('source').value;
      status = `Verified round-trip decode (${nf.format(packet.rawBytes)} B → ${nf.format(packet.bytes.length)} B · ${packet.mode})`;
    } catch (err) {
      st.packet = null;
      displayedText = el('source').value;
      status = err.message || 'Encoding failed.';
    }
    st.page = 0;
    st.throw = 0;
    el('verification').classList.toggle('error', !st.packet);
    el('verification').textContent = status;
    glyphDie.setText(input, st.packet?.bytes);
    foldSource = null;
    el('sourcePage').value = '1';
    el('foldProgress').value = '0';
    renderSourceFold();
    showMeasure(st.packet);
    renderPage();
  }

  function setTab(tab) {
    const text = tab === 'text';
    el('textPane').hidden = !text;
    el('corpusPane').hidden = text;
    el('textTab').setAttribute('aria-pressed', String(text));
    el('corpusTab').setAttribute('aria-pressed', String(!text));
  }

  function clearExample() {
    el('foldExample').textContent = 'UU33ff00';
  }

  function startSourceChange() {
    sourceRevision++;
    clearTimeout(st.encodeTimer);
    el('archiveLoad').textContent = '';
    return sourceRevision;
  }

  async function selectRecord(r) {
    const revision = startSourceChange();
    stop();
    clearExample();
    st.recordId = r.id;
    const kind = el('recordPayload').value;
    el('recordInfo').hidden = false;
    const recordUrl = new URL(location.href);
    recordUrl.search = '';
    recordUrl.hash = '';
    recordUrl.searchParams.set('view', st.view === glyphView ? 'glyphs' : 'solari');
    recordUrl.searchParams.set('record', r.id);
    if (kind !== 'title') recordUrl.searchParams.set('payload', kind === 'archive' ? 'archive' : 'rule');
    el('recordLink').href = recordUrl.href;
    el('archiveEvidence').hidden = !(r.catalog || r.evidence || r.source);
    el('archivePointer').textContent = r.catalog || '';
    el('archiveExcerpt').textContent = r.evidence || '';
    const archiveSource = el('archiveSource');
    archiveSource.textContent = r.source || '';
    if (typeof r.source === 'string' && /^https?:\/\//i.test(r.source)) {
      try {
        const url = new URL(r.source);
        const link = document.createElement('a');
        link.href = url.href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Open archive source ↗';
        archiveSource.replaceChildren(link);
      } catch {
        /* Keep raw source string */
      }
    }
    el('recordTitle').textContent = r.title;
    el('recordMeta').textContent = [r.id, r.section, r.kind, r.status, r.rule].filter(Boolean).join(' · ');
    el('recordNote').textContent = r.note || '';
    el('recordSecondary').textContent = r.secondary ? 'Additional test · ' + r.secondary : '';
    el('recordResidual').textContent = r.residual ? 'Still external or open · ' + r.residual : '';
    renderResults();
    let payload;
    if (kind === 'archive') {
      el('archiveLoad').textContent = 'Loading canonical archive JSON…';
      try {
        payload = await globalThis.CubeArchive.record(r.id);
        if (revision !== sourceRevision) return;
        if (typeof payload !== 'string') throw new Error('The archive returned an invalid record.');
        if (
          Number.isSafeInteger(r.canonicalBytes) &&
          new TextEncoder().encode(payload).length !== r.canonicalBytes
        ) {
          throw new Error('The archive byte count differs from this edition.');
        }
      } catch (error) {
        if (revision === sourceRevision) {
          el('archiveLoad').textContent = 'Could not load the original record. ' + (error.message || '');
        }
        return;
      }
      el('archiveLoad').textContent =
        'Original JSON loaded' +
        (Number.isSafeInteger(r.canonicalBytes) ? ' · ' + nf.format(r.canonicalBytes) + ' source bytes.' : '.');
    } else {
      payload = kind === 'record' ? JSON.stringify(r, null, 2) : r.title;
    }
    el('source').value = payload;
    encodeText(payload);
  }

  const norm = value => String(value ?? '').normalize('NFKC').toLowerCase();
  const searchRows = records.map(r => [r, norm([r.id, r.title, r.rule, r.kind, r.status].join(' '))]);

  function renderResults() {
    const q = norm(el('query').value).trim();
    const filter = el('statusFilter').value;
    const hits = searchRows.filter(([r, key]) => (!filter || r.status === filter) && key.includes(q));
    if (q) {
      const rank = ([r]) => {
        const title = norm(r.title);
        if (title === q || norm(r.id) === q) return 0;
        if (title.startsWith(q)) return 1;
        return title.includes(q) ? 2 : 3;
      };
      hits.sort((a, b) => rank(a) - rank(b));
    }
    el('resultCount').textContent = nf.format(hits.length) + (hits.length === 1 ? ' record' : ' records');
    const list = document.createDocumentFragment();
    for (const [r] of hits.slice(0, st.limit)) {
      const b = document.createElement('button');
      b.className = 'result';
      b.type = 'button';
      b.setAttribute('aria-pressed', String(r.id === st.recordId));
      b.textContent = r.title;
      b.title = [r.section, r.kind, r.id].filter(Boolean).join(' · ');
      b.addEventListener('click', () => selectRecord(r));
      list.append(b);
    }
    el('results').replaceChildren(list);
    el('more').hidden = hits.length <= st.limit;
  }

  function loadFoldPreset(presetText) {
    startSourceChange();
    st.recordId = null;
    el('recordInfo').hidden = true;
    setTab('text');
    el('source').value = presetText;
    el('encodingChoice').value = 'fold';
    encodeText(presetText);
    el('foldInspect').open = true;
    el('foldProgress').value = '65';
    renderSourceFold();
  }

  function bind() {
    el('foldInspect').addEventListener('toggle', renderSourceFold);
    el('sourcePage').addEventListener('change', () => {
      el('foldProgress').value = '0';
      renderSourceFold();
    });
    el('foldProgress').addEventListener('input', renderSourceFold);
    window.addEventListener('resize', renderSourceFold);
    el('turnLayer').addEventListener('click', () => {
      const side = Number(el('turnSide').value);
      st.moves.push(side);
      applyMove(side, 1);
    });
    el('undoTurn').addEventListener('click', () => {
      if (st.moves.length) applyMove(st.moves.pop(), -1);
    });
    el('viewButtons').addEventListener('click', e => {
      const button = e.target.closest('[data-view]');
      if (!button) return;
      stop();
      st.view = Number(button.dataset.view);
      if (st.view === 1) st.throw = st.bit >= 8 && bitAt(st.bit) !== null ? 4 : 0;
      st.slice = sliceFor(st.slots[st.bit]);
      updateView();
      renderPage();
    });
    el('slice').addEventListener('change', () => {
      const pick = Number(el('slice').value);
      const pos = st.slots[st.bit];
      setBit(st.slots.indexOf(st.view === 2 ? (pick << 2) | (pos & 3) : (pick << 3) | (pos & 7)));
    });
    el('angle').addEventListener('input', () => {
      st.angle = Number(el('angle').value);
      el('angleValue').value = st.angle + '°';
      draw();
    });
    el('resetView').addEventListener('click', () => {
      st.angle = 0;
      st.yaw = -0.54;
      st.pitch = 0.2;
      updateView();
    });
    el('stage').addEventListener('keydown', e => {
      if (st.view === 1 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        stop();
        advanceThrow(e.key === 'ArrowLeft' ? -1 : 1);
        return;
      }
      if (st.view < 3) return;
      if (e.key === 'Home') {
        e.preventDefault();
        el('resetView').click();
        return;
      }
      const step = 0.11;
      switch (e.key) {
        case 'ArrowLeft':
          st.yaw -= step;
          break;
        case 'ArrowRight':
          st.yaw += step;
          break;
        case 'ArrowUp':
          st.pitch = Math.max(-1.45, st.pitch - step);
          break;
        case 'ArrowDown':
          st.pitch = Math.min(1.45, st.pitch + step);
          break;
        default:
          return;
      }
      e.preventDefault();
      draw();
    });

    const canvas = el('drawing');
    canvas.addEventListener('pointerdown', e => {
      if (e.button !== 0 || st.view === 1) return;
      dragging = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        yaw: st.yaw,
        pitch: st.pitch,
        candidate: e.target.closest('[data-vertex]')?.dataset.vertex,
        moved: false,
      };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!dragging || e.pointerId !== dragging.id || st.view === 2) return;
      const dx = e.clientX - dragging.x;
      const dy = e.clientY - dragging.y;
      if (Math.abs(dx) + Math.abs(dy) < 4 && !dragging.moved) return;
      dragging.moved = true;
      st.yaw = dragging.yaw + dx * 0.009;
      st.pitch = Math.max(-1.45, Math.min(1.45, dragging.pitch + dy * 0.009));
      draw();
    });
    canvas.addEventListener('pointerup', e => {
      if (!dragging || e.pointerId !== dragging.id) return;
      const { candidate, moved } = dragging;
      dragging = null;
      if (!moved && candidate !== undefined) setBit(Number(candidate));
    });
    canvas.addEventListener('pointercancel', () => {
      dragging = null;
    });

    el('prevThrow').addEventListener('click', () => {
      stop();
      advanceThrow(-1);
    });
    el('nextThrow').addEventListener('click', () => {
      stop();
      advanceThrow(1);
    });
    el('prev').addEventListener('click', () => {
      stop();
      go(st.page - 1);
    });
    el('next').addEventListener('click', () => {
      stop();
      go(st.page + 1);
    });
    el('pageSlider').addEventListener('input', () => {
      stop();
      go(Number(el('pageSlider').value) - 1);
    });
    el('play').addEventListener('click', () => {
      if (st.timer) {
        stop();
        return;
      }
      if (!st.packet || (st.view !== 1 && pages() < 2)) return;
      if (st.view === 1) {
        if (8 * st.page + st.throw === st.packet.bytes.length * 4 - 1) {
          st.throw = 0;
          go(0);
        }
      } else if (st.page === pages() - 1) {
        go(0);
      }
      el('play').firstElementChild.textContent = 'Ⅱ';
      el('playLabel').textContent = 'Pause';
      el('play').setAttribute('aria-label', 'Pause pages');
      st.timer = setInterval(() => {
        if (st.view === 1) {
          advanceThrow(1);
          if (8 * st.page + st.throw === st.packet.bytes.length * 4 - 1) stop();
        } else {
          go(st.page + 1);
          if (st.page === pages() - 1) stop();
        }
      }, 650);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
    });

    el('foldExample').addEventListener('click', () => loadFoldPreset('UU33ff00'));
    if (el('foldPresetAA')) {
      el('foldPresetAA').addEventListener('click', () => loadFoldPreset('AA'));
    }
    if (el('foldPresetGlyphs')) {
      el('foldPresetGlyphs').addEventListener('click', () => {
        startSourceChange();
        st.recordId = null;
        el('recordInfo').hidden = true;
        setTab('text');
        const txt = globalThis.GLYPH_ALPHABET.join('');
        el('source').value = txt;
        el('encodingChoice').value = 'auto';
        encodeText(txt);
      });
    }

    el('encodingChoice').addEventListener('change', () => {
      if (el('encodingChoice').value !== 'imported') {
        encodeText(st.packet && displayedText === el('source').value ? encodedText : el('source').value);
      }
    });
    el('openFile').addEventListener('click', () => el('textFile').click());
    el('textFile').addEventListener('change', async () => {
      const file = el('textFile').files[0];
      if (!file) return;
      const revision = startSourceChange();
      try {
        const bytes = await file.arrayBuffer();
        if (revision !== sourceRevision) return;
        const input = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
        clearExample();
        el('source').value = input;
        st.recordId = null;
        el('recordInfo').hidden = true;
        encodeText(input);
      } catch {
        if (revision !== sourceRevision) return;
        el('verification').textContent = 'Could not load this file as UTF-8 text.';
        el('verification').classList.add('error');
      }
      el('textFile').value = '';
    });
    el('source').addEventListener('input', () => {
      startSourceChange();
      clearExample();
      st.recordId = null;
      el('recordInfo').hidden = true;
      stop();
      clearTimeout(st.encodeTimer);
      el('verification').textContent = 'Encoding…';
      st.encodeTimer = setTimeout(encodeText, 80);
    });
    el('textTab').addEventListener('click', () => setTab('text'));
    el('corpusTab').addEventListener('click', () => {
      setTab('corpus');
      renderResults();
    });
    for (const id of ['query', 'statusFilter']) {
      el(id).addEventListener('input', () => {
        st.limit = 28;
        renderResults();
      });
    }
    el('recordPayload').addEventListener('change', () => {
      const selected = records.find(r => r.id === st.recordId);
      if (selected) void selectRecord(selected);
    });
    el('more').addEventListener('click', () => {
      st.limit += 48;
      renderResults();
    });
    el('methodButton').addEventListener('click', () => {
      stop();
      if (el('source').value !== displayedText) encodeText();
      el('hexPacket').value = st.packet
        ? Array.from(st.packet.bytes, b => b.toString(16).padStart(2, '0')).join(' ')
        : '';
      el('packetMessage').textContent = '';
      el('method').showModal();
    });
    el('closeDialog').addEventListener('click', () => el('method').close());
    el('copyPacket').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(el('hexPacket').value);
        el('packetMessage').textContent = 'Hex copied.';
      } catch {
        el('hexPacket').focus();
        el('hexPacket').select();
        el('packetMessage').textContent = 'Hex selected. Use your normal copy command.';
      }
    });
    el('decodePacket').addEventListener('click', () => {
      try {
        const hex = el('hexPacket').value.replace(/\s+/g, '');
        if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) throw new Error('Enter complete hexadecimal bytes.');
        const bytes = Uint8Array.from(hex.match(/../g), s => parseInt(s, 16));
        const text = globalThis.CubeCodec.decode(bytes);
        startSourceChange();
        clearExample();
        el('source').value = text;
        st.recordId = null;
        el('recordInfo').hidden = true;
        const body = globalThis.CubeCodec.decodeBytes(bytes);
        const meta = globalThis.CubeCodec.encodeBytes(body, Boolean(bytes[0] & 2));
        const mode =
          bytes[0] & 8
            ? 'Q4 fold'
            : bytes[0] & 4
              ? 'Frozen phrases'
              : bytes[0] & 1
                ? 'Back-reference'
                : 'Literal';
        setTab('text');
        encodeText(text, { ...meta, bytes, mode });
        el('method').close();
        el('source').focus();
      } catch (err) {
        el('packetMessage').textContent = err.message || 'The packet could not be decoded.';
      }
    });
    window.addEventListener('resize', draw);
  }

  initFlaps();
  bind();
  el('corpusSize').textContent = nf.format(records.length);
  for (const status of [...new Set(records.map(r => r.status).filter(Boolean))].sort((a, b) => a.localeCompare(b))) {
    el('statusFilter').add(new Option(status, status));
  }
  el('source').value = st.view === glyphView
    ? 'Way (○) → Carry: one whole turn counts as one.'
    : 'UU33ff00';
  updateView();
  encodeText();
  renderResults();

  if (queryParams.has('record')) {
    const id = queryParams.get('record');
    const kind = queryParams.get('payload');
    el('recordPayload').value = kind === 'archive' ? 'archive' : kind === 'rule' ? 'record' : 'title';
    setTab('corpus');
    const record = records.find(r => r.id === id);
    el('query').value = id;
    if (record) void selectRecord(record);
    else renderResults();
  } else if (queryParams.get('example') === 'fold') {
    loadFoldPreset('UU33ff00');
  }

  globalThis.DaoCompressionBoard = {
    setProjectionMode(mode) {
      stop();
      if (mode === 'glyphs') {
        st.view = glyphView;
      } else if (st.view === glyphView) {
        st.view = 4;
      }
      requestAnimationFrame(() => {
        updateView();
        renderPage();
        renderSourceFold();
      });
    },
    loadFoldPreset,
    selectCorpusRecord(id, payloadKind = 'title') {
      el('recordPayload').value = payloadKind;
      setTab('corpus');
      el('query').value = id;
      const rec = records.find(r => r.id === id);
      if (rec) void selectRecord(rec);
      else renderResults();
    },
    refresh() {
      requestAnimationFrame(() => {
        updateView();
        renderPage();
        renderSourceFold();
      });
    },
  };
})();
