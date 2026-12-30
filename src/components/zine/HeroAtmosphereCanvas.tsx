import { memo, useEffect, useRef, useState } from 'react';
import { buildSpriteAtlas, EmberSoAEngine } from '../../utils/emberEngine';

interface HeroAtmosphereCanvasProps {
  active: boolean;
  perfTier?: 'full' | 'eco';
  seasonalTint?: string | null;
}

/**
 * WeakSet guard prevents InvalidStateError under React StrictMode double-mount
 * because transferControlToOffscreen() is strictly one-way per DOM <canvas>.
 */
const TRANSFERRED_CANVASES = new WeakSet<HTMLCanvasElement>();

/**
 * 60fps Hero atmosphere canvas powered by OffscreenCanvas + Web Worker (#01),
 * SoA TypedArrays (#02), single createImageBitmap sprite atlas (#03),
 * 0.75x ambient mist buffer (#08), fixed-timestep dt clamp <= 33ms (#09),
 * and pre-compiled Path2D micro glints (#10), with clean main-thread fallback.
 *
 * ZERO-REMOUNT LIFECYCLE:
 * - Canvas, Web Worker, sprite atlas, and GPU swapchain are allocated ONCE and kept mounted.
 * - Toggling the Flame FX button pauses/resumes the existing loop via refs/messages and
 *   smoothly fades CSS opacity (~280ms) — zero double Worker spawns, zero compositor flashes.
 */
export const HeroAtmosphereCanvas = memo(function HeroAtmosphereCanvas({
  active,
  perfTier = 'full',
  seasonalTint = null,
}: HeroAtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const transferredRef = useRef(false);
  const activeRef = useRef(active);
  const perfTierRef = useRef(perfTier);
  const inViewRef = useRef(true);
  const syncFallbackRef = useRef<(() => void) | null>(null);
  const [shouldInit, setShouldInit] = useState(active);

  activeRef.current = active;
  perfTierRef.current = perfTier;

  useEffect(() => {
    if (active) setShouldInit(true);
  }, [active]);

  // Send lightweight pause/resume & perfTier updates without tearing down worker/canvas
  useEffect(() => {
    const worker = workerRef.current;
    if (worker) {
      worker.postMessage({
        type: 'pause',
        paused: !active || !inViewRef.current || document.hidden,
      });
    }
    syncFallbackRef.current?.();
  }, [active]);

  useEffect(() => {
    const worker = workerRef.current;
    if (worker) {
      worker.postMessage({
        type: 'resize',
        width: Math.max(1, window.innerWidth),
        height: Math.max(1, window.innerHeight),
        dpr: 1,
        perfTier,
      });
    }
    syncFallbackRef.current?.();
  }, [perfTier]);

  useEffect(() => {
    if (!shouldInit || typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const supportsOffscreen =
      typeof Worker !== 'undefined' &&
      typeof OffscreenCanvas !== 'undefined' &&
      typeof HTMLCanvasElement.prototype.transferControlToOffscreen === 'function' &&
      !TRANSFERRED_CANVASES.has(canvas) &&
      !transferredRef.current;

    const getMetrics = () => ({
      width: Math.max(1, window.innerWidth),
      height: Math.max(1, window.innerHeight),
      dpr: 1,
    });

    if (supportsOffscreen) {
      let worker: Worker | null = null;
      try {
        const offscreen = canvas.transferControlToOffscreen();
        TRANSFERRED_CANVASES.add(canvas);
        transferredRef.current = true;
        worker = new Worker(new URL('../../workers/emberWorker.ts', import.meta.url), {
          type: 'module',
        });
        workerRef.current = worker;

        const m = getMetrics();
        let lastW = m.width;
        let lastH = m.height;
        let lastDpr = m.dpr;
        worker.postMessage(
          {
            type: 'init',
            canvas: offscreen,
            width: m.width,
            height: m.height,
            dpr: m.dpr,
            perfTier: perfTierRef.current,
            seasonalTint,
          },
          [offscreen],
        );

        const pushPause = () => {
          worker?.postMessage({
            type: 'pause',
            paused: !activeRef.current || !inViewRef.current || document.hidden,
          });
        };
        pushPause();

        const onResize = () => {
          const nm = getMetrics();
          if (nm.width === lastW && nm.height === lastH && nm.dpr === lastDpr) return;
          lastW = nm.width;
          lastH = nm.height;
          lastDpr = nm.dpr;
          worker?.postMessage({
            type: 'resize',
            width: nm.width,
            height: nm.height,
            dpr: nm.dpr,
            perfTier: perfTierRef.current,
          });
        };

        const io =
          typeof IntersectionObserver !== 'undefined'
            ? new IntersectionObserver(
                (entries) => {
                  inViewRef.current = entries.some((entry) => entry.isIntersecting);
                  pushPause();
                },
                { threshold: 0.01 },
              )
            : null;
        io?.observe(canvas);

        const onContextLost = (e: Event) => {
          e.preventDefault();
          worker?.postMessage({ type: 'pause', paused: true });
        };
        const onContextRestored = () => {
          pushPause();
        };

        window.addEventListener('resize', onResize, { passive: true });
        document.addEventListener('visibilitychange', pushPause);
        canvas.addEventListener('contextlost', onContextLost);
        canvas.addEventListener('contextrestored', onContextRestored);

        return () => {
          io?.disconnect();
          window.removeEventListener('resize', onResize);
          document.removeEventListener('visibilitychange', pushPause);
          canvas.removeEventListener('contextlost', onContextLost);
          canvas.removeEventListener('contextrestored', onContextRestored);
          worker?.postMessage({ type: 'dispose' });
          worker?.terminate();
          workerRef.current = null;
        };
      } catch {
        worker?.terminate();
        workerRef.current = null;
        // Fall through to main-thread fallback if transfer fails
      }
    }

    // If canvas was already transferred by an earlier StrictMode mount pass, stop cleanly
    if (TRANSFERRED_CANVASES.has(canvas)) {
      return;
    }

    // Main-thread fallback using the exact same SoA + Sprite Atlas + 0.75x mist engine
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let rafId: number | null = null;
    let lastTime = 0;

    const m = getMetrics();
    const engine = new EmberSoAEngine({
      width: m.width,
      height: m.height,
      dpr: m.dpr,
      perfTier: perfTierRef.current,
      seasonalTint,
    });
    const mistCanvas = document.createElement('canvas');
    engine.setMistBuffer(mistCanvas);

    let lastFbW = 0;
    let lastFbH = 0;
    let lastFbDpr = 0;
    let lastFbTier = perfTierRef.current;

    const resize = () => {
      if (cancelled) return;
      const nm = getMetrics();
      if (
        nm.width === lastFbW &&
        nm.height === lastFbH &&
        nm.dpr === lastFbDpr &&
        perfTierRef.current === lastFbTier
      ) {
        return;
      }
      lastFbW = nm.width;
      lastFbH = nm.height;
      lastFbDpr = nm.dpr;
      lastFbTier = perfTierRef.current;
      canvas.width = Math.floor(nm.width * nm.dpr);
      canvas.height = Math.floor(nm.height * nm.dpr);
      ctx.setTransform(nm.dpr, 0, 0, nm.dpr, 0, 0);
      engine.configure({
        width: nm.width,
        height: nm.height,
        dpr: nm.dpr,
        perfTier: perfTierRef.current,
      });
    };

    const MIN_FRAME_MS = 1000 / 30;
    const render = (now: number) => {
      if (cancelled || document.hidden || !inViewRef.current || !activeRef.current) {
        rafId = null;
        lastTime = 0;
        return;
      }
      if (lastTime !== 0 && now - lastTime < MIN_FRAME_MS) {
        rafId = window.requestAnimationFrame(render);
        return;
      }
      const dtSec = lastTime === 0 ? 1 / 30 : Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      engine.step(dtSec);
      engine.render(ctx);
      rafId = window.requestAnimationFrame(render);
    };

    const syncLoop = () => {
      if (cancelled) return;
      if (perfTierRef.current !== lastFbTier) {
        resize();
      }
      const shouldRun = !document.hidden && inViewRef.current && activeRef.current;
      if (!shouldRun && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastTime = 0;
      } else if (shouldRun && rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(render);
      }
    };
    syncFallbackRef.current = syncLoop;

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewRef.current = entries.some((entry) => entry.isIntersecting);
              syncLoop();
            },
            { threshold: 0.01 },
          )
        : null;
    io?.observe(canvas);

    resize();
    void buildSpriteAtlas(seasonalTint).then((atlas) => {
      if (cancelled) {
        if (typeof (atlas as ImageBitmap).close === 'function') {
          (atlas as ImageBitmap).close();
        }
        return;
      }
      engine.setAtlas(atlas);
      syncLoop();
    });

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', syncLoop);

    return () => {
      cancelled = true;
      syncFallbackRef.current = null;
      io?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncLoop);
      engine.dispose();
    };
  }, [seasonalTint, shouldInit]);

  return (
    <canvas
      // Only re-create DOM canvas if seasonalTint actually changes (never on Flame toggle or perfTier)
      key={seasonalTint ?? 'default'}
      ref={canvasRef}
      data-testid="hero-atmosphere-canvas"
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 z-[22] h-full w-full transition-opacity duration-300 ease-out"
      style={{
        isolation: 'isolate',
        contain: 'strict',
        opacity: active ? 1 : 0,
      }}
    />
  );
});
