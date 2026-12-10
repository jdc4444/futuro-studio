// Run against a built site with playwright-cli and Chromium installed.
import { execFileSync } from 'node:child_process';

async function checkSpecimens(page) {
  await page.waitForSelector('#grid button');
  const typefaces = new Map(await page.evaluate(async () => {
    const { forms, faces } = await (await fetch('./repertoire.json')).json();
    return forms.map(([form, , , face]) => [form, faces[face]]);
  }));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument');
  const seen = new Set();
  const errors = [];
  let visibleMarks = 0;
  while (true) {
    const marks = await page.locator('#grid button').evaluateAll(async buttons => {
      document.querySelector('#grid').getBoundingClientRect();
      await document.fonts.ready;
      return buttons.map(b => [b.dataset.form, b.firstChild.classList.contains('code-label')]);
    });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', {
      nodeId: root.nodeId, selector: '#grid button .glyph-ink',
    });
    for (const [i, [form, label]] of marks.entries()) {
      seen.add(form);
      if (label) continue;
      visibleMarks++;
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: nodeIds[i] });
      const expected = typefaces.get(form);
      if (!fonts.some(f => f.familyName.includes(expected)) || fonts.some(f => !f.isCustomFont)) {
        errors.push([form, expected, fonts.map(f => f.familyName).join(' + ')]);
      }
    }
    if (await page.locator('#next').isDisabled()) break;
    await page.locator('#next').click();
  }
  if (errors.length || seen.size !== typefaces.size) {
    throw new Error(seen.size + ' entries inspected. Font mismatches: ' + JSON.stringify(errors));
  }
  return visibleMarks + ' visible specimens rendered with their assigned web fonts. ' +
    (seen.size - visibleMarks) + ' spacing, control and private-use specimens used labels.';
}

const url = process.argv[2];
if (!url) throw new Error('Pass the URL of the glyph standard.');
const session = '-s=gf' + process.pid;
const run = (...args) => execFileSync('playwright-cli', [session, ...args], { encoding: 'utf8' });
try {
  run('open', url);
  const result = run('run-code', checkSpecimens.toString()).split('### Ran Playwright code')[0];
  if (!result.includes('### Result')) throw new Error(result);
  console.log(result.trim());
} finally {
  run('close');
}
