import {
  corners,
  edges,
  faces,
  inCell,
  onSlice,
  project,
  rotate,
} from './solari-geometry.js';

// Painter-sorted transparent facets and depth-scaled station modules share one projection.
export function paintScene(canvas, flaps, state) {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return;
  const ctx = canvas.getContext('2d'),
    dpr = Math.min(devicePixelRatio || 1, 2);
  if (
    canvas.width !== Math.round(w * dpr) ||
    canvas.height !== Math.round(h * dpr)
  ) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const { slots, frames, motion, slice, camera, selected } = state;
  const projected = corners.map((p) => project(p, camera));
  const visible = corners.map((_, i) => i).filter((i) => onSlice(i, slice));
  const pieces = [];
  for (const [source, slot] of slots.entries()) {
    const before = motion?.before[source] ?? slot;
    const shown = onSlice(slot, slice) || (motion && onSlice(before, slice));
    flaps[source].button.hidden = !shown;
    if (!shown) continue;
    const basis = frames[source],
      center = corners[before];
    function local(u, v, z) {
      let q = center.map(
        (n, a) => n + u * basis[0][a] + v * basis[1][a] + z * basis[2][a],
      );
      if (motion && inCell(before, motion.move))
        q = rotate(q, motion.move.plane, motion.angle);
      return project(q, camera);
    }
    const shell = corners
      .slice(0, 8)
      .map(([x, y, z]) => local(0.27 * x, 0.27 * y, 0.27 * z));
    // Three points and their homogeneous W denominators define the fourth
    // corner of the flat cassette exactly, even in the middle of a twist.
    pieces.push({
      source,
      slot,
      shell,
      p: local(-0.19, 0.225, 0.271),
      right: local(0.19, 0.225, 0.271),
      bottom: local(-0.19, -0.225, 0.271),
    });
  }
  const bounds = [
    ...visible.map((v) => projected[v]),
    ...pieces.flatMap((p) => p.shell),
  ];
  const xs = bounds.map((p) => p.x),
    ys = bounds.map((p) => p.y);
  const minX = Math.min(...xs),
    maxX = Math.max(...xs),
    minY = Math.min(...ys),
    maxY = Math.max(...ys);
  const pad = w < 450 ? 8 : 15;
  const scale = Math.min(
    (w - 2 * pad) / Math.max(0.3, maxX - minX),
    (h - 2 * pad) / Math.max(0.3, maxY - minY),
  );
  const cx = (w - (maxX + minX) * scale) / 2,
    cy = (h - (maxY + minY) * scale) / 2;
  const screen = (p) => ({
    x: cx + p.x * scale,
    y: cy + p.y * scale,
    depth: p.depth,
    w: p.w,
  });
  const sites = projected.map(screen);
  const point = (p) => screen(project(p, camera));
  const path = (poly) => {
    ctx.beginPath();
    poly.forEach(({ x, y }, i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };
  const line = (a, b, color, width) => {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  const panes = [];
  function pane(poly, color, alpha, rim) {
    panes.push({
      poly,
      color,
      alpha,
      rim,
      depth: poly.reduce((v, p) => v + p.depth, 0) / poly.length,
    });
  }
  for (const f of faces) {
    if (!f.every((v) => onSlice(v, slice))) continue;
    const outer = f.every((v) => v >= 8),
      inner = f.every((v) => v < 8);
    pane(
      f.map((v) => sites[v]),
      outer ? '107,156,213' : inner ? '91,186,180' : '108,134,181',
      outer ? 0.056 : 0.063,
      false,
    );
  }
  const localFaces = [
    [0, 1, 3, 2],
    [4, 5, 7, 6],
    [0, 1, 5, 4],
    [2, 3, 7, 6],
    [0, 2, 6, 4],
    [1, 3, 7, 5],
  ];
  for (const { slot, shell } of pieces) {
    const little = shell.map(screen);
    for (const f of localFaces)
      pane(
        f.map((v) => little[v]),
        slot < 8 ? '108,185,182' : '129,166,211',
        0.09,
        true,
      );
  }
  panes.sort((a, b) => a.depth - b.depth);
  for (const { poly, color, alpha, rim } of panes) {
    path(poly);
    const grad = ctx.createLinearGradient(
      poly[0].x,
      poly[0].y,
      poly[2].x + 0.01,
      poly[2].y + 0.01,
    );
    grad.addColorStop(0, 'rgba(' + color + ',' + alpha * 1.9 + ')');
    grad.addColorStop(0.52, 'rgba(' + color + ',' + alpha * 0.32 + ')');
    grad.addColorStop(1, 'rgba(' + color + ',' + alpha + ')');
    ctx.fillStyle = grad;
    ctx.fill();
    if (rim) {
      ctx.lineWidth = 0.65;
      ctx.strokeStyle = 'rgba(' + color + ',.41)';
      ctx.stroke();
    }
  }
  // The median engravings divide each glass cubic cell into eight compartments.
  for (const f of faces) {
    if (
      !f.every((v) => onSlice(v, slice)) ||
      !f.every((v) => v >> 3 === f[0] >> 3)
    )
      continue;
    const mid = (a, b) =>
      point(corners[a].map((n, i) => (n + corners[b][i]) / 2));
    for (let k = 0; k < 2; k++)
      line(
        mid(f[k], f[(k + 1) % 4]),
        mid(f[(k + 2) % 4], f[(k + 3) % 4]),
        'rgba(156,186,205,.24)',
        0.75,
      );
  }
  for (const [a, b, axis] of edges) {
    if (!onSlice(a, slice) || !onSlice(b, slice)) continue;
    const near = (sites[a].depth + sites[b].depth) * 0.5;
    const opacity = Math.min(0.88, Math.max(0.29, 0.55 + near * 0.14));
    const rgb =
      axis === 3 ? '209,183,139' : a < 8 ? '131,199,199' : '173,198,227';
    line(
      sites[a],
      sites[b],
      'rgba(' + rgb + ',' + opacity + ')',
      axis === 3 ? 1.05 : 1.2,
    );
  }
  // Moving cell edges expose the physical quarter-turn between discrete addresses.
  if (motion) {
    for (const [a, b] of edges)
      if (
        inCell(a, motion.move) &&
        inCell(b, motion.move) &&
        onSlice(a, slice) &&
        onSlice(b, slice)
      )
        line(
          point(rotate(corners[a], motion.move.plane, motion.angle)),
          point(rotate(corners[b], motion.move.plane, motion.angle)),
          'rgba(232,195,135,.6)',
          1.2,
        );
  }
  for (const piece of pieces) {
    const { source, slot } = piece,
      p = screen(piece.p),
      right = screen(piece.right),
      bottom = screen(piece.bottom);
    const b = flaps[source].button;
    const kx = (3 - right.w) / (3 - p.w),
      ky = (3 - bottom.w) / (3 - p.w);
    const matrix = [
      ((right.x - p.x) * kx) / 32,
      ((right.y - p.y) * kx) / 32,
      0,
      (kx - 1) / 32,
      ((bottom.x - p.x) * ky) / 38,
      ((bottom.y - p.y) * ky) / 38,
      0,
      (ky - 1) / 38,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
    ];
    b.style.transform = 'matrix3d(' + matrix.join(',') + ')';
    b.style.left = p.x + 'px';
    b.style.top = p.y + 'px';
    b.style.zIndex = String(
      40 + Math.round(p.depth * 5) + (source === selected ? 30 : 0),
    );
    b.dataset.slot = slot;
    b.dataset.source = source;
  }
}
