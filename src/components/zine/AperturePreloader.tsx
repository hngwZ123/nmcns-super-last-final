import { useEffect, useState } from 'react';

const INTRO_KEY = 'portfolio_intro_seen';
const VISITED_KEY = 'portfolio_visited_at';

/**
 * Brief ~800ms camera-aperture & warm amber scanline opening reveal.
 * Runs strictly ONCE per browser tab session, and is skipped cleanly for
 * returning visitors (#33) so they drop straight into the Cover.
 */
export function AperturePreloader() {
  const [active, setActive] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      if (window.localStorage.getItem(VISITED_KEY)) return false;
      return window.sessionStorage.getItem(INTRO_KEY) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!active) return;
    try {
      window.sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    const timer = window.setTimeout(() => {
      setActive(false);
    }, 840);
    return () => window.clearTimeout(timer);
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="aperture-preloader no-print pointer-events-none fixed inset-0 z-[150] flex items-center justify-center overflow-hidden bg-[#060302]"
    >
      {/* Expanding amber iris ring */}
      <div className="aperture-iris relative flex h-44 w-44 items-center justify-center rounded-full border border-[#F59E0B]/70 shadow-[0_0_60px_rgba(245,158,11,0.45),inset_0_0_40px_rgba(245,158,11,0.22)]">
        <div className="h-28 w-28 rounded-full border border-[#FDE68A]/55" />
        <span className="absolute h-2 w-2 rounded-full bg-[#FDE68A] shadow-[0_0_16px_#F59E0B]" />
      </div>

      {/* Horizontal warm amber scanline sweep */}
      <div className="aperture-scanline pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] bg-gradient-to-r from-transparent via-[#FDE68A] to-transparent shadow-[0_0_18px_rgba(245,158,11,0.9)]" />
    </div>
  );
}
