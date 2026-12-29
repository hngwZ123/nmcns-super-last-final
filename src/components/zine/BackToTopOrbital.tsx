import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { UI_TEXT, type Lang } from '../../i18n/translations';

const RADIUS = 22;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface BackToTopOrbitalProps {
  lang: Lang;
  shiftUp?: boolean;
}

/**
 * Floating circular back-to-top button at the bottom-right corner with an SVG orbital progress ring
 * tracking scroll depth. Appears cleanly after scrolling past 320px.
 */
export function BackToTopOrbital({ lang, shiftUp = false }: BackToTopOrbitalProps) {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const ringRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    let rafId: number | null = null;
    let maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const measure = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const update = () => {
      const y = window.scrollY;
      const nextVisible = y > 320;
      if (nextVisible !== visibleRef.current) {
        visibleRef.current = nextVisible;
        setVisible(nextVisible);
      }
      const p = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - p));
      }
      rafId = null;
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure();
            onScroll();
          })
        : null;
    ro?.observe(document.documentElement);

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={UI_TEXT[lang].controls.backToTop}
      title={UI_TEXT[lang].controls.backToTop}
      data-testid="back-to-top-orbital"
      className={`no-print fixed right-6 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-[#120A07]/92 text-[#FDE68A] shadow-[0_8px_28px_rgba(0,0,0,0.65)] backdrop-blur-sm transition-[transform,opacity,border-color,color,box-shadow] duration-300 hover:border-[#FBBF24] hover:text-[#FFF7ED] hover:shadow-[0_0_24px_rgba(245,158,11,0.4)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] ${
        shiftUp ? 'bottom-20' : 'bottom-6'
      } ${
        visible
          ? 'translate-y-0 scale-100 opacity-100 pointer-events-auto'
          : 'translate-y-4 scale-90 opacity-0 pointer-events-none'
      }`}
    >
      <svg className="pointer-events-none absolute inset-0 -rotate-90" viewBox="0 0 50 50" aria-hidden="true">
        <circle
          cx="25"
          cy="25"
          r={RADIUS}
          fill="none"
          stroke="rgba(245, 158, 11, 0.16)"
          strokeWidth="2"
        />
        <circle
          ref={ringRef}
          cx="25"
          cy="25"
          r={RADIUS}
          fill="none"
          stroke="url(#orbitalAmber)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
        <defs>
          <linearGradient id="orbitalAmber" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
        </defs>
      </svg>
      <ArrowUp className="relative z-10 h-4 w-4" aria-hidden="true" />
    </button>
  );
}
