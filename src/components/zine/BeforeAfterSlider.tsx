import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { Lang } from '../../i18n/translations';
import { safeVibrate } from '../../utils/haptics';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
  caption?: string;
  lang: Lang;
}

/**
 * Interactive split-curtain Before / After comparison slider (#19).
 * Supports smooth pointer drag and keyboard left/right arrow adjustment (role="slider").
 */
export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel,
  afterLabel,
  caption,
  lang,
}: BeforeAfterSliderProps) {
  const [pct, setPct] = useState(50);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPct(Math.max(4, Math.min(96, next)));
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
    safeVibrate(8);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPct((p) => Math.max(4, p - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPct((p) => Math.min(96, p + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPct(4);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPct(96);
    }
  };

  return (
    <figure className="no-print mt-5 rounded-xl border border-[#F59E0B]/25 bg-[#0D0706]/85 p-3 sm:p-4">
      <div className="mb-2.5 flex items-center justify-between gap-2 text-[10px] font-mono-tabular uppercase tracking-[0.16em] text-[#FDE68A]/80">
        <span>{beforeLabel}</span>
        <span>{lang === 'vi' ? 'Kéo rèm so sánh' : 'Drag curtain to compare'}</span>
        <span>{afterLabel}</span>
      </div>

      <div
        ref={frameRef}
        role="slider"
        tabIndex={0}
        aria-label={lang === 'vi' ? 'So sánh trước và sau' : 'Before and after comparison'}
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={Math.round(pct)}
        data-cursor="drag"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className="relative aspect-[16/9] w-full cursor-ew-resize select-none overflow-hidden rounded-lg border border-[#F59E0B]/25 bg-[#070403] touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
      >
        {/* After (base layer) */}
        <img
          src={afterSrc}
          alt={afterLabel}
          draggable={false}
          className="h-full w-full object-contain bg-[#120A08]"
        />

        {/* Before (clipped curtain layer) */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
        >
          <img
            src={beforeSrc}
            alt={beforeLabel}
            draggable={false}
            className="h-full w-full object-contain bg-[#120A08]"
          />
        </div>

        {/* Labels pinned inside corners */}
        <span className="pointer-events-none absolute top-2.5 left-2.5 rounded bg-[#070403]/85 px-2 py-0.5 font-mono-tabular text-[9.5px] font-semibold uppercase tracking-wider text-[#FDE68A] border border-[#F59E0B]/35">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute top-2.5 right-2.5 rounded bg-[#070403]/85 px-2 py-0.5 font-mono-tabular text-[9.5px] font-semibold uppercase tracking-wider text-[#FFF7ED] border border-[#F59E0B]/35">
          {afterLabel}
        </span>

        {/* Split divider & amber handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-[#FDE68A] shadow-[0_0_12px_rgba(245,158,11,0.9)]"
          style={{ left: `${pct}%` }}
        >
          <span className="absolute top-1/2 left-1/2 inline-flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#FDE68A] bg-[#0B0605]/95 text-[#FDE68A] shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </span>
        </div>
      </div>

      {caption && (
        <figcaption className="mt-2.5 text-center text-xs text-[#FFF7ED]/70">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
