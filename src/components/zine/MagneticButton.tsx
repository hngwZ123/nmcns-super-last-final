import { memo, useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Wraps primary CTA buttons so they gently lean toward the cursor using rAF-coalesced
 * direct DOM transforms (zero React re-renders, zero per-mousemove matchMedia or CSS transition restarts).
 */
export const MagneticButton = memo(function MagneticButton({
  children,
  className = '',
  strength = 7,
}: MagneticButtonProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const canMagnetRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fineMq = window.matchMedia('(pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      canMagnetRef.current = fineMq.matches && !motionMq.matches;
    };
    sync();
    fineMq.addEventListener('change', sync);
    motionMq.addEventListener('change', sync);
    return () => {
      fineMq.removeEventListener('change', sync);
      motionMq.removeEventListener('change', sync);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const stopRaf = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const step = () => {
    const el = wrapRef.current;
    if (!el) {
      rafRef.current = null;
      return;
    }
    const cur = currentRef.current;
    const tgt = targetRef.current;
    cur.x += (tgt.x - cur.x) * 0.24;
    cur.y += (tgt.y - cur.y) * 0.24;
    el.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;

    if (Math.hypot(tgt.x - cur.x, tgt.y - cur.y) > 0.08) {
      rafRef.current = window.requestAnimationFrame(step);
    } else {
      cur.x = tgt.x;
      cur.y = tgt.y;
      el.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
      rafRef.current = null;
    }
  };

  const handleEnter = () => {
    const el = wrapRef.current;
    if (!el || !canMagnetRef.current) return;
    el.style.transition = 'none';
    rectRef.current = el.getBoundingClientRect();
  };

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el || !canMagnetRef.current) return;
    const rect = rectRef.current ?? el.getBoundingClientRect();
    rectRef.current = rect;
    const relX = (e.clientX - (rect.left + rect.width / 2)) / Math.max(1, rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / Math.max(1, rect.height / 2);
    targetRef.current.x = Math.max(-1, Math.min(1, relX)) * strength;
    targetRef.current.y = Math.max(-1, Math.min(1, relY)) * strength;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(step);
    }
  };

  const handleLeave = () => {
    rectRef.current = null;
    stopRaf();
    targetRef.current.x = 0;
    targetRef.current.y = 0;
    currentRef.current.x = 0;
    currentRef.current.y = 0;
    const el = wrapRef.current;
    if (!el) return;
    el.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = 'translate3d(0px, 0px, 0px)';
  };

  return (
    <div
      ref={wrapRef}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-flex ${className}`}
    >
      {children}
    </div>
  );
});
