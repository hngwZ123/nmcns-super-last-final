import { memo, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowRight, Flame, Keyboard, Moon, Sun } from 'lucide-react';
import type { AudioControllerState } from '../../hooks/useAmbientSound';
import { AudioControllerPopover } from '../common/AudioControllerPopover';
import { getTimeOfDayGreeting, UI_TEXT, type Lang } from '../../i18n/translations';
import type { ThemeMode, ZineProfile } from '../../types/zine';
import heroBg from '../../assets/images/obsidian_amber_hero_bg_1798224110557.jpg';
import { CoverMetallicAccents } from './CoverMetallicAccents';
import { EmberMouseTrail } from './EmberMouseTrail';
import { HeroAtmosphereCanvas } from './HeroAtmosphereCanvas';
import { MagneticButton } from './MagneticButton';
import { ScrambleText } from './ScrambleText';
import { HeroOpticsOverlays } from '../../optics/OpticsBackdropLayers';
import {
  SweepFinalODiagonal,
  SweepFirstORim,
  SweepLowerLeadArc,
  SweepPBowlInner,
  SweepSecondORim,
  SweepTCrossbarSlash,
  WordmarkLightSweepDefs,
} from '../../optics/WordmarkLightSweeps';
import { SignatureSvg } from './SignatureSvg';
import { detectSeasonalWhisper } from '../../utils/seasonal';

const VISITED_KEY = 'portfolio_visited_at';

interface CoverViewProps {
  profile: ZineProfile;
  themeMode: ThemeMode;
  cursorEnabled: boolean;
  effectsEnabled: boolean;
  isSoundEnabled: boolean;
  audioController: AudioControllerState;
  lang: Lang;
  isExiting: boolean;
  isPaused?: boolean;
  perfTier?: 'full' | 'eco';
  onToggleTheme: () => void;
  onToggleCursor: () => void;
  onToggleEffects: () => void;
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

/**
 * Ethereal amber optical refraction / soft curved starburst (no thick wheel hub or solid black bullseye).
 */
const HeroRefractionStarburst = memo(function HeroRefractionStarburst({ animate }: { animate: boolean }) {
  return (
    <g>
      <defs>
        <radialGradient id="heroIrisGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.92" />
          <stop offset="18%" stopColor="#FDE68A" stopOpacity="0.62" />
          <stop offset="48%" stopColor="#F59E0B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="heroRayFade" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFBEB" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="heroRayFadeH" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFBEB" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft warm lens flare halo */}
      <circle cx="0" cy="0" r="34" fill="url(#heroIrisGlow)" />

      {/* Ultra-thin vertical/horizontal refraction hairlines */}
      <line x1="0" y1="-58" x2="0" y2="58" stroke="url(#heroRayFade)" strokeWidth="1.05" opacity="0.72" />
      <line x1="-39" y1="0" x2="39" y2="0" stroke="url(#heroRayFadeH)" strokeWidth="1.05" opacity="0.68" />

      {/* Slowly breathing curved optical starburst */}
      <g className={animate ? 'hero-aperture-spin' : ''}>
        {/* Primary curved 4-point warm flare */}
        <path
          d="M 0 -42 C 2.2 -12, 10 -3, 30 0 C 10 3, 2.2 12, 0 42 C -2.2 12, -10 3, -30 0 C -10 -3, -2.2 -12, 0 -42 Z"
          fill="rgba(253,230,138,0.28)"
          stroke="#FFF7ED"
          strokeWidth="0.9"
          strokeOpacity="0.75"
        />
        {/* Secondary diagonal soft refraction rays */}
        <path
          d="M -22 -28 C -4 -6, -4 -4, 0 0 C 4 -4, 4 -6, 22 -28 M -22 28 C -4 6, -4 4, 0 0 C 4 4, 4 6, 22 28"
          fill="none"
          stroke="rgba(251,191,36,0.55)"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        {/* Delicate concentric elliptical glass sheen */}
        <ellipse cx="0" cy="0" rx="18" ry="26" fill="none" stroke="rgba(253,230,138,0.3)" strokeWidth="0.8" />
        {/* Tiny incandescent pinpoint center */}
        <circle cx="0" cy="0" r="3.1" fill="#FFFBEB" opacity="0.98" />
      </g>
    </g>
  );
});

export function CoverView({
  profile,
  themeMode,
  cursorEnabled,
  effectsEnabled,
  isSoundEnabled,
  audioController,
  lang,
  isExiting,
  isPaused = false,
  perfTier = 'full',
  onToggleTheme,
  onToggleCursor,
  onToggleEffects,
  onToggleLang,
  onOpenShortcuts,
  onEnter,
  onSignatureComplete,
}: CoverViewProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const boundsRef = useRef({ left: 0, top: 0, width: 1, height: 1 });
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const [dofFocus, setDofFocus] = useState<'idle' | 'wordmark' | 'cta'>('idle');
  // Bottom-left name hover-morph signature state
  const [sigHovered, setSigHovered] = useState(false);
  const [sigFocusVisible, setSigFocusVisible] = useState(false);
  const [sigPlayKey, setSigPlayKey] = useState(0);
  const sigActive = sigHovered || sigFocusVisible;
  const [isReturning] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return Boolean(window.localStorage.getItem(VISITED_KEY));
    } catch {
      return false;
    }
  });
  const seasonal = detectSeasonalWhisper();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(VISITED_KEY, String(Date.now()));
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const isDark = themeMode === 'dark';
  const liveEffects = effectsEnabled && !isExiting && !isPaused;
  const t = UI_TEXT[lang];
  const greeting = isReturning
    ? lang === 'vi'
      ? 'Chào mừng bạn quay lại ·'
      : 'Welcome back ·'
    : getTimeOfDayGreeting(lang);

  // Cache section bounds via ResizeObserver (zero getBoundingClientRect in pointermove/rAF)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;

    const updateBounds = () => {
      const r = el.getBoundingClientRect();
      boundsRef.current = {
        left: r.left,
        top: r.top,
        width: Math.max(1, r.width),
        height: Math.max(1, r.height),
      };
    };

    updateBounds();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateBounds) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateBounds, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateBounds);
    };
  }, []);

  const scheduleParallaxTick = () => {
    if (rafRef.current !== null || !liveEffects) return;
    const tick = () => {
      const el = sectionRef.current;
      const cx = currentRef.current.x;
      const cy = currentRef.current.y;
      const tx = targetRef.current.x;
      const ty = targetRef.current.y;
      const nx = cx + (tx - cx) * 0.085;
      const ny = cy + (ty - cy) * 0.085;
      currentRef.current = { x: nx, y: ny };

      // Update CSS variables directly — ZERO React re-renders during parallax!
      if (el) {
        el.style.setProperty('--px', nx.toFixed(4));
        el.style.setProperty('--py', ny.toFixed(4));
      }

      if (Math.abs(nx - tx) > 0.001 || Math.abs(ny - ty) > 0.001) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!liveEffects) {
      targetRef.current = { x: 0, y: 0 };
      currentRef.current = { x: 0, y: 0 };
      el?.style.setProperty('--px', '0');
      el?.style.setProperty('--py', '0');
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [liveEffects]);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!liveEffects) return;
    const b = boundsRef.current;
    const nx = ((e.clientX - b.left) / b.width - 0.5) * 2;
    const ny = ((e.clientY - b.top) / b.height - 0.5) * 2;
    targetRef.current = { x: nx, y: ny };
    scheduleParallaxTick();
  };

  const handlePointerLeave = () => {
    if (!liveEffects) return;
    targetRef.current = { x: 0, y: 0 };
    scheduleParallaxTick();
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Trang bìa portfolio"
      data-dof={dofFocus}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`no-print fixed inset-0 z-50 flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#060302] text-[#FFF7ED] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        isExiting ? '-translate-y-full' : 'translate-y-0'
      }`}
      style={{
        '--px': '0',
        '--py': '0',
        contain: 'layout paint',
        visibility: isPaused ? 'hidden' : 'visible',
      } as CSSProperties}
    >
      {/* Background: Deep smoky obsidian-black illuminated by rich crimson-amber fiery haze */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 overflow-hidden will-change-transform"
        style={{
          transform: 'translate3d(calc(var(--px, 0) * -11px), calc(var(--py, 0) * -8px), 0)',
        }}
      >
        <img
          src={heroBg}
          alt=""
          decoding="async"
          fetchPriority="high"
          className={`${liveEffects ? 'fire-bg-breathe' : ''} h-full w-full object-cover object-center opacity-90`}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_24%_52%,rgba(234,88,12,0.26)_0%,rgba(153,27,27,0.18)_34%,rgba(8,4,3,0.72)_72%,rgba(5,2,2,0.92)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_38%,rgba(245,158,11,0.2)_0%,rgba(185,28,28,0.14)_36%,transparent_66%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060302]/72 via-transparent to-[#060302]/96" />
      </div>

      {/* Multi-layered volumetric light cones + zero-blur angled god-rays (#10) */}
      <div
        aria-hidden="true"
        data-dof-layer="far"
        className="dof-layer pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
        style={{
          transform: 'translate3d(calc(var(--px, 0) * -5px), calc(var(--py, 0) * -4px), 0)',
          opacity: dofFocus === 'cta' ? 0.78 : dofFocus === 'wordmark' ? 0.88 : 1,
        }}
      >
        <div className={`${liveEffects ? 'volumetric-cone-breathe' : ''} volumetric-core`} />
        <div className={`${liveEffects ? 'volumetric-beam-sway' : ''} volumetric-cone-left`} />
        <div className={`${liveEffects ? 'volumetric-beam-sway-rev' : ''} volumetric-cone-right`} />
        <div className="volumetric-horizon-haze" />
        {liveEffects && (
          <>
            <div className="god-ray god-ray-1" />
            <div className="god-ray god-ray-2" />
            <div className="god-ray god-ray-3" />
          </>
        )}
      </div>

      {/* Soft anamorphic lens vignette (static film grain is already tiled via #app-shell.film-grain PNG) */}
      <div aria-hidden="true" className="anamorphic-vignette pointer-events-none absolute inset-0 z-[28]" />

      {/* Background Depth Layer: Rich fiery glowing wisps (pure radial gradients — lush neon atmosphere, zero CSS blur thrash) */}
      {liveEffects && (
        <div
          aria-hidden="true"
          data-dof-layer="far"
          className="dof-layer pointer-events-none absolute inset-0 overflow-hidden"
          style={{ opacity: dofFocus === 'cta' ? 0.78 : 1 }}
        >
          <div
            className="fire-wisp -left-24 -bottom-10 h-[82%] w-[480px] rounded-full bg-[radial-gradient(ellipse_at_35%_68%,rgba(234,88,12,0.46)_0%,rgba(153,27,27,0.32)_36%,rgba(245,158,11,0.14)_58%,transparent_76%)]"
            style={{ '--wisp-dur': '9.2s', '--wisp-opacity': 0.85 } as CSSProperties}
          />
          <div
            className="fire-wisp -right-24 -bottom-10 h-[80%] w-[480px] rounded-full bg-[radial-gradient(ellipse_at_65%_68%,rgba(234,88,12,0.44)_0%,rgba(127,29,29,0.3)_36%,rgba(253,230,138,0.12)_58%,transparent_76%)]"
            style={{ '--wisp-dur': '10.6s', '--wisp-delay': '1.4s', '--wisp-opacity': 0.8 } as CSSProperties}
          />
          <div
            className="fire-wisp left-[8%] bottom-[2%] h-[52%] w-[380px] rounded-full bg-[radial-gradient(ellipse_at_50%_70%,rgba(245,158,11,0.3)_0%,rgba(194,65,12,0.22)_42%,transparent_76%)]"
            style={{ '--wisp-dur': '8.4s', '--wisp-delay': '2.2s', '--wisp-opacity': 0.74 } as CSSProperties}
          />
          <div
            className="fire-wisp left-[18%] bottom-[8%] h-64 w-[520px] rounded-full bg-[radial-gradient(ellipse_at_50%_75%,rgba(234,88,12,0.36)_0%,rgba(153,27,27,0.22)_46%,transparent_74%)]"
            style={{ '--wisp-dur': '11.4s', '--wisp-delay': '0.8s', '--wisp-opacity': 0.74 } as CSSProperties}
          />
          <div
            className="fire-wisp right-[10%] top-[10%] h-60 w-[460px] rounded-full bg-[radial-gradient(ellipse_at_50%_50%,rgba(245,158,11,0.28)_0%,rgba(185,28,28,0.16)_46%,transparent_74%)]"
            style={{ '--wisp-dur': '12.2s', '--wisp-delay': '2.1s', '--wisp-opacity': 0.68 } as CSSProperties}
          />
        </div>
      )}

      {/* 60fps OffscreenCanvas Worker: rising flickering ember sparks + foreground bokeh dust motes */}
      <HeroAtmosphereCanvas
        active={liveEffects}
        perfTier={perfTier}
        seasonalTint={liveEffects && seasonal ? seasonal.tint : null}
      />

      {/* 3D forged-steel/oxidized-copper interlocked chains & faceted obsidian/bronze shards */}
      <CoverMetallicAccents effectsEnabled={liveEffects} perfTier={perfTier} />

      {/* Top Header */}
      <header className="relative z-30 flex items-center justify-between gap-2 px-4 py-5 font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFF7ED]/88 sm:px-10 sm:py-6 sm:text-[11px] sm:tracking-[0.22em]" style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}>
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
            onClick={onToggleEffects}
            aria-label={t.controls.toggleEffectsAria}
            aria-pressed={effectsEnabled}
            title={effectsEnabled ? t.controls.effectsOn : t.controls.effectsOff}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              effectsEnabled
                ? 'border-[#F59E0B]/55 bg-[#F59E0B]/15 text-[#FBBF24] hover:bg-[#F59E0B]/25'
                : 'border-white/20 bg-black/55 text-white/40 hover:border-[#F59E0B]/40 hover:text-white'
            }`}
          >
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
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

      {/* Centerpiece: Exact staggered asymmetric Y2K experimental "Portfolio" composition */}
      <div
        data-dof-layer="mid"
        className="dof-layer relative z-20 flex flex-1 flex-col items-center justify-center px-3 sm:px-8"
        onMouseEnter={() => setDofFocus('wordmark')}
        onMouseLeave={() => setDofFocus('idle')}
        style={{
          opacity: dofFocus === 'cta' ? 0.86 : 1,
          transform: dofFocus === 'cta' ? 'scale(0.992)' : dofFocus === 'wordmark' ? 'scale(1.008)' : 'scale(1)',
        }}
      >
        <div
          className="relative w-full max-w-[1180px] will-change-transform"
          style={{
            transform: perfTier === 'full' ? 'translate3d(calc(var(--px, 0) * 10px), calc(var(--py, 0) * 7px), 0)' : undefined,
          }}
        >
          <h1 className="sr-only">Portfolio</h1>

          {/* Breathing ambient neon halo behind wordmark (#17 convection hearth-light pulse 0.88-1.00) */}
          <div
            aria-hidden="true"
            className={`${liveEffects ? 'optics-hearth-pulse' : ''} pointer-events-none absolute -inset-x-[4%] -inset-y-[6%] rounded-full bg-[radial-gradient(ellipse_56%_50%_at_44%_50%,rgba(251,191,36,0.32)_0%,rgba(234,88,12,0.24)_36%,rgba(153,27,27,0.16)_58%,transparent_78%)]`}
          />

          <div className="portfolio-wordmark-shimmer cover-rise relative mx-auto w-full will-change-[transform,opacity]">
            <svg
              viewBox="0 0 1200 470"
              className="block h-auto w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <WordmarkLightSweepDefs />
                {/* Cleaner, brighter crystal-ivory gradient matching the original wordmark */}
                <linearGradient id="ivoryAmberFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="56%" stopColor="#FFF7ED" />
                  <stop offset="86%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>

                <linearGradient id="pLoopStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
                  <stop offset="30%" stopColor="#FFFFFF" />
                  <stop offset="72%" stopColor="#FFF7ED" />
                  <stop offset="100%" stopColor="#FDE68A" />
                </linearGradient>

                <linearGradient id="heroSlashGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#DC2626" stopOpacity="0" />
                  <stop offset="18%" stopColor="#FDE68A" stopOpacity="0.78" />
                  <stop offset="44%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="76%" stopColor="#FFF7ED" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="heroLeadLine" x1="0%" y1="0%" x2="100%" y2="20%">
                  <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.82" />
                  <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </linearGradient>

                {/* Ultra-subtle static film grain inside solid P (no live feTurbulence) */}
                <pattern id="heroStaticGrain" width="128" height="128" patternUnits="userSpaceOnUse">
                  <image href="/assets/film-grain-128.png" x="0" y="0" width="128" height="128" opacity="0.09" />
                </pattern>

                {/* Static neon amber-crimson bloom for solid letters */}
                <filter id="amberBloom" x="-34%" y="-34%" width="168%" height="168%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="3.4" result="blur1" />
                  <feColorMatrix
                    in="blur1"
                    type="matrix"
                    values="1 0 0 0 0.98  0 0.72 0 0 0.36  0 0 0.28 0 0.08  0 0 0 0.92 0"
                    result="amberGlow"
                  />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur2" />
                  <feColorMatrix
                    in="blur2"
                    type="matrix"
                    values="1 0 0 0 0.92  0 0.34 0 0 0.08  0 0 0.12 0 0.02  0 0 0 0.74 0"
                    result="crimsonGlow"
                  />
                  <feMerge>
                    <feMergeNode in="crimsonGlow" />
                    <feMergeNode in="amberGlow" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Static CineStill 800T crimson-amber neon bloom for wireframes */}
                <filter id="wireNeonBloom" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="wTight" />
                  <feColorMatrix
                    in="wTight"
                    type="matrix"
                    values="1 0 0 0 1  0 0.7 0 0 0.3  0 0 0.2 0 0.05  0 0 0 0.96 0"
                    result="wAmber"
                  />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="wWide" />
                  <feColorMatrix
                    in="wWide"
                    type="matrix"
                    values="1 0 0 0 0.96  0 0.28 0 0 0.06  0 0 0.14 0 0.02  0 0 0 0.88 0"
                    result="wCrimson"
                  />
                  <feMerge>
                    <feMergeNode in="wCrimson" />
                    <feMergeNode in="wAmber" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Blazing crimson tally-light neon halo for REC dot */}
                <filter id="recNeonBloom" x="-120%" y="-120%" width="340%" height="340%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="rCore" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="9.5" result="rWide" />
                  <feColorMatrix
                    in="rWide"
                    type="matrix"
                    values="1 0 0 0 0.95  0 0.14 0 0 0.06  0 0 0.14 0 0.06  0 0 0 1 0"
                    result="rCrimson"
                  />
                  <feMerge>
                    <feMergeNode in="rCrimson" />
                    <feMergeNode in="rCore" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Selective horizontal motion blur for left curve / tail of P */}
                <filter id="motionBlurLeft" x="-40%" y="-30%" width="180%" height="160%">
                  <feGaussianBlur stdDeviation="14 2.6" />
                </filter>

                <radialGradient id="firePoolP" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#EA580C" stopOpacity="0.48" />
                  <stop offset="52%" stopColor="#991B1B" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#070403" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="firePoolCenter" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
                  <stop offset="55%" stopColor="#C2410C" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#070403" stopOpacity="0" />
                </radialGradient>

                <mask id="heroFinalOCutMask">
                  <rect x="-120" y="-120" width="240" height="240" fill="white" />
                  <polygon points="-74,40 72,-80 76,-76 -70,44" fill="black" />
                </mask>
              </defs>

              {/* Atmospheric rim-light fire pools casting warm neon glow onto letter edges */}
              <ellipse cx="320" cy="222" rx="280" ry="155" fill="url(#firePoolP)" />
              <ellipse cx="640" cy="252" rx="255" ry="145" fill="url(#firePoolCenter)" />
              <ellipse cx="960" cy="204" rx="210" ry="125" fill="url(#firePoolCenter)" />

              {/* 1. SOLID CAPITAL "P" — iconic motion-blurred trail, crystal-ivory neon fill & traveling arc glint */}
              <g transform="translate(285, 220) skewX(-10) translate(-285, -220)">
                <g filter="url(#motionBlurLeft)" opacity="0.72">
                  <path
                    d="M 284 128 C 246 208, 200 302, 140 358 C 112 384, 74 380, 70 350"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="26"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 108 184 C 164 78, 326 44, 504 82 C 562 96, 558 176, 466 218"
                    fill="none"
                    stroke="#EA580C"
                    strokeWidth="22"
                    strokeLinecap="round"
                  />
                </g>

                {/* Double-exposure ghost outline — smooth closed upper-left arch */}
                <g transform="translate(5.5, 4.5)" opacity="0.18" fill="none" stroke="#F59E0B" strokeWidth="1.2">
                  <path d="M 118 202 C 138 92, 276 38, 444 58 C 562 74, 594 134, 536 192 C 488 240, 372 252, 274 240 C 334 236, 440 224, 484 182 C 522 146, 502 104, 412 88 C 292 68, 178 108, 134 202 Q 126 210 118 202 Z" />
                  <path d="M 314 96 C 288 176, 250 274, 198 338 C 164 380, 112 394, 92 368 C 78 348, 96 322, 120 328 C 140 332, 146 352, 132 362 C 152 370, 182 346, 210 302 C 254 232, 282 162, 306 94 Z" />
                </g>

                {/* Bright crystal-ivory → amber solid shapes with neon bloom (smooth closed P arch) */}
                <g filter="url(#amberBloom)">
                  <path
                    d="M 118 202 C 138 92, 276 38, 444 58 C 562 74, 594 134, 536 192 C 488 240, 372 252, 274 240 C 334 236, 440 224, 484 182 C 522 146, 502 104, 412 88 C 292 68, 178 108, 134 202 Q 126 210 118 202 Z"
                    fill="url(#ivoryAmberFill)"
                  />
                  <path
                    d="M 314 96 C 288 176, 250 274, 198 338 C 164 380, 112 394, 92 368 C 78 348, 96 322, 120 328 C 140 332, 146 352, 132 362 C 152 370, 182 346, 210 302 C 254 232, 282 162, 306 94 Z"
                    fill="url(#ivoryAmberFill)"
                  />
                </g>

                {/* Whisper-light static film grain texture */}
                <path
                  d="M 118 202 C 138 92, 276 38, 444 58 C 562 74, 594 134, 536 192 C 488 240, 372 252, 274 240 C 334 236, 440 224, 484 182 C 522 146, 502 104, 412 88 C 292 68, 178 108, 134 202 Q 126 210 118 202 Z"
                  fill="url(#heroStaticGrain)"
                />
                <path
                  d="M 314 96 C 288 176, 250 274, 198 338 C 164 380, 112 394, 92 368 C 78 348, 96 322, 120 328 C 140 332, 146 352, 132 362 C 152 370, 182 346, 210 302 C 254 232, 282 162, 306 94 Z"
                  fill="url(#heroStaticGrain)"
                />

                {/* Razor-thin specular inner spine ridge */}
                <path
                  d="M 134 188 C 178 106, 308 66, 464 88 C 538 100, 566 146, 508 196"
                  fill="none"
                  stroke="url(#pLoopStroke)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.92"
                />
              </g>

              {/* 2. FIRST "o" — hollow neon wireframe + ethereal amber optical refraction starburst */}
              <g transform="translate(362, 314) skewX(-10)">
                <ellipse
                  cx="0"
                  cy="0"
                  rx="47"
                  ry="71"
                  fill="none"
                  stroke="rgba(220,38,38,0.44)"
                  strokeWidth="9.5"
                />
                <g filter="url(#wireNeonBloom)">
                  <ellipse cx="0" cy="0" rx="47" ry="71" fill="none" stroke="#FFFFFF" strokeWidth="3" />
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="39"
                    ry="61"
                    fill="none"
                    stroke="rgba(253,230,138,0.82)"
                    strokeWidth="1.35"
                  />
                </g>
                <HeroRefractionStarburst animate={liveEffects} />
              </g>

              {/* 3. "r" → "t" FLUID LIGATURE + 4. ELEVATED "t" WITH ANAMORPHIC LIGHT-SLASH */}
              <g transform="translate(508, 290) skewX(-10) translate(-508, -290)">
                <g
                  fill="none"
                  stroke="rgba(220,38,38,0.32)"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M 432 222 L 432 328" />
                  <path d="M 432 260 C 439 228, 464 216, 486 228 C 500 236, 504 252, 526 250" />
                  <path d="M 540 202 C 532 252, 526 304, 524 336 C 523 354, 536 362, 554 355 C 566 350, 576 340, 586 328" />
                </g>
                <g
                  filter="url(#wireNeonBloom)"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M 422 222 L 436 222" stroke="#FDE68A" strokeWidth="1.9" />
                  <path d="M 432 222 L 432 328" stroke="#FFFFFF" strokeWidth="3.2" />
                  <path d="M 420 328 L 446 328" stroke="#FDE68A" strokeWidth="1.9" />
                  <path
                    d="M 432 260 C 440 226, 466 216, 488 228 C 502 236, 508 250, 532 250"
                    stroke="#FFFFFF"
                    strokeWidth="2.8"
                  />
                  <circle cx="487" cy="227" r="2.6" fill="#FFFFFF" />
                  <path
                    d="M 540 202 C 532 252, 526 304, 524 336 C 523 354, 536 362, 554 355 C 566 350, 576 340, 586 328"
                    stroke="#FFFFFF"
                    strokeWidth="4.4"
                  />
                </g>
                <g filter="url(#wireNeonBloom)">
                  <path
                    d="M 454 252 L 534 247 L 786 296 L 786 297.6 L 534 254.2 L 454 253.2 Z"
                    fill="url(#heroSlashGrad)"
                    opacity="0.98"
                  />
                  <circle cx="534" cy="250.5" r="3.2" fill="#FFFFFF" />
                </g>
              </g>

              {/* 5. SOLID "f" */}
              <g transform="translate(620, 240) skewX(-10) translate(-620, -240)">
                <text
                  x="582"
                  y="262"
                  fontFamily="'Playfair Display', Georgia, serif"
                  fontWeight="700"
                  fontSize="216"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.15"
                  opacity="0.18"
                  transform="translate(5.5, 4.5)"
                >
                  f
                </text>
                <text
                  x="582"
                  y="262"
                  fontFamily="'Playfair Display', Georgia, serif"
                  fontWeight="700"
                  fontSize="216"
                  fill="url(#ivoryAmberFill)"
                  filter="url(#amberBloom)"
                >
                  f
                </text>
              </g>

              {/* 6. SECOND "o" — hollow neon wireframe + 4 lens focus-ring tick marks */}
              <g transform="translate(730, 232) skewX(-10)">
                <ellipse
                  cx="0"
                  cy="0"
                  rx="42"
                  ry="54"
                  fill="none"
                  stroke="rgba(220,38,38,0.4)"
                  strokeWidth="9"
                />
                <g filter="url(#wireNeonBloom)">
                  <ellipse cx="0" cy="0" rx="42" ry="54" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="28"
                    ry="41"
                    fill="none"
                    stroke="rgba(253,230,138,0.72)"
                    strokeWidth="1.25"
                  />
                  <g stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.96">
                    <line x1="0" y1="-64" x2="0" y2="-56" />
                    <line x1="46" y1="0" x2="54" y2="0" />
                    <line x1="0" y1="56" x2="0" y2="64" />
                    <line x1="-54" y1="0" x2="-46" y2="0" />
                  </g>
                </g>
              </g>

              {/* 7. SOLID "l" (unified 10° italic axis, no double-slant) */}
              <g transform="translate(836, 240) skewX(-10) translate(-836, -240)">
                <text
                  x="836"
                  y="240"
                  textAnchor="middle"
                  fontFamily="'Playfair Display', Georgia, serif"
                  fontWeight="700"
                  fontSize="212"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.15"
                  opacity="0.18"
                  transform="translate(5, 4)"
                >
                  l
                </text>
                <text
                  x="836"
                  y="240"
                  textAnchor="middle"
                  fontFamily="'Playfair Display', Georgia, serif"
                  fontWeight="700"
                  fontSize="212"
                  fill="url(#ivoryAmberFill)"
                  filter="url(#amberBloom)"
                >
                  l
                </text>
              </g>

              {/* 8. SOLID "i" + Glowing Deep-Crimson Camera REC Dot */}
              <g transform="translate(926, 224) skewX(-10)">
                <path
                  d="M -6 -58 C -2 -60, 4 -60, 7 -58 L 6 24 C 3 26, -2 26, -6 24 Z"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.15"
                  opacity="0.18"
                  transform="translate(5, 4)"
                />
                <g filter="url(#amberBloom)">
                  <path
                    d="M -6 -58 C -2 -60, 4 -60, 7 -58 L 6 24 C 3 26, -2 26, -6 24 Z"
                    fill="url(#ivoryAmberFill)"
                  />
                  <path d="M -15 -56 Q 0 -61 10 -57" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M -14 24 Q 0 28 15 22" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                </g>
                <g transform="translate(0, -92)">
                  <circle cx="0" cy="0" r="18" fill="rgba(220,38,38,0.42)" filter="url(#recNeonBloom)" />
                  <g className={liveEffects ? 'hero-rec-pulse' : ''}>
                    <circle cx="0" cy="0" r="22" fill="rgba(220,38,38,0.2)" />
                    <circle cx="0" cy="0" r="13" fill="rgba(220,38,38,0.48)" />
                    <circle cx="0" cy="0" r="8" fill="#ef4444" />
                    <circle cx="-1.9" cy="-1.9" r="2.6" fill="#FFFFFF" opacity="0.96" />
                  </g>
                </g>
              </g>

              {/* 9. FINAL SOLID "o" — crystal-ivory fill with clean diagonal prism cut */}
              <g transform="translate(1042, 186) skewX(-10)">
                <text
                  x="0"
                  y="52"
                  textAnchor="middle"
                  fontFamily="'Playfair Display', Georgia, serif"
                  fontWeight="800"
                  fontSize="198"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.2"
                  opacity="0.18"
                  transform="translate(5.5, 4.5)"
                >
                  o
                </text>
                <g mask="url(#heroFinalOCutMask)" filter="url(#amberBloom)">
                  <text
                    x="0"
                    y="52"
                    textAnchor="middle"
                    fontFamily="'Playfair Display', Georgia, serif"
                    fontWeight="800"
                    fontSize="198"
                    fill="url(#ivoryAmberFill)"
                  >
                    o
                  </text>
                </g>
                <g mask="url(#heroFinalOCutMask)">
                  <line
                    x1="-44"
                    y1="20"
                    x2="46"
                    y2="-56"
                    stroke="#FFFFFF"
                    strokeWidth="1.25"
                    opacity="0.86"
                    strokeLinecap="round"
                  />
                </g>
              </g>

              {/* 10. Subtle year stamp tucked near final "o" (removed FIG. 00 / 35MM / F/2.0 clutter) */}
              <g
                fontFamily="'JetBrains Mono', 'IBM Plex Mono', monospace"
                fontSize="9.5"
                letterSpacing="0.24em"
                fill="#FDE68A"
                opacity="0.68"
                filter="url(#wireNeonBloom)"
              >
                <text x="1044" y="114" textAnchor="middle">2026</text>
              </g>

              {/* #10 Isolated GPU-friendly compositor layer for all 6 silky-white traveling glints */}
              <g className="wm-glints-layer" data-layer="isolated-glints">
                <g transform="translate(285, 220) skewX(-10) translate(-285, -220)">
                  <SweepPBowlInner active={liveEffects} />
                  {liveEffects && (
                    <path
                      d="M 134 188 C 178 106, 308 66, 464 88 C 538 100, 566 146, 508 196"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="4.4"
                      strokeLinecap="round"
                      strokeDasharray="62 560"
                      className="p-arc-glint"
                    />
                  )}
                </g>
                <g transform="translate(362, 314) skewX(-10)">
                  <SweepFirstORim active={liveEffects} />
                </g>
                <g transform="translate(508, 290) skewX(-10) translate(-508, -290)">
                  <SweepTCrossbarSlash active={liveEffects} />
                </g>
                <SweepLowerLeadArc active={liveEffects} />
                <g transform="translate(730, 232) skewX(-10)">
                  <SweepSecondORim active={liveEffects} />
                </g>
                <g transform="translate(1042, 186) skewX(-10)">
                  <SweepFinalODiagonal active={liveEffects} />
                </g>
              </g>
            </svg>

            {/* #42 Ground-plane wordmark contact shadow + ambient floor reflection */}
            <div
              aria-hidden="true"
              className={`${liveEffects ? 'optics-contact-shadow' : ''} mx-auto -mt-2 h-6 w-[62%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.62)_0%,rgba(69,10,10,0.22)_45%,transparent_75%)]`}
            />
            <div
              aria-hidden="true"
              className={`${liveEffects ? 'optics-hearth-pulse' : ''} wordmark-floor-reflection mx-auto -mt-5 h-10 w-[78%] sm:-mt-6 sm:h-14`}
            />

            {/* Subtitle kept in its exact original upper-right/lower-right position (signature moved to bottom-left name hover) */}
            <div className="mt-5 flex flex-col items-center gap-1.5 px-2 sm:absolute sm:bottom-[3%] sm:right-[3%] sm:mt-0 sm:w-[48%] sm:items-end sm:gap-1 sm:px-0 md:gap-2">
              <p className="text-center font-sans text-[10px] font-medium uppercase leading-relaxed tracking-[0.16em] text-[#FFF7ED]/94 sm:pr-1 sm:text-right sm:text-[11px] sm:tracking-[0.21em]">
                <span>{t.cover.subtitleLine1}</span>
                <br />
                <span>{t.cover.subtitleLine2}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* #03 Ghost Flare Aperture Chain & #48 Thermal Convection Mist Ribbons */}
      <HeroOpticsOverlays effectsEnabled={liveEffects} perfTier={perfTier} />

      {/* Cover-only Dynamic Ember Mouse Trail (fine pointer only) */}
      <EmberMouseTrail active={liveEffects && perfTier === 'full'} />

      {/* Solid translucent dark glass footer bar (overflow visible so hover signature glow is unclipped) */}
      <footer
        data-dof-layer="near"
        onMouseEnter={() => setDofFocus('cta')}
        onMouseLeave={() => setDofFocus('idle')}
        onFocusCapture={() => setDofFocus('cta')}
        onBlurCapture={() => setDofFocus('idle')}
        className="dof-layer relative z-30 overflow-visible border-t border-[#F59E0B]/22 bg-[#0b0705]/92 px-6 py-5 sm:px-10 sm:py-6"
        style={{ contain: 'layout', paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        {/* #15 Synchronized Bounce-Light Pool gliding softly along the Hero bottom bar seam */}
        {liveEffects && (
          <div
            aria-hidden="true"
            className="optics-bounce-seam pointer-events-none absolute -top-px left-1/2 h-[2px] w-[52%] -translate-x-1/2"
          />
        )}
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
              <div
                tabIndex={0}
                onMouseEnter={() => {
                  if (!sigActive) setSigPlayKey((k) => k + 1);
                  setSigHovered(true);
                }}
                onMouseLeave={() => setSigHovered(false)}
                onFocus={(e) => {
                  let isFocusVisible = false;
                  try {
                    isFocusVisible = e.currentTarget.matches(':focus-visible');
                  } catch {
                    isFocusVisible = false;
                  }
                  if (isFocusVisible) {
                    if (!sigActive) setSigPlayKey((k) => k + 1);
                    setSigFocusVisible(true);
                  }
                }}
                onBlur={() => setSigFocusVisible(false)}
                className="relative inline-flex cursor-pointer items-center overflow-visible outline-none focus-visible:ring-1 focus-visible:ring-[#F59E0B]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b0705]"
              >
                <span
                  className={`font-serif-accent text-xl font-bold leading-tight tracking-tight text-[#FFF7ED] transition-[opacity,filter] duration-[280ms] ease-out sm:text-2xl ${
                    sigActive ? 'opacity-0 blur-[3px]' : 'opacity-100 blur-0'
                  }`}
                >
                  {profile.fullName}
                </span>
                <span
                  aria-hidden={!sigActive}
                  className={`pointer-events-none absolute left-[-4px] top-[52%] z-10 flex h-[120%] w-auto max-w-none -translate-y-1/2 items-center overflow-visible transition-opacity duration-[280ms] ease-out ${
                    sigActive ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {sigPlayKey > 0 && (
                    <SignatureSvg
                      key={sigPlayKey}
                      variant="gold"
                      showReplay={false}
                      immediate
                      effectsEnabled={effectsEnabled}
                      startDelayMs={0}
                      intensity="hero"
                      svgClassName="h-[30px] w-auto max-w-none sm:h-[36px]"
                      onComplete={onSignatureComplete}
                    />
                  )}
                </span>
              </div>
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
            {effectsEnabled && seasonal && (
              <p className="mt-1 font-mono-tabular text-[10px] tracking-[0.12em] text-[#FDE68A]/70">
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
                className="anamorphic-cta cover-btn-sweep group inline-flex min-h-[46px] items-center gap-2.5 whitespace-nowrap rounded-full border border-[#FDE68A]/55 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF7ED] shadow-[0_0_26px_rgba(234,88,12,0.46)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#FFF7ED] hover:shadow-[0_0_40px_rgba(245,158,11,0.72)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070403]"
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
}
