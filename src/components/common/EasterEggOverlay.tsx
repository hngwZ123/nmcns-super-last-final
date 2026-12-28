import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Lang } from '../../i18n/translations';
import { safeVibrate } from '../../utils/haptics';

interface EasterEggOverlayProps {
  effectsEnabled: boolean;
  lang: Lang;
}

const SECRET_WORDS = ['ulis', 'fire', '35mm'];

/**
 * Hidden rolling keystroke Easter Egg (#40):
 * Typing `ulis`, `fire`, or `35mm` outside inputs triggers a brief diagonal
 * amber ember shower and a transient badge "Khung hình ẩn #00".
 */
export function EasterEggOverlay({ effectsEnabled, lang }: EasterEggOverlayProps) {
  const [active, setActive] = useState(false);
  const [matchedWord, setMatchedWord] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufferRef = useRef('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.length !== 1) return;
      bufferRef.current = (bufferRef.current + e.key.toLowerCase()).slice(-8);
      const hit = SECRET_WORDS.find((w) => bufferRef.current.endsWith(w));
      if (hit) {
        bufferRef.current = '';
        setMatchedWord(hit.toUpperCase());
        setActive(true);
        safeVibrate([10, 30, 12]);
        if (timerRef.current) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => {
          setActive(false);
          timerRef.current = null;
        }, 3200);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!active || !effectsEnabled) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);

    const sparks = Array.from({ length: 64 }, () => ({
      x: Math.random() * w * 1.15,
      y: -Math.random() * h * 0.45,
      vx: -90 - Math.random() * 140,
      vy: 220 + Math.random() * 260,
      len: 10 + Math.random() * 22,
      alpha: 0.45 + Math.random() * 0.5,
    }));

    let rafId = 0;
    let last = performance.now();
    const start = last;

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const elapsed = now - start;
      const fade = elapsed > 2200 ? Math.max(0, 1 - (elapsed - 2200) / 1000) : 1;

      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      for (const s of sparks) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = s.alpha * fade;
        ctx.strokeStyle = Math.random() > 0.35 ? '#FDE68A' : '#F59E0B';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.04, s.y - s.vy * 0.04);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (elapsed < 3100) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, effectsEnabled]);

  if (!active) return null;

  return (
    <>
      {effectsEnabled && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-[205] h-full w-full"
        />
      )}
      <div
        role="status"
        data-testid="easter-egg-badge"
        className="no-print pointer-events-none fixed left-1/2 z-[210] inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#FDE68A]/65 bg-[#120907]/95 px-4 py-2 font-mono-tabular text-[11px] font-semibold tracking-[0.14em] text-[#FDE68A] shadow-2xl"
        style={{ top: 'max(4.5rem, env(safe-area-inset-top))' }}
      >
        <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
        <span>
          {lang === 'vi' ? `Khung hình ẩn #00 · ${matchedWord}` : `Hidden Frame #00 · ${matchedWord}`}
        </span>
      </div>
    </>
  );
}
