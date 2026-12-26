(() => {
  const id = 'G-DJFVC44D36';
  const preferenceKey = 'kimberillo-analytics-consent-v1';
  const consentSeconds = 180 * 86400;
  const disableKey = 'ga-disable-' + id;
  const banner = document.getElementById('analytics-consent');
  const pageScript = document.currentScript;
  if (!banner || document.documentElement.hasAttribute('data-analytics-redirect')) return;

  const canMeasure = location.origin === 'https://kimberillo.com' && pageScript.hasAttribute('data-measure-page');
  const choiceLinks = document.querySelectorAll('[data-analytics-choices]');
  let preference = readPreference();
  let trigger;
  let gtag;
  let viewed = false;
  window[disableKey] = true;

  function readPreference() {
    try {
      const stored = JSON.parse(localStorage.getItem(preferenceKey));
      if (stored?.expiry > Date.now() && ['granted', 'denied'].includes(stored.choice)) return stored.choice;
    } catch {
      // A blocked or unavailable store leaves analytics off until a choice is made.
    }
  }

  function savePreference(choice) {
    preference = choice;
    try {
      localStorage.setItem(preferenceKey, JSON.stringify({ choice, expiry: Date.now() + consentSeconds * 1000 }));
    } catch {
      // The choice still applies to this document.
    }
  }

  function clearAnalyticsCookies() {
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const domain of ['', '; Domain=kimberillo.com']) {
        document.cookie = `${name}=; Max-Age=0; Path=/; Secure; SameSite=Lax${domain}`;
      }
    }
  }

  function safeCampaignLabel(value) {
    // Accept short campaign labels, never raw URL values with identifier syntax.
    return /^[a-z0-9][a-z0-9._ -]{0,79}$/i.test(value) &&
      !/[a-z0-9]{30,}|\d{7,}|^(?:\d[ .-]*){7,}$|(?:^|[._ -])(?:password|secret|token|sessionid|email)(?:[._ -]|$)/i.test(value);
  }

  function pageDetails() {
    const canonical = new URL(document.querySelector('link[rel="canonical"]').href);
    const actual = new URL(location.href);
    const format = actual.pathname.replace(/\/index\.html$/, '/').split('/').filter(Boolean)[2];
    if (canonical.pathname.startsWith('/art/') && ['paintings', 'originals', 'prints', 'cards', 'stickers'].includes(format)) {
      canonical.pathname += format + '/';
    }
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content', 'utm_source_platform']) {
      const label = actual.searchParams.get(key);
      if (label && safeCampaignLabel(label)) canonical.searchParams.set(key, label);
    }
    // A Meta click ID signals a Meta visit, but cannot tell paid and organic traffic apart.
    if (actual.searchParams.get('fbclid') && !canonical.searchParams.has('utm_source')) {
      canonical.searchParams.set('utm_source', 'meta');
      if (!canonical.searchParams.has('utm_medium')) canonical.searchParams.set('utm_medium', 'social');
    }

    let referrer = '';
    if (document.referrer) {
      const referringPage = new URL(document.referrer);
      if (['https:', 'http:'].includes(referringPage.protocol) &&
          !['kimberillo.com', 'www.kimberillo.com', 'artofkimber.com'].includes(referringPage.hostname)) {
        referrer = referringPage.origin + '/';
      }
    }
    return { page_location: canonical.href, page_title: document.title, page_referrer: referrer };
  }

  function startAnalytics() {
    if (!canMeasure || preference !== 'granted' || viewed) return;
    if (!gtag && (typeof window.gtag === 'function' || document.querySelector('script[src^="https://www.googletagmanager.com/"]'))) return;
    window[disableKey] = false;
    const page = pageDetails();
    if (!gtag) {
      window.dataLayer = window.dataLayer || [];
      gtag = function () { window.dataLayer.push(arguments); };
      window.gtag = gtag;
      gtag('consent', 'default', {
        analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
      });
      gtag('consent', 'update', { analytics_storage: 'granted' });
      gtag('set', { send_page_view: false, ...page });
      gtag('js', new Date());
      gtag('config', id, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        ads_data_redaction: true, url_passthrough: false,
        cookie_domain: 'none', cookie_expires: consentSeconds, cookie_flags: 'SameSite=Lax;Secure',
        ...page
      });
      const tag = document.createElement('script');
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      tag.async = true;
      tag.referrerPolicy = 'no-referrer';
      document.head.append(tag);
    }
    viewed = true;
    gtag('event', 'page_view', { ...page, send_to: id });
  }

  function applyPreference() {
    if (preference === 'granted') {
      window[disableKey] = !canMeasure;
      startAnalytics();
    } else {
      window[disableKey] = true;
      clearAnalyticsCookies();
    }
  }

  function showChoices(link) {
    trigger = link;
    banner.hidden = false;
    banner.querySelector('h2').focus();
  }

  for (const link of choiceLinks) {
    link.hidden = false;
    link.addEventListener('click', event => {
      event.preventDefault();
      showChoices(link);
    });
  }
  for (const button of banner.querySelectorAll('[data-analytics-choice]')) {
    button.addEventListener('click', () => {
      savePreference(button.dataset.analyticsChoice);
      applyPreference();
      banner.hidden = true;
      trigger?.focus();
    });
  }

  banner.hidden = Boolean(preference) || !canMeasure;
  applyPreference();
  window.addEventListener('storage', event => {
    if (event.key !== preferenceKey && event.key !== null) return;
    preference = readPreference();
    applyPreference();
    banner.hidden = Boolean(preference) || !canMeasure;
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    preference = readPreference();
    viewed = false;
    applyPreference();
    banner.hidden = Boolean(preference) || !canMeasure;
  });
})();
