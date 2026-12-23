import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import paintings from '../docs/collection-artworks.js';

const origin = 'https://kimberillo.com';
const formats = ['paintings', 'originals', 'prints', 'cards', 'stickers'];
const context = { next: () => new Response('Not found', { status: 404 }) };
const build = async mode => {
  execFileSync(process.execPath, ['scripts/build-site.mjs'], { env: { ...process.env, COLLECTION_MODE: mode } });
  return (await import(`../netlify/edge-functions/collection.js?mode=${mode}`)).default;
};
const get = (handler, path, options) => handler(new Request(origin + path, options), context);
const meta = (html, key) => html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)">`))?.[1];
const canonical = html => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const schema = html => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];

const handler = await build('public');
assert.equal(paintings.length, 12);
const home = await (await get(handler, '/')).text();
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const images = new Set();
const descriptions = new Set();
assert.equal(canonical(home), origin + '/');
assert.ok(meta(home, 'og:description'));
assert.equal(schema(home).find(node => node['@type'] === 'ItemList').itemListElement.length, 12);

for (const work of paintings) {
  const path = `/art/${work.slug}/`;
  const url = origin + path;
  assert.ok(home.includes(`href="${path}"`), `Missing crawlable link to ${path}`);
  assert.ok(sitemap.includes(`<loc>${url}</loc>`));
  const response = await get(handler, path);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const html = await response.text();
  assert.ok(html.includes(`<h1 id="art-title">${work.title}</h1>`));
  assert.ok(html.includes('Painted on location at ' + work.place));
  assert.ok(!html.includes('<article id="detail" class="wrapper" hidden'));
  assert.equal(canonical(html), url);
  assert.equal(meta(html, 'og:url'), url);
  assert.equal(meta(html, 'description'), work.description.replaceAll('&', '&amp;'));
  assert.equal(meta(html, 'og:title'), `${work.title} | Rediscovering Home | Kimberillo`);
  assert.equal(meta(html, 'twitter:title'), meta(html, 'og:title'));
  const image = meta(html, 'og:image');
  assert.equal(image, meta(html, 'twitter:image'));
  assert.ok(existsSync('dist/' + new URL(image).pathname.slice(1)));
  assert.ok(Number(meta(html, 'og:image:width')) >= 1200);
  assert.ok(Number(meta(html, 'og:image:height')) >= 630);
  images.add(image);
  descriptions.add(meta(html, 'description'));
  const artwork = schema(html).find(node => node['@type'] === 'VisualArtwork');
  assert.equal(artwork.name, work.title);
  assert.equal(artwork.url, url);
  assert.equal(artwork.image, image);
  assert.equal(artwork.creator['@id'], origin + '/#artist');
  assert.ok(!('offers' in artwork));
  assert.ok(!html.includes('noindex,nofollow'));
  for (const variant of [path.slice(0, -1), ...formats.map(format => path + format + '/')]) {
    const tracked = await get(handler, variant + '?utm_source=meta&fbclid=test%2Bclick&view=framed');
    assert.equal(tracked.status, 200);
    assert.equal(canonical(await tracked.text()), url);
  }
  const head = await get(handler, path, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
}
assert.equal(images.size, 12);
assert.equal(descriptions.size, 12);
assert.equal((sitemap.match(/<loc>/g) || []).length, 16);
assert.equal((await get(handler, '/art/invalid/')).status, 404);
assert.equal((await get(handler, '/art/standing-tall/invalid/')).status, 404);
for (const alias of ['/index', '/index.html']) assert.equal(canonical(await (await get(handler, alias)).text()), origin + '/');

// Early access must retain its gate and keep artwork routes out of the sitemap.
const early = await build('early');
globalThis.Netlify = { env: { get: () => undefined } };
const gated = await early(new Request(origin + '/art/standing-tall/'), { ...context, cookies: { get: () => undefined } });
assert.ok((await gated.text()).includes('Early access'));
assert.ok(!readFileSync('dist/sitemap.xml', 'utf8').includes('/art/'));
delete globalThis.Netlify;
await build('public');
console.log('PASS: initial HTML, 12 unique artwork metadata sets, 72 clean/format aliases, sitemap, HEAD, unknown routes, legacy root aliases and early access.');
