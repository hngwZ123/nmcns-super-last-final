/**
 * Capture-style Full Web PDF Exporter (no effects, no audio).
 * Serializes each [data-capture-page="true"] slide of #portfolio-capture-deck
 * via modern-screenshot (SVG foreignObject -> browser's own layout/Tailwind v4 engine)
 * and stitches them cleanly into a downloadable dark-obsidian PDF with jsPDF.
 */

export interface CaptureProgress {
  phase: 'preparing' | 'inlining' | 'capturing' | 'saving';
  current: number;
  total: number;
  label: string;
}

export interface CapturePdfResult {
  totalPages: number;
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
  onProgress?: (progress: CaptureProgress) => void;
}

function yieldFrame(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 16));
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

async function waitForImageReady(img: HTMLImageElement, timeoutMs = 4500): Promise<boolean> {
  img.loading = 'eager';
  img.decoding = 'sync';

  if (img.complete) {
    if (img.naturalWidth > 0) return true;
    return false;
  }

  return new Promise((resolve) => {
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
      resolve(ok);
    };
    const timer = window.setTimeout(() => done(img.complete && img.naturalWidth > 0), timeoutMs);
    const onLoad = () => done(img.naturalWidth > 0);
    const onError = () => done(false);
    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', onError, { once: true });
  });
}

/**
 * Inlines every same-origin <img> inside root as a base64 data URI so SVG
 * <foreignObject> capture never drops an image due to lazy loading or timing.
 */
async function inlineImagesAsDataUrls(
  root: HTMLElement,
  cache: Map<string, string>,
): Promise<{ total: number; failed: string[] }> {
  const imgs = Array.from(root.querySelectorAll<HTMLImageElement>('img'));
  const failed: string[] = [];

  await Promise.all(
    imgs.map(async (img) => {
      const rawSrc = img.getAttribute('src') || img.currentSrc || '';
      if (!rawSrc || rawSrc.startsWith('data:')) {
        await waitForImageReady(img, 2000);
        return;
      }

      if (cache.has(rawSrc)) {
        img.src = cache.get(rawSrc)!;
        await waitForImageReady(img, 2000);
        return;
      }

      try {
        const res = await fetch(rawSrc, { credentials: 'same-origin' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('text/html')) throw new Error('HTML fallback returned for image');
        const blob = await res.blob();
        const dataUrl = await blobToDataUrl(blob);
        cache.set(rawSrc, dataUrl);
        img.src = dataUrl;
        await waitForImageReady(img, 2500);
      } catch {
        const ok = await waitForImageReady(img, 2500);
        if (!ok) {
          failed.push(rawSrc);
          console.warn('[Capture PDF] Failed to inline image:', rawSrc);
        }
      }
    }),
  );

  return { total: imgs.length, failed };
}

function getImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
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
 * Fetches Google Fonts CSS once, keeps only vietnamese / latin / latin-ext subsets,
 * deduplicates and base64-inlines every woff2 file, and forces font-display: block
 * so SVG <foreignObject> never falls back to system fonts (e.g. Georgia with broken
 * Vietnamese diacritics like "Phâ `n" or "tâ `ng").
 */
async function buildEmbeddedFontCss(): Promise<string | undefined> {
  if (cachedEmbeddedFontCss) return cachedEmbeddedFontCss;

  const fontLink = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
    .map((l) => l.href)
    .find((href) => href.includes('fonts.googleapis.com/css2'));

  const cssUrl =
    fontLink ||
    'https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&display=swap';

  try {
    const res = await fetch(cssUrl, { mode: 'cors' });
    if (!res.ok) throw new Error(`Font CSS HTTP ${res.status}`);
    const rawCss = await res.text();

    // Parse Google Fonts subset comment + @font-face blocks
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

    // Collect unique font asset URLs across all weights so variable fonts download once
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
          const fRes = await fetch(fontUrl, { mode: 'cors' });
          if (!fRes.ok) return;
          const blob = await fRes.blob();
          const dataUrl = await blobToDataUrl(blob);
          fontDataMap.set(fontUrl, dataUrl);
        } catch {
          // Ignore individual font file errors and keep original URL fallback
        }
      }),
    );

    const finalCss = blocks
      .map((block) =>
        block
          .replace(/font-display\s*:\s*swap\s*;/gi, 'font-display: block;')
          .replace(urlRe, (full, _q, fontUrl) => {
            const dataUrl = fontDataMap.get(fontUrl);
            return dataUrl ? `url(${dataUrl})` : full;
          }),
      )
      .join('\n');

    cachedEmbeddedFontCss = finalCss;
    return finalCss;
  } catch (err) {
    console.warn('[Capture PDF] Could not pre-embed Google Fonts CSS:', err);
    return undefined;
  }
}

/**
 * Ensures every text node inside the capture deck uses precomposed Unicode NFC
 * so combining accents never split away from base vowels (e.g. from pasted localStorage data).
 */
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

export async function exportFullWebPdf(
  options: ExportFullWebPdfOptions = {},
): Promise<CapturePdfResult> {
  const {
    rootId = 'portfolio-capture-deck',
    fileName = 'Portfolio-NguyenTuanHung-FullWeb.pdf',
    scale = 1.8,
    jpegQuality = 0.88,
    backgroundColor = '#090504',
    onProgress,
  } = options;

  onProgress?.({ phase: 'preparing', current: 0, total: 1, label: 'Đang nhúng phông chữ tiếng Việt...' });

  const [{ domToJpeg }, { jsPDF }, embeddedFontCss] = await Promise.all([
    import('modern-screenshot'),
    import('jspdf'),
    buildEmbeddedFontCss(),
  ]);

  if (document.fonts && typeof document.fonts.ready !== 'undefined') {
    await Promise.race([
      document.fonts.ready,
      new Promise((r) => window.setTimeout(r, 4000)),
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
    label: 'Đang nạp toàn bộ ảnh minh chứng...',
  });

  const dataUrlCache = new Map<string, string>();
  const inlineStats = await inlineImagesAsDataUrls(root, dataUrlCache);

  // Give layout two animation frames after images become base64 data URIs
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

  const pdfWidthMm = 210; // Standard A4 width so it feels natural when reading or printing
  let pdf: InstanceType<typeof jsPDF> | null = null;
  let capturedCount = 0;

  for (let i = 0; i < pages.length; i++) {
    const pageEl = pages[i];
    const pageLabel = pageEl.getAttribute('data-capture-label') || `Trang ${i + 1}`;

    onProgress?.({
      phase: 'capturing',
      current: i + 1,
      total: pages.length,
      label: `Đang chụp ${i + 1}/${pages.length}: ${pageLabel}`,
    });
    await yieldFrame();

    const widthPx = Math.max(1, Math.round(pageEl.offsetWidth));
    const heightPx = Math.max(1, Math.round(pageEl.scrollHeight));

    const dataUrl = await domToJpeg(pageEl, {
      scale,
      quality: jpegQuality,
      backgroundColor,
      width: widthPx,
      height: heightPx,
      drawImageInterval: i === 0 ? 140 : 40,
      font: embeddedFontCss ? { cssText: embeddedFontCss } : undefined,
      style: {
        margin: '0',
        transform: 'none',
      },
      features: {
        fixSvgXmlDecode: true,
        removeControlCharacter: true,
        copyScrollbar: false,
      },
    });

    const dims = await getImageDimensions(dataUrl);
    const pageHeightMm = Math.max(80, Math.round(((dims.height / dims.width) * pdfWidthMm) * 100) / 100);
    const orientation = pdfWidthMm >= pageHeightMm ? 'landscape' : 'portrait';

    if (!pdf) {
      pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [pdfWidthMm, pageHeightMm],
        compress: true,
      });
    } else {
      pdf.addPage([pdfWidthMm, pageHeightMm], orientation);
    }

    pdf.setFillColor(backgroundColor);
    pdf.rect(0, 0, pdfWidthMm, pageHeightMm, 'F');
    pdf.addImage(dataUrl, 'JPEG', 0, 0, pdfWidthMm, pageHeightMm, undefined, 'FAST');
    capturedCount++;
  }

  if (!pdf) {
    throw new Error('Failed to create PDF document');
  }

  onProgress?.({
    phase: 'saving',
    current: pages.length,
    total: pages.length,
    label: 'Đang lưu tệp PDF...',
  });
  await yieldFrame();

  pdf.save(fileName);

  return {
    totalPages: capturedCount,
    totalImages: inlineStats.total,
    failedImages: inlineStats.failed,
    fileName,
  };
}
