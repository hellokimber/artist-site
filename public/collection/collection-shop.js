// Shopify's public Buy Button embed configuration for Kimberillo.
const collectionShop = (() => {
  const mounted = new Map();
  let activeProduct;
  let currentWork;
  const shop = document.getElementById('art-shop');
  const panels = document.getElementById('buy-panels');
  const picker = shop.querySelector('.format-picker');
  const original = picker.querySelector('input[value="originals"]');
  const soldDetails = document.getElementById('sold-details');
  const productInfo = document.querySelector('.product-info');
  const delivery = document.getElementById('delivery');
  // Shopify renders the product and cart in isolated frames. Share the site
  // colours and button dimensions, and register the local fonts in each frame.
  const theme = getComputedStyle(document.documentElement);
  const focus = theme.getPropertyValue('--focus').trim();
  const detailSize = getComputedStyle(document.getElementById('print-size')).fontSize;
  const ink = theme.getPropertyValue('--ink').trim();
  const olive = theme.getPropertyValue('--olive').trim();
  const button = getComputedStyle(shop.querySelector('.button'));
  const type = { 'font-family': 'Walsheim, Arial, sans-serif', color: ink };
  const action = {
    ...type,
    'background-color': 'transparent',
    border: button.border,
    'border-radius': button.borderRadius,
    'font-size': button.fontSize,
    'font-weight': '400',
    'line-height': button.lineHeight,
    'min-height': button.minHeight,
    padding: button.padding,
    'text-transform': 'none',
    ':hover': { 'background-color': olive, color: ink },
    ':focus': { 'background-color': olive, color: ink, outline: '2px solid ' + focus, 'outline-offset': '-3px' }
  };

  function registerFonts(component) {
    const frame = component.node.querySelector('iframe')?.contentDocument;
    if (!frame || frame.getElementById('kimber-fonts')) return;
    const style = frame.createElement('link');
    style.id = 'kimber-fonts';
    style.rel = 'stylesheet';
    style.href = new URL('collection-fonts.css', document.baseURI).href;
    frame.head.append(style);
  }

  const options = {
    product: {
      buttonDestination: 'cart',
      text: { button: 'add to cart' },
      contents: { img: false, title: false, price: true, options: true },
      order: ['options', 'price', 'button'],
      styles: {
        product: { ...type, 'text-align': 'left', 'max-width': '100%' },
        prices: { 'margin-top': '14px' },
        price: { ...type, 'font-size': '22px' },
        button: action
      }
    },
    option: {
      styles: {
        label: { ...type, 'font-size': detailSize, 'line-height': theme.getPropertyValue('--detail-leading').trim() },
        select: { ...type, 'font-size': '17px' }
      }
    },
    cart: {
      popup: false,
      events: { afterRender: registerFonts },
      text: { title: 'Your cart', button: 'checkout' },
      styles: {
        cart: type,
        title: { 'font-family': 'YoungSerif, Georgia, serif', 'font-size': '26px', 'font-weight': '400', color: ink },
        button: action, subtotal: type, subtotalText: type, notice: type
      }
    },
    lineItem: { styles: { itemTitle: type, variantTitle: type, price: type, quantityInput: type } },
    toggle: {
      events: { afterRender: registerFonts },
      styles: {
        toggle: { 'background-color': olive, ':hover': { 'background-color': theme.getPropertyValue('--lavender').trim() } },
        count: { ...type, 'font-size': '16px' },
        iconPath: { fill: ink }
      }
    }
  };

  const moneyFormat = encodeURIComponent('${{amount}} CAD');
  let ready;

  function getShopify() {
    // Restore the saved cart on fresh visits. Product embeds reuse this cart.
    ready ??= loadShopify().then(async ui => {
      await ui.createCart({ options, moneyFormat });
      return ui;
    }).catch(error => {
      ready = undefined;
      throw error;
    });
    return ready;
  }

  function loadShopify() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://sdks.shopifycdn.com/buy-button/latest/buy-button-storefront.min.js';
      script.onerror = reject;
      script.onload = () => {
        try {
          const client = ShopifyBuy.buildClient({
            domain: 'btb7cg-s1.myshopify.com',
            storefrontAccessToken: '713352c8643fc62f6df70f600c494859'
          });
          resolve(ShopifyBuy.UI.onReady(client));
        } catch (error) {
          reject(error);
        }
      };
      document.head.append(script);
    });
  }

  const controls = document.querySelector('.views');
  const artwork = document.getElementById('artwork');

  function imageUrl(image, width) {
    const url = new URL(image.src);
    url.searchParams.set('width', width);
    return url.href;
  }

  const introduction = document.getElementById('story');
  const description = document.getElementById('product-description');
  const printSize = document.getElementById('print-size');

  const sizing = document.getElementById('sizing');
  const paperSize = document.getElementById('paper-size');
  const printDetails = document.getElementById('print-details');
  function dimensions(value) {
    const match = value.match(/(\d+(?:\.\d+)?)\s*["″]?\s*[x×]\s*(\d+(?:\.\d+)?)/i);
    return match && [Number(match[1]), Number(match[2])];
  }

  function sizeLabel(value) {
    const size = dimensions(value);
    return size ? size.join('" x ') + '" artwork' : value;
  }

  function formatPrintOptions(select, sizeOrder) {
    const options = Array.from(select.options);
    for (const option of options) option.label = sizeLabel(option.value);
    if (!sizeOrder) return;

    // Move only the listed sizes, preserving Shopify's selection and any other options.
    const bySize = new Map(options.map(option => [dimensions(option.value)?.join('x'), option]));
    const ordered = sizeOrder.map(size => bySize.get(size)).filter(Boolean);
    const slots = ordered.map(option => options.indexOf(option)).sort((a, b) => a - b);
    if (slots.every((slot, index) => options[slot] === ordered[index])) return;

    const selected = select.value;
    slots.forEach((slot, index) => { options[slot] = ordered[index]; });
    select.replaceChildren(...options);
    select.value = selected;
  }

  function showSize(value) {
    const size = dimensions(value);
    printSize.hidden = !size;
    if (!size) {
      paperSize.textContent = '';
      return;
    }
    // The one-inch border adds two inches to each overall dimension.
    const paper = size.map(length => length + 2);
    const imageDimensions = size.join('" × ') + '"';
    const paperDimensions = paper.join('" × ') + '"';
    printSize.textContent = imageDimensions + ' artwork image on ' + paperDimensions + ' paper';
    paperSize.textContent = 'The ' + imageDimensions + ' artwork measures ' + paperDimensions + ' on paper, unframed.';
  }

  // Keep Shopify's text and basic formatting without importing store styles,
  // scripts or event attributes into the gallery.
  const allowedTags = new Set(['P', 'UL', 'OL', 'LI', 'STRONG', 'B', 'EM', 'I', 'BR', 'DIV']);
  function copyDescription(source, target) {
    for (const node of source.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        target.append(node.textContent);
      } else if (node.nodeType === Node.ELEMENT_NODE && !node.matches('script, style, iframe')) {
        const parent = allowedTags.has(node.tagName) ? document.createElement(node.localName) : target;
        if (parent !== target) target.append(parent);
        copyDescription(node, parent);
      }
    }
  }

  const notes = document.getElementById('notes');
  const notesBody = document.getElementById('product-notes');
  const shipping = document.getElementById('shipping');
  const packaging = document.getElementById('packaging');

  function setShipping(format) {
    const dispatch = document.getElementById('dispatch');
    const isArt = format === 'prints' || format === 'originals';
    const item = format === 'originals' ? 'This original' : 'This print';
    dispatch.textContent = isArt
      ? item + ' will ship in early to mid January. Please allow 2 to 3 weeks for fulfillment.'
      : 'Shipping options and rates are shown at checkout.';
    packaging.hidden = format !== 'prints';
    packaging.textContent = format === 'prints'
      ? 'Each print is wrapped in glassine and paper, rolled onto a sturdy 3" core, and placed inside a rigid box for shipping. Every order is tracked and insured.'
      : '';
    renderNotes();
    notes.hidden = false;
    notes.open = false;
    shipping.open = false;
  }

  function takeSection(content, title) {
    const heading = [...content.querySelectorAll('p')].find(p => p.textContent.trim() === title);
    const body = heading?.nextElementSibling;
    if (!body) return null;
    heading.remove();
    body.remove();
    return body;
  }

  function renderNotes(productNotes) {
    notesBody.replaceChildren();
    if (productNotes) notesBody.append(productNotes);

    const policy = document.createElement('li');
    const contactLink = document.createElement('a');
    contactLink.href = '/contact/';
    contactLink.textContent = 'contact me';
    policy.append('All sales are final. If your item arrives damaged, ', contactLink, ' within 7 days.');
    const oldPolicyItems = [...notesBody.querySelectorAll('li')].filter(item =>
      /\ball sales are final\b|\bchange-of-mind returns\b/i.test(item.textContent)
    );
    if (oldPolicyItems.length) {
      oldPolicyItems[0].before(policy);
      for (const item of oldPolicyItems) item.remove();
      return;
    }

    let list = notesBody.querySelector('ul, ol');
    if (!list) {
      list = document.createElement('ul');
      notesBody.append(list);
    }
    list.append(policy);
  }

  function organizeDescription(content, format) {
    let productNotes = takeSection(content, 'Notes');
    if (!productNotes && format === 'stickers') {
      const stickerNote = [...content.querySelectorAll('p')].find(p => /^Note:/i.test(p.textContent.trim()));
      if (stickerNote) {
        const note = stickerNote.textContent.trim().replace(/^Note:\s*/i, '');
        stickerNote.textContent = note.charAt(0).toUpperCase() + note.slice(1);
        productNotes = stickerNote;
      }
    }
    renderNotes(productNotes);

    if (format === 'originals') {
      // Older listings put a separate process paragraph ahead of Details.
      // Keep the product-specific list and use the same story and order throughout.
      const list = content.querySelector('ul') || document.createElement('ul');
      const medium = list.querySelector('li');
      if (medium) medium.textContent = medium.textContent
        .replace(/, painted en plein air on location$/i, '')
        .replace(/(\d) in panel/i, '$1 in. archival panel');
      const framing = [...list.children].find(item => /ready to hang|hanging wire/i.test(item.textContent));
      const details = document.getElementById('framing').content.cloneNode(true);
      if (framing) framing.replaceWith(details);
      else if (medium) medium.after(details);
      else list.append(details);
      const heading = document.createElement('strong');
      heading.textContent = 'Details';
      content.replaceChildren(heading, list, document.getElementById('original-process').content.cloneNode(true));
      packaging.textContent = 'Your painting will be carefully packed for shipping.';
      packaging.hidden = false;
    } else if (format === 'prints') {
      content.replaceChildren(printDetails.content.cloneNode(true));
    } else if (format === 'cards') {
      const intro = content.querySelector('p');
      if (intro) intro.textContent = intro.textContent.split('Features the original artwork')[0].trim();
    } else if (format === 'stickers') {
      const intro = content.querySelector('p');
      if (intro) intro.textContent = intro.textContent.replace(' of Lake Agnes in Banff National Park', '');
    }
  }

  function showDescription(entry) {
    if (entry !== activeProduct) return;
    const { model, selectedVariant } = entry.component;
    if (entry.format === 'prints') showSize(selectedVariant?.title || '');
    const template = document.createElement('template');
    template.innerHTML = model.descriptionHtml || '';
    const fragment = document.createDocumentFragment();
    copyDescription(template.content, fragment);
    if (!fragment.textContent.trim()) fragment.append(model.description || '');
    organizeDescription(fragment, entry.format);
    description.replaceChildren(fragment);
  }

  // Shopify's selected print size supplies the primary view and its matching mockups.
  function showImages(entry) {
    const component = entry.component;
    if (entry !== activeProduct || !component) return;
    const { images, title } = component.model;
    if (entry.format === 'prints') {
      const variant = component.selectedVariant;
      const image = variant?.image || images[0];
      const primary = image && {
        src: imageUrl(image, 1440),
        thumb: imageUrl(image, 180),
        alt: image.altText || [title, variant?.title].filter(Boolean).join(', ')
      };
      const size = dimensions(variant?.title || '')?.join('x');
      const mockups = entry.product.mockupsBySize?.[size];
      if (mockups?.length) {
        const galleryId = entry.product.id + ':' + size;
        if (controls.dataset.product === galleryId) return;
        const views = mockups.map(({ file, alt }) => {
          const base = '/collection/gallery/' + file;
          return { src: base + '-1200.webp', thumb: base + '-180.webp', alt };
        });
        if (primary) views.unshift(primary);
        showThumbnails(galleryId, views);
      } else {
        controls.replaceChildren();
        delete controls.dataset.product;
        if (primary) {
          artwork.src = primary.src;
          artwork.alt = primary.alt;
        }
      }
      return;
    }
    if (!images.length || controls.dataset.product === entry.product.id) return;
    showThumbnails(entry.product.id, images.map((image, index) => ({
      src: imageUrl(image, 1440),
      thumb: imageUrl(image, 180),
      alt: image.altText || title + ', photo ' + (index + 1)
    })));
  }

  function showThumbnails(id, images) {
    function display(index) {
      const image = images[index];
      artwork.src = image.src;
      artwork.alt = image.alt;
      for (const [i, button] of [...controls.children].entries()) {
        button.setAttribute('aria-pressed', String(i === index));
      }
    }

    controls.replaceChildren();
    controls.classList.add('thumbnails');
    controls.dataset.product = id;
    images.forEach((image, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', image.alt);
      const thumb = new Image();
      thumb.alt = '';
      thumb.src = image.thumb;
      button.append(thumb);
      button.onclick = () => display(index);
      controls.append(button);
    });
    display(0);
  }

  async function mount(entry) {
    const { panel, product } = entry;
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Checking availability…';
    const node = document.createElement('div');
    panel.append(status, node);
    const fallback = () => {
      if (!status.isConnected) return;
      status.textContent = 'Having trouble loading this item? ';
      const link = document.createElement('a');
      link.href = 'https://kimberillo.myshopify.com/products/' + product.handle;
      link.className = 'button';
      link.textContent = 'view it on Shopify';
      status.append(link);
    };
    const timeout = setTimeout(fallback, 10000);
    try {
      const ui = await getShopify();
      const events = {
        afterRender(component) {
          clearTimeout(timeout);
          status.remove();
          registerFonts(component);
          entry.component = component;
          if (entry.format === 'prints') {
            // Relabel the Shopify control without changing variant values or cart IDs.
            const frame = node.querySelector('iframe')?.contentDocument;
            for (const select of frame?.querySelectorAll('select') || []) {
              formatPrintOptions(select, product.sizeOrder);
            }
          }
          renderProduct(entry);
        }
      };
      await ui.createComponent('product', {
        id: product.id,
        node,
        options: { ...options, product: { ...options.product, events } },
        moneyFormat
      });
    } catch {
      clearTimeout(timeout);
      fallback();
    }
  }

  function renderProduct(entry) {
    if (entry !== activeProduct) return;
    const { model, selectedVariant } = entry.component;
    if (entry.format === 'originals' && (model.availableForSale === false || selectedVariant?.available === false)) {
      currentWork.originalSold = true;
      orderOriginal();
      select('originals');
      return;
    }
    showImages(entry);
    showDescription(entry);
  }

  function orderOriginal() {
    const sold = Boolean(currentWork.originalSold);
    const label = original.closest('label');
    original.classList.toggle('sold', sold);
    original.setAttribute('aria-label', sold ? 'Original, sold out' : 'Original');
    if (sold) picker.append(label);
    else picker.prepend(label);
  }

  function showSoldOriginal(work) {
    document.getElementById('collector').textContent = work.collector || 'a Private Collector';
    showThumbnails(work.slug, [
      { src: paintingImage(work, 1440), thumb: paintingImage(work, 480), alt: work.title + ', original painting' },
      { src: '/collection/gallery/' + work.slug + '-frame-1080.webp', thumb: '/collection/gallery/' + work.slug + '-frame-360.webp', alt: work.title + ', framed' },
      { src: framedImage(work, 'angle'), thumb: framedImage(work, 'angle'), alt: work.title + ', angled view' }
    ]);
  }

  function select(format) {
    const product = currentWork.products[format];
    shop.querySelector('input[value="' + format + '"]').checked = true;
    const sold = format === 'originals' && currentWork.originalSold;
    soldDetails.hidden = !sold;
    panels.hidden = sold;
    productInfo.hidden = sold;
    delivery.hidden = sold;
    const intro = format === 'originals' && currentWork.intro;
    introduction.textContent = intro || currentWork.story;
    introduction.hidden = !intro && !currentWork.experience.quote;
    setShipping(format);
    sizing.hidden = format !== 'prints';
    paperSize.textContent = '';
    sizing.open = false;
    description.replaceChildren();
    printSize.hidden = true;
    for (const entry of mounted.values()) entry.panel.hidden = entry.product !== product;
    if (sold) {
      activeProduct = null;
      showSoldOriginal(currentWork);
      return;
    }
    activeProduct = mounted.get(product.id);
    if (!activeProduct) {
      const panel = document.createElement('div');
      panel.className = 'buy-panel';
      panels.append(panel);
      activeProduct = { panel, product, format };
      mounted.set(product.id, activeProduct);
      mount(activeProduct);
    }

    if (activeProduct.component) {
      // The SDK measures hidden iframes at zero height on window resize.
      activeProduct.component.view.resize();
      renderProduct(activeProduct);
    } else {
      controls.replaceChildren();
      delete controls.dataset.product;
      artwork.src = paintingImage(currentWork, 1440);
      artwork.alt = currentWork.title;
    }
  }

  function hide() {
    activeProduct = null;
    currentWork = null;
    printSize.hidden = true;
    sizing.open = false;
    delete controls.dataset.product;
  }

  function show(work, filter) {
    hide();
    currentWork = work;
    const { products } = work;
    orderOriginal();
    for (const input of picker.querySelectorAll('input')) {
      input.disabled = input !== original && !products[input.value];
      input.closest('label').hidden = input.disabled;
    }
    const choices = [...picker.querySelectorAll('input:enabled')];
    select((choices.find(input => input.value === filter) || choices[0]).value);
  }

  shop.querySelector('fieldset').addEventListener('change', event => select(event.target.value));
  getShopify().catch(error => console.warn('Could not restore the Shopify cart.', error));
  return { show, hide };
})();
