import { memo, useEffect, useRef, useState } from 'react';
import type { Lang } from '../../i18n/translations';

interface EditorialCursorRingProps {
  enabled: boolean;
  lang: Lang;
}

type RingMode = 'idle' | 'view' | 'flip' | 'drag';

function detectMode(el: Element | null): RingMode {
  if (!el) return 'idle';
  if (el.closest('[data-cursor="drag"], [data-testid="filmstrip-scrubber"]')) {
    return 'drag';
  }
  if (el.closest('[data-cursor="flip"], [data-testid="deck-front-face"], [data-testid="deck-back-face"]')) {
    return 'flip';
  }
  if (el.closest('[data-cursor="view"], img, [data-testid="lightbox-trigger"]')) {
    return 'view';
  }
  return 'idle';
}

/**
 * Adaptive editorial cursor ring (#17): feather-thin spring-lagged amber ring
 * orbiting the native OS pointer (NEVER hides native cursor!).
 * Disabled on touch devices and prefers-reduced-motion.
 */
export const EditorialCursorRing = memo(function EditorialCursorRing({
  enabled,
  lang,
}: EditorialCursorRingProps) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [eligible, setEligible] = useState(false);
  const [mode, setMode] = useState<RingMode>('idle');

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEligible(fineMq.matches && !motionMq.matches);
    sync();
    fineMq.addEventListener('change', sync);
    motionMq.addEventListener('change', sync);
    return () => {
      fineMq.removeEventListener('change', sync);
      motionMq.removeEventListener('change', sync);
    };
  }, []);

  const enabledRef = useRef(enabled);
  const pauseRef = useRef<(() => void) | null>(null);
  enabledRef.current = enabled;

  useEffect(() => {
    if (!enabled) {
      pauseRef.current?.();
    }
  }, [enabled]);

  useEffect(() => {
    if (!eligible) {
      if (ringRef.current) ringRef.current.style.opacity = '0';
      return;
    }

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let rafId: number | null = null;
    let lastMode: RingMode = 'idle';
    let lastTarget: Element | null = null;
    let shown = false;

    const tick = () => {
      if (!enabledRef.current || document.hidden) {
        rafId = null;
        return;
      }
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (Math.hypot(tx - cx, ty - cy) > 0.35) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    pauseRef.current = () => {
      shown = false;
      lastTarget = null;
      if (ringRef.current) ringRef.current.style.opacity = '0';
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!enabledRef.current || document.hidden) return;
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        cx = tx;
        cy = ty;
        shown = true;
        if (ringRef.current) ringRef.current.style.opacity = lastMode === 'idle' ? '0.48' : '0.94';
      }
      const target = e.target instanceof Element ? e.target : null;
      if (target !== lastTarget) {
        lastTarget = target;
        const next = detectMode(target);
        if (next !== lastMode) {
          lastMode = next;
          if (ringRef.current && shown) ringRef.current.style.opacity = next === 'idle' ? '0.48' : '0.94';
          setMode(next);
        }
      }
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };

    const onLeave = () => {
      shown = false;
      lastTarget = null;
      if (ringRef.current) ringRef.current.style.opacity = '0';
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        pauseRef.current?.();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      pauseRef.current = null;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [eligible]);

  if (!eligible) return null;

  const badgeLabel =
    mode === 'view'
      ? lang === 'vi'
        ? 'XEM'
        : 'VIEW'
      : mode === 'flip'
        ? lang === 'vi'
          ? 'LẬT'
          : 'FLIP'
        : mode === 'drag'
          ? lang === 'vi'
            ? 'KÉO'
            : 'DRAG'
          : '';

  const isExpanded = mode !== 'idle';

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed top-0 left-0 z-[9990] flex h-[54px] w-[54px] items-center justify-center transition-opacity duration-200 ease-out"
      style={{ isolation: 'isolate', opacity: 0 }}
    >
      <div
        className="flex h-full w-full items-center justify-center rounded-full border transition-[transform,background-color,border-color] duration-200 ease-out"
        style={{
          transform: isExpanded ? 'scale(1)' : 'scale(0.52)',
          borderColor: isExpanded ? 'rgba(253, 230, 138, 0.85)' : 'rgba(245, 158, 11, 0.55)',
          backgroundColor: isExpanded ? 'rgba(12, 6, 4, 0.72)' : 'transparent',
        }}
      >
        {badgeLabel && (
          <span className="font-mono-tabular text-[9px] font-bold tracking-[0.14em] text-[#FDE68A]">
            {badgeLabel}
          </span>
        )}
      </div>
    </div>
  );
});
