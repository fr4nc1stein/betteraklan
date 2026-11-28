import { useEffect } from 'react';

import { useLocation } from 'react-router-dom';

/**
 * On navigation: scroll to the `#section` in the URL if there is one
 * (e.g. /tourism#festivals, /about#history), otherwise to the top.
 * Pages are lazy-loaded, so the target is retried briefly until it exists.
 */
export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      const interval = setInterval(() => {
        const el = document.getElementById(id);
        tries += 1;
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          clearInterval(interval);
        } else if (tries > 30) {
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }

    // Small delay to allow page content to load before scrolling
    const scrollTimeout = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }, 100);
    return () => clearTimeout(scrollTimeout);
  }, [pathname, hash]);

  return null;
};
