import { readFileSync } from 'node:fs';
import paintings from '../docs/collection-artworks.js';

const origin = 'https://kimberillo.com';
const artistId = origin + '/#artist';
const websiteId = origin + '/#website';
const collectionId = origin + '/#page';
const collectionTitle = 'Rediscovering Home | Kimberillo';
const collectionDescription = 'Rediscovering Home is a collection of twelve plein air oil paintings by Kimber Helm, inspired by the landscapes of Alberta. Explore the artworks and their stories.';
const formatNames = { originals: 'Original painting', prints: 'Fine art print', cards: 'Greeting card', stickers: 'Sticker' };

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const artworkPath = work => `/art/${work.slug}/`;
const artworkTitle = work => `${work.title} | Rediscovering Home | Kimberillo`;
const imagePath = work => `/collection/rediscovering-home-${work.image}-1440.jpg`;
const imageAlt = work => `${work.title}, oil painting by Kimber Helm`;

function jpegDimensions(path) {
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
    artform: 'Painting', artMedium: 'Oil paint', creator: { '@id': artistId },
    isPartOf: { '@id': collectionId }
  };
}

function metadata({ title, description, path, image, alt, graph, dimensions }) {
  const url = origin + path;
  const meta = (key, content, attribute = 'property') => `  <meta ${attribute}="${key}" content="${escape(content)}">`;
  return [
    `  <title>${escape(title)}</title>`,
    meta('description', description, 'name'),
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

const artist = { '@type': 'Person', '@id': artistId, name: 'Kimber Helm', alternateName: 'Kimberillo', url: origin + '/bio/' };
const website = { '@type': 'WebSite', '@id': websiteId, name: 'Kimberillo', url: origin + '/', publisher: { '@id': artistId } };
const collectionPage = {
  '@type': 'CollectionPage', '@id': collectionId, name: collectionTitle, url: origin + '/',
  description: collectionDescription, inLanguage: 'en-CA', isPartOf: { '@id': websiteId }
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
            <div class="card-image"><img class="gallery-art" src="${image(720)}" srcset="${srcset}" sizes="${sizes}" width="${width}" height="${height}" style="${style}" alt="" decoding="async" loading="lazy"></div>
            <div class="card-info"><h3>${escape(work.title)}</h3><p>${escape(work.place)}</p></div>
          </a></li>`;
}

export function collectionPages(template) {
  const cover = paintings[0];
  const homeMetadata = metadata({ title: collectionTitle, description: collectionDescription, path: '/',
    image: imagePath(cover), alt: imageAlt(cover), dimensions: jpegDimensions(imagePath(cover)),
    graph: [artist, website, { ...collectionPage, mainEntity: { '@id': origin + '/#artworks' } }, {
      '@type': 'ItemList', '@id': origin + '/#artworks', name: 'Rediscovering Home artworks',
      itemListElement: paintings.map((work, index) => ({ '@type': 'ListItem', position: index + 1, url: origin + artworkPath(work), name: work.title }))
    }]
  });
  const collection = template.replace(/  <title>.*?<\/title>/, homeMetadata)
    .replace('<ul class="art-grid"></ul>', '<ul class="art-grid">\n' + paintings.map(galleryCard).join('\n') + '\n        </ul>')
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
      graph: [artist, website, collectionPage, {
        '@type': 'WebPage', '@id': url + '#page', name: title, url, description: work.description,
        inLanguage: 'en-CA', isPartOf: { '@id': websiteId }, mainEntity: { '@id': url + '#artwork' },
        breadcrumb: { '@id': url + '#breadcrumb' }
      }, artworkEntity(work), {
        '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Rediscovering Home', item: origin + '/' },
          { '@type': 'ListItem', position: 2, name: work.title, item: url }
        ]
      }]
    });
    const directLinks = Object.entries(work.products).map(([format, product]) =>
      `<li><a href="https://kimberillo.myshopify.com/products/${product.handle}">${formatNames[format]}</a></li>`).join('');
    artworks[work.slug] = template.replace(/  <title>.*?<\/title>/, head)
      .replace(/<section class="collection-cover"[\s\S]*?(?=<article id="detail")/, '')
      .replace('<article id="detail" class="wrapper" hidden', '<article id="detail" class="wrapper"')
      .replaceAll('href="#paintings"', 'href="/#paintings"')
      .replace('href="#top"', 'href="/#top"')
      .replace('<h1 id="art-title"></h1>', `<h1 id="art-title">${escape(work.title)}</h1>`)
      .replace('<p id="place"></p>', `<p id="place">Painted on location at ${escape(work.place)}</p>`)
      .replace('<p id="story"></p>', `<p id="story">${escape(work.intro || work.story)}</p>`)
      .replace('<img id="artwork" alt="">', `<img id="artwork" src="${image}" alt="${imageAlt(work)}">`)
      .replace('<div id="buy-panels"></div>', `<div id="buy-panels"></div><noscript><p>Shop available formats:</p><ul>${directLinks}</ul></noscript>`)
      .replace('<section class="field" aria-label="Behind the painting"></section>',
        `<section class="field" aria-label="Behind the painting"><blockquote>${escape(work.story)}</blockquote></section>`);
  }
  return { collection, artworks, paths: paintings.map(artworkPath) };
}
