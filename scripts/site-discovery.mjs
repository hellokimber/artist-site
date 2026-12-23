import paintings from '../docs/collection-artworks.js';
import { origin, artist, artistId, website, websiteId, artworkPath, imagePath, escape, metadata, jpegDimensions } from './collection-pages.mjs';

const guidePath = '/collecting/';
const guideTitle = 'Collecting Kimberillo Art | Original Paintings, Prints & Cards';
const guideDescription = 'Learn about Kimber Helm’s original Alberta landscape paintings, archival fine art prints, cards and stickers, including framing and shipping details.';
const pageTitles = {
  bio: 'Kimber Helm | Alberta Artist & Printmaker | Kimberillo',
  portfolio: 'Printmaking & Illustration Portfolio | Kimber Helm | Kimberillo',
  contact: 'Contact Kimber Helm | Kimberillo Art & Order Inquiries'
};

// Titles, media and years are taken from the published portfolio captions.
const portfolioWorks = [
  ['song-of-the-sea', 'Song of the Sea', 'Linocut', '2019', 'Black and white linocut with waves, sea creatures and hand-carved lettering.'],
  ['promise-of-the-wind', 'Promise of the Wind', 'Linocut', '2019', 'Black and white linocut with birds, flowing leaves and hand-carved lettering.'],
  ['among-the-daisies', 'Among the Daisies', 'Linocut', '2019', 'Black and white linocut of daisies and leaves surrounding hand-carved lettering.'],
  ['someone-watching-over-me', 'Someone Watching Over Me', 'Linocut', '2012', 'Black and white linocut of a figure in a mountainous landscape beneath a watchful eye.'],
  ['liminal-spaces', 'Liminal Spaces', 'Reduction woodcut', '2012', 'Layered blue reduction woodcut with abstract water, light and textured shapes.'],
  ['find-the-stories', 'Find the Stories', 'Linocut', '2018', 'Blue linocut with hand-carved lettering reading Find the stories.'],
  ['blu', 'Blu', 'Screenprint', '2019', 'Screenprint of an octopus in blue, purple and red.'],
  ['fritillaria-hermonis', 'Fritillaria Hermonis', 'Linocut', '2018', 'White botanical lines depicting fritillaria flowers against a dark background.']
].map(([slug, name, artMedium, dateCreated, description]) => ({
  '@type': 'VisualArtwork', '@id': `${origin}/portfolio/#${slug}`, name, artform: 'Printmaking', artMedium,
  dateCreated, description, url: `${origin}/portfolio/#${slug}`, image: `${origin}/assets/${slug}-960.jpg`,
  creator: { '@id': artistId }, copyrightHolder: { '@id': artistId }, copyrightNotice: '© Kimber Helm. All rights reserved.'
}));

export function enrichExistingPage(html, page) {
  const title = pageTitles[page];
  if (!title) return html;
  const metaTitle = /(<meta property="og:title" content=")[^"]*(">)/;
  return html.replace(/<title>[^<]+<\/title>/, `<title>${escape(title)}</title>`)
    .replace(metaTitle, `$1${escape(title)}$2`)
    .replace('</head>', '<meta name="robots" content="max-image-preview:large">\n</head>')
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, json, close) => {
      const data = JSON.parse(json);
      data['@graph'] = data['@graph'].map(node => {
        if (node['@id'] === artistId) return artist;
        if (node['@id'] === websiteId) return website;
        if (node['@id'] === `${origin}/${page}/#page`) {
          const pageNode = { ...node, name: title, inLanguage: 'en-CA', isAccessibleForFree: true };
          if (page === 'bio') return { ...pageNode, '@type': 'ProfilePage', mainEntity: { '@id': artistId } };
          if (page === 'contact') return { ...pageNode, '@type': 'ContactPage' };
          if (page === 'portfolio') return { ...pageNode, mainEntity: { '@id': origin + '/portfolio/#works' } };
        }
        return node;
      });
      if (page === 'portfolio') {
        data['@graph'].push({ '@type': 'ItemList', '@id': origin + '/portfolio/#works', name: 'Selected printmaking works',
          itemListElement: portfolioWorks.map((work, index) => ({ '@type': 'ListItem', position: index + 1, item: { '@id': work['@id'] } })) }, ...portfolioWorks);
      }
      return open + JSON.stringify(data).replaceAll('<', '\\u003c') + close;
    });
}

const listFormats = format => paintings.filter(work => work.products[format]).map(work =>
  `<li><a href="${artworkPath(work)}${format}/">${escape(work.title)}</a></li>`).join('');

export function collectingPage(header, footer) {
  const cover = paintings[0];
  const url = origin + guidePath;
  const dimensions = jpegDimensions(imagePath(cover));
  const srcset = [480, 960, 1440].map(width => `/collection/rediscovering-home-${cover.image}-${width}.jpg ${width}w`).join(', ');
  const head = metadata({ title: guideTitle, description: guideDescription, path: guidePath,
    image: imagePath(cover), alt: cover.imageAlt, dimensions,
    graph: [artist, website, {
      '@type': 'WebPage', '@id': url + '#page', url, name: guideTitle, description: guideDescription,
      inLanguage: 'en-CA', isAccessibleForFree: true, isPartOf: { '@id': websiteId }, about: { '@id': artistId },
      breadcrumb: { '@id': url + '#breadcrumb' }
    }, {
      '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Kimberillo', item: origin + '/' },
        { '@type': 'ListItem', position: 2, name: 'Collecting guide', item: url }
      ]
    }]
  });
  return `<!doctype html>
<html lang="en-CA"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${head}
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/header.css"><link rel="stylesheet" href="/collecting.css">
  <script src="/newsletter.js" defer></script><script src="/collecting-links.js" defer></script>
</head><body>
  <a class="skip-link" href="#main">Skip to content</a>
  ${header}
  <main id="main" class="collecting-guide section-wrap">
    <header class="collecting-intro">
      <div>
        <p class="eyebrow">Rediscovering Home</p>
        <h1>Collecting Kimberillo art</h1>
        <p>Find a piece of Alberta to bring home. <a href="/bio/">Kimber Helm</a> paints landscapes outdoors, on location, from the foothills to the Rocky Mountains.</p>
        <a class="button" href="/#paintings">Explore all twelve paintings</a>
      </div>
      <figure><a href="${artworkPath(cover)}"><img src="${imagePath(cover)}" srcset="${srcset}" sizes="(max-width: 700px) 88vw, 380px" width="${dimensions.width}" height="${dimensions.height}" alt="${escape(cover.imageAlt)}" loading="eager" fetchpriority="high"></a><figcaption><a href="${artworkPath(cover)}">${escape(cover.title)}</a>, ${escape(cover.place)}</figcaption></figure>
    </header>
    <section aria-labelledby="originals-title">
      <h2 id="originals-title">Original oil paintings</h2>
      <p>The originals from Rediscovering Home were painted en plein air, meaning outdoors in front of the landscape. Each piece preserves traces of the painting experience, from the underpainting to the marks made while carrying the fresh painting home.</p>
      <p>Open a painting and select Original to see its current availability and framing information. Some originals are already with private collectors.</p>
      <ul class="collecting-art-links">${listFormats('originals')}</ul>
    </section>
    <section aria-labelledby="prints-title">
      <h2 id="prints-title">Archival fine art prints</h2>
      <p>The museum-quality prints are made to order by a local Calgary printer using archival pigment inks on 100% cotton rag paper. Each print is hand signed and hand titled on the front and back and comes with a signed certificate of authenticity.</p>
      <p>Each artwork has its own print sizes and includes a one-inch white paper border on every side for framing. Prints arrive unframed. Choose the Fine art print format to see current sizes and prices.</p>
      <ul class="collecting-art-links">${listFormats('prints')}</ul>
    </section>
    <section aria-labelledby="cards-title">
      <h2 id="cards-title">Greeting cards and stickers</h2>
      <p>All twelve paintings are available as greeting card designs, and selected paintings are also offered as stickers. See individual artwork pages for current availability and product details.</p>
      <p>Explore sticker designs for ${paintings.filter(work => work.products.stickers).map(work => `<a href="${artworkPath(work)}stickers/">${escape(work.title)}</a>`).join(' and ')}.</p>
      <a href="/#paintings">Browse the collection for greeting cards</a>
    </section>
    <section aria-labelledby="shipping-title">
      <h2 id="shipping-title">Shipping and orders</h2>
      <p>Fine art prints are wrapped in glassine and paper, rolled on a sturdy core and packed in a rigid shipping box. Print orders are tracked and insured. Originals are carefully packed for shipping.</p>
      <p>See the artwork page and checkout for current fulfillment and shipping details. International buyers are responsible for any applicable duties, import fees and VAT. For a shipping quote to the USA, <a href="/contact/">contact Kimber</a> before ordering.</p>
      <p>For questions about an artwork, an existing order or another format, <a href="/contact/">send Kimber a message</a>.</p>
    </section>
    <section aria-labelledby="artist-title">
      <h2 id="artist-title">Meet the artist</h2>
      <p>Kimber Helm, the artist behind Kimberillo, works in oil painting and linocut printmaking in Alberta, Canada. Explore her <a href="/bio/">biography and artist statement</a> or visit her <a href="/portfolio/">printmaking and illustration portfolio</a>.</p>
    </section>
  </main>
  ${footer}
</body></html>`;
}

function sitemapEntry(path, images = []) {
  const imageEntries = images.map(image => `\n    <image:image><image:loc>${escape(image)}</image:loc></image:image>`).join('');
  return `  <url><loc>${origin}${path}</loc>${imageEntries}\n  </url>`;
}

export function publicSitemap() {
  const entries = [sitemapEntry('/', paintings.map(work => origin + imagePath(work))),
    sitemapEntry('/bio/', [artist.image]), sitemapEntry('/contact/'),
    sitemapEntry('/portfolio/', portfolioWorks.map(work => work.image)),
    sitemapEntry(guidePath, [origin + imagePath(paintings[0])]),
    ...paintings.map(work => sitemapEntry(artworkPath(work), [origin + imagePath(work)]))];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.join('\n')}\n</urlset>\n`;
}

export function llmsIndex() {
  const works = paintings.map(work => `- [${work.title}](${origin}${artworkPath(work)}): ${work.description}`).join('\n');
  return `# Kimberillo

> Official website of Kimber Helm, an Alberta-based artist, designer and writer. Rediscovering Home is a collection of twelve plein air oil paintings inspired by Alberta's landscapes.

The artwork pages describe the paintings, places and available product formats. Current prices, variant options and inventory are provided by Shopify on the linked storefront pages. All artworks are © Kimber Helm, all rights reserved.

## About and shop

- [Rediscovering Home collection](${origin}/): Twelve landscape oil paintings created on location in Alberta, Canada.
- [Collecting guide](${origin}${guidePath}): Original paintings, archival fine art prints, cards, stickers, framing and shipping information.
- [Kimber Helm biography and artist statement](${origin}/bio/): Official artist information.
- [Printmaking and illustration portfolio](${origin}/portfolio/): Linocuts, woodcuts, screenprints, sketchbooks and artist FAQ.
- [Contact Kimber](${origin}/contact/): Artwork, order and shipping inquiries.

## Rediscovering Home artworks

${works}

## Optional

- [Sitemap](${origin}/sitemap.xml): Canonical website and artwork image URLs.
- [Instagram](https://www.instagram.com/kimberillo/): Official artist profile.
- [YouTube](https://www.youtube.com/@kimberillo): The artist's creative process.
`;
}
