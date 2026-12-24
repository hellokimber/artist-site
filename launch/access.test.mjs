import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createHandler } from './access.mjs';
import redirectFormerDomain from '../netlify/edge-functions/former-domain.js';

test('early access requires a valid, unexpired pass for the page and assets', async t => {
  const origin = 'https://example.com';
  const pages = { entrance: 'gate', collection: 'paintings', artworks: { 'standing-tall': 'Standing Tall' } };
  const handler = createHandler(pages);
  const env = { EARLY_ACCESS_PASSWORD: 'sample', EARLY_ACCESS_SECRET: 'x'.repeat(32) };
  globalThis.Netlify = { env: { get: key => env[key] } };
  t.after(() => { delete globalThis.Netlify; });
  const context = token => ({ cookies: { get: () => token }, next: () => new Response('file') });
  const get = (path, token) => handler(new Request(origin + path), context(token));
  const login = password => handler(new Request(origin, {
    method: 'POST', headers: { origin }, body: new URLSearchParams({ password })
  }), context());
  const asset = '/collection/collection-shop.js';
  assert.equal((await get(asset)).status, 404);
  assert.equal(await (await get('/art/standing-tall/')).text(), 'gate');
  assert.equal(await (await get('/index.html')).text(), 'gate');
  assert.equal((await login('other')).status, 401);
  const response = await login('sample');
  assert.equal(response.status, 303);
  const token = response.headers.get('set-cookie').split(';')[0].slice('__Host-kimberillo='.length);
  assert.equal(await (await get('/', token)).text(), 'paintings');
  assert.equal(await (await get('/art/standing-tall/prints/?utm_source=test', token)).text(), 'Standing Tall');
  assert.equal(await (await get(asset, token)).text(), 'file');
  assert.equal((await get(asset, token.replace(/^\d+/, '9999999999'))).status, 404);
  env.EARLY_ACCESS_PASSWORD_VERIFIER = createHmac('sha256', JSON.stringify([env.EARLY_ACCESS_SECRET, 'password-verifier']))
    .update('login:sample').digest('base64');
  delete env.EARLY_ACCESS_PASSWORD;
  assert.equal((await login('other')).status, 401);
  const verified = await login('sample');
  assert.equal(verified.status, 303);
  const verifiedToken = verified.headers.get('set-cookie').split(';')[0].slice('__Host-kimberillo='.length);
  assert.equal(await (await get(asset, verifiedToken)).text(), 'file');
  assert.equal((await get(asset, token)).status, 404);
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 8 * 86400000 });
  assert.equal(await (await get('/', verifiedToken)).text(), 'gate');
  delete env.EARLY_ACCESS_SECRET;
  assert.equal((await login('sample')).status, 503);
  const open = createHandler({ ...pages, launched: true });
  assert.equal(await (await open(new Request(origin), context())).text(), 'paintings');
  assert.equal(await (await open(new Request(origin + '/art/standing-tall/'), context())).text(), 'Standing Tall');
  assert.equal(await (await open(new Request(origin + '/art/not-a-painting/'), context())).text(), 'file');
});

test('the former domain redirects requests with their original path and query', () => {
  for (const path of ['/?utm_source=meta&fbclid=a%2Bb', '/art/standing-tall/prints/?view=framed', '/collection/collection-shop.js', '//example.com/path']) {
    const response = redirectFormerDomain(new Request('https://artofkimber.com' + path, { method: 'HEAD' }));
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), 'https://kimberillo.com' + path);
  }
  assert.equal(redirectFormerDomain(new Request('https://kimberillo.com/')), undefined);
  assert.equal(redirectFormerDomain(new Request('https://artofkimber.com.example.com/')), undefined);
});

test('crawler redirects recover the original former-domain URL from a prerender rewrite', () => {
  const rewritten = 'https://artofkimber.com/netlify-prerender-function';
  const path = '/art/standing-tall/prints/?utm_source=meta&fbclid=a%2Bb';
  const request = source => new Request(rewritten + '?' + new URLSearchParams({ url: source }));
  const response = redirectFormerDomain(request('https://artofkimber.com' + path));
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://kimberillo.com' + path);
  assert.equal(redirectFormerDomain(request('https://example.com' + path)).status, 404);
  assert.equal(redirectFormerDomain(new Request(rewritten)).status, 404);
});
