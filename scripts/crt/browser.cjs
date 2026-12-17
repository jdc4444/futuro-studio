// Run from repo root. Set PLAYWRIGHT_PATH or install Playwright locally.
const { chromium, webkit } = require(
  process.env.PLAYWRIGHT_PATH || 'playwright',
);
const assert = require('node:assert/strict'),
  fs = require('node:fs');
const out = process.env.CRT_OUTPUT || 'outputs/dao-crt';
const url = process.argv[2] || 'http://127.0.0.1:49187/dao/crt/';
fs.mkdirSync(out, { recursive: true });
(async () => {
  const kind = process.env.ENGINE || 'chromium';
  const browser =
    kind === 'webkit'
      ? await webkit.launch()
      : await chromium.launch({
          channel: 'chromium',
          args: ['--use-angle=metal'],
        });
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 855 },
      reducedMotion: 'reduce',
    });
    const errors = [],
      screens = [],
      rows = [];
    const state = () => p.evaluate(() => window.crtStudy.state);
    const shot = async (id) => {
      await p.waitForTimeout(140);
      const data = await p.screenshot({
        path: out + '/' + kind + '-' + id + '.png',
      });
      screens.push(id);
      if (id === 'catalogue') return;
      const s = await state();
      assert.ok(
        s.draws > 0 && s.triangles > 0,
        id + ' has no rendered geometry',
      );
      const range = await p.evaluate(
        async (src) => {
          const img = new Image();
          img.src = src;
          await img.decode();
          const cv = document.createElement('canvas');
          cv.width = 640;
          cv.height = 400;
          const ctx = cv.getContext('2d');
          ctx.drawImage(img, 0, 0, 640, 400);
          const pixels = ctx.getImageData(65, 85, 350, 148).data;
          let lo = 255,
            hi = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            const n = pixels[i + 1];
            lo = Math.min(lo, n);
            hi = Math.max(hi, n);
          }
          return hi - lo;
        },
        'data:image/png;base64,' + data.toString('base64'),
      );
      assert.ok(range > 5, id + ' has no image contrast');
    };
    const until = async (fn) => p.waitForFunction(fn, null, { timeout: 9000 });
    const set = async (id, value) =>
      p.locator('#' + id).evaluate((el, v) => {
        el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }, '' + value);
    // Sample after the renderer has consumed the input, including when another
    // headless renderer is saturating the GPU.
    const rgb = () =>
      p.evaluate(async () => {
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        let arr = crtStudy.samples(),
          out = [0, 0, 0];
        for (let i = 0; i < arr.length; i += 4)
          for (let j = 0; j < 3; j++) out[j] += arr[i + j];
        return out;
      });
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.warn(e.message.slice(0, 260));
    });
    p.on('console', (m) => {
      if (m.type() === 'error' && !/favicon|404/.test(m.text())) {
        errors.push(m.text().slice(0, 230));
        console.warn(m.text().slice(0, 230));
      }
    });
    p.setDefaultTimeout(6500);
    await p.goto(url.startsWith('file:') ? url : new URL('lab.html', url).href);
    await until(() => window.crtStudy?.state.movieTime > 0.14);
    for (let film = 0; film < 3; film++) {
      await p.selectOption('#source', '' + film);
      await until(
        () => crtStudy.state.ready && crtStudy.state.movieTime > 0.21,
      );
      const a = await rgb();
      await set('seek', 260);
      await until(() => crtStudy.state.movieTime >= 3.75);
      await p.waitForTimeout(220);
      assert.notDeepEqual(await rgb(), a, 'film must move');
      if (film === 0) await shot('monitor');
      for (let m = 0; m < 8; m++) {
        await p.selectOption('#era', '' + m);
        await p.waitForTimeout(160);
        const s = await state(),
          v = await rgb();
        assert.equal(s.m, m);
        assert.equal(s.sceneId, film);
        assert.ok(s.ready && s.load > 0 && v.some((x) => x > 0));
        await p.waitForTimeout(168);
        let later = await rgb();
        if (later.every((value, index) => value === v[index])) {
          await set('seek', m % 2 === 0 ? 585 : 235);
          await p.waitForTimeout(270);
          later = await rgb();
        }
        assert.notDeepEqual(
          later,
          v,
          'no signal change for ' + film + ' in mode ' + m,
        );
        if ([1, 2, 3].includes(m) && m !== 1)
          assert.ok(Math.abs(v[0] - v[1]) < v[0] * 0.02);
        if (film === 0 && [0, 1, 2, 4, 5].includes(m)) await shot('era-' + m);
        rows.push([film, m, s.movieTime, s.load]);
      }
      console.log(kind, 'film', film + 1, 'all 8 modes');
    }
    await p.selectOption('#era', 'tour');
    await until(() => crtStudy.state.tour && crtStudy.state.m === 0);
    await shot('timeline');
    await until(() => crtStudy.state.m === 1);
    await p.click('#play');
    const paused = await state();
    await p.waitForTimeout(180);
    assert.equal((await state()).movieTime, paused.movieTime);
    await p.selectOption('#era', '5');
    assert.equal((await state()).tour, false);
    await p.locator('#views button').first().click();
    await p.click('#play');
    await p.selectOption('#source', '6');
    await p.click('#panel');
    await p.click('[data-tab=scope]');
    await p.selectOption('#route', 'red');
    await p.click('#break');
    await p.waitForTimeout(130);
    let [r, g, b] = await rgb();
    assert.equal(r, 0);
    assert.ok(g > 1e6 && b > 1e6);
    await shot('open-red');
    await p.click('#break');
    await p.waitForTimeout(140);
    assert.ok((await rgb())[0] > 1e6);
    await p.fill('#find', 'R105');
    await p
      .locator('#partResults button')
      .filter({ hasText: 'neck.R105' })
      .click();
    await p.waitForTimeout(120);
    assert.equal((await state()).selected, 'neck.R105');
    await shot('probe');
    assert.ok(await p.locator('#partKnob').isVisible());
    const prior = await rgb();
    await set('partAdjust', 0.7);
    await p.waitForTimeout(180);
    const next = await rgb();
    // Shared high-voltage sag changes the unadjusted channels by a fraction of one code.
    const stable = (v, i) => Math.abs(v[i] / prior[i] - 1) < 0.005;
    assert.ok(next[0] < prior[0] * 0.85 && stable(next, 1) && stable(next, 2));
    await set('partAdjust', 1);
    await p.locator('#path button').filter({ hasText: 'neck.R114' }).click();
    await set('partAdjust', 4900);
    await p.waitForTimeout(140);
    const after = await rgb();
    assert.ok(
      Math.abs(after[0] / prior[0] - 233 / 255) < 0.012 &&
        stable(after, 1) &&
        stable(after, 2),
    );
    await set('partAdjust', 2500);
    await p.click('#lineStep');
    let s = await state();
    assert.ok(!s.playing && s.slow);
    await p.click('[data-tab=tune]');
    await set('p-b1', 145);
    await until(() => crtStudy.state.status.includes('trip'));
    assert.deepEqual(await rgb(), [0, 0, 0]);
    await p.click('#power');
    await set('p-b1', 120);
    await p.waitForTimeout(280);
    await p.click('#power');
    await until(() => crtStudy.state.status === 'Locked');
    await p.click('#reset');
    await p.selectOption('#lighting', '.115');
    await shot('night');
    await p.selectOption('#lighting', '1.65');
    await shot('workbench');
    await p.selectOption('#lighting', '1');
    await p.click('[data-tab=scope]');
    await p.selectOption('#scopeMode', 'decay');
    await until(() =>
      (document.getElementById('crt-host')?.shadowRoot || document)
        .querySelector('#traceUnits')
        .textContent.includes('200'),
    );
    await shot('p22');
    await p.selectOption('#scopeMode', 'v(hot)');
    await until(() =>
      (document.getElementById('crt-host')?.shadowRoot || document)
        .querySelector('#traceUnits')
        .textContent.includes('62.5'),
    );
    await shot('flyback-trace');
    await p.selectOption('#scopeMode', 'i(lv1)');
    await until(() =>
      (document.getElementById('crt-host')?.shadowRoot || document)
        .querySelector('#traceUnits')
        .textContent.includes('16.5'),
    );
    await p.selectOption('#scopeMode', 'live');
    await p.click('#solved');
    await until(
      () => crtStudy.state.rasters === 360 && crtStudy.state.captureIndex > 0,
    );
    let ref = await state();
    assert.ok(ref.reference && ref.m === 5 && ref.steps > 2.5e8);
    const still = await rgb();
    await p.waitForTimeout(270);
    assert.notDeepEqual(await rgb(), still);
    await p.click('#play');
    await set('seek', 0);
    await until(() => crtStudy.state.captureIndex === 0);
    await shot('reference');
    await p.click('#panel');
    assert.equal(await p.locator('#p-red').isDisabled(), true);
    await p.click('[data-tab=scope]');
    await p.click('#instant');
    await set('phase', 37244);
    await until(() => crtStudy.state.instant);
    await shot('instant');
    await p.click('#instant');
    await p.click('#slow');
    await p.click('[data-close="study-sheet"]');
    await p.selectOption('#era', '3');
    await until(
      () =>
        crtStudy.state.m === 3 &&
        crtStudy.state.reference &&
        crtStudy.state.ready,
    );
    await set('seek', 251);
    await until(() => crtStudy.state.captureIndex === 90);
    for (let id = 0; id < 8; id++) {
      await p.selectOption('#era', String(id));
      const s = await state();
      assert.ok(
        s.reference && s.m === id && s.captureIndex === 90 && !s.playing,
      );
      assert.ok(
        (await rgb()).some((x) => x > 1000),
        'Empty capture in style ' + id,
      );
    }
    await p.click('#compare');
    await until(() => crtStudy.state.comparing);
    assert.equal(await p.locator('#wall button').count(), 8);
    await shot('all-styles');
    await p.click('[data-zoom="12"]');
    await shot('detail');
    await p.click('[data-zoom="1"]');
    await p.setViewportSize({ width: 390, height: 844 });
    await shot('all-styles-phone');
    await p.locator('#wall button').nth(5).click();
    await until(() => !crtStudy.state.comparing && crtStudy.state.m === 5);
    assert.equal((await state()).captureIndex, 90);
    await p.setViewportSize({ width: 1280, height: 855 });
    await set('seek', 1000);
    await until(() => crtStudy.state.captureIndex === 359);
    await p.click('#play');
    await until(() => crtStudy.state.captureIndex < 24 && crtStudy.state.ready);
    await p.click('#play');
    assert.ok((await state()).resident <= 3);
    await p.selectOption('#source', '0');
    await until(() => crtStudy.state.ready && !crtStudy.state.reference);
    await p.selectOption('#era', '5');
    await p.click('#panel');
    assert.equal(await p.locator('#p-red').isDisabled(), false);
    await p.click('[data-tab=build]');
    await set('buildTime', 525);
    await shot('assembly');
    await p.click('#complete');
    await p.click('[data-close="study-sheet"]');
    await p.selectOption('#source', '1');
    await p.click('#play');
    await until(() => crtStudy.state.movieTime > 0.22);
    for (const [i, k] of [
      'front',
      'glass',
      'rear',
      'section',
      'main',
      'copper',
      'neck',
      'gun',
      'mask',
      'phosphors',
      'yoke',
      'saddles',
      'flyback',
      'degauss',
    ].entries()) {
      await p.locator('#views button').nth(i).click();
      await p.waitForTimeout(100);
      if (i === 3) {
        await p.click('#panel');
        await p.click('[data-tab=scope]');
        await set('phase', 31082);
        await p.click('[data-close="study-sheet"]');
      }
      if (i === 9) await p.selectOption('#source', '5');
      await shot(k);
      if (i === 12) {
        await p.click('#peel');
        await shot('auxiliary');
        await p.click('#peel');
        await shot('primary');
        await p.click('#peel');
      }
    }
    await p.locator('#views button').nth(2).click();
    await p.click('#layer');
    await shot('exploded');
    assert.ok((await state()).leads > 30);
    for (let k of ['lines', 'points', 'solid']) {
      await p.click('#dim');
      await shot(k);
    }
    await p.click('#inverse');
    await shot('light');
    await p.click('#inverse');
    await p.click('#layer');
    await p.setViewportSize({ width: 390, height: 844 });
    await p.locator('#views button').first().click();
    await p.selectOption('#source', '0');
    await p.click('#play');
    await until(() => crtStudy.state.movieTime > 0.22);
    await shot('phone');
    const noOverlap = await p.evaluate(() => {
      const boxes = Array.from(
        (
          document.getElementById('crt-host')?.shadowRoot || document
        ).querySelectorAll('#views button'),
        (o) => o.getBoundingClientRect(),
      );
      return boxes.every(
        (b, i) => !i || b.y > boxes[i - 1].y || b.x >= boxes[i - 1].right - 0.1,
      );
    });
    assert.ok(noOverlap);
    await p.click('#panel');
    await p.click('[data-tab=scope]');
    await shot('phone-scope');
    await p.click('[data-close="study-sheet"]');
    await p.click('#libraryButton');
    await p.locator('#cards button').nth(2).click();
    await until(() => crtStudy.state.movieTime > 0.16);
    console.log(
      kind,
      'electronics, power cycle, cameras, mobile and source picker passed',
    );
    if (!url.startsWith('file:')) {
      await p.setViewportSize({ width: 1250, height: 830 });
      await p.goto(new URL('/dao/', url).href);
      await p.click('#index-toggle');
      await p.fill('#dao-search', 'cathode');
      await p.waitForTimeout(600);
      await shot('catalogue');
      let entry = p.locator('a[data-id="crt"]');
      assert.equal(await entry.count(), 1);
      await entry.locator('img').evaluate((el) => el.decode());
      assert.ok(
        await entry.locator('img').evaluate((el) => el.naturalWidth > 0),
      );
      await entry.click();
      await until(() => window.sevenStudy?.state.ready);
      console.log('Gallery navigation passed');
    }
    fs.writeFileSync(
      out + '/' + kind + '-checks.json',
      JSON.stringify(
        { screens, rows, errors, steps: ref.steps, rasters: ref.rasters },
        null,
        2,
      ),
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
