import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import paintings from '../docs/collection-artworks.js';
import { collectionTitle, escape } from './collection-pages.mjs';

const origin = 'https://kimberillo.com';
const formats = ['paintings', 'originals', 'prints', 'cards', 'stickers'];
const context = { next: () => new Response('Not found', { status: 404 }) };
const build = async mode => {
  execFileSync(process.execPath, ['scripts/build-site.mjs'], { env: { ...process.env, COLLECTION_MODE: mode } });
  const edge = await import(`../netlify/edge-functions/collection.js?mode=${mode}`);
  return (request, context) => {
    const pathname = new URL(request.url).pathname;
    if (pathname.startsWith('/art/') && !edge.config.path.includes('/art/*')) {
      const file = 'dist' + (pathname.endsWith('.html') ? pathname : pathname.replace(/\/?$/, '/index.html'));
      if (!existsSync(file)) return context.next();
      return new Response(request.method === 'HEAD' ? null : readFileSync(file), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    return edge.default(request, context);
  };
};
const get = (handler, path, options) => handler(new Request(origin + path, options), context);
const meta = (html, key) => html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)">`))?.[1];
const canonical = html => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const schema = html => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1])['@graph'];
const checkFooter = html => {
  const footer = html.match(/<footer\b[\s\S]*?<\/footer>/)[0];
  assert.ok(footer.includes('href="/collecting/">collecting guide</a>'));
  assert.ok(footer.includes('href="/privacy/">privacy</a>'));
  assert.doesNotMatch(footer, /data-analytics-choices/);
  assert.ok(footer.includes('>instagram</a>'));
  assert.ok(footer.includes('>youtube</a>'));
};

const handler = await build('public');
assert.equal(paintings.length, 12);
const homeResponse = await get(handler, '/');
const artworkPolicy = readFileSync('dist/_headers', 'utf8').match(/\/art\/\*\n  Content-Security-Policy: ([^\n]+)/)[1];
assert.equal(artworkPolicy, homeResponse.headers.get('content-security-policy'));
const home = await homeResponse.text();
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const images = new Set();
const descriptions = new Set();
assert.equal(canonical(home), origin + '/');
assert.equal(meta(home, 'og:title'), escape(collectionTitle));
assert.ok(meta(home, 'og:description'));
assert.equal(schema(home).find(node => node['@type'] === 'ItemList').itemListElement.length, 12);
assert.ok(home.includes('<p>Twelve plein air oil paintings and selected fine art prints created while immersed in nature on location from the Rocky Mountains to the Alberta Foothills.</p>'));
checkFooter(home);
assert.ok(home.includes('<script src="/analytics.js" defer data-measure-page></script>'));
assert.ok(home.includes('aria-labelledby="analytics-consent-title" data-nosnippet hidden'));
assert.ok(!home.includes('src="https://www.googletagmanager.com/'));
assert.ok(artworkPolicy.includes('https://www.googletagmanager.com'));
const privacy = readFileSync('dist/privacy/index.html', 'utf8');
checkFooter(privacy);
assert.match(privacy, /<main\b[\s\S]*?data-analytics-choices[\s\S]*?<\/main>/);
assert.ok(privacy.includes('<script src="/analytics.js" defer></script>'));
assert.ok(!readFileSync('dist/contact/index.html', 'utf8').includes('data-measure-page'));
assert.ok(sitemap.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
const llms = readFileSync('dist/llms.txt', 'utf8');
assert.ok(llms.startsWith('# Kimberillo\n'));
const guide = readFileSync('dist/collecting/index.html', 'utf8');
checkFooter(guide);
assert.equal(canonical(guide), origin + '/collecting/');
assert.ok(guide.includes('Archival fine art prints'));
assert.ok(guide.includes('href="/contact/"'));
assert.ok(llms.includes(origin + '/collecting/'));
const profile = schema(readFileSync('dist/bio/index.html', 'utf8'));
assert.equal(profile.find(node => node['@type'] === 'ProfilePage').mainEntity['@id'], origin + '/#artist');
assert.ok(profile.find(node => node['@type'] === 'Person').sameAs.includes('https://www.instagram.com/kimberillo/'));
const portfolio = schema(readFileSync('dist/portfolio/index.html', 'utf8'));
assert.equal(portfolio.filter(node => node['@type'] === 'VisualArtwork').length, 8);
for (const node of portfolio.filter(node => node['@type'] === 'VisualArtwork')) {
  assert.ok(existsSync('dist' + new URL(node.image).pathname));
}
const robots = readFileSync('dist/robots.txt', 'utf8');
assert.match(robots, /User-agent: \*\nAllow: \//);
assert.match(robots, /User-agent: GPTBot\nUser-agent: ClaudeBot\nUser-agent: Applebot-Extended\nDisallow: \//);
assert.match(robots, /User-agent: __usage_ai-training\nDisallow: \//);
assert.match(robots, /User-agent: Google-Extended\nAllow: \//);

for (const work of paintings) {
  const path = `/art/${work.slug}/`;
  const url = origin + path;
  assert.ok(home.includes(`href="${path}"`), `Missing crawlable link to ${path}`);
  assert.ok(sitemap.includes(`<loc>${url}</loc>`));
  assert.ok(existsSync('dist' + path + 'index.html'));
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
  assert.equal(meta(html, 'og:title'), escape(work.seoTitle));
  assert.equal(meta(html, 'robots'), 'max-image-preview:large');
  assert.equal(meta(html, 'twitter:title'), meta(html, 'og:title'));
  const image = meta(html, 'og:image');
  assert.equal(image, meta(html, 'twitter:image'));
  assert.ok(existsSync('dist/' + new URL(image).pathname.slice(1)));
  assert.equal(meta(html, 'og:image:alt'), escape(work.imageAlt));
  checkFooter(html);
  assert.ok(sitemap.includes(`<image:loc>${image}</image:loc>`));
  assert.ok(llms.includes(`[${work.title}](${url})`));
  assert.doesNotMatch(html, /class="artwork-context"/, `Unexpected artwork context on ${path}`);
  for (const format of Object.keys(work.products)) {
    if (format !== 'cards') assert.ok(guide.includes(`href="${path}${format}/"`));
  }
  assert.ok(Number(meta(html, 'og:image:width')) >= 1200);
  assert.ok(Number(meta(html, 'og:image:height')) >= 630);
  images.add(image);
  descriptions.add(meta(html, 'description'));
  const artwork = schema(html).find(node => node['@type'] === 'VisualArtwork');
  assert.equal(artwork.name, work.title);
  assert.equal(artwork.url, url);
  assert.equal(artwork.image, image);
  assert.equal(artwork.creator['@id'], origin + '/#artist');
  assert.equal(artwork.locationCreated.name, work.place);
  assert.equal(artwork.locationCreated.address.addressCountry, 'CA');
  const imageObject = schema(html).find(node => node['@type'] === 'ImageObject');
  assert.equal(imageObject.contentUrl, image);
  assert.ok(imageObject.copyrightNotice.includes('Kimber Helm'));
  assert.ok(!('offers' in artwork));
  assert.ok(!html.includes('noindex,nofollow'));
  for (const variant of [path.slice(0, -1), path + 'index.html', ...formats.map(format => path + format + '/')]) {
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
assert.equal((sitemap.match(/<loc>/g) || []).length, 17);
assert.equal((await get(handler, '/art/invalid/')).status, 404);
assert.equal((await get(handler, '/art/standing-tall/invalid/')).status, 404);
for (const alias of ['/index', '/index.html']) assert.equal(canonical(await (await get(handler, alias)).text()), origin + '/');

// Early access must retain its gate and keep artwork routes out of the sitemap.
const early = await build('early');
assert.ok(!existsSync('dist/art'));
assert.ok(!existsSync('dist/collecting'));
assert.ok(!existsSync('dist/privacy'));
assert.ok(!existsSync('dist/llms.txt'));
globalThis.Netlify = { env: { get: () => undefined } };
const gated = await early(new Request(origin + '/art/standing-tall/'), { ...context, cookies: { get: () => undefined } });
assert.ok((await gated.text()).includes('Early access'));
assert.ok(!readFileSync('dist/sitemap.xml', 'utf8').includes('/art/'));
delete globalThis.Netlify;
await build('public');
console.log('PASS: 12 unique artwork metadata sets, crawler-friendly image and artist data, collecting guide, robots policy, sitemap and navigation index, route aliases, security policy and early access.');
