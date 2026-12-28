import { memo, useEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import { ImageOff, RotateCw } from 'lucide-react';

interface SafeMediaProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
  aspectClassName?: string;
}

/** Detect Save-Data header or 2G connection (#43) to defer offscreen pre-decoding. */
export function isDataSaverActive(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!conn) return false;
  return Boolean(conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g');
}

/**
 * Analog darkroom fallback wrapper, zero-CLS explicit aspect/width/height guard,
 * proactive IntersectionObserver img.decode() pre-decoding (rootMargin 300px, #07),
 * gated cleanly by Save-Data (#43).
 */
export const SafeMedia = memo(function SafeMedia({
  src,
  alt,
  className = '',
  fallbackLabel = 'Không tải được khung hình · Nhấn để thử lại',
  aspectClassName,
  width,
  height,
  onLoad,
  ...rest
}: SafeMediaProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || failed || !src || typeof IntersectionObserver === 'undefined') return;
    if (isDataSaverActive()) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {});
          }
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(img);
    return () => io.disconnect();
  }, [src, failed, retryCount]);

  if (failed || !src) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setFailed(false);
          setLoaded(false);
          setRetryCount((c) => c + 1);
        }}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-[#F59E0B]/28 bg-[#0D0706] p-4 text-center text-[#FDE68A]/80 transition-colors hover:border-[#F59E0B] cursor-pointer ${aspectClassName ?? 'min-h-[120px]'}`}
      >
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/10">
          <ImageOff className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[10.5px] leading-snug">
          <RotateCw className="h-3 w-3 shrink-0" aria-hidden="true" />
          {fallbackLabel}
        </span>
      </button>
    );
  }

  return (
    <span className="relative block h-full w-full overflow-hidden">
      <img
        ref={imgRef}
        key={`${src}-${retryCount}`}
        src={src}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        onError={() => setFailed(true)}
        className={`${className} ${loaded ? 'optics-split-prism-in' : ''}`}
        {...rest}
      />
      {/* Exposure Bracket Reveal (-1EV -> 0EV dark-amber top scrim, GPU opacity only) */}
      <span
        aria-hidden="true"
        className="safe-media-scrim pointer-events-none absolute inset-0 bg-[#140905] transition-opacity duration-300"
        style={{ opacity: loaded ? 0 : 0.45 }}
      />
    </span>
  );
});
