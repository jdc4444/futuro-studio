// The SuperModal silk logo (draft M, local-llm-chat/design/logo-drafts), live: a 96-cell surface with interpolated
// normals, cubic pigment gradients and the satin shader, turning once every 24 s. The pointer steers its swells with
// the review stage's slow follow, swell and release. Framing as in the film (video/v2/src/logo3d/Logo3D.tsx).
import * as THREE from 'three';
import { drafts, field } from './drafts.js';
import { createSilkMaterial } from './silk-material.js';

const CELLS = 96;
const DRAFT = drafts.find((d) => d.id === 'm');

// closed-form damping: the same response at any refresh rate
function ease(value, velocity, target, omega, dt) {
  const offset = value - target, drift = velocity + omega * offset, decay = Math.exp(-omega * dt);
  return [target + (offset + drift * dt) * decay, (velocity - omega * drift * dt) * decay];
}

export function mountLogo(canvas, { zoom = 1, interactive = true } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.dataset.failed = '1';
    return null;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0xffffff, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
  const points = [], idx = [];
  for (let r = 0; r <= CELLS; r++) for (let c = 0; c <= CELLS; c++) {
    points.push([-1 + (2 * c) / CELLS, -1 + (2 * r) / CELLS]);
    const a = r * (CELLS + 1) + c;
    if (r < CELLS && c < CELLS) idx.push(a, a + 1, a + CELLS + 2, a, a + CELLS + 2, a + CELLS + 1);
  }
  const g = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(points.length * 3), 3);
  const colors = new THREE.BufferAttribute(new Float32Array(points.length * 3), 3);
  const normals = new THREE.BufferAttribute(new Float32Array(points.length * 3), 3);
  g.setAttribute('position', positions); g.setAttribute('normal', normals); g.setAttribute('aPigment', colors); g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
  const logo = new THREE.Group(); logo.add(new THREE.Mesh(g, createSilkMaterial())); scene.add(logo);

  // the viewer's reconstruction of the app's projection (elevation 0.62)
  const es = 0.62, ec = Math.sqrt(1 - es * es), heightScale = 0.5 / ec;
  const target = new THREE.Vector3(0.96 / 11.6, (7.05 / 11.6) * ec, (-7.05 / 11.6) * es);
  camera.position.copy(target).add(new THREE.Vector3(0, es, ec).multiplyScalar(10)); camera.lookAt(target);
  const half = 24 / 11.6 / zoom;
  camera.left = -half; camera.right = half; camera.top = half; camera.bottom = -half; camera.updateProjectionMatrix();

  const pointer = { active: false, sx: 0, sy: 0, strength: 0, velocity: 0, x: 0, y: 0, vx: 0, vy: 0, ready: false };
  const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), inv = new THREE.Matrix4(), ray = new THREE.Ray();
  if (interactive) {
    // the whole hero steers it, not only the canvas
    const area = canvas.closest('[data-logo-area]') || canvas;
    const read = (e) => { pointer.active = true; pointer.sx = e.clientX; pointer.sy = e.clientY; };
    area.addEventListener('pointermove', read, { passive: true });
    area.addEventListener('pointerdown', read, { passive: true });
    area.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });
    area.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') pointer.active = false; }, { passive: true });
  }

  let size = 0;
  function resize() {
    const r = canvas.getBoundingClientRect();
    const s = Math.max(1, Math.round(Math.min(r.width, r.height)));
    if (s === size) return;
    size = s;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    renderer.setSize(s, s, false);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const stride = CELLS + 1, spacing = 2 / CELLS, color = new THREE.Color(), grad = { dx: 0, dy: 0 };
  let clock = 0, last = performance.now(), visible = true, raf = 0, hidden = false; // hidden: a scroll scene has faded it out
  function draw(dt) {
    const still = reduced.matches;
    let want = 0;
    if (pointer.active && !still) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((pointer.sx - r.left) / r.width) * 2 - 1, 1 - ((pointer.sy - r.top) / r.height) * 2);
      logo.updateWorldMatrix(true, true);
      raycaster.setFromCamera(ndc, camera);
      inv.copy(logo.matrixWorld).invert(); ray.copy(raycaster.ray).applyMatrix4(inv);
      if (Math.abs(ray.direction.y) > 0.05 && ray.intersectPlane(plane, hit)) {
        const x = Math.max(-6, Math.min(6, hit.x)), y = Math.max(-6, Math.min(6, -hit.z));
        want = 1;
        if (!pointer.ready) { pointer.x = x; pointer.y = y; pointer.ready = true; }
        else { [pointer.x, pointer.vx] = ease(pointer.x, pointer.vx, x, 1.15, dt); [pointer.y, pointer.vy] = ease(pointer.y, pointer.vy, y, 1.15, dt); }
      }
    }
    [pointer.strength, pointer.velocity] = ease(pointer.strength, pointer.velocity, want, want > pointer.strength ? 1.1 : 0.9, dt);
    pointer.strength = Math.max(0, Math.min(1, pointer.strength));

    const sample = field(DRAFT, clock, still, pointer);
    for (let v = 0; v < points.length; v++) { const [x, y] = points[v]; positions.setXYZ(v, x, sample.height(x, y) * heightScale, -y); }
    for (let v = 0; v < points.length; v++) {
      const [x, y] = points[v], row = Math.floor(v / stride), col = v % stride;
      const l = col > 0 ? v - 1 : v, rr = col < CELLS ? v + 1 : v, dn = row > 0 ? v - stride : v, up = row < CELLS ? v + stride : v;
      grad.dx = (positions.getY(rr) - positions.getY(l)) / ((rr - l) * spacing * heightScale);
      grad.dy = (positions.getY(up) - positions.getY(dn)) / (((up - dn) / stride) * spacing * heightScale);
      normals.setXYZ(v, -grad.dx * heightScale, 1, grad.dy * heightScale);
      color.setRGB(...sample.rgb(x, y, positions.getY(v) / heightScale, grad), THREE.SRGBColorSpace);
      colors.setXYZ(v, color.r, color.g, color.b);
    }
    positions.needsUpdate = true; colors.needsUpdate = true; normals.needsUpdate = true;
    logo.rotation.y = (40 * Math.PI) / 180 + (still ? 0 : (clock / (DRAFT.rotation || 24)) * Math.PI * 2);
    renderer.render(scene, camera);
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!reduced.matches) clock += dt;
    draw(dt);
    if (visible && !hidden && !document.hidden && !reduced.matches) raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (!raf && visible && !hidden && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', wake);
  reduced.addEventListener?.('change', wake);
  clock = 6; // start mid-swell rather than at rest
  draw(0);
  wake();
  return { renderer, setHidden(v) { if (v === hidden) return; hidden = v; wake(); } };
}
