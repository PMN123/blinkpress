import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { studio } from '../serve.mjs';

test('practice serves only static resources and disables device and network access', async t => {
  const app = studio();
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  t.after(() => app.close());
  const root = 'http://127.0.0.1:' + app.address().port;
  const home = await fetch(root);
  assert.match(home.headers.get('permissions-policy'), /camera=\(\), microphone=\(\)/);
  assert.match(home.headers.get('content-security-policy'), /connect-src 'none'/);
  const html = await home.text();
  assert.match(html, /id="working"/);
  for (const path of ['/app.mjs', '/art.mjs', '/press.mjs', '/style.css', '/mark.svg']) {
    const response = await fetch(root + path);
    assert.equal(response.status, 200);
    const source = await response.text();
    assert.doesNotMatch(source, /getUserMedia|mediaDevices|WebSocket|fetch\(|XMLHttpRequest|sendBeacon/);
    for (const [, id] of source.matchAll(/\$\('([a-zA-Z]+)'\)/g)) assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.equal((await fetch(root, { method: 'POST' })).status, 404);
  assert.equal((await fetch(root + '/serve.mjs')).status, 404);
});
