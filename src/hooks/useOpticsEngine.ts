import { useEffect, useState } from 'react';

export type PerfTier = 'full' | 'eco';

export interface OpticsEngineState {
  perfTier: PerfTier;
  fps: number;
}

/**
 * Shared singleton optics state mutated directly inside the unified RAF loop.
 * Subscribers (e.g. pendulum chains, shadow/specular consumers) read these
 * numbers without triggering React re-renders.
 */
export const opticsLiveBus = {
  targetPx: 0,
  targetPy: 0,
  px: 0,
  py: 0,
  vx: 0,
  vy: 0,
  mouseY: 0.5,
  fps: 60,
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

/**
 * Unified Optics & Motion Physics Engine (#50):
 * - Single fixed-timestep spring-physics RAF loop that auto-sleeps when settled
 * - Writes shared CSS custom properties (--px, --py, --inv-sq-light, --polarizer-opacity,
 *   --shadow-shift-x, --scroll-energy, --iris-dip, --scroll-kelvin, --scroll-skew,
 *   --light-angle, --light-angle-num, --cover-scroll-ratio)
 * - Auto-downgrades perfTier to 'eco' on <=4 cores, <=4GB RAM, or FPS < 38
 * - Uses IntersectionObserver for viewport Fresnel rims on .optics-card
 */
export function useOpticsEngine(effectsEnabled: boolean, paused = false): OpticsEngineState {
  const [perfTier, setPerfTier] = useState<PerfTier>('full');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const root = document.documentElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const isWeakHardware =
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
        ('deviceMemory' in navigator &&
          Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory) <= 4));

    if (isWeakHardware || reduced) {
      setPerfTier('eco');
    } else if (effectsEnabled) {
      setPerfTier((prev) => (prev === 'full' ? prev : 'full'));
    }

    const activePhysics = effectsEnabled && !reduced && !paused;

    // Seed clean baseline CSS variables
    const resetVars = () => {
      root.style.setProperty('--px', '0');
      root.style.setProperty('--py', '0');
      root.style.setProperty('--mouse-y', '0.5');
      root.style.setProperty('--inv-sq-light', '1');
      root.style.setProperty('--polarizer-opacity', '1');
      root.style.setProperty('--shadow-shift-x', '0px');
      root.style.setProperty('--light-angle-num', '0');
      root.style.setProperty('--light-angle', '0deg');
      root.style.setProperty('--scroll-energy', '0');
      root.style.setProperty('--iris-dip', '0');
      root.style.setProperty('--scroll-kelvin', '0');
      root.style.setProperty('--cover-scroll-ratio', '0');
      root.style.setProperty('--scroll-skew', '0deg');
    };

    if (!activePhysics) {
      if (!effectsEnabled || reduced) {
        resetVars();
      }
      return;
    }

    let rafId: number | null = null;
    let lastTs = performance.now();
    let accumulator = 0;
    const FIXED_STEP = 1 / 60;
    const MAX_FRAME_DT = 0.033;

    // Lightweight FPS sampling for #50 Auto-Eco governor
    let fpsFrames = 0;
    let fpsStart = performance.now();
    let lowFpsStreak = 0;
    let ecoLocked = Boolean(isWeakHardware);

    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let scrollDecayTimer: number | null = null;

    const writeRootVars = () => {
      const px = opticsLiveBus.px;
      const py = opticsLiveBus.py;
      const distSq = px * px + py * py;
      const invSq = Math.max(0.76, Math.min(1.16, 1.12 - distSq * 0.24));
      const polarizer = Math.max(0.82, Math.min(1, 0.96 - Math.abs(px) * 0.1));
      const shadowShift = -px * 8;
      const angle = Math.max(-18, Math.min(18, px * 18));

      root.style.setProperty('--px', px.toFixed(4));
      root.style.setProperty('--py', py.toFixed(4));
      root.style.setProperty('--mouse-y', opticsLiveBus.mouseY.toFixed(3));
      root.style.setProperty('--inv-sq-light', invSq.toFixed(3));
      root.style.setProperty('--polarizer-opacity', polarizer.toFixed(3));
      root.style.setProperty('--shadow-shift-x', `${shadowShift.toFixed(2)}px`);
      root.style.setProperty('--light-angle-num', angle.toFixed(2));
      root.style.setProperty('--light-angle', `${angle.toFixed(2)}deg`);
      root.style.setProperty('--scroll-energy', opticsLiveBus.scrollEnergy.toFixed(3));
      root.style.setProperty('--iris-dip', opticsLiveBus.irisDip.toFixed(3));
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      const rawDt = Math.max(0, (now - lastTs) / 1000);
      lastTs = now;
      const clampedDt = Math.min(rawDt, MAX_FRAME_DT);
      accumulator += clampedDt;

      // Sample FPS during active windows (require sustained low FPS before downgrading)
      fpsFrames += 1;
      const elapsed = now - fpsStart;
      if (elapsed >= 900) {
        const measured = Math.max(1, Math.min(120, Math.round((fpsFrames * 1000) / elapsed)));
        opticsLiveBus.fps = measured;
        if (!ecoLocked) {
          if (measured < 32) {
            lowFpsStreak += 1;
            if (lowFpsStreak >= 2) {
              ecoLocked = true;
              setPerfTier('eco');
            }
          } else {
            lowFpsStreak = 0;
          }
        }
        fpsFrames = 0;
        fpsStart = now;
      }

      // Spring-damper integration at fixed 60Hz steps
      const stiffness = 95;
      const damping = 19.5;
      while (accumulator >= FIXED_STEP) {
        const ax = (opticsLiveBus.targetPx - opticsLiveBus.px) * stiffness - opticsLiveBus.vx * damping;
        const ay = (opticsLiveBus.targetPy - opticsLiveBus.py) * stiffness - opticsLiveBus.vy * damping;
        opticsLiveBus.vx += ax * FIXED_STEP;
        opticsLiveBus.vy += ay * FIXED_STEP;
        opticsLiveBus.px += opticsLiveBus.vx * FIXED_STEP;
        opticsLiveBus.py += opticsLiveBus.vy * FIXED_STEP;

        // Impulse decay for chains
        opticsLiveBus.chainImpulseLeft *= 0.91;
        opticsLiveBus.chainImpulseRight *= 0.91;

        // Scroll energy & iris decay
        opticsLiveBus.scrollEnergy *= 0.92;
        opticsLiveBus.irisDip *= 0.88;

        accumulator -= FIXED_STEP;
      }

      writeRootVars();
      opticsLiveBus.subscribers.forEach((cb) => cb());

      const settled =
        Math.abs(opticsLiveBus.targetPx - opticsLiveBus.px) < 0.0008 &&
        Math.abs(opticsLiveBus.targetPy - opticsLiveBus.py) < 0.0008 &&
        Math.abs(opticsLiveBus.vx) < 0.001 &&
        Math.abs(opticsLiveBus.vy) < 0.001 &&
        Math.abs(opticsLiveBus.chainImpulseLeft) < 0.02 &&
        Math.abs(opticsLiveBus.chainImpulseRight) < 0.02 &&
        opticsLiveBus.scrollEnergy < 0.004 &&
        opticsLiveBus.irisDip < 0.002;

      if (settled) {
        opticsLiveBus.px = opticsLiveBus.targetPx;
        opticsLiveBus.py = opticsLiveBus.targetPy;
        opticsLiveBus.vx = 0;
        opticsLiveBus.vy = 0;
        opticsLiveBus.chainImpulseLeft = 0;
        opticsLiveBus.chainImpulseRight = 0;
        opticsLiveBus.scrollEnergy = 0;
        opticsLiveBus.irisDip = 0;
        writeRootVars();
        opticsLiveBus.subscribers.forEach((cb) => cb());
        rafId = null;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (rafId !== null || document.hidden) return;
      lastTs = performance.now();
      accumulator = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const nx = (e.clientX / w - 0.5) * 2;
      const ny = (e.clientY / h - 0.5) * 2;
      opticsLiveBus.targetPx = nx;
      opticsLiveBus.targetPy = ny;
      opticsLiveBus.mouseY = e.clientY / h;

      // #32 Air-Current pointer wake impulse for corner chains
      const now = performance.now();
      const dt = Math.max(8, now - opticsLiveBus.lastPointerTime);
      const dvx = (e.clientX - opticsLiveBus.lastClientX) / dt;
      opticsLiveBus.lastClientX = e.clientX;
      opticsLiveBus.lastClientY = e.clientY;
      opticsLiveBus.lastPointerTime = now;
      if (e.clientX < w * 0.28) {
        opticsLiveBus.chainImpulseLeft = Math.max(-7, Math.min(7, opticsLiveBus.chainImpulseLeft + dvx * 1.6));
      } else if (e.clientX > w * 0.72) {
        opticsLiveBus.chainImpulseRight = Math.max(-7, Math.min(7, opticsLiveBus.chainImpulseRight + dvx * 1.6));
      }

      wake();
    };

    const onScroll = () => {
      const y = window.scrollY;
      const now = performance.now();
      const dt = Math.max(16, now - lastScrollTime);
      const vel = (y - lastScrollY) / dt;
      lastScrollY = y;
      lastScrollTime = now;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, y / maxScroll));
      const coverRatio = Math.max(0, Math.min(1, y / Math.max(1, window.innerHeight)));
      const skewDeg = Math.max(-1.8, Math.min(1.8, vel * 0.85));

      opticsLiveBus.scrollY = y;
      opticsLiveBus.scrollVel = vel;
      opticsLiveBus.scrollEnergy = Math.min(1, Math.abs(vel) * 0.35);

      root.style.setProperty('--scroll-kelvin', progress.toFixed(3));
      root.style.setProperty('--cover-scroll-ratio', coverRatio.toFixed(3));
      root.style.setProperty('--scroll-skew', `${skewDeg.toFixed(2)}deg`);

      if (scrollDecayTimer !== null) window.clearTimeout(scrollDecayTimer);
      scrollDecayTimer = window.setTimeout(() => {
        root.style.setProperty('--scroll-skew', '0deg');
      }, 150);

      wake();
    };

    const onResize = () => {
      onScroll();
    };

    const onVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden) {
        wake();
      }
    };

    // #16 Grazing Fresnel Edge Rim on cards entering top/bottom viewport zones
    let io: IntersectionObserver | null = null;
    const observedCards = new WeakSet<Element>();
    const observeCards = () => {
      if (!io) return;
      document.querySelectorAll('.optics-card').forEach((el) => {
        if (observedCards.has(el)) return;
        observedCards.add(el);
        io?.observe(el);
      });
    };
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (!entry.isIntersecting) {
              delete el.dataset.fresnelEdge;
              continue;
            }
            const vh = window.innerHeight || 800;
            const rect = entry.boundingClientRect;
            if (rect.top < vh * 0.22) {
              el.dataset.fresnelEdge = 'top';
            } else if (rect.bottom > vh * 0.78) {
              el.dataset.fresnelEdge = 'bottom';
            } else {
              delete el.dataset.fresnelEdge;
            }
          }
        },
        { threshold: [0, 0.25, 0.5, 0.75, 1] },
      );
      observeCards();
    }

    // Re-attach observer on DOM additions (lightweight MutationObserver debounced)
    let moTimer: number | null = null;
    const mo =
      typeof MutationObserver !== 'undefined' && io
        ? new MutationObserver(() => {
            if (moTimer !== null) return;
            moTimer = window.setTimeout(() => {
              observeCards();
              moTimer = null;
            }, 150);
          })
        : null;
    mo?.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    onScroll();

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (scrollDecayTimer !== null) window.clearTimeout(scrollDecayTimer);
      if (moTimer !== null) window.clearTimeout(moTimer);
      io?.disconnect();
      mo?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [effectsEnabled, paused]);

  return { perfTier, fps: opticsLiveBus.fps };
}

let irisResetTimer: number | null = null;

/**
 * Triggers a whisper-subtle auto-iris exposure dip when returning
 * from bright evidence/modal views back to dark obsidian surfaces.
 */
export function triggerAutoIrisPulse(strength = 0.025) {
  if (typeof document === 'undefined') return;
  opticsLiveBus.irisDip = Math.min(0.06, Math.max(0, strength));
  const root = document.documentElement;
  root.style.setProperty('--iris-dip', opticsLiveBus.irisDip.toFixed(3));
  if (irisResetTimer !== null) window.clearTimeout(irisResetTimer);
  // Smooth decay fallback even if RAF bus is idle
  irisResetTimer = window.setTimeout(() => {
    irisResetTimer = null;
    opticsLiveBus.irisDip = 0;
    root.style.setProperty('--iris-dip', '0');
  }, 320);
}
