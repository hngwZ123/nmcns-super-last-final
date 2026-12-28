# VOLT STUDIO EDITION — AI STUDIO DROP-IN BUNDLE
# Hướng dẫn: Dán toàn bộ nội dung này vào Google AI Studio (hoặc dùng từng phần theo mục).
# Yêu cầu: Tạo đúng các file theo đường dẫn `=== FILE: ... ===`, giữ nguyên tiếng Việt có dấu.

=== FILE: README.md ===
```md
# Volt Studio Edition — Complete Starter Package (Easter Egg)

- **Kích hoạt:** Phím tắt `Alt + Shift + V` hoặc hash `#demo-volt-edition`
- **Cô lập:** Toàn bộ code nằm trong `src/volt-edition/`, CSS scope dưới `.volt-root` và `[data-edition="volt"]`
- **Đồng bộ dữ liệu thật:** `data/voltAdapter.ts` nối `localStorage` `Đã xem`, ngôn ngữ `VI | EN`, 7 PDF và hồ sơ **Nguyễn Tuấn Hưng · MSSV 26042489 · QH2026 · ULIS-VNU**

## Cấu trúc thư mục
- `src/volt-edition/types/volt.ts`
- `src/volt-edition/styles/volt.css`
- `src/volt-edition/hooks/useVoltFonts.ts`
- `src/volt-edition/hooks/useVoltEasterEgg.ts`
- `src/volt-edition/hooks/useVoltContrastHeader.ts`
- `src/volt-edition/hooks/useVoltScrollProgress.ts`
- `src/volt-edition/data/voltAdapter.ts`
- `src/volt-edition/components/VoltCurtainSplash.tsx`
- `src/volt-edition/components/VoltTopoBackground.tsx`
- `src/volt-edition/components/VoltMonogram.tsx`
- `src/volt-edition/components/VoltHeader.tsx`
- `src/volt-edition/components/VoltMenuDrawer.tsx`
- `src/volt-edition/components/VoltSignature.tsx`
- `src/volt-edition/components/VoltHeroVisor.tsx`
- `src/volt-edition/components/VoltMarqueeStatement.tsx`
- `src/volt-edition/components/VoltBlockWipeManifesto.tsx`
- `src/volt-edition/components/VoltScrapbookAbout.tsx`
- `src/volt-edition/components/VoltDualPillarSplit.tsx`
- `src/volt-edition/components/VoltProjectsGrid.tsx`
- `src/volt-edition/components/VoltWeekReaderModal.tsx`
- `src/volt-edition/components/VoltLightbox.tsx`
- `src/volt-edition/components/VoltArchiveSplit.tsx`
- `src/volt-edition/components/VoltCurvedArchReveal.tsx`
- `src/volt-edition/components/VoltFinaleFooter.tsx`
- `src/volt-edition/components/VoltGratitudeModal.tsx`
- `src/volt-edition/VoltApp.tsx`
```

=== FILE: src/volt-edition/VoltApp.tsx ===
```tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import './styles/volt.css';
import { buildVoltEditionData, getReadWeekIds, markWeekRead } from './data/voltAdapter';
import type { VoltLang, VoltWeekItem } from './types/volt';
import { useVoltFonts } from './hooks/useVoltFonts';
import { useVoltContrastHeader } from './hooks/useVoltContrastHeader';
import { useVoltScrollProgress } from './hooks/useVoltScrollProgress';
import { VoltHeader } from './components/VoltHeader';
import { VoltMenuDrawer } from './components/VoltMenuDrawer';
import { VoltHeroVisor } from './components/VoltHeroVisor';
import { VoltMarqueeStatement } from './components/VoltMarqueeStatement';
import { VoltBlockWipeManifesto } from './components/VoltBlockWipeManifesto';
import { VoltScrapbookAbout } from './components/VoltScrapbookAbout';
import { VoltDualPillarSplit } from './components/VoltDualPillarSplit';
import { VoltProjectsGrid } from './components/VoltProjectsGrid';
import { VoltWeekReaderModal } from './components/VoltWeekReaderModal';
import { VoltLightbox } from './components/VoltLightbox';
import { VoltArchiveSplit } from './components/VoltArchiveSplit';
import { VoltCurvedArchReveal } from './components/VoltCurvedArchReveal';
import { VoltFinaleFooter } from './components/VoltFinaleFooter';
import { VoltGratitudeModal } from './components/VoltGratitudeModal';

interface VoltAppProps {
  onExitToPrimary: () => void;
  onPrintPortfolio?: () => void;
  onDownloadZip?: () => Promise<void> | void;
}

export const VoltApp: React.FC<VoltAppProps> = ({
  onExitToPrimary,
  onPrintPortfolio = () => window.print(),
  onDownloadZip = () => undefined,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const data = useMemo(() => buildVoltEditionData(), []);

  const [lang, setLang] = useState<VoltLang>('vi');
  const [menuOpen, setMenuOpen] = useState(false);
  const [gratitudeOpen, setGratitudeOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedWeek, setSelectedWeek] = useState<VoltWeekItem | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; caption?: string } | null>(null);
  const [readIds, setReadIds] = useState<Set<string>>(() => getReadWeekIds());

  useVoltFonts(true);
  const { isDarkHeader } = useVoltContrastHeader(true);
  useVoltScrollProgress(rootRef, true);

  useEffect(() => {
    const sync = () => setReadIds(getReadWeekIds());
    window.addEventListener('storage', sync);
    window.addEventListener('portfolio-read-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('portfolio-read-change', sync);
    };
  }, []);

  const scrollToAnchor = (anchor: string) => {
    document.querySelector(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOpenWeek = (week: VoltWeekItem) => {
    setReadIds(markWeekRead(week.id));
    setSelectedWeek(week);
  };

  return (
    <div ref={rootRef} className="volt-root" data-edition="volt">
      <VoltHeader
        shortFirst={data.profile.shortFirst}
        shortLast={data.profile.shortLast}
        lang={lang}
        isDarkHeader={isDarkHeader}
        menuOpen={menuOpen}
        onToggleLang={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
        onToggleMenu={() => setMenuOpen((o) => !o)}
        onJumpArchive={() => scrollToAnchor('#volt-archive')}
        onJumpTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <VoltMenuDrawer
        open={menuOpen}
        lang={lang}
        email={data.profile.email}
        onClose={() => setMenuOpen(false)}
        onNavigate={scrollToAnchor}
        onOpenGratitude={() => setGratitudeOpen(true)}
        onPrintPortfolio={onPrintPortfolio}
        onExitToPrimary={onExitToPrimary}
      />

      <main>
        <VoltHeroVisor
          portraitSrc={data.profile.portraitSrc}
          portraitAlt={lang === 'vi' ? data.profile.portraitAltVi : data.profile.portraitAltEn}
          lang={lang}
          onJumpProjects={() => scrollToAnchor('#volt-projects')}
        />

        <VoltMarqueeStatement
          lang={lang}
          portraitSrc={data.profile.portraitSrc}
          signatureName={data.profile.name}
        />

        <VoltBlockWipeManifesto lang={lang} />

        <VoltScrapbookAbout
          lang={lang}
          quote={lang === 'vi' ? data.quoteVi : data.quoteEn}
          signatureName={data.profile.name}
          subsections={data.aboutSubsections}
          relatedWork={data.relatedWork}
        />

        <VoltDualPillarSplit
          lang={lang}
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            scrollToAnchor('#volt-projects');
          }}
        />

        <VoltProjectsGrid
          lang={lang}
          weeks={data.weeks}
          readIds={readIds}
          activeCategory={activeCategory}
          onChangeCategory={setActiveCategory}
          onOpenWeek={handleOpenWeek}
        />

        <VoltArchiveSplit lang={lang} pdfs={data.pdfs} onDownloadZip={onDownloadZip} />

        <VoltCurvedArchReveal
          lang={lang}
          signatureName={data.profile.name}
          onJumpWeek={(idx) => {
            const target = data.weeks[idx];
            if (target) handleOpenWeek(target);
          }}
        />
      </main>

      <VoltFinaleFooter
        lang={lang}
        name={data.profile.name}
        email={data.profile.email}
        portraitSrc={data.profile.portraitSrc}
        conclusion={lang === 'vi' ? data.conclusionVi : data.conclusionEn}
        onNavigate={scrollToAnchor}
        onOpenGratitude={() => setGratitudeOpen(true)}
        onPrintPortfolio={onPrintPortfolio}
        onExitToPrimary={onExitToPrimary}
      />

      <VoltWeekReaderModal week={selectedWeek} lang={lang} onClose={() => setSelectedWeek(null)} />
      <VoltGratitudeModal
        open={gratitudeOpen}
        lang={lang}
        letter={data.gratitudeLetter}
        signatureName={data.profile.name}
        onClose={() => setGratitudeOpen(false)}
      />
      <VoltLightbox
        src={lightbox?.src ?? null}
        caption={lightbox?.caption}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
};

export default VoltApp;
```

=== FILE: src/volt-edition/types/volt.ts ===
```ts
export type VoltLang = 'vi' | 'en';
export type VoltBandPolarity = 'light' | 'olive' | 'carbon' | 'volt';
export type VoltEditionMode = 'primary' | 'volt';
export type VoltSplashPhase = 'idle' | 'entering' | 'hold' | 'exiting';

export interface VoltSplashState {
  phase: VoltSplashPhase;
  direction: 'to-volt' | 'to-primary';
}

export interface VoltEvidenceItem {
  src: string;
  captionVi: string;
  captionEn: string;
  isLightDoc?: boolean;
}

export interface VoltWeekItem {
  id: string;
  indexLabel: string;
  year: string;
  shortTitleVi: string;
  shortTitleEn: string;
  fullTitleVi: string;
  fullTitleEn: string;
  categoryKey: string;
  skills: string[];
  coverImage: string;
  coverAltVi: string;
  coverAltEn: string;
  isBrightScreenshot: boolean;
  summaryVi: string;
  summaryEn: string;
  behindScenesVi?: string;
  behindScenesEn?: string;
  evidenceImages: VoltEvidenceItem[];
  pdfPath?: string;
  pdfFilename?: string;
}

export interface VoltPdfFile {
  id: string;
  weekIndex: string;
  titleVi: string;
  titleEn: string;
  filename: string;
  url: string;
  sizeLabel?: string;
  coverPreview?: string;
}

export interface VoltAboutSubsection {
  id: string;
  indexLabel: string;
  titleVi: string;
  titleEn: string;
  bodyVi: string[];
  bodyEn: string[];
  image?: string;
  captionVi?: string;
  captionEn?: string;
}

export interface VoltEditionData {
  profile: {
    name: string;
    shortFirst: string;
    shortLast: string;
    studentId: string;
    cohort: string;
    university: string;
    courseTitleVi: string;
    courseTitleEn: string;
    email: string;
    portfolioUrl: string;
    portraitSrc: string;
    portraitAltVi: string;
    portraitAltEn: string;
  };
  aboutSubsections: VoltAboutSubsection[];
  quoteVi: string;
  quoteEn: string;
  weeks: VoltWeekItem[];
  pdfs: VoltPdfFile[];
  conclusionVi: string[];
  conclusionEn: string[];
  gratitudeLetter: {
    headingVi: string;
    headingEn: string;
    salutationVi: string;
    salutationEn: string;
    paragraphsVi: string[];
    paragraphsEn: string[];
    closingVi: string;
    closingEn: string;
  };
  relatedWork?: {
    title: string;
    meta: string;
    descriptionVi: string;
    descriptionEn: string;
  };
}
```

=== FILE: src/volt-edition/styles/volt.css ===
```css
.volt-root {
  --volt-studio: #F4F4EE;
  --volt-studio-alt: #EAEAE0;
  --volt-lime: #D2FF00;
  --volt-lime-bright: #DFFF2F;
  --volt-lime-deep: #4A5C00;
  --volt-lime-soft: rgba(210, 255, 0, 0.18);
  --volt-olive: #262B22;
  --volt-olive-mid: #32392D;
  --volt-carbon: #10110F;
  --volt-carbon-card: #161814;
  --volt-carbon-border: #2A2E27;
  --volt-ink: #111210;
  --volt-ink-muted: #4D5149;
  --volt-light-ink: #F4F4EE;
  --volt-light-muted: #B6B9AF;

  --volt-font-display: 'Anton', 'Barlow Condensed', system-ui, sans-serif;
  --volt-font-condensed: 'Barlow Condensed', 'Space Grotesk', system-ui, sans-serif;
  --volt-font-body: 'Space Grotesk', system-ui, -apple-system, sans-serif;
  --volt-font-serif: 'Playfair Display', Georgia, serif;

  --volt-header-h: 76px;
  --volt-container-max: 1560px;
  --volt-gutter: clamp(1.25rem, 3.2vw, 3.5rem);
  --volt-radius-arch: clamp(28px, 4vw, 56px);

  --volt-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --volt-ease-snap: cubic-bezier(0.76, 0, 0.24, 1);
  --volt-ease-editorial: cubic-bezier(0.16, 1, 0.3, 1);

  --volt-z-bg: 0;
  --volt-z-content: 10;
  --volt-z-header: 40;
  --volt-z-menu: 60;
  --volt-z-modal: 70;
  --volt-z-lightbox: 80;

  position: relative;
  min-height: 100dvh;
  background-color: var(--volt-studio);
  color: var(--volt-ink);
  font-family: var(--volt-font-body);
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
}

html.is-volt-edition {
  scrollbar-width: thin;
  scrollbar-color: #D2FF00 #161814;
}

html.is-volt-edition::-webkit-scrollbar {
  width: 8px;
}

html.is-volt-edition::-webkit-scrollbar-track {
  background: #161814;
}

html.is-volt-edition::-webkit-scrollbar-thumb {
  background: #D2FF00;
  border-radius: 999px;
}

.volt-section {
  position: relative;
  padding: clamp(4.5rem, 8.5vw, 8rem) var(--volt-gutter);
}

.volt-inner {
  max-width: var(--volt-container-max);
  margin: 0 auto;
}

.volt-display-vi {
  font-family: var(--volt-font-display);
  line-height: 1.02;
  padding-top: 0.14em;
  padding-bottom: 0.06em;
  text-transform: uppercase;
}

.volt-chip-lime {
  background: var(--volt-lime);
  color: var(--volt-ink);
  padding: 0.06em 0.22em;
  border-radius: 4px;
}

.volt-btn-lime {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--volt-lime);
  color: var(--volt-ink);
  font-family: var(--volt-font-condensed);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-radius: 6px;
  padding: 0.72rem 1.25rem;
  border: 1px solid rgba(17, 18, 16, 0.14);
  transition: transform 200ms var(--volt-ease-out), background-color 200ms var(--volt-ease-out);
}

.volt-btn-lime:hover {
  background: var(--volt-lime-bright);
  transform: translate3d(0, -2px, 0);
}

.volt-splash {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: var(--volt-lime);
  color: var(--volt-ink);
  display: grid;
  place-items: center;
  clip-path: inset(100% 0 0 0);
  transition: clip-path 320ms var(--volt-ease-snap), opacity 360ms ease;
}

.volt-splash[data-phase='hold'] {
  clip-path: inset(0 0 0 0);
}

.volt-splash[data-phase='exiting'] {
  clip-path: inset(0 0 100% 0);
}

.volt-marquee-track {
  display: flex;
  width: max-content;
  will-change: transform;
}

.volt-marquee-left {
  animation: volt-marquee-left 28s linear infinite;
}

.volt-marquee-right {
  animation: volt-marquee-right 34s linear infinite;
}

@keyframes volt-marquee-left {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}

@keyframes volt-marquee-right {
  0% { transform: translate3d(-50%, 0, 0); }
  100% { transform: translate3d(0, 0, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .volt-root *,
  .volt-splash {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 180ms !important;
  }
  .volt-marquee-track {
    animation: none !important;
  }
}

@media print {
  .volt-header,
  .volt-menu-drawer,
  .volt-splash,
  .volt-topo-bg,
  .volt-no-print {
    display: none !important;
  }
  .volt-root,
  .volt-root * {
    opacity: 1 !important;
    transform: none !important;
    clip-path: none !important;
    content-visibility: visible !important;
  }
}
```

=== FILE: src/volt-edition/hooks/useVoltContrastHeader.ts ===
```ts
import { useEffect, useState } from 'react';
import type { VoltBandPolarity } from '../types/volt';

export function useVoltContrastHeader(active: boolean) {
  const [polarity, setPolarity] = useState<VoltBandPolarity>('light');

  useEffect(() => {
    if (!active || typeof IntersectionObserver === 'undefined') return;
    const bands = Array.from(document.querySelectorAll<HTMLElement>('[data-volt-band]'));
    if (!bands.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topBand = visible[0]?.target as HTMLElement | undefined;
        const next = topBand?.dataset.voltBand as VoltBandPolarity | undefined;
        if (next) setPolarity(next);
      },
      { rootMargin: '-24px 0px -88% 0px', threshold: 0 }
    );

    bands.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [active]);

  const isDarkHeader = polarity === 'olive' || polarity === 'carbon';
  return { polarity, isDarkHeader };
}
```

=== FILE: src/volt-edition/hooks/useVoltEasterEgg.ts ===
```ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoltEditionMode, VoltSplashState } from '../types/volt';

const DEMO_HASH = '#demo-volt-edition';

function isEditableTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.tagName === 'INPUT' ||
    el.tagName === 'TEXTAREA' ||
    el.tagName === 'SELECT' ||
    Boolean(el.isContentEditable)
  );
}

export function useVoltEasterEgg() {
  const initialIsVolt =
    typeof window !== 'undefined' && window.location.hash === DEMO_HASH;

  const [mode, setMode] = useState<VoltEditionMode>(initialIsVolt ? 'volt' : 'primary');
  const [scrollLocked, setScrollLocked] = useState(false);
  const [splash, setSplash] = useState<VoltSplashState>({
    phase: 'idle',
    direction: 'to-volt',
  });

  const isTransitioningRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const previousHashRef = useRef<string>('#trang-bia');

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const applyBodyEdition = useCallback((nextMode: VoltEditionMode) => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('is-volt-edition', nextMode === 'volt');
    document.body.dataset.edition = nextMode;
  }, []);

  const switchEdition = useCallback(
    (targetMode?: VoltEditionMode) => {
      if (isTransitioningRef.current) return;
      const nextMode: VoltEditionMode =
        targetMode ?? (mode === 'volt' ? 'primary' : 'volt');
      if (nextMode === mode) return;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      isTransitioningRef.current = true;
      clearTimers();
      const direction = nextMode === 'volt' ? 'to-volt' : 'to-primary';

      if (reducedMotion) {
        setSplash({ phase: 'hold', direction });
        applyBodyEdition(nextMode);
        setMode(nextMode);
        window.scrollTo({ top: 0, behavior: 'auto' });
        timersRef.current.push(
          window.setTimeout(() => {
            setSplash({ phase: 'idle', direction });
            isTransitioningRef.current = false;
          }, 260)
        );
        return;
      }

      setSplash({ phase: 'entering', direction });
      timersRef.current.push(
        window.setTimeout(() => {
          setSplash({ phase: 'hold', direction });
          applyBodyEdition(nextMode);
          setMode(nextMode);
          setScrollLocked(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
          if (nextMode === 'volt') {
            if (window.location.hash && window.location.hash !== DEMO_HASH) {
              previousHashRef.current = window.location.hash;
            }
            window.history.replaceState(null, '', DEMO_HASH);
          } else if (window.location.hash === DEMO_HASH) {
            window.history.replaceState(null, '', previousHashRef.current || '#trang-bia');
          }
        }, 270),
        window.setTimeout(() => setSplash({ phase: 'exiting', direction }), 540),
        window.setTimeout(() => {
          setSplash({ phase: 'idle', direction });
          isTransitioningRef.current = false;
        }, 860)
      );
    },
    [applyBodyEdition, clearTimers, mode]
  );

  useEffect(() => {
    applyBodyEdition(mode);
  }, [applyBodyEdition, mode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || isEditableTarget(e.target)) return;
      if (e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyV') {
        e.preventDefault();
        switchEdition();
      }
    };
    const onHashChange = () => {
      if (window.location.hash === DEMO_HASH && mode !== 'volt') switchEdition('volt');
      else if (window.location.hash !== DEMO_HASH && mode === 'volt') switchEdition('primary');
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
      clearTimers();
    };
  }, [clearTimers, mode, switchEdition]);

  return {
    mode,
    isVolt: mode === 'volt',
    splash,
    scrollLocked,
    setScrollLocked,
    switchEdition,
    enterVolt: () => switchEdition('volt'),
    exitVolt: () => switchEdition('primary'),
  };
}
```

=== FILE: src/volt-edition/hooks/useVoltFonts.ts ===
```ts
import { useEffect, useState } from 'react';

const VOLT_FONTS_ID = 'volt-edition-fonts';
const VOLT_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700&family=Playfair+Display:ital,wght@0,600;1,500;1,600&family=Space+Grotesk:wght@400;500;600;700&display=swap';

function ensurePreconnect(href: string, crossOrigin?: boolean) {
  if (typeof document === 'undefined') return;
  if (document.querySelector(`link[rel="preconnect"][href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'preconnect';
  link.href = href;
  if (crossOrigin) link.crossOrigin = 'anonymous';
  document.head.appendChild(link);
}

export function useVoltFonts(active: boolean) {
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    if (!active || typeof document === 'undefined') return;
    ensurePreconnect('https://fonts.googleapis.com');
    ensurePreconnect('https://fonts.gstatic.com', true);

    if (!document.getElementById(VOLT_FONTS_ID)) {
      const link = document.createElement('link');
      link.id = VOLT_FONTS_ID;
      link.rel = 'stylesheet';
      link.href = VOLT_FONTS_URL;
      document.head.appendChild(link);
    }

    let cancelled = false;
    const timeoutId = window.setTimeout(() => {
      if (!cancelled) setFontsReady(true);
    }, 2200);

    if (document.fonts?.ready?.then) {
      Promise.allSettled([
        document.fonts.load('700 48px "Barlow Condensed"'),
        document.fonts.load('600 16px "Space Grotesk"'),
        document.fonts.ready,
      ]).then(() => {
        if (!cancelled) {
          window.clearTimeout(timeoutId);
          setFontsReady(true);
        }
      });
    } else {
      setFontsReady(true);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [active]);

  return { fontsReady };
}
```

=== FILE: src/volt-edition/hooks/useVoltScrollProgress.ts ===
```ts
import { useEffect } from 'react';

export function useVoltScrollProgress(rootRef: React.RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    if (!active) return;
    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const root = rootRef.current;
      if (!root) return;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
      root.style.setProperty('--volt-scroll-y', `${Math.round(scrollY)}px`);
      root.style.setProperty('--volt-scroll-progress', progress.toFixed(4));
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [active, rootRef]);
}
```

=== FILE: src/volt-edition/data/voltAdapter.ts ===
```ts
import type { VoltEditionData, VoltPdfFile, VoltWeekItem } from '../types/volt';

const READ_STORAGE_KEY = 'portfolio_read_weeks_v1';

export function getReadWeekIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function markWeekRead(weekId: string): Set<string> {
  const current = getReadWeekIds();
  current.add(weekId);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(Array.from(current)));
      window.dispatchEvent(new CustomEvent('portfolio-read-change', { detail: { weekId } }));
    } catch {
      // Ignore storage quota errors
    }
  }
  return current;
}

export const VOLT_DEFAULT_PDFS: VoltPdfFile[] = [
  { id: 'pdf-01', weekIndex: '01', titleVi: 'Hồ sơ Tuần 01 · Tìm kiếm & Zotero', titleEn: 'Week 01 PDF · Search & Zotero', filename: 'Tuan-01.pdf', url: '/pdfs/Tuan-01.pdf' },
  { id: 'pdf-02', weekIndex: '02', titleVi: 'Hồ sơ Tuần 02 · Prompt Engineering', titleEn: 'Week 02 PDF · Prompt Engineering', filename: 'Tuan-02.pdf', url: '/pdfs/Tuan-02.pdf' },
  { id: 'pdf-03', weekIndex: '03', titleVi: 'Hồ sơ Tuần 03 · Làm việc nhóm & AI', titleEn: 'Week 03 PDF · Teamwork & AI', filename: 'Tuan-03.pdf', url: '/pdfs/Tuan-03.pdf' },
  { id: 'pdf-04', weekIndex: '04', titleVi: 'Hồ sơ Tuần 04 · Google Docs & Canva', titleEn: 'Week 04 PDF · Docs & Canva', filename: 'Tuan-04.pdf', url: '/pdfs/Tuan-04.pdf' },
  { id: 'pdf-05', weekIndex: '05', titleVi: 'Hồ sơ Tuần 05 · Infographic AI', titleEn: 'Week 05 PDF · AI Infographic', filename: 'Tuan-05.pdf', url: '/pdfs/Tuan-05.pdf' },
  { id: 'pdf-06', weekIndex: '06', titleVi: 'Hồ sơ Tuần 06 · Đạo đức AI', titleEn: 'Week 06 PDF · AI Ethics', filename: 'Tuan-06.pdf', url: '/pdfs/Tuan-06.pdf' },
  { id: 'pdf-07', weekIndex: '07', titleVi: 'Hồ sơ Tuần 07 · Tổng hợp & Phản tư', titleEn: 'Week 07 PDF · Synthesis', filename: 'Tuan-07.pdf', url: '/pdfs/Tuan-07.pdf' },
];

export const VOLT_FALLBACK_WEEKS: VoltWeekItem[] = [
  {
    id: 'week-01', indexLabel: '01', year: '2026', categoryKey: 'research',
    shortTitleVi: 'Tuần 01 · Tìm kiếm', shortTitleEn: 'Week 01 · Search',
    fullTitleVi: 'Tìm kiếm thông tin học thuật & quản lý tài liệu với Zotero',
    fullTitleEn: 'Academic Information Search & Zotero Workflow',
    skills: ['Search', 'Zotero', 'Verification'],
    coverImage: '/images/fig-01.jpg', coverAltVi: 'Minh họa Tuần 01', coverAltEn: 'Week 01 cover',
    isBrightScreenshot: false,
    summaryVi: 'Quy trình truy xuất nguồn học thuật, kiểm chứng tính xác thực và tổ chức thư mục trích dẫn.',
    summaryEn: 'Academic retrieval workflow, source verification, and citation library management.',
    evidenceImages: [], pdfPath: '/pdfs/Tuan-01.pdf', pdfFilename: 'Tuan-01.pdf',
  },
  {
    id: 'week-02', indexLabel: '02', year: '2026', categoryKey: 'ai',
    shortTitleVi: 'Tuần 02 · Prompting', shortTitleEn: 'Week 02 · Prompting',
    fullTitleVi: 'Thiết kế câu lệnh & khung tư duy R-C-T-E',
    fullTitleEn: 'Prompt Engineering & R-C-T-E Framework',
    skills: ['Prompting', 'Iteration'],
    coverImage: '/images/fig-01.jpg', coverAltVi: 'Minh họa Tuần 02', coverAltEn: 'Week 02 cover',
    isBrightScreenshot: true,
    summaryVi: 'Chuẩn hóa cấu trúc prompt để giảm ảo giác mô hình và nâng cao chất lượng phản hồi.',
    summaryEn: 'Standardizing prompt structure to reduce hallucinations and improve output quality.',
    evidenceImages: [], pdfPath: '/pdfs/Tuan-02.pdf', pdfFilename: 'Tuan-02.pdf',
  },
  {
    id: 'week-03', indexLabel: '03', year: '2026', categoryKey: 'ai',
    shortTitleVi: 'Tuần 03 · Làm việc nhóm', shortTitleEn: 'Week 03 · Teamwork',
    fullTitleVi: 'Điều phối quy trình làm việc nhóm cùng trợ lý AI',
    fullTitleEn: 'Collaborative Team Workflow with AI',
    skills: ['Teamwork', 'Docs'],
    coverImage: '/images/fig-01.jpg', coverAltVi: 'Minh họa Tuần 03', coverAltEn: 'Week 03 cover',
    isBrightScreenshot: true,
    summaryVi: 'Phân vai, đồng bộ biên bản và rà soát chéo sản phẩm học tập theo thời gian thực.',
    summaryEn: 'Role alignment, minutes synchronization, and peer review.',
    evidenceImages: [], pdfPath: '/pdfs/Tuan-03.pdf', pdfFilename: 'Tuan-03.pdf',
  },
  {
    id: 'week-04', indexLabel: '04', year: '2026', categoryKey: 'design',
    shortTitleVi: 'Tuần 04 · Tài liệu & Canva', shortTitleEn: 'Week 04 · Docs & Canva',
    fullTitleVi: 'Biên tập tài liệu chuyên sâu & trình bày trực quan',
    fullTitleEn: 'Editorial Documentation & Visual Presentation',
    skills: ['Google Docs', 'Canva'],
    coverImage: '/images/fig-01.jpg', coverAltVi: 'Minh họa Tuần 04', coverAltEn: 'Week 04 cover',
    isBrightScreenshot: true,
    summaryVi: 'Chuyển hóa báo cáo dài thành hệ thống trang trình bày rõ cấu trúc và phân cấp thị giác.',
    summaryEn: 'Transforming long reports into structured visual slides.',
    evidenceImages: [], pdfPath: '/pdfs/Tuan-04.pdf', pdfFilename: 'Tuan-04.pdf',
  },
  {
    id: 'week-05', indexLabel: '05', year: '2026', categoryKey: 'design',
    shortTitleVi: 'Tuần 05 · Infographic', shortTitleEn: 'Week 05 · Infographic',
    fullTitleVi: 'Thiết kế Infographic sức khỏe tinh thần với AI tạo sinh',
    fullTitleEn: 'Generative AI Mental Health Infographic',
    skills: ['Infographic', 'Visual System'],
    coverImage: '/images/fig-01.jpg', coverAltVi: 'Minh họa Tuần 05', coverAltEn: 'Week 05 cover',
    isBrightScreenshot: true,
    summaryVi: 'Trực quan hóa dữ liệu tâm lý học giáo dục theo hướng dễ đọc, nhân văn và chuẩn xác.',
    summaryEn: 'Visualizing educational psychology insights clearly and empathetically.',
    evidenceImages: [], pdfPath: '/pdfs/Tuan-05.pdf', pdfFilename: 'Tuan-05.pdf',
  },
  {
    id: 'week-06', indexLabel: '06', year: '2026', categoryKey: 'ethics',
    shortTitleVi: 'Tuần 06 · Đạo đức AI', shortTitleEn: 'Week 06 · AI Ethics',
    fullTitleVi: 'Liêm chính học thuật, bản quyền & trách nhiệm khi dùng AI',
    fullTitleEn: 'Academic Integrity, Attribution & AI Ethics',
    skills: ['Ethics', 'Accountability'],
    coverImage: '/images/fig-01.jpg', coverAltVi: 'Minh họa Tuần 06', coverAltEn: 'Week 06 cover',
    isBrightScreenshot: false,
    summaryVi: 'Nguyên tắc minh bạch nguồn hỗ trợ và giữ quyền tự chủ tư duy của người học.',
    summaryEn: 'Transparency principles and preserving human intellectual agency.',
    evidenceImages: [], pdfPath: '/pdfs/Tuan-06.pdf', pdfFilename: 'Tuan-06.pdf',
  },
  {
    id: 'week-07', indexLabel: '07', year: '2026', categoryKey: 'ethics',
    shortTitleVi: 'Tuần 07 · Tổng hợp', shortTitleEn: 'Week 07 · Synthesis',
    fullTitleVi: 'Tổng kết hành trình số & định hướng ứng dụng liên văn hóa',
    fullTitleEn: 'Digital Journey Synthesis & Cross-Cultural Outlook',
    skills: ['Portfolio', 'Reflection'],
    coverImage: '/images/fig-01.jpg', coverAltVi: 'Minh họa Tuần 07', coverAltEn: 'Week 07 cover',
    isBrightScreenshot: true,
    summaryVi: 'Đánh giá toàn bộ 7 tuần thực hành và kết nối công nghệ số với tâm lý học giáo dục.',
    summaryEn: 'Reflecting across all 7 weeks and connecting digital tools with educational psychology.',
    evidenceImages: [], pdfPath: '/pdfs/Tuan-07.pdf', pdfFilename: 'Tuan-07.pdf',
  },
];

export function buildVoltEditionData(): VoltEditionData {
  return {
    profile: {
      name: 'Nguyễn Tuấn Hưng',
      shortFirst: 'TUẤN',
      shortLast: 'HƯNG',
      studentId: '26042489',
      cohort: 'QH2026',
      university: 'ULIS-VNU',
      courseTitleVi: 'Nhập môn công nghệ số và ứng dụng trí tuệ nhân tạo',
      courseTitleEn: 'Introduction to Digital Technology & AI Applications',
      email: 'kayash0904@gmail.com',
      portfolioUrl: 'https://nguyentuanhung-portfolio.vercel.app/',
      portraitSrc: '/images/fig-01.jpg',
      portraitAltVi: 'Chân dung Nguyễn Tuấn Hưng — FIG. 01',
      portraitAltEn: 'Portrait of Nguyen Tuan Hung — FIG. 01',
    },
    quoteVi: 'Công nghệ chỉ thực sự có giá trị khi mở rộng chiều sâu thấu hiểu con người.',
    quoteEn: 'Technology matters most when it deepens human understanding.',
    aboutSubsections: [
      {
        id: 'about-01', indexLabel: '01',
        titleVi: 'Nền tảng học tập & xuất phát điểm',
        titleEn: 'Academic Foundations',
        bodyVi: ['Sinh viên khóa QH2026 tại Trường Đại học Ngoại ngữ – ĐHQGHN (ULIS), theo đuổi Tâm lý học giáo dục liên văn hóa.'],
        bodyEn: ['QH2026 undergraduate at ULIS-VNU studying intercultural educational psychology.'],
      },
      {
        id: 'about-02', indexLabel: '02',
        titleVi: 'Tư duy số & kiểm chứng',
        titleEn: 'Digital Literacy & Verification',
        bodyVi: ['Tiếp cận AI như công cụ cộng tác có kiểm soát: đối chiếu nguồn, lưu vết quy trình và giữ chuẩn mực học thuật.'],
        bodyEn: ['Treating AI as a verifiable collaborator with source checks and clear provenance.'],
      },
      {
        id: 'about-03', indexLabel: '03',
        titleVi: 'Kể chuyện trực quan',
        titleEn: 'Visual Storytelling',
        bodyVi: ['Kết hợp nhịp điệu biên tập, typography và chuyển động có chủ đích để người đọc nắm ý nhanh mà vẫn sâu.'],
        bodyEn: ['Pairing editorial pacing, typography, and purposeful motion for clarity.'],
      },
      {
        id: 'about-04', indexLabel: '04',
        titleVi: 'Liên kết thực tiễn',
        titleEn: 'Applied Practice',
        bodyVi: ['Toàn bộ 7 tuần bài tập và hồ sơ PDF được lưu trữ đồng bộ để tiện đối chiếu và lưu trữ dài hạn.'],
        bodyEn: ['All 7 weekly modules and PDF archives remain synchronized for review.'],
      },
    ],
    weeks: VOLT_FALLBACK_WEEKS,
    pdfs: VOLT_DEFAULT_PDFS,
    conclusionVi: [
      'Qua 7 tuần thực hành, portfolio này ghi lại cách sử dụng công nghệ số và AI có trách nhiệm trong bối cảnh giáo dục đại học.',
    ],
    conclusionEn: [
      'Across 7 weeks, this portfolio documents responsible digital and AI practice in higher education.',
    ],
    gratitudeLetter: {
      headingVi: 'Thư tri ân môn học',
      headingEn: 'Course Gratitude Letter',
      salutationVi: 'Kính gửi giảng viên và tập thể lớp,',
      salutationEn: 'Dear instructor and classmates,',
      paragraphsVi: [
        'Em xin trân trọng cảm ơn sự hướng dẫn tận tâm trong học phần Nhập môn công nghệ số và ứng dụng trí tuệ nhân tạo.',
        'Mỗi buổi thực hành đã giúp em rèn tính kỷ luật, khả năng đặt câu hỏi phản biện và tôn trọng liêm chính học thuật.',
      ],
      paragraphsEn: [
        'Thank you for your guidance throughout Introduction to Digital Technology & AI Applications.',
        'Each session strengthened my discipline, critical questioning, and academic integrity.',
      ],
      closingVi: 'Trân trọng, Nguyễn Tuấn Hưng (MSSV 26042489).',
      closingEn: 'Sincerely, Nguyen Tuan Hung (ID 26042489).',
    },
    relatedWork: {
      title: 'Khi nhà không phải là nơi để về',
      meta: 'Nhóm 10 · Lớp PSF1050_6',
      descriptionVi: 'Dự án phim ngắn tâm lý sinh viên khai thác áp lực học tập và kỳ vọng gia đình.',
      descriptionEn: 'Student psychological short film exploring academic stress and family expectations.',
    },
  };
}
```

=== FILE: src/volt-edition/components/VoltArchiveSplit.tsx ===
```tsx
import React, { useState } from 'react';
import type { VoltLang, VoltPdfFile } from '../types/volt';
import { VoltTopoBackground } from './VoltTopoBackground';

interface VoltArchiveSplitProps {
  lang: VoltLang;
  pdfs: VoltPdfFile[];
  onDownloadZip: () => Promise<void> | void;
}

export const VoltArchiveSplit: React.FC<VoltArchiveSplitProps> = ({
  lang,
  pdfs,
  onDownloadZip,
}) => {
  const [folderOpen, setFolderOpen] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleZip = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setStatusMsg(lang === 'vi' ? 'Đang ngoại tuyến, không thể tải gói ZIP.' : 'Offline: ZIP bundle unavailable.');
      return;
    }
    setZipBusy(true);
    setStatusMsg('');
    try {
      await onDownloadZip();
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <section id="volt-archive" data-volt-band="light" className="volt-section bg-[var(--volt-studio)] text-[var(--volt-ink)]">
      <VoltTopoBackground variant="light" />
      <div className="volt-inner relative z-10 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] items-start">
        <div className="flex flex-col gap-5">
          <h2 className="volt-display-vi text-[clamp(3rem,6vw,5.5rem)]">
            {lang === 'vi' ? (
              <>7 HỒ SƠ <span className="volt-chip-lime">PDF GỐC</span></>
            ) : (
              <>7 ORIGINAL <span className="volt-chip-lime">PDF FILES</span></>
            )}
          </h2>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleZip} disabled={zipBusy} className="volt-btn-lime">
              {zipBusy ? '...' : lang === 'vi' ? 'TẢI 7 PDF (.ZIP) ↗' : 'DOWNLOAD 7 PDF (.ZIP) ↗'}
            </button>
            <button
              type="button"
              onClick={() => setFolderOpen((v) => !v)}
              className="rounded-md border border-[#111210] px-4 py-2.5 text-xs font-bold uppercase"
            >
              {folderOpen
                ? lang === 'vi' ? 'Thu gọn thư mục bài tập' : 'Collapse folder'
                : lang === 'vi' ? 'Mở thư mục bài tập' : 'Open folder'}
            </button>
          </div>
          {statusMsg && <p className="text-xs font-semibold text-[#4A5C00]">{statusMsg}</p>}
        </div>

        <div className="divide-y divide-[#111210]/15 rounded-xl border border-[#111210]/15 bg-white/85">
          {pdfs.map((pdf) => (
            <div key={pdf.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-bold text-[#4A5C00]">{pdf.weekIndex}</span>
                <span className="text-sm font-medium truncate">
                  {lang === 'vi' ? pdf.titleVi : pdf.titleEn}
                </span>
              </div>
              <a
                href={encodeURI(pdf.url)}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 rounded border border-[#111210]/25 px-3 py-1.5 text-xs font-bold uppercase hover:bg-[#D2FF00]"
              >
                PDF ↗
              </a>
            </div>
          ))}
          {folderOpen && (
            <div className="px-5 py-3 text-xs font-mono text-[#4D5149] bg-[#EAEAE0]">
              /pdfs/ · {pdfs.length} files verified
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
```

=== FILE: src/volt-edition/components/VoltBlockWipeManifesto.tsx ===
```tsx
import React from 'react';
import type { VoltLang } from '../types/volt';
import { VoltTopoBackground } from './VoltTopoBackground';

export const VoltBlockWipeManifesto: React.FC<{ lang: VoltLang }> = ({ lang }) => (
  <section id="volt-manifesto" data-volt-band="olive" className="volt-section bg-[var(--volt-olive)] text-[var(--volt-light-ink)]">
    <VoltTopoBackground variant="olive" />
    <div className="volt-inner relative z-10 text-center flex flex-col items-center gap-3">
      {lang === 'vi' ? (
        <>
          <div className="volt-display-vi text-[clamp(2.4rem,6vw,6.2rem)]">TỪ NHỮNG KHUNG HÌNH</div>
          <div className="volt-display-vi text-[clamp(2.4rem,6vw,6.2rem)] text-[var(--volt-lime)]">HỌC TẬP ĐẦU TIÊN</div>
          <div className="volt-display-vi text-[clamp(2.4rem,6vw,6.2rem)]">
            ĐẾN <span className="italic font-serif lowercase text-[var(--volt-lime)]">sáng tạo</span> &amp; CÔNG NGHỆ SỐ
          </div>
        </>
      ) : (
        <>
          <div className="volt-display-vi text-[clamp(2.4rem,6vw,6.2rem)]">FROM EARLY CLASSROOM</div>
          <div className="volt-display-vi text-[clamp(2.4rem,6vw,6.2rem)] text-[var(--volt-lime)]">FOUNDATIONS</div>
          <div className="volt-display-vi text-[clamp(2.4rem,6vw,6.2rem)]">
            TO <span className="italic font-serif lowercase text-[var(--volt-lime)]">thoughtful</span> DIGITAL AI
          </div>
        </>
      )}
    </div>
  </section>
);
```

=== FILE: src/volt-edition/components/VoltCurtainSplash.tsx ===
```tsx
import React from 'react';
import type { VoltSplashState } from '../types/volt';
import { VoltMonogram } from './VoltMonogram';

export const VoltCurtainSplash: React.FC<{ splash: VoltSplashState }> = ({ splash }) => {
  if (splash.phase === 'idle') return null;

  return (
    <div
      className="volt-splash volt-no-print"
      data-phase={splash.phase}
      data-direction={splash.direction}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center justify-center gap-4 select-none">
        <VoltMonogram size={62} />
        <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#111210]">
          NGUYỄN TUẤN HƯNG · QH2026
        </span>
      </div>
    </div>
  );
};
```

=== FILE: src/volt-edition/components/VoltCurvedArchReveal.tsx ===
```tsx
import React from 'react';
import type { VoltLang } from '../types/volt';
import { VoltSignature } from './VoltSignature';

interface VoltCurvedArchRevealProps {
  lang: VoltLang;
  signatureName: string;
  onJumpWeek: (index: number) => void;
}

export const VoltCurvedArchReveal: React.FC<VoltCurvedArchRevealProps> = ({
  lang,
  signatureName,
  onJumpWeek,
}) => (
  <div data-volt-band="volt" className="bg-[var(--volt-studio)] pt-10">
    <div className="volt-no-print flex flex-wrap items-center justify-center gap-3 pb-10 px-4">
      {['01', '02', '03', '04', '05', '06', '07'].map((idx, i) => (
        <button
          key={idx}
          type="button"
          onClick={() => onJumpWeek(i)}
          className="rounded-full border border-[#111210]/30 px-3 py-1 font-mono text-xs font-bold hover:bg-[#D2FF00]"
        >
          {idx}
        </button>
      ))}
    </div>
    <div className="rounded-t-[var(--volt-radius-arch)] bg-[var(--volt-lime)] text-[var(--volt-ink)] px-[var(--volt-gutter)] pt-14 pb-10 flex flex-col items-center gap-4">
      <div className="w-full flex items-center justify-between text-[11px] font-mono font-bold uppercase">
        <span>QH2026</span>
        <span>{lang === 'vi' ? 'CHUYỂN TIẾP' : 'TRANSITION'}</span>
        <span>ULIS-VNU · 2026</span>
      </div>
      <VoltSignature name={signatureName} variant="ink-on-volt" />
    </div>
  </div>
);
```

=== FILE: src/volt-edition/components/VoltDualPillarSplit.tsx ===
```tsx
import React from 'react';
import type { VoltLang } from '../types/volt';

interface VoltDualPillarSplitProps {
  lang: VoltLang;
  onSelectCategory: (category: string) => void;
}

export const VoltDualPillarSplit: React.FC<VoltDualPillarSplitProps> = ({
  lang,
  onSelectCategory,
}) => (
  <section id="volt-split" data-volt-band="light" className="volt-section bg-[var(--volt-studio)] border-t border-[#111210]/10">
    <div className="volt-inner grid gap-6 md:grid-cols-3 items-center text-center">
      <button
        type="button"
        onClick={() => onSelectCategory('ethics')}
        className="group rounded-2xl border border-[#111210]/15 bg-[#161814] text-[#F4F4EE] p-8 flex flex-col items-center gap-3 hover:border-[#D2FF00]"
      >
        <span className="text-xs font-mono text-[#D2FF00]">01 · PILLAR</span>
        <span className="volt-display-vi text-4xl">{lang === 'vi' ? 'TÂM LÝ HỌC' : 'PSYCHOLOGY'}</span>
        <span className="volt-btn-lime text-xs">↗</span>
      </button>

      <div className="flex flex-col items-center gap-2">
        <span className="volt-chip-lime text-xs font-black px-3 py-1">×</span>
        <span className="text-xs uppercase tracking-[0.18em] text-[#4D5149]">
          {lang === 'vi' ? 'ĐỐI CHỨNG LIÊN NGÀNH' : 'INTERDISCIPLINARY SPLIT'}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onSelectCategory('ai')}
        className="group rounded-2xl border border-[#111210]/15 bg-[#161814] text-[#F4F4EE] p-8 flex flex-col items-center gap-3 hover:border-[#D2FF00]"
      >
        <span className="text-xs font-mono text-[#D2FF00]">02 · PILLAR</span>
        <span className="volt-display-vi text-4xl">{lang === 'vi' ? 'CÔNG NGHỆ SỐ' : 'DIGITAL AI'}</span>
        <span className="volt-btn-lime text-xs">↗</span>
      </button>
    </div>
  </section>
);
```

=== FILE: src/volt-edition/components/VoltFinaleFooter.tsx ===
```tsx
import React, { useState } from 'react';
import type { VoltLang } from '../types/volt';
import { VoltSignature } from './VoltSignature';
import { VoltTopoBackground } from './VoltTopoBackground';

interface VoltFinaleFooterProps {
  lang: VoltLang;
  name: string;
  email: string;
  portraitSrc: string;
  conclusion: string[];
  onNavigate: (anchor: string) => void;
  onOpenGratitude: () => void;
  onPrintPortfolio: () => void;
  onExitToPrimary: () => void;
}

export const VoltFinaleFooter: React.FC<VoltFinaleFooterProps> = ({
  lang,
  name,
  email,
  portraitSrc,
  conclusion,
  onNavigate,
  onOpenGratitude,
  onPrintPortfolio,
  onExitToPrimary,
}) => {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText(email);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer id="volt-finale" data-volt-band="olive" className="volt-section bg-[var(--volt-olive)] text-[var(--volt-light-ink)]">
      <VoltTopoBackground variant="olive" />
      <div className="volt-inner relative z-10 flex flex-col gap-12">
        <div className="text-center flex flex-col items-center gap-4">
          <VoltSignature name={name} variant="volt-on-dark" />
          <h2 className="volt-display-vi text-[clamp(2.8rem,6vw,5.8rem)]">
            {lang === 'vi' ? (
              <>KẾT LUẬN <span className="text-[var(--volt-lime)]">&amp; TRI ÂN</span></>
            ) : (
              <>CONCLUSION <span className="text-[var(--volt-lime)]">&amp; GRATITUDE</span></>
            )}
          </h2>
          {conclusion.map((line, i) => (
            <p key={i} className="max-w-2xl text-sm text-[#B6B9AF]">{line}</p>
          ))}
        </div>

        <div className="grid gap-8 md:grid-cols-3 items-center">
          <div className="flex flex-col gap-2 text-xs font-bold uppercase tracking-wider">
            <span className="text-[#B6B9AF]">{lang === 'vi' ? 'MỤC LỤC' : 'INDEX'}</span>
            <button type="button" onClick={() => onNavigate('#volt-hero')} className="text-left hover:text-[#D2FF00]">TRANG CHỦ</button>
            <button type="button" onClick={() => onNavigate('#volt-scrapbook')} className="text-left hover:text-[#D2FF00]">GIỚI THIỆU</button>
            <button type="button" onClick={() => onNavigate('#volt-projects')} className="text-left hover:text-[#D2FF00]">DỰ ÁN</button>
            <button type="button" onClick={() => onNavigate('#volt-archive')} className="text-left hover:text-[#D2FF00]">TỆP BÀI TẬP</button>
          </div>

          <div className="flex flex-col items-center gap-4">
            <img src={portraitSrc} alt={name} className="w-56 aspect-[4/5] object-cover object-top rounded-lg border border-[#F4F4EE]/20" />
            <div className="volt-no-print flex flex-wrap justify-center gap-2.5">
              <button type="button" onClick={onOpenGratitude} className="volt-btn-lime text-xs">
                {lang === 'vi' ? 'ĐỌC THƯ TRI ÂN ↗' : 'GRATITUDE LETTER ↗'}
              </button>
              <button type="button" onClick={onPrintPortfolio} className="rounded-md border border-[#F4F4EE]/30 px-4 py-2.5 text-xs font-bold uppercase hover:border-[#D2FF00]">
                {lang === 'vi' ? 'TẢI PDF PORTFOLIO' : 'PORTFOLIO PDF'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-xs font-bold uppercase tracking-wider md:text-right">
            <span className="text-[#B6B9AF]">{lang === 'vi' ? 'LIÊN HỆ' : 'CONTACT'}</span>
            <button type="button" onClick={copyEmail} className="md:text-right hover:text-[#D2FF00]">
              {copied ? 'COPIED ✓' : email}
            </button>
            <button type="button" onClick={onExitToPrimary} className="md:text-right text-[#D2FF00]">
              ↩ FIRE / 35MM (ALT+SHIFT+V)
            </button>
          </div>
        </div>

        <div className="border-t border-[#F4F4EE]/15 pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono text-[#B6B9AF]">
          <span>ULIS-VNU · QH2026 · MSSV 26042489 · ZOTERO · CANVA · VITE + REACT</span>
          <span>© 2026 {name}</span>
        </div>
      </div>
    </footer>
  );
};
```

=== FILE: src/volt-edition/components/VoltGratitudeModal.tsx ===
```tsx
import React, { useEffect, useState } from 'react';
import type { VoltEditionData, VoltLang } from '../types/volt';
import { VoltSignature } from './VoltSignature';

interface VoltGratitudeModalProps {
  open: boolean;
  lang: VoltLang;
  letter: VoltEditionData['gratitudeLetter'];
  signatureName: string;
  onClose: () => void;
}

export const VoltGratitudeModal: React.FC<VoltGratitudeModalProps> = ({
  open,
  lang,
  letter,
  signatureName,
  onClose,
}) => {
  const [stamped, setStamped] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const paragraphs = lang === 'vi' ? letter.paragraphsVi : letter.paragraphsEn;

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 p-4 md:p-8 flex items-center justify-center overflow-y-auto" role="dialog" aria-modal="true">
      <div className="w-full max-w-2xl rounded-xl border-t-4 border-[#D2FF00] bg-[#F4F4EE] text-[#111210] p-7 md:p-10 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="volt-display-vi text-3xl">{lang === 'vi' ? letter.headingVi : letter.headingEn}</h3>
          <button type="button" onClick={onClose} className="rounded border border-[#111210]/30 px-3 py-1 text-xs font-bold">×</button>
        </div>
        <p className="font-serif italic text-base">{lang === 'vi' ? letter.salutationVi : letter.salutationEn}</p>
        <div className="max-w-[65ch] space-y-3 text-sm leading-7">
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="pt-4 border-t border-[#111210]/15 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">{lang === 'vi' ? letter.closingVi : letter.closingEn}</p>
            <VoltSignature name={signatureName} variant="ink-on-light" />
          </div>
          <button
            type="button"
            onClick={() => setStamped((s) => !s)}
            className={`h-16 w-16 rounded-full border-2 border-[#111210] font-mono text-[10px] font-black transition-transform ${
              stamped ? 'scale-95 bg-[#D2FF00]' : 'bg-transparent'
            }`}
          >
            NTH · 26
          </button>
        </div>
      </div>
    </div>
  );
};
```

=== FILE: src/volt-edition/components/VoltHeader.tsx ===
```tsx
import React from 'react';
import type { VoltLang } from '../types/volt';
import { VoltMonogram } from './VoltMonogram';

interface VoltHeaderProps {
  shortFirst: string;
  shortLast: string;
  lang: VoltLang;
  isDarkHeader: boolean;
  menuOpen: boolean;
  onToggleLang: () => void;
  onToggleMenu: () => void;
  onJumpArchive: () => void;
  onJumpTop: () => void;
}

export const VoltHeader: React.FC<VoltHeaderProps> = ({
  shortFirst,
  shortLast,
  lang,
  isDarkHeader,
  menuOpen,
  onToggleLang,
  onToggleMenu,
  onJumpArchive,
  onJumpTop,
}) => (
  <header
    className="volt-header fixed top-0 left-0 right-0 z-[40] h-[var(--volt-header-h)] px-[var(--volt-gutter)] flex items-center justify-between pointer-events-none transition-colors duration-200"
    style={{ color: isDarkHeader ? '#F4F4EE' : '#111210' }}
  >
    <button
      type="button"
      onClick={onJumpTop}
      className="pointer-events-auto flex flex-col text-left leading-[0.86] tracking-[-0.02em] uppercase"
    >
      <span className="font-bold text-xs">{shortFirst}</span>
      <span className="font-black text-base">{shortLast}</span>
    </button>

    <button
      type="button"
      onClick={onJumpTop}
      className="pointer-events-auto rounded-md p-1.5"
      aria-label="Home"
    >
      <VoltMonogram size={26} />
    </button>

    <div className="pointer-events-auto flex items-center gap-2.5">
      <button
        type="button"
        onClick={onToggleLang}
        className="rounded-md border border-current/25 px-2.5 py-1.5 text-[11px] font-bold uppercase"
      >
        {lang === 'vi' ? 'VI | EN' : 'EN | VI'}
      </button>
      <button type="button" onClick={onJumpArchive} className="volt-btn-lime text-xs">
        {lang === 'vi' ? 'HỒ SƠ PDF' : 'PDF ARCHIVE'}
      </button>
      <button
        type="button"
        onClick={onToggleMenu}
        className="h-10 w-10 rounded-lg border-[1.5px] border-current flex flex-col items-center justify-center gap-1.5"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
      >
        <span className={`h-0.5 w-5 bg-current transition-transform ${menuOpen ? 'rotate-45 translate-y-1' : ''}`} />
        <span className={`h-0.5 w-5 bg-current transition-transform ${menuOpen ? '-rotate-45 -translate-y-1' : ''}`} />
      </button>
    </div>
  </header>
);
```

=== FILE: src/volt-edition/components/VoltHeroVisor.tsx ===
```tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { VoltLang } from '../types/volt';
import { VoltTopoBackground } from './VoltTopoBackground';

interface VoltHeroVisorProps {
  portraitSrc: string;
  portraitAlt: string;
  lang: VoltLang;
  onJumpProjects: () => void;
}

const TRAIL_COUNT = 7;

export const VoltHeroVisor: React.FC<VoltHeroVisorProps> = ({
  portraitSrc,
  portraitAlt,
  lang,
  onJumpProjects,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const circleRefs = useRef<Array<SVGCircleElement | null>>([]);
  const domeRef = useRef<SVGSVGElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const activeRef = useRef(false);
  const targetRef = useRef({ x: 0.5, y: 0.36 });
  const nodesRef = useRef(Array.from({ length: TRAIL_COUNT }, () => ({ x: 0.5, y: 0.36, r: 0 })));
  const [interacted, setInteracted] = useState(false);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const w = stage.clientWidth || 1;
    const baseR = Math.max(64, Math.min(132, w * 0.16));
    let anyVisible = false;

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const n = nodesRef.current[i];
      const goal = i === 0 ? targetRef.current : nodesRef.current[i - 1];
      const factor = activeRef.current ? Math.max(0.08, 0.24 - i * 0.024) : 0.14;
      n.x += (goal.x - n.x) * factor;
      n.y += (goal.y - n.y) * factor;
      const desiredR = activeRef.current ? baseR * (1 - i * 0.125) : 0;
      n.r += (desiredR - n.r) * (activeRef.current ? 0.18 : 0.11);
      if (n.r > 1.2) anyVisible = true;

      const el = circleRefs.current[i];
      if (el) {
        el.setAttribute('cx', (n.x * 1000).toFixed(1));
        el.setAttribute('cy', (n.y * 1000).toFixed(1));
        el.setAttribute('r', ((n.r / w) * 1000).toFixed(1));
      }
    }

    if (domeRef.current) {
      domeRef.current.style.transform = `translate3d(${((0.5 - targetRef.current.x) * 10).toFixed(1)}px, ${((0.5 - targetRef.current.y) * 8).toFixed(1)}px, 0)`;
    }

    if (activeRef.current || anyVisible) {
      rafRef.current = window.requestAnimationFrame(tick);
    } else {
      stopLoop();
    }
  }, [stopLoop]);

  const handlePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    targetRef.current = {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
    activeRef.current = true;
    if (!interacted) setInteracted(true);
    if (rafRef.current === null) rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => () => stopLoop(), [stopLoop]);

  return (
    <section
      id="volt-hero"
      data-volt-band="light"
      className="relative min-h-[100dvh] flex items-end justify-center overflow-hidden bg-[var(--volt-studio)]"
      onPointerMove={handlePointer}
      onPointerEnter={handlePointer}
      onPointerLeave={() => {
        activeRef.current = false;
        if (rafRef.current === null) rafRef.current = window.requestAnimationFrame(tick);
      }}
    >
      <VoltTopoBackground variant="light" />
      <div ref={stageRef} className="relative z-10 w-[min(92vw,760px)] h-[min(88dvh,860px)] select-none">
        <img src={portraitSrc} alt={portraitAlt} loading="eager" decoding="sync" className="w-full h-full object-cover object-top" />
        <svg ref={domeRef} viewBox="0 0 1000 1000" className="pointer-events-none absolute inset-0 w-full h-full" aria-hidden="true">
          <defs>
            <mask id="volt-visor-trail-mask">
              <rect width="1000" height="1000" fill="#000000" />
              {Array.from({ length: TRAIL_COUNT }).map((_, idx) => (
                <circle key={idx} ref={(el) => { circleRefs.current[idx] = el; }} cx="500" cy="360" r="0" fill="#FFFFFF" />
              ))}
            </mask>
          </defs>
          <path d="M270 360 C270 150, 730 150, 730 360 C730 465, 675 530, 500 555 C325 530, 270 465, 270 360 Z" fill="none" stroke="rgba(17,18,16,0.18)" strokeWidth="2" />
          <g mask="url(#volt-visor-trail-mask)">
            <rect x="255" y="185" width="490" height="260" rx="110" fill="#111210" />
            <rect x="285" y="265" width="430" height="96" rx="48" fill="#D2FF00" fillOpacity="0.92" />
            <text x="500" y="326" textAnchor="middle" fill="#111210" fontSize="48" fontWeight="900" letterSpacing="12">NTH · 26 · AI</text>
          </g>
        </svg>
      </div>
      <button type="button" onClick={onJumpProjects} className="volt-no-print hidden sm:flex flex-col items-start gap-1 fixed left-8 bottom-7 z-20 rounded-xl border border-[#111210]/15 bg-white/90 px-4 py-3 text-left text-[#111210]">
        <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#4D5149]">{lang === 'vi' ? 'TRANG KẾ' : 'NEXT SECTION'}</span>
        <span className="text-xs font-bold uppercase">{lang === 'vi' ? 'DỰ ÁN · 01–07 ↗' : 'PROJECTS · 01–07 ↗'}</span>
      </button>
      <div className="volt-no-print pointer-events-none fixed right-8 bottom-7 z-20 rounded-full border border-[#111210]/20 bg-[#F4F4EE]/90 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#4D5149]">
        {interacted ? 'ULIS-VNU · QH2026' : lang === 'vi' ? 'RÊ CHUỘT LÊN ẢNH ĐỂ MỞ LỚP ĐỒ HỌA' : 'MOVE CURSOR TO REVEAL'}
      </div>
    </section>
  );
};
```

=== FILE: src/volt-edition/components/VoltLightbox.tsx ===
```tsx
import React, { useEffect, useState } from 'react';

interface VoltLightboxProps {
  src: string | null;
  caption?: string;
  onClose: () => void;
}

export const VoltLightbox: React.FC<VoltLightboxProps> = ({ src, caption, onClose }) => {
  const [backdrop, setBackdrop] = useState<'#10110F' | '#2A2623' | '#F4F4EE'>('#10110F');
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col items-center justify-between p-5"
      style={{ background: backdrop }}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex items-center gap-3">
        {(['#10110F', '#2A2623', '#F4F4EE'] as const).map((bg) => (
          <button
            key={bg}
            type="button"
            onClick={() => setBackdrop(bg)}
            className="h-5 w-5 rounded-full border border-[#D2FF00]"
            style={{ background: bg }}
            aria-label={`Backdrop ${bg}`}
          />
        ))}
        <button type="button" onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))} className="rounded bg-[#D2FF00] px-2.5 py-1 text-xs font-bold text-[#111210]">+</button>
        <button type="button" onClick={() => setZoom(1)} className="rounded border border-[#D2FF00] px-2.5 py-1 text-xs font-bold text-[#D2FF00]">100%</button>
        <button type="button" onClick={onClose} className="rounded border border-[#D2FF00] px-3 py-1 text-xs font-bold text-[#D2FF00]">×</button>
      </div>
      <div className="overflow-auto max-h-[75vh] max-w-[90vw] flex items-center justify-center">
        <img src={src} alt={caption || 'Preview'} style={{ transform: `scale(${zoom})` }} className="max-h-[72vh] object-contain transition-transform" />
      </div>
      {caption && <p className="text-xs font-mono text-[#D2FF00]">{caption}</p>}
    </div>
  );
};
```

=== FILE: src/volt-edition/components/VoltMarqueeStatement.tsx ===
```tsx
import React from 'react';
import type { VoltLang } from '../types/volt';
import { VoltSignature } from './VoltSignature';
import { VoltTopoBackground } from './VoltTopoBackground';

interface VoltMarqueeStatementProps {
  lang: VoltLang;
  portraitSrc: string;
  signatureName: string;
}

export const VoltMarqueeStatement: React.FC<VoltMarqueeStatementProps> = ({
  lang,
  portraitSrc,
  signatureName,
}) => {
  const lineA =
    lang === 'vi'
      ? 'NHẬP MÔN CÔNG NGHỆ SỐ · ULIS-VNU · QH2026 · '
      : 'DIGITAL TECHNOLOGY · ULIS-VNU · QH2026 · ';
  const lineB =
    lang === 'vi'
      ? 'ỨNG DỤNG TRÍ TUỆ NHÂN TẠO · TƯ DUY PHẢN BIỆN · '
      : 'APPLIED AI WORKFLOWS · CRITICAL THINKING · ';

  return (
    <section id="volt-marquee" data-volt-band="olive" className="relative min-h-[85dvh] bg-[var(--volt-olive)] text-[var(--volt-light-ink)] overflow-hidden flex items-center justify-center py-24">
      <VoltTopoBackground variant="olive" />
      <div className="relative z-10 w-full flex flex-col gap-6 select-none">
        <div className="volt-marquee-track volt-marquee-left volt-display-vi text-[clamp(3.6rem,10vw,10rem)] opacity-80">
          <span>{lineA.repeat(4)}</span>
          <span>{lineA.repeat(4)}</span>
        </div>
        <div className="relative mx-auto w-[min(86vw,440px)] aspect-[4/5] rounded-md overflow-hidden border border-[#F4F4EE]/15">
          <img src={portraitSrc} alt={signatureName} className="w-full h-full object-cover object-top grayscale contrast-125" />
          <div className="absolute inset-0 bg-[#262B22]/35 flex items-center justify-center p-4">
            <VoltSignature name={signatureName} variant="volt-on-dark" />
          </div>
        </div>
        <div className="volt-marquee-track volt-marquee-right volt-display-vi text-[clamp(3.6rem,10vw,10rem)] opacity-45">
          <span>{lineB.repeat(4)}</span>
          <span>{lineB.repeat(4)}</span>
        </div>
      </div>
    </section>
  );
};
```

=== FILE: src/volt-edition/components/VoltMenuDrawer.tsx ===
```tsx
import React, { useEffect } from 'react';
import type { VoltLang } from '../types/volt';

interface VoltMenuDrawerProps {
  open: boolean;
  lang: VoltLang;
  email: string;
  onClose: () => void;
  onNavigate: (anchor: string) => void;
  onOpenGratitude: () => void;
  onPrintPortfolio: () => void;
  onExitToPrimary: () => void;
}

export const VoltMenuDrawer: React.FC<VoltMenuDrawerProps> = ({
  open,
  lang,
  email,
  onClose,
  onNavigate,
  onOpenGratitude,
  onPrintPortfolio,
  onExitToPrimary,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const items = [
    { id: '01', label: lang === 'vi' ? 'TRANG CHỦ' : 'HOME', anchor: '#volt-hero' },
    { id: '02', label: lang === 'vi' ? 'GIỚI THIỆU' : 'ABOUT', anchor: '#volt-scrapbook' },
    { id: '03', label: lang === 'vi' ? 'DỰ ÁN (01–07)' : 'PROJECTS (01–07)', anchor: '#volt-projects' },
    { id: '04', label: lang === 'vi' ? 'TỆP BÀI TẬP' : 'PDF ARCHIVE', anchor: '#volt-archive' },
    { id: '05', label: lang === 'vi' ? 'KẾT LUẬN' : 'CONCLUSION', anchor: '#volt-finale' },
  ];

  return (
    <div
      className="volt-menu-drawer fixed inset-0 z-[60] bg-[#262B22] text-[#F4F4EE] px-[var(--volt-gutter)] py-24 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="volt-inner grid gap-10 md:grid-cols-[1.4fr_0.8fr] items-start">
        <nav className="flex flex-col gap-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onClose();
                onNavigate(item.anchor);
              }}
              className="group flex items-baseline gap-4 text-left volt-display-vi text-[clamp(2.2rem,5vw,4.5rem)] hover:text-[#D2FF00]"
            >
              <span className="text-sm font-mono text-[#D2FF00]">{item.id}</span>
              <span>{item.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenGratitude();
            }}
            className="flex items-baseline gap-4 text-left volt-display-vi text-[clamp(2.2rem,5vw,4.5rem)] text-[#D2FF00]"
          >
            <span className="text-sm font-mono">06</span>
            <span>{lang === 'vi' ? 'THƯ TRI ÂN' : 'GRATITUDE'}</span>
          </button>
        </nav>

        <div className="rounded-xl border border-[#F4F4EE]/15 bg-[#161814] p-6 flex flex-col gap-4">
          <div className="text-xs uppercase tracking-widest text-[#B6B9AF]">
            Nguyễn Tuấn Hưng · 26042489 · QH2026
          </div>
          <button type="button" onClick={onPrintPortfolio} className="volt-btn-lime justify-center">
            {lang === 'vi' ? 'Tải PDF Portfolio' : 'Download Portfolio PDF'}
          </button>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(email)}
            className="rounded-md border border-[#F4F4EE]/20 px-4 py-2.5 text-xs font-semibold uppercase hover:border-[#D2FF00]"
          >
            {email}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onExitToPrimary();
            }}
            className="rounded-md border border-[#D2FF00]/60 px-4 py-2.5 text-xs font-bold uppercase text-[#D2FF00]"
          >
            ↩ Fire / 35mm (Alt + Shift + V)
          </button>
        </div>
      </div>
    </div>
  );
};
```

=== FILE: src/volt-edition/components/VoltMonogram.tsx ===
```tsx
import React from 'react';

interface VoltMonogramProps {
  size?: number;
  className?: string;
  label?: string;
}

export const VoltMonogram: React.FC<VoltMonogramProps> = ({
  size = 28,
  className = '',
  label = 'NTH',
}) => (
  <svg
    width={Math.round(size * 1.5)}
    height={size}
    viewBox="0 0 96 64"
    fill="currentColor"
    className={className}
    role="img"
    aria-label={label}
  >
    <path d="M4 56V8h11l19 30V8h10v48H33L14 26v30H4zm46-48h30v9H69v39H59V17H50V8zm34 0h8v48h-8V36h-6v-8h6V8z" />
  </svg>
);
```

=== FILE: src/volt-edition/components/VoltProjectsGrid.tsx ===
```tsx
import React, { useMemo, useState } from 'react';
import type { VoltLang, VoltWeekItem } from '../types/volt';
import { VoltTopoBackground } from './VoltTopoBackground';

interface VoltProjectsGridProps {
  lang: VoltLang;
  weeks: VoltWeekItem[];
  readIds: Set<string>;
  activeCategory: string;
  onChangeCategory: (category: string) => void;
  onOpenWeek: (week: VoltWeekItem) => void;
}

export const VoltProjectsGrid: React.FC<VoltProjectsGridProps> = ({
  lang,
  weeks,
  readIds,
  activeCategory,
  onChangeCategory,
  onOpenWeek,
}) => {
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set(weeks.map((w) => w.categoryKey));
    return ['all', ...Array.from(set)];
  }, [weeks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return weeks.filter((w) => {
      const matchCat = activeCategory === 'all' || w.categoryKey === activeCategory;
      const text = `${w.shortTitleVi} ${w.shortTitleEn} ${w.fullTitleVi} ${w.skills.join(' ')}`.toLowerCase();
      return matchCat && (!q || text.includes(q));
    });
  }, [activeCategory, query, weeks]);

  return (
    <section id="volt-projects" data-volt-band="carbon" className="volt-section bg-[var(--volt-carbon)] text-[var(--volt-light-ink)]">
      <VoltTopoBackground variant="carbon" />
      <div className="volt-inner relative z-10 flex flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <h2 className="volt-display-vi text-4xl">{lang === 'vi' ? 'DỰ ÁN · 01–07' : 'PROJECTS · 01–07'}</h2>
            <span className="text-xs font-mono text-[#D2FF00]">
              {lang === 'vi' ? 'Đã xem' : 'Read'}: {readIds.size}/{weeks.length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeCategory(cat)}
                className={`rounded-md border px-3 py-1.5 text-xs font-bold uppercase ${
                  activeCategory === cat
                    ? 'bg-[#D2FF00] text-[#111210] border-[#D2FF00]'
                    : 'border-[#2A2E27] text-[#B6B9AF] hover:border-[#D2FF00]'
                }`}
              >
                {cat === 'all' ? (lang === 'vi' ? 'Tất cả' : 'All') : cat}
              </button>
            ))}
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'vi' ? 'Lọc tuần...' : 'Filter...'}
              className="rounded-md border border-[#2A2E27] bg-[#161814] px-3 py-1.5 text-xs text-[#F4F4EE] focus:border-[#D2FF00] outline-none"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((week) => {
            const isRead = readIds.has(week.id);
            return (
              <button
                key={week.id}
                type="button"
                onClick={() => onOpenWeek(week)}
                className="group rounded-[10px] border border-[#2A2E27] bg-[#161814] p-4 text-left flex flex-col justify-between gap-4 hover:border-[#D2FF00] hover:-translate-y-1 transition-transform"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-[#10110F]">
                  <img
                    src={week.coverImage}
                    alt={lang === 'vi' ? week.coverAltVi : week.coverAltEn}
                    className="h-full w-full object-cover"
                  />
                  {week.isBrightScreenshot && (
                    <div className="absolute inset-0 bg-[#10110F]/25 group-hover:opacity-0 transition-opacity" />
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold truncate">
                    {lang === 'vi' ? week.shortTitleVi : week.shortTitleEn}
                  </span>
                  <span className="flex items-center gap-2 text-xs font-mono text-[#D2FF00]">
                    {week.indexLabel} · {week.year}
                    {isRead && (
                      <span
                        className="inline-block h-2 w-2 rounded-full bg-[#D2FF00]"
                        title={lang === 'vi' ? 'Đã xem' : 'Viewed'}
                        aria-label={lang === 'vi' ? 'Đã xem' : 'Viewed'}
                      />
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
```

=== FILE: src/volt-edition/components/VoltScrapbookAbout.tsx ===
```tsx
import React from 'react';
import type { VoltAboutSubsection, VoltLang } from '../types/volt';
import { VoltSignature } from './VoltSignature';
import { VoltTopoBackground } from './VoltTopoBackground';

interface VoltScrapbookAboutProps {
  lang: VoltLang;
  quote: string;
  signatureName: string;
  subsections: VoltAboutSubsection[];
  relatedWork?: { title: string; meta: string; descriptionVi: string; descriptionEn: string };
}

export const VoltScrapbookAbout: React.FC<VoltScrapbookAboutProps> = ({
  lang,
  quote,
  signatureName,
  subsections,
  relatedWork,
}) => (
  <>
    <section data-volt-band="olive" className="volt-section bg-[var(--volt-olive)] text-[var(--volt-light-ink)] text-center">
      <VoltTopoBackground variant="olive" />
      <div className="volt-inner relative z-10 max-w-3xl flex flex-col items-center gap-6">
        <blockquote className="font-serif italic text-[clamp(1.35rem,2.4vw,2.2rem)] leading-relaxed">
          “{quote}”
        </blockquote>
        <VoltSignature name={signatureName} variant="volt-on-dark" />
      </div>
    </section>

    <section id="volt-scrapbook" data-volt-band="light" className="volt-section bg-[var(--volt-studio)] text-[var(--volt-ink)]">
      <VoltTopoBackground variant="light" />
      <div className="volt-inner relative z-10 grid gap-8 md:grid-cols-2">
        {subsections.map((sub) => {
          const bodies = lang === 'vi' ? sub.bodyVi : sub.bodyEn;
          return (
            <article key={sub.id} className="rounded-xl border border-[#111210]/15 bg-white/85 p-7 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="volt-chip-lime text-xs font-black">{sub.indexLabel}</span>
                <span className="text-[11px] font-mono text-[#4D5149]">ULIS-VNU</span>
              </div>
              <h3 className="volt-display-vi text-2xl">{lang === 'vi' ? sub.titleVi : sub.titleEn}</h3>
              {bodies.map((p, i) => (
                <p key={i} className="text-sm leading-relaxed text-[#111210]/85">{p}</p>
              ))}
            </article>
          );
        })}
        {relatedWork && (
          <article className="md:col-span-2 rounded-xl border border-[#111210]/20 bg-[#EAEAE0] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#4A5C00]">{relatedWork.meta}</div>
              <h4 className="font-serif italic text-xl font-semibold">{relatedWork.title}</h4>
              <p className="text-sm text-[#111210]/80 mt-1">
                {lang === 'vi' ? relatedWork.descriptionVi : relatedWork.descriptionEn}
              </p>
            </div>
          </article>
        )}
      </div>
    </section>
  </>
);
```

=== FILE: src/volt-edition/components/VoltSignature.tsx ===
```tsx
import React, { useState } from 'react';

interface VoltSignatureProps {
  name?: string;
  variant?: 'volt-on-dark' | 'ink-on-volt' | 'ink-on-light';
  className?: string;
}

export const VoltSignature: React.FC<VoltSignatureProps> = ({
  name = 'Nguyễn Tuấn Hưng',
  variant = 'volt-on-dark',
  className = '',
}) => {
  const [replayKey, setReplayKey] = useState(0);
  const strokeColor =
    variant === 'volt-on-dark' ? '#D2FF00' : '#111210';

  return (
    <div className={`group relative inline-flex items-center gap-3 ${className}`}>
      <svg
        key={replayKey}
        viewBox="0 0 420 96"
        className="h-14 w-auto overflow-visible"
        role="img"
        aria-label={name}
      >
        <path
          d="M14 70 C28 24, 46 22, 54 68 C66 36, 82 32, 92 66"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M126 68 C144 38, 174 36, 196 66 C214 42, 238 40, 256 66"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M286 68 C306 30, 338 28, 358 66 C374 44, 392 44, 406 64"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M18 82 Q212 74 404 80"
          fill="none"
          stroke={variant === 'ink-on-light' ? '#4A5C00' : strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <button
        type="button"
        onClick={() => setReplayKey((k) => k + 1)}
        className="volt-no-print opacity-0 group-hover:opacity-100 focus-visible:opacity-100 rounded-full border border-current/30 px-2 py-1 text-[10px] font-bold uppercase transition-opacity"
        title="Replay signature"
      >
        ↻
      </button>
    </div>
  );
};
```

=== FILE: src/volt-edition/components/VoltTopoBackground.tsx ===
```tsx
import React from 'react';

interface VoltTopoBackgroundProps {
  variant?: 'light' | 'olive' | 'carbon';
}

const STROKE_MAP: Record<NonNullable<VoltTopoBackgroundProps['variant']>, string> = {
  light: 'rgba(17,18,16,0.085)',
  olive: 'rgba(244,244,238,0.085)',
  carbon: 'rgba(210,255,0,0.045)',
};

export const VoltTopoBackground: React.FC<VoltTopoBackgroundProps> = ({
  variant = 'light',
}) => (
  <svg
    className="volt-topo-bg pointer-events-none absolute inset-0 h-full w-full"
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M-80 140C180 40 420 260 720 170C1020 80 1240 240 1520 130"
      stroke={STROKE_MAP[variant]}
      strokeWidth="1.25"
    />
    <path
      d="M-80 390C220 310 470 520 790 420C1090 325 1290 480 1520 370"
      stroke={STROKE_MAP[variant]}
      strokeWidth="1.25"
    />
    <path
      d="M-80 680C260 610 530 810 860 690C1140 590 1320 730 1520 640"
      stroke={STROKE_MAP[variant]}
      strokeWidth="1.25"
    />
  </svg>
);
```

=== FILE: src/volt-edition/components/VoltWeekReaderModal.tsx ===
```tsx
import React, { useEffect, useState } from 'react';
import type { VoltLang, VoltWeekItem } from '../types/volt';

interface VoltWeekReaderModalProps {
  week: VoltWeekItem | null;
  lang: VoltLang;
  onClose: () => void;
}

export const VoltWeekReaderModal: React.FC<VoltWeekReaderModalProps> = ({
  week,
  lang,
  onClose,
}) => {
  const [paperLight, setPaperLight] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!week) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [week, onClose]);

  if (!week) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 p-4 md:p-8 flex items-center justify-center overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full max-w-3xl rounded-2xl border p-6 md:p-8 ${
          paperLight
            ? 'bg-[#F4F4EE] text-[#111210] border-[#111210]/20'
            : 'bg-[#161814] text-[#F4F4EE] border-[#2A2E27]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/15 pb-4">
          <div>
            <span className="text-xs font-mono text-[#D2FF00] mr-3">N° {week.indexLabel}</span>
            <h3 className="inline text-xl font-bold">
              {lang === 'vi' ? week.fullTitleVi : week.fullTitleEn}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setScale((s) => Math.max(0.9, Number((s - 0.1).toFixed(2))))} className="rounded border border-current/25 px-2 py-1 text-xs">A-</button>
            <button type="button" onClick={() => setScale((s) => Math.min(1.25, Number((s + 0.1).toFixed(2))))} className="rounded border border-current/25 px-2 py-1 text-xs">A+</button>
            <button type="button" onClick={() => setPaperLight((v) => !v)} className="rounded border border-current/25 px-2.5 py-1 text-xs">
              {paperLight ? 'Carbon' : 'Paper'}
            </button>
            <button type="button" onClick={onClose} className="rounded border border-current/25 px-3 py-1 text-xs font-bold">×</button>
          </div>
        </div>

        <div className="mt-6 max-w-[65ch] space-y-4" style={{ fontSize: `${scale}rem` }}>
          <p className="leading-relaxed">{lang === 'vi' ? week.summaryVi : week.summaryEn}</p>
          {week.pdfPath && (
            <a href={encodeURI(week.pdfPath)} target="_blank" rel="noreferrer" className="volt-btn-lime text-xs">
              {lang === 'vi' ? 'Mở PDF gốc tuần này ↗' : 'Open original PDF ↗'}
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
```
