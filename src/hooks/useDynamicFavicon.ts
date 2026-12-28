import { useEffect } from 'react';

function buildFaviconDataUri(active: boolean): string {
  const fill = active ? '%23F59E0B' : '%238C7B63';
  const core = active ? '%23FFFBEB' : '%23D6CEC2';
  const bg = '%23070403';
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${decodeURIComponent(bg)}"/><path d="M32 8 C35 24 40 29 56 32 C40 35 35 40 32 56 C29 40 24 35 8 32 C24 29 29 24 32 8 Z" fill="${decodeURIComponent(fill)}"/><circle cx="32" cy="32" r="5" fill="${decodeURIComponent(core)}"/></svg>`,
  )}`;
}

/**
 * Dynamically swaps the inline SVG data-URI favicon on visibilitychange (#39):
 * warm glowing amber when tab is active, muted slate-gold when blurred.
 */
export function useDynamicFavicon() {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const applyFavicon = (active: boolean) => {
      let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/svg+xml';
        document.head.appendChild(link);
      }
      link.href = buildFaviconDataUri(active);
    };

    applyFavicon(!document.hidden);

    const onVisibility = () => applyFavicon(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);
}
