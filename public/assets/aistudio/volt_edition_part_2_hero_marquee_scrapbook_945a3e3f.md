### PART 2 OF 3 — VOLT STUDIO EDITION: INTERACTIVE VISOR HERO (`00:03–00:11`), MARQUEE STATEMENT (`00:12–00:16`), STEPPED BLOCK-WIPE MANIFESTO (`00:17–00:18`), PARALLAX `Giới Thiệu` SCRAPBOOK (`00:19–00:20`) & DUAL-PILLAR SPLIT (`00:21`)

Continue directly inside `src/volt-edition/` building upon **Part 1**'s tokens (`volt.css`), data adapter (`voltAdapter.ts`), `VoltTopoBackground`, `VoltSignature`, and `VoltHeader` polarity markers (`data-volt-band`).

Implement **ALL 5 flagship top-half editorial sections** matching the exact kinetic choreography, negative space, contrast alternation, and high-fashion editorial polish of frames **`00:03 → 00:21`**—adapted **100% authentically** to **Nguyễn Tuấn Hưng · ULIS-VNU · QH2026** with zero racing brands and strict 60fps GPU-only compositing.

---

#### 2.1 `VoltHeroVisor.tsx` — STUDIO LIGHT HERO WITH FLUID ORGANIC ALTER-EGO MASK (`00:03–00:11`)

This is the **signature centerpiece** of Volt Studio Edition.

##### A. Layout & Framing (`data-volt-band="light"`)
- Full viewport stage: `min-height: 100dvh; background: var(--volt-studio); position: relative; overflow: hidden;` (use `overflow: clip` if sticky inside, keep `pointer-events` unobstructed).
- Background: `<VoltTopoBackground variant="light" />` spanning edge-to-edge smoothly.
- **Centered Portrait Stage (PC-first geometry):**
  - Container width: `clamp(360px, 52vw, 760px)`, anchored flush to the bottom edge (`bottom: 0; left: 50%; transform: translateX(-50%);`) so head/shoulders occupy ~`72%–88%` of viewport height on `1440×900` / `1920×1080` desktop screens.
  - `object-fit: cover; object-position: center top;` rendering **`data.profile.portraitSrc`** (`FIG. 01` portrait — crisp, high resolution, `loading="eager"`, `decoding="sync"`).
- **Floating Bottom-Left Corner Anchor (`bottom: 28px; left: var(--volt-gutter);`):**
  - Compact rounded studio card (`width: 118px–136px`, `background: rgba(255,255,255,0.88)`, `border: 1px solid rgba(17,18,16,0.1)`, `border-radius: 10px`, `padding: 10px`):
    - Micro header `TRANG KẾ` / `NEXT SECTION` (`10px`, bold condensed, muted gray).
    - Tiny inline minimalist geometric preview icon (`#111210` + `#D2FF00` accent stroke).
    - Divider hairline + tiny footer `DỰ ÁN · 01–07`.
    - Clicking smoothly scrolls to `#volt-projects`.
  - Directly beneath: minimalist circular crest badge (`60px × 60px`, thin crisp `#111210` double ring SVG) stamped **`ULIS-VNU`** arched top & **`QH2026`** bottom with tiny center star dot.
- **Bottom-Right Subtle Scroll Cue (`bottom: 28px; right: var(--volt-gutter);`):**
  - Whisper-clean micro instruction pill (`RÊ CHUỘT LÊN ẢNH ĐỂ MỞ LỚP ĐỒ HỌA` / EN: `MOVE CURSOR TO REVEAL`, fading out automatically once the user has interacted for `> 1.5s`). On touch, replace with `CHẠM & KÉO TRÊN ẢNH`.

##### B. Layer 1 — Delicate Static Wireframe Contour Dome (Always Visible at Rest)
- Positioned pixel-aligned right above/around the head silhouette (`pointer-events: none`):
  - Architectural **inline SVG contour dome** (`stroke="rgba(17, 18, 16, 0.16)"`, `strokeWidth="1"`, `fill="none"`) mimicking a translucent futuristic studio optical headset/visor dome hugging the crown and cheekbones — thin sweeping top arch, subtle cheek flare curves, tiny side alignment ticks, faint horizontal brow line across the upper temple.
  - Gentle pointer parallax (`max ±5px` opposite mouse X/Y, damped via spring).

##### C. Layer 2 — Interactive Alter-Ego Graphic Visor Layer
- Overlaid identically (`position: absolute; inset: 0; pointer-events: none;`) on top of the portrait.
- **Visual Design (100% Authentic Personal Vector Art — ZERO Fake Racing Brands!):**
  - Sculpted rounded visor silhouette filled with repeating crisp stylized personal doodle decals (`#D2FF00` bold fill with `#111210` graphic glyphs & matte-black diagonal accents): **`NTH`**, **`26`**, **`ULIS`**, **`AI`**, **`35MM`**, minimal lightning bolts, sharp arrowheads, small `4-point` star sparks, tiny geometric check/grid motifs, and clean micro stamp `QH2026`.
  - Central Glossy Reflective Visor Cutout spanning across the brow/eyes featuring crisp diagonal specular light ribbons (`#FFFFFF` at `opacity: 0.72` → soft `#D2FF00` rim reflection).
  - Crisp `1.5px` bright `#D2FF00` rim trace hugging the contour.

##### D. Organic Fluid Multi-Lobed Reveal Mask Engine (60FPS, ZERO `filter: blur`, ZERO `setState`!)
- Maintain a **7-node damped trail chain** in a `ref` (zero allocations inside RAF):
  - `node[0]` chases pointer `(tx, ty)` swiftly (`lerp = 0.24`).
  - `node[k]` chases `node[k-1]` progressively slower (`lerp = 0.16 → 0.08`).
  - `radius[k]` scaled smoothly by local cursor speed + base radius (`baseR = clamp(containerW * 0.16, 72, 132)`, tail shrinking `1.0x → 0.20x`).
  - On `pointerleave`, shrink `masterOpen` smoothly `1 → 0` (`lerp = 0.09`).
- Render a transparent `<mask id="volt-fluid-visor-mask">` containing `<circle>` elements bound directly by refs (`cx`, `cy`, `r`) updated on every RAF tick (zero SVG `<feGaussianBlur>` for razor-sharp editorial collage edges).
- **RAF Auto-Sleep:** Cancel `requestAnimationFrame` once `pointerActive === false` AND `masterOpen < 0.005`. Wake on `pointerenter`/`touchstart`.
- **Subtle Intro Peek (`once: true`):** Auto-sweep a delicate preview arc across the chin/cheek if user hasn't moved the mouse yet after splash exits (skip under `prefers-reduced-motion`).

---

#### 2.2 `VoltMarqueeStatement.tsx` — OLIVE BAND, SHRINKING GRAYSCALE CARD, DUAL MARQUEE & SLASH-TO-SIGNATURE (`00:12–00:16`)

- **Outer Band (`id="volt-marquee"`, `data-volt-band="olive"`):**
  - `min-height: clamp(680px, 118vh, 1080px); background: var(--volt-olive); color: var(--volt-light-ink); position: relative; overflow: hidden;`
  - Background: `<VoltTopoBackground variant="olive" />`.
- **Sticky Centered Choreography Stage (`position: sticky; top: 0; height: 100dvh;`):**
  1. **Giant Dual-Track Background Condensed Marquee:**
     - Row 1 (Right → Left, `26s linear infinite`): `NHẬP MÔN CÔNG NGHỆ SỐ · ULIS-VNU · QH2026 ·` (EN: `DIGITAL TECHNOLOGY & AI · ULIS-VNU · QH2026 ·`)
     - Row 2 (Left → Right, `32s linear infinite`): `ỨNG DỤNG TRÍ TUỆ NHÂN TẠO · TƯ DUY PHẢN BIỆN · 2026 ·` (EN: `APPLIED AI WORKFLOWS · CRITICAL THINKING · 2026 ·`)
     - Alternate solid `#F4F4EE` words (`opacity: 0.92`) with outlined stroke words (`-webkit-text-stroke: 1.5px rgba(244,244,238,0.28)`).
  2. **Centered Framing Portrait Plate (`FIG. 01`, `4/5`, `clamp(280px, 32vw, 460px)`):**
     - Scroll morph (`0.0 → 0.45`): `scale: 1.06 → 1.0`, crossfade cleanly into high-contrast editorial grayscale + darkening scrim (`0.34 → 0.58`).
  3. **Diagonal Slash → Expanding 6-Stroke `#D2FF00` Signature (`z-index: 5`):**
     - Sharp diagonal `#D2FF00` lightning slash (`280ms`, bottom-left → top-right) feeding immediately into full-width **`<VoltSignature variant="volt-on-dark" withSlashIntro={true} />`** (`clamp(320px, 56vw, 760px)`).

---

#### 2.3 `VoltBlockWipeManifesto.tsx` — STEPPED STAIRCASE `#D2FF00` BLOCK-WIPE REVEAL (`00:17–00:18`)

- **Band (`id="volt-manifesto"`, `data-volt-band="olive"`):**
  - Pure `transform: scaleX()` + `transform-origin` 2-beat brutalist wipe across staggered headline lines (`0ms`, `90ms`, `170ms`, `260ms`, `340ms`) + `padding-top: 0.14em; padding-bottom: 0.08em;` for Vietnamese diacritic safety.
  - Mix `#F4F4EE` uppercase condensed, `#D2FF00` volt highlights, and 1 italic `Playfair Display` serif contrast word (`Sáng Tạo` / `Thoughtful`).
  - Below manifesto: centered vertical editorial photo plate emerging from a matching horizontal `#D2FF00` block-wipe.

---

#### 2.4 `VoltScrapbookAbout.tsx` — DUAL-TONE QUOTE & PARALLAX EDITORIAL SCRAPBOOK (`00:19–00:20`)

- **Band 1 — Dark Olive Quote Feature (`data-volt-band="olive"`):** Serif quote (`data.quoteVi/En`) + miniature `<VoltSignature variant="volt-on-dark" />` + staggered 3-plate asymmetric spread.
- **Band 2 — Studio Bone-White Parallax Scrapbook (`data-volt-band="light"`):**
  - Renders **ALL 4 real `Giới Thiệu` subsections (`data.aboutSubsections[0..3]`)** as an asymmetric exhibition wall (`data-parallax` driven strictly by `FastDOM` single-RAF batching, disabled on mobile `<768px` and `prefers-reduced-motion`).
  - Subsection `04` includes the compact editorial note referencing Hưng's interdisciplinary short film **`"Khi nhà không phải là nơi để về"`** (*Nhóm 10 · lớp `PSF1050_6`*).
  - Clicking any framed plate opens **`VoltLightbox`**.

---

#### 2.5 `VoltDualPillarSplit.tsx` — HIGH-CONTRAST DUAL-PILLAR SPLIT DIVIDER (`00:21`)

- Full-bleed edge-to-edge split (`id="volt-split"`, `data-volt-band="light"`):
  - Left bleed visual: monochrome/volt-accented **`TÂM LÝ HỌC`** plate.
  - Center typographic duel: **`TÂM LÝ`** / tilted `#D2FF00` accent badge / **`SỐ HÓA`** (EN: `PSYCH` / `DIGITAL`) + 2 sharp `#D2FF00` `[ ↗ ]` buttons jumping cleanly into filtered `#volt-projects`.
  - Right bleed visual: high-contrast profile crop of `FIG. 01` facing inward.

---

#### 2.6 PART 2 CHECKLIST
1. Fluid multi-lobed visor mask tracks cursor smoothly at 60fps and auto-sleeps on leave.
2. Marquee band flips header ink to `#F4F4EE`, transitions portrait to grayscale, flashes diagonal `#D2FF00` slash, and draws the 6-stroke signature.
3. Stepped `#D2FF00` block-wipe reveals manifesto with zero clipped Vietnamese accents.
4. All 4 real `Giới Thiệu` subsections render cleanly with zero missing text.
5. Both `[ ↗ ]` buttons jump straight to `#volt-projects`.
6. Confirm `npm run build` passes and wait for **PART 3**.