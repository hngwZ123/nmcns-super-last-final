import { useEffect } from 'react';
import type { PerfTier } from './usePerformanceGovernor';

/**
 * Single top-level physics controller managing:
 * - #05 Unified virtual light angle (--light-angle clamped -18deg..+18deg)
 * - #08 Scroll-depth Kelvin color temperature ramp (3200K -> 2400K -> 1800K)
 * - #09 Damped scroll-velocity skewX micro-physics (clamped ±1.4deg, settles in 150ms)
 */
export function useLightAngleAndScrollPhysics(enabled: boolean, perfTier: PerfTier) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const root = document.documentElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (!enabled || reduced) {
      root.style.setProperty('--light-angle', '0deg');
      root.style.setProperty('--light-angle-num', '0');
      root.style.setProperty('--scroll-skew', '0deg');
      root.style.setProperty('--kelvin-progress', '0');
      root.style.setProperty('--kelvin-tint', 'rgba(245, 158, 11, 0.14)');
      return;
    }

    const isSuspended = () =>
      document.hidden || document.body?.dataset?.folio3dActive === '1';

    let rafPointer: number | null = null;
    let rafScroll: number | null = null;
    let targetAngle = 0;
    let currentAngle = 0;
    let cachedMaxScroll = Math.max(1, root.scrollHeight - window.innerHeight);

    const onResize = () => {
      cachedMaxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
    };

    const tickAngle = () => {
      if (isSuspended()) {
        rafPointer = null;
        return;
      }
      currentAngle += (targetAngle - currentAngle) * 0.12;
      root.style.setProperty('--light-angle', `${currentAngle.toFixed(2)}deg`);
      root.style.setProperty('--light-angle-num', currentAngle.toFixed(2));
      if (Math.abs(targetAngle - currentAngle) > 0.08) {
        rafPointer = window.requestAnimationFrame(tickAngle);
      } else {
        rafPointer = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (perfTier === 'eco' || isSuspended()) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      targetAngle = Math.max(-18, Math.min(18, nx * 18));
      if (rafPointer === null) {
        rafPointer = window.requestAnimationFrame(tickAngle);
      }
    };

    let lastY = window.scrollY;
    let lastTime = performance.now();
    let skewResetTimer: number | null = null;

    const flushScroll = () => {
      rafScroll = null;
      if (isSuspended()) return;
      const y = window.scrollY;
      const now = performance.now();
      const progress = Math.max(0, Math.min(1, y / cachedMaxScroll));

      // #08 Kelvin temperature interpolation: 3200K warm gold -> 2400K rich amber -> 1800K tungsten crimson
      root.style.setProperty('--kelvin-progress', progress.toFixed(3));
      const r = Math.round(245 - progress * 65);
      const g = Math.round(158 - progress * 124);
      const b = Math.round(11 + progress * 22);
      const a = (0.14 + progress * 0.06).toFixed(3);
      root.style.setProperty('--kelvin-tint', `rgba(${r}, ${g}, ${b}, ${a})`);

      // #09 Scroll-velocity skewX micro-physics (skipped in eco mode)
      if (perfTier === 'full') {
        const dt = Math.max(16, now - lastTime);
        const velocity = (y - lastY) / dt;
        const clampedSkew = Math.max(-1.4, Math.min(1.4, velocity * 0.95));
        root.style.setProperty('--scroll-skew', `${clampedSkew.toFixed(2)}deg`);
        if (skewResetTimer !== null) window.clearTimeout(skewResetTimer);
        skewResetTimer = window.setTimeout(() => {
          root.style.setProperty('--scroll-skew', '0deg');
          skewResetTimer = null;
        }, 150);
      }

      lastY = y;
      lastTime = now;
    };

    const onScroll = () => {
      if (isSuspended() || rafScroll !== null) return;
      rafScroll = window.requestAnimationFrame(flushScroll);
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    flushScroll();

    return () => {
      if (rafPointer !== null) window.cancelAnimationFrame(rafPointer);
      if (rafScroll !== null) window.cancelAnimationFrame(rafScroll);
      if (skewResetTimer !== null) window.clearTimeout(skewResetTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [enabled, perfTier]);
}
