import { Chassis, modes, sweep } from './circuit.js';
import { glass } from './glass.js';
import { reference, cathodes } from './reference.js';
import { scanSignal } from './rescan.js';
const T = window.THREE;
export const eraLabels = [
  '30 vertical',
  '40 lines',
  '405i',
  '525i mono',
  '525i color',
  'G07 RGB',
  '480p',
  'Unscanned',
];
export const eraDates = [
  '1920s',
  '1920s',
  '1936',
  '1941',
  '1953',
  '1982',
  'Progressive',
  '24 fps',
];
export function comparison(renderer, geometry, container, choose) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 4 / 3, 0.5, 1600);
  camera.position.set(0, 0, 526);
  const tiles = modes.map((m) => {
    const a = new Chassis(),
      surface = glass();
    a.capture = cathodes;
    a.setMode(m.id);
    surface.bind(a);
    const b = document.createElement('button');
    b.innerHTML = '<small>' + eraDates[m.id] + '</small> ' + eraLabels[m.id];
    b.onclick = () => choose(m.id);
    container.append(b);
    return { a, surface, b, last: -1 };
  });
  const face = new T.Mesh(geometry, tiles[0].surface.material);
  scene.add(face);
  function draw(t, controls, heat, hv, force) {
    // One renderer, camera and real curved faceplate mesh for all eight panes.
    renderer.autoClear = false;
    renderer.clear();
    try {
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i],
          { a, surface, b } = tile,
          m = a.m;
        const rect = b.getBoundingClientRect();
        const w = Math.min(rect.width - 6, ((rect.height - 29) * 4) / 3),
          h = w * 0.75;
        if (w < 2) continue;
        renderer.setViewport(
          rect.left + (rect.width - w) / 2,
          innerHeight - rect.top - (rect.height - 24 + h) / 2,
          w,
          h,
        );
        const frame = Math.floor(t * Math.min(24, m.hz / m.fields) + 1e-6);
        const dirty = tile.last !== frame || force;
        if (dirty) {
          a.controls = controls;
          a.heat = heat;
          a.hv = hv;
          a.state(0);
          const signal = scanSignal(m, cathodes, reference.index);
          a.process(signal, t, 1 / 24, true);
          tile.last = frame;
        }
        surface.update(a, sweep(m, t, controls), false, t, dirty, 1);
        face.material = surface.material;
        renderer.render(scene, camera);
      }
    } finally {
      renderer.autoClear = true;
      renderer.setViewport(0, 0, innerWidth, innerHeight);
    }
  }
  function zoom(value) {
    camera.clearViewOffset();
    if (value > 1) {
      // A crop of the same region on the glass, centered on the west face.
      const w = 1200 / value,
        h = 900 / value;
      camera.setViewOffset(
        1200,
        900,
        1200 * 0.38 - w / 2,
        900 * 0.465 - h / 2,
        w,
        h,
      );
    }
    camera.updateProjectionMatrix();
  }
  return { draw, zoom };
}
