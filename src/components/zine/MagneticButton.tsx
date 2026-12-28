import { memo, useRef, type MouseEvent, type ReactNode } from 'react';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Wraps primary CTA buttons so they gently lean toward the cursor using direct DOM transforms
 * (zero React re-renders on mousemove, cached bounds on mouseenter).
 */
export const MagneticButton = memo(function MagneticButton({
  children,
  className = '',
  strength = 7,
}: MagneticButtonProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const canMagnet = () => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return window.matchMedia('(pointer: fine)').matches;
  };

  const handleEnter = () => {
    if (!wrapRef.current || !canMagnet()) return;
    rectRef.current = wrapRef.current.getBoundingClientRect();
  };

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el || !canMagnet()) return;
    const rect = rectRef.current ?? el.getBoundingClientRect();
    rectRef.current = rect;
    const relX = (e.clientX - (rect.left + rect.width / 2)) / Math.max(1, rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / Math.max(1, rect.height / 2);
    const clampedX = Math.max(-1, Math.min(1, relX));
    const clampedY = Math.max(-1, Math.min(1, relY));
    el.style.transition = 'transform 110ms ease-out';
    el.style.transform = `translate3d(${(clampedX * strength).toFixed(2)}px, ${(clampedY * strength).toFixed(2)}px, 0)`;
  };

  const handleLeave = () => {
    rectRef.current = null;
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
