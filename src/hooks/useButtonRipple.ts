import { useEffect } from 'react';

interface RippleSlot {
  host: HTMLSpanElement;
  wave: HTMLSpanElement;
  anim: Animation | null;
}

const POOL_SIZE = 2;

/**
 * Adds a tactile GPU-accelerated amber ripple emanating from click coordinates
 * on primary and secondary buttons using a reusable 2-slot DOM pool,
 * zero getComputedStyle() reads, and transform/opacity-only animation.
 */
export function useButtonRipple() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const pool: RippleSlot[] = [];
    let head = 0;

    const getSlot = (): RippleSlot => {
      if (pool.length < POOL_SIZE) {
        const host = document.createElement('span');
        host.setAttribute('aria-hidden', 'true');
        host.className = 'no-print pointer-events-none';
        host.style.position = 'fixed';
        host.style.left = '0';
        host.style.top = '0';
        host.style.overflow = 'hidden';
        host.style.zIndex = '130';
        host.style.opacity = '0';
        host.style.willChange = 'transform';

        const wave = document.createElement('span');
        wave.className = 'amber-ripple-wave';
        wave.style.width = '100px';
        wave.style.height = '100px';

        host.appendChild(wave);
        document.body.appendChild(host);
        const slot: RippleSlot = { host, wave, anim: null };
        pool.push(slot);
        return slot;
      }
      const slot = pool[head];
      head = (head + 1) % POOL_SIZE;
      return slot;
    };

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

      const slot = getSlot();
      const { host, wave } = slot;
      slot.anim?.cancel();

      const borderRadius = btn.classList.contains('rounded-full')
        ? '9999px'
        : btn.classList.contains('rounded-2xl')
          ? '1rem'
          : btn.classList.contains('rounded-xl')
            ? '0.75rem'
            : btn.classList.contains('rounded-lg')
              ? '0.5rem'
              : btn.style.borderRadius || '9999px';

      host.style.width = `${rect.width}px`;
      host.style.height = `${rect.height}px`;
      host.style.borderRadius = borderRadius;
      host.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
      host.style.opacity = '1';

      const size = Math.max(rect.width, rect.height) * 2.1;
      const baseScale = size / 100;
      const ox = e.clientX - rect.left - 50;
      const oy = e.clientY - rect.top - 50;

      if (typeof wave.animate === 'function') {
        slot.anim = wave.animate(
          [
            { transform: `translate3d(${ox}px, ${oy}px, 0) scale(0)`, opacity: 0.75 },
            { transform: `translate3d(${ox}px, ${oy}px, 0) scale(${baseScale})`, opacity: 0 },
          ],
          {
            duration: 500,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
          },
        );
        slot.anim.onfinish = () => {
          host.style.opacity = '0';
        };
      }
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      for (const slot of pool) {
        slot.anim?.cancel();
        slot.host.remove();
      }
      pool.length = 0;
    };
  }, []);
}
