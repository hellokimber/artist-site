// Each experience accepts a quote and up to two photos, in display order.
// Field photos use responsive WebP files in field/. Position sets the crop focus.
// Set collector on a sold work to replace the placeholder with a display name.
const paintings = [
  {
    "slug": "standing-tall",
    "seoTitle": "Standing Tall | Lake Agnes Landscape Painting & Prints | Kimberillo",
    "imageAlt": "Tall evergreen trees on the rocky shore of Lake Agnes, their reflections in the still blue-green water beneath a sunlit mountain slope.",
    "related": ["these-are-the-days", "reflections-in-purple", "by-still-waters"],
    "artSize": [2880, 3600],
    "originalSold": true,
    "title": "Standing Tall",
    "description": "Standing Tall by Kimber Helm celebrates resilience in a plein air oil painting of Lake Agnes, Banff National Park. Explore fine art prints, cards and stickers.",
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
    "seoTitle": "These Are the Days | Two Jack Lake Oil Painting | Kimberillo",
    "imageAlt": "Blue water at Two Jack Lake, a tree-covered shoreline and sunlit evergreens beneath a broad, cloudy sky.",
    "related": ["standing-tall", "reflections-in-purple", "around-the-bend"],
    "artSize": [2863, 3600],
    "title": "These Are the Days",
    "description": "These Are the Days by Kimber Helm captures the playful mountain light at Two Jack Lake, Banff. Explore this plein air oil painting, prints and cards.",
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
    "seoTitle": "Reflections in Purple | Cascade Ponds Painting & Prints | Kimberillo",
    "imageAlt": "A wooden footbridge above blue-purple water, backed by a forest and lavender mountain peaks at Cascade Ponds.",
    "related": ["standing-tall", "these-are-the-days", "garden-of-time"],
    "artSize": [2851, 3600],
    "originalSold": true,
    "title": "Reflections in Purple",
    "description": "Reflections in Purple by Kimber Helm captures the still water and footbridge at Cascade Ponds, Banff. Explore the oil painting, prints, cards and stickers.",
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
    "seoTitle": "Garden of Time | Banff Gardens Oil Painting | Kimberillo",
    "imageAlt": "Evergreen trees, purple flower spikes and sunny grass around a rock-lined pond in Banff’s Cascade of Time Gardens.",
    "related": ["reflections-in-purple", "hidden-places", "these-are-the-days"],
    "artSize": [2880, 3600],
    "originalSold": true,
    "title": "Garden of Time",
    "description": "Garden of Time by Kimber Helm celebrates the beautiful blooms of Banff’s Cascade of Time Gardens. Explore the plein air oil painting, prints and cards.",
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
    "seoTitle": "Larches in the Cirque | Kananaskis Autumn Landscape Art | Kimberillo",
    "imageAlt": "A sweep of golden autumn larches beneath a blue-grey mountain face and a mauve sky at Arethusa Cirque.",
    "related": ["around-the-bend", "between-branches", "standing-tall"],
    "artSize": [3583, 3600],
    "cropPosition": "38%",
    "previewBrightness": 1.06,
    "originalSold": true,
    "title": "Larches in the Cirque",
    "description": "Larches in the Cirque by Kimber Helm captures the golden autumn larches at Arethusa Cirque in Kananaskis. Explore the plein air oil painting, prints and cards.",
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
    "seoTitle": "Into the Expanse | Glenbow Ranch Landscape Painting | Kimberillo",
    "imageAlt": "The blue Bow River curving through golden fields, evergreen trees and rolling hills towards distant mountains at Glenbow Ranch.",
    "related": ["in-the-valley", "by-still-waters", "hidden-places"],
    "artSize": [2867, 3600],
    "title": "Into the Expanse",
    "description": "Into the Expanse by Kimber Helm portrays the rolling Alberta hills and Bow River at Glenbow Ranch. Explore the plein air oil painting, prints and cards.",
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
    "seoTitle": "In the Valley | Bar U Ranch Landscape Painting | Kimberillo",
    "imageAlt": "A red ranch building amid rolling golden-green foothills, a winding track and a layered cloudy sky at Bar U Ranch.",
    "related": ["into-the-expanse", "hidden-places", "garden-of-time"],
    "artSize": [2880, 3600],
    "title": "In the Valley",
    "description": "In the Valley by Kimber Helm celebrates the historic red barns and rolling foothills of Bar U Ranch, Alberta. Explore the plein air oil painting, prints and cards.",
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
    "seoTitle": "Around the Bend | Lake Minnewanka Oil Painting | Kimberillo",
    "imageAlt": "A pale rocky point with golden trees jutting into deep blue Lake Minnewanka beneath a rugged mountain.",
    "related": ["standing-tall", "larches-in-the-cirque", "these-are-the-days"],
    "cropPosition": "27%",
    "artSize": [3600, 2879],
    "title": "Around the Bend",
    "description": "Around the Bend by Kimber Helm invites curiosity and hope in a plein air oil painting from Lake Minnewanka, Banff. Explore the artwork, prints and cards.",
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
    "seoTitle": "Hidden Places | Big Hill Springs Oil Painting | Kimberillo",
    "imageAlt": "Twisting exposed tree roots and green branches among blue-grey rocks in an intimate forest scene at Big Hill Springs.",
    "related": ["between-branches", "garden-of-time", "in-the-valley"],
    "artSize": [2868, 3600],
    "title": "Hidden Places",
    "description": "Hidden Places by Kimber Helm invites wonder among the exposed tree roots at Big Hill Springs Provincial Park. Explore the plein air oil painting and cards.",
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
    "seoTitle": "Between Branches | Gap Lake Oil Painting | Kimberillo",
    "imageAlt": "A pink-brown tree trunk and branches frame turquoise Gap Lake, dark evergreen trees and a rosy mountain peak.",
    "related": ["hidden-places", "larches-in-the-cirque", "by-still-waters"],
    "artSize": [2866, 3600],
    "title": "Between Branches",
    "description": "Between Branches by Kimber Helm frames the mountain scenery of Gap Lake through tree branches. Explore the plein air oil painting and greeting cards.",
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
    "seoTitle": "Turbulence | Johnston Canyon Waterfall Oil Painting | Kimberillo",
    "imageAlt": "An expressive painting of white and blue-grey waterfall currents rushing over warm brown layered rocks at Johnston Canyon.",
    "related": ["reflections-in-purple", "hidden-places", "around-the-bend"],
    "cropPosition": "65%",
    "artSize": [3600, 2867],
    "title": "Turbulence",
    "description": "Turbulence by Kimber Helm captures rushing water and flickering sunlight at Johnston Canyon’s Upper Falls. Explore the plein air oil painting and cards.",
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
    "seoTitle": "By Still Waters | Canmore Bow River Oil Painting | Kimberillo",
    "imageAlt": "Vivid blue-green mountain peaks above bright green forested slopes and turquoise water along the Bow River in Canmore.",
    "related": ["standing-tall", "into-the-expanse", "between-branches"],
    "artSize": [3150, 3600],
    "cropPosition": "60%",
    "previewBrightness": 1.16,
    "originalSold": true,
    "title": "By Still Waters",
    "description": "By Still Waters by Kimber Helm captures the feeling of a hopeful moment beside the Bow River in Canmore. Explore the plein air oil painting and greeting cards.",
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

// The same catalogue drives the generated pages and the browser storefront.
if (typeof module !== 'undefined') module.exports = paintings;
