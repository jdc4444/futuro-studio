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

try {
  for (const [name, viewport] of Object.entries({
    desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 },
  })) {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    const response = await page.goto(`${base}/dao/human-population-atlas/`);
    assert.equal(response.status(), 200);
    await page.locator('#atlas-handoff').waitFor({ state: 'visible' });
    assert.equal(await page.title(), 'Human Population Atlas — Dao · Futuro');
    assert.equal(await page.locator('#atlas-scenes button[aria-pressed=true]').textContent(), views[0]);
    const distinctFrames = new Set();
    for (const title of views) {
      const button = page.getByRole('button', { name: title, exact: true });
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'), 'true', title);
      const shot = await page.locator('#world').evaluate(canvas => {
        const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        let ink = 0, weighted = 0;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i]) { ink++; weighted = (weighted + i) % 1000000007; }
        }
        return { ink, weighted };
      });
      assert(shot.ink > 100, `${name} ${title} must draw visible marks`);
      distinctFrames.add(`${shot.ink}:${shot.weighted}`);
      if (shots && (title === 'Founding sites' || title === 'Pass and confirm')) {
        await page.screenshot({ path: join(shots, `${name}-${title.split(' ')[0].toLowerCase()}.png`) });
      }
    }
    assert.equal(distinctFrames.size, views.length);
    assert.equal(new URL(page.url()).searchParams.get('turn'), String(views.length - 1));
    await page.reload();
    await page.locator('#atlas-handoff').waitFor({state:'visible'});
    assert.equal(await page.locator('#atlas-scenes button[aria-pressed=true]').textContent(), views.at(-1));
    await page.getByText('Sources and coverage', { exact: true }).click();
    assert((await page.locator('#atlas-export').textContent()).includes(atlas.catalog_sha256.slice(0, 12)));
    assert.equal(await page.locator('#atlas-evidence li').count(),
      atlas.founding_sites.length + atlas.sources.length + atlas.verification.open.length);
    for (const gap of atlas.verification.open) {
      assert(await page.getByText(gap, { exact: true }).isVisible(), gap);
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`PASS ${name}: all ${views.length} views, distinct frames, manifest and coverage`);
  }
} finally {
  await browser.close();
}
