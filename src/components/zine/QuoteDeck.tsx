import { useState } from 'react';
import { ChevronLeft, ChevronRight, ImageDown } from 'lucide-react';
import { QUOTE_DECK, UI_TEXT, type Lang } from '../../i18n/translations';
import { safeVibrate } from '../../utils/haptics';
import { SIGNATURE_PATHS } from './SignatureSvg';
import { SpotlightCard } from './SpotlightCard';

function FourPointStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 1 C13 8.2 15.8 11 23 12 C15.8 13 13 15.8 12 23 C11 15.8 8.2 13 1 12 C8.2 11 11 8.2 12 1 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function exportQuoteCardPng(text: string, topic: string, indexLabel: string) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Obsidian background gradient
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.35, 80, W * 0.5, H * 0.5, H * 0.72);
  bg.addColorStop(0, '#1B0E08');
  bg.addColorStop(0.55, '#0B0705');
  bg.addColorStop(1, '#070403');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Outer amber hairline frame
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.strokeStyle = 'rgba(253, 230, 138, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  // Top metadata
  ctx.fillStyle = '#FDE68A';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`PORTFOLIO · ${indexLabel}`, W / 2, 165);

  ctx.fillStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.fillRect(W / 2 - 140, 200, 280, 2);

  // Main quote
  ctx.fillStyle = '#FFF7ED';
  ctx.font = 'italic 500 54px "Playfair Display", Georgia, serif';
  const lines = wrapCanvasText(ctx, text.normalize('NFC'), W - 240);
  const lineHeight = 82;
  const startY = H / 2 - ((lines.length - 1) * lineHeight) / 2 - 40;
  lines.forEach((ln, i) => {
    ctx.fillText(ln, W / 2, startY + i * lineHeight);
  });

  // Topic subtitle
  ctx.fillStyle = '#FBBF24';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(topic.toUpperCase(), W / 2, startY + lines.length * lineHeight + 56);

  // Vector cursive signature (SIGNATURE_PATHS, zero external images)
  ctx.save();
  const sigScale = 1.15;
  ctx.translate(W / 2 - (344 * sigScale) / 2, H - 285);
  ctx.scale(sigScale, sigScale);
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const d of SIGNATURE_PATHS) {
    ctx.stroke(new Path2D(d));
  }
  ctx.restore();

  // Footer attribution
  ctx.fillStyle = 'rgba(255, 247, 237, 0.65)';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('NGUYỄN TUẤN HƯNG · ULIS-VNU · 26042489', W / 2, H - 140);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quote-card-${indexLabel.replace('/', '-')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

interface QuoteDeckProps {
  lang: Lang;
  onNotify?: (message: string) => void;
}

/**
 * Interactive mini quote deck cycling through 4 concise reflections on
 * Psychology, Digital Technology, and Analog Film Photography.
 * Includes #39 4:5 PNG share card generator using inline vector signature.
 */
export function QuoteDeck({ lang, onNotify }: QuoteDeckProps) {
  const quotes = QUOTE_DECK[lang];
  const [idx, setIdx] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  const safeIdx = idx % quotes.length;
  const active = quotes[safeIdx];
  const t = UI_TEXT[lang].about;
  const indexLabel = `${String(safeIdx + 1).padStart(2, '0')}/${String(quotes.length).padStart(2, '0')}`;

  const goTo = (next: number) => {
    const wrapped = (next + quotes.length) % quotes.length;
    setIdx(wrapped);
    setAnimKey((k) => k + 1);
  };

  return (
    <SpotlightCard
      role="button"
      tabIndex={0}
      ariaLabel={lang === 'vi' ? 'Chạm để đổi câu trích dẫn' : 'Click to cycle reflection quotes'}
      onClick={() => goTo(safeIdx + 1)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goTo(safeIdx + 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goTo(safeIdx + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goTo(safeIdx - 1);
        }
      }}
      className="obsidian-glass contain-card group cursor-pointer rounded-xl p-5 pt-6 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
    >
      <div className="flex items-center justify-center gap-2">
        <FourPointStar className="h-3 w-3 text-[#B45309] dark:text-[#F59E0B]" />
        <p className="font-mono-tabular text-[10px] font-medium tracking-[0.2em] uppercase text-[#B45309] dark:text-[#FDE68A]">
          {t.noteLabel} · {indexLabel}
        </p>
        <FourPointStar className="h-3 w-3 text-[#B45309] dark:text-[#F59E0B]" />
      </div>

      <div
        className="my-4 h-px w-full bg-gradient-to-r from-transparent via-[#F59E0B]/45 to-transparent"
        aria-hidden="true"
      />

      <div key={animKey} className="quote-fade min-h-[82px] flex flex-col justify-center">
        <p className="font-serif-accent text-center text-[15px] font-medium italic leading-relaxed text-[#1C100D] dark:text-[#FFF7ED]">
          {active.text}
        </p>
        <p className="mt-2.5 text-center font-mono-tabular text-[9.5px] uppercase tracking-[0.18em] text-[#B45309]/80 dark:text-[#FDE68A]/65">
          {active.topic}
        </p>
      </div>

      {/* Controls: Prev / Dots / Next */}
      <div
        className="mt-4 flex items-center justify-between border-t border-[#B45309]/15 pt-3 dark:border-[#F59E0B]/15"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => goTo(safeIdx - 1)}
          aria-label="Previous quote"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#B45309]/25 text-[#1C100D]/70 transition-colors hover:border-[#F59E0B] hover:text-[#B45309] dark:border-[#F59E0B]/25 dark:text-[#FFF7ED]/70 dark:hover:text-[#FDE68A] cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Quote selector">
          {quotes.map((q, i) => {
            const selected = i === safeIdx;
            return (
              <button
                key={q.topic}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Quote ${i + 1}`}
                onClick={() => goTo(i)}
                className={`h-1.5 rounded-full transition-[width,background-color,box-shadow] duration-300 cursor-pointer ${
                  selected
                    ? 'w-5 bg-[#B45309] dark:bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.6)]'
                    : 'w-1.5 bg-[#1C100D]/25 hover:bg-[#B45309]/60 dark:bg-[#FFF7ED]/25 dark:hover:bg-[#FDE68A]/60'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => goTo(safeIdx + 1)}
          aria-label="Next quote"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#B45309]/25 text-[#1C100D]/70 transition-colors hover:border-[#F59E0B] hover:text-[#B45309] dark:border-[#F59E0B]/25 dark:text-[#FFF7ED]/70 dark:hover:text-[#FDE68A] cursor-pointer"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* #39 Export 4:5 PNG Quote Card */}
      <div className="no-print mt-3 flex justify-center" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          data-testid="export-quote-png-btn"
          onClick={() => {
            safeVibrate(8);
            exportQuoteCardPng(active.text, active.topic, indexLabel);
            onNotify?.(
              lang === 'vi'
                ? 'Đã xuất ảnh trích dẫn 4:5 (.png)'
                : 'Exported 4:5 quote card (.png)',
            );
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#B45309]/25 px-3 py-1 font-mono-tabular text-[10px] font-medium text-[#B45309] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B]/12 dark:border-[#F59E0B]/30 dark:text-[#FDE68A]/85 cursor-pointer"
        >
          <ImageDown className="h-3 w-3" aria-hidden="true" />
          <span>{lang === 'vi' ? 'Xuất ảnh 4:5 (.png)' : 'Export 4:5 (.png)'}</span>
        </button>
      </div>
    </SpotlightCard>
  );
}

