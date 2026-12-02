// The SuperModal logo, live: draft C "Shape flow" (local-llm-chat/design/logo-drafts, Modal's startup animation),
// drawn by the review stage's approved renderer (logo-c.js). It turns once every 18 s while the basin breathes.
// Framing as in the film (video/v2/src/logo3d/Logo3D.tsx). Reduced motion shows the still basin.
import { drawLogoC } from './logo-c.js?v=6';

export function mountLogo(canvas, { zoom = 1 } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.dataset.failed = '1'; return null; }

  let size = 0;
  function resize() {
    const r = canvas.getBoundingClientRect();
    const s = Math.max(1, Math.round(Math.min(r.width, r.height) * Math.min(2, devicePixelRatio || 1)));
    if (s === size) return;
    size = s; canvas.width = s; canvas.height = s;
    draw();
  }

  let clock = 0, last = performance.now(), visible = true, raf = 0, hidden = false; // hidden: a scroll scene has faded it out
  function draw() { if (size) drawLogoC(ctx, size, clock, { zoom, still: reduced.matches }); }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!reduced.matches) clock += dt;
    draw();
    if (visible && !hidden && !document.hidden && !reduced.matches) raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (!raf && visible && !hidden && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', wake);
  reduced.addEventListener?.('change', () => { draw(); wake(); });
  resize();
  wake();
  return { setHidden(v) { if (v === hidden) return; hidden = v; wake(); } };
}
