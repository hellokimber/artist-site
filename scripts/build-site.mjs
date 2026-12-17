import { readdirSync, renameSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const mode = process.env.COLLECTION_MODE || 'portfolio';
if (!['portfolio', 'early', 'public'].includes(mode)) throw Error('Invalid COLLECTION_MODE');
const edge = 'netlify/edge-functions/collection.js';
const read = path => readFileSync(path, 'utf8');
const write = (path, data) => writeFileSync('dist/' + path, data);
rmSync('dist', { recursive: true, force: true });
rmSync(edge, { force: true });
cpSync('public', 'dist', { recursive: true });
const collectionAssets = readdirSync('dist/assets').filter(name => name.startsWith('rediscovering-home-'));
if (mode === 'portfolio') {
  rmSync('dist/collection', { recursive: true, force: true });
  for (const name of collectionAssets) rmSync('dist/assets/' + name, { recursive: true, force: true });
  process.exit(0);
}

const collectionSource = read('docs/rediscovering-home-wireframe-v2.html');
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
  write(output, html.replace(/<footer[\s\S]*?<\/footer>/, footer));
}

// Keep the collection HTML out of static hosting, including index.html aliases.
const privatePaths = text => text.replaceAll('assets/rediscovering-home-', '/collection/rediscovering-home-')
  .replaceAll('gallery/', '/collection/gallery/').replaceAll('field/', '/collection/field/');
for (const dir of ['gallery', 'field']) cpSync('docs/' + dir, 'dist/collection/' + dir, { recursive: true });
for (const name of collectionAssets) renameSync('dist/assets/' + name, 'dist/collection/' + name);
for (const file of ['collection-shop.js', 'rediscovering-home-v2.js']) {
  write('collection/' + file, privatePaths(read('docs/' + file)));
}
cpSync('docs/collection-fonts.css', 'dist/collection-fonts.css');
let collection = privatePaths(collectionSource)
  .replaceAll('"site/', '"/').replace('"portfolio.html"', '"/portfolio/"')
  .replaceAll('https://kimberillo.com/', '/').replace('>about</a>', '>bio</a>')
  .replace('Collection wireframe v2', 'Kimberillo')
  .replace('src="collection-shop.js"', 'src="/collection/collection-shop.js"')
  .replace('src="rediscovering-home-v2.js"', 'src="/collection/rediscovering-home-v2.js"');
if (mode === 'public') collection = collection.replace('<meta name="robots" content="noindex,nofollow">', '');
mkdirSync('netlify/edge-functions', { recursive: true });
const pages = { entrance, collection, launched: mode === 'public' };
writeFileSync(edge, [
  "import { createHandler } from '../../launch/access.mjs';",
  "export const config = { path: ['/', '/index', '/index.html', '/collection/*'] };",
  'export default createHandler(' + JSON.stringify(pages) + ');'
].join('\n'));
