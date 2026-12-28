import { useEffect, useState } from 'react';

export type PerfTier = 'full' | 'eco';

export interface PerformanceGovernorState {
  perfTier: PerfTier;
  fps: number;
  medianFrameMs: number;
}

/**
 * Silent 2-second rAF delta sampler after initial idle (#02).
 * If median frame time exceeds 25ms (<40fps), automatically lowers perfTier to 'eco'.
 */
export function usePerformanceGovernor(): PerformanceGovernorState {
  const [state, setState] = useState<PerformanceGovernorState>({
    perfTier: 'full',
    fps: 60,
    medianFrameMs: 16.7,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) {
      setState({ perfTier: 'eco', fps: 60, medianFrameMs: 16.7 });
      return;
    }

    let cancelled = false;
    let rafId: number | null = null;
    let startTimer: number | null = null;
    const deltas: number[] = [];
    let last = 0;
    let startTime = 0;

    const sample = (now: number) => {
      if (cancelled) return;
      if (last > 0) {
        const dt = now - last;
        if (dt > 0 && dt < 200) deltas.push(dt);
      } else {
        startTime = now;
      }
      last = now;

      if (now - startTime < 2000 && deltas.length < 180) {
        rafId = window.requestAnimationFrame(sample);
      } else if (deltas.length > 0) {
        const sorted = [...deltas].sort((a, b) => a - b);
        const mid = sorted[Math.floor(sorted.length / 2)];
        const fps = Math.min(120, Math.round(1000 / Math.max(1, mid)));
        setState({
          perfTier: mid > 25 ? 'eco' : 'full',
          fps,
          medianFrameMs: Number(mid.toFixed(1)),
        });
      }
    };

    startTimer = window.setTimeout(() => {
      if (!cancelled) {
        rafId = window.requestAnimationFrame(sample);
      }
    }, 900);

    return () => {
      cancelled = true;
      if (startTimer !== null) window.clearTimeout(startTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return state;
}
