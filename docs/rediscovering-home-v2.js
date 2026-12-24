const find = selector => document.querySelector(selector);
const gallery = find('.art-grid');
const detail = find('#detail');
const collectionTitle = document.title;
const storefront = document.documentElement.hasAttribute('data-storefront');
const formats = ['originals', 'prints', 'cards', 'stickers'];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const videoVisibilityThreshold = 0.35;
let stopDetailVideo;

function setupFieldVideo(container, label) {
  const video = container.querySelector('video');
  const toggle = container.querySelector('.field-video-toggle');
  let pausedByUser = false;

  function updateToggle() {
    toggle.setAttribute('aria-label', (video.paused ? 'Play ' : 'Pause ') + label);
  }

  updateToggle();
  video.addEventListener('play', updateToggle);
  video.addEventListener('pause', updateToggle);
  toggle.addEventListener('click', () => {
    pausedByUser = !video.paused;
    if (pausedByUser) video.pause();
    else video.play().catch(updateToggle);
  });

  const observer = new IntersectionObserver(([entry]) => {
    if (!video.isConnected) return;
    if (entry.intersectionRatio < videoVisibilityThreshold) {
      video.pause();
    } else if (!reducedMotion.matches && !pausedByUser) {
      video.play().catch(updateToggle);
    }
  }, { threshold: videoVisibilityThreshold });
  observer.observe(video);
  return () => {
    observer.disconnect();
    observer.takeRecords();
    video.pause();
  };
}

const featuredVideo = find('.field-gallery .field-main');
if (featuredVideo) setupFieldVideo(featuredVideo, 'print reveal');

const listings = 'assets/rediscovering-home-listings/';
const paintingImage = (work, width) => `assets/rediscovering-home-${work.image}-${width}.jpg`;
const framedImage = (work, view) => listings + work.slug + '-' + view + (work.products.originals ? '.webp' : '.jpg');

function setFieldPhoto(image, photo, slotWidth) {
  const maxWidth = photo.width || 1200;
  const widths = photo.widths || (maxWidth > 480 ? [480, maxWidth] : [maxWidth]);
  const base = 'field/' + photo.file;
  image.sizes = `(max-width: 760px) 90vw, ${slotWidth}px`;
  if (widths.length > 1) {
    image.srcset = widths.map(width => `${base}-${width}.webp ${width}w`).join(', ');
  }
  image.src = `${base}-${widths.at(-1)}.webp`;
  image.alt = photo.alt;
  image.style.objectPosition = photo.position || 'center';
  image.classList.toggle('mirrored', Boolean(photo.mirrored));
}

function setFieldVideo(image, work, { width, height, label }) {
  const base = 'field/' + work.slug + '-video';
  const player = find('#field-video').content.cloneNode(true);
  const video = player.querySelector('video');
  video.width = width;
  video.height = height;
  video.poster = base + '.jpg';
  video.setAttribute('aria-label', label);
  player.querySelector('source').src = base + '.mp4';
  const slot = image.parentElement;
  slot.classList.add('field-video');
  image.replaceWith(player);
  return setupFieldVideo(slot, label);
}

function renderField(container, work, featured = false) {
  const fragment = find('#field-story').content.cloneNode(true);
  const { quote, photos, video } = work.experience;
  const main = fragment.querySelector('.field-main img');
  const second = fragment.querySelector('.field-detail img');
  let stopVideo;
  if (video?.slot === 'main') {
    stopVideo = setFieldVideo(main, work, video);
  } else if (photos[0]) {
    setFieldPhoto(main, photos[0], 520);
    if (photos[0].landscape) main.parentElement.classList.add('wide-photo');
  } else {
    main.src = framedImage(work, 'angle');
    main.alt = work.title + ' in its frame';
  }
  const inset = container.closest('.field-feature');
  if (video?.slot === 'detail') {
    stopVideo = setFieldVideo(second, work, video);
  } else if (photos[1] && !inset) {
    setFieldPhoto(second, photos[1], 620);
  } else {
    second.src = paintingImage(work, inset ? 960 : 1440);
    second.alt = inset ? work.title : 'Detail of ' + work.title;
    second.classList.toggle('crop', !inset);
  }
  fragment.querySelector('.eyebrow').textContent = work.place;
  const text = fragment.querySelector('blockquote');
  const story = work.story.replace(' From the Rediscovering Home series, 2025.', '');
  text.textContent = quote ? '“' + quote + '”' : story;
  const link = fragment.querySelector('a');
  if (featured) {
    link.href = artworkUrl(work);
    link.textContent = 'View ' + work.title + ' →';
  } else {
    link.remove();
  }
  container.replaceChildren(fragment);
  return stopVideo;
}

function artworkUrl(work, format, fragmentQuery = '') {
  if (!storefront) return '#art/' + work.slug + (format ? '/' + format : '');
  const suffix = formats.includes(format) ? format + '/' : '';
  const query = [location.search.slice(1), fragmentQuery].filter(Boolean).join('&');
  return '/art/' + work.slug + '/' + suffix + (query ? '?' + query : '');
}

// Keep campaign parameters on both navigation and the legacy artwork redirect.
if (storefront) {
  for (const link of document.querySelectorAll('a[href="/#top"], a[href="/#paintings"]')) {
    link.href = '/' + location.search + link.hash;
  }
  for (const link of document.querySelectorAll('a[href^="/art/"], a[href="/collecting/"]')) {
    link.href = link.pathname + location.search;
  }
}

for (const container of document.querySelectorAll('[data-painting]')) {
  renderField(container, paintings.find(work => work.slug === container.dataset.painting), true);
}

function galleryImage(work, view) {
  const image = new Image();
  [image.width, image.height] = view === 'art' ? work.artSize : [1080, 1080];
  image.alt = view === 'art' ? work.imageAlt : 'Framed view of ' + work.title;
  image.decoding = 'async';
  image.loading = 'lazy';
  const url = width => `gallery/${work.slug}-${view}-${width}.webp`;
  // Account for the image width outside the visible 4:5 crop on high-density screens.
  const [width, height] = work.artSize;
  const scale = view === 'art' ? Math.max(1, width / height / 0.8) : 1;
  if (view === 'art') {
    image.className = 'gallery-art';
    image.style.objectPosition = work.cropPosition || 'center';
    if (work.previewBrightness) image.style.filter = `brightness(${work.previewBrightness})`;
  }
  image.sizes = [
    ...(scale === 1 ? ['auto'] : []),
    `(max-width: 360px) ${88 * scale}vw`,
    `(max-width: 800px) ${43 * scale}vw`,
    `(max-width: 1280px) ${27 * scale}vw`,
    `${Math.ceil(342 * scale)}px`
  ].join(', ');
  image.srcset = [360, 720, 1080].map(width => `${url(width)} ${width}w`).join(', ');
  image.src = url(720);
  return image;
}

function renderGallery() {
  const framed = new URLSearchParams(location.search).get('view') === 'framed';
  gallery.classList.toggle('framed', framed);
  for (const [index, work] of paintings.entries()) {
    let item = gallery.children[index];
    if (!item) {
      item = document.createElement('li');
      item.innerHTML = `
      <a class="art-card">
        <div class="card-image"></div>
        <div class="card-info">
          <h3>${work.title}</h3>
          <p>${work.place}</p>
        </div>
      </a>`;
      gallery.append(item);
    }
    const card = item.querySelector('a');
    card.href = artworkUrl(work);
    const media = card.querySelector('.card-image');
    if (framed || !media.firstElementChild) {
      media.replaceChildren(galleryImage(work, framed ? 'frame' : 'art'));
    }
    if (!framed) {
      // Only request a second image when someone asks to see the frame.
      function loadFrame() {
        if (media.childElementCount > 1) return;
        const frame = galleryImage(work, 'frame');
        frame.alt = '';
        frame.className = 'frame-preview';
        frame.addEventListener('load', () => frame.classList.add('loaded'), { once: true });
        media.append(frame);
      }
      card.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') loadFrame();
      });
      card.addEventListener('focus', () => {
        if (card.matches(':focus-visible')) loadFrame();
      });
    }
  }
}

const artworkFrame = find('.artwork-frame');
const artwork = find('#artwork');
const hoverZoom = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

artworkFrame.addEventListener('pointermove', event => {
  if (!hoverZoom.matches || event.pointerType === 'touch') return;
  const bounds = artworkFrame.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  artwork.style.transformOrigin = (x * 100) + '% ' + (y * 100) + '%';
});

function renderDetail(work, filter) {
  document.title = work.seoTitle;
  find('#art-title').textContent = work.title;
  find('#place').textContent = 'Painted on location at ' + work.place;
  collectionShop.show(work, filter);
  stopDetailVideo = renderField(find('#detail .field'), work);
}

function renderPage(event) {
  stopDetailVideo?.();
  stopDetailVideo = undefined;
  const fragment = location.hash.slice(1);
  const queryIndex = fragment.indexOf('?');
  const [route, slug, source] = (queryIndex === -1 ? fragment : fragment.slice(0, queryIndex)).split('/');
  const fragmentQuery = queryIndex === -1 ? '' : fragment.slice(queryIndex + 1);
  const legacy = route === 'art' && paintings.find(item => item.slug === slug);
  if (storefront && legacy && gallery) {
    document.documentElement.setAttribute('data-analytics-redirect', '');
    location.replace(artworkUrl(legacy, source, fragmentQuery));
    return;
  }
  const pathname = location.pathname.replace(/\/index\.html$/, '/');
  const [, pathSlug, pathFormat] = pathname.match(/^\/art\/([^/]+)(?:\/([^/]+))?\/?$/) || [];
  const work = storefront ? paintings.find(item => item.slug === pathSlug) : legacy;
  const format = storefront ? pathFormat || new URLSearchParams(location.search).get('format') : source;
  for (const section of document.querySelectorAll('main > section')) section.hidden = Boolean(work);
  detail.hidden = !work;
  find('#delivery').hidden = !work;
  if (work) {
    renderDetail(work, formats.includes(format) ? format : 'paintings');
    window.scrollTo(0, 0);
    if (event) find('#back').focus({ preventScroll: true });
    return;
  }

  collectionShop.hide();
  document.title = collectionTitle;
  if (route === 'paintings' || formats.includes(route)) {
    const previous = event && new URL(event.oldURL).hash.split('/');
    const referrer = storefront && !event && document.referrer && new URL(document.referrer);
    const priorArtwork = referrer && referrer.origin === location.origin && referrer.pathname.match(/^\/art\/([^/]+)/)?.[1];
    const returningSlug = priorArtwork || (previous?.[0] === '#art' ? previous[1] : undefined);
    const card = returningSlug && [...gallery.querySelectorAll('a')].find(link => {
      const slug = storefront ? link.pathname.split('/')[2] : link.hash.split('/')[1];
      return slug === returningSlug;
    });
    if (card) {
      const restore = () => {
        card.focus({ preventScroll: true });
        card.scrollIntoView({ block: 'center' });
      };
      // Let the browser finish its initial fragment navigation before restoring the card.
      if (storefront && !event) window.addEventListener('load', () => requestAnimationFrame(restore), { once: true });
      else restore();
    } else {
      find('#paintings')?.scrollIntoView();
    }
  } else if (route === 'top') {
    window.scrollTo(0, 0);
  }
}

if (gallery) {
  renderGallery();
  window.addEventListener('hashchange', renderPage);
}
renderPage();
