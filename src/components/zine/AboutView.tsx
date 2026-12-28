import { useRef, useState, type PointerEvent } from 'react';
import { Camera, Plus } from 'lucide-react';
import { CLOSER_LOOK_EN, UI_TEXT, type Lang } from '../../i18n/translations';
import type { CloserLookTab, ThemeMode, ZinePage, ZineProfile, ZineProject } from '../../types/zine';
import { safeVibrate } from '../../utils/haptics';
import { getSurfaceForTheme } from '../../utils/zine';
import { RegistrationFrame } from '../common/RegistrationFrame';
import { SafeMedia } from '../common/SafeMedia';
import { ActivityHeatmap } from './ActivityHeatmap';
import { CompetencyRoadmap } from './CompetencyRoadmap';
import { QuoteDeck } from './QuoteDeck';
import { ScrambleText } from './ScrambleText';
import { SpotlightCard } from './SpotlightCard';
import { ZineFooter } from './ZineFooter';

interface AboutViewProps {
  lang: Lang;
  profile: ZineProfile;
  tabs: CloserLookTab[];
  projects: ZineProject[];
  accentHex: string;
  onAccentTextHex: string;
  themeMode: ThemeMode;
  onNavigate: (page: ZinePage) => void;
  onOpenProject: (projectId: string) => void;
  onPortraitClick: () => void;
  onNotify?: (message: string) => void;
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

export function AboutView({
  lang,
  profile,
  tabs,
  projects,
  accentHex,
  onAccentTextHex,
  themeMode,
  onNavigate,
  onOpenProject,
  onPortraitClick,
  onNotify,
}: AboutViewProps) {
  const [activeTabId, setActiveTabId] = useState<CloserLookTab['id']>('hobbies');
  const [loupeActive, setLoupeActive] = useState(false);
  const [loupePos, setLoupePos] = useState({ x: 50, y: 50 });
  const holdTimerRef = useRef<number | null>(null);
  const didHoldRef = useRef(false);
  const photoBoxRef = useRef<HTMLDivElement | null>(null);

  const updateLoupeCoords = (clientX: number, clientY: number) => {
    const el = photoBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setLoupePos({
      x: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)),
    });
  };

  const handleLoupeDown = (e: PointerEvent<HTMLDivElement>) => {
    didHoldRef.current = false;
    updateLoupeCoords(e.clientX, e.clientY);
    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      didHoldRef.current = true;
      setLoupeActive(true);
      safeVibrate(10);
    }, 190);
  };

  const handleLoupeMove = (e: PointerEvent<HTMLDivElement>) => {
    if (loupeActive) updateLoupeCoords(e.clientX, e.clientY);
  };

  const handleLoupeUp = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setLoupeActive(false);
  };

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const isDarkMode = themeMode === 'dark';
  const t = UI_TEXT[lang].about;

  return (
    <div className="scroll-snap-editorial" style={{ ['--accent-ink' as string]: accentHex }}>
      {/* Running Zine Line */}
      <div className="flex items-center justify-between border-b border-[#B45309]/18 px-6 py-3.5 text-[10px] font-mono-tabular font-medium tracking-[0.22em] uppercase text-[#1C100D]/60 dark:border-[#F59E0B]/18 dark:text-[#FFF7ED]/55 sm:px-10">
        <span className="inline-flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
          {t.kicker}
        </span>
        <ScrambleText text="VOL. 01 / 04" />
      </div>

      {/* Masthead */}
      <section className="px-6 pt-10 pb-8 sm:px-10 sm:pt-12">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="hidden flex-col items-start gap-2 md:col-span-3 md:flex">
            <span className="font-mono-tabular text-[9.5px] font-medium tracking-[0.24em] uppercase text-[#1C100D]/55 dark:text-[#FDE68A]/70">
              {t.stamp}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {[2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2].map((w, i) => (
                <span
                  key={i}
                  className="inline-block h-6 rounded-[0.5px]"
                  style={{
                    width: `${w * 2}px`,
                    backgroundColor:
                      i === 4
                        ? accentHex
                        : i === 8
                          ? isDarkMode
                            ? '#E11D2E'
                            : '#B91C1C'
                          : isDarkMode
                            ? 'rgba(255,247,237,0.55)'
                            : 'rgba(28,16,13,0.45)',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="text-center md:col-span-6">
            <h1 className="halation-heading flex flex-wrap items-baseline justify-center gap-x-3 leading-none">
              <span className="font-serif-accent text-[clamp(2.9rem,6.4vw,4.8rem)] font-bold tracking-[-0.02em] text-[#1C100D] dark:text-[#FFF7ED]">
                {t.heading1}
              </span>
              <span
                className="font-serif-accent text-[clamp(3rem,6.6vw,5rem)] font-semibold italic tracking-[-0.015em]"
                style={{ color: accentHex }}
              >
                {t.heading2}
              </span>
            </h1>
          </div>

          <div className="hidden justify-end md:col-span-3 md:flex">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#B45309]/25 dark:border-[#F59E0B]/30">
              <svg viewBox="0 0 100 100" className="h-16 w-16 stamp-spin" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={isDarkMode ? 'rgba(245,158,11,0.45)' : 'rgba(180,83,9,0.4)'}
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />
                <path
                  d="M50 14 C53 38 62 47 86 50 C62 53 53 62 50 86 C47 62 38 53 14 50 C38 47 47 38 50 14 Z"
                  fill={accentHex}
                  opacity="0.9"
                />
                <circle cx="50" cy="50" r="5" fill={onAccentTextHex} />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 3-column editorial profile */}
      <section className="px-6 py-8 sm:px-10 sm:py-10">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="flex justify-center lg:col-span-3 lg:justify-start">
            <RegistrationFrame className="w-full max-w-[254px]">
            <SpotlightCard
              enableTilt
              onClick={() => {
                if (didHoldRef.current) {
                  didHoldRef.current = false;
                  return;
                }
                safeVibrate(8);
                onPortraitClick();
              }}
              ariaLabel={lang === 'vi' ? 'Chụp và phóng to chân dung Nguyễn Tuấn Hưng' : 'Capture and zoom portrait of Nguyễn Tuấn Hưng'}
              className="contain-card group relative w-full max-w-[254px] cursor-pointer rounded-xl border border-[#B45309]/25 bg-[#FFFAF4]/94 p-3.5 pb-4 transition-[border-color,box-shadow] duration-300 hover:border-[#F59E0B]/55 hover:shadow-[0_18px_40px_-14px_rgba(234,88,12,0.34)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] dark:border-[#F59E0B]/25 dark:bg-[#120A07]/90 dark:hover:border-[#F59E0B]/60"
            >
              {/* 35mm Analog Viewfinder Photo Box with #13 Darkroom Loupe Reveal (press & hold) */}
              <div
                ref={photoBoxRef}
                data-cursor="view"
                onPointerDown={handleLoupeDown}
                onPointerMove={handleLoupeMove}
                onPointerUp={handleLoupeUp}
                onPointerCancel={handleLoupeUp}
                onPointerLeave={handleLoupeUp}
                title={lang === 'vi' ? 'Chạm để phóng to · Nhấn giữ để soi phim âm bản' : 'Click to zoom · Hold for darkroom loupe'}
                className="relative aspect-[4/4.6] w-full overflow-hidden rounded-lg border border-[#B45309]/25 bg-[#090504] dark:border-[#F59E0B]/28 select-none"
              >
                <SafeMedia
                  src={profile.photoUrl}
                  alt={profile.fullName}
                  width={254}
                  height={292}
                  aspectClassName="h-full w-full"
                  referrerPolicy="no-referrer"
                  className="h-full w-full origin-[50%_54%] scale-[1.26] object-cover object-[48%_56%] transition-transform duration-500 ease-out group-hover:scale-[1.305]"
                />

                {/* #13 Sepia/Amber Darkroom Loupe layer revealed on press-and-hold */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  style={{
                    opacity: loupeActive ? 1 : 0,
                    clipPath: loupeActive
                      ? `circle(58px at ${loupePos.x}% ${loupePos.y}%)`
                      : `circle(0px at ${loupePos.x}% ${loupePos.y}%)`,
                  }}
                >
                  <SafeMedia
                    src={profile.photoUrl}
                    alt=""
                    width={254}
                    height={292}
                    aspectClassName="h-full w-full"
                    referrerPolicy="no-referrer"
                    className="h-full w-full origin-[50%_54%] scale-[1.34] object-cover object-[48%_56%] sepia contrast-110 brightness-110"
                  />
                  <div className="absolute inset-0 bg-[#F59E0B]/18 mix-blend-color" />
                </div>

                {/* Soft inner radial vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,transparent_48%,rgba(7,4,3,0.52)_100%)]"
                />

                {/* Warm subtle ambient hover tint */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#EA580C]/18 via-transparent to-[#FDE68A]/12 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                {/* 4 L-shaped analog camera viewfinder corner brackets */}
                <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 border-t-[1.5px] border-l-[1.5px] border-[#FDE68A]/70 transition-[top,left,border-color] duration-300 group-hover:top-2 group-hover:left-2 group-hover:border-[#FBBF24]" />
                <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-3.5 w-3.5 border-t-[1.5px] border-r-[1.5px] border-[#FDE68A]/70 transition-[top,right,border-color] duration-300 group-hover:top-2 group-hover:right-2 group-hover:border-[#FBBF24]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b-[1.5px] border-l-[1.5px] border-[#FDE68A]/70 transition-[bottom,left,border-color] duration-300 group-hover:bottom-2 group-hover:left-2 group-hover:border-[#FBBF24]" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b-[1.5px] border-r-[1.5px] border-[#FDE68A]/70 transition-[bottom,right,border-color] duration-300 group-hover:bottom-2 group-hover:right-2 group-hover:border-[#FBBF24]" />

                {/* Optical center reticle micro-ticks (#05) */}
                <span aria-hidden="true" className="optics-reticle-tick pointer-events-none absolute top-1/2 left-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-[#FDE68A]" />
                <span aria-hidden="true" className="optics-reticle-tick pointer-events-none absolute top-1/2 left-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-[#FDE68A]" />

                {/* Fine center shutter reticle on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#FDE68A]/40 bg-[#070403]/80 text-[#FDE68A] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                >
                  <Camera className="h-3.5 w-3.5" />
                </span>
              </div>

              <figcaption className="mt-3.5 flex items-center justify-center gap-2 font-mono-tabular text-[10.5px] tracking-[0.12em] text-[#1C100D]/62 dark:text-[#FFF7ED]/62">
                <span className="font-semibold" style={{ color: accentHex }}>
                  <ScrambleText text="FIG. 01" />
                </span>
                <span>/</span>
                <span className="font-serif-accent text-xs italic font-medium text-[#1C100D] dark:text-[#FFF7ED]">
                  {profile.fullName}
                </span>
              </figcaption>
            </SpotlightCard>
            </RegistrationFrame>
          </div>

          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 font-mono-tabular text-[10.5px] font-medium tracking-[0.2em] uppercase text-[#1C100D]/55 dark:text-[#FFF7ED]/55">
              <span style={{ color: accentHex }}>01</span>
              <span className="text-[#D97706]/60 dark:text-[#F59E0B]/50">/</span>
              {t.aboutMeKicker}
            </p>

            <h2 className="optics-chromatic-hover mt-2.5 font-serif-accent text-3xl font-bold tracking-[-0.02em] text-[#1C100D] dark:text-[#FFF7ED] sm:text-4xl">
              {profile.fullName}
            </h2>

            <p className="drop-cap mt-5 text-[14.5px] leading-[1.82] text-[#1C100D]/80 dark:text-[#FFF7ED]/78">
              {t.bio1}
            </p>
            <p className="mt-3.5 text-[14.5px] leading-[1.82] text-[#1C100D]/80 dark:text-[#FFF7ED]/78">
              {t.bio2}
            </p>

            <dl className="mt-8 grid grid-cols-1 border-t border-[#B45309]/25 text-[13px] dark:border-[#F59E0B]/25 sm:grid-cols-2">
              <div className="border-b border-[#B45309]/15 py-3.5 dark:border-[#FFF7ED]/10 sm:pr-5">
                <dt className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[#B45309] dark:text-[#FBBF24]">
                  {t.mssv}
                </dt>
                <dd className="font-mono-tabular mt-1 font-medium text-[#1C100D] dark:text-[#FFF7ED]">
                  <ScrambleText text={profile.studentId} />
                </dd>
              </div>
              <div className="border-b border-[#B45309]/15 py-3.5 dark:border-[#FFF7ED]/10 sm:border-l sm:border-[#B45309]/15 sm:pl-5 dark:sm:border-[#FFF7ED]/10">
                <dt className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[#B45309] dark:text-[#FBBF24]">
                  {t.majorLabel}
                </dt>
                <dd className="mt-1 font-medium text-[#1C100D] dark:text-[#FFF7ED]">{t.majorValue}</dd>
              </div>
              <div className="border-b border-[#B45309]/15 py-3.5 dark:border-[#FFF7ED]/10 sm:col-span-2">
                <dt className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[#B45309] dark:text-[#FBBF24]">
                  {t.schoolLabel}
                </dt>
                <dd className="mt-1 font-medium text-[#1C100D] dark:text-[#FFF7ED]">{t.schoolValue}</dd>
              </div>
              <div className="border-b border-[#B45309]/15 py-3.5 dark:border-[#FFF7ED]/10 sm:col-span-2">
                <dt className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[#B45309] dark:text-[#FBBF24]">
                  {t.courseLabel}
                </dt>
                <dd className="mt-1 font-medium text-[#1C100D] dark:text-[#FFF7ED]">{t.courseValue}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-3">
            <QuoteDeck lang={lang} onNotify={onNotify} />

            <div className="obsidian-glass rounded-xl p-5">
              <div className="flex items-center justify-between border-b border-[#B45309]/15 pb-3 dark:border-[#F59E0B]/15">
                <p className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.2em] text-[#1C100D]/65 dark:text-[#FFF7ED]/60">
                  {t.factsLabel}
                </p>
                <span className="h-1.5 w-1.5 rounded-full bg-[#E11D2E] dark:bg-[#F59E0B]" aria-hidden="true" />
              </div>

              <ul className="mt-3.5 space-y-3 text-[12.5px]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B45309] dark:bg-[#F59E0B]" aria-hidden="true" />
                  <div>
                    <span className="block font-mono-tabular text-[9.5px] uppercase tracking-[0.16em] text-[#1C100D]/55 dark:text-[#FFF7ED]/50">
                      {t.fact1Label}
                    </span>
                    <span className="font-medium text-[#1C100D] dark:text-[#FFF7ED]">
                      {t.fact1Val}
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B91C1C] dark:bg-[#F87171]" aria-hidden="true" />
                  <div>
                    <span className="block font-mono-tabular text-[9.5px] uppercase tracking-[0.16em] text-[#1C100D]/55 dark:text-[#FFF7ED]/50">
                      {t.fact2Label}
                    </span>
                    <span className="font-medium text-[#1C100D] dark:text-[#FFF7ED]">
                      {t.fact2Val}
                    </span>
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1C100D]/70 dark:bg-[#FFF7ED]/80" aria-hidden="true" />
                  <div>
                    <span className="block font-mono-tabular text-[9.5px] uppercase tracking-[0.16em] text-[#1C100D]/55 dark:text-[#FFF7ED]/50">
                      {t.fact3Label}
                    </span>
                    <span className="font-medium text-[#1C100D] dark:text-[#FFF7ED]">
                      {t.fact3Val}
                    </span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Smoked-Glass Accordion Deck */}
      <section className="px-6 pt-10 pb-10 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B45309]/18 pb-4 dark:border-[#F59E0B]/18">
          <div>
            <p className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.22em] text-[#B45309] dark:text-[#FBBF24]">
              {t.closerKicker}
            </p>
            <h2 className="mt-2 flex items-baseline gap-2.5 leading-none">
              <span className="font-serif-accent text-3xl font-bold tracking-tight text-[#1C100D] dark:text-[#FFF7ED] sm:text-4xl">
                {t.closerHeading1}
              </span>
              <span className="font-serif-accent text-3xl font-semibold italic text-[#B91C1C] dark:text-[#F59E0B] sm:text-[2.45rem]">
                {t.closerHeading2}
              </span>
            </h2>
          </div>

          <span className="font-mono-tabular text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#1C100D]/60 dark:text-[#FDE68A]/75">
            {t.frameLabel} {activeTab.index} / 0{tabs.length}
          </span>
        </div>

        <div
          role="tablist"
          aria-label={`${t.closerHeading1} ${t.closerHeading2}`}
          className="mt-6 flex flex-col gap-0 overflow-hidden rounded-xl border border-[#B45309]/25 bg-[#0E0706]/5 dark:border-[#F59E0B]/25 dark:bg-[#0B0605]/80 md:min-h-[280px] md:flex-row"
        >
          {tabs.map((tab, idx) => {
            const isSelected = tab.id === activeTab.id;
            const tr = lang === 'en' ? CLOSER_LOOK_EN[tab.id] : null;
            const label = tr ? tr.label : tab.label;
            const title = tr ? tr.title : tab.title;
            const body = tr ? tr.body : tab.body;
            const tabTheme = getSurfaceForTheme(
              tab.surfaceHex,
              tab.accentHex,
              themeMode,
              tab.textHex === '#FFFFFF',
            );

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-expanded={isSelected}
                onClick={() => setActiveTabId(tab.id)}
                className={`group relative flex text-left transition-[flex-grow,flex-basis,background-color,border-color,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F59E0B] ${
                  idx > 0 ? 'border-t md:border-t-0 md:border-l' : ''
                } ${
                  isSelected
                    ? 'flex-col justify-between p-6 sm:p-8 md:flex-[3.2]'
                    : 'items-center justify-between px-5 py-4 hover:brightness-110 md:flex-[0.65] md:flex-col md:items-center md:justify-between md:px-2 md:py-6'
                }`}
                style={{
                  backgroundColor: tabTheme.bg,
                  borderColor: isDarkMode ? 'rgba(245,158,11,0.18)' : 'rgba(180,83,9,0.18)',
                  color: tabTheme.text,
                }}
              >
                {isSelected ? (
                  <>
                    <div className="flex w-full items-center justify-between gap-3">
                      <span
                        className="inline-flex items-center gap-2 font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.18em]"
                        style={{ color: tabTheme.accent }}
                      >
                        <FourPointStar className="h-3 w-3" />
                        {tab.index} / {label}
                      </span>
                      <span
                        className="font-mono-tabular hidden text-[10px] tracking-[0.2em] uppercase opacity-45 sm:inline"
                        style={{ color: tabTheme.text }}
                      >
                        {t.openBadge}
                      </span>
                    </div>

                    <div className="relative z-10 mt-6 md:mt-0 md:max-w-[54ch]">
                      <h3
                        className="font-serif-accent text-2xl font-bold leading-snug tracking-tight sm:text-[1.75rem]"
                        style={{ color: tabTheme.text }}
                      >
                        {title}
                      </h3>
                      <p
                        className="mt-3 text-[14px] leading-[1.82]"
                        style={{ color: tabTheme.muted }}
                      >
                        {body}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="font-serif-accent pointer-events-none absolute right-6 bottom-2 select-none text-[5.5rem] font-bold italic leading-none opacity-[0.09] sm:text-[7rem]"
                      style={{ color: tabTheme.accent }}
                    >
                      {tab.index}
                    </span>

                    <div className="relative z-10 mt-6 flex items-center gap-2">
                      <span
                        className="h-[2px] w-10 rounded-full"
                        style={{ backgroundColor: tabTheme.accent }}
                      />
                      <span
                        className="h-[2px] w-2 rounded-full opacity-35"
                        style={{ backgroundColor: tabTheme.text }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3 md:flex-col md:gap-2">
                      <span
                        className="font-mono-tabular text-xs font-semibold tracking-wider"
                        style={{ color: tabTheme.accent }}
                      >
                        {tab.index}
                      </span>
                      <span className="font-sans text-xs font-semibold uppercase tracking-[0.16em] md:hidden">
                        {label}
                      </span>
                    </div>

                    <span
                      className="font-mono-tabular hidden text-[10.5px] font-medium uppercase tracking-[0.22em] transition-opacity duration-200 group-hover:opacity-100 opacity-75 md:block md:[writing-mode:vertical-rl] md:rotate-180"
                      style={{ color: tabTheme.text }}
                    >
                      {label}
                    </span>

                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border transition-transform duration-200 group-hover:rotate-90"
                      style={{
                        borderColor: isDarkMode ? 'rgba(245,158,11,0.32)' : 'rgba(180,83,9,0.28)',
                        color: tabTheme.accent,
                      }}
                      aria-hidden="true"
                    >
                      <Plus className="h-3 w-3" />
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Feature 3: Weekly Digital Competency Roadmap */}
      <CompetencyRoadmap
        lang={lang}
        projects={projects}
        accentHex={accentHex}
        onOpenProject={onOpenProject}
      />

      {/* #26 12-Week Study & Submission Heatmap */}
      <section className="px-6 pb-8 sm:px-10">
        <ActivityHeatmap lang={lang} onOpenProject={onOpenProject} />
      </section>

      <ZineFooter
        lang={lang}
        studioName={profile.studioName}
        volumeIndex="01"
        nextLabel={UI_TEXT[lang].nav.projects}
        nextPage="projects"
        accentHex={accentHex}
        onAccentTextHex={onAccentTextHex}
        onNavigate={onNavigate}
        onNotify={onNotify}
      />
    </div>
  );
}
