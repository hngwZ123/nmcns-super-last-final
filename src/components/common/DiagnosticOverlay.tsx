import { useEffect, useState } from 'react';
import { Activity, X } from 'lucide-react';
import type { PerfTier } from '../../hooks/usePerformanceGovernor';

interface DiagnosticOverlayProps {
  perfTier: PerfTier;
  initialFps: number;
  effectsEnabled: boolean;
  isSoundEnabled: boolean;
  viewedCount: number;
}

const MAX_FRAMES = 120;

/**
 * Hidden live developer diagnostic pill toggled with Alt + Shift + D.
 * Captures LCP, INP, CLS (#49) and a 120-frame budget sparkline + Long Task counter (#50)
 * strictly while open (zero overhead while hidden).
 */
export function DiagnosticOverlay({
  perfTier,
  initialFps,
  effectsEnabled,
  isSoundEnabled,
  viewedCount,
}: DiagnosticOverlayProps) {
  const [open, setOpen] = useState(false);
  const [liveFps, setLiveFps] = useState(initialFps);
  const [hash, setHash] = useState('');
  const [lcpMs, setLcpMs] = useState<number | null>(null);
  const [clsVal, setClsVal] = useState(0);
  const [inpMs, setInpMs] = useState<number | null>(null);
  const [longTasks, setLongTasks] = useState(0);
  const [frameDts, setFrameDts] = useState<number[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    setHash(window.location.hash || '#trang-bia');

    const observers: PerformanceObserver[] = [];

    if (typeof PerformanceObserver !== 'undefined') {
      const supported = PerformanceObserver.supportedEntryTypes ?? [];
      const tryObserve = (
        type: string,
        handler: (list: PerformanceObserverEntryList) => void,
        buffered = true,
      ) => {
        if (!supported.includes(type)) return;
        try {
          const obs = new PerformanceObserver(handler);
          obs.observe({ type, buffered });
          observers.push(obs);
        } catch {
          // Ignore unsupported browser configurations
        }
      };

      tryObserve('largest-contentful-paint', (list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) setLcpMs(Math.round(last.startTime));
      });

      tryObserve('layout-shift', (list) => {
        let sum = 0;
        for (const entry of list.getEntries()) {
          const ls = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
          if (!ls.hadRecentInput && typeof ls.value === 'number') {
            sum += ls.value;
          }
        }
        if (sum > 0) setClsVal((prev) => Number((prev + sum).toFixed(4)));
      });

      tryObserve('event', (list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 0) {
            setInpMs((prev) => Math.max(prev ?? 0, Math.round(entry.duration)));
          }
        }
      }, false);

      tryObserve('longtask', (list) => {
        setLongTasks((prev) => prev + list.getEntries().length);
      });
    }

    let frames = 0;
    let fpsStart = performance.now();
    let prevNow = fpsStart;
    let lastSparkFlush = fpsStart;
    const ring: number[] = [];
    let rafId = 0;

    const loop = (now: number) => {
      const dt = Math.min(80, Math.max(0, now - prevNow));
      prevNow = now;
      ring.push(dt);
      if (ring.length > MAX_FRAMES) ring.shift();

      frames += 1;
      if (now - fpsStart >= 500) {
        setLiveFps(Math.round((frames * 1000) / (now - fpsStart)));
        frames = 0;
        fpsStart = now;
      }
      if (now - lastSparkFlush >= 220) {
        setFrameDts([...ring]);
        lastSparkFlush = now;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    const onHash = () => setHash(window.location.hash || '#trang-bia');
    window.addEventListener('hashchange', onHash);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('hashchange', onHash);
      observers.forEach((o) => o.disconnect());
    };
  }, [open]);

  if (!open) return null;

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const reduced =
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false;

  const sparkW = 240;
  const sparkH = 44;
  const maxDt = 40;
  const targetY = sparkH - (16.6 / maxDt) * sparkH;
  const sparkPath =
    frameDts.length > 1
      ? frameDts
          .map((dt, idx) => {
            const x = (idx / (MAX_FRAMES - 1)) * sparkW;
            const y = sparkH - (Math.min(maxDt, dt) / maxDt) * sparkH;
            return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(' ')
      : '';

  return (
    <aside
      data-testid="diagnostic-overlay"
      aria-label="Live Diagnostics"
      className="no-print fixed top-4 left-4 z-[220] w-[272px] rounded-xl border border-[#F59E0B]/45 bg-[#0A0504]/95 p-3 font-mono-tabular text-[10.5px] leading-relaxed text-[#FDE68A] shadow-2xl"
    >
      <div className="mb-2 flex items-center justify-between border-b border-[#F59E0B]/20 pb-1.5">
        <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider">
          <Activity className="h-3.5 w-3.5 text-[#F59E0B]" />
          Diagnostics
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close diagnostics"
          className="rounded p-0.5 hover:bg-white/10 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <dl className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px]">
        <dt className="text-[#FFF7ED]/55">FPS</dt>
        <dd className="text-right font-semibold">{liveFps}</dd>
        <dt className="text-[#FFF7ED]/55">DPR / Tier</dt>
        <dd className="text-right uppercase">{dpr.toFixed(2)} / {perfTier}</dd>
        <dt className="text-[#FFF7ED]/55">LCP / CLS</dt>
        <dd className="text-right">{lcpMs !== null ? `${lcpMs}ms` : '—'} / {clsVal.toFixed(3)}</dd>
        <dt className="text-[#FFF7ED]/55">INP / Long Tasks</dt>
        <dd className="text-right">{inpMs !== null ? `${inpMs}ms` : '—'} / {longTasks}</dd>
        <dt className="text-[#FFF7ED]/55">Reduced Motion</dt>
        <dd className="text-right">{reduced ? 'ON' : 'OFF'}</dd>
        <dt className="text-[#FFF7ED]/55">Effects / Sound</dt>
        <dd className="text-right">
          {effectsEnabled ? 'ON' : 'OFF'} / {isSoundEnabled ? 'ON' : 'OFF'}
        </dd>
        <dt className="text-[#FFF7ED]/55">Route / Read</dt>
        <dd className="truncate text-right">{hash} ({viewedCount})</dd>
      </dl>

      {/* #50 120-Frame Budget Sparkline */}
      <div className="mt-2.5 border-t border-[#F59E0B]/20 pt-2">
        <div className="mb-1 flex items-center justify-between text-[9px] uppercase tracking-wider text-[#FFF7ED]/55">
          <span>Frame Time (120f)</span>
          <span className="text-[#10B981]">16.6ms target</span>
        </div>
        <svg
          viewBox={`0 0 ${sparkW} ${sparkH}`}
          className="h-11 w-full rounded border border-[#F59E0B]/20 bg-[#050302]"
          aria-hidden="true"
        >
          <line
            x1="0"
            y1={targetY}
            x2={sparkW}
            y2={targetY}
            stroke="#10B981"
            strokeDasharray="3 3"
            strokeWidth="0.9"
            opacity="0.7"
          />
          {sparkPath && (
            <path d={sparkPath} fill="none" stroke="#FBBF24" strokeWidth="1.25" />
          )}
        </svg>
      </div>
    </aside>
  );
}

