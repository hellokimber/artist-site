const cookie = '__Host-kimberillo';
const lifetime = 7 * 86400;
const bytes = value => new TextEncoder().encode(value);

async function signer(secret, password) {
  // Rotating either secret invalidates previously issued passes.
  const key = await crypto.subtle.importKey('raw', bytes(JSON.stringify([secret, password])),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return {
    async sign(message) {
      const signature = await crypto.subtle.sign('HMAC', key, bytes(message));
      return btoa(String.fromCharCode(...new Uint8Array(signature)));
    },
    verify(message, signature) {
      return crypto.subtle.verify('HMAC', key, Uint8Array.from(atob(signature), c => c.charCodeAt(0)), bytes(message));
    }
  };
}

export const collectionPolicy = [
  "default-src 'self'", "base-uri 'none'", "frame-ancestors 'none'", "object-src 'none'",
  "img-src 'self' https://cdn.shopify.com data:", "style-src 'self' 'unsafe-inline'",
  "script-src 'self' https://sdks.shopifycdn.com",
  "connect-src 'self' https://app.kit.com https://btb7cg-s1.myshopify.com",
  "form-action 'self' https://app.kit.com https://*.myshopify.com https://shop.app"
].join('; ');

export function createHandler({ entrance, collection, artworks = {}, launched }) {
  return async (request, context) => {
    const url = new URL(request.url);
    // Netlify's static redirects run after this handler on collection routes.
    if (url.hostname === 'artofkimber.com') {
      return Response.redirect('https://kimberillo.com' + url.pathname + url.search, 301);
    }
    const asset = url.pathname.startsWith('/collection/');
    const artwork = /^\/art\/([^/]+)(?:\/(?:paintings|originals|prints|cards|stickers))?\/?$/.exec(url.pathname);
    const artworkPage = artwork && Object.hasOwn(artworks, artwork[1]) ? artworks[artwork[1]] : undefined;
    const headers = new Headers({ 'Cache-Control': 'private, no-store', 'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': collectionPolicy, 'Referrer-Policy': 'strict-origin-when-cross-origin' });
    const respond = (html, status = 200) => new Response(request.method === 'HEAD' ? null : html, { headers, status });
    if (url.pathname.startsWith('/art/') && !artworkPage) return context.next();
    const show = () => asset ? context.next() : respond(artworkPage ?? collection);
    if (launched) return show();

    const verifier = Netlify.env.get('EARLY_ACCESS_PASSWORD_VERIFIER');
    const password = verifier === undefined ? Netlify.env.get('EARLY_ACCESS_PASSWORD') : undefined;
    const secret = Netlify.env.get('EARLY_ACCESS_SECRET');
    const configured = secret?.length >= 32 && (password || /^[A-Za-z0-9+/]{43}=$/.test(verifier));
    const now = Math.floor(Date.now() / 1000);
    const login = request.method === 'POST' && !asset;
    const value = context.cookies.get(cookie) || '';
    const pass = /^(\d{10})\.([A-Za-z0-9+/]{43}=)$/.exec(value);
    if (configured && (login || pass)) {
      const auth = await signer(secret, verifier ?? password);
      if (login) {
        if (request.headers.get('origin') !== url.origin ||
            !request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded') ||
            Number(request.headers.get('content-length')) > 4096) return respond('', 403);
        const attempt = new URLSearchParams(await request.text()).get('password');
        const passwordAuth = verifier ? await signer(secret, 'password-verifier') : auth;
        const expected = verifier ?? await auth.sign('login:' + password);
        if (attempt && await passwordAuth.verify('login:' + attempt, expected)) {
          const expiry = now + lifetime;
          const token = expiry + '.' + await auth.sign('pass:' + expiry);
          headers.set('Set-Cookie', cookie + '=' + token + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + lifetime);
          headers.set('Location', '/');
          return respond(null, 303);
        }
      } else if (Number(pass[1]) > now && await auth.verify('pass:' + pass[1], pass[2])) {
        if (!asset) return show();
        const response = await context.next();
        response.headers.set('Cache-Control', 'private, no-store');
        return response;
      }
    }
    if (asset) return respond('', 404);
    if (!login) return respond(entrance);
    const message = configured ? 'That password didn’t match. Please try again.' : 'Early access isn’t open yet. Please check back soon.';
    return respond(entrance.replace('role="alert">', 'role="alert">' + message)
      .replace('id="password"', 'id="password" autofocus aria-invalid="true"'), configured ? 401 : 503);
  };
}
