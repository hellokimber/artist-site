// Each experience accepts a quote and up to two photos, in display order.
// Field photos use responsive WebP files in /collection/field/. Position sets the crop focus.
// The homepage uses the In the Valley entry for its ranch feature.
// Set collector on a sold work to replace the placeholder with a display name.
const paintings = [
  {
    "slug": "standing-tall",
    "artSize": [2880, 3600],
    "originalSold": true,
    "title": "Standing Tall",
    "place": "Lake Agnes, Banff National Park",
    "image": "5825",
    "experience": {
      "quote": "",
      "photos": [
        {"file": "standing-tall-1", "alt": "Standing Tall on the easel beside the still water of Lake Agnes.", "position": "50% 65%", "mirrored": true},
        {"file": "standing-tall-lake-agnes", "alt": "Mountains and evergreen slopes reflected in Lake Agnes.", "position": "50% 75%"}
      ]
    },
    "story": "What does it mean to stand tall in the face of adversity, to thrive in rocky environments? Standing Tall celebrates the beauty and strength in being steadfast.",
    "products": {
      "prints": {
        "id": "10545349558337",
        "handle": "standing-tall-print",
        "mockupsBySize": {
          "16x20": [
            {"file": "standing-tall-print-framed-interior", "alt": "Standing Tall 16 × 20 framed print above a kitchen counter"}
          ]
        }
      },
      "cards": { "id": "7903928156225", "handle": "standing-tall-card" },
      "stickers": { "id": "10473888120897", "handle": "standing-tall-premium-matte-vinyl-sticker" }
    }
  },
  {
    "slug": "these-are-the-days",
    "artSize": [2863, 3600],
    "title": "These Are the Days",
    "place": "Two Jack Lake, Banff National Park",
    "image": "5827",
    "experience": {
      "quote": "",
      "photos": [
        {"file": "these-are-the-days-palette", "alt": "A close-up of These Are the Days on the easel above Kimber’s oil paint palette.", "position": "center top", "width": 1440},
        {"file": "these-are-the-days-2", "alt": "Kimber with her painting on the rocky shore of Two Jack Lake.", "position": "50% 58%"}
      ]
    },
    "intro": "These Are the Days calls to mind those carefree, fun-filled days of childhood vacations, splashing through clear mountain lakes, and soaking in both the sunshine and the rain with family and friends.",
    "story": "The clouds were ever moving and dancing as I painted, playing peek-a-boo with the mountains as they swirled across the sky.",
    "products": {
      "originals": { "id": "7680646742081", "handle": "these-are-the-days-8-x-10" },
      "prints": {
        "id": "10545350246465",
        "handle": "these-are-the-days-print",
        "mockupsBySize": {
          "16x20": [
            {"file": "these-are-the-days-print-framed-interior", "alt": "These Are the Days 16 × 20 framed print above a kitchen counter"}
          ]
        }
      },
      "cards": { "id": "7903935070273", "handle": "these-are-the-days-card" }
    }
  },
  {
    "slug": "reflections-in-purple",
    "artSize": [2851, 3600],
    "originalSold": true,
    "title": "Reflections in Purple",
    "place": "Cascade Ponds, Banff National Park",
    "image": "5830",
    "experience": {
      "quote": "",
      "photos": [
        {"file": "reflections-in-purple-cascade-ponds", "alt": "A wooden footbridge and mountain peaks reflected in the still water at Cascade Ponds.", "position": "50% 62%", "width": 1440},
        {"file": "reflections-in-purple-2", "alt": "Kimber with Reflections in Purple beside Cascade Ponds.", "position": "50% 59%"}
      ]
    },
    "story": "Let yourself breathe, reflect, and feel the quiet before the business of life resumes.",
    "products": {
      "prints": {
        "id": "10545349820481",
        "handle": "reflections-in-purple-print",
        "mockupsBySize": {
          "16x20": [
            {"file": "reflections-in-purple-print-framed-interior", "alt": "Reflections in Purple 16 × 20 framed print above a kitchen counter"}
          ]
        }
      },
      "cards": { "id": "7903937134657", "handle": "reflections-in-purple-card" },
      "stickers": { "id": "10473898967105", "handle": "reflections-in-purple-premium-matte-vinyl-sticker" }
    }
  },
  {
    "slug": "garden-of-time",
    "artSize": [2880, 3600],
    "originalSold": true,
    "title": "Garden of Time",
    "place": "Cascade of Time Gardens, Banff",
    "image": "5828",
    "experience": {
      "quote": "",
      "video": {"slot": "main", "width": 720, "height": 1280, "label": "Cascade of Time Gardens"},
      "photos": [
        null,
        {"file": "garden-of-time-pavilion", "alt": "Kimber beside her easel in the pavilion overlooking the Cascade of Time Gardens.", "position": "50% 62%", "width": 1440}
      ]
    },
    "story": "The Banff Botanic Gardens were a wonderful discovery I made while painting this collection and I'm so glad I did. The profusion of blooms of every sort was so inspiring.",
    "products": {
      "prints": {
        "id": "10545349656641",
        "handle": "garden-of-time-print",
        "mockupsBySize": {
          "16x20": [
            {"file": "garden-of-time-print-framed-interior", "alt": "Garden of Time 16 × 20 framed print above a kitchen counter"}
          ]
        }
      },
      "cards": { "id": "7903927664705", "handle": "garden-of-time-card" }
    }
  },
  {
    "slug": "larches-in-the-cirque",
    "artSize": [3583, 3600],
    "cropPosition": "38%",
    "previewBrightness": 1.06,
    "originalSold": true,
    "title": "Larches in the Cirque",
    "place": "Arethusa Cirque, Peter Lougheed Provincial Park",
    "image": "5832",
    "experience": {
      "quote": "",
      "photos": [
        {"file": "larches-in-the-cirque-field-painting", "alt": "The painting on Kimber’s lap above the golden larches at Arethusa Cirque.", "position": "50% 65%", "widths": [480, 960, 1440]},
        {"file": "larches-in-the-cirque-painting-on-site", "alt": "Kimber painting from a red plaid blanket on the rocky slopes of Arethusa Cirque.", "position": "50% 74%", "widths": [480, 960, 1440]}
      ]
    },
    "story": "The hike up had almost every weather condition from rain to snow to sunshine and wind. An explosion of joyous gold was the treasure at the top of the trail.",
    "products": {
      "prints": { "id": "10545350475841", "handle": "larches-in-the-cirque-print", "sizeOrder": ["18x18", "18x24", "24x24", "24x36"] },
      "cards": { "id": "7903927435329", "handle": "larches-in-the-cirque-1" }
    }
  },
  {
    "slug": "into-the-expanse",
    "artSize": [2867, 3600],
    "title": "Into the Expanse",
    "place": "Glenbow Ranch Provincial Park",
    "image": "5824",
    "experience": {
      "quote": "",
      "video": {"slot": "main", "width": 720, "height": 1280, "label": "Sunrise at Glenbow Ranch"},
      "photos": [
        null,
        {"file": "into-the-expanse-2", "alt": "Kimber and her easel overlooking Glenbow Ranch Provincial Park.", "position": "50% 65%"}
      ]
    },
    "intro": "Into the Expanse invites you to take in this quintessential Alberta view of rolling hills, far-off mountains, golden canola and the glistening Bow River.",
    "story": "The sunrise was dreamy and sublime when I arrived to paint that morning. Later, two horses ambled by, completing the feeling that I was living in a western painting myself.",
    "products": {
      "originals": { "id": "7680645300289", "handle": "into-the-expanse-original-oil-painting-8-x-10" },
      "prints": {
        "id": "10545350115393",
        "handle": "into-the-expanse-print",
        "mockupsBySize": {
          "16x20": [
            {"file": "into-the-expanse-print-framed-interior", "alt": "Into the Expanse 16 × 20 framed print above a kitchen counter"}
          ]
        }
      },
      "cards": { "id": "7903937003585", "handle": "into-the-expanse-card" }
    }
  },
  {
    "slug": "in-the-valley",
    "artSize": [2880, 3600],
    "title": "In the Valley",
    "place": "Bar U Ranch, Longview",
    "image": "5829",
    "experience": {
      "quote": "",
      "photos": [
        {"file": "kimber-bar-u-ranch", "alt": "Kimber painting in the grass facing the red buildings at Bar U Ranch.", "position": "50% 45%", "width": 960},
        {"file": "in-the-valley-red-barns", "alt": "Red barns among the grassy hills of Bar U Ranch beneath a blue and cloudy sky.", "position": "50% 47%", "width": 1440}
      ]
    },
    "intro": "In the Valley celebrates the nostalgia and beauty of the century-old Bar U Ranch, nestled in the rolling foothills of Longview, Alberta.",
    "story": "I wiped off this painting three times before deciding to simply let my brush flow free and experiment playfully. The result was one of my favourite paintings and stylistic approach.",
    "products": {
      "originals": { "id": "7680647528513", "handle": "in-the-valley-8-x-10" },
      "prints": {
        "id": "10545349951553",
        "handle": "in-the-valley-print",
        "mockupsBySize": {
          "16x20": [
            {"file": "in-the-valley-print-framed-interior", "alt": "In the Valley 16 × 20 framed print above a kitchen counter"}
          ]
        }
      },
      "cards": { "id": "7903926583361", "handle": "in-the-valley-card" }
    }
  },
  {
    "slug": "around-the-bend",
    "cropPosition": "27%",
    "artSize": [3600, 2879],
    "title": "Around the Bend",
    "place": "Lake Minnewanka, Banff National Park",
    "image": "5843",
    "experience": {
      "quote": "",
      "video": {"slot": "main", "width": 720, "height": 1280, "label": "Painting at Lake Minnewanka"},
      "photos": [
        null,
        {"file": "around-the-bend-palette", "alt": "Close-up of the yellows, greens, and blues mixed on the palette while painting Around the Bend.", "position": "50% 53%", "width": 1440}
      ]
    },
    "intro": "Around the Bend encourages you to keep the faith and stay curious about what could be around the next corner of life.",
    "story": "I often wonder what's around the corner, in life and in the landscapes around me. Let this be your reminder to hope for the future while enjoying the gift of your present view.",
    "products": {
      "originals": { "id": "7680647594049", "handle": "around-the-bend-8-x-10" },
      "prints": { "id": "10545350312001", "handle": "around-the-bend-print" },
      "cards": { "id": "7903453839425", "handle": "around-the-bend-card" }
    }
  },
  {
    "slug": "hidden-places",
    "artSize": [2868, 3600],
    "title": "Hidden Places",
    "place": "Big Hill Springs Provincial Park",
    "image": "5826",
    "experience": {
      "quote": "",
      "photos": [
        {"file": "hidden-places-1", "alt": "A study of exposed tree roots on the easel at Big Hill Springs.", "position": "50% 60%"},
        {"file": "hidden-places-2", "alt": "Kimber beside her easel and the rocky bank that inspired Hidden Places.", "position": "50% 52%"}
      ]
    },
    "intro": "Hidden Places invites you to see your surroundings with new eyes attuned to wonder. Can you see which little nook or cranny the faeries are nestled in?",
    "story": "An enchanted forest inviting you to spot the faeries as they scurry to and fro their homes in the hidden nooks and crannies of the rooted tree.",
    "products": {
      "originals": { "id": "7680646840385", "handle": "hidden-places-8-x-10" },
      "cards": { "id": "7903935758401", "handle": "hidden-places" }
    }
  },
  {
    "slug": "between-branches",
    "artSize": [2866, 3600],
    "title": "Between Branches",
    "place": "Gap Lake, Bow Valley Provincial Park",
    "image": "5831",
    "experience": {
      "quote": "",
      "video": {"slot": "main", "width": 720, "height": 1280, "label": "Gap Lake through the branches"},
      "photos": [
        null,
        {"file": "between-branches-1", "alt": "Kimber with her painting and the turquoise water of Gap Lake behind her.", "position": "50% 61%"}
      ]
    },
    "intro": "Between Branches is a reminder that there is creativity, joy and wonder in the gaps and waiting times in life. Even when you feel like you're peering between branches, light is still to be found.",
    "story": "As I peered through the branches that so perfectly framed the mountain beyond, a loon floated by: calm and unbothered by the gentle waves rippling across the lake.",
    "products": {
      "originals": { "id": "7680646774849", "handle": "between-branches-8-x-10" },
      "cards": { "id": "7903935430721", "handle": "between-branches-card" }
    }
  },
  {
    "slug": "turbulence",
    "cropPosition": "65%",
    "artSize": [3600, 2867],
    "title": "Turbulence",
    "place": "Upper Falls, Johnston Canyon",
    "image": "5845",
    "experience": {
      "quote": "",
      "video": {"slot": "detail", "width": 1280, "height": 720, "label": "Painting at Johnston Canyon’s Upper Falls"},
      "photos": [
        {"file": "turbulence-palette", "alt": "Close-up of the painted waterfall above Kimber’s blue and white oil paints.", "position": "center top", "width": 768}
      ]
    },
    "intro": "Turbulence celebrates the energy of the mountains in the rushing water and flickering sunlight of an abstracted waterfall.",
    "story": "The roar of the Upper Falls was both joyous and turbulent, reminding me that while life isn't all smooth sailing, there are so many opportunities for laughter and hope.",
    "products": {
      "originals": { "id": "7680647495745", "handle": "turbulence-8-x-10" },
      "cards": { "id": "7903936643137", "handle": "turbulence-card" }
    }
  },
  {
    "slug": "by-still-waters",
    "artSize": [3150, 3600],
    "cropPosition": "60%",
    "previewBrightness": 1.16,
    "originalSold": true,
    "title": "By Still Waters",
    "place": "Bow River, Canmore",
    "image": "by-still-waters",
    "experience": {
      "quote": "",
      "photos": [
        {"file": "by-still-waters-on-the-rocks", "alt": "A hand holding By Still Waters over the rocks beside the Bow River.", "position": "50% 55%", "widths": [480, 960, 1440]},
        {"file": "by-still-waters-underpainting", "alt": "Blue mountain underpainting on the riverbank beside a paint tray.", "position": "50% 45%", "width": 1440}
      ]
    },
    "story": "The painting that began this entire collection. A blend of painting what I saw and also imbuing it with my emotions: bright hopeful and grateful.",
    "products": {
      "cards": { "id": "7903934578753", "handle": "by-still-waters-card" }
    }
  }
];

const find = selector => document.querySelector(selector);
const gallery = find('.art-grid');
const detail = find('#detail');
const collectionTitle = document.title;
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

setupFieldVideo(find('.field-gallery .field-main'), 'print reveal');

const listings = '/collection/rediscovering-home-listings/';
const paintingImage = (work, width) => `/collection/rediscovering-home-${work.image}-${width}.jpg`;
const framedImage = (work, view) => listings + work.slug + '-' + view + (work.products.originals ? '.webp' : '.jpg');

function setFieldPhoto(image, photo, slotWidth) {
  const maxWidth = photo.width || 1200;
  const widths = photo.widths || (maxWidth > 480 ? [480, maxWidth] : [maxWidth]);
  const base = '/collection/field/' + photo.file;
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
  const base = '/collection/field/' + work.slug + '-video';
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
  // Keep the finished painting overlaid on the ranch photograph on the homepage.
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
  const story = quote || work.story.replace(' From the Rediscovering Home series, 2025.', '');
  text.textContent = container.dataset.featureStory || (quote ? '“' + quote + '”' : story);
  const link = fragment.querySelector('a');
  if (featured) {
    link.href = '#art/' + work.slug + '/paintings';
    link.textContent = 'View ' + work.title + ' →';
  } else {
    link.remove();
  }
  container.replaceChildren(fragment);
  return stopVideo;
}

for (const container of document.querySelectorAll('[data-painting]')) {
  renderField(container, paintings.find(work => work.slug === container.dataset.painting), true);
}

function galleryImage(work, view) {
  const image = new Image();
  [image.width, image.height] = view === 'art' ? work.artSize : [1080, 1080];
  image.alt = '';
  image.decoding = 'async';
  image.loading = 'lazy';
  const url = width => `/collection/gallery/${work.slug}-${view}-${width}.webp`;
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
  for (const work of paintings) {
    const item = document.createElement('li');
    item.innerHTML = `
      <a class="art-card" href="#art/${work.slug}">
        <div class="card-image"></div>
        <div class="card-info">
          <h3>${work.title}</h3>
          <p>${work.place}</p>
        </div>
      </a>`;
    const card = item.querySelector('a');
    const media = card.querySelector('.card-image');
    media.append(galleryImage(work, framed ? 'frame' : 'art'));
    if (!framed) {
      // Only request a second image when someone asks to see the frame.
      function loadFrame() {
        if (media.childElementCount > 1) return;
        const frame = galleryImage(work, 'frame');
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
    gallery.append(item);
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
  document.title = work.title + ' | Rediscovering Home';
  find('#art-title').textContent = work.title;
  find('#place').textContent = 'Painted on location at ' + work.place;
  collectionShop.show(work, filter);
  stopDetailVideo = renderField(find('#detail .field'), work);
}

function renderPage(event) {
  stopDetailVideo?.();
  stopDetailVideo = undefined;
  const [route, slug, source] = location.hash.slice(1).split('/');
  const work = route === 'art' && paintings.find(item => item.slug === slug);
  const formats = ['originals', 'prints', 'cards', 'stickers'];
  for (const section of document.querySelectorAll('main > section')) section.hidden = Boolean(work);
  detail.hidden = !work;
  find('#delivery').hidden = !work;
  if (work) {
    renderDetail(work, formats.includes(source) ? source : 'paintings');
    window.scrollTo(0, 0);
    if (event) find('#back').focus({ preventScroll: true });
    return;
  }

  collectionShop.hide();
  document.title = collectionTitle;
  if (route === 'paintings' || formats.includes(route)) {
    const previous = event && new URL(event.oldURL).hash.split('/');
    const returning = previous && previous[0] === '#art';
    const card = returning && [...gallery.querySelectorAll('a')].find(link => link.hash.split('/')[1] === previous[1]);
    if (card) {
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'center' });
    } else {
      find('#paintings').scrollIntoView();
    }
  } else if (route === 'top') {
    window.scrollTo(0, 0);
  }
}

renderGallery();
window.addEventListener('hashchange', renderPage);
renderPage();
