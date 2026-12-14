# Kimberillo website design system

This is the current design reference for the Rediscovering Home launch preview and its portfolio page. The values reflect the v2 preview. You can edit this file to propose a set of changes together. The website reads its styles from the CSS files and selectors listed below.

## Where to make overall changes

| What you want to change | Where to edit |
| --- | --- |
| Launch type scale, art grid, section colors, and image treatments | The inline `<style>` in the [collection page](rediscovering-home-wireframe-v2.html). Start with `:root` for the canvas, base type, and side gutters. Shared preview colors are in `collection-site.css`. |
| Nav size, spacing, logo width, and dividers across the site | [Header CSS](../public/header.css). Both preview pages use this file. |
| Header and footer colors or layout | The collection uses [collection-site.css](collection-site.css). The portfolio uses [site CSS](../public/style.css). The footer rules live in both files. |
| Portfolio type and section spacing | Start with the [site CSS](../public/style.css) for the default type and colors. Use [homepage CSS](../public/home.css) for Nature’s Dance, Printmaking, Sketchbooks, and the newsletter. The portfolio preview shares these files with the public homepage. |
| Page copy, navigation labels, or section order | Edit the HTML in the [collection page](rediscovering-home-wireframe-v2.html) or [portfolio page](portfolio.html). |

The two pages share the navigation styling. The launch page and portfolio have separate body type and spacing rules. Changes to shared files under `public/` also affect the public pages that load them when deployed.

## Typography

Both pages use GT Walsheim Pro for sans-serif text. On the launch page, Young Serif appears in the hero and story. On the portfolio, it appears in the section headings.

### Collection launch

| Role | Face and weight | Current size and line height | Selector |
| --- | --- | --- | --- |
| Main title | Young Serif Regular, 400 | `clamp(2rem, 3.5vw, 3rem)` / 1.12 | `h1` |
| Hero description | GT Walsheim Pro Regular, 400 | `clamp(1.125rem, 2.1vw, 1.5rem)` / 1.5 | `.cover-copy > p` |
| Story over *Reflections in Purple* | Young Serif Brand Regular, 400 | `clamp(1.275rem, 6.8vw, 2.975rem)` / 1.05 | `.collection-story p` |
| Originals, Prints, and Stationery headings | GT Walsheim Pro Bold, 700 | `clamp(28px, 3.2vw, 42px)` / 1.1 | `.gallery h2` |
| Print description | GT Walsheim Pro Regular, 400 | `clamp(1rem, 1.35vw, 1.125rem)` / 1.5 | `.print-intro p` |
| Art card titles | GT Walsheim Pro Bold, 700 | 18px / 1.1 | `.art-card h3` |
| Art card location, price, status, and link | GT Walsheim Pro Regular, 400 | 13px / 1.5 | `.location`, `.card-bottom`, `.sold-note` |
| Hero links | GT Walsheim Pro Regular, 400 | 1rem / 1.5 | `.formats a` |
| Stationery tagline | GT Walsheim Pro Regular, 400 | 1.2rem / 1.4 | `.stationery-intro p` |
| Stationery links | GT Walsheim Pro Regular, 400 | 1.15rem / 1.35 | `.stationery-grid a` |
| Shipping heading and details | GT Walsheim Pro | Heading 23px / 1.15 at 700. Details 14px / 1.5 with 700 labels. | `.delivery h2`, `.delivery dl`, `.delivery dt` |

The story reaches 2.975rem, equivalent to 47.6px with a 16px root. It scales down on narrow screens and uses a maximum line width of `34ch`. Its exact brand file is [Your Young Serif Regular webfont](../public/assets/young-serif-brand-regular.woff2). The hero and portfolio load the existing [Young Serif webfont](../public/assets/youngserif.woff2).

### Portfolio and shared type

| Role | Current style | Source |
| --- | --- | --- |
| Portfolio body | GT Walsheim Pro Regular, 18px / 1.55. At 700px and below, 17px. | `body` in site CSS |
| Portfolio section headings | Young Serif Regular, 400, `clamp(27px, 2.82vw, 40px)` / 1.35. Nature’s Dance uses 40px and Printmaking uses 32px. Both use 30px at 700px and below. | `h2` in site CSS and `.nature` and `.printmaking` in homepage CSS |
| Portfolio captions | GT Walsheim Pro, 16px for Nature’s Dance and 14px for Printmaking. The Printmaking artwork titles are italic. | `.artwork figcaption` in homepage CSS |
| Nature’s Dance collection note | Young Serif Regular, 24px / 1.5. At 700px and below, 20px. | `.homepage .nature .collection-note` |
| Main nav | GT Walsheim Pro Light, 300, 16px. At 700px and below, 14px. | `.site-header nav a` in header CSS |
| Footer | GT Walsheim Pro Light, 300, at 13px for copyright and Regular, 400, at 15px for social links. | `.site-footer p` and `.social` in the relevant stylesheet |

Headings use their natural letter spacing. Section headings and navigation labels carry the hierarchy without eyebrow labels.

## Color

| Color | Hex | Current use |
| --- | --- | --- |
| Ink | `#191919` | Collection text and footer text |
| Site ink | `#171518` | Portfolio body and main nav |
| Canvas | `#f7f7f5` | Collection and shipping background |
| White | `#ffffff` | Stationery, art cards, portfolio canvas, and portfolio nav |
| Lavender | `#d3c7f3` | Launch hero, launch nav, Prints section, and portfolio newsletter |
| Olive | `#babc63` | Nature’s Dance band. This is its rendered color in homepage CSS. |
| Coral | `#ff9696` | Collection and portfolio footers |
| Pale lavender | `#f7f4fc` | Portfolio FAQ |
| Gray borders and art card image backgrounds | `#d2d2d7`, `#f5f5f7` | Launch art card border and image background |
| Purple keyboard focus | `#504078` | Shared nav and portfolio controls |

## Layout and components

| Component | Current treatment | Where to adjust |
| --- | --- | --- |
| Collection page width | Content tops out at 1,392px with side padding of `clamp(20px, 6vw, 84px)`. Artwork and section backgrounds can extend to both edges. | `.wrapper`, `--gutter` |
| Sections | Gallery padding is `clamp(40px, 6vw, 84px)` on top and bottom. The Prints and Stationery headers sit 24px above their grids. | `.gallery`, `.print-intro`, `.stationery-intro` |
| Hero | Lavender split layout with the copy on the left and a tall photo of Kimber holding *Into the Expanse* on the right. The photo tilts 7° and overlaps the Originals section. At 700px and below, the photo sits below the copy. | `.cover-layout`, `.cover-copy`, `.cover-portrait` |
| Story | Centered text over full-width *Reflections in Purple*. The image has a 3px blur. A single `0 2px 14px rgb(17 22 25 / 35%)` shadow softens the edge of the white text against the image. | `.collection-story`, `.collection-story p` |
| Artwork grids | Three columns above 800px, two at 800px and below, and one at 360px and below. Gaps are 16px, with 12px at 620px and below. Cards have square image areas, white backgrounds, a 1px border, and 10px corners. | `.art-grid`, `.art-card`, `.art-media`, `.card-info` |
| Stationery | Two columns with a 24px gap. One column at 540px and below. Images are cropped to 3:2. The card photo and hand-held sticker photo each have one plain-text link below. | `.stationery-grid`, `.sticker-photo` |
| Shipping | Open section above the footer. Three columns with a 20px gap, then one at 620px and below. | `.delivery`, `.delivery dl` |
| Header | Lavender on the launch page and white on Portfolio. Both have a 106px wordmark and thin dividers between links. The header is capped at 1,280px. It stacks at 700px and below. | `.site-header`, `.wordmark` |
| Footer | Full-width coral band with copyright, Instagram, and YouTube. Side padding is `clamp(24px, 6.7vw, 120px)`. Vertical padding is 45px, or 35px at 700px and below. | `.site-footer` |
| Portfolio | Nature’s Dance uses a three-image row. Printmaking uses a three-column grid. Both stack at 700px and below. Sketchbooks uses a horizontal carousel. | `.nature .triptych`, `.print-grid`, `.sketchbook-gallery` in homepage CSS |

The hero uses olive-outlined buttons with 6px corners. Art cards use underlined actions. Stationery links have no underline. The launch preview shows 12 originals and 9 prints. Originals show a straight-on framed view. Hover over a card to see its angled image, or activate the Angled view button with a tap or the keyboard. Sold cards carry a Sold label. Eight print cards use 1,200px web exports of the supplied mockups. Turbulence uses its artwork JPG. Original and print images zoom to 104% on hover when reduced motion is off. The art card buttons open preview dialogs. The stationery links lead to Shopify listings.

## Plan an overall tweak

Copy the rows you want to change into your notes or fill in this table. Use the same row when you want a change to apply in several places.

| Change | New value | Apply to |
| --- | --- | --- |
| Typeface, weight, or size | | Collection, portfolio, or both |
| Heading or body spacing | | |
| Background or text color | | |
| Card, image, or link style | | |

Use 390px and 1,440px wide previews to check wrapping, image crops, and spacing after a change. The collection and portfolio previews run from the [local docs server](http://127.0.0.1:8784/rediscovering-home-wireframe-v2.html).
