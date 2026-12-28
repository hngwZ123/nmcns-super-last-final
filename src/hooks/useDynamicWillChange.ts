import { useCallback, useEffect, useRef } from 'react';

/**
 * Dynamic will-change scheduler (#05): promotes a layer to GPU strictly during
 * active interaction / scroll, then releases it 200ms after motion settles.
 */
export function useDynamicWillChange<T extends HTMLElement>(value = 'transform, opacity') {
  const ref = useRef<T | null>(null);
  const timerRef = useRef<number | null>(null);

  const activate = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    el.style.willChange = value;
  }, [value]);

  const scheduleRelease = useCallback((delayMs = 200) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (ref.current) {
        ref.current.style.willChange = 'auto';
      }
      timerRef.current = null;
    }, delayMs);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (ref.current) ref.current.style.willChange = 'auto';
    };
  }, []);

  return { ref, activate, scheduleRelease };
}
