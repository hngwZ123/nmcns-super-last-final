import { memo, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, Keyboard, Moon, Sun } from 'lucide-react';
import type { AudioControllerState } from '../../hooks/useAmbientSound';
import { AudioControllerPopover } from '../common/AudioControllerPopover';
import { getTimeOfDayGreeting, UI_TEXT, type Lang } from '../../i18n/translations';
import type { ThemeMode, ZineProfile } from '../../types/zine';
import { CoverMetallicAccents } from './CoverMetallicAccents';
import { CoverSignatureBadge } from './CoverSignatureBadge';
import { EmberMouseTrail } from './EmberMouseTrail';
import { HeroAtmosphereCanvas } from './HeroAtmosphereCanvas';
import { MagneticButton } from './MagneticButton';
import { ScrambleText } from './ScrambleText';
import { detectSeasonalWhisper } from '../../utils/seasonal';
import { prefetchFilmReelImages } from '../demo/FilmReelPlates';
import { HeroScriptWordmark } from './HeroScriptWordmark';

const VISITED_KEY = 'portfolio_visited_at';

interface CoverViewProps {
  profile: ZineProfile;
  themeMode: ThemeMode;
  cursorEnabled: boolean;
  effectsEnabled: boolean;
  isSoundEnabled: boolean;
  audioController: AudioControllerState;
  lang: Lang;
  isEntering?: boolean;
  isExiting: boolean;
  isPaused?: boolean;
  perfTier?: 'full' | 'eco';
  onToggleTheme: () => void;
  onToggleCursor: () => void;
  onToggleLang: () => void;
  onOpenShortcuts?: () => void;
  onEnter: () => void;
  onSignatureComplete?: () => void;
}

const FourPointStar = memo(function FourPointStar({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} style={style}>
      <path
        d="M16 1 C17.1 10.6 21.4 14.9 31 16 C21.4 17.1 17.1 21.4 16 31 C14.9 21.4 10.6 17.1 1 16 C10.6 14.9 14.9 10.6 16 1 Z"
        fill="currentColor"
      />
    </svg>
  );
});

interface CoverAmbientStageProps {
  liveEffects: boolean;
  perfTier: 'full' | 'eco';
  seasonalTint: string | null;
}

const CoverAmbientStage = memo(function CoverAmbientStage({
  liveEffects,
  perfTier,
  seasonalTint,
}: CoverAmbientStageProps) {
  return (
    <>
      {/* Single merged static backdrop (photo + crimson/amber radial glows + volumetric core + horizon haze + light leak + grain + vignette) */}
      <img
        src="/assets/cover-backdrop-merged.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full select-none object-cover object-center"
      />

      {/* OffscreenCanvas Worker (DPR = 1, max 30fps): rising flickering ember sparks + bokeh motes */}
      <HeroAtmosphereCanvas
        active={liveEffects}
        perfTier={perfTier}
        seasonalTint={seasonalTint}
      />

      {/* 3D forged-steel/oxidized-copper interlocked chains & faceted obsidian/bronze shards */}
      <CoverMetallicAccents effectsEnabled={liveEffects} perfTier={perfTier} />

      {/* Cover-only Dynamic Ember Mouse Trail (DPR = 1, max 30fps, fine pointer only) */}
      <EmberMouseTrail active={liveEffects && perfTier === 'full'} />
    </>
  );
});

const CoverWordmarkStage = memo(function CoverWordmarkStage({
  liveEffects,
  perfTier,
  subtitleLine1,
  subtitleLine2,
}: {
  liveEffects: boolean;
  perfTier: 'full' | 'eco';
  subtitleLine1: string;
  subtitleLine2: string;
}) {
  return (
    <div
      className="relative w-full max-w-[1180px]"
      style={{
        isolation: 'isolate',
        transform: perfTier === 'full' ? 'translate3d(calc(var(--px, 0) * 8px), calc(var(--py, 0) * 5px), 0)' : 'translate3d(0, 0, 0)',
      }}
    >
      <h1 className="sr-only">Portfolio</h1>

      {/* Static ambient neon halo behind wordmark (no pulsing animation during reveal or idle) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-[6%] -inset-y-[10%] rounded-full bg-[radial-gradient(ellipse_58%_52%_at_46%_50%,rgba(251,191,36,0.36)_0%,rgba(234,88,12,0.28)_34%,rgba(153,27,27,0.2)_56%,transparent_78%)]"
        style={{ opacity: 0.94 }}
      />

      <div className="portfolio-wordmark-shimmer relative mx-auto w-full">
        <HeroScriptWordmark active={liveEffects} />

        {/* #42 Ground-plane wordmark contact shadow + ambient floor reflection (static glow) */}
        <div
          aria-hidden="true"
          className="optics-contact-shadow mx-auto -mt-2 h-6 w-[62%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.62)_0%,rgba(69,10,10,0.22)_45%,transparent_75%)]"
          style={{ animationPlayState: liveEffects ? 'running' : 'paused' }}
        />
        <div
          aria-hidden="true"
          className="wordmark-floor-reflection mx-auto -mt-5 h-10 w-[78%] sm:-mt-6 sm:h-14"
          style={{ opacity: 0.94 }}
        />

        {/* Subtitle kept in its exact original upper-right/lower-right position */}
        <div className="mt-5 flex flex-col items-center gap-1.5 px-2 sm:absolute sm:bottom-[3%] sm:right-[3%] sm:mt-0 sm:w-[48%] sm:items-end sm:gap-1 sm:px-0 md:gap-2">
          <p className="text-center font-sans text-[10px] font-medium uppercase leading-relaxed tracking-[0.16em] text-[#FFF7ED]/94 sm:pr-1 sm:text-right sm:text-[11px] sm:tracking-[0.21em]">
            <span>{subtitleLine1}</span>
            <br />
            <span>{subtitleLine2}</span>
          </p>
        </div>
      </div>
    </div>
  );
});

export const CoverView = memo(function CoverView({
  profile,
  themeMode,
  cursorEnabled,
  effectsEnabled,
  isSoundEnabled,
  audioController,
  lang,
  isEntering = false,
  isExiting,
  isPaused = false,
  perfTier = 'full',
  onToggleTheme,
  onToggleCursor,
  onToggleLang,
  onOpenShortcuts,
  onEnter,
  onSignatureComplete,
}: CoverViewProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const midLayerRef = useRef<HTMLDivElement | null>(null);
  const setDofFocusRef = (mode: 'idle' | 'wordmark' | 'cta') => {
    if (sectionRef.current) {
      sectionRef.current.dataset.dof = mode;
    }
    if (midLayerRef.current) {
      midLayerRef.current.style.opacity = mode === 'cta' ? '0.86' : '1';
    }
  };
  const [isReturning] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return Boolean(window.localStorage.getItem(VISITED_KEY));
    } catch {
      return false;
    }
  });
  const [seasonal] = useState(() => detectSeasonalWhisper());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(VISITED_KEY, String(Date.now()));
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  // Only start prefetching film-reel thumbnails AFTER the opacity-only cover entrance completes
  useEffect(() => {
    if (typeof window === 'undefined' || isEntering) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(() => void prefetchFilmReelImages(3), { timeout: 1200 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(() => void prefetchFilmReelImages(3), 500);
    return () => window.clearTimeout(timer);
  }, [isEntering]);

  const isDark = themeMode === 'dark';
  const liveEffects = effectsEnabled && !isExiting && !isPaused && !isEntering;
  const t = UI_TEXT[lang];
  const greeting = isReturning
    ? lang === 'vi'
      ? 'Chào mừng bạn quay lại ·'
      : 'Welcome back ·'
    : getTimeOfDayGreeting(lang);

  return (
    <section
      ref={sectionRef}
      aria-label="Trang bìa portfolio"
      data-dof="idle"
      className={`no-print fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#060302] text-[#FFF7ED] ${
        isEntering ? 'cover-opacity-in' : ''
      } ${
        isExiting ? '-translate-y-full transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]' : 'translate-y-0'
      }`}
      style={{
        isolation: 'isolate',
        contain: 'layout paint',
        visibility: isPaused ? 'hidden' : 'visible',
        ...(isExiting || isPaused || !liveEffects ? ({ '--px': '0', '--py': '0' } as CSSProperties) : {}),
      }}
    >
      {/* Isolated memoized background, volumetric rays, particles, crystals, chains & trail */}
      <CoverAmbientStage
        liveEffects={liveEffects}
        perfTier={perfTier}
        seasonalTint={seasonal ? seasonal.tint : null}
      />

      {/* Top Header */}
      <header className="relative z-30 flex items-center justify-between gap-2 px-4 py-5 font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFF7ED]/88 sm:px-10 sm:py-6 sm:text-[11px] sm:tracking-[0.22em]" style={{ isolation: 'isolate', paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}>
        <div className="flex shrink-0 items-center gap-2">
          <FourPointStar className="h-3 w-3 shrink-0 text-[#F59E0B]" />
          <span className="whitespace-nowrap">{t.cover.topLeft}</span>
        </div>

        <div className="hidden whitespace-nowrap text-center md:block">
          <span className="text-[#FFF7ED]">{t.cover.topCenterName}</span>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2.5">
          <span className="hidden whitespace-nowrap text-[#FFF7ED]/88 sm:inline">{t.cover.topRight}</span>
          <span className="hidden h-3 w-px bg-[#F59E0B]/30 sm:inline-block" aria-hidden="true" />
          {onOpenShortcuts && (
            <button
              type="button"
              onClick={onOpenShortcuts}
              aria-label={lang === 'vi' ? 'Mở bảng phím tắt (?)' : 'Open keyboard shortcuts (?)'}
              title={lang === 'vi' ? 'Phím tắt (?)' : 'Shortcuts (?)'}
              data-testid="fire-shortcuts-trigger"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-black/55 text-[#FDE68A] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B]/20 hover:text-[#FFF7ED] cursor-pointer"
            >
              <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.controls.langLabel}
            className="inline-flex h-8 items-center rounded-full border border-[#F59E0B]/35 bg-black/55 px-2.5 font-mono-tabular text-[10px] font-bold tracking-wider text-[#FFF7ED] transition-colors hover:border-[#F59E0B] cursor-pointer"
          >
            <span className={lang === 'vi' ? 'text-[#FBBF24]' : 'opacity-45'}>VI</span>
            <span className="mx-1 opacity-40">|</span>
            <span className={lang === 'en' ? 'text-[#FBBF24]' : 'opacity-45'}>EN</span>
          </button>
          <AudioControllerPopover
            controller={audioController}
            lang={lang}
            buttonAriaLabel={isSoundEnabled ? t.controls.soundOn : t.controls.soundOff}
            buttonTitle={isSoundEnabled ? t.controls.soundOn : t.controls.soundOff}
            buttonClassName={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              isSoundEnabled
                ? 'border-[#F59E0B]/55 bg-[#F59E0B]/15 text-[#FBBF24] hover:bg-[#F59E0B]/25'
                : 'border-white/20 bg-black/55 text-white/45 hover:border-[#F59E0B]/40 hover:text-white'
            }`}
          />
          <button
            type="button"
            onClick={onToggleCursor}
            aria-label={cursorEnabled ? t.controls.toggleCursorOn : t.controls.toggleCursorOff}
            aria-pressed={cursorEnabled}
            title={cursorEnabled ? t.controls.toggleCursorOn : t.controls.toggleCursorOff}
            className={`hidden h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] [@media(hover:hover)_and_(pointer:fine)]:inline-flex ${
              cursorEnabled
                ? 'border-[#F59E0B]/55 bg-[#F59E0B]/15 text-[#FDE68A] hover:bg-[#F59E0B]/25'
                : 'border-white/20 bg-black/55 text-white/45 hover:border-[#F59E0B]/40 hover:text-white'
            }`}
          >
            <FourPointStar className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.controls.toggleThemeLight : t.controls.toggleThemeDark}
            aria-pressed={isDark}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-black/55 text-[#FDE68A] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#070403] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      {/* Centerpiece: Cream-gold calligraphic "Portfolio" wordmark (above HeroAtmosphereCanvas z-[22]) */}
      <div
        ref={midLayerRef}
        data-dof-layer="mid"
        className="dof-layer relative z-[24] flex flex-1 flex-col items-center justify-center px-3 sm:px-8"
        onMouseEnter={() => setDofFocusRef('wordmark')}
        onMouseLeave={() => setDofFocusRef('idle')}
        style={{
          isolation: 'isolate',
          opacity: 1,
        }}
      >
        <CoverWordmarkStage
          liveEffects={liveEffects}
          perfTier={perfTier}
          subtitleLine1={t.cover.subtitleLine1}
          subtitleLine2={t.cover.subtitleLine2}
        />
      </div>

      {/* Solid translucent dark glass footer bar (overflow visible so hover signature glow is unclipped) */}
      <footer
        data-dof-layer="near"
        onMouseEnter={() => setDofFocusRef('cta')}
        onMouseLeave={() => setDofFocusRef('idle')}
        onFocusCapture={() => setDofFocusRef('cta')}
        onBlurCapture={() => setDofFocusRef('idle')}
        className="dof-layer relative z-30 overflow-visible border-t border-[#F59E0B]/22 bg-[#0b0705]/94 px-6 py-5 sm:px-10 sm:py-6"
        style={{ isolation: 'isolate', contain: 'layout', paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        {/* #15 Synchronized Bounce-Light Pool gliding softly along the Hero bottom bar seam (pause & fade, zero remount) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-px left-1/2 h-[2px] w-[52%] -translate-x-1/2 transition-opacity duration-300 ease-out"
          style={{ opacity: liveEffects ? 1 : 0 }}
        >
          <div
            className="optics-bounce-seam h-full w-full"
            style={{ animationPlayState: liveEffects ? 'running' : 'paused' }}
          />
        </div>
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-5 overflow-visible md:grid-cols-12">
          {/* Left: Portrait + Greeting + Name (morphs to animated signature on hover) + MSSV */}
          <div className="order-2 flex flex-col items-center overflow-visible text-center md:order-1 md:col-span-5 md:flex-row md:items-center md:gap-4 md:text-left">
            <div className="relative mb-2 h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#F59E0B]/60 bg-[#0B0605] shadow-[0_0_24px_rgba(234,88,12,0.4)] md:mb-0 sm:h-16 sm:w-16">
              <img
                src={profile.photoUrl}
                alt={profile.fullName}
                width={64}
                height={64}
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="h-full w-full scale-[1.22] object-cover object-[48%_48%]"
              />
            </div>
            <div className="overflow-visible">
              <p className="text-[11px] font-medium tracking-wider text-[#FFF7ED]/72">
                {greeting}
              </p>
              <CoverSignatureBadge
                fullName={profile.fullName}
                effectsEnabled={effectsEnabled}
                onSignatureComplete={onSignatureComplete}
              />
              <p className="mt-0.5 whitespace-nowrap font-mono-tabular text-[11px] font-medium tracking-[0.14em] text-[#FBBF24]/92">
                <ScrambleText text={`MSSV ${profile.studentId} · ULIS-VNU`} />
              </p>
            </div>
          </div>

          {/* Center: Welcome line */}
          <div className="order-1 text-center md:order-2 md:col-span-4">
            <p className="text-xs font-medium tracking-wide text-[#FFF7ED]/85 sm:text-sm">
              {t.cover.welcomePrefix}{' '}
              <span className="font-serif-accent italic text-[#FBBF24]">
                {t.cover.welcomeHighlight}
              </span>
              {t.cover.welcomeSuffix ? ` ${t.cover.welcomeSuffix}` : ''}
            </p>
            {seasonal && (
              <p
                className="mt-1 font-mono-tabular text-[10px] tracking-[0.12em] text-[#FDE68A]/70 transition-opacity duration-300 ease-out"
                style={{ opacity: effectsEnabled ? 1 : 0 }}
                aria-hidden={!effectsEnabled}
              >
                {seasonal.label[lang]}
              </p>
            )}
          </div>

          {/* Right: Primary glowing burnt-amber/crimson CTA */}
          <div className="order-3 flex justify-center md:col-span-3 md:justify-end">
            <MagneticButton strength={7}>
              <button
                type="button"
                onClick={onEnter}
                className="anamorphic-cta cover-btn-sweep group inline-flex min-h-[46px] items-center gap-2.5 whitespace-nowrap rounded-full border border-[#FDE68A]/55 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF7ED] shadow-[0_0_26px_rgba(234,88,12,0.46)] transition-[transform,opacity] duration-200 hover:-translate-y-0.5 hover:border-[#FFF7ED] hover:shadow-[0_0_40px_rgba(245,158,11,0.72)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070403]"
              >
                <span>{t.cover.enterBtn}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </MagneticButton>
          </div>
        </div>
      </footer>
    </section>
  );
});
