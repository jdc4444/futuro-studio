import { makeSurface } from './surface.js';

const get = id => document.getElementById(id);
const play = get('run');
const slider = get('frame');
const canvas = get('brain');
let render, duration, totalFrames, frame = 0;
let yaw = -2.02, pitch = 0.18;
function draw() {
  if (!render) return;
  render(frame, yaw, pitch, get('vessels').checked);
  const directions = ['Anterior','Right anterior','Right','Right posterior','Posterior','Left posterior','Left','Left anterior'];
  const index = ((Math.round(yaw / (Math.PI / 4)) % 8) + 8) % 8;
  get('orientation').textContent = (Math.abs(pitch) > 1.18 ? (pitch > 0 ? 'Superior' : 'Inferior') : directions[index]) + ' view';
}
new ResizeObserver(draw).observe(canvas);
function showFrame(index) {
  frame = index; slider.value = index + 1;
  get('frame-label').value = (index + 1) + ' / ' + totalFrames;
  draw();
}
let timer;
function stop() {
  clearInterval(timer);
  timer = null;
  play.textContent = 'Play';
}
play.onclick = () => {
  if (!render) return;
  if (timer) return stop();
  play.textContent = 'Pause';
  timer = setInterval(() => showFrame((frame + 1) % totalFrames), 1000 * duration / totalFrames);
};
slider.addEventListener('input', () => {
  stop();
  showFrame(Number(slider.value) - 1);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
let pointer = null;
canvas.addEventListener('pointerdown', event => { pointer = [event.clientX,event.clientY]; canvas.setPointerCapture(event.pointerId); });
canvas.addEventListener('pointermove', event => {
  if (!pointer) return;
  yaw += (event.clientX - pointer[0]) * 0.008;
  pitch = Math.max(-1.45, Math.min(1.45, pitch + (event.clientY - pointer[1]) * 0.008));
  pointer = [event.clientX,event.clientY]; draw();
});
canvas.addEventListener('lostpointercapture', () => { pointer = null; });
for (const [id, presetYaw] of [['left',-Math.PI/2],['right',Math.PI/2],['back',Math.PI]]) {
  get(id).addEventListener('click', () => { yaw = presetYaw; pitch = 0; draw(); });
}
get('vessels').addEventListener('change', draw);
async function asset(name) {
  const response = await fetch('./' + name);
  if (!response.ok) throw new Error(name + ' could not be loaded');
  return response;
}
function status(message) { get('status').textContent = message; }
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  stop();
  render = null;
  slider.disabled = true;
  status('Graphics interrupted. Restoring the cortical surface…');
});
canvas.addEventListener('webglcontextrestored', load);
async function load() {
  const gl = canvas.getContext('webgl2', { alpha: false, depth: true, antialias: true });
  if (!gl) {
    status('The 3D cortex requires a browser with WebGL 2 graphics enabled.');
    return;
  }
  try {
    const [meta, geometry, predictions] = await Promise.all([
      asset('frames.json').then(response => response.json()),
      asset('surface.bin').then(response => response.arrayBuffer()),
      asset('prediction.rgb').then(response => response.arrayBuffer()),
    ]);
    if (meta.frames !== 24 || meta.faces !== 40960 || meta.vertices !== 20484 || !(meta.duration > 0)) {
      throw new Error('Unexpected archive dimensions');
    }
    duration = meta.duration;
    totalFrames = meta.frames;
    render = makeSurface(gl, meta, geometry, predictions);
    slider.max = totalFrames;
    slider.disabled = false;
    showFrame(frame);
    play.disabled = false;
    status('');
  } catch (error) {
    console.error(error);
    status('The archived cortical surface could not be loaded. Reload to try again.');
  }
}
load();
