export default function redirectFormerDomain(request) {
  const url = new URL(request.url);
  if (url.hostname !== 'artofkimber.com') return;

  let source = url;
  // The prerender extension can rewrite recognized crawler requests first.
  if (url.pathname === '/netlify-prerender-function') {
    try {
      source = new URL(url.searchParams.get('url'));
    } catch {
      return new Response(null, { status: 404 });
    }
    if (source.hostname !== url.hostname || !['http:', 'https:'].includes(source.protocol)) {
      return new Response(null, { status: 404 });
    }
  }
  return Response.redirect('https://kimberillo.com' + source.pathname + source.search, 301);
}
