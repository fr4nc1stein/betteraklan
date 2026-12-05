import { StrictMode } from 'react';

import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';

import App from './App.tsx';
import './i18n';
import './fonts.css';
import './index.css';

const app = (
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>
);

const container = document.getElementById('root')!;
const here = window.location.pathname.replace(/\/+$/, '') || '/';
const prerenderedFor = container.dataset.prerendered;

if (container.hasChildNodes() && prerenderedFor === here) {
  // This page was pre-rendered at build time (scripts/seo/build.ts) so search
  // engines and slow connections get real HTML. Render the live app off-screen
  // and swap it in once the page itself (not the "Loading…" fallback) is
  // ready, so the content never blinks.
  const next = document.createElement('div');
  next.setAttribute('aria-hidden', 'true');
  next.style.cssText =
    'position:absolute;top:0;left:0;width:100%;visibility:hidden;pointer-events:none';
  document.body.appendChild(next);
  createRoot(next).render(app);

  const started = performance.now();
  const swap = () => {
    container.remove();
    next.removeAttribute('style');
    next.removeAttribute('aria-hidden');
    next.id = 'root';
  };
  const check = () => {
    const ready =
      next.querySelector('main') && !next.querySelector('[data-page-loader]');
    if (ready || performance.now() - started > 4000) swap();
    else requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
} else {
  // Not pre-rendered, or the server fell back to another page's HTML
  container.replaceChildren();
  createRoot(container).render(app);
}
