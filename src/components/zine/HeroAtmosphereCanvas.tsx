import { memo, useEffect, useRef } from 'react';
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
 */
export const HeroAtmosphereCanvas = memo(function HeroAtmosphereCanvas({
  active,
  perfTier = 'full',
  seasonalTint = null,
}: HeroAtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const transferredRef = useRef(false);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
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
      dpr: Math.min(window.devicePixelRatio || 1, 1.5),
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
        worker.postMessage(
          {
            type: 'init',
            canvas: offscreen,
            width: m.width,
            height: m.height,
            dpr: m.dpr,
            perfTier,
            seasonalTint,
          },
          [offscreen],
        );

        const onResize = () => {
          const nm = getMetrics();
          worker?.postMessage({
            type: 'resize',
            width: nm.width,
            height: nm.height,
            dpr: nm.dpr,
            perfTier,
          });
        };

        const onVisibility = () => {
          worker?.postMessage({ type: 'pause', paused: document.hidden });
        };

        const onContextLost = (e: Event) => {
          e.preventDefault();
          worker?.postMessage({ type: 'pause', paused: true });
        };

        window.addEventListener('resize', onResize, { passive: true });
        document.addEventListener('visibilitychange', onVisibility);
        canvas.addEventListener('webglcontextlost', onContextLost);

        return () => {
          window.removeEventListener('resize', onResize);
          document.removeEventListener('visibilitychange', onVisibility);
          canvas.removeEventListener('webglcontextlost', onContextLost);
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
      perfTier,
      seasonalTint,
    });
    const mistCanvas = document.createElement('canvas');
    engine.setMistBuffer(mistCanvas);

    const resize = () => {
      if (cancelled) return;
      const nm = getMetrics();
      canvas.width = Math.floor(nm.width * nm.dpr);
      canvas.height = Math.floor(nm.height * nm.dpr);
      ctx.setTransform(nm.dpr, 0, 0, nm.dpr, 0, 0);
      engine.configure({
        width: nm.width,
        height: nm.height,
        dpr: nm.dpr,
        perfTier,
      });
    };

    const render = (now: number) => {
      if (cancelled || document.hidden) {
        rafId = null;
        return;
      }
      const dtSec = lastTime === 0 ? 1 / 60 : (now - lastTime) / 1000;
      lastTime = now;
      engine.step(dtSec);
      engine.render(ctx);
      rafId = window.requestAnimationFrame(render);
    };

    const onVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !cancelled && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(render);
      }
    };

    resize();
    void buildSpriteAtlas(seasonalTint).then((atlas) => {
      if (cancelled) {
        if (typeof (atlas as ImageBitmap).close === 'function') {
          (atlas as ImageBitmap).close();
        }
        return;
      }
      engine.setAtlas(atlas);
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(render);
    });

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      engine.dispose();
    };
  }, [active, perfTier, seasonalTint]);

  if (!active) return null;

  return (
    <canvas
      // Force a fresh DOM canvas if re-activated or tier/tint changes so transferControlToOffscreen never throws
      key={`${perfTier}-${seasonalTint ?? 'default'}`}
      ref={canvasRef}
      data-testid="hero-atmosphere-canvas"
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 z-[22] h-full w-full"
      style={{ contain: 'strict' }}
    />
  );
});
