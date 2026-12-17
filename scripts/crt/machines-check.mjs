import { chromium, webkit } from './playwright.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const out = process.env.CRT_OUTPUT || 'outputs/dao-crt/seven';
const url = process.argv[2] || 'http://127.0.0.1:49187/dao/crt/',
  engine = process.env.ENGINE || 'chromium';
const dest = out + '/' + engine;
(async () => {
  fs.mkdirSync(dest, { recursive: true });
  const browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch({
          channel: 'chromium',
          args: ['--use-angle=metal'],
        });
  try {
    const p = await browser.newPage({ viewport: { width: 1140, height: 811 } }),
      errors = [],
      rows = [];
    p.on('pageerror', (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    p.on('console', (m) => {
      if (m.type() === 'error' && !/404|favicon/.test(m.text())) {
        console.log(m.text().slice(0, 140));
        errors.push(m.text().slice(0, 150));
      }
    });
    p.setDefaultTimeout(11000);
    const wait = () =>
      p.evaluate(
        () =>
          new Promise((ok) =>
            requestAnimationFrame(() => requestAnimationFrame(() => ok())),
          ),
      );
    const state = () => p.evaluate(() => sevenStudy.state);
    const until = (fn, x) => p.waitForFunction(fn, x, { timeout: 12000 });
    const click = async (sel) => {
      await p.locator(sel).click();
      await wait();
    };
    const snap = async (name) => {
      await p.screenshot({ path: dest + '/' + name + '.jpg', quality: 89 });
    };
    const range = async (sel, v) => {
      await p.locator(sel).evaluate((el, n) => {
        el.value = n;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }, v);
      await wait();
    };
    await p.goto(url);
    await until(
      () => window.sevenStudy?.state.ready && sevenStudy.state.time > 0.12,
    );
    if (!/[?&](machine|camera|build|layer)\b/.test(url)) {
      const opening = await state();
      assert.deepEqual([opening.id, opening.view, opening.spread], [5, 'Picture', 1]);
      assert.equal(await p.locator('#layer').getAttribute('aria-pressed'), 'true');
      await snap('opening');
    }
    await click('#play');
    await range('#time', 161);
    await until(() => sevenStudy.state.index === 161 && sevenStudy.state.ready && !sevenStudy.state.preview);
    for (let i = 0; i < 7; i++) {
      await p.locator('#receivers button').nth(i).click();
      await until(
        (id) =>
          sevenStudy.state.id === id &&
          sevenStudy.state.ready &&
          sevenStudy.state.draws > 0,
        i,
      );
      assert.equal((await state()).index, 161);
      const row = { id: i, parts: (await state()).total, views: [] };
      for (let j = 0; j < 6; j++) {
        await p.locator('#views button').nth(j).click();
        await wait();
        const s = await state();
        assert.ok(s.ready && s.draws > 0 && s.triangles > 80, i + ' ' + s.view);
        row.views.push([s.view, s.draws, s.triangles]);
        await snap(i + '-' + s.view);
        if (j === 5) {
          const r = await p.locator('#stage').boundingBox();
          for (const [x, y] of [
            [0.5, 0.41],
            [0.5, 0.5],
            [0.5, 0.67],
            [0.43, 0.49],
            [0.56, 0.55],
            [0.35, 0.47],
            [0.29, 0.56],
          ]) {
            await p.mouse.click(r.x + x * r.width, r.y + y * r.height);
            if ((await state()).picked != null) break;
          }
          const picked = (await state()).picked;
          assert.ok(Number.isInteger(picked), i + ' device picking failed');
          row.identify = await p.locator('#inspect').textContent();
          await snap(i + '-identify');
          await click('#inspect');
          assert.equal((await state()).fitted, picked + 1);
          assert.ok(
            row.identify.startsWith(await p.locator('#part').textContent()),
          );
          await click('#finish');
          await click('#construct');
        }
        if (j === 0 || j === 5) {
          await click('#construct');
          await click('#zero');
          assert.equal((await state()).fitted, 0);
          await click('#forward');
          assert.equal((await state()).fitted, 1);
          await click('#back');
          assert.equal((await state()).fitted, 0);
          const n = Math.floor((await state()).total * 0.66);
          await range('#parts', n);
          const name = await p.locator('#part').textContent();
          await click('#back');
          await click('#forward');
          assert.equal(await p.locator('#part').textContent(), name);
          await snap(i + '-' + j + '-partial');
          await click('#finish');
          assert.equal((await state()).fitted, (await state()).total);
          await click('#construct');
          await click('#layer');
          await snap(i + '-' + j + '-layer');
          await click('#layer');
        }
      }
      row.device = (await state()).total;
      await click('#panel');
      await click('#fault');
      assert.ok((await state()).fault);
      await click('#fault');
      await click('#power');
      assert.ok(!(await state()).power);
      await click('#power');
      await click('#close');
      await p.locator('#views button').nth(1).click();
      await p.selectOption('#scan', '1');
      await range('#phase', 3000);
      const a = (await state()).line;
      await click('#stepLine');
      assert.ok((await state()).line > a);
      await p.selectOption('#scan', '0');
      await click('#play');
      await until(() => sevenStudy.state.time >= 6.94);
      await click('#play');
      await range('#time', 161);
      rows.push(row);
      console.log(row.id, row.parts, row.device);
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await p.locator('#receivers button').nth(1).click();
    await click('#construct');
    await click('#finish');
    await snap('mobile');
    const boxes = await p
      .locator('#receivers button')
      .evaluateAll((list) => list.map((o) => o.getBoundingClientRect()));
    assert.ok(
      boxes.every(
        (b, i) =>
          b.left >= 0 &&
          b.right <= 391 &&
          b.bottom <= 844 &&
          (!i || b.y > boxes[i - 1].y || b.x >= boxes[i - 1].right - 0.2),
      ),
    );
    await click('#dim');
    await click('#dim');
    await click('#dim');
    await click('#inverse');
    await snap('mobile-daylight');
    await click('#list');
    await p.locator('#shelf button').nth(0).click();
    await p.selectOption('#scan', '2');
    await click('#stepLine');
    await snap('instant');
    assert.equal(await p.locator('#error').isVisible(), false);
    assert.deepEqual(errors, []);
    fs.writeFileSync(
      dest + '/report.json',
      JSON.stringify({ rows, errors }, null, 2),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
