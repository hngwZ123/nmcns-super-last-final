import { useEffect, useState } from 'react';

export type PerfTier = 'full' | 'eco';

export interface OpticsEngineState {
  perfTier: PerfTier;
  fps: number;
}

/**
 * Shared singleton optics state so Hero canvas, chains, shards, and cards
 * read damped pointer/velocity/scroll values without competing RAF loops.
 */
export const opticsLiveBus = {
  targetPx: 0,
  targetPy: 0,
  px: 0,
  py: 0,
  vx: 0,
  vy: 0,
  lastClientX: 0,
  lastClientY: 0,
  lastPointerTime: 0,
  chainImpulseLeft: 0,
  chainImpulseRight: 0,
  scrollY: 0,
  scrollVel: 0,
  scrollEnergy: 0,
  irisDip: 0,
  subscribers: new Set<() => void>(),
};

const FIXED_STEP = 1 / 60;
const MAX_FRAME_DT = 0.033;

/**
 * Unified Optics & Motion Physics Governor:
 * - FastDOM strict Phase A (reads) -> Phase B (writes) batching (#06)
 * - Fixed-timestep accumulator with clamped dt <= 33ms (#09)
 * - Auto-sleeps at zero velocity & pauses immediately on visibilitychange
 */
export function useOpticsEngine(effectsEnabled: boolean): OpticsEngineState {
  const [perfTier, setPerfTier] = useState<PerfTier>('full');
  const [fps, setFps] = useState(60);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const root = document.documentElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;

    const isWeakHardware =
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
        ('deviceMemory' in navigator &&
          Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory) <= 4));

    if (isWeakHardware || reduced || !effectsEnabled) {
      setPerfTier('eco');
    } else {
      setPerfTier('full');
    }

    const activePhysics = effectsEnabled && !reduced;
    let rafId: number | null = null;
    let sleeping = true;
    let lastTime = performance.now();
    let accumulator = 0;
    let cooldownTimer: number | null = null;
    let scrollLastY = window.scrollY;
    let scrollLastT = performance.now();

    // Cached layout metrics (refreshed only on resize/mutation, never inside RAF writes)
    let cachedDocHeight = Math.max(1, root.scrollHeight - window.innerHeight);
    let cachedInnerHeight = Math.max(1, window.innerHeight);
    let cachedInnerWidth = Math.max(1, window.innerWidth);
    let needsBoundsMeasure = true;

    // Brief one-shot FPS probe
    const probeStart = performance.now();
    let probeFrames = 0;
    let probeDone = !activePhysics || Boolean(isWeakHardware);

    const stepPhysics = (dt: number) => {
      const stiffness = 95;
      const damping = 19.5;
      const ax = (opticsLiveBus.targetPx - opticsLiveBus.px) * stiffness - opticsLiveBus.vx * damping;
      const ay = (opticsLiveBus.targetPy - opticsLiveBus.py) * stiffness - opticsLiveBus.vy * damping;
      opticsLiveBus.vx += ax * dt;
      opticsLiveBus.vy += ay * dt;
      opticsLiveBus.px += opticsLiveBus.vx * dt;
      opticsLiveBus.py += opticsLiveBus.vy * dt;

      opticsLiveBus.chainImpulseLeft *= Math.pow(0.18, dt);
      opticsLiveBus.chainImpulseRight *= Math.pow(0.18, dt);
      if (Math.abs(opticsLiveBus.chainImpulseLeft) < 0.001) opticsLiveBus.chainImpulseLeft = 0;
      if (Math.abs(opticsLiveBus.chainImpulseRight) < 0.001) opticsLiveBus.chainImpulseRight = 0;

      opticsLiveBus.scrollVel *= Math.pow(0.08, dt);
      opticsLiveBus.scrollEnergy *= Math.pow(0.16, dt);
      opticsLiveBus.irisDip *= Math.pow(0.18, dt);
    };

    const isSuspended = () =>
      document.hidden ||
      document.body?.dataset?.folio3dActive === '1' ||
      document.body?.dataset?.pdfExporting === '1';

    const tick = (now: number) => {
      if (isSuspended()) {
        rafId = null;
        sleeping = true;
        return;
      }

      // === PHASE A: ALL DOM READS (FastDOM #06) ===
      const rawDt = Math.min(MAX_FRAME_DT, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      if (needsBoundsMeasure) {
        cachedInnerWidth = Math.max(1, window.innerWidth);
        cachedInnerHeight = Math.max(1, window.innerHeight);
        cachedDocHeight = Math.max(1, root.scrollHeight - cachedInnerHeight);
        needsBoundsMeasure = false;
      }
      const scrollY = opticsLiveBus.scrollY;
      const docH = cachedDocHeight;
      const vh = cachedInnerHeight;

      // === PURE PHYSICS STEP (fixed-timestep accumulator #09) ===
      accumulator += rawDt;
      while (accumulator >= FIXED_STEP) {
        stepPhysics(FIXED_STEP);
        accumulator -= FIXED_STEP;
      }

      const px = opticsLiveBus.px;
      const py = opticsLiveBus.py;
      const distSq = px * px + py * py;
      const invSq = 1 / (1 + distSq * 0.85);
      const polAlpha = 0.06 + (py * 0.5 + 0.5) * 0.14;
      const shadowShiftX = (-px * 10).toFixed(2);
      const lightAngleDeg = (px * 18).toFixed(2);
      const progress = Math.max(0, Math.min(1, scrollY / docH));
      const coverRatio = Math.max(0, Math.min(1, scrollY / vh));
      const scrollSkew = Math.max(-1.6, Math.min(1.6, opticsLiveBus.scrollVel * 0.045)).toFixed(3);

      // === PHASE B: ALL DOM WRITES (zero interleaved reads!) ===
      root.style.setProperty('--px', px.toFixed(4));
      root.style.setProperty('--py', py.toFixed(4));
      root.style.setProperty('--mouse-y', (py * 0.5 + 0.5).toFixed(4));
      root.style.setProperty('--inv-sq-light', invSq.toFixed(3));
      root.style.setProperty('--polarizer-opacity', polAlpha.toFixed(3));
      root.style.setProperty('--shadow-shift-x', `${shadowShiftX}px`);
      root.style.setProperty('--light-angle-num', lightAngleDeg);
      root.style.setProperty('--light-angle', `${lightAngleDeg}deg`);
      root.style.setProperty('--scroll-energy', opticsLiveBus.scrollEnergy.toFixed(3));
      root.style.setProperty('--iris-dip', opticsLiveBus.irisDip.toFixed(3));
      root.style.setProperty('--scroll-kelvin', progress.toFixed(4));
      root.style.setProperty('--cover-scroll-ratio', coverRatio.toFixed(4));
      root.style.setProperty('--scroll-skew', `${scrollSkew}deg`);

      if (!probeDone) {
        probeFrames += 1;
        const elapsed = now - probeStart;
        if (elapsed >= 1200) {
          const measured = Math.round((probeFrames * 1000) / elapsed);
          setFps(measured);
          if (measured < 38) setPerfTier('eco');
          probeDone = true;
        }
      }

      const settled =
        probeDone &&
        Math.abs(opticsLiveBus.targetPx - opticsLiveBus.px) < 0.001 &&
        Math.abs(opticsLiveBus.targetPy - opticsLiveBus.py) < 0.001 &&
        Math.abs(opticsLiveBus.vx) < 0.001 &&
        Math.abs(opticsLiveBus.vy) < 0.001 &&
        Math.abs(opticsLiveBus.scrollVel) < 0.05 &&
        opticsLiveBus.scrollEnergy < 0.005 &&
        opticsLiveBus.irisDip < 0.005 &&
        opticsLiveBus.chainImpulseLeft === 0 &&
        opticsLiveBus.chainImpulseRight === 0;

      if (settled) {
        rafId = null;
        sleeping = true;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!activePhysics || isSuspended()) return;
      if (sleeping) {
        sleeping = false;
        lastTime = performance.now();
        accumulator = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      needsBoundsMeasure = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || !activePhysics || isSuspended()) return;
      const w = cachedInnerWidth;
      const h = cachedInnerHeight;
      opticsLiveBus.targetPx = (e.clientX / w - 0.5) * 2;
      opticsLiveBus.targetPy = (e.clientY / h - 0.5) * 2;

      const now = performance.now();
      const dt = Math.max(8, now - opticsLiveBus.lastPointerTime);
      const speedX = (e.clientX - opticsLiveBus.lastClientX) / dt;
      opticsLiveBus.lastClientX = e.clientX;
      opticsLiveBus.lastClientY = e.clientY;
      opticsLiveBus.lastPointerTime = now;

      if (e.clientX < w * 0.24) {
        opticsLiveBus.chainImpulseLeft = Math.max(-1, Math.min(1, opticsLiveBus.chainImpulseLeft + speedX * 0.35));
      } else if (e.clientX > w * 0.76) {
        opticsLiveBus.chainImpulseRight = Math.max(-1, Math.min(1, opticsLiveBus.chainImpulseRight + speedX * 0.35));
      }

      wake();
    };

    const onScroll = () => {
      if (isSuspended()) return;
      const now = performance.now();
      const y = window.scrollY;
      const dy = y - scrollLastY;
      const dt = Math.max(8, now - scrollLastT);
      scrollLastY = y;
      scrollLastT = now;

      opticsLiveBus.scrollY = y;
      opticsLiveBus.scrollVel = Math.max(-40, Math.min(40, (dy / dt) * 16));
      opticsLiveBus.scrollEnergy = Math.min(1, Math.abs(dy) / 52);

      if (cooldownTimer !== null) window.clearTimeout(cooldownTimer);
      cooldownTimer = window.setTimeout(() => {
        opticsLiveBus.scrollEnergy = 0;
        wake();
      }, 400);

      wake();
    };

    const onVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        sleeping = true;
      } else if (!document.hidden && activePhysics) {
        wake();
      }
    };

    const io =
      typeof IntersectionObserver !== 'undefined' && activePhysics
        ? new IntersectionObserver(
            (entries) => {
              // Phase A: collect reads
              const updates: Array<{ el: HTMLElement; edge: 'top' | 'bottom' | null }> = [];
              const vh = cachedInnerHeight;
              for (const entry of entries) {
                const el = entry.target as HTMLElement;
                const rect = entry.boundingClientRect;
                const nearTop = rect.top >= -40 && rect.top < vh * 0.16;
                const nearBottom = rect.bottom <= vh + 40 && rect.bottom > vh * 0.84;
                updates.push({
                  el,
                  edge: nearTop ? 'top' : nearBottom ? 'bottom' : null,
                });
              }
              // Phase B: apply writes
              for (const u of updates) {
                if (u.edge) u.el.dataset.fresnelEdge = u.edge;
                else delete u.el.dataset.fresnelEdge;
              }
            },
            { threshold: [0, 0.25, 0.5, 0.75, 1] },
          )
        : null;

    let moTimer: number | null = null;
    const observeCards = () => {
      if (isSuspended()) return;
      needsBoundsMeasure = true;
      if (!io) return;
      document.querySelectorAll('.optics-card').forEach((node) => io.observe(node));
    };

    // Initial write
    root.style.setProperty('--px', opticsLiveBus.px.toFixed(4));
    root.style.setProperty('--py', opticsLiveBus.py.toFixed(4));
    root.style.setProperty('--scroll-kelvin', '0');

    if (activePhysics) {
      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      observeCards();
      wake();
    }

    const mo =
      io && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            if (isSuspended() || moTimer !== null) return;
            moTimer = window.setTimeout(() => {
              moTimer = null;
              observeCards();
            }, 150);
          })
        : null;
    if (mo) {
      mo.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (cooldownTimer !== null) window.clearTimeout(cooldownTimer);
      if (moTimer !== null) window.clearTimeout(moTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
      mo?.disconnect();
    };
  }, [effectsEnabled]);

  return { perfTier, fps };
}

/**
 * Triggers a whisper-subtle auto-iris exposure dip when returning
 * from bright evidence/modal views back to dark obsidian surfaces.
 */
export function triggerAutoIrisPulse(strength = 0.025) {
  opticsLiveBus.irisDip = Math.min(0.06, Math.max(opticsLiveBus.irisDip, strength));
  const root = document.documentElement;
  root.style.setProperty('--iris-dip', opticsLiveBus.irisDip.toFixed(3));
}
