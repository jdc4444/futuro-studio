// Package the very same player and original films for file:// review.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
const dir = 'public/dao/crt';
const seven = process.argv.includes('--machines');
const cssFile = seven ? 'machines.css' : 'style.css';
const target = process.argv[2] || 'outputs/dao-crt/Dawn-on-glass.html';
const read = (x) => fs.readFileSync(path.resolve(dir, x), 'utf8');
const data = (pathRef, type) =>
  'data:' +
  type +
  ';base64,' +
  fs.readFileSync(path.resolve(dir, pathRef)).toString('base64');
const media = Object.fromEntries(
  [
    '../drafts/motion/loop-giza-dawn-01-khufu-mp4.mp4',
    '../drafts/motion/loop-giza-dawn-02-khufu-mp4.mp4',
    './three-summits.mp4',
    ...fs
      .readdirSync(path.join(dir, 'media/one-sky'))
      .filter((name) => /^[0-9]{2}\.g07$/.test(name))
      .sort()
      .map((name) => './media/one-sky/' + name),
    ...[1, 2, 3].flatMap((i) => [
      './media/dawn-' + i + '.jpg',
      './media/dawn-' + i + '.webm',
    ]),
  ]
    .filter(
      (f) =>
        !seven ||
        f.endsWith('.g07') ||
        f.endsWith('dawn-1.webm') ||
        f.endsWith('01-khufu-mp4.mp4'),
    )
    .map((f) => [
      f,
      data(
        f,
        f.endsWith('g07')
          ? 'application/octet-stream'
          : f.endsWith('jpg')
            ? 'image/jpeg'
            : f.endsWith('webm')
              ? 'video/webm'
              : 'video/mp4',
      ),
    ]),
);
const js = read(seven ? 'machines.js' : 'player.js');
const { outputFiles } = await build({
  stdin: { contents: js, resolveDir: path.resolve(dir) },
  format: 'iife',
  platform: 'browser',
  bundle: true,
  write: false,
  minify: true,
});
const embed = (code) =>
  '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>';
const pack =
  'const assets=window.crtAssets=' +
  JSON.stringify(media) +
  ';for(const [name,value] of Object.entries(assets)){if(value.startsWith("data:image"))continue;const [head,content]=value.split(",");const bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0));assets[name]=URL.createObjectURL(new Blob([bytes],{type:head.slice(5,-7)}))}';
// Isolate the self-contained app from host styles, named DOM properties
// and document observers when a file viewer inserts its own scripts.
const scope = (css) =>
  css.replaceAll(':root', ':host').replace(/\bbody\b/g, '#crt-app');
const text = read(seven ? 'index.html' : 'lab.html')
  .replaceAll('href="./"', 'href="./Seven-machines.html"')
  .replace(
    '<link rel="stylesheet" href="./' + cssFile + '">',
    () =>
      '<style>html,body{margin:0}#crt-host{display:block;position:fixed;inset:0}</style>',
  )
  .replace(
    '../drafts/geometry/archive/why-not-four/raleway.woff2',
    data('../drafts/geometry/archive/why-not-four/raleway.woff2', 'font/woff2'),
  )
  .replace(
    '<body>',
    () =>
      '<body><div id="crt-host"></div><template id="crt-template"><style>' +
      scope(read(cssFile)) +
      '#crt-app{font-family:Raleway,system-ui,sans-serif;font-variant-numeric:lining-nums tabular-nums}</style><div id="crt-app">',
  )
  .replace(
    '<script src=',
    () =>
      '</div></template>' +
      embed(
        "const crtHost=document.getElementById('crt-host').attachShadow({mode:'open'});crtHost.append(document.getElementById('crt-template').content);",
      ) +
      '<script src=',
  )
  .replace(/<script src="..\/..\/motion\/three.min.js"><\/script>/, () =>
    embed(read('../../motion/three.min.js')),
  )
  .replace(
    /<script type="module" src=".\/(?:player|machines).js"><\/script>/,
    () => embed(pack + outputFiles[0].text),
  )
  .replace(
    '<a href="/dao/" title="Dao gallery" aria-label="Dao gallery">',
    '<a href="#sources" onclick="this.getRootNode().getElementById(\'library\').hidden=false;return false" title="Sources" aria-label="Sources">',
  );
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, text);
console.log('Wrote', target, text.length);
