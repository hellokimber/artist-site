# Kimberillo

Static portfolio for Kimber Helm. HTML, CSS, local fonts, and responsive WebP images. The optional collection homepage uses a Netlify Edge Function. The build uses Node.js without package dependencies. A small local script enhances the sketchbook gallery with arrow controls; native horizontal scrolling works without JavaScript.

## Preview

Run `python3 -m http.server 8765 --directory public` from the repository and open http://localhost:8765.

## Netlify

Netlify runs `node scripts/build-site.mjs` and publishes `dist/`. Without a collection mode this copies the existing public site unchanged. The checked-in `netlify.toml` defines this setting, legacy URL redirects, caching, and security headers. Use kimberillo.com as the primary domain. Configure the www hostname as a redirect to the primary domain in Netlify. Confirm domain ownership and DNS before publishing.

### Collection launch

Set `COLLECTION_MODE` in Netlify for the build and redeploy after each change.

- Unset or `portfolio` keeps the original site.
- `early` serves the entrance at / and allows signed visitors to open the collection. Set a random `EARLY_ACCESS_SECRET` of at least 32 characters and `EARLY_ACCESS_PASSWORD_VERIFIER` in Netlify with Functions scope. The verifier is a base64 HMAC-SHA256 of `login:` followed by the shared password, keyed by the UTF-8 JSON array containing the signing secret and the string `password-verifier`. Keep both values out of Git. Changing either and redeploying invalidates existing seven-day passes. Local previews can use `EARLY_ACCESS_PASSWORD` when a verifier has not been configured.
- `public` opens the collection at the same URL.

Both collection modes build from the v2 draft and portfolio in docs. Include the collection scripts, fonts CSS, field and gallery directories in the deployment commit. The build generates the edge entry point in netlify/edge-functions. Deploy through Netlify's build pipeline. Serving dist alone only previews the entrance and does not enforce access to static assets.

Run `node --test launch/access.test.mjs`. On a Netlify preview check the public navigation, direct collection file requests before and after login, and Shopify checkout before sending invitations.

### Artwork URLs

The public build serves all twelve artwork pages at `/art/<slug>/` with individual titles, descriptions, canonical URLs, social images and structured data. The collection gallery and sitemap include those canonical paths. Format-specific paths such as `/art/standing-tall/prints/` select the corresponding Shopify format and use the artwork's canonical URL. Previously shared `/#art/<slug>/<format>` links resolve to the matching path in the browser, preserving their query parameters. The early-access gate also protects artwork pages until the public launch.

Edit collection records and their SEO descriptions in `docs/collection-artworks.js`. The artwork pages and gallery links are generated from these records during the Netlify build. Public artwork pages are static HTML files, while early-access artwork pages are served by the authenticated edge function. Shopify remains the source of live pricing and availability.

Run `node scripts/check_storefront.mjs` to verify the generated pages, route aliases, social metadata, sitemap and early access. With Playwright and Chromium available, `node scripts/check_storefront_browser.mjs` checks desktop and mobile navigation and format selection against the generated public build. Set `CHECK_COMMERCE=1` to also exercise the live Shopify SDK using a temporary cart. Set `STOREFRONT_URL=https://kimberillo.com` to run the browser checks against production. No order is placed by the tests.

### Search and AI discovery

The public build generates canonical artwork pages, the collecting guide at `/collecting/`, the image-enhanced `/sitemap.xml`, and a compact `/llms.txt` navigation index for tools that support that proposal. The pages include artist attribution, related artwork links, geographic context and descriptive artwork image text. Update the existing catalogue in `docs/collection-artworks.js` when artwork or format information changes. Live product price and availability remain in Shopify.

`public/robots.txt` allows search and user-directed retrieval, opts out of documented training-specific crawlers, and declares the shared AI training preference. Google-Extended remains explicitly allowed for Gemini grounding as that control combines grounding and training. These are voluntary crawler preferences.

Submit the canonical sitemap to Google Search Console and Bing Webmaster Tools. The root IndexNow verification file is publicly served for notifying participating search engines when canonical content changes. Submit only the pages that have been added or updated after a deployment.

The former `artofkimber.com` domain redirects to the same paths on `kimberillo.com` with query parameters preserved. Keep the Google Search Console verification file in `public/` so the canonical property stays verified.

### Website analytics

The production site uses the GA4 Google tag on public browsing pages after visitors explicitly allow analytics. The privacy page and footer link let visitors change their choice. The tag receives one manual `page_view` per displayed page, a filtered URL, the title, and referral or allowed campaign labels. Legacy hashes resolve before the tag can measure an artwork visit. Keep Enhanced Measurement disabled in the GA4 web stream so Google does not add browser-history views or automatically capture link and interaction URLs. Shopify checkout and purchase events require separate Shopify-side verification.

After `node scripts/check_storefront.mjs`, run `node scripts/check_analytics_browser.mjs` with Playwright and Chromium available. This uses the real Google tag and intercepts measurement requests. Set `CHECK_LIVE_ANALYTICS=1` to check production. Set `SEND_ANALYTICS_TEST=1` with the production check only when two labelled QA page views should actually reach DebugView.

## Content and provenance

See [docs/rebuild-notes.md](docs/rebuild-notes.md). The source Framer archive is an editor snapshot, not a complete published site export. Some artwork assets are limited to 512 pixels. No missing artwork detail has been synthesized.

## Editing

Edit the static HTML files directly. Update visible content and JSON-LD together when changing artwork facts or artist identity. Canonical, Open Graph, JSON-LD, robots, and sitemap URLs currently assume https://kimberillo.com. If the primary domain changes, update all of them. Use descriptive image alt text and retain intrinsic width/height values. Existing original images remain under the root assets directory.

## Validation

Run `python3 scripts/check_site.py` to validate local links, image dimensions, page metadata, JSON-LD references, sitemap URLs, and semantic structure. This is a structural check, not a substitute for browser or deployed Netlify testing.

## Newsletter integration

The homepage newsletter submits directly to Kit form 10021383 using its public signup endpoint. Local JavaScript provides inline confirmation and error feedback; without JavaScript, the form posts directly to Kit. The Netlify security policy permits this endpoint. No API key is needed. Success asks subscribers to check their inbox for confirmation. A real signup and confirmation email still need verification after deployment.

Run `node scripts/check_newsletter.cjs` to check newsletter response handling with simulated Kit responses. These checks never send a signup to Kit.
