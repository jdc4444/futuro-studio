// SuperModal page: clips play only while they are on screen, captions follow their clip's clock, pictures compare
// under the pointer, and the silk logo is live.
import { mountLogo } from './logo.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ── the logo, top and bottom ──
mountLogo($('#logo'));
mountLogo($('#logo2'));

// ── the bar: solid once the page moves; the chapter in view is underlined ──
const bar = $('#bar');
const solid = () => bar.classList.toggle('solid', scrollY > 24);
addEventListener('scroll', solid, { passive: true }); solid();
const navs = $$('[data-nav]'), inView = new Set();
const chapterIO = new IntersectionObserver((es) => {
  for (const e of es) e.isIntersecting ? inView.add(e.target.dataset.chapter) : inView.delete(e.target.dataset.chapter);
  navs.forEach((a) => a.classList.toggle('on', inView.has(a.dataset.nav)));
}, { rootMargin: '-48% 0px -48% 0px' });
$$('[data-chapter]').forEach((c) => chapterIO.observe(c));

// ── clips: a source only when near, playing only while visible ──
const load = (v) => { if (!v.getAttribute('src') && v.dataset.src) { v.src = v.dataset.src; v.load(); } };
const tryPlay = (v) => { const p = v.play(); if (p) p.catch(() => {}); };
const nearIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) load(e.target); }), { rootMargin: '600px 0px' });
const playIO = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) { load(v); if (!reduced || v.dataset.user) tryPlay(v); }
  else v.pause();
}), { threshold: 0.3 });
function watch(v) { nearIO.observe(v); playIO.observe(v); }
// with reduced motion nothing starts by itself: a click plays or pauses
if (reduced) document.addEventListener('click', (e) => {
  const v = e.target.closest('video[data-clip]'); if (!v) return;
  v.dataset.user = '1'; load(v); v.paused ? tryPlay(v) : v.pause();
});

// ── Control: one sticky stage beside the steps on wide screens, a clip under each step on narrow ones ──
const stage = $('#stage');
const wide = matchMedia('(min-width: 861px)');
const mk = (name) => {
  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.poster = `m/r/${name}.webp`; v.dataset.src = `m/r/${name}.mp4`;
  return v;
};
const stageVids = {};
for (const st of $$('.step')) {
  const name = st.dataset.shot;
  const sv = mk(name); stage.appendChild(sv); stageVids[name] = sv;
  const mv = mk(name); mv.dataset.clip = ''; mv.style.aspectRatio = '1360 / 1080';
  st.querySelector('.clip.m').appendChild(mv);
}
let active = null, scrollyOn = false;
function setActive(name) {
  if (name === active) return;
  active = name;
  $$('.step').forEach((s) => s.classList.toggle('on', s.dataset.shot === name));
  for (const [n, v] of Object.entries(stageVids)) {
    const on = n === name; v.classList.toggle('on', on);
    if (on && wide.matches && scrollyOn) { load(v); v.currentTime = 0; if (!reduced) tryPlay(v); }
    else v.pause();
  }
  // warm the next shot, once the stage is on screen
  const names = Object.keys(stageVids), i = names.indexOf(name);
  if (scrollyOn && wide.matches && names[i + 1]) { const nv = stageVids[names[i + 1]]; nv.preload = 'auto'; load(nv); }
}
const stepIO = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) setActive(e.target.dataset.shot);
}, { rootMargin: '-50% 0px -50% 0px' });
$$('.step').forEach((s) => stepIO.observe(s));
new IntersectionObserver(([e]) => {
  scrollyOn = e.isIntersecting;
  const v = active && stageVids[active];
  if (!v) return;
  if (scrollyOn && wide.matches && !reduced) { load(v); tryPlay(v); } else v.pause();
}).observe($('.scrolly'));
if (!active) setActive($('.step').dataset.shot);

$$('video[data-clip]').forEach(watch);

// ── captions on their clip's clock: the line being said is black, the others wait in grey ──
for (const box of $$('.lines[data-for]')) {
  const v = document.getElementById(box.dataset.for);
  const lines = $$('.line', box), ts = lines.map((l) => +l.dataset.t);
  const paint = () => {
    const t = v.currentTime || 0; let k = 0;
    ts.forEach((x, i) => { if (t >= x) k = i; });
    lines.forEach((l, i) => l.classList.toggle('on', i === k));
  };
  paint();
  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
    const tick = () => { paint(); v.requestVideoFrameCallback(tick); };
    v.requestVideoFrameCallback(tick);
  } else v.addEventListener('timeupdate', paint);
  if (reduced) lines.forEach((l) => l.classList.add('on'));
}

// ── clips that follow a lead clip frame for frame (Copy: the dance and the dancer; Replace: the two takes) ──
for (const lead of $$('video[data-lead]')) {
  const group = lead.closest('.copy-grid, .swap');
  const fol = $$('video[data-follow]', group);
  fol.forEach((f) => { f.loop = true; });
  lead.addEventListener('play', () => fol.forEach((f) => { load(f); f.currentTime = lead.currentTime; tryPlay(f); }));
  lead.addEventListener('pause', () => fol.forEach((f) => f.pause()));
  const sync = (t) => fol.forEach((f) => { if (f.readyState >= 2 && Math.abs(f.currentTime - t) > 0.05) f.currentTime = t; });
  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
    const tick = (_, m) => { sync(m.mediaTime); lead.requestVideoFrameCallback(tick); };
    lead.requestVideoFrameCallback(tick);
  } else lead.addEventListener('timeupdate', () => sync(lead.currentTime));
}

// ── compare: the result wipes in once, then follows the pointer (drag on touch) ──
function scrub(el, { onX, onLeave, axis = 'x' }) {
  let dragging = false;
  const at = (e) => {
    const r = el.getBoundingClientRect();
    return Math.max(0, Math.min(1, axis === 'x' ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height));
  };
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') onX(at(e)); });
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || dragging) onX(at(e)); });
  el.addEventListener('pointerdown', (e) => { dragging = true; onX(at(e)); });
  const up = () => { if (dragging) { dragging = false; onLeave?.(true); } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') onLeave?.(false); });
}
function tween(from, to, ms, step, done) {
  if (reduced) { step(to); done?.(); return () => {}; }
  const t0 = performance.now(); let raf;
  const f = (now) => { const k = Math.min(1, (now - t0) / ms); step(from + (to - from) * easeInOut(k)); if (k < 1) raf = requestAnimationFrame(f); else done?.(); };
  raf = requestAnimationFrame(f);
  return () => cancelAnimationFrame(raf);
}
const pairIO = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  pairIO.unobserve(e.target); e.target._intro?.();
}), { threshold: 0.55 });
for (const p of $$('[data-cmp]')) {
  let x = 0, stop = () => {};
  const set = (v) => { x = v; p.style.setProperty('--x', `${v * 100}%`); };
  set(reduced ? 1 : 0);
  p._intro = () => { p.style.setProperty('--cut', 1); stop = tween(0, 1, 1100, set, () => p.style.setProperty('--cut', 0)); };
  scrub(p, {
    onX: (v) => { stop(); p.style.setProperty('--cut', 1); set(v); },
    onLeave: (touch) => { if (touch) return; stop = tween(x, 1, 500, set, () => p.style.setProperty('--cut', 0)); },
  });
  pairIO.observe(p);
}
for (const o of $$('[data-outpaint]')) {
  let e = 0, stop = () => {};
  const set = (v) => { e = v; o.style.setProperty('--e', v); };
  set(reduced ? 1 : 0);
  o._intro = () => { stop = tween(0, 1, 1300, set); };
  o.addEventListener('pointerenter', () => { stop(); stop = tween(e, 0, 450, set, () => { stop = tween(0, 1, 1300, set); }); });
  pairIO.observe(o);
}

// ── Replace: the wipe sweeps across and back on the clip's own clock; drag to hold it ──
for (const s of $$('[data-swap]')) {
  const lead = $('video[data-lead]', s);
  let held = 0;
  const set = (v) => s.style.setProperty('--x', `${v * 100}%`);
  set(0.5);
  const sweep = () => {
    if (performance.now() > held) {
      const d = lead.duration || 5.06, t = lead.currentTime || 0;
      set(0.5 - 0.5 * Math.cos((2 * Math.PI * t) / d));
    }
    if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) lead.requestVideoFrameCallback(sweep);
  };
  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) lead.requestVideoFrameCallback(sweep);
  else lead.addEventListener('timeupdate', sweep);
  scrub(s, { onX: (v) => { held = performance.now() + 2500; set(v); }, onLeave: () => { held = performance.now() + 600; } });
}

// ── sound: one voice at a time ──
const film = $('#filmVideo'), player = $('#player');
const audible = $$('video[data-audible]');
function hush(except) {
  for (const v of audible) if (v !== except && !v.muted) {
    v.muted = true; const b = v.parentElement.querySelector('.snd'); b.textContent = 'Sound on'; b.setAttribute('aria-pressed', 'false');
  }
  if (except !== film && !film.paused) film.pause();
}
for (const v of audible) {
  const b = v.parentElement.querySelector('.snd');
  b.addEventListener('click', () => {
    const on = v.muted;
    if (on) { hush(v); v.muted = false; load(v); v.currentTime = 0; tryPlay(v); }
    else v.muted = true;
    b.textContent = on ? 'Sound off' : 'Sound on'; b.setAttribute('aria-pressed', String(on));
  });
  // leaving the screen ends the sound too
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !v.muted) b.click(); }, { threshold: 0 }).observe(v);
}

// ── the film ──
$('#filmPlay').addEventListener('click', () => {
  hush(film);
  player.classList.add('playing');
  film.controls = true; film.muted = false;
  tryPlay(film);
});
film.addEventListener('play', () => hush(film));

// ── the opener: three words among the library, the pictures at different depths ──
const open = $('#open'), scatter = $('#scatter'), words = $$('.words span');
fetch('m/t/index.json').then((r) => r.json()).then((dims) => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const ids = Object.keys(dims);
  const placed = [];
  const cards = [];
  const narrow = innerWidth < 700;
  for (const id of ids) {
    const [w, h] = dims[id];
    const z = 0.35 + 0.65 * rnd();
    const cw = (narrow ? 13 + 15 * z : 5.5 + 8.5 * z); // vw
    const ch = (cw * h) / w;
    let x = 0, y = 0, ok = false;
    for (let tries = 0; tries < 40 && !ok; tries++) {
      x = -3 + rnd() * (100 - cw + 6); y = rnd() * 175; // y in vh across the section
      ok = placed.every((p) => x + cw < p.x - 1 || x > p.x + p.w + 1 || y + ch * 0.9 < p.y || y > p.y + p.h * 0.9);
    }
    placed.push({ x, y, w: cw, h: ch });
    const img = new Image();
    img.src = `m/t/${id}.webp`; img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
    img.style.width = `${cw}vw`; img.style.aspectRatio = `${w} / ${h}`;
    img.style.opacity = (0.55 + 0.45 * z).toFixed(2);
    img.style.zIndex = String(Math.round(z * 10));
    scatter.appendChild(img);
    cards.push({ img, x, y, z });
  }
  let queued = false;
  const place = () => {
    queued = false;
    const r = open.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < -vh || r.top > 2 * vh) return;
    const prog = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - vh)));
    for (const c of cards) {
      const lift = reduced ? 0 : (c.z - 0.6) * prog * 70; // nearer pictures pass faster
      c.img.style.transform = `translate3d(${c.x}vw, ${c.y - lift}vh, 0)`;
    }
    words.forEach((w, i) => w.classList.toggle('on', reduced || prog > 0.08 + i * 0.24));
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(place); } }, { passive: true });
  addEventListener('resize', place);
  place();
});
