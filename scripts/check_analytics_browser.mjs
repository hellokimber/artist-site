import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { collectionPolicy } from '../launch/access.mjs';
import { withAnalyticsPolicy } from '../launch/analytics-policy.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'https://kimberillo.com';
const measurementId = 'G-DJFVC44D36';
const root = resolve('dist');
const live = process.env.CHECK_LIVE_ANALYTICS === '1';
const send = process.env.SEND_ANALYTICS_TEST === '1';
const mediaTypes = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const handler = live ? null : (await import('../netlify/edge-functions/collection.js')).default;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE, args: ['--no-sandbox'] });

async function preview(url) {
  if (['/', '/index', '/index.html'].includes(url.pathname)) {
    const response = await handler(new Request(url));
    return { status: response.status, headers: Object.fromEntries(response.headers), body: Buffer.from(await response.arrayBuffer()) };
  }
  const file = resolve(root, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''));
  assert.ok(file.startsWith(root + sep));
  try {
    return { contentType: mediaTypes[extname(file)] || 'application/octet-stream', body: await readFile(file),
      headers: { 'Content-Security-Policy': withAnalyticsPolicy(collectionPolicy) } };
  } catch {
    return { status: 404, body: 'Not found' };
  }
}

function eventFields(request) {
  const query = new URL(request.url()).searchParams;
  return (request.postData() || '').split('\n').map(body => new URLSearchParams([...query, ...new URLSearchParams(body)]));
}

async function testContext(viewport, debug = false) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce', hasTouch: viewport.width < 500 });
  const requests = [];
  const events = [];
  if (debug) {
    await context.addInitScript(() => {
      window.dataLayer = [];
      (function () { window.dataLayer.push(arguments); })('set', { debug_mode: true });
    });
  }
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin) return live ? route.continue() : route.fulfill(await preview(url));
    const tagScript = url.hostname === 'www.googletagmanager.com' && url.pathname === '/gtag/js' && url.searchParams.get('id') === measurementId;
    if (tagScript) {
      requests.push(request);
      return route.continue();
    }
    if (/(?:^|\.)(google-analytics\.com|googletagmanager\.com|google\.com|doubleclick\.net)$/.test(url.hostname)) {
      requests.push(request);
      if (url.pathname.endsWith('/collect')) events.push(...eventFields(request));
      return debug && send ? route.continue() : route.fulfill({ status: 204 });
    }
    return route.abort();
  });
  return { context, requests, events, page: await context.newPage() };
}

const consent = '#analytics-consent';
const viewEvents = events => events.filter(event => event.get('en') === 'page_view');
const waitForViews = async (page, events, count) => {
  for (let attempts = 0; viewEvents(events).length < count && attempts < 120; attempts++) await page.waitForTimeout(100);
  assert.equal(viewEvents(events).length, count);
};
const campaign = 'utm_source=kimberillo_qa&utm_medium=analytics_test&utm_campaign=ga4_setup_verification';
const sensitive = 'email=private%40example.invalid&token=private-secret-value&fbclid=private-click-id&gclid=private-google-click&dclid=private-display-click&wbraid=private-braid-click';

async function openPrivacyChoices(page) {
  const footer = page.locator('footer');
  assert.equal(await footer.locator('[data-analytics-choices]').count(), 0);
  await footer.getByRole('link', { name: 'privacy', exact: true }).click();
  await page.waitForURL(origin + '/privacy/');
  const link = page.locator('main p').getByRole('link', { name: 'change your analytics choice', exact: true });
  const policyLink = page.getByRole('link', { name: 'privacy policy', exact: true });
  const textStyle = element => {
    const { display, font, color, textDecorationLine, textUnderlineOffset } = getComputedStyle(element);
    return { display, font, color, textDecorationLine, textUnderlineOffset };
  };
  assert.deepEqual(await link.evaluate(textStyle), await policyLink.evaluate(textStyle));
  await link.click();
  assert.equal(page.url(), origin + '/privacy/');
  assert.ok(await page.locator(consent).isVisible());
}

async function checkAcceptAndWithdraw(viewport) {
  const { context, page, requests, events } = await testContext(viewport);
  try {
    const query = '?' + campaign + '&' + sensitive;
    await page.goto(origin + '/' + query);
    assert.ok(await page.locator(consent).isVisible());
    assert.equal(requests.length, 0);
    await page.getByRole('button', { name: 'Allow analytics', exact: true }).click();
    await waitForViews(page, events, 1);
    const landing = viewEvents(events)[0];
    assert.equal(landing.get('dl'), origin + '/?' + campaign);
    assert.equal(landing.get('dt'), await page.title());
    await page.evaluate(() => { location.hash = 'paintings'; });
    await page.waitForTimeout(600);
    assert.equal(viewEvents(events).length, 1);
    await page.locator('.art-card').first().click();
    await waitForViews(page, events, 2);
    const artwork = viewEvents(events)[1];
    assert.equal(page.url(), origin + '/art/standing-tall/' + query);
    assert.equal(artwork.get('dl'), origin + '/art/standing-tall/?' + campaign);
    assert.equal(artwork.get('dt'), await page.title());
    assert.ok(!await page.locator(consent).isVisible());
    assert.equal(requests.filter(request => new URL(request.url()).pathname === '/gtag/js').length, 2);
    for (const request of requests) {
      const payload = request.url() + (request.postData() || '');
      assert.doesNotMatch(payload, /private|example\.invalid|fbclid|[?&](?:gclid|dclid|wbraid)=/i);
    }
    const beforePrivacy = requests.length;
    await openPrivacyChoices(page);
    await page.getByRole('button', { name: 'Decline analytics', exact: true }).click();
    await page.goto(origin + '/bio/');
    assert.equal(requests.length, beforePrivacy);
    assert.ok(!(await context.cookies()).some(cookie => cookie.name.startsWith('_ga')));
    assert.equal(viewEvents(events).length, 2);
    console.log(`PASS ${viewport.width}px: opt-in, two views with safe attribution, sensitive parameters omitted and withdrawal persists.`);
  } finally {
    await context.close();
  }
}

async function checkLegacyAndDecline(debug = false) {
  const { context, page, requests, events } = await testContext({ width: 1200, height: 800 }, debug);
  try {
    const suffix = debug ? '?' + campaign : '?fbclid=private-click-id&customer=private-customer';
    await page.goto(origin + '/' + suffix + '#art/standing-tall/paintings');
    await page.waitForURL(origin + '/art/standing-tall/' + suffix);
    assert.equal(requests.length, 0);
    assert.equal(await page.locator('input[name="format"]:checked').inputValue(), 'prints');
    if (!debug) {
      await page.getByRole('button', { name: 'Decline analytics', exact: true }).click();
      await page.locator('#back').click();
      assert.equal(requests.length, 0);
      await page.goto(origin + '/' + suffix + '#art/standing-tall/paintings');
      await page.waitForURL(origin + '/art/standing-tall/' + suffix);
      assert.equal(requests.length, 0);
      await openPrivacyChoices(page);
    }
    await page.getByRole('button', { name: 'Allow analytics', exact: true }).click();
    if (!debug) {
      assert.equal(requests.length, 0);
      await page.goBack();
      await page.waitForURL(origin + '/art/standing-tall/' + suffix);
    }
    await waitForViews(page, events, 1);
    const first = viewEvents(events)[0];
    assert.equal(first.get('dl'), origin + '/art/standing-tall/?' + (debug ? campaign : 'utm_source=meta&utm_medium=social'));
    if (debug) {
      assert.equal(first.get('_dbg'), '1');
      // Two actual page views from this isolated QA session. No cart or checkout events.
      await page.goto(origin + '/art/these-are-the-days/' + suffix);
      await waitForViews(page, events, 2);
      for (const entry of viewEvents(events)) console.log(`GA4 QA page_view: ${entry.get('dl')} | ${entry.get('dt')}`);
    }
    console.log(`PASS ${debug ? 'live debug' : 'legacy'}: no intermediate page view and campaign attribution retained without click IDs.`);
  } finally {
    await context.close();
  }
}

try {
  await checkAcceptAndWithdraw({ width: 1440, height: 900 });
  await checkAcceptAndWithdraw({ width: 390, height: 844 });
  await checkLegacyAndDecline();
  if (send && live) await checkLegacyAndDecline(true);
} finally {
  await browser.close();
}
