'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { startFixture } = require('./auth-fixture.cjs');

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test('manifest is valid and every icon is a real PNG under 100 KB with the declared size (WF-019, WF-041)', async t => {
  const f = await startFixture(); t.after(() => f.close());
  const response = await f.request('/app/manifest.webmanifest');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^application\/manifest\+json/);
  const manifest = await response.json();
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, '/app/'); // still behind the Google login
  assert.equal(manifest.scope, '/app/');
  assert.ok(manifest.start_url.startsWith(manifest.scope));
  assert.ok(manifest.name && manifest.short_name);
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'any'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'maskable'));
  const apple = '/app/apple-touch-icon.png';
  for (const src of [...manifest.icons.map(icon => icon.src), apple]) {
    const icon = await f.request(src);
    assert.equal(icon.status, 200, src);
    assert.equal(icon.headers.get('content-type'), 'image/png', src);
    const bytes = Buffer.from(await icon.arrayBuffer());
    assert.ok(bytes.subarray(0, 8).equals(PNG), `${src} is a real PNG`);
    assert.ok(bytes.length < 100 * 1024, `${src} is ${bytes.length} bytes`);
    const declared = manifest.icons.find(item => item.src === src)?.sizes;
    const [width, height] = [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
    if (declared) assert.equal(`${width}x${height}`, declared, src);
  }
});

test('the app shell links the manifest and the iOS install meta', async t => {
  const f = await startFixture(); t.after(() => f.close());
  const login = await f.login();
  const html = await (await f.request('/app/', { headers: { Cookie: login.cookie } })).text();
  assert.match(html, /rel="manifest" href="\/app\/manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon" href="\/app\/apple-touch-icon\.png"/);
  assert.match(html, /name="apple-mobile-web-app-capable" content="yes"/);
  assert.match(html, /name="theme-color"/);
});
