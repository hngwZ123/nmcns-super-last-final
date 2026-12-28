import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { Check, RotateCcw, X } from 'lucide-react';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  action?: ToastAction;
  durationMs?: number;
  kind?: 'info' | 'copy' | 'undo';
}

interface ToastItem {
  id: number;
  message: string;
  action?: ToastAction;
  durationMs: number;
  kind: 'info' | 'copy' | 'undo';
  paused: boolean;
  offsetX: number;
}

interface ToastContextValue {
  notify: (message: string, options?: ToastOptions) => void;
  announce: (message: string) => void;
  triggerCopyPulse: () => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => {},
  announce: () => {},
  triggerCopyPulse: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

/**
 * Global toast & accessibility notification hub:
 * - #38 Stacked max-3 bottom-right glassmorphic toasts, hover-pause, click-close, horizontal swipe-to-dismiss.
 * - #32 Inline Undo action button valid for 4000ms.
 * - #40 Top-border 2px golden copy confirmation shimmer pulse (320ms).
 * - #46 Screen-reader-only aria-live="polite" announcer.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [liveText, setLiveText] = useState('');
  const [copyPulseKey, setCopyPulseKey] = useState(0);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());
  const touchStartXRef = useRef<Map<number, number>>(new Map());

  const removeToast = useCallback((id: number) => {
    const t = timersRef.current.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const scheduleDismiss = useCallback(
    (id: number, durationMs: number) => {
      const existing = timersRef.current.get(id);
      if (existing !== undefined) window.clearTimeout(existing);
      const timer = window.setTimeout(() => {
        removeToast(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [removeToast],
  );

  const announce = useCallback((message: string) => {
    setLiveText('');
    window.requestAnimationFrame(() => setLiveText(message));
  }, []);

  const triggerCopyPulse = useCallback(() => {
    setCopyPulseKey((k) => k + 1);
  }, []);

  const notify = useCallback(
    (message: string, options?: ToastOptions) => {
      const id = nextIdRef.current++;
      const durationMs = options?.durationMs ?? (options?.action ? 4000 : 2800);
      const kind = options?.kind ?? 'info';

      if (kind === 'copy') {
        triggerCopyPulse();
      }
      announce(message);

      setToasts((prev) => {
        const next: ToastItem[] = [
          ...prev.slice(-2),
          {
            id,
            message,
            action: options?.action,
            durationMs,
            kind,
            paused: false,
            offsetX: 0,
          },
        ];
        return next;
      });
      scheduleDismiss(id, durationMs);
    },
    [announce, scheduleDismiss, triggerCopyPulse],
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      map.clear();
    };
  }, []);

  const handlePause = (id: number, pause: boolean, durationMs: number) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, paused: pause } : t)));
    if (pause) {
      const timer = timersRef.current.get(id);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timersRef.current.delete(id);
      }
    } else {
      scheduleDismiss(id, durationMs);
    }
  };

  const handleTouchStart = (id: number, e: TouchEvent) => {
    touchStartXRef.current.set(id, e.touches[0]?.clientX ?? 0);
  };

  const handleTouchMove = (id: number, e: TouchEvent) => {
    const startX = touchStartXRef.current.get(id);
    if (startX === undefined) return;
    const dx = (e.touches[0]?.clientX ?? startX) - startX;
    if (dx > 0) {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, offsetX: dx } : t)));
    }
  };

  const handleTouchEnd = (id: number) => {
    const toast = toasts.find((t) => t.id === id);
    touchStartXRef.current.delete(id);
    if (toast && toast.offsetX > 72) {
      removeToast(id);
    } else {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, offsetX: 0 } : t)));
    }
  };

  return (
    <ToastContext.Provider value={{ notify, announce, triggerCopyPulse }}>
      {children}

      {/* #40 Top-Border 2px Golden Copy Confirmation Pulse */}
      {copyPulseKey > 0 && (
        <div
          key={copyPulseKey}
          aria-hidden="true"
          className="copy-top-pulse no-print pointer-events-none fixed inset-x-0 top-0 z-[200] h-[2px]"
        />
      )}

      {/* #46 Screen-Reader Live Region */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveText}
      </div>

      {/* #38 Stacked Toast Notification Queue (max 3) */}
      {toasts.length > 0 && (
        <div
          data-testid="toast-stack"
          className="no-print fixed right-4 bottom-4 z-[160] flex max-w-[340px] flex-col gap-2 sm:right-5 sm:bottom-5"
        >
          {toasts.map((item) => (
            <div
              key={item.id}
              role="status"
              data-testid="app-toast"
              onMouseEnter={() => handlePause(item.id, true, item.durationMs)}
              onMouseLeave={() => handlePause(item.id, false, item.durationMs)}
              onTouchStart={(e) => handleTouchStart(item.id, e)}
              onTouchMove={(e) => handleTouchMove(item.id, e)}
              onTouchEnd={() => handleTouchEnd(item.id)}
              className="flex items-center gap-2.5 rounded-xl border border-[#F59E0B]/45 bg-[#120907]/96 px-3.5 py-2.5 text-xs font-medium text-[#FFF7ED] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85)] transition-transform duration-150"
              style={{
                transform: item.offsetX > 0 ? `translate3d(${item.offsetX}px, 0, 0)` : undefined,
              }}
            >
              <Check className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
              <span className="min-w-0 flex-1 leading-snug">{item.message}</span>

              {item.action && (
                <button
                  type="button"
                  onClick={() => {
                    item.action?.onClick();
                    removeToast(item.id);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#F59E0B]/50 bg-[#F59E0B]/15 px-2.5 py-1 text-[10.5px] font-bold text-[#FDE68A] hover:bg-[#F59E0B] hover:text-[#070403] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  {item.action.label}
                </button>
              )}

              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => removeToast(item.id)}
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#FFF7ED]/55 hover:bg-white/10 hover:text-[#FFF7ED] cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}
