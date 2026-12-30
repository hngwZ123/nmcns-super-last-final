import { buildSpriteAtlas, EmberSoAEngine, type EmberPerfTier } from '../utils/emberEngine';

type WorkerMessage =
  | {
      type: 'init';
      canvas: OffscreenCanvas;
      width: number;
      height: number;
      dpr: number;
      perfTier: EmberPerfTier;
      seasonalTint?: string | null;
    }
  | { type: 'resize'; width: number; height: number; dpr: number; perfTier: EmberPerfTier }
  | { type: 'pause'; paused: boolean }
  | { type: 'dispose' };

let canvas: OffscreenCanvas | null = null;
let ctx: OffscreenCanvasRenderingContext2D | null = null;
let engine: EmberSoAEngine | null = null;
let rafId: number | null = null;
let lastTime = 0;
let paused = false;
let disposed = false;

const MIN_FRAME_MS = 1000 / 30;

const applyCanvasTransform = (width: number, height: number, _dpr: number) => {
  if (!canvas || !ctx) return;
  const safeDpr = 1;
  canvas.width = Math.max(1, Math.floor(width * safeDpr));
  canvas.height = Math.max(1, Math.floor(height * safeDpr));
  ctx.setTransform(safeDpr, 0, 0, safeDpr, 0, 0);
};

const stopLoop = () => {
  if (rafId !== null) {
    self.cancelAnimationFrame(rafId);
    rafId = null;
  }
};

const loop = (now: number) => {
  if (disposed || paused || !engine || !ctx) {
    rafId = null;
    return;
  }
  if (lastTime !== 0 && now - lastTime < MIN_FRAME_MS) {
    rafId = self.requestAnimationFrame(loop);
    return;
  }
  const dtSec = lastTime === 0 ? 1 / 30 : (now - lastTime) / 1000;
  lastTime = now;
  engine.step(dtSec);
  engine.render(ctx);
  rafId = self.requestAnimationFrame(loop);
};

const startLoop = () => {
  if (disposed || paused || rafId !== null || !engine || !ctx) return;
  lastTime = 0;
  rafId = self.requestAnimationFrame(loop);
};

self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
  const msg = event.data;
  if (!msg) return;

  if (msg.type === 'init') {
    disposed = false;
    paused = false;
    canvas = msg.canvas;
    ctx = canvas.getContext('2d');
    if (!ctx) {
      self.postMessage({ type: 'error', reason: 'no-2d-context' });
      return;
    }
    applyCanvasTransform(msg.width, msg.height, msg.dpr);
    engine = new EmberSoAEngine({
      width: msg.width,
      height: msg.height,
      dpr: msg.dpr,
      perfTier: msg.perfTier,
      seasonalTint: msg.seasonalTint,
    });
    if (typeof OffscreenCanvas !== 'undefined') {
      engine.setMistBuffer(new OffscreenCanvas(Math.max(1, Math.floor(msg.width * 0.5)), Math.max(1, Math.floor(msg.height * 0.5))));
    }
    const atlas = await buildSpriteAtlas(msg.seasonalTint);
    if (disposed || !engine) {
      if (typeof (atlas as ImageBitmap).close === 'function') {
        (atlas as ImageBitmap).close();
      }
      return;
    }
    engine.setAtlas(atlas);
    startLoop();
    return;
  }

  if (msg.type === 'resize') {
    if (disposed) return;
    applyCanvasTransform(msg.width, msg.height, msg.dpr);
    engine?.configure({
      width: msg.width,
      height: msg.height,
      dpr: msg.dpr,
      perfTier: msg.perfTier,
    });
    return;
  }

  if (msg.type === 'pause') {
    if (disposed) return;
    paused = msg.paused;
    if (paused) {
      lastTime = 0;
      stopLoop();
    } else {
      startLoop();
    }
    return;
  }

  if (msg.type === 'dispose') {
    disposed = true;
    lastTime = 0;
    stopLoop();
    engine?.dispose();
    engine = null;
    ctx = null;
    canvas = null;
  }
};
