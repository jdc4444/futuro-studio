import assert from 'node:assert/strict';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { workingPlates } from '../public/dao/working-plates.js';

const { chromium } = await import(process.env.PLAYWRIGHT
  ? pathToFileURL(join(process.env.PLAYWRIGHT, 'index.mjs')) : 'playwright');
const base = process.argv[2] ?? 'http://127.0.0.1:49391';
const studies = workingPlates.filter(s => s.group === 'Studies');
const browser = await chromium.launch({channel:'chromium', args:process.platform === 'darwin' ? ['--use-angle=metal'] : []});
const failures = [];
for (const width of [390, 1200]) {
  const page = await browser.newPage({viewport:{width, height:840}});
  page.setDefaultTimeout(3500);
  let name;
  page.on('pageerror', e => failures.push([name, e.message]));
  page.on('response', r => {
    if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) failures.push([name, r.status(), r.url()]);
  });
  async function visit(path, check) {
    if (process.argv[3] && !path.match(process.argv[3])) return;
    name = path;
    try {
      await page.goto(base + '/dao/' + path, {waitUntil:'domcontentloaded',timeout:30000});
      await check();
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'horizontal overflow');
      console.log('PASS',width,path);
    } catch (e) {
      failures.push([width,path,e.message.slice(0,950)]);
    }
  }
  const click = selector => page.locator(selector).click();
  async function sequence(ids) {
    for (const id of ids.split(' ')) await click('#'+id);
  }
  await visit('?index=1&plates=studies',async () => {
    const entries = page.locator('#index .entry:visible');
    await entries.first().waitFor();
    assert.equal(await entries.count(),studies.length);
    const shown = await entries.evaluateAll(list => list.map(el => [el.dataset.id,el.getAttribute('href'),el.querySelector('img').getAttribute('src')]));
    assert.deepEqual(shown.sort(),studies.map(s => [s.id,s.href,s.previewImage]).sort());
    for (const item of studies) {
      const img = await page.request.get(base + item.previewImage);
      assert(img.ok() && img.headers()['content-type'].includes('image/jpeg'),item.id);
    }
    await click('[data-id="observer-clock"]');
    await page.waitForURL('**/observer/#clock');
    await page.goBack({timeout:30000});
    await page.locator('#index [data-id="observer-clock"]').waitFor();
    assert.equal(await entries.count(),studies.length);
  });
  await visit('three-body-problem/',async () => {
    await page.locator('#world').waitFor();
    const frame = () => page.locator('#world').evaluate(el=>el.toDataURL());
    const first = await frame();
    await page.waitForTimeout(450);
    assert(first !== await frame(), 'orbit did not advance');
    await sequence('play step');
  });
  await visit('observer/',async () => {
    await sequence('next prev dim layer flip face play play index');
    assert.equal(await page.locator('#list button').count(),12);
    for (let i=0;i<12;i++) {
      if (i) await click('#index');
      await page.locator('#list button').nth(i).click();
      assert.equal(new URL(page.url()).hash,studies.filter(s=>s.id.startsWith('observer-'))[i].href.match(/#.*/)[0]);
      await sequence('next prev');
    }
  });
  await visit('migration-lineage/',async () => {
    await sequence('btn-next btn-prev btn-play btn-play btn-bits btn-tree-mode btn-homotopy btn-shelves btn-adna btn-megaliths btn-histories');
    for (const s of studies.filter(s=>s.id.startsWith('lineage-'))) {
      await click('#btn-library');
      await click('[data-study="'+s.href.split('#')[1]+'"]');
      assert(page.url().endsWith(s.href));
    }
  });
  await visit('spectral/',async () => {
    await sequence('holdBtn dimBtn layerBtn inverseBtn next-step next-step');
    assert(page.url().endsWith('#crystal'));
    await sequence('prev-step index-toggle');
    await page.locator('.card-btn').first().click();
    assert(page.url().endsWith('#fold'));
  });
  for (const file of ['calendar-3d','calendar-mesh']) {
    await visit('drawing-time/'+file+'.html',async () => {
      await sequence('split wire');
      assert.equal(await page.getAttribute('#split','aria-pressed'),'true');
      await click('#reset');
    });
  }
  await visit('drawing-time/parts-lab.html',async () => {
    await click('#paper34-separate');
    await page.selectOption('#paper34-choice','5');
    await sequence('paper34-isolate paper34-assemble restore-view paper34-mode');
    await page.waitForURL('**/calendar-3d.html');
  });
  await visit('drawing-time/',async () => {
    const date = await page.inputValue('#date');
    await sequence('prev next');
    assert.equal(await page.inputValue('#date'),date);
    for (const btn of await page.locator('[data-view]').all()) await btn.click();
  });
  for (const file of ['one-program-in-dao','dao-mesh-stage']) {
    await visit(file+'/',async () => {
      await sequence('btn-dim btn-layer i-bits i-play i-prev');
      assert(page.url().endsWith('#4'));
      await sequence('i-next i-search i-search i-index');
      assert(await page.isVisible('#library'));
      await page.locator('#shelf-grid button').last().click();
      assert(page.url().endsWith('#4'));
    });
  }
  await visit('harmonic-lattice/#harmonic-lattice-4d',async () => {
    await sequence('i-mode i-dim i-layer i-bits i-step i-prev');
    assert(page.url().endsWith('#harmonic-lattice-4d'));
  });
  for (const family of ['geometry-of-nothing','alignment','field-atlas']) {
    await visit(family+'/', async () => {
      const cards = studies.filter(s=>s.href.startsWith('/dao/'+family+'/'));
      assert.equal(await page.locator('#picker option').count(),cards.length);
      for (const card of cards) {
        const key = card.href.split('#')[1];
        await page.selectOption('#picker',key);
        assert(page.url().endsWith(card.href));
        const active = page.locator('figure:visible');
        assert.equal(await active.count(),1);
        if (key === 'valve') {
          await click('#modesChart g[data-mode="B1"] circle');
          assert.equal(await page.locator('#valveDisplay .pole-card').count(),1);
        }
        if (await page.isVisible('#zoom')) {
          assert(await active.locator('svg').first().evaluate(node => node.childElementCount > 0));
          await sequence('zoom zoom');
        }
        for (const slider of await active.locator('input[type=range]').all()) {
          await slider.press('ArrowRight');
          await slider.press('ArrowLeft');
        }
        for (const control of await active.locator('button').all()) {
          if (await control.isVisible() && await control.isEnabled()) await control.click();
        }
        if (key === 'ic') assert.equal(await page.inputValue('#icSlider'),'4000');
      }
      await sequence('forward previous');
      assert(page.url().endsWith(cards.at(-1).href));
    });
  }
  await visit('mirrors/',async () => {
    for(let i=0;i<14;i++) {
      await click('[data-map="'+i+'"]');
      assert(await page.isVisible('[data-note="'+i+'"]'));
    }
  });
  await visit('marks/',async () => {
    for (let i=0;i<15;i++) await page.locator('.panel-item').nth(i).click();
    await sequence('tog-outline tog-frame tog-color-stage');
    await page.locator('.tab-btn').nth(1).click();
    assert.equal(await page.locator('.type-card').count(),86);
    await page.locator('.tab-btn').last().click();
    assert(await page.isVisible('#gates-table'));
  });
  await visit('way-board/',async () => {
    for (const btn of await page.locator('[data-mode]').all()) await btn.click();
  });
  await visit('kinship/',async () => {
    await sequence('btn-step-c btn-step-m btn-step-w btn-comm btn-loci');
    for (const btn of await page.locator('[data-tab]').all()) await btn.click();
  });
  for (const [file,ids] of Object.entries({after:'flip',meridian:'transit east',difference:'three path reset',ember:'even lost one all reset',measure:'seven last next turn reset'})) {
    await visit('sky-count/'+file+'.html',()=>sequence(ids));
  }
  await visit('sky-count/index.html',async () => {
    await page.focus('#years');
    await page.keyboard.press('End');
    assert((await page.innerText('#out')).includes('6.0'));
  });
  await page.close();
}
await browser.close();
if (failures.length) {
  console.error(JSON.stringify(failures,null,1));
  process.exitCode = 1;
}
