/**
 * Shared Structure-of-Arrays (SoA) particle engine, single createImageBitmap sprite atlas,
 * pre-compiled Path2D flare geometry, and fixed-timestep accumulator (dt <= 33ms).
 * Used identically inside the OffscreenCanvas Web Worker and the main-thread fallback.
 */

export type EmberPerfTier = 'full' | 'eco';

export interface EmberEngineOptions {
  width: number;
  height: number;
  dpr: number;
  perfTier: EmberPerfTier;
  seasonalTint?: string | null;
}

const FIXED_DT = 1 / 60;
const MAX_DT = 0.033;

// Atlas layout: 256 x 64
// [0..31]    blackbody 0 (white-hot)
// [32..63]   blackbody 1 (molten amber)
// [64..95]   blackbody 2 (cooling crimson)
// [96..127]  blackbody 3 (dying ash)
// [128..191] cat's-eye bokeh disc
// [192..255] soft ambient mist / flare orb (also tinted for seasonal whispers)
const ATLAS_W = 256;
const ATLAS_H = 64;

const EMBER_CAPACITY = 36;
const BOKEH_CAPACITY = 14;

/** Build one single offscreen sprite atlas and promote to ImageBitmap when available. */
export async function buildSpriteAtlas(
  seasonalTint?: string | null,
): Promise<ImageBitmap | OffscreenCanvas | HTMLCanvasElement> {
  const canOffscreen = typeof OffscreenCanvas !== 'undefined';
  const sheet: OffscreenCanvas | HTMLCanvasElement = canOffscreen
    ? new OffscreenCanvas(ATLAS_W, ATLAS_H)
    : document.createElement('canvas');
  sheet.width = ATLAS_W;
  sheet.height = ATLAS_H;

  const ctx = sheet.getContext('2d') as OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;
  if (!ctx) return sheet;

  const emberPalettes: Array<[string, string, string]> = [
    ['rgba(255,251,235,0.95)', 'rgba(253,230,138,0.88)', 'rgba(245,158,11,0)'],
    ['rgba(253,230,138,0.92)', 'rgba(245,158,11,0.82)', 'rgba(234,88,12,0)'],
    ['rgba(245,158,11,0.85)', 'rgba(220,38,38,0.68)', 'rgba(127,29,29,0)'],
    ['rgba(220,38,38,0.55)', 'rgba(69,10,10,0.45)', 'rgba(20,6,6,0)'],
  ];

  // 4 blackbody temperature stops (32x32 cells along top row)
  for (let i = 0; i < 4; i += 1) {
    const cx = i * 32 + 16;
    const cy = 16;
    const [c0, c1, c2] = emberPalettes[i];
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 15);
    g.addColorStop(0, c0);
    g.addColorStop(0.38, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.fillRect(i * 32, 0, 32, 32);
  }

  // Cat's-eye bokeh disc at (128, 0, 64, 64)
  {
    const cx = 160;
    const cy = 32;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 31);
    g.addColorStop(0, 'rgba(253,230,138,0.92)');
    g.addColorStop(0.45, 'rgba(245,158,11,0.52)');
    g.addColorStop(1, 'rgba(127,29,29,0)');
    ctx.fillStyle = g;
    ctx.fillRect(128, 0, 64, 64);
  }

  // Soft flare / ambient mist orb at (192, 0, 64, 64)
  {
    const cx = 224;
    const cy = 32;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 31);
    const mid = seasonalTint || 'rgba(245,158,11,0.34)';
    g.addColorStop(0, 'rgba(255,251,235,0.46)');
    g.addColorStop(0.45, mid);
    g.addColorStop(1, 'rgba(7,4,3,0)');
    ctx.fillStyle = g;
    ctx.fillRect(192, 0, 64, 64);
  }

  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(sheet);
    } catch {
      return sheet;
    }
  }
  return sheet;
}

/** Pre-compile reusable polygon flare geometry into immutable Path2D (#10). */
function buildStarFlarePath(): Path2D | null {
  if (typeof Path2D === 'undefined') return null;
  const p = new Path2D();
  p.moveTo(0, -10);
  p.bezierCurveTo(1.1, -2.5, 2.5, -1.1, 10, 0);
  p.bezierCurveTo(2.5, 1.1, 1.1, 2.5, 0, 10);
  p.bezierCurveTo(-1.1, 2.5, -2.5, 1.1, -10, 0);
  p.bezierCurveTo(-2.5, -1.1, -1.1, -2.5, 0, -10);
  p.closePath();
  return p;
}

export class EmberSoAEngine {
  // Pre-allocated SoA TypedArrays for embers (#02 — zero per-frame allocations)
  private ex = new Float32Array(EMBER_CAPACITY);
  private ey = new Float32Array(EMBER_CAPACITY);
  private evx = new Float32Array(EMBER_CAPACITY);
  private evy = new Float32Array(EMBER_CAPACITY);
  private esize = new Float32Array(EMBER_CAPACITY);
  private ealpha = new Float32Array(EMBER_CAPACITY);
  private ephase = new Float32Array(EMBER_CAPACITY);
  private efreq1 = new Float32Array(EMBER_CAPACITY);
  private efreq2 = new Float32Array(EMBER_CAPACITY);
  private eflicker = new Float32Array(EMBER_CAPACITY);
  private elife = new Float32Array(EMBER_CAPACITY);
  private emaxLife = new Float32Array(EMBER_CAPACITY);
  private ekind = new Uint8Array(EMBER_CAPACITY);

  // Pre-allocated SoA TypedArrays for bokeh motes
  private bBaseX = new Float32Array(BOKEH_CAPACITY);
  private bBaseY = new Float32Array(BOKEH_CAPACITY);
  private bAmpX = new Float32Array(BOKEH_CAPACITY);
  private bAmpY = new Float32Array(BOKEH_CAPACITY);
  private bW1 = new Float32Array(BOKEH_CAPACITY);
  private bW2 = new Float32Array(BOKEH_CAPACITY);
  private bPhi = new Float32Array(BOKEH_CAPACITY);
  private bRadius = new Float32Array(BOKEH_CAPACITY);
  private bAlpha = new Float32Array(BOKEH_CAPACITY);
  private bKind = new Uint8Array(BOKEH_CAPACITY); // 0 = bg, 1 = fg

  private emberCount = 30;
  private bokehCount = 11;
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private perfTier: EmberPerfTier = 'full';
  private accumulator = 0;
  private simTimeMs = 0;
  private flarePath: Path2D | null;
  private atlas: ImageBitmap | OffscreenCanvas | HTMLCanvasElement | null = null;
  private mistCanvas: OffscreenCanvas | HTMLCanvasElement | null = null;
  private mistCtx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null = null;

  constructor(opts: EmberEngineOptions) {
    this.flarePath = buildStarFlarePath();
    this.configure(opts);
    this.initPools();
  }

  setAtlas(atlas: ImageBitmap | OffscreenCanvas | HTMLCanvasElement) {
    this.atlas = atlas;
  }

  setMistBuffer(canvas: OffscreenCanvas | HTMLCanvasElement | null) {
    this.mistCanvas = canvas;
    this.mistCtx = canvas
      ? (canvas.getContext('2d') as OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null)
      : null;
    this.syncMistBufferSize();
  }

  private syncMistBufferSize() {
    if (!this.mistCanvas) return;
    // #08 0.75x internal resolution buffer strictly for ultra-soft ambient mist wash
    const nextW = Math.max(1, Math.floor(this.width * 0.75));
    const nextH = Math.max(1, Math.floor(this.height * 0.75));
    if (this.mistCanvas.width === nextW && this.mistCanvas.height === nextH) return;
    this.mistCanvas.width = nextW;
    this.mistCanvas.height = nextH;
  }

  configure(opts: EmberEngineOptions) {
    this.width = Math.max(1, opts.width);
    this.height = Math.max(1, opts.height);
    this.dpr = Math.min(Math.max(1, opts.dpr), 1.5);
    const tierChanged = this.perfTier !== opts.perfTier;
    this.perfTier = opts.perfTier;
    this.emberCount = opts.perfTier === 'eco' ? 15 : 30;
    const bgTotal = opts.perfTier === 'eco' ? 3 : 7;
    const fgTotal = opts.perfTier === 'eco' ? 2 : 4;
    this.bokehCount = Math.min(BOKEH_CAPACITY, bgTotal + fgTotal);
    if (tierChanged) {
      for (let i = 0; i < BOKEH_CAPACITY; i += 1) {
        this.bKind[i] = i >= bgTotal ? 1 : 0;
      }
    }
    this.syncMistBufferSize();
  }

  private resetEmber(i: number, randomY: boolean) {
    const size = 1 + Math.random() * 2.5;
    const buoyancy = 1.45 - (size / 3.5) * 0.72;
    this.ex[i] = Math.random() * this.width;
    this.ey[i] = randomY ? Math.random() * this.height : this.height + 10 + Math.random() * 60;
    this.evx[i] = (Math.random() - 0.5) * 14;
    this.evy[i] = -(24 + Math.random() * 38) * buoyancy;
    this.esize[i] = size;
    this.ealpha[i] = 0.45 + Math.random() * 0.5;
    this.ephase[i] = Math.random() * Math.PI * 2;
    this.efreq1[i] = 0.0007 + Math.random() * 0.0009;
    this.efreq2[i] = 0.0017 + Math.random() * 0.0011;
    this.eflicker[i] = 0.0038 + Math.random() * 0.0055;
    this.elife[i] = 0;
    this.emaxLife[i] = 8 + Math.random() * 10;
    this.ekind[i] = i % 9 === 0 ? 1 : 0; // occasional star-flare ember using Path2D
  }

  private resetBokeh(i: number, fg: boolean) {
    this.bBaseX[i] = Math.random() * this.width;
    this.bBaseY[i] = Math.random() * this.height;
    this.bAmpX[i] = fg ? 60 + Math.random() * 70 : 40 + Math.random() * 55;
    this.bAmpY[i] = fg ? 42 + Math.random() * 55 : 28 + Math.random() * 44;
    this.bW1[i] = 0.00018 + Math.random() * 0.00014;
    this.bW2[i] = 0.00025 + Math.random() * 0.00016;
    this.bPhi[i] = Math.random() * Math.PI * 2;
    this.bRadius[i] = fg ? 52 + Math.random() * 44 : 16 + Math.random() * 28;
    this.bAlpha[i] = fg ? 0.032 + Math.random() * 0.025 : 0.055 + Math.random() * 0.07;
    this.bKind[i] = fg ? 1 : 0;
  }

  private initPools() {
    for (let i = 0; i < EMBER_CAPACITY; i += 1) this.resetEmber(i, true);
    const bgTotal = this.perfTier === 'eco' ? 3 : 7;
    for (let i = 0; i < BOKEH_CAPACITY; i += 1) {
      this.resetBokeh(i, i >= bgTotal);
    }
  }

  /** Fixed-timestep accumulator step with dt clamp <= 33ms (#09). */
  step(rawDtSec: number) {
    const clamped = Math.min(MAX_DT, Math.max(0.001, rawDtSec));
    this.accumulator += clamped;

    while (this.accumulator >= FIXED_DT) {
      this.simTimeMs += FIXED_DT * 1000;
      const now = this.simTimeMs;
      for (let i = 0; i < this.emberCount; i += 1) {
        const phase = this.ephase[i];
        const curl =
          Math.sin(now * this.efreq1[i] + phase) * 18 +
          Math.cos(now * this.efreq2[i] + phase * 1.7) * 9;
        this.ex[i] += (this.evx[i] + curl) * FIXED_DT;
        this.ey[i] += this.evy[i] * FIXED_DT;
        this.elife[i] += FIXED_DT;

        if (
          this.ey[i] < -18 ||
          this.ex[i] < -36 ||
          this.ex[i] > this.width + 36 ||
          this.elife[i] >= this.emaxLife[i]
        ) {
          this.resetEmber(i, false);
        }
      }
      this.accumulator -= FIXED_DT;
    }
  }

  render(ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D) {
    const atlas = this.atlas;
    if (!atlas) return;
    const w = this.width;
    const h = this.height;
    const now = this.simTimeMs;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxDist = Math.max(1, Math.hypot(cx, cy));

    ctx.clearRect(0, 0, w, h);

    // Optional 0.75x ambient mist wash pass (#08)
    if (this.mistCanvas && this.mistCtx) {
      const mw = this.mistCanvas.width;
      const mh = this.mistCanvas.height;
      this.mistCtx.clearRect(0, 0, mw, mh);
      const driftX = Math.sin(now * 0.00018) * mw * 0.06;
      const driftY = Math.cos(now * 0.00014) * mh * 0.04;
      this.mistCtx.globalAlpha = 0.22;
      this.mistCtx.drawImage(atlas, 192, 0, 64, 64, mw * 0.04 + driftX, mh * 0.28 + driftY, mw * 0.56, mh * 0.78);
      this.mistCtx.globalAlpha = 0.16;
      this.mistCtx.drawImage(atlas, 192, 0, 64, 64, mw * 0.42 - driftX, mh * 0.18 - driftY, mw * 0.52, mh * 0.72);
      this.mistCtx.globalAlpha = 1;

      ctx.globalAlpha = 0.48;
      ctx.drawImage(this.mistCanvas, 0, 0, w, h);
    }

    // 1. Background cat's-eye bokeh motes along Lissajous harmonic loops
    for (let i = 0; i < this.bokehCount; i += 1) {
      if (this.bKind[i] !== 0) continue;
      const phi = this.bPhi[i];
      const x = this.bBaseX[i] + Math.sin(now * this.bW1[i] + phi) * this.bAmpX[i];
      const y = this.bBaseY[i] + Math.sin(now * this.bW2[i] + phi * 1.4) * this.bAmpY[i];
      const radius = this.bRadius[i];
      const d = radius * 2;
      const dx = x - cx;
      const dy = y - cy;
      const distNorm = Math.min(1, Math.hypot(dx, dy) / maxDist);

      ctx.globalAlpha = this.bAlpha[i];
      if (distNorm > 0.36) {
        const flatten = 1 - (distNorm - 0.36) * 0.34;
        const angle = Math.atan2(dy, dx) + Math.PI / 2;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(flatten, 1);
        ctx.drawImage(atlas, 128, 0, 64, 64, -radius, -radius, d, d);
        ctx.restore();
      } else {
        ctx.drawImage(atlas, 128, 0, 64, 64, x - radius, y - radius, d, d);
      }
    }

    // 2. Buoyant curl-noise sparks with blackbody cooling curve & zero allocations
    for (let i = 0; i < this.emberCount; i += 1) {
      const y = this.ey[i];
      const x = this.ex[i];
      const lifeRatio = Math.max(0, Math.min(1, 1 - y / Math.max(1, h)));
      const spriteIdx = lifeRatio < 0.28 ? 0 : lifeRatio < 0.56 ? 1 : lifeRatio < 0.8 ? 2 : 3;
      const flicker = 0.72 + 0.28 * Math.sin(now * this.eflicker[i] + this.ephase[i]);
      const edgeFade = Math.min(1, (1 - lifeRatio) * 3.8 + 0.12, lifeRatio * 4.2 + 0.2);
      const glowR = this.esize[i] * 3.9;
      const d = glowR * 2;

      ctx.globalAlpha = Math.min(0.92, this.ealpha[i] * flicker * edgeFade);
      ctx.drawImage(atlas, spriteIdx * 32, 0, 32, 32, x - glowR, y - glowR, d, d);

      // Subtle pre-compiled Path2D micro star glint on hot white-amber embers (#10)
      if (this.ekind[i] === 1 && spriteIdx <= 1 && this.flarePath) {
        const s = 0.34 + flicker * 0.22;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s, s);
        ctx.fillStyle = '#FFFBEB';
        ctx.globalAlpha = Math.min(0.75, flicker * edgeFade * 0.55);
        ctx.fill(this.flarePath);
        ctx.restore();
      }
    }

    // 3. Large ultra-faint foreground dust motes
    for (let i = 0; i < this.bokehCount; i += 1) {
      if (this.bKind[i] !== 1) continue;
      const phi = this.bPhi[i];
      const x = this.bBaseX[i] + Math.sin(now * this.bW1[i] + phi) * this.bAmpX[i];
      const y = this.bBaseY[i] + Math.sin(now * this.bW2[i] + phi * 1.2) * this.bAmpY[i];
      const radius = this.bRadius[i];
      ctx.globalAlpha = this.bAlpha[i];
      ctx.drawImage(atlas, 128, 0, 64, 64, x - radius, y - radius, radius * 2, radius * 2);
    }

    ctx.globalAlpha = 1;
  }

  dispose() {
    if (this.atlas && typeof (this.atlas as ImageBitmap).close === 'function') {
      (this.atlas as ImageBitmap).close();
    }
    this.atlas = null;
    this.mistCanvas = null;
    this.mistCtx = null;
  }
}
