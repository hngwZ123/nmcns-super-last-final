### PART 3 OF 3 — VOLT STUDIO EDITION: CARBON 7-WEEK GRID (`00:22–00:23`), READER & LIGHTBOX, 7-PDF ARCHIVE SPLIT (`00:24`), CURVED `#D2FF00` ARCH (`00:25–00:26`), OLIVE FINALE & `Thư tri ân` (`00:27–00:28`), PRINT ISOLATION & FINAL QA

Complete the isolated **Volt Studio Edition** (`src/volt-edition/`) started in **Part 1** and **Part 2** by building the remaining bottom-half sections matching reference video frames **`00:22 → 00:28`**, wiring full interactive reading/archive modals, ensuring spotless A4 printing & accessibility, and executing the complete end-to-end build & integrity audit.

---

#### 3.1 `VoltProjectsGrid.tsx` — DARK CARBON 7-WEEK SHOWCASE GRID (`00:22–00:23`)

- **Surface & Header (`id="volt-projects"`, `data-volt-band="carbon"`):**
  - Background `#10110F` + whisper-faint `<VoltTopoBackground variant="carbon" />`.
  - Heading **`DỰ ÁN · 01–07`** (`#F4F4EE`) + live synced **`Đã xem: X / 7`** counter (`#D2FF00`).
  - Minimal faceted filter chips with live result counts + diacritic-insensitive search input (**NO** `Ghim bài`, **NO** `Sao chép link tuần`).
- **Architectural Tile Grid:**
  - `>=1440px`: 4 cols (`01–07` + 1 intentional minimalist `"07 / 07 · QH2026"` summary tile with `"Tải 7 PDF ↗"`).
  - `1024px–1439px`: 3 cols; `640px–1023px`: 2 cols; `<640px`: 1 col.
  - Matte dark tiles (`#161814`, `1px solid #2A2E27`), centered deliverable visual with warm-carbon scrim on bright white screenshots (`isBrightScreenshot === true`).
  - Hover lifts tile (`translate3d(0, -4px, 0)`), border turns crisp `#D2FF00` with 4 thin corner bracket ticks.
  - Bottom footer: short title left + **`01 · 2026`** in `#D2FF00` right + **synced `Đã xem` indicator dot** (`localStorage` shared with Fire/35mm!).

---

#### 3.2 `VoltWeekReaderModal.tsx` & `VoltLightbox.tsx`

- **`VoltWeekReaderModal.tsx`:**
  - Slides in at `z-index: 70`, bottom-sheet on mobile `<640px`, `Esc` & backdrop dismiss.
  - Top sticky header with `N° 0X` + reading helpers ONLY: `Carbon Dark ↔ Bone Paper Light`, `A- | A | A+`, `65ch / Full`, Live Remaining Read Time, Close `×` (**ZERO** TTS, `Ghi chú riêng`, `Rubric`, `Sao chép tóm tắt bài`, `Nguồn tham khảo`, `Ghim bài`).
  - Full real report body + `Ghi chú của Hưng` note card + horizontal `Drag-to-Scrub` evidence screenshot gallery + direct `#D2FF00` PDF download CTA + Bottom Next-Week Peek Card.
- **`VoltLightbox.tsx`:**
  - `z-index: 80`, 3 theater backdrops (`#10110F`, `#2A2623`, `#F4F4EE`).
  - Mouse-wheel/pinch zoom up to `350%`, inertial drag pan, double-click reset, `← / →` navigation, optional subtle `© Nguyễn Tuấn Hưng · ULIS-VNU` watermark toggle.

---

#### 3.3 `VoltArchiveSplit.tsx` — BRIGHT `#F4F4EE` 7-PDF ARCHIVE SPLIT (`00:24`)

- **Background:** Crisp `#F4F4EE` + `<VoltTopoBackground variant="light" />` (`id="volt-archive"`, `data-volt-band="light"`).
- **2-Column PC Split:**
  - Left column: stacked condensed **`7 HỒ SƠ / PDF GỐC`** (`#D2FF00` highlight behind `PDF GỐC`), miniature `01–07` cover previews, bold **`#D2FF00` `TẢI 7 PDF (.ZIP) ↗`** (reuses verified `content-type: application/pdf` check before zipping!), and clean outlined **`Mở thư mục bài tập`** toggle (**ZERO** hazy hover box or spotlight glare!).
  - Right column: hover cover preview plate + crisp 7-row architectural table with synced **`Đã xem`** dots, direct `Tải xuống ↓`, and `Mở tab mới ↗`.

---

#### 3.4 `VoltCurvedArchReveal.tsx` — TIMELINE RAIL & RISING `#D2FF00` CURVED ARCH (`00:25–00:26`)

- Minimal bone-white **`01 — 02 — 03 — 04 — 05 — 06 — 07`** clickable timeline index rail (`data-volt-band="light"`).
- Full-bleed rising `#D2FF00` curved arch card (`data-volt-band="volt"`, header switches smoothly to `#111210` dark ink!):
  - Centered `<VoltSignature variant="ink-on-volt" />`.
  - Stepped `#262B22` block-wipe reveal unveiling the centered focal emblem plate.
  - Flanking labels: `QH2026` (left) and `ULIS-VNU · 2026` (right).

---

#### 3.5 `VoltFinaleFooter.tsx` & `VoltGratitudeModal.tsx` (`00:27–00:28`)

- **Finale (`id="volt-finale"`, `data-volt-band="olive"`):**
  - Centered `<VoltSignature variant="volt-on-dark" />` + monumental **`KẾT LUẬN / & TRI ÂN`** headline.
  - 3-column stage: Left (`MỤC LỤC`), Center (`FIG. 01` portrait + **`ĐỌC THƯ TRI ÂN ↗`** `#D2FF00` button + **`TẢI PDF PORTFOLIO`** button calling verified `prepareAndPrint`), Right (`COPY EMAIL` `kayash0904@gmail.com`, `GỬI LỜI NHẮN`, `IN BẢN A4`, **`↩ FIRE / 35MM EDITION`**).
  - Bottom authentic monochrome tech/academic ticker strip: `ULIS-VNU` · `QH2026` · `MSSV 26042489` · `ZOTERO` · `GOOGLE DOCS` · `CANVA` · `VITE + REACT` · `2026` (**ZERO corporate sponsor logos!**).
- **`VoltGratitudeModal.tsx`:**
  - Bone-white `#F4F4EE` editorial letter sheet containing full real `data.gratitudeLetter`, `<VoltSignature variant="ink-on-light" />`, and tactile embossed circular **`NTH · 26`** wax seal (click presses inward with lime pulse ring & footnote).

---

#### 3.6 `@media print`, ACCESSIBILITY & FINAL QA
- Hide all Volt interactive chrome inside `@media print`; delegate `TẢI PDF PORTFOLIO` to the primary verified `prepareAndPrint(mode)` async pipeline.
- Force `opacity: 1 !important; transform: none !important; clip-path: none !important; content-visibility: visible !important;` on raw `Ctrl + P`.
- Handle `Alt + Shift + V`, `Esc` priority stack, `← / →` Lightbox, `prefers-reduced-motion: reduce`, `navigator.onLine` guard, and clean StrictMode teardowns.
- Run `npm run prebuild` and `npm run build` — verify zero errors, zero console warnings, zero leaked CSS, zero deleted features re-added, and wait for user sign-off.