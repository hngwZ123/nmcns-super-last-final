import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Layers,
  RotateCw,
  X,
} from 'lucide-react';
import { UI_TEXT, WEEK_META, type Lang, type SkillCategoryKey } from '../../i18n/translations';
import type { ThemeMode, ZinePage, ZineProfile, ZineProject } from '../../types/zine';
import { safeVibrate } from '../../utils/haptics';
import { countProjectsByCategory, filterProjectsMulti } from '../../utils/search';
import { getAccentHexOnDark, getSurfaceForTheme, wrapIndex } from '../../utils/zine';
import type { ToastOptions } from '../common/ToastProvider';
import { FilmstripScrubber } from './FilmstripScrubber';
import { HighlightText } from './HighlightText';
import { MagneticButton } from './MagneticButton';
import { OdometerDigits } from './OdometerDigits';
import { RisographPoster } from './RisographPoster';
import { ScrambleText } from './ScrambleText';
import { SearchFilterBar } from './SearchFilterBar';
import { SkillConstellationMap } from './SkillConstellationMap';
import { SkillGraphDrawer } from './SkillGraphDrawer';
import { SpotlightCard } from './SpotlightCard';
import { WeekCompareModal } from './WeekCompareModal';
import { ZineFooter } from './ZineFooter';

interface ProjectsViewProps {
  profile: ZineProfile;
  projects: ZineProject[];
  accentHex: string;
  onAccentTextHex: string;
  themeMode: ThemeMode;
  lang: Lang;
  searchQuery: string;
  activeCategories: SkillCategoryKey[];
  viewedIds?: string[];
  onSearchChange: (q: string) => void;
  onToggleCategory: (cat: SkillCategoryKey) => void;
  onClearFilter: () => void;
  onOpenProject: (projectId: string) => void;
  onNavigate: (page: ZinePage) => void;
  onNotify?: (msg: string, options?: ToastOptions) => void;
  onCardFlip?: () => void;
}

export function ProjectsView({
  profile,
  projects,
  accentHex,
  onAccentTextHex,
  themeMode,
  lang,
  searchQuery,
  activeCategories,
  viewedIds = [],
  onSearchChange,
  onToggleCategory,
  onClearFilter,
  onOpenProject,
  onNavigate,
  onNotify,
  onCardFlip,
}: ProjectsViewProps) {
  const [viewMode, setViewMode] = useState<'rack' | 'index'>('rack');
  const [activeIdx, setActiveIdx] = useState<number>(1);
  const [flipped, setFlipped] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const activeTiltRef = useRef<HTMLDivElement | null>(null);
  const isFlippingRef = useRef(false);
  const flipTimerRef = useRef<number | null>(null);

  const t = UI_TEXT[lang].projects;
  const isDark = themeMode === 'dark';
  const filteredProjects = filterProjectsMulti(projects, searchQuery, activeCategories);
  const categoryCounts = countProjectsByCategory(projects, searchQuery);
  const filterKey = activeCategories.join(',');

  const resetDeckTilt = (nextFlipped: boolean) => {
    const el = activeTiltRef.current;
    if (!el) return;
    el.style.transition = 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = nextFlipped ? 'rotate(0deg)' : 'rotate(-1.5deg)';
  };

  const triggerFlip = (nextFlipped: boolean) => {
    if (flipTimerRef.current) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    isFlippingRef.current = true;
    safeVibrate(8);
    onCardFlip?.();
    resetDeckTilt(nextFlipped);
    setFlipped(nextFlipped);
    flipTimerRef.current = window.setTimeout(() => {
      isFlippingRef.current = false;
      flipTimerRef.current = null;
    }, 540);
  };

  const handleDeckTiltMove = (e: MouseEvent<HTMLDivElement>) => {
    if (flipped || isFlippingRef.current) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const el = activeTiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    const rx = (-ny * 4.5).toFixed(2);
    const ry = (nx * 4.5).toFixed(2);
    el.style.transition = 'transform 120ms ease-out';
    el.style.transform = `perspective(1200px) rotate(-1.5deg) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handleDeckTiltLeave = () => {
    resetDeckTilt(flipped);
  };

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  // Reset deck index and tilt safely whenever search/filter changes
  useEffect(() => {
    setFlipped(false);
    isFlippingRef.current = false;
    resetDeckTilt(false);
    setActiveIdx(0);
  }, [searchQuery, filterKey]);

  const safeIdx = filteredProjects.length > 0 ? wrapIndex(activeIdx, filteredProjects.length) : 0;
  const activeProject = filteredProjects.length > 0 ? filteredProjects[safeIdx] : null;
  const activeMeta = activeProject ? WEEK_META.find((m) => m.id === activeProject.id) : null;
  const bannerSurface = activeProject
    ? getSurfaceForTheme(activeProject.bannerBgHex, activeProject.accentHex, themeMode)
    : null;

  const handleStep = (delta: number) => {
    if (filteredProjects.length === 0) return;
    isFlippingRef.current = false;
    setFlipped(false);
    resetDeckTilt(false);
    setActiveIdx((prev) => wrapIndex(prev + delta, filteredProjects.length));
  };

  const handleSelectIndex = (idx: number) => {
    if (idx === safeIdx) {
      triggerFlip(!flipped);
      return;
    }
    isFlippingRef.current = false;
    setFlipped(false);
    resetDeckTilt(false);
    setActiveIdx(idx);
  };

  const getLocalizedProjectText = (project: ZineProject) => {
    const meta = WEEK_META.find((m) => m.id === project.id);
    if (lang === 'en' && meta) {
      return {
        categoryLabel: meta.enCategoryLabel,
        title: meta.enTitle,
        subtitle: meta.enSubtitle,
        keywords: meta.roadmapTags.en,
      };
    }
    return {
      categoryLabel: project.categoryLabel,
      title: project.title,
      subtitle: project.subtitle,
      keywords: project.keywords,
    };
  };

  return (
    <div>
      {/* Running line */}
      <div className="flex items-center justify-between border-b border-[#B45309]/18 px-6 py-3.5 text-[10px] font-mono-tabular font-medium tracking-[0.22em] uppercase text-[#1C100D]/60 dark:border-[#F59E0B]/18 dark:text-[#FFF7ED]/55 sm:px-10">
        <span className="inline-flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
          {t.kicker} · <OdometerDigits value={projects.length} minDigits={2} /> {t.unit}
        </span>
        <ScrambleText text="VOL. 02 / 04" />
      </div>

      {/* Header row + view toggle */}
      <section className="px-6 pt-10 pb-4 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="halation-heading font-serif-accent text-4xl font-bold tracking-[-0.02em] text-[#1C100D] dark:text-[#FFF7ED] sm:text-5xl">
            {t.heading1} <span className="italic" style={{ color: accentHex }}>{t.heading2}</span>
          </h1>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="obsidian-glass inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#1C100D] transition-colors hover:text-[#B45309] dark:text-[#FDE68A] dark:hover:text-[#FFF7ED] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'vi' ? 'So sánh 2 tuần' : 'Compare 2 Weeks'}</span>
            </button>

            <div
              role="tablist"
              aria-label={lang === 'vi' ? 'Chế độ hiển thị bài tập' : 'Assignment display mode'}
              className="obsidian-glass inline-flex items-center gap-1 rounded-full p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'rack'}
                onClick={() => setViewMode('rack')}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'rack'
                    ? 'bg-[#1C100D] text-[#FFF7ED] dark:bg-[#F59E0B] dark:text-[#070403]'
                    : 'text-[#1C100D]/70 hover:text-[#1C100D] dark:text-[#FFF7ED]/68 dark:hover:text-[#FFF7ED]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                {t.rackTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'index'}
                onClick={() => setViewMode('index')}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'index'
                    ? 'bg-[#1C100D] text-[#FFF7ED] dark:bg-[#F59E0B] dark:text-[#070403]'
                    : 'text-[#1C100D]/70 hover:text-[#1C100D] dark:text-[#FFF7ED]/68 dark:hover:text-[#FFF7ED]'
                }`}
              >
                <Grid2x2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.indexTab}
              </button>
            </div>
          </div>
        </div>

        {/* Search & Quick Filter Bar */}
        <div className="mt-6">
          <SearchFilterBar
            lang={lang}
            query={searchQuery}
            activeCategories={activeCategories}
            categoryCounts={categoryCounts}
            shownCount={filteredProjects.length}
            totalCount={projects.length}
            accentHex={accentHex}
            onQueryChange={onSearchChange}
            onToggleCategory={onToggleCategory}
            onClear={onClearFilter}
          />
        </div>
      </section>

      {filteredProjects.length === 0 ? (
        <section className="px-6 py-10 sm:px-10">
          <div className="obsidian-glass rounded-2xl px-6 py-16 text-center">
            <h2 className="font-serif-accent text-2xl font-bold text-[#1C100D] dark:text-[#FFF7ED]">
              {t.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#1C100D]/68 dark:text-[#FFF7ED]/68">
              {t.emptyDesc}
            </p>
            <button
              type="button"
              onClick={onClearFilter}
              className="mt-6 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#991B1B] to-[#D97706] px-5 text-xs font-semibold text-[#FFF7ED] hover:brightness-110 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              {t.clearFilter}
            </button>
          </div>
        </section>
      ) : viewMode === 'rack' && activeProject && bannerSurface ? (
        <section className="px-6 py-6 sm:px-10">
          <div className="obsidian-glass grid grid-cols-1 items-center gap-10 rounded-2xl p-6 sm:p-8 lg:grid-cols-12 lg:gap-12">
            {/* Left: Tactile 3D Stacked Card Deck */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="relative h-[332px] w-[264px] sm:h-[368px] sm:w-[292px]">
                {filteredProjects.map((project, idx) => {
                  const pos = wrapIndex(idx - safeIdx, filteredProjects.length);
                  if (pos > 3) return null;

                  const isTop = pos === 0;
                  const translateX = pos * 15;
                  const translateY = pos * 11;
                  const rotateDeg = pos === 0 ? (flipped ? 0 : -1.5) : pos === 1 ? 3 : pos === 2 ? -3.5 : 5.5;
                  const scale = 1 - pos * 0.045;
                  const zIndex = isTop ? 30 : pos === 1 ? 10 : pos === 2 ? 5 : 2;
                  const opacity = pos === 3 ? 0.55 : 1;
                  const pAccent = getAccentHexOnDark(project.accentHex, themeMode);
                  const loc = getLocalizedProjectText(project);

                  if (!isTop) {
                    return (
                      <div
                        key={project.id}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[300px] w-[224px] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[336px] sm:w-[252px]"
                        style={{
                          transform: `translate(${translateX}px, ${translateY}px) rotate(${rotateDeg}deg) scale(${scale})`,
                          transformStyle: 'flat',
                          zIndex,
                          opacity,
                          pointerEvents: 'none',
                        }}
                      >
                        <RisographPoster
                          artId={project.artId}
                          posterWord={project.posterWord}
                          index={project.index}
                          studioName={profile.studioName}
                        />
                      </div>
                    );
                  }

                  return (
                    <div
                      key={project.id}
                      data-testid="active-deck-card"
                      data-card-index={project.index}
                      data-flipped={flipped ? 'true' : 'false'}
                      className="flip-perspective absolute inset-x-0 top-0 mx-auto h-[300px] w-[224px] sm:h-[336px] sm:w-[252px]"
                      style={{
                        zIndex: 30,
                        isolation: 'isolate',
                        perspective: '1200px',
                      }}
                    >
                      <div
                        ref={activeTiltRef}
                        onMouseMove={handleDeckTiltMove}
                        onMouseLeave={handleDeckTiltLeave}
                        className="relative h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          transform: flipped ? 'rotate(0deg)' : `rotate(${rotateDeg}deg)`,
                          transformStyle: 'flat',
                        }}
                      >
                        <div className="flip-perspective h-full w-full">
                          <div
                            className={`flip-inner relative h-full w-full ${flipped ? 'is-flipped' : ''}`}
                          >
                          <button
                            type="button"
                            onClick={() => triggerFlip(true)}
                            aria-label={`${t.flipBack}: ${loc.title}`}
                            data-testid="deck-front-face"
                            className="flip-face flip-front absolute inset-0 h-full w-full cursor-pointer rounded-[12px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
                            style={{
                              pointerEvents: flipped ? 'none' : 'auto',
                            }}
                          >
                            <RisographPoster
                              artId={project.artId}
                              posterWord={project.posterWord}
                              index={project.index}
                              studioName={profile.studioName}
                            />
                          </button>

                          <div
                            onClick={() => triggerFlip(false)}
                            role="button"
                            tabIndex={flipped ? 0 : -1}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                triggerFlip(false);
                              }
                            }}
                            aria-label={t.flipFront}
                            aria-hidden={!flipped}
                            data-testid="deck-back-face"
                            className="flip-face flip-back poster-shadow absolute inset-0 flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[12px] border border-[#F59E0B]/40 bg-[#140A08] p-5 text-left"
                            style={{
                              pointerEvents: flipped ? 'auto' : 'none',
                            }}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className="font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.18em]"
                                  style={{ color: pAccent }}
                                >
                                  {t.cardLabel} {project.index} / {String(projects.length).padStart(2, '0')}
                                </span>
                                <span className="font-mono-tabular text-[9.5px] uppercase tracking-wider text-[#FFF7ED]/45">
                                  {t.backLabel}
                                </span>
                              </div>
                              <h3 className="font-serif-accent mt-3 text-lg font-bold leading-snug text-[#FFF7ED]">
                                {loc.title}
                              </h3>
                              <p className="mt-2.5 text-xs leading-relaxed text-[#FFF7ED]/72">
                                {loc.subtitle}
                              </p>
                            </div>

                            <div className="relative z-10 flex items-center justify-between border-t border-[#F59E0B]/20 pt-3">
                              <span className="text-[11px] font-medium text-[#FFF7ED]/55">
                                {t.tapToClose}
                              </span>
                              <button
                                type="button"
                                data-testid="deck-open-article-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenProject(project.id);
                                }}
                                style={{ position: 'relative', zIndex: 10 }}
                                className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#991B1B] to-[#D97706] px-3 py-1.5 text-[11px] font-semibold text-[#FFF7ED] hover:brightness-110 cursor-pointer"
                              >
                                {t.openArticle}
                                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Deck Controls */}
              <div className="relative z-40 mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  disabled={filteredProjects.length <= 1}
                  aria-label="Previous card"
                  className="obsidian-glass inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1C100D] hover:text-[#B45309] disabled:opacity-40 dark:text-[#FFF7ED] dark:hover:text-[#FDE68A] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  data-testid="deck-flip-toggle-btn"
                  onClick={() => triggerFlip(!flipped)}
                  className="obsidian-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-5 text-xs font-semibold text-[#1C100D] hover:text-[#B45309] dark:text-[#FFF7ED] dark:hover:text-[#FDE68A] cursor-pointer"
                >
                  <RotateCw
                    className={`h-3.5 w-3.5 transition-transform duration-300 ${flipped ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                  {flipped ? t.flipFront : t.flipBack}
                </button>

                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  disabled={filteredProjects.length <= 1}
                  aria-label="Next card"
                  className="obsidian-glass inline-flex h-10 w-10 items-center justify-center rounded-full text-[#1C100D] hover:text-[#B45309] disabled:opacity-40 dark:text-[#FFF7ED] dark:hover:text-[#FDE68A] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* #12 35mm Contact Sheet Filmstrip Scrubber */}
              <div className="w-full max-w-[360px]">
                <FilmstripScrubber
                  projects={filteredProjects}
                  activeIdx={safeIdx}
                  viewedIds={viewedIds}
                  lang={lang}
                  onSelect={(nextIdx) => {
                    isFlippingRef.current = false;
                    setFlipped(false);
                    resetDeckTilt(false);
                    setActiveIdx(nextIdx);
                  }}
                />
              </div>
            </div>

            {/* Right: Live Dossier Briefing + Quick Selector */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-7">
              {(() => {
                const loc = getLocalizedProjectText(activeProject);
                return (
                  <SpotlightCard
                    enableTilt
                    className="rounded-xl border p-6 transition-colors duration-300 sm:p-7"
                    style={{
                      backgroundColor: bannerSurface.bg,
                      borderColor: bannerSurface.border,
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.2em]"
                        style={{ color: bannerSurface.accent }}
                      >
                        {activeProject.index} / {loc.categoryLabel}
                      </span>
                      <span
                        className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] opacity-55"
                        style={{ color: bannerSurface.text }}
                      >
                        <ScrambleText text={`${activeProject.index} / ${String(projects.length).padStart(2, '0')}`} />
                      </span>
                    </div>

                    <h2
                      className="font-serif-accent mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-[1.8rem]"
                      style={{ color: bannerSurface.text }}
                    >
                      <HighlightText text={loc.title} query={searchQuery} />
                    </h2>

                    <p
                      className="mt-3 text-[13.5px] leading-[1.78] opacity-85"
                      style={{ color: bannerSurface.text }}
                    >
                      <HighlightText text={loc.subtitle} query={searchQuery} />
                    </p>

                    <p
                      className="mt-4 border-l pl-3.5 text-xs italic leading-relaxed opacity-80"
                      style={{
                        borderColor: bannerSurface.accent,
                        color: bannerSurface.text,
                      }}
                    >
                      “{lang === 'en' && activeMeta ? activeMeta.enTask : activeProject.questionHeadline}”
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-current/12 pt-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {loc.keywords.slice(0, 3).map((kw) => (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => setSelectedSkill(kw)}
                            className="rounded border border-current/20 px-2 py-0.5 font-mono-tabular text-[10px] uppercase tracking-[0.12em] opacity-80 transition-colors hover:border-[#F59E0B] hover:opacity-100 cursor-pointer"
                            style={{ color: bannerSurface.text }}
                          >
                            {kw}
                          </button>
                        ))}
                      </div>

                      <MagneticButton strength={6}>
                        <button
                          type="button"
                          onClick={() => onOpenProject(activeProject.id)}
                          className="anamorphic-cta cover-btn-sweep inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#FDE68A]/50 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFF7ED] shadow-[0_0_22px_-4px_rgba(234,88,12,0.5)] transition-transform hover:-translate-y-0.5 cursor-pointer"
                        >
                          <span>{t.openFull}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </MagneticButton>
                    </div>
                  </SpotlightCard>
                );
              })()}

              {/* Quick Selector */}
              <div
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                role="group"
                aria-label={lang === 'vi' ? 'Chọn nhanh bài thực hành' : 'Quick select assignment'}
              >
                {filteredProjects.map((project, idx) => {
                  const isSelected = idx === safeIdx;
                  const pAccent = getAccentHexOnDark(project.accentHex, themeMode);
                  const activeText = isDark ? '#070403' : '#FFF7ED';
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => handleSelectIndex(idx)}
                      aria-pressed={isSelected}
                      className={`flex min-h-[42px] items-center gap-2 rounded-lg border px-3 py-2 text-left transition-[border-color,background-color,color,box-shadow] cursor-pointer ${
                        isSelected
                          ? 'border-transparent shadow-[0_0_20px_-6px_rgba(245,158,11,0.55)]'
                          : 'border-[#B45309]/18 bg-[#FFFAF4]/80 text-[#1C100D] hover:border-[#B45309]/50 dark:border-[#F59E0B]/18 dark:bg-[#160C09]/75 dark:text-[#FFF7ED] dark:hover:border-[#F59E0B]/55'
                      }`}
                      style={
                        isSelected
                          ? {
                              backgroundColor: isDark
                                ? pAccent === '#F87171'
                                  ? '#E11D2E'
                                  : pAccent
                                : '#B45309',
                              color: isDark && pAccent === '#F87171' ? '#FFF7ED' : activeText,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="font-mono-tabular shrink-0 text-[11px] font-semibold"
                        style={isSelected ? undefined : { color: pAccent }}
                      >
                        {project.index}
                      </span>
                      <span className="truncate font-sans text-xs font-medium uppercase tracking-wide">
                        {project.posterWord}
                      </span>
                      {viewedIds.includes(project.id) && (
                        <span
                          title={lang === 'vi' ? 'Đã xem' : 'Viewed'}
                          aria-label={lang === 'vi' ? 'Đã xem' : 'Viewed'}
                          className={`ml-auto h-1.5 w-1.5 shrink-0 rounded-full ${
                            isSelected ? 'bg-current opacity-80' : 'bg-[#F59E0B] shadow-[0_0_6px_rgba(245,158,11,0.8)]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Structured Index Grid with 50ms staggered reveal */
        <section className="px-6 py-6 sm:px-10">
          <div
            key={`${searchQuery}-${filterKey}`}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProjects.map((project, idx) => {
              const pAccent = getAccentHexOnDark(project.accentHex, themeMode);
              const loc = getLocalizedProjectText(project);
              const isViewed = viewedIds.includes(project.id);

              return (
                <div
                  key={project.id}
                  className="stagger-card relative flex"
                  style={{ animationDelay: `${idx * 45}ms` }}
                >
                  <SpotlightCard
                    enableTilt
                    onClick={() => onOpenProject(project.id)}
                    ariaLabel={loc.title}
                    className="obsidian-glass contain-card group flex w-full cursor-pointer flex-col overflow-hidden rounded-xl p-4 text-left hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
                  >
                    <div
                      className="aspect-[4/4.4] w-full"
                      style={{ viewTransitionName: `project-art-${project.id}` }}
                    >
                      <RisographPoster
                        artId={project.artId}
                        posterWord={project.posterWord}
                        index={project.index}
                        studioName={profile.studioName}
                      />
                    </div>
                    <div className="mt-4 flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em]"
                            style={{ color: pAccent }}
                          >
                            <ScrambleText text={project.index} durationMs={360} /> /{' '}
                            <HighlightText text={loc.categoryLabel} query={searchQuery} />
                          </p>
                          {isViewed && (
                            <span
                              data-testid={`viewed-marker-${project.index}`}
                              title={lang === 'vi' ? 'Đã xem' : 'Viewed'}
                              className="inline-flex items-center gap-1.5 font-mono-tabular text-[9.5px] text-[#B45309] dark:text-[#FDE68A]/85"
                            >
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.85)]"
                              />
                              {lang === 'vi' ? 'Đã xem' : 'Viewed'}
                            </span>
                          )}
                        </div>
                        <h3
                          className="font-serif-accent mt-1.5 text-lg font-bold leading-snug text-[#1C100D] decoration-1 underline-offset-4 group-hover:underline dark:text-[#FFF7ED]"
                          style={{ viewTransitionName: `project-title-${project.id}` }}
                        >
                          <HighlightText text={loc.title} query={searchQuery} />
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#1C100D]/68 dark:text-[#FFF7ED]/70">
                          <HighlightText text={loc.subtitle} query={searchQuery} />
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#B45309]/12 pt-3 dark:border-[#F59E0B]/15">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                          {t.openArticle}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#1C100D]/45 dark:text-[#FFF7ED]/40">
                          <ScrambleText text={`${project.index} / ${String(projects.length).padStart(2, '0')}`} durationMs={360} />
                        </span>
                      </div>
                    </div>
                  </SpotlightCard>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* #22 Interactive 2D Skill Constellation Map (01 -> 07) */}
      <section className="px-6 pb-4 sm:px-10">
        <SkillConstellationMap
          projects={projects}
          lang={lang}
          onOpenProject={onOpenProject}
        />
      </section>

      {/* #18 2-Week Comparison Modal */}
      <WeekCompareModal
        open={compareOpen}
        projects={projects}
        lang={lang}
        onClose={() => setCompareOpen(false)}
        onOpenProject={onOpenProject}
      />

      {/* #28 Cross-Week Skill/Tool Graph Drawer */}
      <SkillGraphDrawer
        skill={selectedSkill}
        projects={projects}
        lang={lang}
        onClose={() => setSelectedSkill(null)}
        onOpenProject={onOpenProject}
      />

      <ZineFooter
        studioName={profile.studioName}
        volumeIndex="02"
        nextLabel={UI_TEXT[lang].nav.conclusion}
        nextPage="conclusion"
        accentHex={accentHex}
        onAccentTextHex={onAccentTextHex}
        lang={lang}
        onNavigate={onNavigate}
        onNotify={onNotify}
      />
    </div>
  );
}
