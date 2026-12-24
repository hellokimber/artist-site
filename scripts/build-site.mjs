import { readdirSync, renameSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { collectionPages } from './collection-pages.mjs';
import { collectingPage, enrichExistingPage, llmsIndex, publicSitemap } from './site-discovery.mjs';
import { collectionPolicy } from '../launch/access.mjs';
import { withAnalyticsPolicy } from '../launch/analytics-policy.mjs';

const mode = process.env.COLLECTION_MODE || 'portfolio';
if (!['portfolio', 'early', 'public'].includes(mode)) throw Error('Invalid COLLECTION_MODE');
const edge = 'netlify/edge-functions/collection.js';
const read = path => readFileSync(path, 'utf8');
const write = (path, data) => writeFileSync('dist/' + path, data);
const staticPolicy = "default-src 'self'; img-src 'self'; font-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self' https://app.kit.com; form-action 'self' https://app.kit.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
const policyRule = (path, policy) => `${path}\n  Content-Security-Policy: ${policy}\n`;
const consentPanel = mode === 'public' ? read('launch/analytics-consent.html') : '';
const analyticsFooterLinks = '<a href="/privacy/">privacy</a>\n        <button type="button" class="analytics-choices" data-analytics-choices hidden>analytics choices</button>';

function withAnalytics(html, measurePage = true) {
  const attribute = measurePage ? ' data-measure-page' : '';
  return html.replace('</head>', `  <link rel="stylesheet" href="/analytics.css">\n  <script src="/analytics.js" defer${attribute}></script>\n</head>`)
    .replace('</body>', consentPanel + '</body>');
}
rmSync('dist', { recursive: true, force: true });
rmSync(edge, { force: true });
cpSync('public', 'dist', { recursive: true });
// Netlify applies the last matching CSP header. In the public build use
// distinct route rules, leaving the more restrictive static policy intact.
write('_headers', mode === 'public'
  ? [
    ...['/', '/index', '/index.html', '/contact', '/contact/*', '/privacy', '/privacy/*', '/404.html', '/assets/*', '/collection/*']
      .map(path => policyRule(path, staticPolicy)),
    ...['/bio', '/bio/*', '/portfolio', '/portfolio/*', '/collecting', '/collecting/*']
      .map(path => policyRule(path, withAnalyticsPolicy(staticPolicy))),
    policyRule('/art/*', withAnalyticsPolicy(collectionPolicy))
  ].join('\n')
  : policyRule('/*', staticPolicy));
const collectionAssets = readdirSync('dist/assets').filter(name => name.startsWith('rediscovering-home-'));
if (mode === 'portfolio') {
  for (const page of ['bio', 'contact', 'portfolio']) {
    const path = page + '/index.html';
    write(path, enrichExistingPage(read('dist/' + path), page));
  }
  rmSync('dist/collection', { recursive: true, force: true });
  for (const name of collectionAssets) rmSync('dist/assets/' + name, { recursive: true, force: true });
  process.exit(0);
}

let collectionSource = read('docs/rediscovering-home-wireframe-v2.html');
if (mode === 'public') collectionSource = collectionSource.replace('<div class="social">',
  `<div class="social"><a href="/collecting/">collecting guide</a>\n        ${analyticsFooterLinks}`);
const footer = collectionSource.match(/<footer class="collection-footer">[\s\S]*?<\/footer>/)[0];
const entrance = read('launch/entrance.html')
  .replace('</body>', footer + '\n  <script src="/newsletter.js"></script>\n</body>');
write('index.html', entrance);
cpSync('launch/entrance.css', 'dist/entrance.css');
cpSync('launch/lake.webp', 'dist/lake.webp');
const nav = entrance.match(/<nav[\s\S]*?<\/nav>/)[0];
for (const page of ['bio', 'contact', 'portfolio', '404']) {
  const output = page === '404' ? '404.html' : page + '/index.html';
  const source = page === 'portfolio' ? 'docs/portfolio.html' : 'public/' + output;
  const links = nav.replace('href="/' + page + '/"', 'href="/' + page + '/" aria-current="page"');
  let html = read(source).replace(/<nav[\s\S]*?<\/nav>/, links)
    .replaceAll('href="https://kimberillo.myshopify.com/"', 'href="/"')
    .replace('href="/#faq-title"', 'href="/portfolio/#faq-title"');
  if (page === 'portfolio') {
    mkdirSync('dist/portfolio', { recursive: true });
    html = html.replaceAll('"site/', '"/').replace(/([" ])assets\//g, '$1/assets/')
      .replaceAll('rediscovering-home-wireframe-v2.html', '/')
      .replaceAll('href="https://kimberillo.com/bio/"', 'href="/bio/"')
      .replace('Kimberillo shop', 'collection')
      .replace('<meta name="robots" content="noindex,nofollow">', '');
  }
  html = enrichExistingPage(html.replace(/<footer[\s\S]*?<\/footer>/, footer), page);
  if (mode === 'public' && page !== '404') html = withAnalytics(html, page !== 'contact');
  write(output, html);
}

// Keep the collection HTML out of static hosting, including index.html aliases.
const privatePaths = text => text.replaceAll('assets/rediscovering-home-', '/collection/rediscovering-home-')
  .replaceAll('gallery/', '/collection/gallery/').replaceAll('field/', '/collection/field/');
for (const dir of ['gallery', 'field']) cpSync('docs/' + dir, 'dist/collection/' + dir, { recursive: true });
for (const name of collectionAssets) renameSync('dist/assets/' + name, 'dist/collection/' + name);
for (const file of ['collection-artworks.js', 'collection-shop.js', 'rediscovering-home-v2.js']) {
  const source = privatePaths(read('docs/' + file))
    .replace("new URL('collection-fonts.css'", "new URL('/collection-fonts.css'");
  write('collection/' + file, source);
}
cpSync('docs/collection-fonts.css', 'dist/collection-fonts.css');
let collection = privatePaths(collectionSource)
  .replaceAll('"site/', '"/').replace('"portfolio.html"', '"/portfolio/"')
  .replaceAll('https://kimberillo.com/', '/').replace('>about</a>', '>bio</a>')
  .replace('Collection wireframe v2', 'Kimberillo')
  .replace('<html lang="en-CA">', '<html lang="en-CA" data-storefront>')
  .replace('src="assets/kimber-wordmark.svg"', 'src="/assets/kimber-wordmark.svg"')
  .replace('href="collection-fonts.css"', 'href="/collection-fonts.css"')
  .replace('href="#art/standing-tall/paintings"', 'href="/art/standing-tall/"')
  .replace('src="collection-artworks.js"', 'src="/collection/collection-artworks.js"')
  .replace('src="collection-shop.js"', 'src="/collection/collection-shop.js"')
  .replace('src="rediscovering-home-v2.js"', 'src="/collection/rediscovering-home-v2.js"');
if (mode === 'public') collection = collection.replace('<meta name="robots" content="noindex,nofollow">', '');
const generated = collectionPages(collection, mode === 'public');
if (mode === 'public') {
  // Serve public artwork HTML directly from Netlify's static store. Crawler
  // requests to dynamic edge paths can otherwise receive the collection root.
  for (const [slug, html] of Object.entries(generated.artworks)) {
    for (const format of ['', 'paintings', 'originals', 'prints', 'cards', 'stickers']) {
      const path = ['art', slug, format].filter(Boolean).join('/');
      mkdirSync('dist/' + path, { recursive: true });
      write(path + '/index.html', withAnalytics(html));
    }
  }
  mkdirSync('dist/collecting', { recursive: true });
  const header = entrance.match(/<header class="site-header">[\s\S]*?<\/header>/)[0];
  write('collecting/index.html', withAnalytics(collectingPage(header, footer)));
  mkdirSync('dist/privacy', { recursive: true });
  write('privacy/index.html', withAnalytics(read('launch/privacy.html')
    .replace('<!-- site header -->', header)
    .replace('<!-- site footer -->', footer), false));
  write('sitemap.xml', publicSitemap());
  write('llms.txt', llmsIndex());
}
mkdirSync('netlify/edge-functions', { recursive: true });
const paths = ['/', '/index', '/index.html', '/collection/*'];
const pages = { entrance, collection: mode === 'public' ? withAnalytics(generated.collection) : generated.collection, launched: mode === 'public' };
if (mode === 'early') {
  paths.push('/art/*');
  pages.artworks = generated.artworks;
}
writeFileSync(edge, [
  "import { createHandler } from '../../launch/access.mjs';",
  'export const config = { path: ' + JSON.stringify(paths) + ' };',
  'export default createHandler(' + JSON.stringify(pages) + ');'
].join('\n'));
