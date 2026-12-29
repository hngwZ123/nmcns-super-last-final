/**
 * High-DPI Screenshot-Style Full Web PDF Exporter with Lossless Original PDF Merge.
 *
 * - Captures every [data-capture-page="true"] slide of #portfolio-capture-deck
 *   via modern-screenshot (SVG <foreignObject> using the browser's own layout &
 *   Tailwind v4 engine) and embeds each slide at crisp resolution into a pdf-lib
 *   document.
 * - Whenever a slide declares [data-attach-pdf-url], fetches the EXACT original
 *   assignment .pdf bytes and appends EVERY original page via pdf-lib copyPages()
 *   with ZERO modification: original dimensions, orientation, fonts, vector text,
 *   embedded images, color profiles, and hyperlinks/annotations remain untouched.
 *
 * Hardening:
 * - Inlines ALL <img> and inline SVG <image> URLs as base64 data URIs so nothing
 *   disappears inside <foreignObject>.
 * - Pre-embeds Vietnamese/Latin Google Fonts (including Pinyon Script & Be Vietnam Pro)
 *   with font-display: block so Vietnamese diacritics render flawlessly.
 * - Normalizes text nodes to Unicode NFC.
 * - Uses adaptive DPI scale (safe against browser max canvas dimensions) and
 *   automatically slices ultra-tall web slides cleanly into sequential pages.
 * - Validates %PDF- magic bytes before merging any attached PDF.
 */

export interface CaptureProgress {
  phase: 'preparing' | 'inlining' | 'capturing' | 'merging' | 'saving';
  current: number;
  total: number;
  label: string;
}

export interface CapturePdfResult {
  totalPages: number;
  webPages: number;
  attachedPdfCount: number;
  attachedPdfPages: number;
  failedPdfs: string[];
  totalImages: number;
  failedImages: string[];
  fileName: string;
}

export interface ExportFullWebPdfOptions {
  rootId?: string;
  fileName?: string;
  scale?: number;
  jpegQuality?: number;
  backgroundColor?: string;
  title?: string;
  author?: string;
  onProgress?: (progress: CaptureProgress) => void;
}

const MAX_CANVAS_WIDTH_PX = 4096;
const MAX_CANVAS_HEIGHT_PX = 12000;
const MAX_SINGLE_PAGE_RATIO = 2.6; // Slice web slides taller than 2.6x width into sequential pages
const A4_WIDTH_PT = 595.28; // Standard A4 width (210mm) in PDF points

function yieldFrame(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 16));
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

function normalizeHexColor(color: string, fallback = '#070403'): string {
  const trimmed = color.trim();
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed;
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHexColor(hex, '#070403');
  const r = parseInt(norm.slice(1, 3), 16) / 255;
  const g = parseInt(norm.slice(3, 5), 16) / 255;
  const b = parseInt(norm.slice(5, 7), 16) / 255;
  return { r, g, b };
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  // Valid PDF files start with "%PDF-" (0x25 0x50 0x44 0x46 0x2D)
  if (bytes.length < 5) return false;
  return (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

function triggerBytesDownload(bytes: Uint8Array, fileName: string): void {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = fileName;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(blobUrl);
  }, 4000);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image blob'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

async function fetchAsDataUrl(url: string, cache: Map<string, string>): Promise<string | null> {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) {
    return url || null;
  }
  if (cache.has(url)) {
    return cache.get(url)!;
  }
  try {
    const res = await fetchWithTimeout(url, { credentials: 'same-origin' }, 8000);
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) return null;
    const blob = await res.blob();
    const dataUrl = await blobToDataUrl(blob);
    cache.set(url, dataUrl);
    return dataUrl;
  } catch {
    return null;
  }
}

async function waitForImageReady(img: HTMLImageElement, timeoutMs = 5000): Promise<boolean> {
  img.loading = 'eager';
  img.decoding = 'sync';

  if (img.complete && img.naturalWidth > 0) {
    if (typeof img.decode === 'function') {
      try {
        await Promise.race([
          img.decode(),
          new Promise((r) => window.setTimeout(r, 1200)),
        ]);
      } catch {
        // Ignore decode rejection if image already loaded
      }
    }
    return true;
  }

  return new Promise((resolve) => {
    let settled = false;
    const done = async (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
      if (ok && typeof img.decode === 'function') {
        try {
          await Promise.race([
            img.decode(),
            new Promise((r) => window.setTimeout(r, 1200)),
          ]);
        } catch {
          // Ignore decode rejection
        }
      }
      resolve(ok);
    };
    const timer = window.setTimeout(() => void done(img.complete && img.naturalWidth > 0), timeoutMs);
    const onLoad = () => void done(img.naturalWidth > 0);
    const onError = () => void done(false);
    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', onError, { once: true });
  });
}

/**
 * Inlines every <img> and inline SVG <image> inside root as a base64 data URI
 * so SVG <foreignObject> capture never drops visuals.
 */
async function inlineMediaAsDataUrls(
  root: HTMLElement,
  cache: Map<string, string>,
  onTick?: (done: number, total: number) => void,
): Promise<{ total: number; failed: string[] }> {
  const imgs = Array.from(root.querySelectorAll<HTMLImageElement>('img'));
  const svgImages = Array.from(root.querySelectorAll<SVGImageElement>('svg image'));
  const failed: string[] = [];

  const totalWork = imgs.length + svgImages.length;
  let completed = 0;
  const tick = () => {
    completed++;
    if (completed === totalWork || completed % 6 === 0) {
      onTick?.(completed, totalWork);
    }
  };

  // Deduplicate image URLs first by pre-fetching in small batches for speed & stability
  const urlSet = new Set<string>();
  for (const img of imgs) {
    const src = img.getAttribute('src') || img.currentSrc || '';
    if (src && !src.startsWith('data:')) urlSet.add(src);
  }
  for (const sImg of svgImages) {
    const href = sImg.getAttribute('href') || sImg.getAttribute('xlink:href') || '';
    if (href && !href.startsWith('data:')) urlSet.add(href);
  }

  const urls = Array.from(urlSet);
  const CONCURRENCY = 8;
  for (let i = 0; i < urls.length; i += CONCURRENCY) {
    const batch = urls.slice(i, i + CONCURRENCY);
    await Promise.all(batch.map((u) => fetchAsDataUrl(u, cache)));
  }

  // Apply cached data URLs to <img>
  await Promise.all(
    imgs.map(async (img) => {
      const rawSrc = img.getAttribute('src') || img.currentSrc || '';
      if (!rawSrc || rawSrc.startsWith('data:')) {
        await waitForImageReady(img, 2000);
        tick();
        return;
      }
      const dataUrl = cache.get(rawSrc);
      if (dataUrl) {
        img.src = dataUrl;
        img.removeAttribute('srcset');
        await waitForImageReady(img, 2500);
      } else {
        const ok = await waitForImageReady(img, 2500);
        if (!ok) {
          failed.push(rawSrc);
          console.warn('[Capture PDF] Failed to inline image:', rawSrc);
        }
      }
      tick();
    }),
  );

  // Apply cached data URLs to SVG <image>
  for (const sImg of svgImages) {
    const href = sImg.getAttribute('href') || sImg.getAttribute('xlink:href') || '';
    if (href && !href.startsWith('data:')) {
      const dataUrl = cache.get(href);
      if (dataUrl) {
        sImg.setAttribute('href', dataUrl);
        if (sImg.hasAttribute('xlink:href')) {
          sImg.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', dataUrl);
        }
      } else {
        failed.push(href);
      }
    }
    tick();
  }

  return { total: imgs.length + svgImages.length, failed };
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Captured image failed to load'));
    img.src = dataUrl;
  });
}

async function waitForRootElement(rootId: string, maxWaitMs = 6000): Promise<HTMLElement> {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const el = document.getElementById(rootId);
    if (el) return el;
    await new Promise((r) => window.setTimeout(r, 40));
  }
  throw new Error(`Capture container #${rootId} did not mount in time`);
}

let cachedEmbeddedFontCss: string | null = null;

/**
 * Fetches Google Fonts CSS once using Noto Serif (rock-solid precomposed Vietnamese
 * diacritics for ấ, ế, ố in SVG <foreignObject> without Playfair Display v40's
 * detached circumflex+acute kerning bug), keeps vietnamese / latin / latin-ext subsets,
 * deduplicates and base64-inlines every woff2 file, and forces font-display: block.
 */
async function buildEmbeddedFontCss(): Promise<string | undefined> {
  if (cachedEmbeddedFontCss) return cachedEmbeddedFontCss;

  const cssUrl =
    'https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500&family=JetBrains+Mono:wght@400;500;600&family=Noto+Serif:ital,wght@0,400;0,600;0,700;1,400;1,600;1,700&family=Pinyon+Script&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&display=swap';

  try {
    const res = await fetchWithTimeout(cssUrl, { mode: 'cors' }, 6000);
    if (!res.ok) throw new Error(`Font CSS HTTP ${res.status}`);
    const rawCss = await res.text();

    const blockRegex = /\/\*\s*([a-z0-9-]+)\s*\*\/\s*(@font-face\s*\{[^}]+\})/gi;
    const keptBlocks: string[] = [];
    const allowedSubsets = new Set(['vietnamese', 'latin', 'latin-ext']);
    let match: RegExpExecArray | null;

    while ((match = blockRegex.exec(rawCss)) !== null) {
      const subset = match[1].toLowerCase();
      if (allowedSubsets.has(subset)) {
        keptBlocks.push(match[2]);
      }
    }

    const blocks = keptBlocks.length > 0 ? keptBlocks : rawCss.match(/@font-face\s*\{[^}]+\}/gi) || [];
    if (blocks.length === 0) return undefined;

    const urlSet = new Set<string>();
    const urlRe = /url\((['"]?)(https?:\/\/[^'")]+)\1\)/g;
    for (const block of blocks) {
      let u: RegExpExecArray | null;
      urlRe.lastIndex = 0;
      while ((u = urlRe.exec(block)) !== null) {
        urlSet.add(u[2]);
      }
    }

    const fontDataMap = new Map<string, string>();
    await Promise.all(
      Array.from(urlSet).map(async (fontUrl) => {
        try {
          const fRes = await fetchWithTimeout(fontUrl, { mode: 'cors' }, 6000);
          if (!fRes.ok) return;
          const blob = await fRes.blob();
          const dataUrl = await blobToDataUrl(blob);
          fontDataMap.set(fontUrl, dataUrl);
        } catch {
          // Keep original URL fallback if a single font subset fails
        }
      }),
    );

    const fontFacesCss = blocks
      .map((block) =>
        block
          .replace(/font-display\s*:\s*swap\s*;/gi, 'font-display: block;')
          .replace(urlRe, (full, _q, fontUrl) => {
            const dataUrl = fontDataMap.get(fontUrl);
            return dataUrl ? `url(${dataUrl})` : full;
          }),
      )
      .join('\n');

    const finalCss = `${fontFacesCss}
#portfolio-capture-deck,
#portfolio-capture-deck * {
  font-synthesis: none !important;
  font-variant-ligatures: none !important;
}
#portfolio-capture-deck {
  --font-serif-accent: "Noto Serif", "Be Vietnam Pro", Georgia, serif !important;
}
#portfolio-capture-deck .font-serif-accent {
  font-family: "Noto Serif", "Be Vietnam Pro", Georgia, serif !important;
}`;

    cachedEmbeddedFontCss = finalCss;
    return finalCss;
  } catch (err) {
    console.warn('[Capture PDF] Could not pre-embed Google Fonts CSS:', err);
    return undefined;
  }
}

function normalizeTextNodesToNfc(root: HTMLElement): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const val = node.nodeValue;
    if (val) {
      const nfc = val.normalize('NFC');
      if (nfc !== val) {
        node.nodeValue = nfc;
      }
    }
    node = walker.nextNode();
  }
}

/**
 * Slices a tall captured web slide into sequential horizontal strips so ultra-long
 * slides stay clean, readable, and never shrink into unreadably narrow ribbons.
 */
function sliceImageIfNeeded(
  img: HTMLImageElement,
  jpegQuality: number,
  backgroundColor: string,
): Array<{ dataUrl: string; width: number; height: number }> {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const maxSliceHeight = Math.round(w * MAX_SINGLE_PAGE_RATIO);

  if (h <= maxSliceHeight * 1.15) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return [{ dataUrl: img.src, width: w, height: h }];
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
    canvas.width = 0;
    canvas.height = 0;
    return [{ dataUrl, width: w, height: h }];
  }

  const slices: Array<{ dataUrl: string; width: number; height: number }> = [];
  let y = 0;
  while (y < h) {
    const sliceH = Math.min(maxSliceHeight, h - y);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = sliceH;
    const ctx = canvas.getContext('2d');
    if (!ctx) break;
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, w, sliceH);
    ctx.drawImage(img, 0, y, w, sliceH, 0, 0, w, sliceH);
    slices.push({
      dataUrl: canvas.toDataURL('image/jpeg', jpegQuality),
      width: w,
      height: sliceH,
    });
    canvas.width = 0;
    canvas.height = 0;
    y += sliceH;
  }
  return slices;
}

export async function exportFullWebPdf(
  options: ExportFullWebPdfOptions = {},
): Promise<CapturePdfResult> {
  const {
    rootId = 'portfolio-capture-deck',
    fileName = 'Portfolio-NguyenTuanHung-FullWeb.pdf',
    scale = 1.9,
    jpegQuality = 0.92,
    backgroundColor = '#070403',
    title = 'Portfolio cá nhân — Nguyễn Tuấn Hưng · ULIS-VNU',
    author = 'Nguyễn Tuấn Hưng (MSSV: 26042489)',
    onProgress,
  } = options;

  document.body.dataset.pdfExporting = '1';
  const dataUrlCache = new Map<string, string>();
  let injectedFontStyleEl: HTMLStyleElement | null = null;

  try {
    onProgress?.({
      phase: 'preparing',
      current: 0,
      total: 1,
      label: 'Đang nhúng phông chữ tiếng Việt & bộ ghép PDF gốc...',
    });

    const [{ domToJpeg }, { PDFDocument, rgb }, embeddedFontCss] = await Promise.all([
      import('modern-screenshot'),
      import('pdf-lib'),
      buildEmbeddedFontCss(),
    ]);

    // Apply the exact same embedded font CSS to the live capture DOM BEFORE measuring layout
    // so SVG <foreignObject> widths & wrapping match the measured DOM 1:1 (zero overlap).
    if (embeddedFontCss) {
      injectedFontStyleEl = document.createElement('style');
      injectedFontStyleEl.id = 'pdf-capture-font-fix';
      injectedFontStyleEl.textContent = embeddedFontCss;
      document.head.appendChild(injectedFontStyleEl);
    }

    if (document.fonts && typeof document.fonts.ready !== 'undefined') {
      await Promise.allSettled([
        document.fonts.load('700 24px "Noto Serif"'),
        document.fonts.load('italic 700 24px "Noto Serif"'),
        document.fonts.load('400 14px "Noto Serif"'),
      ]);
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => window.setTimeout(r, 4500)),
      ]);
    }

    const root = await waitForRootElement(rootId);
    normalizeTextNodesToNfc(root);

    const pages = Array.from(root.querySelectorAll<HTMLElement>('[data-capture-page="true"]'));
    if (pages.length === 0) {
      throw new Error('No capture pages found inside #' + rootId);
    }

    onProgress?.({
      phase: 'inlining',
      current: 0,
      total: pages.length,
      label: 'Đang nạp toàn bộ ảnh minh họa & đồ họa...',
    });

    const inlineStats = await inlineMediaAsDataUrls(root, dataUrlCache, (done, total) => {
      onProgress?.({
        phase: 'inlining',
        current: Math.min(pages.length, Math.round((done / Math.max(1, total)) * pages.length)),
        total: pages.length,
        label: `Đang nạp hình ảnh (${done}/${total})...`,
      });
    });

    // Let layout settle for two animation frames after images become data URIs
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

    const mergedPdf = await PDFDocument.create();
    mergedPdf.setTitle(title);
    mergedPdf.setSubject('Full Web Screenshot Capture + Original Untouched Assignment PDFs — ULIS-VNU Portfolio');
    mergedPdf.setAuthor(author);
    mergedPdf.setCreator('Portfolio Cá Nhân · ULIS-VNU');

    let capturedWebPages = 0;
    let attachedPdfCount = 0;
    let attachedPdfPages = 0;
    const failedPdfs: string[] = [];

    for (let i = 0; i < pages.length; i++) {
      const pageEl = pages[i];
      const pageLabel = pageEl.getAttribute('data-capture-label') || `Trang ${i + 1}`;
      const pageBg = normalizeHexColor(pageEl.getAttribute('data-capture-bg') || backgroundColor, '#070403');
      const bgRgb = hexToRgb01(pageBg);

      onProgress?.({
        phase: 'capturing',
        current: i + 1,
        total: pages.length,
        label: `Đang chụp ${i + 1}/${pages.length}: ${pageLabel}`,
      });
      await yieldFrame();

      const widthPx = Math.max(1, Math.round(pageEl.offsetWidth));
      const heightPx = Math.max(1, Math.round(pageEl.scrollHeight));
      const heightCapScale =
        heightPx * scale > MAX_CANVAS_HEIGHT_PX ? MAX_CANVAS_HEIGHT_PX / heightPx : scale;
      const widthCapScale =
        widthPx * scale > MAX_CANVAS_WIDTH_PX ? MAX_CANVAS_WIDTH_PX / widthPx : scale;
      const safeScale = Math.max(1.0, Math.floor(Math.min(scale, heightCapScale, widthCapScale) * 100) / 100);

      const captureOnce = async (useScale: number) =>
        domToJpeg(pageEl, {
          scale: useScale,
          quality: jpegQuality,
          backgroundColor: pageBg,
          width: widthPx,
          height: heightPx,
          drawImageInterval: i === 0 ? 100 : 40,
          font: embeddedFontCss ? { cssText: embeddedFontCss } : undefined,
          style: {
            margin: '0',
            transform: 'none',
            contain: 'none',
          },
          features: {
            fixSvgXmlDecode: true,
            removeControlCharacter: true,
            copyScrollbar: false,
          },
        });

      let rawDataUrl: string;
      try {
        rawDataUrl = await captureOnce(safeScale);
      } catch (err) {
        console.warn(`[Capture PDF] Retrying page ${i + 1} (${pageLabel}) at lower scale:`, err);
        await yieldFrame();
        rawDataUrl = await captureOnce(Math.max(1.0, safeScale * 0.72));
      }

      const needsSlice = heightPx > widthPx * MAX_SINGLE_PAGE_RATIO * 1.15;
      let slices: Array<{ dataUrl: string; width: number; height: number }>;
      if (needsSlice) {
        const loadedImg = await loadImage(rawDataUrl);
        slices = sliceImageIfNeeded(loadedImg, jpegQuality, pageBg);
      } else {
        slices = [{ dataUrl: rawDataUrl, width: widthPx, height: heightPx }];
      }

      for (const slice of slices) {
        const pageHeightPt = Math.max(
          198.4,
          Math.round((slice.height / slice.width) * A4_WIDTH_PT * 100) / 100,
        );
        const bytes = dataUrlToBytes(slice.dataUrl);
        const isPng = slice.dataUrl.startsWith('data:image/png');
        const embeddedImg = isPng ? await mergedPdf.embedPng(bytes) : await mergedPdf.embedJpg(bytes);

        const pdfPage = mergedPdf.addPage([A4_WIDTH_PT, pageHeightPt]);
        pdfPage.drawRectangle({
          x: 0,
          y: 0,
          width: A4_WIDTH_PT,
          height: pageHeightPt,
          color: rgb(bgRgb.r, bgRgb.g, bgRgb.b),
        });
        pdfPage.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: A4_WIDTH_PT,
          height: pageHeightPt,
        });
        capturedWebPages++;
      }

      // Append the exact original assignment PDF completely untouched right after its Week Overview slide
      const attachUrl = pageEl.getAttribute('data-attach-pdf-url');
      if (attachUrl) {
        const attachLabel = pageEl.getAttribute('data-attach-pdf-label') || attachUrl;
        onProgress?.({
          phase: 'merging',
          current: i + 1,
          total: pages.length,
          label: `Đang ghép nguyên bản PDF gốc: ${attachLabel}`,
        });
        await yieldFrame();

        try {
          const res = await fetchWithTimeout(attachUrl, { credentials: 'same-origin' }, 30000);
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          const pdfBytes = new Uint8Array(await res.arrayBuffer());
          if (!hasPdfMagicHeader(pdfBytes)) {
            throw new Error('Response is not a valid PDF binary');
          }
          const srcPdf = await PDFDocument.load(pdfBytes, {
            ignoreEncryption: false,
            updateMetadata: false,
          });
          const copiedPages = await mergedPdf.copyPages(srcPdf, srcPdf.getPageIndices());
          for (const cp of copiedPages) {
            // Add each original page 100% untouched (original size, rotation, fonts, vectors, images, links)
            mergedPdf.addPage(cp);
          }
          attachedPdfCount++;
          attachedPdfPages += copiedPages.length;
        } catch (err) {
          console.warn(`[Capture PDF] Failed to attach original PDF "${attachLabel}":`, err);
          failedPdfs.push(attachLabel);
        }
      }
    }

    const totalPages = mergedPdf.getPageCount();
    if (totalPages === 0) {
      throw new Error('Failed to create PDF document');
    }

    onProgress?.({
      phase: 'saving',
      current: pages.length,
      total: pages.length,
      label: `Đang lưu tệp PDF (${totalPages} trang)...`,
    });
    await yieldFrame();

    const outBytes = await mergedPdf.save();
    triggerBytesDownload(outBytes, fileName);

    return {
      totalPages,
      webPages: capturedWebPages,
      attachedPdfCount,
      attachedPdfPages,
      failedPdfs,
      totalImages: inlineStats.total,
      failedImages: inlineStats.failed,
      fileName,
    };
  } finally {
    if (injectedFontStyleEl) {
      injectedFontStyleEl.remove();
    }
    dataUrlCache.clear();
    delete document.body.dataset.pdfExporting;
  }
}
