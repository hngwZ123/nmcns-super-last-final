import { useEffect, useRef, useState, type ReactNode } from 'react';

interface RegistrationFrameProps {
  children: ReactNode;
  className?: string;
}

/**
 * Razor-thin 8px print-registration crosshair marks (+) at the 4 corners (#07).
 * Rotates smoothly from 0deg -> 45deg (opacity 0.25 -> 0.6) when entering view.
 */
export function RegistrationFrame({ children, className = '' }: RegistrationFrameProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true);
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const markClass = `pointer-events-none absolute h-2.5 w-2.5 text-[#B45309] dark:text-[#FBBF24] transition-[transform,opacity] duration-500 ease-out ${
    active ? 'rotate-45 opacity-60' : 'rotate-0 opacity-25'
  }`;

  const crossSvg = (
    <svg viewBox="0 0 10 10" className="h-full w-full" aria-hidden="true">
      <line x1="5" y1="0" x2="5" y2="10" stroke="currentColor" strokeWidth="1" />
      <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );

  return (
    <div ref={ref} className={`relative ${className}`}>
      <span aria-hidden="true" className={`${markClass} -top-1.5 -left-1.5 no-print`}>
        {crossSvg}
      </span>
      <span aria-hidden="true" className={`${markClass} -top-1.5 -right-1.5 no-print`}>
        {crossSvg}
      </span>
      <span aria-hidden="true" className={`${markClass} -bottom-1.5 -left-1.5 no-print`}>
        {crossSvg}
      </span>
      <span aria-hidden="true" className={`${markClass} -bottom-1.5 -right-1.5 no-print`}>
        {crossSvg}
      </span>
      {children}
    </div>
  );
}
