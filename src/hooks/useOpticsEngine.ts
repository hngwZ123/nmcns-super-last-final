import { useEffect, useState } from 'react';

export type PerfTier = 'full' | 'eco';

export interface OpticsEngineState {
  perfTier: PerfTier;
  fps: number;
}

/**
 * Shared singleton optics state (kept for backwards compatibility with any readers).
 */
export const opticsLiveBus = {
  targetPx: 0,
  targetPy: 0,
  px: 0,
  py: 0,
  vx: 0,
  vy: 0,
  lastClientX: 0,
  lastClientY: 0,
  lastPointerTime: 0,
  chainImpulseLeft: 0,
  chainImpulseRight: 0,
  scrollY: 0,
  scrollVel: 0,
  scrollEnergy: 0,
  irisDip: 0,
  subscribers: new Set<() => void>(),
};

/**
 * Lightweight Performance & Optics Governor:
 * - Zero global MutationObserver (no forced layout reflows on DOM churn)
 * - Zero per-frame 13-property root CSS variable thrashing on <html>
 * - Runs a single brief FPS probe when active, pauses cleanly on hidden/3D/PDF export
 */
export function useOpticsEngine(effectsEnabled: boolean): OpticsEngineState {
  const [perfTier, setPerfTier] = useState<PerfTier>('full');
  const [fps, setFps] = useState(60);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const root = document.documentElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const isWeakHardware =
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
        ('deviceMemory' in navigator &&
          Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory) <= 4));

    if (isWeakHardware || reduced || !effectsEnabled) {
      setPerfTier('eco');
    } else {
      setPerfTier('full');
    }

    // Ensure baseline CSS variables exist cleanly (never mutated every frame on <html>)
    root.style.setProperty('--iris-dip', '0');
    root.style.setProperty('--scroll-skew', '0deg');
    root.style.setProperty('--light-angle-num', '0');

    const activeProbe = effectsEnabled && !reduced && !isWeakHardware;
    if (!activeProbe) return;

    let cancelled = false;
    let rafId: number | null = null;
    const start = performance.now();
    let frames = 0;

    const isSuspended = () =>
      document.hidden ||
      document.body?.dataset?.folio3dActive === '1' ||
      document.body?.dataset?.pdfExporting === '1';

    const probe = (now: number) => {
      if (cancelled) return;
      if (isSuspended()) {
        rafId = null;
        return;
      }
      frames += 1;
      const elapsed = now - start;
      if (elapsed >= 1200) {
        const measured = Math.max(1, Math.min(120, Math.round((frames * 1000) / elapsed)));
        setFps(measured);
        if (measured < 40) setPerfTier('eco');
        rafId = null;
        return;
      }
      rafId = window.requestAnimationFrame(probe);
    };

    rafId = window.requestAnimationFrame(probe);

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [effectsEnabled]);

  return { perfTier, fps };
}

let irisFadeTimer: number | null = null;

/**
 * Triggers a whisper-subtle auto-iris exposure dip when returning
 * from bright evidence/modal views back to dark obsidian surfaces.
 */
export function triggerAutoIrisPulse(strength = 0.025) {
  if (typeof document === 'undefined') return;
  const clamped = Math.min(0.06, Math.max(0, strength));
  opticsLiveBus.irisDip = clamped;
  const root = document.documentElement;
  root.style.setProperty('--iris-dip', clamped.toFixed(3));
  if (irisFadeTimer !== null) window.clearTimeout(irisFadeTimer);
  irisFadeTimer = window.setTimeout(() => {
    opticsLiveBus.irisDip = 0;
    root.style.setProperty('--iris-dip', '0');
    irisFadeTimer = null;
  }, 320);
}

