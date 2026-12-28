import { useEffect } from 'react';

/**
 * Adds a tactile GPU-accelerated amber ripple emanating from click coordinates
 * on primary and secondary buttons without mutating button overflow or layout.
 */
export function useButtonRipple() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button, a.anamorphic-cta') as HTMLElement | null;
      if (
        !btn ||
        btn.hasAttribute('disabled') ||
        btn.hasAttribute('data-no-ripple') ||
        btn.getAttribute('aria-disabled') === 'true'
      ) {
        return;
      }

      const rect = btn.getBoundingClientRect();
      if (rect.width < 24 || rect.height < 24) return;

      const host = document.createElement('span');
      const computed = window.getComputedStyle(btn);
      host.setAttribute('aria-hidden', 'true');
      host.className = 'no-print pointer-events-none';
      host.style.position = 'fixed';
      host.style.left = `${rect.left}px`;
      host.style.top = `${rect.top}px`;
      host.style.width = `${rect.width}px`;
      host.style.height = `${rect.height}px`;
      host.style.borderRadius = computed.borderRadius || '9999px';
      host.style.overflow = 'hidden';
      host.style.zIndex = '130';

      const size = Math.max(rect.width, rect.height) * 2.1;
      const wave = document.createElement('span');
      wave.className = 'amber-ripple-wave';
      wave.style.width = `${size}px`;
      wave.style.height = `${size}px`;
      wave.style.left = `${e.clientX - rect.left - size / 2}px`;
      wave.style.top = `${e.clientY - rect.top - size / 2}px`;

      host.appendChild(wave);
      document.body.appendChild(host);

      window.setTimeout(() => {
        host.remove();
      }, 520);
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);
}
