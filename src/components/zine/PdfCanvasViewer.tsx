import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Loader2 } from 'lucide-react';
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfCanvasViewerProps {
  url: string;
  fileName: string;
  zoomed: boolean;
}

interface PdfPageCanvasProps {
  doc: PDFDocumentProxy;
  pageNumber: number;
  containerWidth: number;
  baseAspect: number;
  onVisible?: (pageNumber: number) => void;
}

function PdfPageCanvas({
  doc,
  pageNumber,
  containerWidth,
  baseAspect,
  onVisible,
}: PdfPageCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shouldRender, setShouldRender] = useState(pageNumber <= 2);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldRender(true);
            if (entry.intersectionRatio >= 0.35 && onVisible) {
              onVisible(pageNumber);
            }
          }
        }
      },
      { rootMargin: '450px 0px', threshold: [0, 0.35, 0.7] },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [pageNumber, onVisible]);

  useEffect(() => {
    if (!shouldRender || containerWidth <= 0) return;
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;

    async function drawPage() {
      try {
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssWidth = Math.max(240, Math.floor(containerWidth));
        const scale = cssWidth / baseViewport.width;
        const viewport = page.getViewport({ scale: scale * dpr });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${Math.floor(baseViewport.height * scale)}px`;

        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        });
        renderTask = task;
        await task.promise;
        if (!cancelled) {
          setRendered(true);
        }
      } catch {
        // Ignore expected render cancellation when zooming or switching weeks.
      }
    }

    void drawPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // Ignore cancellation errors on unmounted canvases.
        }
      }
    };
  }, [doc, pageNumber, containerWidth, shouldRender]);

  const placeholderHeight = Math.max(280, Math.floor(containerWidth * baseAspect));

  return (
    <div
      ref={wrapperRef}
      data-pdf-page={pageNumber}
      className="relative mx-auto overflow-hidden rounded-[4px] border border-[#0B0F17]/20 bg-white shadow-sm"
      style={{
        width: containerWidth > 0 ? `${Math.floor(containerWidth)}px` : '100%',
        minHeight: rendered ? undefined : `${placeholderHeight}px`,
      }}
    >
      <canvas
        ref={canvasRef}
        data-testid="pdf-page-canvas"
        aria-label={`Trang ${pageNumber}`}
        className={`block bg-white transition-opacity duration-150 ${rendered ? 'opacity-100' : 'opacity-0'}`}
      />
      {!rendered && (
        <div className="absolute inset-0 flex items-center justify-center bg-white text-xs font-semibold text-[#0B0F17]/45">
          Đang hiển thị trang {pageNumber}…
        </div>
      )}
      <span className="no-print pointer-events-none absolute right-2.5 bottom-2 rounded bg-[#0B0F17]/75 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-white">
        {pageNumber}
      </span>
    </div>
  );
}

export function PdfCanvasViewer({ url, fileName, zoomed }: PdfCanvasViewerProps) {
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [baseAspect, setBaseAspect] = useState(1.414);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [measureWidth, setMeasureWidth] = useState(760);

  useEffect(() => {
    const maxFrame = zoomed ? 980 : 840;
    const area = scrollAreaRef.current;
    if (!area) {
      setMeasureWidth(maxFrame);
      return;
    }

    const update = () => {
      const inner = Math.max(260, area.clientWidth - 32);
      setMeasureWidth(Math.min(inner, maxFrame));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(area);
    return () => ro.disconnect();
  }, [zoomed]);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setErrorMsg(null);
    setPdfDoc(null);
    setNumPages(0);
    setCurrentPage(1);
    setPageInput('1');

    const loadingTask = getDocument({ url });

    loadingTask.promise
      .then(async (doc) => {
        if (cancelled) {
          return;
        }
        try {
          const first = await doc.getPage(1);
          const vp = first.getViewport({ scale: 1 });
          if (!cancelled && vp.width > 0) {
            setBaseAspect(vp.height / vp.width);
          }
        } catch {
          // Keep default A4 aspect ratio.
        }
        if (cancelled) {
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('error');
          setErrorMsg('Không thể hiển thị trực tiếp tệp PDF này trong khung xem.');
        }
      });

    return () => {
      cancelled = true;
      void loadingTask.destroy();
    };
  }, [url]);

  const jumpToPage = (target: number) => {
    if (!numPages) return;
    const clamped = Math.max(1, Math.min(numPages, target));
    setCurrentPage(clamped);
    setPageInput(String(clamped));
    const area = scrollAreaRef.current;
    const pageEl = area?.querySelector<HTMLElement>(`[data-pdf-page="${clamped}"]`);
    if (pageEl && area) {
      area.scrollTo({ top: Math.max(0, pageEl.offsetTop - 16), behavior: 'smooth' });
    }
  };

  return (
    <div
      data-testid="pdf-evidence-viewer"
      data-pdf-status={status}
      data-pdf-pages={numPages}
      className="mx-auto w-full"
    >
      {/* Compact navigation strip inside PDF viewport */}
      <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F59E0B]/25 bg-[#160C09] px-3 py-2 text-xs text-[#FFF7ED] shadow-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Trang PDF trước"
            disabled={status !== 'ready' || currentPage <= 1}
            onClick={() => jumpToPage(currentPage - 1)}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#F59E0B]/25 bg-[#0E0706] text-[#FFF7ED] hover:border-[#F59E0B] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number.parseInt(pageInput, 10);
              if (Number.isFinite(parsed)) {
                jumpToPage(parsed);
              } else {
                setPageInput(String(currentPage));
              }
            }}
            className="flex items-center gap-1.5 font-mono-tabular"
          >
            <label htmlFor="pdf-page-jump" className="sr-only">
              Số trang PDF
            </label>
            <input
              id="pdf-page-jump"
              type="text"
              inputMode="numeric"
              value={pageInput}
              disabled={status !== 'ready'}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={() => setPageInput(String(currentPage))}
              className="h-7 w-11 rounded border border-[#F59E0B]/30 bg-[#0E0706] px-1.5 text-center text-xs font-bold text-[#FFF7ED] focus:border-[#F59E0B] focus:outline-none"
            />
            <span className="font-semibold text-[#FFF7ED]/65">
              / {numPages || '—'} trang
            </span>
          </form>

          <button
            type="button"
            aria-label="Trang PDF sau"
            disabled={status !== 'ready' || currentPage >= numPages}
            onClick={() => jumpToPage(currentPage + 1)}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#F59E0B]/25 bg-[#0E0706] text-[#FFF7ED] hover:border-[#F59E0B] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <span className="font-mono-tabular text-[11px] font-medium text-[#FDE68A]/80">
          {status === 'loading'
            ? 'Đang tải bản PDF gốc…'
            : status === 'ready'
              ? `Bản PDF gốc · ${numPages} trang`
              : 'Lỗi tải PDF'}
        </span>
      </div>

      {/* Scrollable rendered PDF pages */}
      <div
        ref={scrollAreaRef}
        className="relative max-h-[760px] overflow-y-auto rounded-[6px] border border-[#F59E0B]/20 bg-[#1B1210] p-4"
      >
        {status === 'loading' && (
          <div className="flex min-h-[420px] flex-col items-center justify-center gap-2.5 text-xs font-semibold text-[#FFF7ED]/75">
            <Loader2 className="h-5 w-5 animate-spin text-[#F59E0B]" />
            <span>Đang mở tệp PDF gốc…</span>
          </div>
        )}

        {status === 'error' && (
          <div className="mx-auto my-8 max-w-md rounded-[6px] border border-[#E11D2E]/35 bg-[#160C09] p-6 text-center text-[#FFF7ED] shadow-sm">
            <p className="text-sm font-bold text-[#F87171]">{errorMsg}</p>
            <p className="mt-1.5 text-xs text-[#FFF7ED]/70">
              Bạn vẫn có thể tải trực tiếp tệp PDF gốc về máy để xem đầy đủ.
            </p>
            <a
              href={url}
              download={fileName}
              className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#991B1B] to-[#D97706] px-4 text-xs font-bold text-[#FFF7ED] hover:brightness-110"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Tải PDF gốc
            </a>
          </div>
        )}

        {status === 'ready' && pdfDoc && (
          <div className="space-y-5">
            {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
              <PdfPageCanvas
                key={`${url}-${pageNum}`}
                doc={pdfDoc}
                pageNumber={pageNum}
                containerWidth={measureWidth}
                baseAspect={baseAspect}
                onVisible={(num) => {
                  setCurrentPage(num);
                  setPageInput(String(num));
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
