import { useRef, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  enableTilt?: boolean;
  onClick?: () => void;
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
  role?: string;
  tabIndex?: number;
  ariaLabel?: string;
}

/**
 * Editorial glass card with cursor-tracking amber spotlight & optional 3D tilt.
 * Updates CSS variables and transform directly via refs (zero React re-renders on mousemove)
 * and caches bounds on pointer enter.
 */
export function SpotlightCard({
  children,
  className = '',
  style,
  enableTilt = false,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  ariaLabel,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const spotLayerRef = useRef<HTMLSpanElement | null>(null);
  const glareLayerRef = useRef<HTMLSpanElement | null>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const canTilt = () => {
    if (!enableTilt || typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return window.matchMedia('(pointer: fine)').matches;
  };

  const handleEnter = () => {
    if (!ref.current) return;
    rectRef.current = ref.current.getBoundingClientRect();
  };

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = rectRef.current ?? el.getBoundingClientRect();
    rectRef.current = rect;
    const px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;

    el.classList.add('is-hovered');
    el.style.setProperty('--spot-x', `${px.toFixed(1)}%`);
    el.style.setProperty('--spot-y', `${py.toFixed(1)}%`);
    if (spotLayerRef.current) spotLayerRef.current.style.opacity = '1';

    if (canTilt()) {
      const nx = (px - 50) / 50;
      const ny = (py - 50) / 50;
      el.style.transition = 'transform 140ms ease-out, border-color 220ms ease, box-shadow 220ms ease';
      el.style.transform = `perspective(900px) rotateX(${(-ny * 4.8).toFixed(2)}deg) rotateY(${(nx * 4.8).toFixed(2)}deg)`;
      if (glareLayerRef.current) {
        glareLayerRef.current.style.opacity = '0.55';
        glareLayerRef.current.style.transform = `translate3d(${((px - 50) * 0.45).toFixed(1)}%, ${((py - 50) * 0.25).toFixed(1)}%, 0)`;
      }
    }
  };

  const handleLeave = () => {
    rectRef.current = null;
    const el = ref.current;
    if (!el) return;
    el.classList.remove('is-hovered');
    el.style.transition = 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease';
    el.style.transform = '';
    if (spotLayerRef.current) spotLayerRef.current.style.opacity = '0';
    if (glareLayerRef.current) glareLayerRef.current.style.opacity = '0';
  };

  return (
    <div
      ref={ref}
      role={role}
      tabIndex={tabIndex}
      aria-label={ariaLabel}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`spotlight-card relative overflow-hidden ${className}`}
      style={style}
    >
      <span
        ref={spotLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(245, 158, 11, 0.14), rgba(217, 119, 6, 0.04) 42%, transparent 70%)',
        }}
      />
      {enableTilt && (
        <span
          ref={glareLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] opacity-0 transition-opacity duration-300"
          style={{
            background:
              'linear-gradient(125deg, transparent 22%, rgba(255, 247, 237, 0.14) 48%, transparent 74%)',
          }}
        />
      )}
      <div className="relative z-[3] flex h-full w-full flex-col">{children}</div>
    </div>
  );
}
