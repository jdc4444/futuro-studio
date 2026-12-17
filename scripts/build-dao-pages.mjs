import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const gallery = fileURLToPath(new URL('../dist/client/dao/', import.meta.url));
const modules = ['spheres', 'counters', 'films', 'crt', 'lattices', 'changes', 'ladder-family', 'wheel', 'neural', 'harp', 'vortex-lightning', 'gears-and-rays', 'three-body', 'atlas'];
const studies = (await Promise.all(modules.map(async name =>
  (await import(pathToFileURL(join(gallery, name + '.js')))).studies
))).flat();

const assets = (await readdir(gallery)).filter(name => /\.(js|css)$/.test(name)).sort();
const contents = new Map();
const hash = createHash('sha256');
for (const name of assets) {
  const body = await readFile(join(gallery, name), 'utf8');
  contents.set(name, body);
  hash.update(name).update('\0').update(body).update('\0');
}
const version = hash.digest('hex').slice(0, 16);
for (const [name, body] of contents) {
  if (!name.endsWith('.js')) continue;
  const linked = body.replace(/((?:from\s+|import\()['"]\.\/[^'"]+\.js)(['"])/g, '$1?v=' + version + '$2');
  if (linked !== body) await writeFile(join(gallery, name), linked);
}

const index = join(gallery, 'index.html');
// The standalone CRT has a separate module graph shared by both players.
// Keep imports in sync even if a previous visit cached part of that graph.
const crt = join(gallery, 'crt');
const files = (await readdir(crt)).filter(name => /\.(js|css|html)$/.test(name)).sort();
const sources = await Promise.all(files.map(name => readFile(join(crt, name), 'utf8')));
const crtVersion = createHash('sha256').update(sources.join('\0')).digest('hex').slice(0, 16);
for (const [i, name] of files.entries()) {
  const linked = sources[i].replace(/((?:from\s+|src=|href=)['"]\.\/[\w.-]+\.(?:js|css))(['"])/g,
    '$1?v=' + crtVersion + '$2');
  if (linked !== sources[i]) await writeFile(join(crt, name), linked);
}
const template = (await readFile(index, 'utf8'))
  .replace('<html ', '<html data-study-pages ')
  .replace('href="./dao.css"', 'href="/dao/dao.css?v=' + version + '"')
  .replace('src="./dao.js"', 'src="/dao/dao.js?v=' + version + '"')
  .replace(/data-study="([^"]+)" href="#\1"/g, 'data-study="$1" href="/dao/$1/"');
await writeFile(index, template);
function escapeTitle(s) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
const ids = new Set();
for (const { id, title, standalone, sharedPage } of studies) {
  if (!/^[a-z0-9-]+$/.test(id) || ids.has(id)) throw new Error('Invalid or duplicate study ID: ' + id);
  ids.add(id);
  const dir = join(gallery, id);
  if (standalone) {
    // These originals ship with their own canvas, controls and deep link.
    if (sharedPage && sharedPage !== id) {
      const html = await readFile(join(gallery, sharedPage, 'index.html'), 'utf8');
      await mkdir(dir, { recursive: true });
      await writeFile(join(dir, 'index.html'), html.replace(/<title>.*?<\/title>/, () => '<title>' + escapeTitle(title) + ' — Dao · Futuro</title>'));
    } else {
      await readFile(join(dir, 'index.html'));
    }
    continue;
  }
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), template.replace(/<title>.*?<\/title>/,
    () => '<title>' + escapeTitle(title) + ' — Dao · Futuro</title>'));
}
console.log('Built ' + ids.size + ' Dao study pages.');
