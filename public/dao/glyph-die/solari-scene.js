import { project } from './solari-geometry.js';
import { foldPoint, facePoint, onCell } from './die.js?v=face-take-1';

const square = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
// Each inscription uses the same projective plane as its four glass corners.
export function paintScene(
  canvas,
  marks,
  { poses, opening, cell, fold, camera, selected, focus },
) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return [];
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
  const lens = { ...camera, angle: camera.angle * opening };
  const cos = Math.cos(camera.roll),
    sin = Math.sin(camera.roll);
  const view = (p) => {
    const q = project(foldPoint(p, opening, fold), lens);
    return { ...q, x: q.x * cos - q.y * sin, y: q.x * sin + q.y * cos };
  };
  const panels = poses.map((f, i) => {
    const retained = onCell(f, cell);
    const quad = square.map(([u, v]) => view(facePoint(f, u, v)));
    // The second impression grows from a point. The connecting faces acquire
    // area by extrusion itself. No mesh, camera, or opacity is swapped.
    const beat = opening * (1 - (1 - opening) * 0.17 * (i % 4));
    const seed = fold.reduce(
      (sum, item) =>
        sum +
        item.weight *
          (onCell(f, item.cell)
            ? 1
            : f.c[item.cell.axis] === -item.cell.sign
              ? beat
              : Math.min(1, beat * 1.45)),
      0,
    );
    const extent = (0.49 - 0.14 * opening) * seed;
    const sign = [
      view(facePoint(f, -extent, -extent)),
      view(facePoint(f, extent, -extent)),
      view(facePoint(f, -extent, extent)),
    ];
    return {
      i,
      retained,
      quad,
      sign,
      depth: quad.reduce((a, p) => a + p.depth, 0) / 4,
    };
  });
  const points = panels.flatMap((p) => p.quad);
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const pad = w < 450 ? 18 : 25,
    scale = Math.min(
      (w - 2 * pad) / (x1 - x0 || 1),
      (h - 2 * pad) / (y1 - y0 || 1),
    );
  const toScreen = (p) => ({
    x: (w - (x1 + x0) * scale) / 2 + p.x * scale,
    y: (h - (y1 + y0) * scale) / 2 + p.y * scale,
    w: p.w,
  });
  const ordered = panels.slice().sort((a, b) => a.depth - b.depth || b.i - a.i);
  const traced = new Set();
  for (const p of ordered) {
    const q = p.quad.map(toScreen);
    ctx.beginPath();
    q.forEach((n, i) => (i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y)));
    ctx.closePath();
    const rgb =
      p.i < 6 ? '143,184,213' : p.i < 12 ? '92,183,170' : '134,162,182';
    const grad = ctx.createLinearGradient(
      q[0].x,
      q[0].y,
      q[2].x + 0.01,
      q[2].y + 0.01,
    );
    grad.addColorStop(0, 'rgba(' + rgb + ',.125)');
    grad.addColorStop(0.54, 'rgba(' + rgb + ',.022)');
    grad.addColorStop(1, 'rgba(' + rgb + ',.081)');
    ctx.fillStyle = grad;
    ctx.fill();
    if (focus && focus.has(p.i)) {
      ctx.fillStyle = 'rgba(192,181,142,.065)';
      ctx.fill();
    }
    q.forEach((a, j) => {
      const b = q[(j + 1) % 4],
        key = [a, b]
          .map((n) => n.x.toFixed(3) + ',' + n.y.toFixed(3))
          .sort()
          .join('/');
      if (traced.has(key)) return;
      traced.add(key);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = 'rgba(' + rgb + ',.70)';
      ctx.lineWidth = w < 450 ? 0.85 : 1.05;
      ctx.stroke();
    });
  }
  for (const p of panels) {
    const b = marks[p.i],
      hidden = opening === 0 && !p.retained;
    b.hidden = hidden;
    if (hidden) continue;
    const [o, r, d] = p.sign.map(toScreen),
      kx = (3 - r.w) / (3 - o.w),
      ky = (3 - d.w) / (3 - o.w);
    const m = [
      ((r.x - o.x) * kx) / 64,
      ((r.y - o.y) * kx) / 64,
      0,
      (kx - 1) / 64,
      ((d.x - o.x) * ky) / 64,
      ((d.y - o.y) * ky) / 64,
      0,
      (ky - 1) / 64,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
    ];
    b.style.left = o.x + 'px';
    b.style.top = o.y + 'px';
    b.style.transform = 'matrix3d(' + m.join(',') + ')';
    b.style.zIndex = String(
      40 + Math.round(p.depth * 8) + (selected === p.i ? 40 : 0),
    );
    b.dataset.layer = p.i < 6 ? 'first' : p.i < 12 ? 'second' : 'join';
  }
  return ordered
    .filter((n) => opening !== 0 || n.retained)
    .map((n) => n.i)
    .reverse();
}
