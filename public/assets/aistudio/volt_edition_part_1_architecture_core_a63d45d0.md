### PART 1 OF 3 — EASTER EGG "VOLT STUDIO EDITION" (`Alt + Shift + V` / `#demo-volt-edition`): ARCHITECTURE, DESIGN SYSTEM, DATA CONTRACT, SPLASH CURTAIN, HEADER, MENU DRAWER & SIGNATURE

You are a Principal Creative Frontend Developer, Motion Systems Architect, and Design Engineer. We are building a **complete, isolated alternate-universe visual concept** for **Nguyễn Tuấn Hưng**'s personal university portfolio (`MSSV: 26042489`, `QH2026`, `ULIS-VNU`, `kayash0904@gmail.com`, `https://nguyentuanhung-portfolio.vercel.app/`), triggered as a hidden **Easter Egg via `Alt + Shift + V`** AND previewable directly at hash route **`#demo-volt-edition`**.

This implementation is divided cleanly into **3 sequential parts**. In **PART 1**, scaffold the isolated architecture, design tokens, font loading, single-source-of-truth data adapter, global Easter Egg controller, `#D2FF00` stencil `NTH` splash curtain transition, top sticky color-adaptive header, full-screen editorial menu drawer, static topographic contour background system, and the 6-stroke parallel neon-volt `Nguyễn Tuấn Hưng` cursive signature component.

**DO NOT build Part 2 or Part 3 section UI bodies yet**—leave clean lazy/placeholder imports for them ONLY if needed to pass TypeScript compilation, OR mount Part 1's shell with clean labeled section anchors (`#volt-hero`, `#volt-marquee`, `#volt-manifesto`, `#volt-scrapbook`, `#volt-split`, `#volt-projects`, `#volt-archive`, `#volt-arch`, `#volt-finale`) so Part 2 and Part 3 drop straight in with zero refactoring.

---

#### 1.1 ABSOLUTE PRESERVATION & EXCLUSION INVARIANTS (ZERO REGRESSIONS)

1. **Zero Impact on Primary Portfolio (`Obsidian / Fire & 35mm Film`):**
   - Do **NOT** modify, delete, refactor, restyle, or re-theme `#trang-bia`, inner tabs (`Giới Thiệu`, `Dự Án`, `Kết Luận`, `Tệp bài tập`), the 6 silky-white traveling glints on the `Portfolio` wordmark, the existing golden cursive signature, the calm `480ms–620ms` crossfade transitions, the 3D deck flip Z-isolation fix (`Lật mặt sau` / `Lật mặt trước`), the clean folder toggle (`Mở thư mục bài tập`), `#demo-film-reel`, `#demo-p-portal`, the `useOpticsEngine` governor, or the Web Worker particle engine.
   - Keep **100% of Volt Edition code** inside `src/volt-edition/` plus a tiny lightweight integration hook in `App.tsx` (lazy-loaded with `React.lazy(() => import('./volt-edition/VoltApp'))` so the primary portfolio's initial JS bundle grows by `< 1.5 KB` gzipped when the Easter Egg is never activated).
   - Scope **every single CSS rule** inside `src/volt-edition/styles/volt.css` under `.volt-root` (or `[data-edition="volt"]`) using custom properties prefixed `--volt-*`. **NEVER** leak global resets, `body` background overrides, scrollbar rules, or `@font-face` conflicts onto the Fire/35mm Edition!
2. **Single Source of Truth (100% Real Content Parity):**
   - All text strings, `VI | EN` translations, portrait URL (`FIG. 01`), weekly assignment metadata (`N° 01` → `N° 07`), rich weekly report bodies, evidence screenshots, 7 original PDF filenames/paths, `.zip` bundler verification logic, `Thư tri ân môn học` body text, and the golden **`Đã xem`** `localStorage` read-state key **MUST** be imported directly from the primary portfolio's existing data modules/hooks.
   - **Zero fake racing/F1/sponsor text:** Strictly **FORBIDDEN** to include any word, SVG, or asset referencing `Lando Norris`, `Norris`, `LN4`, `McLaren`, `F1`, `Formula 1`, `British GP`, `Silverstone`, `Android`, `Google sponsor`, `Monster Energy`, `Uber`, `Ralph Lauren`, `Bell Helmets`, `Quadrant`, `TUMI`, `New Era`, or racing helmets/cars. Every motif must belong authentically to **Nguyễn Tuấn Hưng · ULIS-VNU · QH2026 · Tâm lý học giáo dục liên văn hóa · Nhập môn công nghệ số & Ứng dụng AI · 2026**.
3. **Deleted Features Stay Permanently Deleted (In BOTH Editions):**
   - Do **NOT** create, port, or stub any of these removed features inside `src/volt-edition/`:
     - Presentation Mode (`Trình chiếu`)
     - Prompt Library (`Thư viện Prompt`)
     - `Sao chép link tuần`
     - `· NMCNS` beside Cover navbar branding
     - `( TÂM LÝ HỌC GIÁO DỤC LIÊN VĂN HÓA )` redundant extra subtitle directly below `Giới Thiệu`
     - Scattered camera specs (`FIG. 00`, `35MM`, `F/2.0`, `ISO`) around Cover wordmarks
     - `"Nghe tóm tắt"` / Web Speech API (`window.speechSynthesis`)
     - Local Instructor Scratchpad (`Ghi chú riêng` / `.txt` export)
     - Interactive Rubric Self-Check Matrix
     - `"Sao chép tóm tắt bài"` Markdown/LMS feedback copy button (keep `kayash0904@gmail.com` email copy!)
     - Favorite Pinning (`Ghim bài quan trọng` / Star button / `Đã ghim (N)`)
     - **`Nguồn tham khảo`** external reference domain badges (`scholar.google`, `ulis.vnu.edu.vn`, etc.)
     - Redundant print description (*"Tự động ghép Trang bìa, Giới Thiệu (mở sẵn đủ 4 mục)..."*)
     - Harsh Iris Wipe screen-blink overlay & moving pen-tip orb dot on `N`.
   - **KEEP** the synced **`Đã xem`** read/viewed marker across both editions!
4. **PC / Desktop-First Scaling Mandate:**
   - Architect layout proportions, fluid `clamp()` typography, interactive portrait framing, marquee sizing, asymmetric collage spreads, and the 4-column showcase grid primarily for **Desktop widescreen viewports (`1280×720`, `1366×768`, `1440×900`, `1600×900`, `1920×1080`, and `2560×1080` `21:9` ultrawide)**. Scale gracefully down to Tablet (`768–1023px`) and Mobile (`360–639px`).
5. **Strict 60FPS & Compositor-Only Motion Law:**
   - Animate **strictly** `transform` (`translate3d`, `scale`, `scaleX`, `scaleY`, `rotate`), `opacity`, `clip-path`, and SVG `stroke-dashoffset` (on the 6-stroke signature only).
   - **ZERO** `transition-all`.
   - **ZERO** live SVG `<feTurbulence>` / `<feDisplacementMap>`.
   - **ZERO** animated `filter: blur(...)` or `backdrop-filter` animation loops.
   - **ZERO** `ctx.shadowBlur` inside `requestAnimationFrame` loops.
   - **ZERO** React `setState` called per animation frame (all continuous motion writes directly to DOM refs / CSS custom properties).
   - Safe under **React 18 StrictMode** double-mounts: every listener, timer, `ResizeObserver`, `IntersectionObserver`, and `rAF` ID cleans up cleanly.

---

#### 1.2 EXACT ISOLATED FILE TREE BLUEPRINT (`src/volt-edition/`)

Create this modular folder structure (adapt import paths cleanly to match the repository's existing `src/` aliases and data filenames—**inspect the repo first before writing any import**!):

```text
src/volt-edition/
├── VoltApp.tsx                       # Root shell, section orchestrator, modal/drawer state, hash/body class lifecycle
├── types/
│   └── volt.ts                       # Shared TypeScript interfaces & band contrast/section contracts
├── styles/
│   └── volt.css                      # Scoped `.volt-root` design tokens, typography, utilities, keyframes, print guards
├── hooks/
│   ├── useVoltEasterEgg.ts           # Global Alt+Shift+V listener, `#demo-volt-edition` hash sync, splash state machine
│   ├── useVoltContrastHeader.ts      # IntersectionObserver tracking band polarity (`light` | `olive` | `carbon` | `volt`)
│   ├── useVoltScrollProgress.ts      # Single-RAF scroll position & velocity reader feeding `--volt-scroll-y` safely
│   └── useVoltFonts.ts               # Lazy Vietnamese-subset Google Fonts injector (`Anton`, `Barlow Condensed`, `Space Grotesk`, `Playfair Display`)
├── data/
│   └── voltAdapter.ts                # Zero-duplication adapter mapping primary portfolio data/VI-EN/PDFs/read-state into Volt models
├── components/
│   ├── VoltCurtainSplash.tsx         # Full-bleed `#D2FF00` splash transition with bold black stencil `NTH` monogram & exit peel
│   ├── VoltTopoBackground.tsx        # Pure static SVG topographic contour vector tile generator (3 calibrated stroke palettes)
│   ├── VoltMonogram.tsx              # Geometric stencil `NTH` brand emblem (compact header icon + splash display scale)
│   ├── VoltHeader.tsx                # Fixed minimal header: stacked `TUẤN/HƯNG`, color-inverting `NTH`, `HỒ SƠ PDF`, 2-bar menu trigger
│   ├── VoltMenuDrawer.tsx            # Full-screen olive/volt editorial navigation drawer + edition switcher (`↩ Fire / 35mm`)
│   ├── VoltSignature.tsx             # Exact 6-stroke parallel cursive `Nguyễn Tuấn Hưng` in `#D2FF00` + diagonal slash intro & hover replay
│   ├── VoltHeroVisor.tsx             # [Part 2] Interactive FIG. 01 portrait with organic fluid cursor-reveal graphic visor overlay
│   ├── VoltMarqueeStatement.tsx      # [Part 2] Olive-charcoal band, shrinking grayscale card, huge marquee & diagonal volt signature
│   ├── VoltBlockWipeManifesto.tsx    # [Part 2] Stepped staircase `#D2FF00` block-wipe reveal & mixed-font editorial manifesto
│   ├── VoltScrapbookAbout.tsx        # [Part 2] Olive quote band + bone-white parallax scrapbook for all 4 `Giới Thiệu` subsections
│   ├── VoltDualPillarSplit.tsx       # [Part 2] Edge-cropping `TÂM LÝ HỌC` vs `CÔNG NGHỆ SỐ` split divider with `[ ↗ ]` volt triggers
│   ├── VoltProjectsGrid.tsx          # [Part 3] Carbon `#10110F` 7-week showcase grid, faceted filter, synced `Đã xem` dot
│   ├── VoltWeekReaderModal.tsx       # [Part 3] Full editorial report reader drawer + reading controls + next/prev week peek
│   ├── VoltLightbox.tsx              # [Part 3] Pan/pinch zoom Lightbox with 3 theater backdrops (`#10110F`, `#2A2623`, `#F4F4EE`)
│   ├── VoltArchiveSplit.tsx          # [Part 3] Bright `#F4F4EE` 7-PDF archive split, verified `.zip` download & clean folder toggle
│   ├── VoltCurvedArchReveal.tsx      # [Part 3] Minimal `01—07` timeline rail + rising `#D2FF00` arch card with block-wipe emblem
│   ├── VoltFinaleFooter.tsx          # [Part 3] Olive `#262B22` closing band, flanking links, `Thư tri ân` drawer & authentic tech strip
│   └── VoltGratitudeModal.tsx        # [Part 3] Full `Thư tri ân môn học` modal with embossed `NTH · 26` wax seal & 6-stroke signature
└── utils/
    └── voltMotion.ts                 # Clamped lerp, critically damped spring helper, diacritic-safe filter helper, easing constants
```

---

#### 1.3 EXACT DESIGN SYSTEM TOKENS (`src/volt-edition/styles/volt.css`)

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
  --volt-olive-stroke: rgba(244, 244, 238, 0.085);
  --volt-carbon: #10110F;
  --volt-carbon-card: #161814;
  --volt-carbon-border: #2A2E27;
  --volt-ink: #111210;
  --volt-ink-muted: #4D5149;
  --volt-ink-subtle: #666B61;
  --volt-light-ink: #F4F4EE;
  --volt-light-muted: #B6B9AF;
  --volt-light-stroke: rgba(17, 18, 16, 0.085);

  --volt-font-display: 'Anton', 'Barlow Condensed', system-ui, sans-serif;
  --volt-font-condensed: 'Barlow Condensed', 'Space Grotesk', system-ui, sans-serif;
  --volt-font-body: 'Space Grotesk', system-ui, -apple-system, sans-serif;
  --volt-font-serif: 'Playfair Display', Georgia, serif;

  --volt-text-hero: clamp(3.5rem, 8.2vw, 9.25rem);
  --volt-text-display: clamp(2.75rem, 5.8vw, 6.5rem);
  --volt-text-h2: clamp(2rem, 3.6vw, 4rem);
  --volt-text-h3: clamp(1.25rem, 1.8vw, 1.75rem);
  --volt-text-body: clamp(0.95rem, 1.05vw, 1.08rem);
  --volt-text-micro: 0.72rem;

  --volt-header-h: 76px;
  --volt-container-max: 1560px;
  --volt-gutter: clamp(1.25rem, 3.2vw, 3.5rem);
  --volt-radius-xs: 4px;
  --volt-radius-sm: 8px;
  --volt-radius-md: 14px;
  --volt-radius-lg: 20px;
  --volt-radius-arch: clamp(28px, 4vw, 56px);

  --volt-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --volt-ease-snap: cubic-bezier(0.76, 0, 0.24, 1);
  --volt-ease-editorial: cubic-bezier(0.16, 1, 0.3, 1);
  --volt-t-fast: 180ms;
  --volt-t-med: 340ms;
  --volt-t-slow: 620ms;

  --volt-z-bg: 0;
  --volt-z-content: 10;
  --volt-z-header: 40;
  --volt-z-menu: 60;
  --volt-z-modal: 70;
  --volt-z-lightbox: 80;
  --volt-z-splash: 100;

  --volt-scroll-y: 0px;
  --volt-scroll-progress: 0;

  position: relative;
  min-height: 100dvh;
  background-color: var(--volt-studio);
  color: var(--volt-ink);
  font-family: var(--volt-font-body);
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
```

#### 1.4 LAZY VIETNAMESE FONT LOADER (`useVoltFonts.ts`)
Inject `Anton`, `Barlow Condensed`, `Playfair Display`, and `Space Grotesk` with `display=swap` only on the first Volt Edition launch. Preconnect cleanly and resolve `{ fontsReady }` with a `2200ms` timeout.

#### 1.5 TYPESCRIPT CONTRACTS & DATA ADAPTER (`volt.ts`, `voltAdapter.ts`)
Reuse all real data, `VI | EN` strings, portrait `FIG. 01`, 7 weekly assignments, PDF paths, and synced `Đã xem` `localStorage` state from the primary portfolio.

#### 1.6 EASTER EGG CONTROLLER (`useVoltEasterEgg.ts`)
- Listen for `Alt + Shift + V` (`e.code === 'KeyV'`, ignoring inputs).
- Support direct hash `#demo-volt-edition`.
- Lock rapid re-triggers during the `#D2FF00` splash transition.
- Toggle `document.documentElement.classList.add('is-volt-edition')` at peak curtain hold (`phase === 'hold'`).

#### 1.7 `VoltCurtainSplash.tsx`
Full-bleed `#D2FF00` wipe (`clip-path: inset(100% 0 0 0) → inset(0)`), crisp `#111210` stencil `NTH` monogram + `NGUYỄN TUẤN HƯNG · QH2026`, then peel upward.

#### 1.8 `VoltMonogram.tsx` & `VoltTopoBackground.tsx`
Bespoke stencil `NTH` emblem + static inline SVG topographic contours (`light`, `olive`, `carbon` variants, zero `feTurbulence`).

#### 1.9 `VoltHeader.tsx` & `VoltMenuDrawer.tsx`
Floating transparent header with dynamic ink polarity (`IntersectionObserver`), stacked `TUẤN / HƯNG`, center `NTH`, `VI | EN`, `#D2FF00` `HỒ SƠ PDF` CTA, 2-bar hamburger opening full-screen `#262B22` menu drawer with `↩ Quay về bản gốc (Fire / 35mm)`.

#### 1.10 `VoltSignature.tsx`
Exact 6-stroke parallel cursive `Nguyễn Tuấn Hưng` in `#D2FF00` (`volt-on-dark`), `#111210` (`ink-on-volt`), or `#111210` + `#D2FF00` underline (`ink-on-light`), zero pen-tip orb on `N`, zero post-draw dimming, optional diagonal slash intro & hover `↻` replay.

#### 1.11 PART 1 CHECKLIST
Confirm `npm run build` succeeds, zero CSS bleed onto Fire/35mm, smooth `Alt + Shift + V` switching, and wait for **PART 2**.