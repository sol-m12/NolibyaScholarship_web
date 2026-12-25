const rawMeasurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() || '';

export const GA_MEASUREMENT_ID = rawMeasurementId;

// Treat empty or placeholder IDs (e.g. G-XXXXXXXXXX) as unconfigured
export const isAnalyticsEnabled =
  /^G-[A-Z0-9]+$/i.test(rawMeasurementId) &&
  !/^G-X+$/i.test(rawMeasurementId);

const EXCLUDED_PATH_PREFIXES = ['/admin', '/manage-nolibya'];

let initialized = false;

export function isExcludedFromAnalytics(pathname = '') {
  return EXCLUDED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function initAnalytics() {
  if (!isAnalyticsEnabled || initialized || typeof window === 'undefined') {
    return;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  const existingScript = document.querySelector(
    `script[src*="googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"]`
  );

  if (!existingScript) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  // Disable automatic initial page_view so AnalyticsTracker controls all SPA routes
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
  });

  initialized = true;
}

export function trackPageView(path, title) {
  if (!isAnalyticsEnabled || typeof window === 'undefined') return;
  if (isExcludedFromAnalytics(path)) return;

  initAnalytics();
  window.gtag?.('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: title || document.title,
  });
}

export function trackEvent(eventName, params = {}) {
  if (!isAnalyticsEnabled || typeof window === 'undefined') return;
  if (isExcludedFromAnalytics(window.location.pathname)) return;

  initAnalytics();
  window.gtag?.('event', eventName, params);
}
