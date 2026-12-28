import { useEffect, useRef, useState } from 'react';
import { Flame, Keyboard, Moon, Search, Sun, Volume2, VolumeX } from 'lucide-react';
import { UI_TEXT, type Lang } from '../../i18n/translations';
import type { InkAccentKey, ThemeMode, ZinePage } from '../../types/zine';
import { getAccentForTheme, INK_ACCENT_HEX } from '../../utils/zine';
import { HanoiClock } from './HanoiClock';
import { PrintEditionPopover, type PrintEdition } from './PrintEditionPopover';

interface ZineHeaderProps {
  studioName: string;
  activePage: ZinePage;
  activeAccent: InkAccentKey;
  themeMode: ThemeMode;
  cursorEnabled: boolean;
  effectsEnabled: boolean;
  isSoundEnabled: boolean;
  lang: Lang;
  /** Keep navbar pinned visible (e.g. when a lightbox or dialog is open) */
  forceVisible?: boolean;
  onNavigate: (page: ZinePage) => void;
  onOpenCover: () => void;
  onOpenCommandPalette?: () => void;
  onOpenShortcuts?: () => void;
  onSelectAccent: (accent: InkAccentKey) => void;
  onToggleTheme: () => void;
  onToggleCursor: () => void;
  onToggleEffects: () => void;
  onToggleSound: () => void;
  onToggleLang: () => void;
  printPreparing?: boolean;
  onDownloadPdf: (edition: PrintEdition) => void;
}

export function ZineHeader({
  studioName,
  activePage,
  activeAccent,
  themeMode,
  cursorEnabled,
  effectsEnabled,
  isSoundEnabled,
  lang,
  forceVisible = false,
  onNavigate,
  onOpenCover,
  onOpenCommandPalette,
  onOpenShortcuts,
  onSelectAccent,
  onToggleTheme,
  onToggleCursor,
  onToggleEffects,
  onToggleSound,
  onToggleLang,
  printPreparing = false,
  onDownloadPdf,
}: ZineHeaderProps) {
  const accent = getAccentForTheme(activeAccent, themeMode);
  const isDark = themeMode === 'dark';
  const t = UI_TEXT[lang];
  const [hidden, setHidden] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [showMiniP, setShowMiniP] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    setShowMiniP(window.scrollY > window.innerHeight * 0.85);
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastScrollYRef.current;

        if (y < 80) {
          setHidden(false);
        } else if (delta > 6 && y > 120) {
          setHidden(true);
        } else if (delta < -4) {
          setHidden(false);
        }

        setShowMiniP(y > window.innerHeight * 0.85);
        lastScrollYRef.current = y;
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHeaderHidden = hidden && !forceVisible && !hasFocus;

  const navItems: Array<{ id: ZinePage; label: string }> = [
    { id: 'about', label: t.nav.about },
    { id: 'projects', label: t.nav.projects },
    { id: 'conclusion', label: t.nav.conclusion },
    { id: 'files', label: t.nav.files },
    { id: 'mystery', label: t.nav.mystery },
  ];

  return (
    <header
      data-header-hidden={isHeaderHidden ? 'true' : 'false'}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHasFocus(false);
        }
      }}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
      className={`no-print sticky top-0 z-40 border-b border-[#B45309]/20 bg-[#FFFAF4]/94 backdrop-blur-sm transition-[transform,opacity,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-[#F59E0B]/20 dark:bg-[#0A0504]/92 ${
        isHeaderHidden ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="mx-auto max-w-[1380px] px-3 sm:px-5">
        <div className="flex h-14 items-center justify-between gap-2 sm:h-15 sm:gap-2.5">
          {/* Brand mark + scroll-linked mini P emblem (#14) + subtle Hanoi live clock */}
          <div className="flex items-center gap-2 shrink-0 xl:gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (showMiniP) {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  onOpenCover();
                }
              }}
              title={showMiniP ? (lang === 'vi' ? 'Về đầu trang' : 'Back to top') : t.nav.cover}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm sm:gap-2"
            >
              {showMiniP ? (
                <span
                  data-testid="header-mini-p"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[#F59E0B]/45 bg-[#120A07] font-serif-accent text-sm font-bold italic text-[#FFFBEB] shadow-[0_0_12px_rgba(245,158,11,0.35)] transition-transform duration-300"
                >
                  P
                </span>
              ) : (
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true">
                  <path
                    d="M12 1 C13 8.2 15.8 11 23 12 C15.8 13 13 15.8 12 23 C11 15.8 8.2 13 1 12 C8.2 11 11 8.2 12 1 Z"
                    fill="currentColor"
                  />
                </svg>
              )}
              <span className="font-mono-tabular text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#1C100D] dark:text-[#FFF7ED] xl:text-[11px] xl:tracking-[0.14em]">
                {studioName.toUpperCase().includes('CÁ NHÂN') ? (
                  <>
                    PORTFOLIO
                    <span className="hidden min-[460px]:inline"> CÁ NHÂN</span>
                  </>
                ) : (
                  studioName
                )}
              </span>
            </button>

            <div className="hidden items-center gap-2.5 2xl:flex">
              <span className="h-3 w-px bg-[#B45309]/25 dark:bg-[#F59E0B]/25" aria-hidden="true" />
              <HanoiClock className="text-[#1C100D]/68 dark:text-[#FDE68A]/78" />
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden min-w-0 items-center gap-0 lg:flex xl:gap-0.5">
            <button
              type="button"
              onClick={onOpenCover}
              className="relative min-h-[34px] px-1.5 py-1 font-sans text-[11.5px] font-medium tracking-wide text-[#1C100D]/72 transition-colors duration-150 whitespace-nowrap shrink-0 hover:text-[#B45309] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm dark:text-[#FFF7ED]/72 dark:hover:text-[#FDE68A] xl:px-2.5 xl:text-[12px]"
            >
              {t.nav.cover}
            </button>
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onNavigate(item.id)}
                  className={`relative min-h-[34px] px-1.5 py-1 font-sans text-[11.5px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-sm xl:px-2.5 xl:text-[12px] ${
                    isActive
                      ? 'font-semibold text-[#1C100D] dark:text-[#FFF7ED]'
                      : 'font-medium text-[#1C100D]/70 hover:text-[#B45309] dark:text-[#FFF7ED]/68 dark:hover:text-[#FDE68A]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-1.5 bottom-0.5 h-[1.5px] rounded-full xl:inset-x-2.5 ${isDark ? 'neon-tab-line' : ''}`}
                      style={{
                        backgroundColor: accent.hex,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Controls: Search (Ctrl+K), Download PDF, VI|EN, Sound, Effects, Swatches, Star cursor, Theme */}
          <div className="flex items-center gap-1.5 shrink-0 xl:gap-2">
            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label={lang === 'vi' ? 'Tìm nhanh (Ctrl+K)' : 'Quick Search (Ctrl+K)'}
                title={lang === 'vi' ? 'Tìm nhanh (Ctrl+K)' : 'Quick Search (Ctrl+K)'}
                data-testid="command-palette-trigger"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#B45309]/30 bg-transparent text-[#1C100D]/75 transition-colors hover:border-[#F59E0B] hover:text-[#B45309] dark:border-[#F59E0B]/30 dark:text-[#FDE68A]/85 dark:hover:border-[#F59E0B] dark:hover:text-[#FFF7ED] cursor-pointer xl:h-8 xl:w-8"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <PrintEditionPopover lang={lang} preparing={printPreparing} onSelectEdition={onDownloadPdf} />

            {onOpenShortcuts && (
              <button
                type="button"
                onClick={onOpenShortcuts}
                aria-label={lang === 'vi' ? 'Mở bảng phím tắt (?)' : 'Open keyboard shortcuts (?)'}
                title={lang === 'vi' ? 'Phím tắt (?)' : 'Shortcuts (?)'}
                data-testid="fire-shortcuts-trigger"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#B45309]/30 bg-transparent text-[#1C100D]/75 transition-colors hover:border-[#F59E0B] hover:text-[#B45309] dark:border-[#F59E0B]/30 dark:text-[#FDE68A]/85 dark:hover:border-[#F59E0B] dark:hover:text-[#FFF7ED] cursor-pointer xl:h-8 xl:w-8"
              >
                <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            {/* VI | EN Toggle */}
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={t.controls.langLabel}
              data-testid="lang-toggle"
              className="inline-flex h-7 items-center rounded-full border border-[#B45309]/30 bg-transparent px-2 font-mono-tabular text-[10px] font-bold tracking-wider text-[#1C100D] transition-colors hover:border-[#F59E0B] dark:border-[#F59E0B]/30 dark:text-[#FFF7ED] dark:hover:border-[#F59E0B] cursor-pointer whitespace-nowrap xl:h-8 xl:px-2.5 xl:text-[10.5px]"
            >
              <span className={lang === 'vi' ? 'text-[#B45309] dark:text-[#FBBF24]' : 'opacity-45'}>VI</span>
              <span className="mx-0.5 opacity-35 xl:mx-1">|</span>
              <span className={lang === 'en' ? 'text-[#B45309] dark:text-[#FBBF24]' : 'opacity-45'}>EN</span>
            </button>

            {/* Ambient Sound Toggle (enabled by default) */}
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={isSoundEnabled ? t.controls.soundOn : t.controls.soundOff}
              aria-pressed={isSoundEnabled}
              title={isSoundEnabled ? t.controls.soundOn : t.controls.soundOff}
              data-testid="sound-toggle"
              data-sound-control="true"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer xl:h-8 xl:w-8 ${
                isSoundEnabled
                  ? 'border-[#B45309]/45 bg-[#FEF3C7] text-[#B45309] dark:border-[#F59E0B]/55 dark:bg-[#F59E0B]/15 dark:text-[#FBBF24]'
                  : 'border-[#1C100D]/20 bg-transparent text-[#1C100D]/45 hover:border-[#B45309] dark:border-white/15 dark:text-[#FFF7ED]/40 dark:hover:border-[#F59E0B]/50'
              }`}
            >
              {isSoundEnabled ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>

            {/* Background Effects Toggle */}
            <button
              type="button"
              onClick={onToggleEffects}
              aria-label={t.controls.toggleEffectsAria}
              aria-pressed={effectsEnabled}
              title={effectsEnabled ? t.controls.effectsOn : t.controls.effectsOff}
              data-testid="effects-toggle"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer xl:h-8 xl:w-8 ${
                effectsEnabled
                  ? 'border-[#B45309]/45 bg-[#FEF3C7] text-[#B45309] dark:border-[#F59E0B]/50 dark:bg-[#F59E0B]/15 dark:text-[#FBBF24]'
                  : 'border-[#1C100D]/20 bg-transparent text-[#1C100D]/40 dark:border-white/15 dark:text-[#FFF7ED]/35'
              }`}
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {/* Accent swatches (desktop) */}
            <div
              className="mx-0.5 hidden items-center gap-2 border-x border-[#B45309]/20 px-2 dark:border-[#F59E0B]/20 md:flex xl:gap-2.5 xl:px-2.5"
              role="group"
              aria-label={lang === 'vi' ? 'Chọn màu nhấn' : 'Select accent color'}
            >
              {(['troi', 'do', 'den'] as InkAccentKey[]).map((key) => {
                const info = INK_ACCENT_HEX[key];
                const swatch = getAccentForTheme(key, themeMode).swatchHex;
                const selected = activeAccent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onSelectAccent(key)}
                    aria-label={`${info.label}`}
                    aria-pressed={selected}
                    title={info.label}
                    className={`h-2.5 w-2.5 rounded-full border border-[#1C100D]/25 transition-transform cursor-pointer dark:border-white/25 xl:h-3 xl:w-3 ${
                      selected
                        ? 'scale-110 ring-2 ring-offset-[2px] ring-[#B45309] dark:ring-[#F59E0B] dark:ring-offset-[#0A0504]'
                        : 'hover:scale-110 opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </div>

            {/* Star cursor toggle */}
            <button
              type="button"
              onClick={onToggleCursor}
              aria-label={cursorEnabled ? t.controls.toggleCursorOn : t.controls.toggleCursorOff}
              aria-pressed={cursorEnabled}
              title={cursorEnabled ? t.controls.toggleCursorOn : t.controls.toggleCursorOff}
              className={`hidden h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer xl:h-8 xl:w-8 [@media(hover:hover)_and_(pointer:fine)_and_(min-width:640px)]:inline-flex ${
                cursorEnabled
                  ? 'border-[#B45309]/45 bg-[#FEF3C7] text-[#B45309] dark:border-[#F59E0B]/50 dark:bg-[#F59E0B]/15 dark:text-[#FDE68A]'
                  : 'border-[#1C100D]/20 bg-transparent text-[#1C100D]/45 dark:border-white/15 dark:text-[#FFF7ED]/40'
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                <path
                  d="M12 1 C13 8.2 15.8 11 23 12 C15.8 13 13 15.8 12 23 C11 15.8 8.2 13 1 12 C8.2 11 11 8.2 12 1 Z"
                  fill="currentColor"
                />
              </svg>
            </button>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.controls.toggleThemeLight : t.controls.toggleThemeDark}
              aria-pressed={isDark}
              title={isDark ? t.controls.toggleThemeLight : t.controls.toggleThemeDark}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#1C100D]/20 bg-transparent text-[#1C100D] transition-colors hover:border-[#B45309] hover:text-[#B45309] cursor-pointer dark:border-[#F59E0B]/30 dark:text-[#FDE68A] dark:hover:border-[#F59E0B] dark:hover:bg-[#F59E0B] dark:hover:text-[#070403] xl:h-8 xl:w-8"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Strip */}
        <nav
          aria-label="Mobile navigation"
          className="flex items-center justify-between gap-1 overflow-x-auto border-t border-[#B45309]/15 py-2 dark:border-[#F59E0B]/15 lg:hidden"
        >
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`min-h-[32px] flex-1 rounded-full px-2 py-1 text-[11px] transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'font-semibold'
                    : 'font-medium text-[#1C100D]/70 hover:text-[#1C100D] dark:text-[#FFF7ED]/70 dark:hover:text-[#FFF7ED]'
                }`}
                style={
                  isActive
                    ? { backgroundColor: accent.hex, color: accent.onAccent }
                    : undefined
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
