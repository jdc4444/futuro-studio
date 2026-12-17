// Exercise the portable player in a narrow, styled file viewer. Model a
// document observer which assumes inserted DOM nodes are always elements.
const { chromium, webkit } = require(
  process.env.PLAYWRIGHT_PATH || 'playwright',
);
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const file = process.argv[2],
  legacy = process.argv.includes('--legacy');
const out = process.env.CRT_OUTPUT || 'outputs/dao-crt/preview';
fs.mkdirSync(out, { recursive: true });
(async () => {
  for (const engine of [chromium, webkit]) {
    const b = await engine.launch(
      engine === chromium
        ? { channel: 'chromium', args: ['--use-angle=metal'] }
        : {},
    );
    try {
      const p = await b.newPage({
        viewport: { width: 501, height: 863 },
        reducedMotion: 'reduce',
      });
      const errors = [];
      p.on('pageerror', (err) => errors.push(err.message));
      p.setDefaultTimeout(10000);
      await p.goto(pathToFileURL(file).href);
      await p.waitForFunction(
        () =>
          (window.sevenStudy?.state.time ?? window.crtStudy?.state.movieTime) >
          0.13,
      );
      const seven = await p.evaluate(() => !!window.sevenStudy);
      await p.addStyleTag({
        content:
          'html,body{background:white!important}body{color:#f0efe9!important}',
      });
      await p.evaluate(() => {
        const observer = new MutationObserver((records) => {
          for (const record of records)
            for (const node of record.addedNodes) {
              if (node.nodeType !== 1) observer.disconnect();
              if (node.matches('img'))
                node.setAttribute('data-host-image', 'yes');
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        window.hostObserver = observer;
      });
      await p.locator('#views button').nth(2).click();
      await p.locator('#layer').click();
      await p.waitForTimeout(550);
      await p.evaluate(() => window.hostObserver.disconnect());
      const message = await p.locator('#error').textContent();
      const before = await p.evaluate(
        () => (window.sevenStudy ?? window.crtStudy).state,
      );
      const visible = await p.locator('#error').isVisible();
      const label =
        engine.name() + (legacy ? '-legacy' : seven ? '-seven' : '-preview');
      await p.screenshot({ path: out + '/' + label + '.png' });
      if (legacy) {
        if (engine === chromium)
          assert.ok(visible && message.includes('matches'));
      } else if (seven) {
        assert.equal(visible, false);
        assert.deepEqual(errors, []);
        assert.equal(before.view, 'Behind');
        assert.equal(before.spread, 1);
        const backdrop = () =>
          p
            .locator('#crt-app')
            .evaluate((el) => getComputedStyle(el).backgroundImage);
        assert.ok((await backdrop()).includes('gradient'));
        await p.locator('#inverse').click();
        assert.ok((await backdrop()).includes('252'));
        await p.locator('#time').fill('264');
        await p.waitForFunction(() => sevenStudy.state.time >= 11);
        await p.locator('#views button').last().click();
        await p.locator('#construct').click();
        await p.locator('#finish').click();
        await p.locator('#back').click();
        assert.equal(await p.evaluate(() => sevenStudy.state.fitted), 6);
        assert.deepEqual(errors, []);
      } else {
        assert.ok(!visible);
        assert.deepEqual(errors, []);
        const backdrop = await p
          .locator('#stage')
          .evaluate((c) => getComputedStyle(c).backgroundImage);
        assert.ok(backdrop.includes('gradient'));
        assert.ok(before.spread > 0 && before.view === 2);
        await p.locator('#seek').fill('740');
        await p.locator('#seek').dispatchEvent('input');
        await p.waitForFunction(() => crtStudy.state.movieTime >= 11);
        await p.waitForTimeout(130);
        const later = await p.evaluate(() => crtStudy.state);
        assert.ok(later.frames > before.frames && later.movieTime > 11);
        await p.locator('#layer').click();
        await p.locator('#inverse').click();
        assert.ok(
          await p
            .locator('#stage')
            .evaluate((c) =>
              getComputedStyle(c).backgroundImage.includes('252'),
            ),
        );
        await p.locator('#inverse').click();
        await p.locator('#views button').first().click();
        await p.waitForTimeout(200);
        assert.equal(await p.locator('#error').isVisible(), false);
        await p.screenshot({ path: out + '/' + label + '-front.png' });
      }
      const result = {
        label,
        message,
        visible,
        errors: errors.slice(0, 3),
        moving: before.playing,
        view: before.view,
        spread: before.spread,
      };
      console.log(result);
      fs.writeFileSync(
        out + '/' + label + '.json',
        JSON.stringify(result, null, 2),
      );
    } finally {
      await b.close();
    }
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
