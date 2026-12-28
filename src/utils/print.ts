/**
 * Async pre-print preparation pipeline for rock-solid A4 PDF export.
 * Guarantees fonts are loaded, all images inside the print subtree are
 * eagerly decoded (with per-image timeout so a broken URL never hangs),
 * and two animation frames settle before invoking window.print().
 */

export interface PrintAuditResult {
  totalImages: number;
  failedImages: string[];
  timedOutImages: string[];
}

export interface PrepareAndPrintOptions {
  mode: 'portfolio' | 'detail';
  edition?: 'compact' | 'full';
  /** CSS selector or element resolver for the print subtree */
  getTargetRoot: () => HTMLElement | null;
  /** Optional wait before reading targetRoot (e.g., for lazy React mount) */
  waitForRootMs?: number;
  /** Per-image load/decode timeout (default 4000ms) */
  imageTimeoutMs?: number;
  /** Called right before window.print() with audit results */
  onBeforePrint?: (result: PrintAuditResult) => void;
  /** Called after printing completes (afterprint or safe fallback) */
  onCleanup?: () => void;
}

function waitForImage(
  img: HTMLImageElement,
  timeoutMs: number,
): Promise<'ok' | 'error' | 'timeout'> {
  return new Promise((resolve) => {
    // Force eager loading and synchronous decoding inside print container
    img.removeAttribute('loading');
    img.setAttribute('loading', 'eager');
    img.setAttribute('decoding', 'sync');

    let settled = false;
    const finish = (status: 'ok' | 'error' | 'timeout') => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
      resolve(status);
    };

    const timer = window.setTimeout(() => finish('timeout'), timeoutMs);

    const onLoad = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => finish('ok')).catch(() => finish('ok'));
      } else {
        finish('ok');
      }
    };

    const onError = () => finish('error');

    if (img.complete) {
      if (img.naturalWidth > 0) {
        onLoad();
      } else {
        finish('error');
      }
      return;
    }

    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', onError, { once: true });
  });
}

function waitForTwoAnimationFrames(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

async function waitForRoot(
  getTargetRoot: () => HTMLElement | null,
  maxWaitMs: number,
): Promise<HTMLElement | null> {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const el = getTargetRoot();
    if (el) return el;
    await new Promise((r) => window.setTimeout(r, 40));
  }
  return getTargetRoot();
}

export async function prepareAndPrint(options: PrepareAndPrintOptions): Promise<PrintAuditResult> {
  const {
    mode,
    edition,
    getTargetRoot,
    waitForRootMs = 4000,
    imageTimeoutMs = 4000,
    onBeforePrint,
    onCleanup,
  } = options;

  document.documentElement.dataset.printMode = mode;
  if (edition) {
    document.documentElement.dataset.printEdition = edition;
  } else {
    delete document.documentElement.dataset.printEdition;
  }
  document.body.classList.add('is-printing');

  const cleanup = () => {
    document.body.classList.remove('is-printing');
    delete document.documentElement.dataset.printMode;
    delete document.documentElement.dataset.printEdition;
    onCleanup?.();
  };

  let cleaned = false;
  const runCleanupOnce = () => {
    if (cleaned) return;
    cleaned = true;
    cleanup();
  };

  // Register afterprint listener and matchMedia fallback before triggering print
  window.addEventListener('afterprint', runCleanupOnce, { once: true });
  const printMql =
    typeof window.matchMedia === 'function' ? window.matchMedia('print') : null;
  const onMqlChange = (e: MediaQueryListEvent) => {
    if (!e.matches) {
      window.setTimeout(runCleanupOnce, 300);
    }
  };
  printMql?.addEventListener?.('change', onMqlChange);

  const originalCleanup = cleanup;
  const cleanupWithMql = () => {
    printMql?.removeEventListener?.('change', onMqlChange);
    originalCleanup();
  };
  let mqlCleaned = false;
  const safeCleanup = () => {
    if (mqlCleaned) return;
    mqlCleaned = true;
    cleanupWithMql();
  };

  const result: PrintAuditResult = {
    totalImages: 0,
    failedImages: [],
    timedOutImages: [],
  };

  try {
    // 1. Wait for web fonts (Vietnamese diacritics & display fonts)
    if (document.fonts && typeof document.fonts.ready !== 'undefined') {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => window.setTimeout(r, 3000)),
      ]);
    }

    // 2. Ensure target print DOM subtree is mounted
    const root = await waitForRoot(getTargetRoot, waitForRootMs);
    if (root) {
      // 3. Eager-load & decode every image inside the print subtree
      const imgs = Array.from(root.querySelectorAll<HTMLImageElement>('img'));
      result.totalImages = imgs.length;

      const outcomes = await Promise.all(
        imgs.map(async (img) => {
          const status = await waitForImage(img, imageTimeoutMs);
          return { img, status };
        }),
      );

      for (const { img, status } of outcomes) {
        const src = img.getAttribute('src') || img.currentSrc || '(empty src)';
        if (status === 'error') {
          result.failedImages.push(src);
          console.warn('[PDF Audit] Failed image:', src);
        } else if (status === 'timeout') {
          result.timedOutImages.push(src);
          console.warn('[PDF Audit] Timed out image:', src);
        }
      }
    }

    // 4. Allow 2 RAF ticks so layout & SVGs finish painting
    await waitForTwoAnimationFrames();

    // 5. Notify caller (toast / spinner off) & invoke print dialog
    onBeforePrint?.(result);
    window.print();
  } catch (err) {
    console.warn('[PDF Audit] Prepare failed:', err);
    safeCleanup();
  } finally {
    // Safe fallback only after 60s so Chrome's print preview never loses the DOM mid-render
    window.setTimeout(safeCleanup, 60000);
  }

  return result;
}
