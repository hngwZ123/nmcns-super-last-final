import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CONCLUSION_EN, UI_TEXT, type Lang } from '../../i18n/translations';
import type { ConclusionCard, InkLayers, ThemeMode, ZinePage, ZineProfile } from '../../types/zine';
import { getSurfaceForTheme, toggleInkLayer } from '../../utils/zine';
import type { ToastOptions } from '../common/ToastProvider';
import { ContactQrCard } from './ContactQrCard';
import { GratitudeLetter } from './GratitudeLetter';
import { PrintEditionPopover, type PrintEdition } from './PrintEditionPopover';
import { ScrambleText } from './ScrambleText';
import { SpotlightCard } from './SpotlightCard';
import { ZineFooter } from './ZineFooter';

interface ConclusionViewProps {
  lang: Lang;
  profile: ZineProfile;
  cards: ConclusionCard[];
  accentHex: string;
  onAccentTextHex: string;
  themeMode: ThemeMode;
  effectsEnabled?: boolean;
  onOpenProject: (projectId: string) => void;
  onNavigate: (page: ZinePage) => void;
  printPreparing?: boolean;
  onDownloadPdf: (edition: PrintEdition) => void;
  onOpenFeedback?: () => void;
  onOpenFolio3d?: () => void;
  onNotify?: (message: string, options?: ToastOptions) => void;
  onSignatureComplete?: () => void;
}

function FourPointStar({ className, style }: { className?: string; style?: { color?: string } }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path
        d="M12 1 C13 8.2 15.8 11 23 12 C15.8 13 13 15.8 12 23 C11 15.8 8.2 13 1 12 C8.2 11 11 8.2 12 1 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ConclusionView({
  lang,
  profile,
  cards,
  accentHex,
  onAccentTextHex,
  themeMode,
  effectsEnabled = true,
  onOpenProject,
  onNavigate,
  printPreparing = false,
  onDownloadPdf,
  onOpenFeedback,
  onOpenFolio3d,
  onNotify,
  onSignatureComplete,
}: ConclusionViewProps) {
  const [layers, setLayers] = useState<InkLayers>({
    troi: true,
    do: true,
    den: true,
  });

  const isDarkMode = themeMode === 'dark';
  const t = UI_TEXT[lang].conclusion;

  return (
    <div className="scroll-snap-editorial">
      {/* Running Zine Line */}
      <div className="flex items-center justify-between border-b border-[#B45309]/18 px-6 py-3.5 text-[10px] font-mono-tabular font-medium tracking-[0.22em] uppercase text-[#1C100D]/60 dark:border-[#F59E0B]/18 dark:text-[#FFF7ED]/55 sm:px-10">
        <span className="inline-flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
          {t.kicker}
        </span>
        <ScrambleText text="VOL. 03 / 04" />
      </div>

      {/* Title Row */}
      <section className="px-6 pt-10 pb-8 sm:px-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="halation-heading font-serif-accent text-4xl font-bold tracking-[-0.02em] text-[#1C100D] dark:text-[#FFF7ED] sm:text-5xl">
            {t.heading1}{' '}
            <span className="italic" style={{ color: accentHex }}>
              {t.heading2}
            </span>
          </h1>
          <span className="font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.24em] text-[#B45309] dark:text-[#FDE68A]/75">
            {t.noteTag}
          </span>
        </div>
      </section>

      {/* 2x3 Reflection Grid */}
      <section className="px-6 pb-10 sm:px-10">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {cards.map((card) => {
            const tr = lang === 'en' ? CONCLUSION_EN[card.index] : null;
            const theme = getSurfaceForTheme(card.surfaceHex, card.accentHex, themeMode, card.dark);
            return (
              <SpotlightCard
                key={card.id}
                className="obsidian-glass flex flex-col justify-between rounded-xl p-6 transition-transform duration-200 hover:-translate-y-0.5"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: theme.border,
                  color: theme.text,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-current/10 pb-3">
                    <span
                      className="inline-flex items-center gap-2 font-mono-tabular text-[10.5px] font-medium tracking-[0.18em] uppercase"
                      style={{ color: theme.accent }}
                    >
                      <FourPointStar className="h-3 w-3" />
                      {card.index} / {tr ? tr.kicker : card.kicker}
                    </span>
                    <span
                      className="h-1.5 w-1.5 rounded-full opacity-80"
                      style={{ backgroundColor: theme.accent }}
                      aria-hidden="true"
                    />
                  </div>

                  <h2 className="font-serif-accent mt-4 text-xl font-bold leading-snug" style={{ color: theme.text }}>
                    {tr ? tr.title : card.title}
                  </h2>
                  <p className="mt-2.5 text-[13.5px] leading-[1.82]" style={{ color: theme.muted }}>
                    {tr ? tr.body : card.body}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProject(card.targetProjectId)}
                  className="mt-5 inline-flex items-center gap-1 self-start text-xs font-semibold underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75 cursor-pointer"
                  style={{ color: theme.accent }}
                >
                  {t.reread} {card.targetProjectIndex}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* Feature 1: Download Full A4 PDF Portfolio CTA Banner */}
      <section className="no-print px-6 pb-8 sm:px-10">
        <div className="obsidian-glass optics-card flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#F59E0B]/35 p-6 sm:flex-row sm:items-center sm:p-7">
          <h3 className="font-serif-accent text-2xl font-bold text-[#1C100D] dark:text-[#FFF7ED]">
            {t.exportBannerTitle}
          </h3>

          <PrintEditionPopover lang={lang} preparing={printPreparing} onSelectEdition={onDownloadPdf} />
        </div>
      </section>

      {/* Interactive 3-Plate Print Simulator */}
      <section className="border-t border-[#B45309]/18 px-6 py-10 dark:border-[#F59E0B]/18 sm:px-10">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
          <div className="flex justify-center md:col-span-5">
            <div
              data-testid="overprint-canvas"
              className="obsidian-glass relative flex h-[284px] w-[284px] items-center justify-center overflow-hidden rounded-xl p-6 poster-shadow sm:h-[304px] sm:w-[304px]"
            >
              <div
                aria-hidden="true"
                className={`absolute h-36 w-36 rounded-lg bg-[#D97706] transition-[transform,opacity] duration-300 ${
                  layers.troi ? 'opacity-85 -translate-x-10 -translate-y-10 rotate-6 scale-100' : 'opacity-0 scale-90'
                }`}
              />
              <div
                aria-hidden="true"
                className={`absolute h-36 w-36 rounded-full bg-[#B91C1C] transition-[transform,opacity] duration-300 ${
                  layers.do ? 'opacity-85 translate-x-10 translate-y-10 scale-100' : 'opacity-0 scale-90'
                }`}
              />
              <div
                aria-hidden="true"
                className={`absolute h-28 w-44 rounded-sm border transition-[transform,opacity] duration-300 ${
                  isDarkMode ? 'border-[#FDE68A]/55 bg-[#120907]/90' : 'border-[#1C100D]/70 bg-[#1C100D]/90'
                } ${
                  layers.den ? 'opacity-90 translate-x-7 -translate-y-12 -rotate-6 scale-100' : 'opacity-0 scale-90'
                }`}
              />

              <div className="relative z-10 rounded-md border border-[#F59E0B]/45 bg-[#0A0504]/92 px-5 py-3.5 text-center backdrop-blur-sm">
                <p className="font-serif-accent text-2xl font-bold leading-[1.12] tracking-tight text-[#FFF7ED]">
                  {t.plateTitle1}
                  <br />
                  <span className="italic font-semibold text-[#FBBF24]">{t.plateTitle2}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-7">
            <p className="font-mono-tabular text-[10px] font-medium tracking-[0.22em] uppercase text-[#B45309] dark:text-[#FBBF24]">
              {t.plateKicker}
            </p>
            <blockquote className="font-serif-accent mt-3 text-balance text-2xl font-bold leading-snug tracking-tight text-[#1C100D] dark:text-[#FFF7ED] sm:text-[2rem]">
              {t.plateQuote}
            </blockquote>
            <p className="mt-4 text-sm text-[#1C100D]/70 dark:text-[#FFF7ED]/70">
              {t.plateHint}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {(
                [
                  {
                    key: 'troi',
                    label: t.plates.troi,
                    bg: isDarkMode ? 'rgba(245,158,11,0.12)' : '#FEF3C7',
                    activeBg: isDarkMode ? '#F59E0B' : '#B45309',
                    text: isDarkMode ? '#FDE68A' : '#B45309',
                    activeText: isDarkMode ? '#070403' : '#FFF7ED',
                  },
                  {
                    key: 'do',
                    label: t.plates.do,
                    bg: isDarkMode ? 'rgba(225,29,46,0.14)' : '#FEE2E2',
                    activeBg: isDarkMode ? '#E11D2E' : '#B91C1C',
                    text: isDarkMode ? '#FCA5A5' : '#B91C1C',
                    activeText: '#FFF7ED',
                  },
                  {
                    key: 'den',
                    label: t.plates.den,
                    bg: isDarkMode ? 'rgba(255,247,237,0.08)' : '#F5EDE4',
                    activeBg: isDarkMode ? '#FFF7ED' : '#1C100D',
                    text: isDarkMode ? '#FFF7ED' : '#1C100D',
                    activeText: isDarkMode ? '#070403' : '#FFF7ED',
                  },
                ] as const
              ).map((chip) => {
                const isOn = layers[chip.key];
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => setLayers((prev) => toggleInkLayer(prev, chip.key))}
                    className="min-h-[38px] rounded-full border px-5 py-1.5 text-xs font-semibold transition-[background-color,border-color,color] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
                    style={{
                      backgroundColor: isOn ? chip.activeBg : chip.bg,
                      borderColor: chip.activeBg,
                      color: isOn ? chip.activeText : chip.text,
                    }}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <p className="font-serif-accent mt-8 text-right text-xl font-medium italic text-[#1C100D]/70 dark:text-[#FDE68A]/80">
              ( {profile.fullName} )
            </p>
          </div>
        </div>
      </section>

      {/* Course Gratitude Letter with animated ink signature */}
      <section className="px-6 pb-8 sm:px-10">
        <GratitudeLetter
          lang={lang}
          effectsEnabled={effectsEnabled}
          onSignatureComplete={onSignatureComplete}
        />
      </section>

      {/* Quick Contact & Shareable QR Code */}
      <section className="px-6 pb-6 sm:px-10">
        <ContactQrCard
          lang={lang}
          accentHex={accentHex}
          onOpenFeedback={onOpenFeedback}
          onNotify={onNotify}
        />
      </section>

      {/* Subtle Easter Egg trigger to launch the 3D driving portfolio */}
      {onOpenFolio3d && (
        <div className="no-print flex justify-center px-6 pt-1 pb-7 sm:px-10">
          <button
            type="button"
            onClick={onOpenFolio3d}
            data-testid="easter-egg-folio3d-btn"
            className="group inline-flex items-center gap-2 rounded-full border border-[#B45309]/22 bg-transparent px-4 py-1.5 text-[11.5px] font-medium text-[#1C100D]/60 transition-[border-color,color,box-shadow,background-color] duration-250 hover:border-[#F59E0B]/70 hover:bg-[#F59E0B]/10 hover:text-[#B45309] hover:shadow-[0_0_22px_rgba(245,158,11,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] dark:border-[#F59E0B]/20 dark:text-[#FDE68A]/58 dark:hover:border-[#FBBF24]/75 dark:hover:bg-[#F59E0B]/12 dark:hover:text-[#FDE68A] cursor-pointer"
          >
            <span aria-hidden="true" className="text-[12px] opacity-70 transition-opacity duration-200 group-hover:opacity-100">
              ✦
            </span>
            <span>
              {lang === 'vi' ? 'Bản đồ 3D ẩn · Lái xe khám phá' : 'Hidden 3D Map · Drive to explore'}
            </span>
            <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-[9.5px] opacity-75 transition-opacity group-hover:opacity-100">
              Alt + P
            </kbd>
          </button>
        </div>
      )}

      <ZineFooter
        lang={lang}
        studioName={profile.studioName}
        volumeIndex="03"
        nextLabel={UI_TEXT[lang].nav.files}
        nextPage="files"
        accentHex={accentHex}
        onAccentTextHex={onAccentTextHex}
        onNavigate={onNavigate}
        onOpenFeedback={onOpenFeedback}
        onNotify={onNotify}
      />
    </div>
  );
}
