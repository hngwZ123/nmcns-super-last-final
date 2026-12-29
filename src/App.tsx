import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BatteryLow, X } from 'lucide-react';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { CanvasContextMenu } from './components/common/CanvasContextMenu';
import { DiagnosticOverlay } from './components/common/DiagnosticOverlay';
import { EasterEggOverlay } from './components/common/EasterEggOverlay';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { OfflineBanner, useOnlineStatus } from './components/common/OfflineBanner';
import { PwaUpdatePrompt } from './components/common/PwaUpdatePrompt';
import { SprocketMargins } from './components/common/SprocketMargins';
import { OpticsBackdropLayers } from './optics/OpticsBackdropLayers';
import { ToastProvider, useToast } from './components/common/ToastProvider';
import { AperturePreloader } from './components/zine/AperturePreloader';
import { BackToTopOrbital } from './components/zine/BackToTopOrbital';
import { CommandPalette } from './components/zine/CommandPalette';
import { CoverView } from './components/zine/CoverView';
import { EditorialCursorRing } from './components/zine/EditorialCursorRing';
import { FeedbackComposerDrawer } from './components/zine/FeedbackComposerDrawer';
import type { PrintEdition } from './components/zine/PrintEditionPopover';
import { SakuraAuroraCursor } from './components/zine/SakuraAuroraCursor';
import { ScrollProgressBar } from './components/zine/ScrollProgressBar';
import { ZineHeader } from './components/zine/ZineHeader';

import { AboutView } from './components/zine/AboutView';
import { ConclusionView } from './components/zine/ConclusionView';
import { FilesView } from './components/zine/FilesView';
import { ProjectsView } from './components/zine/ProjectsView';

const ProjectDetailView = lazy(() =>
  import('./components/zine/ProjectDetailView').then((m) => ({ default: m.ProjectDetailView })),
);
const LightboxModal = lazy(() =>
  import('./components/zine/LightboxModal').then((m) => ({ default: m.LightboxModal })),
);
import { FullWebCaptureDeck } from './components/zine/FullWebCaptureDeck';
import { LiveFilmReelTransition } from './components/zine/LiveFilmReelTransition';
import { PortfolioPrintView } from './components/zine/PortfolioPrintView';
const PortfolioWordmarkDemo = lazy(() =>
  import('./components/PortfolioWordmarkDemo').then((m) => ({ default: m.PortfolioWordmarkDemo })),
);
const FilmReelTransitionDemo = lazy(() =>
  import('./components/FilmReelTransitionDemo').then((m) => ({
    default: m.FilmReelTransitionDemo,
  })),
);
import { Folio3dNoticeModal } from './components/Folio3dNoticeModal';

const Folio3DApp = lazy(() => import('./folio-3d/Folio3DApp'));
const MysteryBoxView = lazy(() => import('./components/zine/MysteryBoxView'));

import { SEED_ZINE } from './data/seedZine';
import { useAmbientSound } from './hooks/useAmbientSound';
import { useBatterySaver } from './hooks/useBatterySaver';
import { useButtonRipple } from './hooks/useButtonRipple';
import { useDynamicFavicon } from './hooks/useDynamicFavicon';
import { useKeyboardChords } from './hooks/useKeyboardChords';
import { triggerAutoIrisPulse, useOpticsEngine } from './hooks/useOpticsEngine';
import type { Lang, SkillCategoryKey } from './i18n/translations';
import type { InkAccentKey, ThemeMode, ZinePage, ZineState } from './types/zine';
import { exportFullWebPdf, type CaptureProgress } from './utils/capturePdf';
import { safeVibrate } from './utils/haptics';
import { prepareAndPrint } from './utils/print';
import { parseInitialWeekFromUrl } from './utils/search';
import {
  getAccentForTheme,
  INK_ACCENT_HEX,
  parseThemeMode,
  parseZineState,
  toggleThemeMode,
} from './utils/zine';

const STORAGE_KEY = 'portfolio_ca_nhan_nmcns_vnu_v16';
const ACCENT_KEY = 'obsidian_accent_v1';
const THEME_KEY = 'obsidian_theme_v1';
const CURSOR_KEY = 'obsidian_cursor_v1';
const LANG_KEY = 'obsidian_lang_v1';
const EFFECTS_KEY = 'obsidian_effects_v1';
const VIEWED_PROJECTS_KEY = 'obsidian_viewed_projects_v1';

function loadStringList(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function loadZineState(): ZineState {
  if (typeof window === 'undefined') return SEED_ZINE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (parseZineState(raw) ?? SEED_ZINE) : SEED_ZINE;
  } catch {
    return SEED_ZINE;
  }
}

function loadAccent(): InkAccentKey {
  if (typeof window === 'undefined') return 'troi';
  try {
    const raw = window.localStorage.getItem(ACCENT_KEY) as InkAccentKey | null;
    return raw && raw in INK_ACCENT_HEX ? raw : 'troi';
  } catch {
    return 'troi';
  }
}

function loadTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    return parseThemeMode(window.localStorage.getItem(THEME_KEY));
  } catch {
    return 'dark';
  }
}

function loadCursorEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(CURSOR_KEY);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

function loadLang(): Lang {
  if (typeof window === 'undefined') return 'vi';
  try {
    const raw = window.localStorage.getItem(LANG_KEY);
    return raw === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

function loadEffectsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(EFFECTS_KEY);
    if (raw !== null) return raw === '1';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

interface RouteSnapshot {
  showCover: boolean;
  page: ZinePage;
  projectId: string | null;
  demoWordmark?: boolean;
  demoFilmReel?: boolean;
}

const PAGE_TO_HASH: Record<ZinePage, string> = {
  about: '#gioi-thieu',
  projects: '#du-an',
  conclusion: '#ket-luan',
  files: '#tep-bai-tap',
  mystery: '#mystery-box',
};

function parseRouteFromHash(projects: ZineState['projects']): RouteSnapshot | null {
  if (typeof window === 'undefined') return null;
  const rawHash = window.location.hash.trim().toLowerCase();
  if (!rawHash) return null;
  if (rawHash === '#demo-wordmark') {
    return { showCover: false, page: 'about', projectId: null, demoWordmark: true, demoFilmReel: false };
  }
  if (rawHash === '#demo-film-reel') {
    return { showCover: false, page: 'about', projectId: null, demoWordmark: false, demoFilmReel: true };
  }
  if (rawHash === '#folio-3d') {
    return { showCover: false, page: 'conclusion', projectId: null, demoWordmark: false, demoFilmReel: false };
  }
  if (rawHash === '#trang-bia' || rawHash === '#cover') {
    return { showCover: true, page: 'about', projectId: null, demoWordmark: false };
  }
  if (rawHash === '#gioi-thieu' || rawHash === '#about') {
    return { showCover: false, page: 'about', projectId: null, demoWordmark: false };
  }
  if (rawHash === '#du-an' || rawHash === '#projects') {
    return { showCover: false, page: 'projects', projectId: null, demoWordmark: false };
  }
  if (rawHash === '#ket-luan' || rawHash === '#conclusion') {
    return { showCover: false, page: 'conclusion', projectId: null, demoWordmark: false };
  }
  if (rawHash === '#tep-bai-tap' || rawHash === '#files') {
    return { showCover: false, page: 'files', projectId: null, demoWordmark: false };
  }
  if (rawHash === '#mystery-box' || rawHash === '#mystery') {
    return { showCover: false, page: 'mystery', projectId: null, demoWordmark: false };
  }
  const detailMatch = rawHash.match(/^#du-an-0?([1-9]\d*)$/);
  if (detailMatch) {
    const num = Number(detailMatch[1]);
    const padded = String(num).padStart(2, '0');
    const found = projects.find((p) => p.index === padded);
    if (found) {
      return { showCover: false, page: 'projects', projectId: found.id, demoWordmark: false };
    }
  }
  return null;
}

function resolveHashForRoute(
  showCover: boolean,
  page: ZinePage,
  projectId: string | null,
  projects: ZineState['projects'],
  demoWordmark: boolean,
  demoFilmReel: boolean,
): string {
  if (demoFilmReel) return '#demo-film-reel';
  if (demoWordmark) return '#demo-wordmark';
  if (showCover) return '#trang-bia';
  if (page === 'projects' && projectId) {
    const proj = projects.find((p) => p.id === projectId);
    if (proj) return `#du-an-${proj.index}`;
  }
  return PAGE_TO_HASH[page];
}

function runWithViewTransition(fn: () => void) {
  if (typeof document !== 'undefined') {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!reduced && typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(fn);
      return;
    }
  }
  fn();
}

function AppShell() {
  const { notify } = useToast();
  const [state] = useState<ZineState>(loadZineState);
  const [initialRoute] = useState<RouteSnapshot>(() => {
    const loaded = loadZineState().projects;
    const fromHash = parseRouteFromHash(loaded);
    if (fromHash?.demoWordmark || fromHash?.demoFilmReel) return fromHash;
    const weekLink = parseInitialWeekFromUrl(loaded);
    if (weekLink) {
      return { showCover: false, page: 'projects', projectId: weekLink, demoWordmark: false, demoFilmReel: false };
    }
    if (fromHash) return fromHash;
    return { showCover: true, page: 'about', projectId: null, demoWordmark: false, demoFilmReel: false };
  });

  const [activePage, setActivePage] = useState<ZinePage>(initialRoute.page);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initialRoute.projectId);
  const [isDemoRoute, setIsDemoRoute] = useState<boolean>(Boolean(initialRoute.demoWordmark));
  const [isFilmReelDemoRoute, setIsFilmReelDemoRoute] = useState<boolean>(Boolean(initialRoute.demoFilmReel));
  const [activeAccent, setActiveAccent] = useState<InkAccentKey>(loadAccent);
  const [themeMode, setThemeMode] = useState<ThemeMode>(loadTheme);
  const [cursorEnabled, setCursorEnabled] = useState<boolean>(loadCursorEnabled);
  const [effectsEnabled, setEffectsEnabled] = useState<boolean>(loadEffectsEnabled);
  const [lang, setLang] = useState<Lang>(loadLang);
  const [showCover, setShowCover] = useState(initialRoute.showCover);
  const [coverExiting, setCoverExiting] = useState(false);
  const [liveReelActive, setLiveReelActive] = useState(false);
  const [detailLightboxOpen, setDetailLightboxOpen] = useState(false);
  const [viewedIds, setViewedIds] = useState<string[]>(() => loadStringList(VIEWED_PROJECTS_KEY));
  const [printMounted, setPrintMounted] = useState(false);
  const [printPreparing, setPrintPreparing] = useState(false);
  const [captureMounted, setCaptureMounted] = useState(false);
  const [captureProgress, setCaptureProgress] = useState<CaptureProgress | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [folio3dNoticeOpen, setFolio3dNoticeOpen] = useState(false);
  const [folio3dOpen, setFolio3dOpen] = useState(() =>
    typeof window !== 'undefined' && window.location.hash.trim().toLowerCase() === '#folio-3d',
  );
  const lastScrollYRef = useRef(0);
  const online = useOnlineStatus();

  // #50 Unified Optics & Motion Physics Governor (single auto-sleeping RAF bus)
  const { perfTier, fps } = useOpticsEngine(effectsEnabled);

  // #39 Dynamic tab favicon reflecting active tab visibility
  useDynamicFavicon();

  // #47 Battery Saver hint chip
  const batterySaver = useBatterySaver(effectsEnabled);

  // Tactile GPU-accelerated amber click ripple across buttons
  useButtonRipple();

  // #21 Global Ctrl+K / Cmd+K Command Palette toggle
  // + Global shortcuts: ? (Shortcuts Modal), L (VI|EN), T (Top), B (Bottom)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((v) => !v);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isTyping) return;

      // Hidden Easter Egg shortcut: Alt + P shows disclaimer notice before entering 3D portfolio (safe vs browser Ctrl+P print)
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === 'KeyP') {
        const hasOtherDialog = Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
        if (hasOtherDialog && !folio3dOpen && !folio3dNoticeOpen) return;
        e.preventDefault();
        if (folio3dOpen) {
          setFolio3dOpen(false);
          document.body.style.overflow = '';
          document.documentElement.style.overflow = '';
          window.requestAnimationFrame(() => window.scrollTo({ top: lastScrollYRef.current }));
        } else if (folio3dNoticeOpen) {
          setFolio3dNoticeOpen(false);
        } else {
          lastScrollYRef.current = window.scrollY;
          setShortcutsOpen(false);
          setCommandPaletteOpen(false);
          setFolio3dNoticeOpen(true);
        }
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (folio3dOpen || folio3dNoticeOpen) return;

      const hasDialogOpen = Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        if (hasDialogOpen && !shortcutsOpen) return;
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }

      if (hasDialogOpen) return;
      const k = e.key.toLowerCase();
      if (k === 'l') {
        e.preventDefault();
        setLang((prev) => {
          const next = prev === 'vi' ? 'en' : 'vi';
          notify(next === 'vi' ? 'Ngôn ngữ: Tiếng Việt' : 'Language: English');
          return next;
        });
        return;
      }
      if (k === 't') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (k === 'b') {
        e.preventDefault();
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [notify, shortcutsOpen, folio3dOpen, folio3dNoticeOpen]);

  // Reset Zen reading mode whenever leaving ProjectDetailView
  useEffect(() => {
    if (activePage !== 'projects' || !selectedProjectId) {
      setZenMode(false);
    }
  }, [activePage, selectedProjectId]);

  // Persist viewed assignment IDs (golden "Đã xem" dot marker)
  useEffect(() => {
    try {
      window.localStorage.setItem(VIEWED_PROJECTS_KEY, JSON.stringify(viewedIds));
    } catch {
      // Ignore storage restrictions
    }
  }, [viewedIds]);

  const markProjectViewed = useCallback((projectId: string) => {
    setViewedIds((prev) => (prev.includes(projectId) ? prev : [...prev, projectId]));
  }, []);

  useEffect(() => {
    const onExternalRead = () => {
      const next = loadStringList(VIEWED_PROJECTS_KEY);
      setViewedIds((prev) => {
        const merged = Array.from(new Set([...prev, ...next]));
        return merged.length === prev.length ? prev : merged;
      });
    };
    window.addEventListener('portfolio-read-change', onExternalRead);
    return () => window.removeEventListener('portfolio-read-change', onExternalRead);
  }, []);

  // Mark initial deep-linked project as viewed
  useEffect(() => {
    if (selectedProjectId) {
      markProjectViewed(selectedProjectId);
    }
  }, [selectedProjectId, markProjectViewed]);

  // #30 Synced multi-select Search & Faceted Filter state shared across Projects & Files
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategories, setActiveCategories] = useState<SkillCategoryKey[]>([]);

  const handleToggleCategory = useCallback((cat: SkillCategoryKey) => {
    safeVibrate(8);
    if (cat === 'all') {
      setActiveCategories([]);
      return;
    }
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }, []);

  // Ambient background music (3 tracks, centralized controller) + auto-stop in 3D Folio
  const {
    isSoundEnabled,
    toggleSound,
    audioController,
    playShutterClick,
    playPaperRustle,
    playTabClick,
    playSignatureChime,
  } = useAmbientSound({ suspended: folio3dOpen });

  // Interactive camera shutter flash & FIG. 01 portrait lightbox
  const [shutterFlash, setShutterFlash] = useState(false);
  const [portraitLightboxOpen, setPortraitLightboxOpen] = useState(false);
  const shutterTimerRef = useRef<number | null>(null);

  const handlePortraitClick = useCallback(() => {
    playShutterClick();
    setShutterFlash(true);
    if (shutterTimerRef.current) {
      window.clearTimeout(shutterTimerRef.current);
    }
    shutterTimerRef.current = window.setTimeout(() => {
      setShutterFlash(false);
      setPortraitLightboxOpen(true);
      shutterTimerRef.current = null;
    }, 115);
  }, [playShutterClick]);

  useEffect(() => {
    return () => {
      if (shutterTimerRef.current) window.clearTimeout(shutterTimerRef.current);
    };
  }, []);

  // Mount PortfolioPrintView immediately for native Ctrl+P / Cmd+P, and clean up afterward
  useEffect(() => {
    const onBeforePrint = () => {
      setPrintMounted(true);
    };
    const clearPrintMode = () => {
      document.body.classList.remove('is-printing');
      delete document.documentElement.dataset.printMode;
      delete document.documentElement.dataset.printEdition;
      setPrintMounted(false);
      setPrintPreparing(false);
    };
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', clearPrintMode);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', clearPrintMode);
    };
  }, []);

  useEffect(() => {
    if (folio3dOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
      };
    }
    if (!showCover || isFilmReelDemoRoute || isDemoRoute) {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [showCover, isFilmReelDemoRoute, isDemoRoute, folio3dOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage restrictions
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACCENT_KEY, activeAccent);
    } catch {
      // Ignore storage restrictions
    }
  }, [activeAccent]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
    try {
      window.localStorage.setItem(THEME_KEY, themeMode);
    } catch {
      // Ignore storage restrictions
    }
  }, [themeMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CURSOR_KEY, cursorEnabled ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
  }, [cursorEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(EFFECTS_KEY, effectsEnabled ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
  }, [effectsEnabled]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage restrictions
    }
  }, [lang]);

  const baseTitle =
    lang === 'vi'
      ? `Portfolio cá nhân — ${state.profile.fullName} · ULIS-VNU`
      : `Personal Portfolio — Nguyen Tuan Hung · ULIS-VNU`;

  useEffect(() => {
    document.title = baseTitle;
  }, [baseTitle]);

  // Dynamic browser tab title when visitor switches tabs
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        document.title =
          lang === 'vi'
            ? 'Quay lại xem tiếp nhé ✨ — Nguyễn Tuấn Hưng'
            : 'Come back soon ✨ — Nguyen Tuan Hung';
      } else {
        document.title = baseTitle;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [lang, baseTitle]);

  // Sync route state -> URL hash cleanly without page jumps
  const isPoppingRef = useRef(false);
  const didMountHashRef = useRef(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isPoppingRef.current) {
      isPoppingRef.current = false;
      return;
    }
    const targetHash = resolveHashForRoute(
      showCover,
      activePage,
      selectedProjectId,
      state.projects,
      isDemoRoute,
      isFilmReelDemoRoute,
    );
    if (!didMountHashRef.current) {
      didMountHashRef.current = true;
      if (showCover && !isDemoRoute && !isFilmReelDemoRoute && !window.location.hash) return;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
      return;
    }
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
  }, [showCover, activePage, selectedProjectId, state.projects, isDemoRoute, isFilmReelDemoRoute]);

  // Listen to browser Back / Forward via hashchange
  useEffect(() => {
    const onHashChange = () => {
      const rawHash = window.location.hash.trim().toLowerCase();
      if (!rawHash) {
        isPoppingRef.current = true;
        setIsDemoRoute(false);
        setIsFilmReelDemoRoute(false);
        setCoverExiting(false);
        setShowCover(true);
        return;
      }
      const next = parseRouteFromHash(state.projects);
      if (!next) {
        const targetId = window.location.hash.slice(1);
        if (targetId && document.getElementById(targetId)) {
          return;
        }
        return;
      }
      if (rawHash === '#folio-3d') {
        isPoppingRef.current = true;
        setFolio3dOpen(true);
        return;
      }
      isPoppingRef.current = true;
      setFolio3dOpen(false);
      setIsDemoRoute(Boolean(next.demoWordmark));
      setIsFilmReelDemoRoute(Boolean(next.demoFilmReel));
      setCoverExiting(false);
      setShowCover(next.showCover);
      setActivePage(next.page);
      setSelectedProjectId(next.projectId);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [state.projects]);

  const accent = getAccentForTheme(activeAccent, themeMode);
  const selectedProject = selectedProjectId
    ? (state.projects.find((p) => p.id === selectedProjectId) ?? null)
    : null;

  const handleNavigate = useCallback(
    (page: ZinePage) => {
      playTabClick();
      safeVibrate(8);
      setIsDemoRoute(false);
      setShowCover(false);
      setCoverExiting(false);
      setActivePage(page);
      setSelectedProjectId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [playTabClick],
  );

  const handleOpenProject = useCallback(
    (projectId: string) => {
      playTabClick();
      safeVibrate(8);
      markProjectViewed(projectId);
      runWithViewTransition(() => {
        setIsDemoRoute(false);
        setShowCover(false);
        setCoverExiting(false);
        setActivePage('projects');
        setSelectedProjectId(projectId);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [markProjectViewed, playTabClick],
  );

  const handleClearFilter = () => {
    setSearchQuery('');
    setActiveCategories([]);
  };

  const handleToggleZen = useCallback(() => {
    setZenMode((prev) => {
      if (!prev && (activePage !== 'projects' || !selectedProjectId)) {
        return false;
      }
      return !prev;
    });
  }, [activePage, selectedProjectId]);

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'vi' ? 'en' : 'vi'));
  };

  const handleToggleEffects = () => {
    setEffectsEnabled((prev) => !prev);
  };

  const handlePrintPortfolio = async (edition: PrintEdition = 'capture') => {
    if (printPreparing) return;

    if (edition === 'capture') {
      setPrintPreparing(true);
      setCaptureMounted(true);
      setCaptureProgress({
        phase: 'preparing',
        current: 0,
        total: 1,
        label: lang === 'vi' ? 'Đang chuẩn bị bản chụp toàn bộ web...' : 'Preparing full web capture...',
      });
      try {
        const res = await exportFullWebPdf({
          fileName: `Portfolio-NguyenTuanHung-${lang === 'vi' ? 'FullWeb' : 'FullWeb-EN'}${themeMode === 'light' ? '-Light' : ''}.pdf`,
          backgroundColor: themeMode === 'dark' ? '#070403' : '#F6EFE7',
          onProgress: (p) => setCaptureProgress(p),
        });
        if (res.failedPdfs.length > 0 || res.failedImages.length > 0) {
          const notes: string[] = [];
          if (res.failedPdfs.length > 0) {
            notes.push(
              lang === 'vi'
                ? `${res.failedPdfs.length} tệp PDF gốc chưa ghép được`
                : `${res.failedPdfs.length} original PDF(s) failed to merge`,
            );
          }
          if (res.failedImages.length > 0) {
            notes.push(
              lang === 'vi'
                ? `${res.failedImages.length} ảnh web chưa nạp được`
                : `${res.failedImages.length} web image(s) failed to load`,
            );
          }
          notify(
            lang === 'vi'
              ? `Đã tải PDF (${res.totalPages} trang). Lưu ý: ${notes.join(', ')}.`
              : `Downloaded PDF (${res.totalPages} pages). Note: ${notes.join(', ')}.`,
          );
        } else if (res.attachedPdfCount > 0) {
          notify(
            lang === 'vi'
              ? `Đã tải xong ${res.fileName} (${res.totalPages} trang · ${res.webPages} trang web + ${res.attachedPdfCount} tệp PDF gốc, ${res.attachedPdfPages} trang)!`
              : `Downloaded ${res.fileName} (${res.totalPages} pages · ${res.webPages} web + ${res.attachedPdfCount} original PDFs, ${res.attachedPdfPages} pages)!`,
          );
        } else {
          notify(
            lang === 'vi'
              ? `Đã tải xong ${res.fileName} (${res.totalPages} trang, trọn bộ mục Minh chứng & ${res.totalImages} ảnh)!`
              : `Downloaded ${res.fileName} (${res.totalPages} pages, full Evidence sections & ${res.totalImages} images)!`,
          );
        }
      } catch (err) {
        console.warn('[Capture PDF] Export failed:', err);
        notify(
          lang === 'vi'
            ? 'Không thể xuất PDF tự động — hãy thử chọn "Bản in A4 nền sáng".'
            : 'Could not auto-export PDF — try "Light A4 Print Edition".',
        );
      } finally {
        setCaptureMounted(false);
        setCaptureProgress(null);
        setPrintPreparing(false);
      }
      return;
    }

    setPrintPreparing(true);
    setPrintMounted(true);
    await prepareAndPrint({
      mode: 'portfolio',
      edition,
      getTargetRoot: () => document.getElementById('portfolio-print-doc'),
      onBeforePrint: (audit) => {
        if (audit.failedImages.length > 0 || audit.timedOutImages.length > 0) {
          const bad = audit.failedImages.length + audit.timedOutImages.length;
          notify(
            lang === 'vi'
              ? `Có ${bad} ảnh chưa tải xong — hãy kiểm tra kết nối. Nên bật "Background graphics" khi lưu PDF.`
              : `${bad} image(s) did not finish loading. Keep "Background graphics" enabled when saving PDF.`,
          );
        } else {
          notify(
            lang === 'vi'
              ? 'Mẹo: Bật mục "Background graphics" trong hộp thoại in để giữ trọn màu nền.'
              : 'Tip: Keep "Background graphics" checked in the print dialog for full color.',
          );
        }
      },
      onCleanup: () => {
        setPrintMounted(false);
        setPrintPreparing(false);
      },
    });
  };

  const handlePrintSingle = async () => {
    if (printPreparing) return;
    setPrintPreparing(true);
    await prepareAndPrint({
      mode: 'detail',
      getTargetRoot: () => document.querySelector('#app-shell main'),
      onBeforePrint: () => {
        notify(
          lang === 'vi'
            ? 'Mẹo: Bật mục "Background graphics" trong hộp thoại in để giữ trọn màu nền.'
            : 'Tip: Keep "Background graphics" checked in the print dialog for full color.',
        );
      },
      onCleanup: () => {
        setPrintPreparing(false);
      },
    });
  };



  const handleEnterFromCover = () => {
    if (coverExiting || liveReelActive) return;
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (reduced || !effectsEnabled) {
      setCoverExiting(true);
      window.setTimeout(() => {
        setShowCover(false);
        setActivePage('about');
        setCoverExiting(false);
        window.scrollTo({ top: 0 });
      }, 420);
      return;
    }
    setActivePage('about');
    setSelectedProjectId(null);
    setLiveReelActive(true);
  };

  const handleOpenCover = useCallback(() => {
    setIsDemoRoute(false);
    setIsFilmReelDemoRoute(false);
    setLiveReelActive(false);
    setCoverExiting(false);
    setShowCover(true);
  }, []);

  const handleOpenFolio3d = useCallback(() => {
    lastScrollYRef.current = window.scrollY;
    setShortcutsOpen(false);
    setCommandPaletteOpen(false);
    setFolio3dNoticeOpen(true);
  }, []);

  const handleConfirmEnterFolio3d = useCallback(() => {
    setFolio3dNoticeOpen(false);
    setFolio3dOpen(true);
    if (window.location.hash !== '#folio-3d') {
      window.history.pushState(null, '', '#folio-3d');
    }
  }, []);

  const handleCancelFolio3dNotice = useCallback(() => {
    setFolio3dNoticeOpen(false);
  }, []);

  const handleCloseFolio3d = useCallback(() => {
    setFolio3dOpen(false);
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    const backHash = resolveHashForRoute(
      showCover,
      activePage,
      selectedProjectId,
      state.projects,
      isDemoRoute,
      isFilmReelDemoRoute,
    );
    if (window.location.hash === '#folio-3d') {
      window.history.replaceState(null, '', backHash);
    }
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: lastScrollYRef.current });
    });
  }, [showCover, activePage, selectedProjectId, state.projects, isDemoRoute, isFilmReelDemoRoute]);

  // #36 Keyboard chord navigation (1-7, G+H/A/P/C/F)
  useKeyboardChords({
    projects: state.projects,
    disabled:
      folio3dOpen ||
      folio3dNoticeOpen ||
      isDemoRoute ||
      isFilmReelDemoRoute ||
      liveReelActive ||
      portraitLightboxOpen ||
      detailLightboxOpen ||
      feedbackOpen ||
      commandPaletteOpen ||
      shortcutsOpen,
    onOpenCover: handleOpenCover,
    onNavigate: handleNavigate,
    onOpenProject: handleOpenProject,
  });

  // Isolated #demo-film-reel preview route (does NOT alter live Cover/Hero)
  if (isFilmReelDemoRoute) {
    return (
      <div className="min-h-screen bg-[#070403] text-[#FFF7ED]">
        <Suspense fallback={<div className="min-h-screen bg-[#070403]" />}>
          <FilmReelTransitionDemo
            onBackToLive={() => {
              setIsFilmReelDemoRoute(false);
              setShowCover(true);
              window.location.hash = '#trang-bia';
            }}
          />
        </Suspense>
      </div>
    );
  }

  // Isolated #demo-wordmark preview route (does NOT alter live Cover/Hero)
  if (isDemoRoute) {
    return (
      <div className="min-h-screen bg-[#070403] text-[#FFF7ED]">
        <Suspense fallback={<div className="min-h-screen bg-[#070403]" />}>
          <PortfolioWordmarkDemo
            onBackToLive={() => {
              setIsDemoRoute(false);
              setShowCover(true);
              window.location.hash = '#trang-bia';
            }}
          />
        </Suspense>
      </div>
    );
  }

  const viewKey = `${activePage}-${selectedProjectId ?? 'list'}`;
  const isZenActive = zenMode && activePage === 'projects' && Boolean(selectedProject);

  return (
    <>
      <div
        id="app-shell"
        className="film-grain relative min-h-screen blueprint-backdrop transition-colors duration-200"
      >
        {/* #08 Ambient Kelvin temperature wash controlled by scroll depth */}
        <div
          aria-hidden="true"
          className="kelvin-ambient-tint no-print pointer-events-none fixed inset-0 z-[1] opacity-65"
        />

        <OpticsBackdropLayers
          effectsEnabled={effectsEnabled}
          isCover={showCover}
          perfTier={perfTier}
        />
        <AperturePreloader />
        {!showCover && !isZenActive && <ScrollProgressBar />}
        <SprocketMargins visible={!showCover && !isDemoRoute && !isZenActive} />
        <SakuraAuroraCursor
          enabled={
            cursorEnabled &&
            effectsEnabled &&
            perfTier === 'full' &&
            !folio3dOpen &&
            !folio3dNoticeOpen &&
            !liveReelActive
          }
          themeMode={themeMode}
        />
        <EditorialCursorRing
          enabled={
            cursorEnabled &&
            effectsEnabled &&
            perfTier === 'full' &&
            !folio3dOpen &&
            !folio3dNoticeOpen &&
            !liveReelActive
          }
          lang={lang}
        />

        {showCover && (
          <ErrorBoundary sectionName="CoverView">
            <CoverView
              profile={state.profile}
              themeMode={themeMode}
              cursorEnabled={cursorEnabled}
              effectsEnabled={effectsEnabled}
              isSoundEnabled={isSoundEnabled}
              audioController={audioController}
              lang={lang}
              isExiting={coverExiting}
              isPaused={liveReelActive}
              perfTier={perfTier}
              onToggleTheme={() => setThemeMode((prev) => toggleThemeMode(prev))}
              onToggleCursor={() => setCursorEnabled((prev) => !prev)}
              onToggleEffects={handleToggleEffects}
              onToggleLang={handleToggleLang}
              onOpenShortcuts={() => setShortcutsOpen(true)}
              onEnter={handleEnterFromCover}
              onSignatureComplete={playSignatureChime}
            />
          </ErrorBoundary>
        )}

        {(!showCover || coverExiting) && (
          <div aria-hidden={showCover} className={showCover ? 'pointer-events-none select-none' : ''}>
            {!isZenActive && (
              <ZineHeader
                studioName={state.profile.studioName}
                activePage={activePage}
                activeAccent={activeAccent}
                themeMode={themeMode}
                cursorEnabled={cursorEnabled}
                effectsEnabled={effectsEnabled}
                isSoundEnabled={isSoundEnabled}
                audioController={audioController}
                lang={lang}
                forceVisible={portraitLightboxOpen || detailLightboxOpen || feedbackOpen || commandPaletteOpen}
                onNavigate={handleNavigate}
                onOpenCover={handleOpenCover}
                onOpenCommandPalette={() => setCommandPaletteOpen(true)}
                onOpenShortcuts={() => setShortcutsOpen(true)}
                onSelectAccent={setActiveAccent}
                onToggleTheme={() => setThemeMode((prev) => toggleThemeMode(prev))}
                onToggleCursor={() => setCursorEnabled((prev) => !prev)}
                onToggleEffects={handleToggleEffects}
                onToggleLang={handleToggleLang}
                printPreparing={printPreparing}
                onDownloadPdf={handlePrintPortfolio}
              />
            )}

            {activePage === 'mystery' ? (
              <main className="relative z-10 w-full">
                <div key={viewKey} className="tab-transition">
                  <Suspense fallback={null}>
                    <ErrorBoundary sectionName="MysteryBoxView">
                      <MysteryBoxView
                        lang={lang}
                        accentHex={accent.hex}
                        onOpenFolio3d={handleOpenFolio3d}
                      />
                    </ErrorBoundary>
                  </Suspense>
                </div>
              </main>
            ) : (
            <main className="relative z-10 mx-auto max-w-[1180px] px-3 py-5 sm:px-6 sm:py-8">
              <div className="zine-paper sheet-shadow overflow-hidden rounded-2xl border border-[#B45309]/25 transition-colors duration-200 dark:border-[#F59E0B]/20">
                <div key={viewKey} className="tab-transition">
                  <Suspense fallback={null}>
                    {activePage === 'about' && (
                      <ErrorBoundary sectionName="AboutView">
                        <AboutView
                          profile={state.profile}
                          tabs={state.closerLookTabs}
                          projects={state.projects}
                          accentHex={accent.hex}
                          onAccentTextHex={accent.onAccent}
                          themeMode={themeMode}
                          lang={lang}
                          onOpenProject={handleOpenProject}
                          onNavigate={handleNavigate}
                          onPortraitClick={handlePortraitClick}
                          onNotify={notify}
                        />
                      </ErrorBoundary>
                    )}

                    {activePage === 'projects' && !selectedProject && (
                      <ErrorBoundary sectionName="ProjectsView">
                        <ProjectsView
                          profile={state.profile}
                          projects={state.projects}
                          accentHex={accent.hex}
                          onAccentTextHex={accent.onAccent}
                          themeMode={themeMode}
                          lang={lang}
                          searchQuery={searchQuery}
                          activeCategories={activeCategories}
                          viewedIds={viewedIds}
                          onSearchChange={setSearchQuery}
                          onToggleCategory={handleToggleCategory}
                          onClearFilter={handleClearFilter}
                          onOpenProject={handleOpenProject}
                          onNavigate={handleNavigate}
                          onNotify={notify}
                          onCardFlip={playPaperRustle}
                        />
                      </ErrorBoundary>
                    )}

                    {activePage === 'projects' && selectedProject && (
                      <ErrorBoundary sectionName="ProjectDetailView">
                        <ProjectDetailView
                          profile={state.profile}
                          projects={state.projects}
                          project={selectedProject}
                          themeMode={themeMode}
                          lang={lang}
                          zenMode={zenMode}
                          onToggleZen={handleToggleZen}
                          onBackToProjects={() => {
                            setZenMode(false);
                            setSelectedProjectId(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          onSelectProject={(id) => setSelectedProjectId(id)}
                          onPrintSingle={handlePrintSingle}
                          onNotify={notify}
                          onLightboxOpenChange={(open) => {
                            setDetailLightboxOpen(open);
                            if (!open && effectsEnabled) triggerAutoIrisPulse(0.025);
                          }}
                        />
                      </ErrorBoundary>
                    )}

                    {activePage === 'conclusion' && (
                      <ErrorBoundary sectionName="ConclusionView">
                        <ConclusionView
                          profile={state.profile}
                          cards={state.conclusionCards}
                          accentHex={accent.hex}
                          onAccentTextHex={accent.onAccent}
                          themeMode={themeMode}
                          lang={lang}
                          effectsEnabled={effectsEnabled}
                          onOpenProject={handleOpenProject}
                          onNavigate={handleNavigate}
                          printPreparing={printPreparing}
                          onDownloadPdf={handlePrintPortfolio}
                          onOpenFeedback={() => setFeedbackOpen(true)}
                          onOpenFolio3d={handleOpenFolio3d}
                          onNotify={notify}
                          onSignatureComplete={playSignatureChime}
                        />
                      </ErrorBoundary>
                    )}

                    {activePage === 'files' && (
                      <ErrorBoundary sectionName="FilesView">
                        <FilesView
                          profile={state.profile}
                          projects={state.projects}
                          accentHex={accent.hex}
                          onAccentTextHex={accent.onAccent}
                          themeMode={themeMode}
                          lang={lang}
                          searchQuery={searchQuery}
                          activeCategories={activeCategories}
                          viewedIds={viewedIds}
                          online={online}
                          onSearchChange={setSearchQuery}
                          onToggleCategory={handleToggleCategory}
                          onClearFilter={handleClearFilter}
                          onOpenProject={handleOpenProject}
                          onNavigate={handleNavigate}
                          onNotify={notify}
                        />
                      </ErrorBoundary>
                    )}
                  </Suspense>
                </div>
              </div>
            </main>
            )}
          </div>
        )}

        {/* Orbital Back-to-Top Button with scroll progress ring */}
        {!showCover && !isZenActive && <BackToTopOrbital lang={lang} shiftUp={false} />}

        {/* #47 Low-Battery Auto-Suggestion Chip */}
        {batterySaver.showChip && (
          <div
            className="no-print fixed left-5 z-[150] flex items-center gap-2.5 rounded-full border border-[#F59E0B]/45 bg-[#120907]/95 px-3.5 py-2 text-[11px] font-medium text-[#FDE68A] shadow-xl"
            style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
          >
            <BatteryLow className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
            <span>
              {lang === 'vi' ? 'Pin yếu · Tạm dừng hiệu ứng nền?' : 'Low battery · Pause background effects?'}
            </span>
            <button
              type="button"
              onClick={() => {
                setEffectsEnabled(false);
                batterySaver.dismiss();
              }}
              className="rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[10px] font-bold text-[#070403] hover:brightness-110 cursor-pointer"
            >
              {lang === 'vi' ? 'Tắt' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={batterySaver.dismiss}
              aria-label="Đóng"
              className="text-[#FFF7ED]/55 hover:text-[#FFF7ED] cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}

        {/* #34 Custom Desktop Right-Click Context Menu */}
        <CanvasContextMenu
          lang={lang}
          effectsEnabled={effectsEnabled}
          isSoundEnabled={isSoundEnabled}
          onOpenCover={handleOpenCover}
          onNavigate={handleNavigate}
          onToggleLang={handleToggleLang}
          onToggleSound={toggleSound}
          onToggleEffects={handleToggleEffects}
          onCopySuccess={(msg) => notify(msg, { kind: 'copy' })}
        />

        {/* #50 Hidden Developer Diagnostic Overlay (Alt + Shift + D) */}
        <DiagnosticOverlay
          perfTier={perfTier}
          initialFps={fps}
          effectsEnabled={effectsEnabled}
          isSoundEnabled={isSoundEnabled}
          viewedCount={viewedIds.length}
        />

        {/* #33 Slide-Over Feedback Composer Drawer */}
        <FeedbackComposerDrawer
          open={feedbackOpen}
          lang={lang}
          onClose={() => setFeedbackOpen(false)}
          onSent={() =>
            notify(
              lang === 'vi'
                ? 'Đã mở ứng dụng email để gửi lời nhắn.'
                : 'Opened your mail client with the draft.',
            )
          }
        />

        {/* Interactive Camera Shutter Flash (~120ms) */}
        {shutterFlash && (
          <div
            aria-hidden="true"
            className="shutter-flash-overlay no-print pointer-events-none fixed inset-0 z-[140] bg-gradient-to-br from-white via-[#FFF7ED] to-[#FDE68A]/90"
          />
        )}

        {/* FIG. 01 Portrait Lightbox (mounted only when open) */}
        {portraitLightboxOpen && (
          <Suspense fallback={null}>
            <LightboxModal
              images={[
                {
                  src: state.profile.photoUrl,
                  caption: `FIG. 01 / ${state.profile.fullName} — ULIS · VNU`,
                  alt: state.profile.fullName,
                },
              ]}
              index={0}
              lang={lang}
              onClose={() => setPortraitLightboxOpen(false)}
            />
          </Suspense>
        )}
      </div>

      {/* Dedicated Full / Compact A4 Portfolio Print Document (mounted cleanly when printing) */}
      {printMounted && (
        <PortfolioPrintView
          lang={lang}
          profile={state.profile}
          tabs={state.closerLookTabs}
          projects={state.projects}
          cards={state.conclusionCards}
        />
      )}

      {/* Off-screen static dark-obsidian capture deck for direct PDF download (no effects, no audio) */}
      {captureMounted && (
        <FullWebCaptureDeck
          lang={lang}
          themeMode={themeMode}
          accentHex={accent.hex}
          profile={state.profile}
          tabs={state.closerLookTabs}
          projects={state.projects}
          cards={state.conclusionCards}
        />
      )}

      {/* #21 Spotlight Command Palette (Ctrl+K / Cmd+K) */}
      <CommandPalette
        open={commandPaletteOpen}
        lang={lang}
        projects={state.projects}
        effectsEnabled={effectsEnabled}
        isSoundEnabled={isSoundEnabled}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenCover={handleOpenCover}
        onNavigate={handleNavigate}
        onOpenProject={handleOpenProject}
        onToggleLang={handleToggleLang}
        onToggleEffects={handleToggleEffects}
        onToggleSound={toggleSound}
        onToggleZen={handleToggleZen}
        onDownloadPdf={() => handlePrintPortfolio('capture')}
      />

      {/* #40 Hidden Rolling Keystroke Easter Egg (ulis / fire / 35mm) */}
      <EasterEggOverlay effectsEnabled={effectsEnabled} lang={lang} />

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        open={shortcutsOpen}
        lang={lang}
        onClose={() => setShortcutsOpen(false)}
      />

      {/* #41 Calm Non-Blocking Offline Banner */}
      <OfflineBanner lang={lang} online={online} />

      {/* #42 Non-Blocking PWA Update Notification Pill */}
      <PwaUpdatePrompt lang={lang} />

      {/* Live PDF Capture Progress Overlay */}
      {captureProgress && (
        <div
          role="status"
          aria-live="polite"
          data-testid="capture-pdf-progress"
          className="no-print fixed right-5 z-[180] w-72 rounded-xl border border-[#F59E0B]/45 bg-[#120907]/96 p-4 text-xs text-[#FFF7ED] shadow-2xl"
          style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
        >
          <div className="flex items-center justify-between gap-2 font-semibold text-[#FDE68A]">
            <span>{lang === 'vi' ? 'Đang xuất PDF toàn bộ web' : 'Exporting Full Web PDF'}</span>
            {captureProgress.total > 0 && (
              <span className="font-mono-tabular text-[10.5px]">
                {captureProgress.current}/{captureProgress.total}
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-[11px] text-[#FFF7ED]/75">{captureProgress.label}</p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#FFF7ED]/12">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D97706] to-[#FDE68A] transition-[width] duration-200"
              style={{
                width: `${
                  captureProgress.total > 0
                    ? Math.min(100, Math.round((captureProgress.current / captureProgress.total) * 100))
                    : 15
                }%`,
              }}
            />
          </div>
        </div>
      )}
      {/* Production horizontal 35mm filmstrip reel overlay (Cover -> Giới Thiệu) */}
      {liveReelActive && (
        <LiveFilmReelTransition
          lang={lang}
          effectsEnabled={effectsEnabled}
          onSwitchPage={() => {
            setShowCover(false);
            setActivePage('about');
            setCoverExiting(false);
            window.scrollTo({ top: 0 });
          }}
          onComplete={() => {
            setLiveReelActive(false);
          }}
        />
      )}
      {/* Polite disclaimer notice before entering experimental 3D side portfolio */}
      <Folio3dNoticeModal
        open={folio3dNoticeOpen}
        lang={lang}
        onConfirm={handleConfirmEnterFolio3d}
        onCancel={handleCancelFolio3dNotice}
      />
      {/* Isolated 3D Driving Portfolio Easter Egg (Alt + P / Conclusion trigger / #folio-3d) */}
      {folio3dOpen && (
        <Suspense fallback={<div className="fixed inset-0 z-[220] bg-[#1C0D08]" />}>
          <Folio3DApp
            profile={state.profile}
            projects={state.projects}
            conclusionCards={state.conclusionCards}
            closerLookTabs={state.closerLookTabs}
            viewedIds={viewedIds}
            onMarkViewed={markProjectViewed}
            onExit={handleCloseFolio3d}
          />
        </Suspense>
      )}
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}

