import { strict as assert } from 'node:assert';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { studio } from '../serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ headless: true });
const server = studio();
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  for (const width of [1280, 375]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      if (new URL(route.request().url()).origin === origin) return route.continue();
      errors.push('Unexpected external request');
      return route.abort();
    });
    await page.goto(origin);
    assert.equal(await page.locator('#options button').count(), 3);
    assert.equal(await page.evaluate(() => document.body.scrollWidth <= innerWidth), true);
    assert.equal(await page.locator('#folio').textContent(), '001');
    await page.click('#how');
    await page.keyboard.press('Escape');
    await page.click('#scan');
    await page.click('#scan');
    await page.click('#stamp');
    await page.keyboard.press('ArrowRight');
    for (let i = 0; i < 3; i++) await page.locator('#stamp').press('Space');
    assert.equal(await page.locator('#list li').count(), 4);
    assert.match(await page.locator('#list').innerText(), /Windmill/);
    const download = page.waitForEvent('download');
    await page.click('#save');
    assert.equal((await download).suggestedFilename(), 'blinkpress-postcard.png');
    assert.equal(await page.locator('#proofs span').count(), 4);
    assert.equal(await page.locator('#folio').textContent(), '010');
    await page.click('#undo');
    assert.equal(await page.locator('#proofs span').count(), 3);
    assert.equal(await page.locator('#number').textContent(), 'Layer 4 of 4');
    await page.click('#reset');
    assert.equal(await page.locator('#number').textContent(), 'Layer 1 of 4');
    assert.deepEqual(errors, []);
    await page.close();
    console.log('Passed practice, keyboard, export, undo and reset at ' + width + ' px');
  }
} finally {
  server.close();
  await browser.close();
}
