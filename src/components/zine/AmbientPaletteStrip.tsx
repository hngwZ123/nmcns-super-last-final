import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { Lang } from '../../i18n/translations';
import { safeVibrate } from '../../utils/haptics';
import { extractImagePalette, WEEK_FALLBACK_PALETTES } from '../../utils/palette';
import { copyTextSafely } from '../../utils/search';
import type { ToastOptions } from '../common/ToastProvider';

interface AmbientPaletteStripProps {
  projectId: string;
  sampleImageSrc?: string;
  lang: Lang;
  onNotify?: (msg: string, options?: ToastOptions) => void;
}

/**
 * 4–5 swatch ambient palette strip (#20) extracted safely via 32x32 offscreen canvas
 * with curated hex fallbacks. Clicking a swatch copies hex & triggers copy shimmer toast.
 */
export function AmbientPaletteStrip({
  projectId,
  sampleImageSrc,
  lang,
  onNotify,
}: AmbientPaletteStripProps) {
  const [swatches, setSwatches] = useState<string[]>(
    () => WEEK_FALLBACK_PALETTES[projectId] ?? WEEK_FALLBACK_PALETTES['bai-01-archive'],
  );
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void extractImagePalette(sampleImageSrc, projectId).then((cols) => {
      if (active) setSwatches(cols);
    });
    return () => {
      active = false;
    };
  }, [projectId, sampleImageSrc]);

  const handleCopy = async (hex: string) => {
    const ok = await copyTextSafely(hex);
    if (ok) {
      safeVibrate(8);
      setCopiedHex(hex);
      onNotify?.(
        lang === 'vi' ? `Đã sao chép mã màu ${hex}` : `Copied hex ${hex}`,
        { kind: 'copy' },
      );
      window.setTimeout(() => setCopiedHex(null), 1500);
    }
  };

  return (
    <div className="no-print flex flex-wrap items-center gap-2.5 pt-2">
      <span className="font-mono-tabular text-[9.5px] uppercase tracking-[0.18em] text-[#1C100D]/55 dark:text-[#FDE68A]/65">
        {lang === 'vi' ? 'Bảng màu' : 'Palette'}
      </span>
      <div className="flex items-center gap-1.5" role="group" aria-label="Ambient color palette">
        {swatches.map((hex) => {
          const isCopied = copiedHex === hex;
          return (
            <button
              key={hex}
              type="button"
              onClick={() => handleCopy(hex)}
              title={`${hex} · ${lang === 'vi' ? 'Nhấn để sao chép' : 'Click to copy'}`}
              aria-label={`Copy ${hex}`}
              className="group relative inline-flex h-6 items-center gap-1 rounded-full border border-[#1C100D]/20 px-1.5 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-[#F59E0B] dark:border-white/20 cursor-pointer"
              style={{ backgroundColor: hex }}
            >
              <span className="sr-only">{hex}</span>
              {isCopied ? (
                <Check className="h-3 w-3 text-[#FFFBEB] mix-blend-difference" aria-hidden="true" />
              ) : (
                <span className="hidden font-mono-tabular text-[9px] font-semibold text-[#FFFBEB] mix-blend-difference sm:group-hover:inline">
                  {hex}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
