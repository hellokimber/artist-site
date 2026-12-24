import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import paintings from '../docs/collection-artworks.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const live = process.env.STOREFRONT_URL;
const root = resolve('dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml', '.mp4': 'video/mp4' };

// Preview the generated Netlify handler, including its security headers.
async function preview() {
  const edge = await import('../netlify/edge-functions/collection.js');
  const netlifyHeaders = await readFile('dist/_headers', 'utf8');
  const artworkPolicy = netlifyHeaders.match(/\/art\/\*\n  Content-Security-Policy: ([^\n]+)/)[1];
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const next = async () => {
        let file = resolve(root, '.' + decodeURIComponent(url.pathname));
        if (!file.startsWith(root + sep) && file !== root) return new Response('Not found', { status: 404 });
        try {
          if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
          const headers = { 'Content-Type': types[extname(file)] || 'application/octet-stream' };
          if (url.pathname.startsWith('/art/')) {
            headers['Content-Security-Policy'] = artworkPolicy;
            headers['Referrer-Policy'] = 'strict-origin-when-cross-origin';
          }
          return new Response(await readFile(file), { headers });
        } catch {
          return new Response('Not found', { status: 404 });
        }
      };
      const request = new Request(url, { method: req.method, headers: req.headers });
      const routed = /^\/(?:index(?:\.html)?$|collection\/|$)/.test(url.pathname) ||
        (url.pathname.startsWith('/art/') && edge.config.path.includes('/art/*'));
      const response = routed ? await edge.default(request, { next }) : await next();
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      res.writeHead(500);
      res.end(String(error));
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

const { server, origin } = live ? { origin: live.replace(/\/$/, '') } : await preview();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE, args: ['--no-sandbox'] });
const tracking = '?utm_source=regression&utm_campaign=artwork%20routing&fbclid=sample%2Bclick&view=framed';
const formats = ['paintings', 'originals', 'prints', 'cards', 'stickers'];
const defaultFormat = work => Object.keys(work.products)[0];
const selected = (work, format) => format === 'originals' || work.products[format] ? format : defaultFormat(work);

async function assertArtwork(page, work, format) {
  await page.locator('#detail:visible').waitFor();
  assert.equal(await page.locator('#art-title').textContent(), work.title);
  assert.equal(await page.locator('input[name="format"]:checked').inputValue(), selected(work, format));
  assert.equal(await page.locator('#place').textContent(), 'Painted on location at ' + work.place);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `https://kimberillo.com/art/${work.slug}/`);
  await page.waitForFunction(() => {
    const image = document.getElementById('artwork');
    return image.complete && image.naturalWidth > 0;
  });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'Horizontal overflow');
}

async function routeChecks(viewport, exhaustive) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', isMobile: viewport.width < 500, hasTouch: viewport.width < 500 });
  // URL and format checks run without external commerce calls. The actual SDK is exercised separately.
  await context.route('https://sdks.shopifycdn.com/**', route => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/' + tracking, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('.art-card').count(), 12);
  assert.ok(await page.locator('.art-grid').evaluate(grid => grid.classList.contains('framed')));
  const firstLink = page.locator('.art-card').first();
  assert.equal(await firstLink.getAttribute('href'), '/art/standing-tall/' + tracking);
  await firstLink.click();
  await page.waitForURL(origin + '/art/standing-tall/' + tracking);
  await assertArtwork(page, paintings[0], 'paintings');
  await page.locator('#back').click();
  await page.waitForURL(origin + '/' + tracking + '#paintings');
  assert.ok(await page.locator('.art-card').first().isVisible());
  await page.waitForFunction(() => document.activeElement === document.querySelector('.art-card'));

  for (const work of paintings) {
    const path = `/art/${work.slug}/`;
    await page.goto(origin + path + tracking, { waitUntil: 'domcontentloaded' });
    await assertArtwork(page, work, 'paintings');
    if (exhaustive) {
      await page.goto(origin + '/' + tracking + `#art/${work.slug}`, { waitUntil: 'domcontentloaded' });
      await page.waitForURL(origin + path + tracking);
      await assertArtwork(page, work, 'paintings');
    }
    for (const format of exhaustive ? formats : ['prints', 'cards']) {
      const suffix = format === 'paintings' ? '' : format + '/';
      await page.goto(origin + '/' + tracking + `#art/${work.slug}/${format}`, { waitUntil: 'domcontentloaded' });
      await page.waitForURL(origin + path + suffix + tracking);
      await assertArtwork(page, work, format);
    }
  }
  await page.goto(origin + '/?utm_source=regression#art/standing-tall/prints?fbclid=encoded%2Bvalue', { waitUntil: 'domcontentloaded' });
  await page.waitForURL(origin + '/art/standing-tall/prints/?utm_source=regression&fbclid=encoded%2Bvalue');
  await assertArtwork(page, paintings[0], 'prints');
  await page.goto(origin + '/art/standing-tall/?format=stickers&fbclid=sample', { waitUntil: 'domcontentloaded' });
  await assertArtwork(page, paintings[0], 'stickers');
  await page.goto(origin + '/collecting/' + tracking, { waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('h1').textContent(), 'Collecting Kimberillo art');
  await page.locator('.collecting-intro img').evaluate(image => image.decode());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'Collecting guide horizontal overflow');
  const printLink = page.locator('a[href^="/art/standing-tall/prints/"]').first();
  assert.equal(await printLink.getAttribute('href'), '/art/standing-tall/prints/' + tracking);
  await printLink.click();
  await page.waitForURL(origin + '/art/standing-tall/prints/' + tracking);
  await assertArtwork(page, paintings[0], 'prints');
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`PASS: ${viewport.width}px gallery, navigation, tracking, ${12 * (exhaustive ? 7 : 3)} artwork/legacy links and format UI.`);
}

async function noScriptChecks() {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(origin + '/');
  assert.equal(await page.locator('.art-card').count(), 12);
  await page.locator('.art-card').first().click();
  const work = paintings[0];
  assert.equal(await page.locator('#art-title').textContent(), work.title);
  assert.equal(await page.locator('#detail .field blockquote').textContent(), work.story);
  assert.ok(await page.locator(`noscript a[href="https://kimberillo.myshopify.com/products/${work.products.prints.handle}"]`).isVisible());
  await page.locator('footer a[href="/collecting/"]').click();
  assert.equal(await page.locator('h1').textContent(), 'Collecting Kimberillo art');
  await context.close();
  console.log('PASS: artwork links, product format links, artwork facts and collecting guide without JavaScript.');
}

async function commerceChecks() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + '/art/standing-tall/prints/', { waitUntil: 'domcontentloaded' });
  const product = page.locator('.buy-panel:visible iframe');
  await product.waitFor({ timeout: 30000 });
  const frame = product.contentFrame();
  const price = frame.locator('.shopify-buy__product__price, .shopify-buy__price').first();
  await price.waitFor({ timeout: 30000 });
  assert.match(await price.textContent(), /\$[\d,.]+/);
  const select = frame.locator('select').first();
  await select.waitFor();
  const variants = await select.locator('option').evaluateAll(options => options.map(option => option.value));
  assert.ok(variants.length > 1);
  await select.selectOption(variants.at(-1));
  await page.locator('#print-size:visible').waitFor();
  const add = frame.getByRole('button', { name: 'add to cart', exact: false });
  await add.click();
  await page.locator('.shopify-buy-cart-wrapper.is-active').waitFor({ timeout: 30000 });
  const cart = page.frameLocator('.shopify-buy-cart-wrapper iframe');
  await cart.getByText('Standing Tall', { exact: false }).first().waitFor({ timeout: 30000 });
  assert.ok(await cart.getByRole('button', { name: 'checkout', exact: false }).isVisible());
  // The checkout button is deliberately not clicked. Verify cart recovery on another artwork.
  await page.goto(origin + '/art/these-are-the-days/cards/', { waitUntil: 'domcontentloaded' });
  await page.locator('.buy-panel:visible iframe').contentFrame().locator('.shopify-buy__product__price, .shopify-buy__price').first().waitFor({ timeout: 30000 });
  assert.equal(await page.locator('input[name="format"]:checked').inputValue(), 'cards');
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.frameLocator('.shopify-buy-frame--toggle iframe');
  await toggle.locator('button, .shopify-buy__cart-toggle').first().click({ timeout: 30000 });
  const restoredCart = page.frameLocator('.shopify-buy-cart-wrapper iframe');
  await restoredCart.getByText('Standing Tall', { exact: false }).first().waitFor({ timeout: 30000 });
  await restoredCart.getByRole('button', { name: 'Reduce item quantity by one' }).click();
  await restoredCart.getByText('Standing Tall', { exact: false }).first().waitFor({ state: 'hidden', timeout: 30000 });
  assert.deepEqual(errors, []);
  await context.close();
  console.log('PASS: real Shopify print options, prices, add-to-cart, card selection and cart recovery/removal on mobile.');
}

try {
  if (process.env.CHECK_COMMERCE !== 'only') {
    await routeChecks({ width: 1440, height: 900 }, true);
    await routeChecks({ width: 390, height: 844 }, false);
    await noScriptChecks();
  }
  if (['1', 'only'].includes(process.env.CHECK_COMMERCE)) await commerceChecks();
} finally {
  await browser.close();
  server?.close();
}
