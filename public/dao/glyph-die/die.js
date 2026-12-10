// A face carries its own local right/down frame. Ink and ceramic rotate together.
(() => {
  'use strict';
  const alphabet = Object.freeze(['∆', '↻', '○', '∑', '∂', '⊥']);
  window.GLYPH_ALPHABET = alphabet;
  const faces = [
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0], angle: [0, 0] },
    { n: [1, 0, 0], u: [0, 0, -1], v: [0, -1, 0], angle: [-Math.PI / 2, 0] },
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1], angle: [0, Math.PI / 2] },
    { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, -1], angle: [0, -Math.PI / 2] },
    { n: [-1, 0, 0], u: [0, 0, 1], v: [0, -1, 0], angle: [Math.PI / 2, 0] },
    { n: [0, 0, -1], u: [-1, 0, 0], v: [0, -1, 0], angle: [Math.PI, 0] },
  ];
  const cornerPips = [
    [[0, 0]],
    [
      [-1, -1],
      [1, 1],
    ],
    [
      [-1, -1],
      [0, 0],
      [1, 1],
    ],
    [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    [
      [-1, -1],
      [1, -1],
      [0, 0],
      [-1, 1],
      [1, 1],
    ],
    [
      [-1, -1],
      [1, -1],
      [-1, 0],
      [1, 0],
      [-1, 1],
      [1, 1],
    ],
  ];
  const home = [-0.6, 0.48];
  const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
  const unit = (a) => a.map((v) => v / Math.hypot(...a));
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const patchPoint = (f, s, t) =>
    f.n.map((v, i) => v + s * f.u[i] + t * f.v[i]);
  const light = unit([-0.43, 0.85, 0.46]);

  // Project a cube shell onto the rounded box (inner box plus a radius-r ball).
  function rounded(p) {
    const inner = p.map((v) => clamp(v, -0.79, 0.79));
    const n = unit(p.map((v, i) => v - inner[i]));
    return { p: inner.map((v, i) => v + 0.21 * n[i]), n };
  }
  const bevel = Array.from(
    { length: 9 },
    (_, i) => 0.79 + 0.21 * Math.tan((i * Math.PI) / 32),
  );
  const grid = [...bevel.map((v) => -v).reverse(), ...bevel];
  const shell = [];
  for (const f of faces) {
    const nodes = grid.map((t) =>
      grid.map((s) => rounded(patchPoint(f, s, t))),
    );
    for (let j = 0; j + 1 < grid.length; j++)
      for (let i = 0; i + 1 < grid.length; i++) {
        const corners = [
          nodes[j][i],
          nodes[j][i + 1],
          nodes[j + 1][i + 1],
          nodes[j + 1][i],
        ];
        shell.push({
          p: corners.map((c) => c.p),
          n: unit(
            [0, 1, 2].map((k) => corners.reduce((sum, c) => sum + c.n[k], 0)),
          ),
        });
      }
  }
  const invisible = new Map([
    [' ', 'SP'],
    ['\n', 'LF'],
    ['\r', 'CR'],
    ['\r\n', 'CRLF'],
    ['\t', 'TAB'],
    ['\u00a0', 'NBSP'],
  ]);
  const points = (value) =>
    Array.from(
      value,
      (ch) =>
        'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'),
    ).join(' ');
  function mark(value) {
    if (value == null) return { ink: '', special: false };
    if (invisible.has(value))
      return { ink: invisible.get(value), special: true };
    if (/^[\p{C}\p{Z}]+$/u.test(value))
      return { ink: points(value), special: true };
    return { ink: value, special: false };
  }

  window.mountGlyphDie = function (explainByte) {
    const el = (id) => document.getElementById(id);
    const canvas = el('glyphCanvas'),
      ctx = canvas.getContext('2d');
    let bytes = null,
      clusters = [],
      mode = 'text',
      page = 0,
      chosen = 0;
    let yaw = home[0],
      pitch = home[1],
      animation = 0,
      drag = null;
    const buttons = [];
    function length() {
      if (mode === 'packet') return (bytes?.length || 0) * 4;
      return clusters.length;
    }
    function valueAt(i) {
      if (i >= length()) return null;
      if (mode === 'text') return clusters[i];
      const place = 3 - (i % 4);
      return alphabet[Math.floor(bytes[Math.floor(i / 4)] / 6 ** place) % 6];
    }

    function camera() {
      const { width: w, height: h } = canvas.getBoundingClientRect();
      const cs = Math.cos(yaw),
        sn = Math.sin(yaw),
        cp = Math.cos(pitch),
        sp = Math.sin(pitch);
      function rotate([x, y, z]) {
        const depth = -x * sn + z * cs;
        return [x * cs + z * sn, y * cp - depth * sp, y * sp + depth * cp];
      }
      return {
        w,
        h,
        scale: Math.min(w * 0.237, h * 0.246),
        cx: w / 2,
        cy: h * 0.477,
        rotate,
      };
    }
    function frontmost() {
      const { rotate } = camera();
      return faces.reduce(
        (best, f, i) => (rotate(f.n)[2] > rotate(faces[best].n)[2] ? i : best),
        0,
      );
    }
    function hitFace(clientX, clientY) {
      const rect = canvas.getBoundingClientRect(),
        { scale, cx, cy, rotate } = camera();
      const x = (clientX - rect.left - cx) / scale,
        y = -(clientY - rect.top - cy) / scale;
      return faces.findIndex((f) => {
        const n = rotate(f.n);
        if (n[2] < 0.002) return false;
        const u = rotate(f.u),
          v = rotate(f.v),
          det = u[0] * v[1] - v[0] * u[1];
        const s = ((x - n[0]) * v[1] - (y - n[1]) * v[0]) / det;
        const t = (u[0] * (y - n[1]) - u[1] * (x - n[0])) / det;
        return Math.abs(s) <= 0.79 && Math.abs(t) <= 0.79;
      });
    }

    function paint() {
      if (el('glyphViewer').hidden) return;
      const { w, h, scale, cx, cy, rotate } = camera();
      if (!w || !h || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(w * dpr),
        ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Use one orthographic transform for the whole die, including its inscriptions.
      const floor = ctx.createRadialGradient(
        cx,
        0,
        scale * 0.12,
        cx,
        0,
        scale * 1.65,
      );
      floor.addColorStop(0, 'rgba(0,0,0,.73)');
      floor.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.translate(0, cy + 1.54 * scale);
      ctx.scale(1, 0.112);
      ctx.fillStyle = floor;
      ctx.fillRect(cx - 1.7 * scale, -1.7 * scale, 3.4 * scale, 3.4 * scale);
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, -scale);
      const patches = [];
      for (const patch of shell) {
        const normal = rotate(patch.n);
        if (normal[2] <= 0) continue;
        const verts = patch.p.map(rotate);
        patches.push({
          verts,
          normal,
          depth: verts.reduce((n, p) => n + p[2], 0),
        });
      }
      patches.sort((a, b) => a.depth - b.depth);
      ctx.lineWidth = 0.55 / scale;
      ctx.lineJoin = 'round';
      for (const { verts, normal } of patches) {
        const lum = clamp(
          0.47 + 0.36 * dot(normal, light) + 0.1 * normal[2],
          0.18,
          1,
        );
        const color =
          'rgb(' +
          [
            Math.round(146 + 111 * lum),
            Math.round(129 + 119 * lum),
            Math.round(102 + 125 * lum),
          ].join(',') +
          ')';
        ctx.beginPath();
        ctx.moveTo(verts[0][0], verts[0][1]);
        for (let i = 1; i < 4; i++) ctx.lineTo(verts[i][0], verts[i][1]);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      faces.forEach((f, i) => {
        const n = rotate(f.n);
        if (n[2] < 0.002) return;
        const u = rotate(f.u),
          v = rotate(f.v);
        ctx.save();
        ctx.transform(
          (scale * u[0]) / 100,
          (-scale * u[1]) / 100,
          (scale * v[0]) / 100,
          (-scale * v[1]) / 100,
          cx + scale * n[0],
          cy - scale * n[1],
        );
        const value = valueAt(page * 6 + i),
          m = mark(value);
        const ink = i === 0 ? '#743324' : '#283329';
        // Each cluster is centered using actual ink bounds, including combining marks.
        if (m.ink) {
          ctx.font = m.special
            ? '600 25px monospace'
            : '500 109px "STIX Two Text", "Times New Roman", "Apple Symbols", "Apple Color Emoji", serif';
          const metrics = ctx.measureText(m.ink);
          const iw =
            metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight ||
            metrics.width ||
            1;
          const ih =
            metrics.actualBoundingBoxAscent +
              metrics.actualBoundingBoxDescent || 80;
          const fit = Math.min(1, 120 / iw, 125 / ih);
          ctx.save();
          ctx.scale(fit, fit);
          const x =
            (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) /
            2;
          const y =
            (metrics.actualBoundingBoxAscent -
              metrics.actualBoundingBoxDescent) /
            2;
          ctx.fillStyle = 'rgba(255,244,208,0.80)';
          ctx.fillText(m.ink, x + 0.75, y + 1.15);
          ctx.fillStyle = ink;
          ctx.fillText(m.ink, x, y);
          ctx.restore();
        }
        // Small corner pips identify the face even after the die is turned.

        ctx.fillStyle = ink;
        for (const [a, b] of cornerPips[i]) {
          ctx.beginPath();
          ctx.arc(-64 + 3.9 * a, -64 + 3.9 * b, 1.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    }

    function render() {
      if (el('glyphViewer').hidden) return;
      const total = length(),
        pages = Math.max(1, Math.ceil(total / 6));
      page = clamp(page, 0, pages - 1);
      el('glyphPage').value = String(page + 1);
      el('glyphPage').max = String(pages);
      el('glyphPage').disabled = pages === 1;
      el('glyphTotal').textContent = '/ ' + pages.toLocaleString();
      el('glyphPrev').disabled = page === 0;
      el('glyphNext').disabled = page + 1 >= pages;
      el('glyphViewLabel').textContent =
        mode === 'text' ? 'Source glyphs' : 'Encoded packet';
      el('glyphPageLabel').textContent = total
        ? 6 * page +
          1 +
          '–' +
          Math.min(total, 6 * page + 6) +
          ' of ' +
          total.toLocaleString()
        : 'Empty text';
      buttons.forEach((b, i) => {
        const val = valueAt(6 * page + i),
          m = mark(val);
        b.lastChild.textContent = val === null ? '—' : m.ink;
        b.classList.toggle('vacant', val === null);
        b.classList.toggle('control-mark', m.special);
        b.setAttribute('aria-pressed', String(i === chosen));
        b.setAttribute(
          'aria-label',
          'Turn to face ' +
            (i + 1) +
            ', ' +
            (val === null ? 'unused' : m.ink + ' ' + points(val)),
        );
      });
      const index = page * 6 + chosen,
        val = valueAt(index);
      const reading =
        val === null
          ? 'unused'
          : mode === 'text'
            ? points(val) + ' · glyph ' + (index + 1)
            : 'byte ' +
              (Math.floor(index / 4) + 1) +
              ' (' +
              bytes[Math.floor(index / 4)] +
              ') · digit ' +
              ((index % 4) + 1) +
              '/4 = ' +
              alphabet.indexOf(val) +
              ' · ' +
              explainByte(Math.floor(index / 4));
      el('glyphReadout').textContent = 'Face ' + (chosen + 1) + ' · ' + reading;
      el('glyphKey').textContent =
        mode === 'packet' ? '0 ∆   1 ↻   2 ○   3 ∑   4 ∂   5 ⊥' : '';
      paint();
    }
    function turn(toYaw, toPitch) {
      cancelAnimationFrame(animation);
      const start = performance.now(),
        oldYaw = yaw,
        oldPitch = pitch,
        delta = Math.atan2(Math.sin(toYaw - yaw), Math.cos(toYaw - yaw));
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      function step(now) {
        const t = reduced ? 1 : Math.min(1, (now - start) / 460),
          s = t * t * (3 - 2 * t);
        yaw = oldYaw + s * delta;
        pitch = oldPitch + s * (toPitch - oldPitch);
        paint();
        if (t < 1) animation = requestAnimationFrame(step);
      }
      animation = requestAnimationFrame(step);
    }
    faces.forEach((f, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      const number = document.createElement('small');
      number.textContent = 'Face ' + (i + 1);
      b.append(number, document.createElement('span'));
      b.addEventListener('click', () => {
        chosen = i;
        render();
        turn(...f.angle);
      });
      el('glyphFaces').append(b);
      buttons.push(b);
    });
    function resetCamera() {
      chosen = 0;
      render();
      turn(...home);
    }
    el('glyphHome').addEventListener('click', resetCamera);
    el('glyphMode').addEventListener('change', (e) => {
      mode = e.target.value;
      page = 0;
      render();
    });
    el('glyphPrev').addEventListener('click', () => {
      page--;
      render();
    });
    el('glyphNext').addEventListener('click', () => {
      page++;
      render();
    });
    el('glyphPage').addEventListener('change', (e) => {
      page = Math.floor(Number(e.target.value) || 1) - 1;
      render();
    });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      cancelAnimationFrame(animation);
      canvas.setPointerCapture(e.pointerId);
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        yaw,
        pitch,
        moved: false,
      };
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4)
        return;
      drag.moved = true;
      yaw = drag.yaw + (e.clientX - drag.x) * 0.011;
      pitch = clamp(
        drag.pitch + (drag.y - e.clientY) * 0.011,
        -Math.PI / 2,
        Math.PI / 2,
      );
      paint();
    });
    canvas.addEventListener('pointerup', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const hit = drag.moved ? -1 : hitFace(e.clientX, e.clientY);
      if (hit >= 0) {
        chosen = hit;
        render();
        turn(...faces[hit].angle);
      } else {
        chosen = frontmost();
        render();
      }
      drag = null;
    });
    canvas.addEventListener('lostpointercapture', () => {
      drag = null;
    });
    canvas.addEventListener('keydown', (e) => {
      if (e.key === 'Home') {
        e.preventDefault();
        resetCamera();
        return;
      }
      const step = 0.17;
      const moves = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
      };
      if (!Object.hasOwn(moves, e.key)) return;
      e.preventDefault();
      cancelAnimationFrame(animation);
      yaw += moves[e.key][0];
      pitch = clamp(pitch + moves[e.key][1], -Math.PI / 2, Math.PI / 2);
      chosen = frontmost();
      render();
    });
    new ResizeObserver(paint).observe(canvas);
    return {
      show: render,
      setText(glyphs, packetBytes) {
        clusters = glyphs;
        bytes = packetBytes;
        page = 0;
        render();
      },
    };
  };
})();
