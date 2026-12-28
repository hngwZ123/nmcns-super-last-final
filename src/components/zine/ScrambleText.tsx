import { memo, useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#+-';

interface ScrambleTextProps {
  text: string;
  className?: string;
  durationMs?: number;
}

const seenScrambleLabels = new Set<string>();

/**
 * Memoized ~420ms monospace decode/scramble animation for small technical labels.
 * Plays once per unique label so switching tabs never causes jarring text glitches.
 */
export const ScrambleText = memo(function ScrambleText({
  text,
  className = '',
  durationMs = 420,
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (typeof window === 'undefined' || seenScrambleLabels.has(text)) {
      setDisplay(text);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      seenScrambleLabels.add(text);
      setDisplay(text);
      return;
    }

    seenScrambleLabels.add(text);
    let rafId = 0;
    let lastTick = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / durationMs);

      if (ratio >= 1) {
        setDisplay(text);
        return;
      }

      if (now - lastTick >= 36) {
        lastTick = now;
        const revealedCount = Math.floor(ratio * text.length);
        let out = '';
        for (let i = 0; i < text.length; i += 1) {
          const ch = text[i];
          if (ch === ' ' || ch === '/' || ch === '.' || ch === '·' || i < revealedCount) {
            out += ch;
          } else {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setDisplay(out);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [text, durationMs]);

  return <span className={className}>{display}</span>;
});
