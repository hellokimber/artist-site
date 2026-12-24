export default function redirectFormerDomain(request) {
  const url = new URL(request.url);
  if (url.hostname !== 'artofkimber.com') return;
  return Response.redirect('https://kimberillo.com' + url.pathname + url.search, 301);
}
