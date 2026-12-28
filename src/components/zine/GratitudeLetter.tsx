import { useState } from 'react';
import { Feather } from 'lucide-react';
import { UI_TEXT, type Lang } from '../../i18n/translations';
import { safeVibrate } from '../../utils/haptics';
import { SignatureSvg } from './SignatureSvg';

interface GratitudeLetterProps {
  lang: Lang;
  effectsEnabled?: boolean;
  /** Render flat light parchment style inside A4 PDF export */
  printLight?: boolean;
  /** Triggered when the 6-stroke signature finishes drawing (#11) */
  onSignatureComplete?: () => void;
}

export function GratitudeLetter({
  lang,
  effectsEnabled = true,
  printLight = false,
  onSignatureComplete,
}: GratitudeLetterProps) {
  const t = UI_TEXT[lang].gratitude;
  const [sealedFootnote, setSealedFootnote] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);

  if (printLight) {
    return (
      <article className="print-card mt-3 rounded-sm border border-[#B45309]/35 bg-[#FFFAF4] p-4">
        <div className="flex items-center justify-between border-b border-[#B45309]/25 pb-2">
          <span className="font-mono-tabular text-[9px] font-semibold uppercase tracking-[0.22em] text-[#B45309]">
            {t.kicker}
          </span>
          <Feather className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
        </div>
        <h3 className="mt-2 font-serif-accent text-lg font-bold text-[#1C100D]">{t.title}</h3>
        <div className="mt-1.5 space-y-1.5 text-[10px] leading-[1.6] text-[#1C100D]/85">
          <p>{t.para1}</p>
          <p>{t.para2}</p>
        </div>
        <div className="mt-2.5 flex flex-col items-end">
          <SignatureSvg
            variant="ink"
            immediate
            effectsEnabled={false}
            showReplay={false}
            svgClassName="h-9 w-auto opacity-100"
          />
          <p className="mt-0.5 font-mono-tabular text-[9px] tracking-[0.14em] text-[#78350F]">
            {t.signOff}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      data-testid="gratitude-letter"
      className="print-card relative overflow-hidden rounded-2xl border border-[#B45309]/25 bg-[#FFFAF4]/95 p-6 shadow-[0_18px_46px_-22px_rgba(120,53,15,0.25)] transition-colors duration-200 dark:border-amber-500/20 dark:bg-[#140d09]/85 dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] sm:p-9"
    >
      {/* Subtle amber ambient corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18)_0%,rgba(153,27,27,0.08)_45%,transparent_72%)] dark:opacity-100 opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(217,119,6,0.14)_0%,transparent_70%)]"
      />

      {/* Inner hairline analog letter frame with restrained neon accent + caustic border shimmer (#04) + SSS warmth (#18) */}
      <div className="neon-letter-frame optics-caustic-border optics-sss-letter relative rounded-xl border border-[#B45309]/18 p-6 dark:border-amber-400/20 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#B45309]/18 pb-4 dark:border-amber-500/15">
          <span className="font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#B45309] dark:text-[#FBBF24]">
            {t.kicker}
          </span>
          <Feather className="h-4 w-4 shrink-0 text-[#B45309]/80 dark:text-[#FDE68A]/75" aria-hidden="true" />
        </div>

        <h2 className="mt-5 font-serif-accent text-2xl font-bold tracking-tight text-[#1C100D] dark:text-[#FFF7ED] sm:text-3xl">
          {t.title}
        </h2>

        <div className="mt-4 max-w-[68ch] space-y-4 text-[14.5px] leading-[1.86] text-[#1C100D]/80 dark:text-[#FFF7ED]/78">
          <p className="drop-cap">{t.para1}</p>
          <p>{t.para2}</p>
        </div>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-[#B45309]/14 pt-5 dark:border-amber-500/12">
          {/* #37 Interactive Embossed Wax Seal "NTH · 26" */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              data-testid="wax-seal-btn"
              onClick={() => {
                safeVibrate(12);
                setRippleKey((k) => k + 1);
                setSealedFootnote((v) => !v);
              }}
              aria-pressed={sealedFootnote}
              aria-label={lang === 'vi' ? 'Ấn vào dấu sáp để mở lời nhắn thêm' : 'Press wax seal to reveal footnote'}
              className="no-print relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#FDE68A]/60 bg-[radial-gradient(circle_at_35%_30%,#B91C1C_0%,#7F1D1D_62%,#450A0A_100%)] text-center font-mono-tabular text-[9px] font-bold tracking-[0.14em] text-[#FDE68A] shadow-[0_8px_22px_rgba(127,29,29,0.55),inset_0_2px_4px_rgba(253,230,138,0.3)] transition-transform duration-150 hover:scale-[1.04] active:scale-[0.95] cursor-pointer"
            >
              {rippleKey > 0 && (
                <span
                  key={rippleKey}
                  aria-hidden="true"
                  className="wax-ripple-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#FDE68A]"
                />
              )}
              <span className="leading-tight">
                NTH
                <br />
                26
              </span>
            </button>

            {sealedFootnote && (
              <p
                data-testid="wax-seal-footnote"
                className="max-w-[34ch] font-serif-accent text-xs italic leading-relaxed text-[#78350F] dark:text-[#FDE68A]/88"
              >
                {lang === 'vi'
                  ? '“Cảm ơn thầy cô và bạn đọc đã nán lại đến dòng cuối cùng của quyển hồ sơ nhỏ này.”'
                  : '“Thank you for lingering all the way to the final line of this small course archive.”'}
              </p>
            )}
          </div>

          <div className="flex flex-col items-end gap-1.5 text-right">
            <SignatureSvg
              variant="gold"
              replayLabel={t.replaySignature}
              effectsEnabled={effectsEnabled}
              intensity="letter"
              onComplete={onSignatureComplete}
            />
            <p className="font-mono-tabular text-[11px] font-medium tracking-[0.14em] text-[#78350F] dark:text-[#FDE68A]/85">
              {t.signOff}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

