import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, firefox, webkit, devices } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { serve } from '../scripts/serve.mjs';
import { SAMPLE, analyze } from '../core.js';

const root = process.env.ARTIFACTS ?? await mkdtemp(join(tmpdir(),'bidi-artifacts-'));
await mkdir(root,{recursive:true});
const server = serve();
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const projectErrors = [];
const unexpectedNetwork = [];
function monitor(page) {
  page.on('pageerror', e => projectErrors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') projectErrors.push(msg.text()); });
  page.on('request', r => { if (/^https?:/.test(r.url()) && (!r.url().startsWith(`${origin}/`) || r.method() !== 'GET')) unexpectedNetwork.push(r.url()); });
}
async function checkGeometry(page) {
  const geometry = await page.evaluate(() => ({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,width:innerWidth, lang:document.documentElement.lang, outside:[...document.querySelectorAll('body *')].map(el=>({id:el.id,cls:el.className,x:Math.round(el.getBoundingClientRect().left),r:Math.round(el.getBoundingClientRect().right)})).filter(el=>el.x<0 || el.r>innerWidth).slice(0,15)}));
  assert.equal(geometry.scroll, geometry.client, JSON.stringify(geometry));
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollTo(0,0));
}
async function download(page, id, name, saveAs = name) {
  const [result] = await Promise.all([page.waitForEvent('download'),page.locator(id).click()]);
  assert.equal(result.suggestedFilename(), name);
  const path = join(root,saveAs);
  await result.saveAs(path);
  return readFile(path);
}
async function paste(page, text) {
  await page.locator('#fixture').evaluate((el, text) => {
    el.select();
    const event = new Event('paste',{bubbles:true,cancelable:true});
    Object.defineProperty(event,'clipboardData',{value:{getData:() => text}});
    el.dispatchEvent(event);
  },text);
}
const createScreenshotFixture = async page => Buffer.from(await page.evaluate(() => {
  const canvas = document.createElement('canvas'); canvas.width=740; canvas.height=140;
  const c=canvas.getContext('2d'); c.fillStyle='#181721'; c.fillRect(0,0,740,140);
  c.fillStyle='#d6edab'; c.font='18px monospace'; c.fillText('SAMPLE IMAGE · NOT A TERMINAL CAPTURE',24,40);
  c.fillStyle='#f3edff'; c.font='24px monospace'; c.fillText('order #42) 49.00 SAR   تم الدفع',24,92);
  return canvas.toDataURL('image/png').split(',')[1];
}),'base64');

try {
  const engines = (process.env.TEST_ENGINES ?? 'chromium,firefox').split(',');
  for (const name of engines) {
    const type = { chromium, firefox, webkit }[name];
    const browser = await type.launch();
    try {
      const context = await browser.newContext({viewport:{width:1280,height:1000},locale:'en-US',acceptDownloads:true});
      const page = await context.newPage();
      monitor(page);
      await page.goto(origin);
      await page.locator('#fixture').waitFor();
      await page.waitForFunction(() => document.querySelector('#fixture').value.length > 0);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator('#fixture').inputValue(),SAMPLE);
      assert.equal(await page.locator('#browser-line').textContent(),SAMPLE);
      assert.equal(await page.locator('#direction-tag').textContent(),'AUTO / RTL');
      await checkGeometry(page);
      if (name === 'chromium') await page.screenshot({path:join(root,'bidi-desktop-en.png'),fullPage:true});
      await page.locator('input[value=ltr]').click();
      assert.equal(await page.locator('#browser-line').evaluate(el => getComputedStyle(el).direction),'ltr');
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.locator('#browser-line').evaluate(el => getComputedStyle(el).direction),'rtl');
      for (const bad of ['bad\rline','bad\u2028line','x'.repeat(281)]) {
        await paste(page,bad);
        assert.equal(await page.locator('#fixture').inputValue(),SAMPLE);
        assert.equal(await page.locator('#fixture-error').isVisible(),true);
      }
      const literal='  س\u064e (item #4) \u2067ع\u2069 🧪  ';
      if (name === 'chromium') {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await page.evaluate(text => navigator.clipboard.writeText(text),literal);
        await page.locator('#fixture').focus();
        await page.keyboard.press('Control+a');
        await page.keyboard.press('Control+v');
      } else await paste(page,literal);
      assert.equal(await page.locator('#fixture').inputValue(),literal);
      assert.equal(await page.locator('#controls-count').textContent(),'2');
      await page.locator('summary').click();
      assert.equal(await page.locator('#hex').textContent(),analyze(literal).hex);
      assert.equal(JSON.parse(await page.locator('#escape').textContent()),literal);
      assert.deepEqual(await download(page,'#txt','bidi-fixture.txt'),Buffer.from(literal));
      await page.locator('#shot-file').setInputFiles({name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('not a raster')});
      await page.locator('#shot-error').waitFor({state:'visible'});
      const png = await createScreenshotFixture(page);
      await page.locator('#shot-file').setInputFiles({name:'example-terminal.png',mimeType:'image/png',buffer:png});
      await page.locator('#terminal-image').waitFor({state:'visible'});
      await page.waitForFunction(() => document.querySelector('#terminal-image').naturalWidth === 740);
      if (name === 'chromium') {
        await page.screenshot({path:join(root,'bidi-evidence-desktop.png'),fullPage:true});
        await page.context().grantPermissions(['clipboard-read','clipboard-write']);
        await page.locator('#copy').click();
        const copied=await page.evaluate(() => navigator.clipboard.readText());
        assert.ok(copied.includes(literal));
        assert.ok(copied.includes('Visual evidence'));
      }
      const card = await download(page,'#png','bidi-repro-card.png');
      assert.equal(card.readUInt32BE(16),980);
      assert.ok(card.readUInt32BE(20)>400);
      await page.locator('#remove').click();
      assert.equal(await page.locator('#terminal-image').isVisible(),false);
      await page.locator('#fixture').fill('');
      assert.equal(await page.locator('#copy').isDisabled(),true);
      await page.locator('#sample').click();
      assert.equal(await page.locator('#fixture').inputValue(),SAMPLE);
      await page.locator('#language').click();
      assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
      assert.equal(await page.locator('#fixture').inputValue(),SAMPLE);
      await checkGeometry(page);
      if (name === 'chromium') {
        await page.screenshot({path:join(root,'bidi-desktop-ar.png'),fullPage:true});
        const violations = (await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations;
        assert.deepEqual(violations.map(x => ({id:x.id,nodes:x.nodes.map(y => y.target)})),[]);
      }
      await page.reload();
      await page.waitForFunction(() => document.querySelector('#fixture').value.length > 0);
      assert.equal(await page.locator('html').getAttribute('lang'),'en');
      assert.equal(await page.locator('#terminal-image').isVisible(),false);
      console.log(`${name}: main workflow passed`);
      await page.close();
      if (name === 'chromium' || name === 'webkit') {
        const mobile = await browser.newPage({...devices['iPhone 13'],locale:'ar-SA',acceptDownloads:true});
        monitor(mobile);
        await mobile.goto(origin);
        await mobile.waitForFunction(() => document.documentElement.lang === 'ar');
        await mobile.evaluate(() => document.fonts.ready);
        for (const w of [320,390]) {
          await mobile.setViewportSize({width:w,height:844});
          await checkGeometry(mobile);
          if (name === 'chromium') await mobile.screenshot({path:join(root,`bidi-mobile-${w}-ar.png`),fullPage:true});
        }
        await mobile.locator('#language').click();
        for (const w of [320,390]) {
          await mobile.setViewportSize({width:w,height:844});
          await checkGeometry(mobile);
          if (name === 'chromium') await mobile.screenshot({path:join(root,`bidi-mobile-${w}-en.png`),fullPage:true});
        }
        await paste(mobile,'ب'.repeat(280));
        await checkGeometry(mobile);
        assert.equal(await mobile.locator('#browser-line').evaluate(el => el.scrollWidth > el.parentElement.clientWidth),true);
        const cardLarge = await download(mobile,'#png','bidi-repro-card.png','bidi-repro-card-long.png');
        assert.equal(cardLarge.readUInt32BE(16),980);
        execFileSync(process.execPath,['scripts/offline.mjs',join(root,'offline.html')]);
        const offline = await browser.newPage({acceptDownloads:true});
        monitor(offline);
        await offline.goto(pathToFileURL(join(root,'offline.html')).href);
        await offline.waitForFunction(() => document.querySelector('#fixture').value.length > 0);
        assert.equal(await offline.locator('#fixture').inputValue(),SAMPLE);
        await offline.evaluate(() => Object.defineProperty(navigator,'clipboard',{value:{writeText: async () => { throw new Error('blocked'); }}}));
        await offline.locator('#copy').click();
        assert.equal(await offline.locator('dialog').isVisible(),true);
        assert.ok((await offline.locator('#markdown').inputValue()).includes(SAMPLE));
        await offline.keyboard.press('Escape');
        assert.equal(await offline.locator('dialog').isVisible(),false);
        assert.deepEqual(await download(offline,'#txt','bidi-fixture.txt'),Buffer.from(SAMPLE));
        console.log(`${name}: mobile viewport and standalone HTML passed`);
      }
    } finally { await browser.close(); }
  }
  assert.deepEqual(unexpectedNetwork,[]);
  assert.deepEqual(projectErrors,[]);
  console.log(`Browser checks passed. Artifacts: ${root}`);
} finally { await new Promise(resolve => server.close(resolve)); }
