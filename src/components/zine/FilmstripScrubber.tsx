import { useRef, useState, type PointerEvent } from 'react';
import type { Lang } from '../../i18n/translations';
import type { ZineProject } from '../../types/zine';
import { safeVibrate } from '../../utils/haptics';

interface FilmstripScrubberProps {
  projects: ZineProject[];
  activeIdx: number;
  viewedIds: string[];
  lang: Lang;
  onSelect: (idx: number) => void;
}

/**
 * 35mm Contact Sheet Filmstrip Scrubber (#12):
 * Sprocket-edged horizontal frame strip across Weeks 01–07.
 * Dragging/scrubbing smoothly magnifies the hovered frame and jumps to that card.
 */
export function FilmstripScrubber({
  projects,
  activeIdx,
  viewedIds,
  lang,
  onSelect,
}: FilmstripScrubberProps) {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (projects.length === 0) return null;

  const pickIndexFromClientX = (clientX: number) => {
    const el = stripRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return null;
    const ratio = Math.max(0, Math.min(0.9999, (clientX - rect.left) / rect.width));
    return Math.floor(ratio * projects.length);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const idx = pickIndexFromClientX(e.clientX);
    if (idx !== null && idx !== activeIdx) {
      safeVibrate(8);
      onSelect(idx);
      setHoverIdx(idx);
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const idx = pickIndexFromClientX(e.clientX);
    setHoverIdx(idx);
    if (draggingRef.current && idx !== null && idx !== activeIdx) {
      safeVibrate(6);
      onSelect(idx);
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="no-print mt-5">
      <div className="mb-1.5 flex items-center justify-between px-1 font-mono-tabular text-[9.5px] uppercase tracking-[0.18em] text-[#1C100D]/55 dark:text-[#FDE68A]/65">
        <span>{lang === 'vi' ? 'Dải phim 35mm · Kéo để chuyển thẻ' : '35mm Contact Strip · Scrub to jump'}</span>
        <span>
          {String(activeIdx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
        </span>
      </div>

      <div
        ref={stripRef}
        data-testid="filmstrip-scrubber"
        data-cursor="drag"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setHoverIdx(null)}
        className="relative flex select-none flex-col overflow-hidden rounded-lg border border-[#F59E0B]/28 bg-[#0A0605] px-2 py-1.5 touch-none cursor-ew-resize"
      >
        {/* Top sprocket holes */}
        <div className="mb-1 flex justify-between gap-2 px-1" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} className="h-1.5 w-2.5 rounded-[1.5px] bg-[#241610] border border-[#F59E0B]/18" />
          ))}
        </div>

        {/* Frames */}
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${projects.length}, minmax(0, 1fr))` }}>
          {projects.map((p, idx) => {
            const isSelected = idx === activeIdx;
            const isHovered = idx === hoverIdx;
            const viewed = viewedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  safeVibrate(8);
                  onSelect(idx);
                }}
                aria-label={`${lang === 'vi' ? 'Chọn tuần' : 'Select week'} ${p.index}`}
                className={`relative flex h-12 flex-col items-center justify-center rounded-[4px] border px-1 transition-[transform,border-color,background-color] duration-200 cursor-pointer ${
                  isSelected
                    ? 'scale-[1.06] border-[#FDE68A] bg-gradient-to-br from-[#78350F]/85 via-[#451A03]/90 to-[#1C0D09] shadow-[0_0_16px_-4px_rgba(245,158,11,0.65)] z-10'
                    : isHovered
                      ? 'scale-[1.04] border-[#F59E0B]/65 bg-[#1F120D]'
                      : 'border-[#F59E0B]/20 bg-[#140B08] opacity-75 hover:opacity-100'
                }`}
              >
                <span className="font-mono-tabular text-[10px] font-bold text-[#FDE68A]">
                  {p.index}
                </span>
                <span className="truncate max-w-full font-sans text-[8.5px] uppercase tracking-wider text-[#FFF7ED]/70">
                  {p.posterWord}
                </span>
                {viewed && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#F59E0B]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom sprocket holes */}
        <div className="mt-1 flex justify-between gap-2 px-1" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} className="h-1.5 w-2.5 rounded-[1.5px] bg-[#241610] border border-[#F59E0B]/18" />
          ))}
        </div>
      </div>
    </div>
  );
}
