// Run after npm run build, with dist/client served on the supplied origin.
// --all opens every variant independently, including same-file hash routes.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const pw=await import(process.env.PLAYWRIGHT ? pathToFileURL(join(process.env.PLAYWRIGHT,'index.mjs')) : 'playwright');
const origin=process.argv[2] || 'http://127.0.0.1:49391';
const browser=process.argv.includes('--webkit') ? await pw.webkit.launch() :
  await pw.chromium.launch({channel:'chromium',args:process.platform==='darwin'?['--use-angle=metal']:[]});
const errors=[];
try {
  const ctx=await browser.newContext({viewport:{width:390,height:844}});
  const data=await (await ctx.request.get(origin+'/dao/navigation.json')).json();
  const ids=new Set(data.map(x=>x.id));
  const covers=data.filter(x=>!x.parent);
  assert.equal(ids.size,data.length);
  assert.equal(new Set(data.map(x=>x.href)).size,data.length);
  for(const item of data)if(item.parent)assert(covers.some(x=>x.id===item.parent),item.id);
  const page=await ctx.newPage();
  page.setDefaultTimeout(15000);
  await page.goto(origin+'/dao/?index=1');
  const gallery=page.locator('dao-browser dialog[open]');
  await gallery.waitFor();
  assert.equal(await gallery.locator('.tile').count(),covers.length);
  await gallery.locator('input').fill('Dawn at Giza');
  await gallery.locator('a[href="/dao/crt/"]').waitFor();
  await page.keyboard.press('Escape');
  await gallery.waitFor({state:'hidden'});
  await page.close();
  const core=['one-tree-both-lines','nested-spheres-carry','observer-marks','crt','work-chip-light-and-mask','instrument-carry','instrument-pulse','lineage-joined-lineage-globe','spectral-fold','wordcel-square','dao-dict-solari','claims-review','paper-10-steps','framework-harmonic','paper-giza-dawn-03','paper-44','work-film-root-2d-fluid-inversion-first-redrawing',data.at(-1).id];
  const folio=process.argv.includes('--folio');
  const queue=folio?data.filter(x=>x.href.includes('/archive/cards/')):process.argv.includes('--all')?[...data]:data.filter(x=>core.includes(x.id)||x.id.includes('draft-55')||x.id.startsWith('sun-'));
  const total=queue.length;
  let checked=0,stepped=0;
  async function worker(){
    const p=await ctx.newPage();
    p.setDefaultTimeout(10000);
    if(folio)await p.route('**/cards/*.json',async route=>{
      await new Promise(resolve=>setTimeout(resolve,250));
      await route.continue();
    });
    p.on('pageerror',e=>errors.push([p.url(),e.message]));
    while(queue.length){
      const item=queue.shift();
      try {
        await p.goto('about:blank');
        await p.goto(origin+item.href,{waitUntil:'domcontentloaded',timeout:30000});
        const root=p.locator('dao-browser');
        const dialog=root.locator('dialog[open]');
        await root.locator('#rail button').first().waitFor();
        if(item.href.includes('/archive/cards/')){
          if(folio)await p.setViewportSize({width:385,height:800});
          await p.locator('#page .card,#scale .card').first().waitFor({state:'attached'});
          if(/draft-(1[789]|2[0-3])-/.test(item.href)){
            await p.locator('#g-cards button').filter({hasText:/^mixed$/i}).click();
            const refs=await p.locator('#scale .card').evaluateAll(cards=>cards.map(c=>c.dataset.ref));
            assert.deepEqual(refs,['day-one/still/0','day-one/still/1','siberia-hills/credits']);
          }
        }
        if(item.href.includes('/glyphs/reader/'))await p.waitForFunction(()=>window.daoFrames?.()?.count>0);
        if(item.film)await p.waitForFunction(()=>document.querySelector('video')?.readyState>0);
        // Check the usable navigation, including modal transitions. The old
        // player bar stayed in the DOM but became inert under a second top bar.
        const positions=()=>root.evaluate(host=>{
          const tree=host.shadowRoot;
          const container=tree.querySelector('dialog[open]')||tree;
          return [...container.querySelectorAll('[data-level]')].map(b=>{
            const r=b.getBoundingClientRect();
            return [b.dataset.level,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)];
          });
        });
        const bar=await positions();
        assert.equal(bar.length,3);
        await root.locator('#rail [data-level=Variations]').click();
        assert.deepEqual(await positions(),bar);
        const links=await dialog.locator('.tile').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
        if(item.id==='crt')assert.equal(links.length,7);
        else {
          const family=data.filter(x=>(x.parent||x.id)===(item.parent||item.id));
          assert.deepEqual(links.sort(),family.map(x=>x.href).sort());
        }
        assert.equal(await dialog.locator('[aria-current=true]').count(),1);
        await dialog.locator('[data-level=Frames]').click();
        assert.deepEqual(await positions(),bar);
        assert.equal(await dialog.locator('h1').textContent(),item.title);
        const frames=dialog.locator('button.tile');
        const count=await frames.count();
        if(item.id==='observer-marks')assert.equal(count,101);
        if(item.id==='crt')assert.equal(count,360);
        if(count>1){
          if(['observer-marks','nested-spheres-carry','work-chip-light-and-mask'].includes(item.id)){
            await dialog.locator('.art canvas').first().waitFor();
          }
          await frames.nth(1).click();
          await dialog.waitFor({state:'hidden'});
          if(item.href.includes('/glyphs/reader/'))await p.waitForFunction(()=>window.daoFrames().index===1);
          const index=await p.evaluate(()=>window.daoFrames?.()?.index);
          if(index!=null)assert.equal(index,1);
          stepped++;
        }else await dialog.locator('#close').click();
        assert.deepEqual(await positions(),bar);
        await p.setViewportSize({width:1200,height:790});
        const wideBar=await positions();
        await root.locator('#rail [data-level=Studies]').click();
        assert.deepEqual(await positions(),wideBar);
        assert.equal(await dialog.locator('main a').count(),covers.length);
        await p.keyboard.press('Escape');
        await dialog.waitFor({state:'hidden'});
        assert.deepEqual(await positions(),wideBar);
        checked++;
        if(checked%100===0)console.log('Checked',checked,'of',total);
      }catch(e){errors.push([item.id,e.message.slice(0,360)]);console.warn(item.id,e.message.split('\n')[0])}
      finally{await p.setViewportSize({width:390,height:844})}
    }
    await p.close();
  }
  // WebKit windows share keyboard focus, including the Escape shortcut.
  const workers=process.argv.includes('--webkit')?1:process.argv.includes('--all')?4:2;
  await Promise.all(Array.from({length:workers},worker));
  console.log({covers:covers.length,versions:data.length,total,checked,stepped});
  if(errors.length){console.error(errors);process.exitCode=1}
}finally{await browser.close()}
