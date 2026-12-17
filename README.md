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

## Content and provenance

See [docs/rebuild-notes.md](docs/rebuild-notes.md). The source Framer archive is an editor snapshot, not a complete published site export. Some artwork assets are limited to 512 pixels. No missing artwork detail has been synthesized.

## Editing

Edit the static HTML files directly. Update visible content and JSON-LD together when changing artwork facts or artist identity. Canonical, Open Graph, JSON-LD, robots, and sitemap URLs currently assume https://kimberillo.com. If the primary domain changes, update all of them. Use descriptive image alt text and retain intrinsic width/height values. Existing original images remain under the root assets directory.

## Validation

Run `python3 scripts/check_site.py` to validate local links, image dimensions, page metadata, JSON-LD references, sitemap URLs, and semantic structure. This is a structural check, not a substitute for browser or deployed Netlify testing.

## Newsletter integration

The homepage newsletter submits directly to Kit form 10021383 using its public signup endpoint. Local JavaScript provides inline confirmation and error feedback; without JavaScript, the form posts directly to Kit. The Netlify security policy permits this endpoint. No API key is needed. Success asks subscribers to check their inbox for confirmation. A real signup and confirmation email still need verification after deployment.

Run `node scripts/check_newsletter.cjs` to check newsletter response handling with simulated Kit responses. These checks never send a signup to Kit.
