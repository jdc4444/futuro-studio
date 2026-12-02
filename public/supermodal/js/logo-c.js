// The SuperModal logo, draft C "Shape flow" (local-llm-chat/design/logo-drafts, and Modal's startup animation):
// a 36×36 mesh over the loss basin, one flat colour per cell (no drawn lines: Illusion), turning once every 18 s
// while the basin's depth, curvature and low point drift on the same 18 s cycle. This is the review stage's
// approved raster renderer (viewer.js drawReference), generalised to any canvas size, camera elevation and zoom.
// Shared by the site (public/supermodal/js) and the film (supermodal-demo/video/v2/src/logo3d): keep both copies equal.
import { drafts, field } from './drafts.js';

export const DRAFT_C = drafts.find((d) => d.id === 'c');
const CELLS = 36, HALF = 1 / CELLS;
const QUADS = [];
for (let i = 0; i < CELLS; i++) for (let j = 0; j < CELLS; j++) {
  const x = -1 + (2 * (i + 0.5)) / CELLS, y = -1 + (2 * (j + 0.5)) / CELLS;
  QUADS.push({ x, y, j, corners: [[x - HALF, y - HALF], [x + HALF, y - HALF], [x + HALF, y + HALF], [x - HALF, y + HALF]] });
}

/**
 * Draw the logo into a 2D context of `size` × `size` backing pixels (transparent outside the mesh).
 * `t` is the logo's clock in seconds (shape and spin), `turn` extra spin in turns, `elev` the camera elevation
 * (the app's 0.62), `zoom` an orthographic zoom about the frame centre, `still` the reduced-motion basin.
 */
export function drawLogoC(ctx, size, t, { turn = 0, elev = 0.62, zoom = 1, still = false } = {}) {
  const sample = field(DRAFT_C, still ? 0 : t, still);
  const s = (size / 48) * zoom; // pixels per raster unit; the approved frame is 48 units across
  const angle = (40 * Math.PI) / 180 + turn * Math.PI * 2 + (still ? 0 : (t / DRAFT_C.rotation) * Math.PI * 2);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const depth = (x, y) => x * sin + y * cos;
  // At elev 0.62 and zoom 1 this is exactly the approved projection: (23.04 + 11.6·across, 31.05 − 11.6·(0.62·depth + 0.5·height))
  const cx = size / 2, cy = size / 2;
  // Pinned (Jos, 29 Nov): the drawing is re-centred on its own middle every frame, so the basin turns and breathes in
  // place instead of sliding around the frame as its low point and depth change
  const raw = ([x, y]) => [(11.6 * (x * cos - y * sin)) * s, -(11.6 * (depth(x, y) * elev + sample.height(x, y) * 0.5)) * s];
  let mx = 0, my = 0;
  for (const q of QUADS) { const [px, py] = raw([q.x, q.y]); mx += px; my += py; }
  const ox = cx - mx / QUADS.length, oy = cy - my / QUADS.length;
  const project = (point) => { const [px, py] = raw(point); return [px + ox, py + oy]; };
  ctx.clearRect(0, 0, size, size);
  const ordered = [...QUADS].sort((a, b) => depth(b.x, b.y) - depth(a.x, a.y));
  // Illusion (Jos, 2 Dec): no drawn stripe lines. The stripes are only the steps between the cells' flat colours, the
  // look the logo had while its lines were painted over ("the lines appear more like an illusion than actual lines").
  // Each cell is stroked in its own colour to close the seams between cells.
  const seam = 0.6 * (s / 9);
  for (const q of ordered) {
    const z = sample.height(q.x, q.y);
    const fill = `rgb(${sample.rgb(q.x, q.y, z).map((c) => Math.round(c * 255)).join(',')})`;
    const p = q.corners.map(project);
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (let k = 1; k < 4; k++) ctx.lineTo(p[k][0], p[k][1]);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = fill; ctx.lineWidth = seam; ctx.stroke();
  }
}
