// Package the very same player and original films for file:// review.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
const dir = 'public/dao/crt';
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
    ...[1, 2, 3].flatMap((i) => [
      './media/dawn-' + i + '.jpg',
      './media/dawn-' + i + '.webm',
    ]),
  ].map((f) => [
    f,
    data(
      f,
      f.endsWith('jpg')
        ? 'image/jpeg'
        : f.endsWith('webm')
          ? 'video/webm'
          : 'video/mp4',
    ),
  ]),
);
const js = read('player.js');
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
  ';for(const [name,value] of Object.entries(assets)){if(!value.startsWith("data:video"))continue;const [head,content]=value.split(",");const bytes=Uint8Array.from(atob(content),c=>c.charCodeAt(0));assets[name]=URL.createObjectURL(new Blob([bytes],{type:head.slice(5,-7)}))}';
const text = read('index.html')
  .replace(
    '<link rel="stylesheet" href="./style.css">',
    () => '<style>' + read('style.css') + '</style>',
  )
  .replace(
    '../drafts/geometry/archive/why-not-four/raleway.woff2',
    data('../drafts/geometry/archive/why-not-four/raleway.woff2', 'font/woff2'),
  )
  .replace(/<script src="..\/..\/motion\/three.min.js"><\/script>/, () =>
    embed(read('../../motion/three.min.js')),
  )
  .replace(/<script type="module" src=".\/player.js"><\/script>/, () =>
    embed(pack + outputFiles[0].text),
  )
  .replace(
    '<a href="/dao/" title="Dao gallery" aria-label="Dao gallery">',
    '<a href="#sources" onclick="document.getElementById(\'library\').hidden=false;return false" title="Sources" aria-label="Sources">',
  );
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, text);
console.log('Wrote', target, text.length);
