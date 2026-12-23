// Carry the incoming campaign parameters when navigating from the collecting guide.
if (location.search) {
  for (const link of document.querySelectorAll('a[href^="/art/"], a[href="/#paintings"], a[href="/"]')) {
    link.href = link.pathname + location.search + link.hash;
  }
}
