import { readFileSync } from 'node:fs';
import paintings from '../docs/collection-artworks.js';

export const origin = 'https://kimberillo.com';
export const artistId = origin + '/#artist';
export const websiteId = origin + '/#website';
const collectionId = origin + '/#page';
export const collectionTitle = 'Alberta Landscape Paintings | Rediscovering Home | Kimberillo';
const collectionDescription = 'Rediscovering Home is a collection of twelve plein air oil paintings by Kimber Helm, inspired by the landscapes of Alberta. Explore the artworks and their stories.';
const formatNames = { originals: 'Original painting', prints: 'Fine art print', cards: 'Greeting card', stickers: 'Sticker' };

export const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const artworkPath = work => `/art/${work.slug}/`;
const artworkTitle = work => work.seoTitle;
export const imagePath = work => `/collection/rediscovering-home-${work.image}-1440.jpg`;
const imageAlt = work => work.imageAlt;

export function jpegDimensions(path) {
  const image = readFileSync('dist' + path);
  // Read the JPEG start-of-frame segment rather than assuming the source aspect ratio.
  for (let offset = 2; offset + 9 < image.length;) {
    const marker = image.readUInt16BE(offset);
    if (marker === 0xffc0 || marker === 0xffc2) {
      return { width: image.readUInt16BE(offset + 7), height: image.readUInt16BE(offset + 5) };
    }
    offset += 2 + image.readUInt16BE(offset + 2);
  }
  throw Error(`Could not read dimensions of ${path}`);
}

function artworkEntity(work) {
  const url = origin + artworkPath(work);
  return {
    '@type': 'VisualArtwork', '@id': url + '#artwork', name: work.title, url,
    description: work.description, image: origin + imagePath(work),
    artform: 'Painting', artMedium: 'Oil paint', genre: 'Landscape painting', creator: { '@id': artistId },
    locationCreated: { '@type': 'Place', name: work.place, address: { '@type': 'PostalAddress', addressRegion: 'Alberta', addressCountry: 'CA' } },
    copyrightHolder: { '@id': artistId }, copyrightNotice: '© Kimber Helm. All rights reserved.',
    mainEntityOfPage: { '@id': url + '#page' },
    isPartOf: { '@id': collectionId }
  };
}

export function metadata({ title, description, path, image, alt, graph, dimensions, indexable = true }) {
  const url = origin + path;
  const meta = (key, content, attribute = 'property') => `  <meta ${attribute}="${key}" content="${escape(content)}">`;
  return [
    `  <title>${escape(title)}</title>`,
    meta('description', description, 'name'),
    meta('robots', indexable ? 'max-image-preview:large' : 'noindex,nofollow', 'name'),
    `  <link rel="canonical" href="${url}">`,
    meta('og:type', 'website'),
    meta('og:site_name', 'Kimberillo'),
    meta('og:locale', 'en_CA'),
    meta('og:title', title),
    meta('og:description', description),
    meta('og:url', url),
    meta('og:image', origin + image),
    meta('og:image:type', 'image/jpeg'),
    meta('og:image:width', dimensions.width),
    meta('og:image:height', dimensions.height),
    meta('og:image:alt', alt),
    meta('twitter:card', 'summary_large_image', 'name'),
    meta('twitter:title', title, 'name'),
    meta('twitter:description', description, 'name'),
    meta('twitter:image', origin + image, 'name'),
    meta('twitter:image:alt', alt, 'name'),
    '  <script type="application/ld+json">',
    JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replaceAll('<', '\\u003c'),
    '  </script>'
  ].join('\n');
}

export const artist = {
  '@type': 'Person', '@id': artistId, name: 'Kimber Helm', alternateName: 'Kimberillo', url: origin + '/bio/',
  jobTitle: 'Artist', description: 'Alberta-based artist, designer and writer working in oil painting and linocut printmaking.',
  image: origin + '/assets/kimber-profile-1024.webp',
  homeLocation: { '@type': 'AdministrativeArea', name: 'Alberta, Canada' },
  sameAs: ['https://www.instagram.com/kimberillo/', 'https://www.youtube.com/@kimberillo']
};
export const website = { '@type': 'WebSite', '@id': websiteId, name: 'Kimberillo', url: origin + '/', inLanguage: 'en-CA', publisher: { '@id': artistId } };
const collectionPage = {
  '@type': 'CollectionPage', '@id': collectionId, name: collectionTitle, url: origin + '/',
  description: collectionDescription, inLanguage: 'en-CA', isPartOf: { '@id': websiteId }, about: { '@id': artistId }
};

function galleryCard(work) {
  const [width, height] = work.artSize;
  const scale = Math.max(1, width / height / 0.8);
  const sizes = [
    ...(scale === 1 ? ['auto'] : []),
    `(max-width: 360px) ${88 * scale}vw`, `(max-width: 800px) ${43 * scale}vw`,
    `(max-width: 1280px) ${27 * scale}vw`, `${Math.ceil(342 * scale)}px`
  ].join(', ');
  const image = size => `/collection/gallery/${work.slug}-art-${size}.webp`;
  const srcset = [360, 720, 1080].map(size => `${image(size)} ${size}w`).join(', ');
  const style = `object-position: ${work.cropPosition || 'center'};` + (work.previewBrightness ? ` filter: brightness(${work.previewBrightness});` : '');
  return `          <li><a class="art-card" href="${artworkPath(work)}">
            <div class="card-image"><img class="gallery-art" src="${image(720)}" srcset="${srcset}" sizes="${sizes}" width="${width}" height="${height}" style="${style}" alt="${escape(imageAlt(work))}" decoding="async" loading="lazy"></div>
            <div class="card-info"><h3>${escape(work.title)}</h3><p>${escape(work.place)}</p></div>
          </a></li>`;
}

function artworkContext(work, published) {
  const formatLinks = Object.keys(work.products).map(format =>
    `<li><a href="${artworkPath(work)}${format}/">${formatNames[format]}</a></li>`).join('');
  const related = work.related.map(slug => {
    const item = paintings.find(painting => painting.slug === slug);
    return `<li><a href="${artworkPath(item)}">${escape(item.title)}</a><span>${escape(item.place)}</span></li>`;
  }).join('');
  return `<section class="artwork-context" aria-labelledby="artwork-context-title">
    <div>
      <h2 id="artwork-context-title">About the artwork</h2>
      <p>${escape(work.title)} is a plein air oil painting by <a href="/bio/">Kimber Helm</a>, created at ${escape(work.place)}, Alberta, Canada, for the <a href="/#paintings">Rediscovering Home collection</a>.</p>
      <p class="context-label">Formats to explore</p><ul class="format-links">${formatLinks}</ul>
      ${published ? '<p><a href="/collecting/">Read the collecting guide</a> for details about prints, originals and shipping.</p>' : ''}
    </div>
    <div>
      <h2>Explore related paintings</h2>
      <ul class="related-artworks">${related}</ul>
    </div>
  </section>`;
}

function initialFormatOptions(html, work) {
  for (const format of ['prints', 'cards', 'stickers']) {
    if (!work.products[format]) {
      const input = `<input type="radio" name="format" value="${format}"`;
      html = html.replace(`<label>${input}`, `<label hidden>${input} disabled`);
    }
  }
  if (work.originalSold) {
    html = html.replace('name="format" value="originals"', 'name="format" value="originals" class="sold" aria-label="Original, sold out"');
  }
  return html;
}

export function collectionPages(template, published = false) {
  template = template.replace('<meta name="robots" content="noindex,nofollow">', '');
  const cover = paintings[0];
  const homeMetadata = metadata({ title: collectionTitle, description: collectionDescription, path: '/',
    indexable: published,
    image: imagePath(cover), alt: imageAlt(cover), dimensions: jpegDimensions(imagePath(cover)),
    graph: [artist, website, { ...collectionPage, mainEntity: { '@id': origin + '/#artworks' } }, {
      '@type': 'ItemList', '@id': origin + '/#artworks', name: 'Rediscovering Home artworks',
      itemListElement: paintings.map((work, index) => ({ '@type': 'ListItem', position: index + 1, url: origin + artworkPath(work), name: work.title }))
    }]
  });
  const collection = template.replace(/  <title>.*?<\/title>/, homeMetadata)
    .replace('<ul class="art-grid"></ul>', '<ul class="art-grid">\n' + paintings.map(galleryCard).join('\n') + '\n        </ul>')
    .replace('<h2 class="gallery-head" id="gallery-title">The collection</h2>', `<header class="gallery-head"><h2 id="gallery-title">The collection</h2>
      <p>Twelve plein air oil paintings by <a href="/bio/">Alberta artist Kimber Helm</a>, created on location from the Rocky Mountains to the foothills. Explore original paintings, fine art prints, greeting cards and selected stickers.${published ? ' <a href="/collecting/">Learn about the different formats.</a>' : ''}</p></header>`)
    .replace('        <noscript>Please enable JavaScript to browse the paintings.</noscript>\n', '')
    .replace('<h1 id="art-title"></h1>', '<h2 id="art-title"></h2>');

  const artworks = {};
  for (const work of paintings) {
    const path = artworkPath(work);
    const url = origin + path;
    const title = artworkTitle(work);
    const image = imagePath(work);
    const dimensions = jpegDimensions(image);
    const head = metadata({ title, description: work.description, path, image, alt: imageAlt(work), dimensions,
      indexable: published,
      graph: [artist, website, collectionPage, {
        '@type': 'WebPage', '@id': url + '#page', name: title, url, description: work.description,
        inLanguage: 'en-CA', isPartOf: { '@id': websiteId }, mainEntity: { '@id': url + '#artwork' },
        primaryImageOfPage: { '@id': url + '#image' }, breadcrumb: { '@id': url + '#breadcrumb' }
      }, artworkEntity(work), {
        '@type': 'ImageObject', '@id': url + '#image', contentUrl: origin + image,
        caption: imageAlt(work), creditText: 'Artwork by Kimber Helm', copyrightNotice: '© Kimber Helm. All rights reserved.',
        width: dimensions.width, height: dimensions.height
      }, {
        '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Rediscovering Home', item: origin + '/' },
          { '@type': 'ListItem', position: 2, name: work.title, item: url }
        ]
      }]
    });
    const directLinks = Object.entries(work.products).map(([format, product]) =>
      `<li><a href="https://kimberillo.myshopify.com/products/${product.handle}">${formatNames[format]}</a></li>`).join('');
    const html = template.replace(/  <title>.*?<\/title>/, head)
      .replace(/<section class="collection-cover"[\s\S]*?(?=<article id="detail")/, '')
      .replace('<article id="detail" class="wrapper" hidden', '<article id="detail" class="wrapper"')
      .replaceAll('href="#paintings"', 'href="/#paintings"')
      .replace('href="#top"', 'href="/#top"')
      .replace('<h1 id="art-title"></h1>', `<h1 id="art-title">${escape(work.title)}</h1>`)
      .replace('<p id="place"></p>', `<p id="place">Painted on location at ${escape(work.place)}</p>`)
      .replace('<p id="story"></p>', `<p id="story">${escape(work.intro || work.story)}</p>`)
      .replace('<img id="artwork" alt="">', `<img id="artwork" src="${image}" alt="${escape(imageAlt(work))}">`)
      .replace('<div id="buy-panels"></div>', `<div id="buy-panels"></div><noscript><p>Shop available formats:</p><ul>${directLinks}</ul></noscript>`)
      .replace('<section class="field" aria-label="Behind the painting"></section>',
        `<section class="field" aria-label="Behind the painting"><blockquote>${escape(work.story)}</blockquote></section>\n${artworkContext(work, published)}`);
    artworks[work.slug] = initialFormatOptions(html, work);
  }
  return { collection, artworks, paths: paintings.map(artworkPath) };
}
