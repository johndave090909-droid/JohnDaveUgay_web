// Google Analytics 4 visitor counting. Reports show up at analytics.google.com.
// The Measurement ID is public by design (it appears in every visitor's page source).
// Leave it empty to turn tracking off.
const GA_MEASUREMENT_ID = 'G-4QV6L8XDW7';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

/** Records an event, such as a visitor opening the reel. Does nothing until analytics has started (production only). */
export function track(event: string, params?: Record<string, string>) {
  if (typeof window.gtag === 'function') window.gtag('event', event, params);
}

/** Loads Google Analytics in the production build only, so local development is not counted. */
export function startAnalytics() {
  if (!GA_MEASUREMENT_ID || !import.meta.env.PROD) return;

  window.dataLayer = window.dataLayer || [];
  // gtag.js expects the Arguments object itself, not an array copy.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}
