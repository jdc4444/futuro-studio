import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { atlas } from '../public/dao/atlas-data.js';

const { chromium } = await import(process.env.PLAYWRIGHT
  ? pathToFileURL(join(process.env.PLAYWRIGHT, 'index.mjs')) : 'playwright');
const base = process.argv[2] ?? 'http://127.0.0.1:18766';
const shots = process.argv[3];
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const views = ['Founding sites', 'Revisions', 'Map coverage', 'Demography', 'Calibration', 'Pass and confirm'];
const canvasState = page => page.locator('#world').evaluate(canvas => {
  const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let ink = 0, position = 0;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i]) { ink++; position = (position + i * rgba[i]) % 1000000007; }
  }
  return { ink, position };
});

async function orbit(page, touch) {
  const { x, y, width, height } = await page.locator('#world').boundingBox();
  const start = { x: Math.round(x + width * .46), y: Math.round(y + height * .48) };
  const target = { x: start.x + Math.min(130, Math.floor(width * .29)), y: start.y + 27 };
  if (touch) {
    const client = await page.context().newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [target] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(target.x, target.y, { steps: 6 });
    await page.mouse.up();
  }
}

try {
  for (const [name, viewport] of Object.entries({
    desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 },
  })) {
    const touch = name === 'mobile';
    const page = await browser.newPage({ viewport, hasTouch: touch, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    const response = await page.goto(`${base}/dao/human-population-atlas/`);
    assert.equal(response.status(), 200);
    await page.locator('#atlas-handoff').waitFor({ state: 'visible' });
    assert.equal(await page.title(), 'Human Population Atlas — Dao · Futuro');
    assert.equal(await page.locator('#atlas-scenes button[aria-pressed=true]').textContent(), 'Map coverage');
    assert((await page.locator('#atlas-facts').textContent()).includes(atlas.site_coverage.located_sites.toLocaleString('en')));
    const initial = await canvasState(page);
    assert(initial.ink > 1000, `${name} globe must draw visible geography`);
    if (shots) await page.screenshot({ path: join(shots, `${name}-globe.png`) });
    await orbit(page, touch);
    assert.notDeepEqual(await canvasState(page), initial, `${name} drag must orbit the globe`);
    assert.equal(await page.locator('#atlas-scenes button[aria-pressed=true]').textContent(), 'Map coverage');
    const afterDrag = await canvasState(page);
    await page.getByRole('button', {name:'Play', exact:true}).click();
    await page.waitForTimeout(800);
    await page.getByRole('button', {name:'Pause', exact:true}).click();
    assert.notDeepEqual(await canvasState(page), afterDrag, `${name} Play must spin the globe`);
    assert.equal(await page.locator('#atlas-scenes button[aria-pressed=true]').textContent(), 'Map coverage');

    for (const title of views) {
      const button = page.getByRole('button', { name: title, exact: true });
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'), 'true', title);
      assert((await canvasState(page)).ink > 1000, `${name} ${title} must keep the globe visible`);
      assert((await page.locator('#atlas-facts dd').count()) > 0, title);
    }
    assert.equal(new URL(page.url()).searchParams.get('turn'), String(views.length - 1));
    await page.reload();
    await page.locator('#atlas-handoff').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#atlas-scenes button[aria-pressed=true]').textContent(), views.at(-1));
    assert.equal(await page.locator('#atlas-facts [data-passed=true]').count(), 2);
    assert.equal(await page.locator('#atlas-facts [data-passed=false]').count(), 3);
    if (shots) await page.screenshot({ path: join(shots, `${name}-pass.png`) });
    await page.getByText('Sources and coverage', { exact: true }).click();
    assert((await page.locator('#atlas-export').textContent()).includes(atlas.catalog_sha256.slice(0, 12)));
    assert.equal(await page.locator('#atlas-evidence li').count(),
      1 + atlas.founding_sites.length + atlas.sources.length + atlas.verification.open.length);
    assert(await page.getByRole('link', {name:'Coastline · Natural Earth'}).isVisible());
    for (const gap of atlas.verification.open) {
      assert(await page.getByText(gap, { exact: true }).isVisible(), gap);
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS ${name}: 3D globe, ${touch ? 'touch' : 'mouse'} orbit, six evidence views and final gate`);
  }
} finally {
  await browser.close();
}
