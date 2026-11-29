// SuperModal page. Scroll scenes: a tall section whose stage is pinned while the scroll drives it; every state is worked
// out from the scroll position alone, so it holds going back up, after a jump and on reload. Smooth wheel scrolling (Lenis;
// touch stays native). Clips play only while on screen, captions follow their clip's clock, pictures compare under the
// pointer, and the logo (draft C) is live.
import { mountLogo } from './logo.js?v=4';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) root.classList.add('scenes');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const span = (p, a, b) => clamp((p - a) / (b - a));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const outQuart = (t) => 1 - Math.pow(1 - t, 4);

// ── smooth wheel scrolling ──
const lenis = !reduced && window.Lenis ? new window.Lenis({ autoRaf: true, lerp: 0.1, smoothWheel: true }) : null;
function scrollToY(y, immediate = false) {
  if (lenis) lenis.scrollTo(y, immediate ? { immediate: true } : { duration: 1.3, easing: easeInOut });
  else window.scrollTo({ top: y, behavior: immediate || reduced ? 'auto' : 'smooth' });
}

// ── the logo, top and bottom ──
const logo1 = mountLogo($('#logo'), { zoom: 1.3 }); // O1b: the basin fills more of its frame, as in the mockup
mountLogo($('#logo2'));

// ── the bar: solid once the page moves; the chapter in view is underlined ──
const bar = $('#bar');
const navs = $$('[data-nav]'), inView = new Set();
const chapterIO = new IntersectionObserver((es) => {
  for (const e of es) e.isIntersecting ? inView.add(e.target.dataset.chapter) : inView.delete(e.target.dataset.chapter);
  navs.forEach((a) => a.classList.toggle('on', inView.has(a.dataset.nav)));
}, { rootMargin: '-48% 0px -48% 0px' });
$$('[data-chapter]').forEach((c) => chapterIO.observe(c));

// ── the scene engine: read every scene's box, then write; one pass per frame while the page moves ──
const scenes = [];
const scene = (el, update, resize) => scenes.push({ el, update, resize });
let queued = false;
function tick() {
  queued = false;
  const vh = innerHeight, rs = scenes.map((s) => s.el.getBoundingClientRect());
  scenes.forEach((s, i) => {
    const r = rs[i], near = r.bottom > -vh * 0.5 && r.top < vh * 1.5;
    try { s.update(clamp(-r.top / Math.max(1, r.height - vh)), near); } catch (e) { console.error(e); } // one scene failing never stops the others
  });
  bar.classList.toggle('solid', scrollY > 24);
}
const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', () => { scenes.forEach((s) => s.resize?.()); schedule(); });
/** the scroll position at which a scene reaches progress p */
const sceneY = (el, p) => el.getBoundingClientRect().top + scrollY + p * Math.max(0, el.offsetHeight - innerHeight);

// ── words: wrap each word of an element's text (walking its text nodes, so <b>, <span> and <br> stay) ──
function wrapWords(el, make) {
  const out = [];
  const walk = (node) => {
    for (const ch of [...node.childNodes]) {
      if (ch.nodeType === 3) {
        if (!ch.textContent.trim()) continue;
        const frag = document.createDocumentFragment();
        for (const part of ch.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); continue; }
          const { node: n, leaf } = make(part, out.length); out.push(leaf); frag.appendChild(n);
        }
        node.replaceChild(frag, ch);
      } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
    }
  };
  walk(el);
  return out;
}
// headings rise into place, word by word, the first time they come on screen
if (!reduced) {
  const rollIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('rolled'); rollIO.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  for (const el of $$('.label, .col .line, .step h2, figcaption b, .lockup .wordmark, .lockup .tag')) {
    wrapWords(el, (word, i) => {
      const o = document.createElement('span'), n = document.createElement('span');
      o.className = 'rw'; n.className = 'ri'; n.style.setProperty('--i', i); n.textContent = word; o.appendChild(n);
      return { node: o, leaf: n };
    });
    rollIO.observe(el);
  }
}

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
  // followers don't loop on their own (they'd wrap a frame or two before the lead and flash their first frame): they hold
  // their last frame until the lead wraps, then the lead's clock sends them back to the start
  fol.forEach((f) => { f.loop = false; });
  lead.addEventListener('play', () => fol.forEach((f) => { load(f); f.currentTime = lead.currentTime; tryPlay(f); }));
  lead.addEventListener('pause', () => fol.forEach((f) => f.pause()));
  const sync = (t) => fol.forEach((f) => {
    if (f.readyState < 2) return;
    if (Math.abs(f.currentTime - t) > 0.05 && !(f.ended && t > f.duration - 0.1)) f.currentTime = t;
    if (f.paused && !lead.paused && !(f.ended && t > f.duration - 0.1)) tryPlay(f);
  });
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

// ── the film: a card that grows until it fills the screen at its own shape; Play brings it to full size first ──
const filmSec = $('#film'), film = $('#filmVideo'), player = $('#player');
const FULL_AT = 0.6;
let filmFull = false;
const filmSize = () => { filmFull = player.offsetWidth >= innerWidth - 2; };
filmSize();
scene(filmSec, (p, near) => {
  if (!near || reduced) return;
  const g = easeInOut(span(p, 0, FULL_AT)), s0 = innerWidth < 700 ? 0.76 : 0.44, s = mix(s0, 1, g);
  player.style.transform = `translateY(${(1 - g) * 7}vh) scale(${s})`;
  player.style.setProperty('--r', `${mix(14, filmFull ? 0 : 14, g) / s}px`);
  player.style.setProperty('--sh', String(1 - 0.7 * g));
}, filmSize);
$('#filmPlay').addEventListener('click', () => {
  hush(film);
  filmSec.classList.add('playing');
  film.controls = true; film.muted = false;
  tryPlay(film);
  if (root.classList.contains('scenes')) { const y = sceneY(filmSec, FULL_AT); if (scrollY < y - 4) scrollToY(y); }
});
film.addEventListener('play', () => { hush(film); filmSec.classList.add('playing'); });
new IntersectionObserver(([e]) => { if (!e.isIntersecting && !film.paused) film.pause(); }).observe(player);

// ── the opening: the wordmark lifts away and the logo sinks back; then the three words light among the library,
//    the pictures rising past at different depths ──
const intro = $('#intro'), heroText = [$('.hero .wordmark'), $('.hero .tag')], kinds = $('.hero .kinds'), logoEl = $('#logo');
const wordsBox = $('#words'), words = $$('#words span'), scatter = $('#scatter');
let cards = [];
fetch('m/t/index.json').then((r) => r.json()).then((dims) => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const placed = [], narrow = innerWidth < 700;
  for (const id of Object.keys(dims)) {
    const [w, h] = dims[id];
    const z = 0.35 + 0.65 * rnd();
    const cw = narrow ? 13 + 15 * z : 5.5 + 8.5 * z; // vw
    const ch = (cw * h) / w;
    let x = 0, y = 0, ok = false;
    for (let tries = 0; tries < 40 && !ok; tries++) {
      x = -3 + rnd() * (100 - cw + 6); y = rnd() * 175; // y in vh down a column of pictures
      ok = placed.every((p) => x + cw < p.x - 1 || x > p.x + p.w + 1 || y + ch * 0.9 < p.y || y > p.y + p.h * 0.9);
    }
    placed.push({ x, y, w: cw, h: ch });
    const img = new Image();
    img.src = `m/t/${id}.webp`; img.alt = ''; img.decoding = 'async';
    img.style.width = `${cw}vw`; img.style.aspectRatio = `${w} / ${h}`;
    img.style.opacity = (0.55 + 0.45 * z).toFixed(2);
    img.style.zIndex = String(Math.round(z * 10));
    scatter.appendChild(img);
    cards.push({ img, x, y, z });
  }
  schedule();
});
scene(intro, (p, near) => {
  bar.classList.toggle('brand-on', p > 0.2);
  if (!near || reduced) { logo1?.setHidden?.(!near); return; }
  const a = easeOut(span(p, 0.02, 0.2)), b = easeInOut(span(p, 0.04, 0.26));
  heroText.forEach((el, i) => { const k = i ? easeOut(span(p, 0.04, 0.22)) : a; el.style.transform = `translateY(${-k * 9}vh)`; el.style.opacity = String(1 - k); });
  kinds.style.opacity = String(1 - span(p, 0, 0.05));
  logoEl.style.transform = `translateY(${-b * 5}vh) scale(${1 - 0.3 * b})`; logoEl.style.opacity = String(1 - b);
  logo1?.setHidden?.(b >= 1);
  wordsBox.style.opacity = String(span(p, 0.18, 0.28));
  const q = span(p, 0.16, 1);
  words.forEach((w, i) => w.classList.toggle('on', q > 0.1 + i * 0.24));
  for (const c of cards) c.img.style.transform = `translate3d(${c.x}vw, ${c.y + 106 - q * 290 * (0.7 + 0.6 * c.z)}vh, 0)`;
});

// ── the finale: the library floats in depth (as in the opening), then gathers column by column into its wall,
//    every collection in its block; drawn on a canvas from one sprite sheet ──
const gSec = $('#gather'), gc = $('#gatherCanvas'), g2 = gc.getContext('2d');
const atlas = new Image(); atlas.decoding = 'async';
let lib = null, gTiles = [], gW = 0, gH = 0, gT = 0, gLast = -1;
function gLayout() {
  if (!lib) return;
  const dpr = Math.min(2, devicePixelRatio || 1), r = gc.getBoundingClientRect();
  gW = r.width; gH = r.height; gc.width = Math.round(gW * dpr); gc.height = Math.round(gH * dpr); g2.setTransform(dpr, 0, 0, dpr, 0, 0);
  // the block arrangement that gives the biggest tiles at this shape
  const n = lib.collections.length, unit = 5 + 4 * 0.07;
  let best = null;
  for (const bc of [6, 4, 3, 2]) {
    const br = Math.ceil(n / bc), wf = bc * unit + (bc - 1) * 0.45, hf = br * unit + (br - 1) * 0.45;
    const T = Math.min((gW * 0.9) / wf, ((gH - 56) * 0.8) / hf);
    if (!best || T > best.T) best = { bc, br, T, wf, hf };
  }
  const { bc, br, T, wf, hf } = best; gT = T;
  const gap = 0.07 * T, bgap = 0.45 * T, bw = 5 * T + 4 * gap, x0 = -(wf * T) / 2, y0 = -(hf * T) / 2 + 28;
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const scale = clamp(gW / 1440, 0.55, 1.3);
  gTiles = [];
  lib.collections.forEach((_, c) => {
    const col = c % bc, row = Math.floor(c / bc);
    const land0 = mix(0.16, 0.72, bc > 1 ? col / (bc - 1) : 0) + (row * 0.02) / br;
    for (let i = 0; i < lib.counts[c]; i++) {
      const th = rnd() * Math.PI * 2, rr = 0.25 + 0.75 * Math.sqrt(rnd());
      const land = land0 + ((i % 5) + Math.floor(i / 5)) * 0.0035;
      gTiles.push({
        sx: i * lib.cell, sy: c * lib.cell,
        gx: x0 + col * (bw + bgap) + (i % 5) * (T + gap) + T / 2, gy: y0 + row * (bw + bgap) + Math.floor(i / 5) * (T + gap) + T / 2,
        fx: Math.cos(th) * rr * gW * 0.56, fy: Math.sin(th) * rr * gH * 0.52, fs: (34 + 40 * rnd()) * scale,
        land, born: land - 0.13 - (0.06 + 0.2 * rnd()),
        v: lib.vstart && i >= lib.vstart[c] ? [(i - lib.vstart[c]) * lib.cell, c * lib.cell] : null, // a clip: its cell in clips.mp4
      });
    }
  });
  gTiles.sort((a, b) => a.fs - b.fs);
  gLast = -1;
}
// v7 (Jos: "it's all images"): the clips among the tiles play, drawn from one looping video sprite (m/lib/clips.mp4,
// a row per collection) while the finale is on screen; with reduced motion, or until it can play, they are stills
const gVid = document.createElement('video'); gVid.muted = true; gVid.loop = true; gVid.playsInline = true; gVid.preload = 'none';
gVid.setAttribute('aria-hidden', 'true'); Object.assign(gVid.style, { position: 'absolute', width: '1px', height: '1px', opacity: '0', pointerEvents: 'none' });
let gVidOn = false, gRaf = 0;
const blit = (t, x, y, s) => (t.v && gVidOn && gVid.readyState >= 2
  ? g2.drawImage(gVid, t.v[0], t.v[1], lib.cell, lib.cell, x, y, s, s)
  : g2.drawImage(atlas, t.sx, t.sy, lib.cell, lib.cell, x, y, s, s));
function gDraw(p) {
  if (!lib || !atlas.complete || !atlas.naturalWidth || !gW) return;
  if (p === gLast) return; gLast = p;
  g2.clearRect(0, 0, gW, gH);
  const push = 1 + 0.05 * span(p, 0.74, 1), cx = gW / 2, cy = gH / 2;
  const fly = [];
  for (const t of gTiles) {
    if (p < t.born) continue;
    const u = outQuart(span(p, t.land - 0.13, t.land));
    if (u >= 1) { const s = gT * push; blit(t, cx + t.gx * push - s / 2, cy + t.gy * push - s / 2, s); continue; }
    fly.push([t, u]);
  }
  // the ones still in the air go over the wall
  for (const [t, u] of fly) {
    const d = clamp(Math.min(p, t.land - 0.13) - t.born) * 2.2; // the slow approach while it floats
    const fx = t.fx * (1 + 0.35 * d), fy = t.fy * (1 + 0.35 * d), fs = t.fs * (1 + 1.1 * d);
    const x = mix(fx, t.gx * push, u), y = mix(fy, t.gy * push, u), s = mix(fs, gT * push, u);
    g2.globalAlpha = clamp((p - t.born) / 0.03);
    blit(t, cx + x - s / 2, cy + y - s / 2, s);
  }
  g2.globalAlpha = 1;
}
let gP = 1;
fetch('m/lib/index.json').then((r) => r.json()).then((j) => { lib = j; gLayout(); gDraw(reduced ? 1 : gP); });
atlas.onload = () => { gLast = -1; gDraw(reduced ? 1 : gP); };
new IntersectionObserver(([e]) => { if (e.isIntersecting && !atlas.src) atlas.src = 'm/lib/atlas.webp'; }, { rootMargin: '1500px 0px' }).observe(gSec);
const gTick = () => { gRaf = 0; if (!gVidOn) return; gLast = -1; gDraw(reduced ? 1 : gP); gRaf = requestAnimationFrame(gTick); };
if (!reduced) new IntersectionObserver(([e]) => {
  if (e.isIntersecting) {
    if (!gVid.src) { gSec.append(gVid); gVid.src = 'm/lib/clips.mp4'; }
    gVid.play().then(() => { gVidOn = true; if (!gRaf) gRaf = requestAnimationFrame(gTick); }).catch(() => {});
  } else { gVid.pause(); gVidOn = false; gLast = -1; gDraw(gP); }
}).observe(gSec);
scene(gSec, (p, near) => { gP = reduced ? 1 : p; if (near) gDraw(gP); }, () => { gLayout(); gDraw(gP); });

// ── the promise lights word by word as the scroll goes through it ──
const promiseWords = reduced ? [] : $$('.promise p').flatMap((el) => wrapWords(el, (word) => { const n = document.createElement('span'); n.className = 'mw'; n.textContent = word; return { node: n, leaf: n }; }));
scene($('#promise'), (p, near) => {
  if (!near || reduced) return;
  const n = Math.round(promiseWords.length * span(p, 0.1, 0.75));
  promiseWords.forEach((w, i) => w.classList.toggle('lit', i < n));
});

// ── links inside the page: the film opens at full size; a hash on arrival lands in the same place ──
function targetY(id) {
  const el = id && document.getElementById(id);
  if (!el) return null;
  if (id === 'intro') return 0;
  if (id === 'film' && root.classList.contains('scenes')) return sceneY(filmSec, FULL_AT);
  return el.getBoundingClientRect().top + scrollY - 56;
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href').slice(1), y = targetY(id); if (y == null) return;
  e.preventDefault(); history.replaceState(null, '', '#' + id); scrollToY(y);
});
const toHash = () => { const y = targetY(location.hash.slice(1)); if (y != null) { scrollToY(y, true); schedule(); } };
// after the browser's own jump to the anchor (it can come after load), and on a hash change within the page
if (location.hash) addEventListener('load', () => setTimeout(toHash, 80), { once: true });
addEventListener('hashchange', toHash);

tick();
