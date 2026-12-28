import { useEffect, useRef, useState, type MouseEvent, type TouchEvent, type WheelEvent } from 'react';
import { ChevronLeft, ChevronRight, Copyright, X, ZoomIn, ZoomOut } from 'lucide-react';
import { UI_TEXT, type Lang } from '../../i18n/translations';
import { wrapIndex } from '../../utils/zine';

export interface LightboxImageItem {
  src: string;
  caption?: string;
  alt?: string;
}

interface LightboxModalProps {
  images: LightboxImageItem[];
  index: number | null;
  lang: Lang;
  onClose: () => void;
  onChangeIndex?: (nextIdx: number) => void;
}

type BackdropTone = 'obsidian' | 'darkroom' | 'paper';

const BACKDROP_STYLES: Record<BackdropTone, { bg: string; dot: string; labelVi: string; labelEn: string }> = {
  obsidian: { bg: 'rgba(7, 4, 3, 0.94)', dot: '#070403', labelVi: 'Nền Obsidian', labelEn: 'Obsidian' },
  darkroom: { bg: 'rgba(42, 38, 35, 0.96)', dot: '#2a2623', labelVi: 'Phòng tối trung tính', labelEn: 'Neutral Darkroom' },
  paper: { bg: 'rgba(244, 239, 230, 0.97)', dot: '#f4efe6', labelVi: 'Giấy ấm', labelEn: 'Warm Paper' },
};

/**
 * Fullscreen Lightbox overlay with 3-tone backdrop dimmer (#18),
 * wheel & two-finger pinch zoom up to 350% with inertial panning (#26),
 * optional subtle © watermark (#48), Prev/Next, and Escape/swipe-down dismiss.
 */
export function LightboxModal({
  images,
  index,
  lang,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [backdrop, setBackdrop] = useState<BackdropTone>('obsidian');
  const [showWatermark, setShowWatermark] = useState(false);
  const [dragY, setDragY] = useState(0);

  const touchStartRef = useRef<{ y: number; t: number } | null>(null);
  const pinchRef = useRef<{ dist: number; startScale: number } | null>(null);
  const panDragRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  const zoomed = scale > 1.04;

  const resetView = () => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    resetView();
    setDragY(0);
  }, [index]);

  useEffect(() => {
    if (index === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1 && onChangeIndex) {
        onChangeIndex(wrapIndex(index + 1, images.length));
      } else if (e.key === 'ArrowLeft' && images.length > 1 && onChangeIndex) {
        onChangeIndex(wrapIndex(index - 1, images.length));
      } else if (e.key === '+' || e.key === '=') {
        setScale((s) => Math.min(3.5, Number((s + 0.5).toFixed(2))));
      } else if (e.key === '-') {
        setScale((s) => {
          const next = Math.max(1, Number((s - 0.5).toFixed(2)));
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [index, images.length, onClose, onChangeIndex]);

  if (index === null || !images[index]) return null;
  const active = images[index];
  const t = UI_TEXT[lang].controls;
  const hasMultiple = images.length > 1 && Boolean(onChangeIndex);
  const isLightPaper = backdrop === 'paper';

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.28 : -0.28;
    setScale((prev) => {
      const next = Math.max(1, Math.min(3.5, Number((prev + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePanDown = (e: MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    panDragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };

  const handlePanMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!panDragRef.current || !zoomed) return;
    const dx = e.clientX - panDragRef.current.x;
    const dy = e.clientY - panDragRef.current.y;
    setPan({ x: panDragRef.current.px + dx, y: panDragRef.current.py + dy });
  };

  const handlePanUp = () => {
    panDragRef.current = null;
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      pinchRef.current = { dist, startScale: scale };
      return;
    }
    if (zoomed && e.touches.length === 1) {
      panDragRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        px: pan.x,
        py: pan.y,
      };
      return;
    }
    if (!zoomed && e.touches.length === 1) {
      touchStartRef.current = { y: e.touches[0].clientY, t: performance.now() };
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      const next = Math.max(1, Math.min(3.5, pinchRef.current.startScale * (dist / pinchRef.current.dist)));
      setScale(Number(next.toFixed(2)));
      if (next <= 1.04) setPan({ x: 0, y: 0 });
      return;
    }
    if (zoomed && panDragRef.current && e.touches.length === 1) {
      const dx = e.touches[0].clientX - panDragRef.current.x;
      const dy = e.touches[0].clientY - panDragRef.current.y;
      setPan({ x: panDragRef.current.px + dx, y: panDragRef.current.py + dy });
      return;
    }
    if (zoomed || !touchStartRef.current || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - touchStartRef.current.y;
    if (dy > 0) setDragY(dy);
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
    panDragRef.current = null;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || zoomed) {
      setDragY(0);
      return;
    }
    const dt = Math.max(16, performance.now() - start.t);
    const velocity = dragY / dt;
    if (dragY > 110 || velocity > 0.55) {
      setDragY(0);
      onClose();
      return;
    }
    setDragY(0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={active.caption || active.alt || 'Lightbox preview'}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      data-testid="lightbox-modal"
      data-backdrop={backdrop}
      className="no-print lightbox-backdrop fixed inset-0 z-[110] flex flex-col items-center justify-center backdrop-blur-sm transition-colors duration-200"
      style={{
        backgroundColor: BACKDROP_STYLES[backdrop].bg,
        paddingTop: 'max(1rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1rem, env(safe-area-inset-left))',
        paddingRight: 'max(1rem, env(safe-area-inset-right))',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={
          dragY > 0
            ? {
                transform: `translate3d(0, ${dragY}px, 0) scale(${Math.max(0.92, 1 - dragY / 1600)})`,
                opacity: Math.max(0.45, 1 - dragY / 360),
              }
            : undefined
        }
        className={`optics-anamorphic-modal flex w-full max-w-[1140px] flex-col gap-3 ${
          dragY === 0 ? 'transition-[transform,opacity] duration-200 ease-out' : ''
        }`}
      >
        {/* Top bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 text-xs font-semibold ${
            isLightPaper ? 'text-[#1C100D]' : 'text-[#FFF7ED]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`font-mono-tabular tracking-[0.14em] uppercase ${
                isLightPaper ? 'text-[#B45309]' : 'text-[#FDE68A]'
              }`}
            >
              {hasMultiple
                ? `${String(index + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`
                : 'FIG. 01'}
            </span>

            {/* #18 3-Dot Studio Backdrop Dimmer */}
            <div
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/30 bg-[#120A07]/70 px-2 py-1"
              role="group"
              aria-label={lang === 'vi' ? 'Chọn nền xem ảnh' : 'Backdrop tone'}
            >
              {(['obsidian', 'darkroom', 'paper'] as BackdropTone[]).map((tone) => {
                const selected = backdrop === tone;
                return (
                  <button
                    key={tone}
                    type="button"
                    data-testid={`lightbox-tone-${tone}`}
                    onClick={() => setBackdrop(tone)}
                    aria-pressed={selected}
                    title={lang === 'vi' ? BACKDROP_STYLES[tone].labelVi : BACKDROP_STYLES[tone].labelEn}
                    aria-label={lang === 'vi' ? BACKDROP_STYLES[tone].labelVi : BACKDROP_STYLES[tone].labelEn}
                    className={`h-3.5 w-3.5 rounded-full border cursor-pointer transition-transform ${
                      selected
                        ? 'scale-110 ring-2 ring-[#F59E0B] border-white'
                        : 'border-white/35 opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: BACKDROP_STYLES[tone].dot }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* #48 Optional subtle © Watermark Toggle */}
            <button
              type="button"
              data-testid="lightbox-watermark-toggle"
              onClick={() => setShowWatermark((w) => !w)}
              aria-pressed={showWatermark}
              title={lang === 'vi' ? 'Bật / tắt đóng dấu bản quyền nhẹ' : 'Toggle subtle © watermark'}
              className={`inline-flex h-9 items-center gap-1 rounded-full border px-3 text-[11px] font-semibold transition-colors cursor-pointer ${
                showWatermark
                  ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#FDE68A]'
                  : 'border-[#F59E0B]/35 bg-[#120A07]/85 text-[#FDE68A]/75 hover:border-[#FBBF24]'
              }`}
            >
              <Copyright className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">©</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (zoomed) {
                  resetView();
                } else {
                  setScale(1.75);
                }
              }}
              aria-pressed={zoomed}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#120A07]/85 px-3.5 text-[11px] font-semibold text-[#FDE68A] transition-colors hover:border-[#FBBF24] hover:text-[#FFF7ED] cursor-pointer"
            >
              {zoomed ? <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" /> : <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />}
              <span className="font-mono-tabular">{Math.round(scale * 100)}%</span>
            </button>

            <button
              type="button"
              aria-label={t.closeLightbox}
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-[#120A07]/85 text-[#FFF7ED] transition-colors hover:bg-[#F59E0B] hover:text-[#070403] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Image viewport with wheel zoom + drag pan + double-click reset (#26) */}
        <div className="relative flex items-center justify-center">
          {hasMultiple && onChangeIndex && (
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => onChangeIndex(wrapIndex(index - 1, images.length))}
              className="absolute left-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-[#120A07]/85 text-[#FFF7ED] transition-colors hover:bg-[#D97706] cursor-pointer sm:-left-12"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <div
            onWheel={handleWheel}
            onMouseDown={handlePanDown}
            onMouseMove={handlePanMove}
            onMouseUp={handlePanUp}
            onMouseLeave={handlePanUp}
            onDoubleClick={resetView}
            className={`optics-gate-halo relative flex max-h-[78vh] w-full items-center justify-center overflow-hidden rounded-xl border p-2 text-center shadow-2xl ${
              isLightPaper
                ? 'border-[#B45309]/25 bg-[#EFE8DA]'
                : 'border-[#F59E0B]/25 bg-[#090504]/90'
            } ${zoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
          >
            <img
              src={active.src}
              alt={active.alt || active.caption || 'Preview image'}
              draggable={false}
              onClick={() => {
                if (!zoomed) setScale(1.75);
              }}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
              }}
              className="mx-auto block max-h-[73vh] w-auto max-w-full rounded-lg transition-transform duration-150 ease-out select-none"
            />

            {/* #48 Whisper-soft optional copyright watermark */}
            {showWatermark && (
              <span
                aria-hidden="true"
                data-testid="lightbox-watermark"
                className={`pointer-events-none absolute right-4 bottom-3 select-none font-mono-tabular text-[11px] tracking-[0.14em] ${
                  isLightPaper ? 'text-[#1C100D]' : 'text-[#FFF7ED]'
                }`}
                style={{ opacity: 0.14 }}
              >
                © Nguyễn Tuấn Hưng · ULIS-VNU
              </span>
            )}
          </div>

          {hasMultiple && onChangeIndex && (
            <button
              type="button"
              aria-label="Next image"
              onClick={() => onChangeIndex(wrapIndex(index + 1, images.length))}
              className="absolute right-2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-[#120A07]/85 text-[#FFF7ED] transition-colors hover:bg-[#D97706] cursor-pointer sm:-right-12"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          {active.caption ? (
            <p className={`font-medium tracking-wide sm:text-sm ${isLightPaper ? 'text-[#1C100D]/80' : 'text-[#FFF7ED]/85'}`}>
              {active.caption}
            </p>
          ) : (
            <span />
          )}
          <span className={`font-mono-tabular text-[10px] ${isLightPaper ? 'text-[#1C100D]/55' : 'text-[#FDE68A]/60'}`}>
            {lang === 'vi'
              ? 'Cuộn chuột / chụm tay để phóng đại (tối đa 350%) · Nhấn đúp đặt lại'
              : 'Scroll / pinch to zoom (up to 350%) · Double-click to reset'}
          </span>
        </div>
      </div>
    </div>
  );
}

