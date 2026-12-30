import { memo, useEffect, useRef, useState } from 'react';

const WORDMARK_SRC = '/assets/portfolio-script-demo.png';

/**
 * Dual pre-baked silhouette neon textures (baked ONCE offscreen per session):
 * - coreUrl:  tight incandescent neon gas tube (#FFFBEB -> #FDE68A -> #F59E0B -> #EA580C)
 *             kept steadily luminous directly behind the razor-sharp unfiltered letters
 * - auraUrl:  wide CineStill 800T crimson-amber outer halation (#EA580C -> #DC2626 -> #B91C1C)
 *             gently breathing via opacity ONLY
 *
 * Thickening the hairline script silhouette slightly before blurring ensures thin cursive
 * strokes radiate rich, authentic neon intensity instead of diluting to faint haze, with
 * ZERO runtime SVG feGaussianBlur, ZERO compositor tear, and ZERO letterform softness.
 */
interface WordmarkNeonTextures {
  coreUrl: string;
  auraUrl: string;
}

const GLOW_DRAW_W = 840;
const GLOW_DRAW_H = Math.round((GLOW_DRAW_W * 494) / 1256); // 330
const GLOW_PAD_X = 160;
const GLOW_PAD_Y = 150;
const GLOW_CANVAS_W = GLOW_DRAW_W + GLOW_PAD_X * 2; // 1160
const GLOW_CANVAS_H = GLOW_DRAW_H + GLOW_PAD_Y * 2; // 630

// Exact geometric inverse so pre-baked glow PNGs align sub-pixel-perfectly behind the crisp PNG
const GLOW_POS_STYLE = {
  left: `${(-(GLOW_PAD_X / GLOW_DRAW_W) * 100).toFixed(4)}%`,
  top: `${(-(GLOW_PAD_Y / GLOW_DRAW_H) * 100).toFixed(4)}%`,
  width: `${((GLOW_CANVAS_W / GLOW_DRAW_W) * 100).toFixed(4)}%`,
  height: `${((GLOW_CANVAS_H / GLOW_DRAW_H) * 100).toFixed(4)}%`,
} as const;

let cachedNeonPromise: Promise<WordmarkNeonTextures | null> | null = null;
let cachedNeonTextures: WordmarkNeonTextures | null = null;

function buildDilatedSilhouette(
  img: HTMLImageElement,
  color: string,
  dilatePx: number,
): HTMLCanvasElement | null {
  const c = document.createElement('canvas');
  c.width = GLOW_CANVAS_W;
  c.height = GLOW_CANVAS_H;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(img, GLOW_PAD_X, GLOW_PAD_Y, GLOW_DRAW_W, GLOW_DRAW_H);
  if (dilatePx > 0) {
    // Expand delicate cursive hairlines slightly so neon tube blur keeps rich peak brightness
    const steps = 8;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i * Math.PI * 2) / steps;
      ctx.drawImage(
        img,
        GLOW_PAD_X + Math.cos(ang) * dilatePx,
        GLOW_PAD_Y + Math.sin(ang) * dilatePx,
        GLOW_DRAW_W,
        GLOW_DRAW_H,
      );
    }
  }
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, GLOW_CANVAS_W, GLOW_CANVAS_H);
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

function drawBlurredPass(
  target: CanvasRenderingContext2D,
  silhouette: HTMLCanvasElement,
  blurPx: number,
  alpha: number,
  passes = 1,
) {
  target.save();
  const ctxWithFilter = target as CanvasRenderingContext2D & { filter?: string };
  if (typeof ctxWithFilter.filter === 'string') {
    ctxWithFilter.filter = `blur(${blurPx}px)`;
    target.globalAlpha = alpha;
    for (let i = 0; i < passes; i += 1) {
      target.drawImage(silhouette, 0, 0);
    }
  } else {
    // Fallback when Canvas2D filter is unavailable
    for (let r = blurPx * 0.65; r > 0; r -= Math.max(2.5, blurPx * 0.28)) {
      for (let a = 0; a < 8; a += 1) {
        const ang = (a * Math.PI) / 4;
        target.globalAlpha = alpha * 0.22;
        target.drawImage(silhouette, Math.cos(ang) * r, Math.sin(ang) * r);
      }
    }
  }
  target.restore();
}

export function getPrebakedWordmarkGlowUrl(): Promise<WordmarkNeonTextures | null> {
  if (cachedNeonTextures) return Promise.resolve(cachedNeonTextures);
  if (cachedNeonPromise) return cachedNeonPromise;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }

  cachedNeonPromise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        // 1) Wide crimson-amber outer neon halation (breathing slowly via opacity only)
        const auraCanvas = document.createElement('canvas');
        auraCanvas.width = GLOW_CANVAS_W;
        auraCanvas.height = GLOW_CANVAS_H;
        const actx = auraCanvas.getContext('2d');

        // 2) Tight incandescent gold-amber neon gas tube directly hugging the crisp letters
        const coreCanvas = document.createElement('canvas');
        coreCanvas.width = GLOW_CANVAS_W;
        coreCanvas.height = GLOW_CANVAS_H;
        const cctx = coreCanvas.getContext('2d');

        if (!actx || !cctx) {
          cachedNeonPromise = null;
          resolve(null);
          return;
        }

        const redSil = buildDilatedSilhouette(img, '#DC2626', 3.4);
        const deepOrangeSil = buildDilatedSilhouette(img, '#EA580C', 2.8);
        const amberSil = buildDilatedSilhouette(img, '#F59E0B', 2.2);
        const goldSil = buildDilatedSilhouette(img, '#FBBF24', 1.5);
        const creamSil = buildDilatedSilhouette(img, '#FDE68A', 0.9);
        const whiteSil = buildDilatedSilhouette(img, '#FFFBEB', 0.4);

        if (redSil) drawBlurredPass(actx, redSil, 40, 0.52, 2);
        if (deepOrangeSil) drawBlurredPass(actx, deepOrangeSil, 24, 0.48, 2);
        if (amberSil) drawBlurredPass(actx, amberSil, 14, 0.38, 2);

        if (deepOrangeSil) drawBlurredPass(cctx, deepOrangeSil, 18, 0.42, 2);
        if (amberSil) drawBlurredPass(cctx, amberSil, 10, 0.54, 2);
        if (goldSil) drawBlurredPass(cctx, goldSil, 5.2, 0.62, 2);
        if (creamSil) drawBlurredPass(cctx, creamSil, 2.8, 0.58, 1);
        if (whiteSil) drawBlurredPass(cctx, whiteSil, 1.4, 0.42, 1);

        cachedNeonTextures = {
          coreUrl: coreCanvas.toDataURL('image/png'),
          auraUrl: auraCanvas.toDataURL('image/png'),
        };
        resolve(cachedNeonTextures);
      } catch {
        cachedNeonPromise = null;
        resolve(null);
      }
    };
    img.onerror = () => {
      cachedNeonPromise = null;
      resolve(null);
    };
    img.src = WORDMARK_SRC;
  });

  return cachedNeonPromise;
}

// Warm up neon textures immediately in the browser so first paint glows without delay
if (typeof window !== 'undefined') {
  void getPrebakedWordmarkGlowUrl();
}

/**
 * Shared hook to read the one-time cached dual neon silhouette PNG textures.
 */
export function usePrebakedWordmarkGlow(): WordmarkNeonTextures | null {
  const [textures, setTextures] = useState<WordmarkNeonTextures | null>(cachedNeonTextures);

  useEffect(() => {
    if (textures) return;
    let alive = true;
    void getPrebakedWordmarkGlowUrl().then((res) => {
      if (alive && res) setTextures(res);
    });
    return () => {
      alive = false;
    };
  }, [textures]);

  return textures;
}

/**
 * Scoped CSS keyframes for the hero script wordmark cinematic effects.
 * Strictly GPU-composited transform & opacity only — zero animated filter/blur/shadow.
 */
export function HeroScriptFxStyles() {
  return (
    <style>{`
      @keyframes hswSpecularSweep {
        0% { transform: translate3d(-140%, 0, 0) skewX(-22deg); opacity: 0; }
        14% { opacity: 0.68; }
        54% { opacity: 0.68; }
        70% { transform: translate3d(560%, 0, 0) skewX(-22deg); opacity: 0; }
        100% { transform: translate3d(560%, 0, 0) skewX(-22deg); opacity: 0; }
      }
      @keyframes hswAuraBreath {
        0%, 100% { opacity: 0.7; }
        50% { opacity: 0.88; }
      }
      @keyframes hswStarTwinkle {
        0%, 100% { opacity: 0.2; transform: scale(0.76) rotate(0deg); }
        50% { opacity: 0.82; transform: scale(1.08) rotate(12deg); }
      }
      @keyframes hswRayDriftA {
        0%, 100% { transform: translate3d(-2%, 0, 0) rotate(-24deg); opacity: 0.68; }
        50% { transform: translate3d(2.5%, 0, 0) rotate(-21deg); opacity: 0.98; }
      }
      @keyframes hswRayDriftB {
        0%, 100% { transform: translate3d(2%, 0, 0) rotate(-28deg); opacity: 0.56; }
        50% { transform: translate3d(-2%, 0, 0) rotate(-25deg); opacity: 0.92; }
      }
      .hsw-specular-sweep {
        animation: hswSpecularSweep 4.6s cubic-bezier(0.32, 0.08, 0.24, 1) infinite;
      }
      .hsw-aura-breath {
        animation: hswAuraBreath 3.8s ease-in-out infinite;
      }
      .hsw-star-a {
        transform-box: fill-box;
        transform-origin: center;
        animation: hswStarTwinkle 3.4s ease-in-out infinite;
      }
      .hsw-star-b {
        transform-box: fill-box;
        transform-origin: center;
        animation: hswStarTwinkle 4.2s ease-in-out 1.1s infinite;
      }
      .hsw-star-c {
        transform-box: fill-box;
        transform-origin: center;
        animation: hswStarTwinkle 3.9s ease-in-out 2.0s infinite;
      }
      .hsw-ray-a {
        animation: hswRayDriftA 9.5s ease-in-out infinite;
      }
      .hsw-ray-b {
        animation: hswRayDriftB 11.2s ease-in-out 1.8s infinite;
      }
      /* Pure CSS mask-image clips sheen & spotlight cleanly to the exact calligraphy strokes */
      .hsw-letter-mask {
        -webkit-mask-image: url('${WORDMARK_SRC}');
        mask-image: url('${WORDMARK_SRC}');
        -webkit-mask-size: contain;
        mask-size: contain;
        -webkit-mask-repeat: no-repeat;
        mask-repeat: no-repeat;
        -webkit-mask-position: center;
        mask-position: center;
      }
      .hsw-paused .hsw-star-a,
      .hsw-paused .hsw-star-b,
      .hsw-paused .hsw-star-c {
        animation-play-state: paused;
      }
      @media (prefers-reduced-motion: reduce) {
        .hsw-specular-sweep,
        .hsw-aura-breath,
        .hsw-star-a,
        .hsw-star-b,
        .hsw-star-c,
        .hsw-ray-a,
        .hsw-ray-b {
          animation: none !important;
        }
      }
    `}</style>
  );
}

/**
 * Wide, ultra-soft volumetric diagonal light shafts drifting slowly behind the wordmark.
 * Zero runtime CSS filter: blur() and zero mix-blend-mode — edges are pre-softened
 * via multi-stop horizontal + vertical gradients for guaranteed zero-flicker 60fps.
 */
export const HeroScriptBackdropRays = memo(function HeroScriptBackdropRays({
  active,
}: {
  active: boolean;
}) {
  const playState = active ? 'running' : 'paused';
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[10] overflow-hidden transition-opacity duration-300 ease-out"
      style={{
        isolation: 'isolate',
        contain: 'layout paint',
        opacity: active ? 1 : 0,
        visibility: active ? 'visible' : 'hidden',
      }}
    >
      <div
        className="hsw-ray-a absolute -top-[28%] left-[12%] h-[155%] w-[28vw] max-w-[400px]"
        style={{
          animationPlayState: playState,
          background:
            'radial-gradient(ellipse 46% 52% at 50% 48%, rgba(245,158,11,0.14) 0%, rgba(234,88,12,0.08) 38%, rgba(245,158,11,0.025) 68%, rgba(245,158,11,0) 100%)',
        }}
      />
      <div
        className="hsw-ray-b absolute -top-[30%] left-[42%] h-[160%] w-[32vw] max-w-[460px]"
        style={{
          animationPlayState: playState,
          background:
            'radial-gradient(ellipse 48% 54% at 50% 48%, rgba(251,191,36,0.12) 0%, rgba(217,119,6,0.065) 40%, rgba(251,191,36,0.02) 70%, rgba(251,191,36,0) 100%)',
        }}
      />
      <div
        className="hsw-ray-a absolute -top-[24%] right-[6%] h-[150%] w-[24vw] max-w-[340px]"
        style={{
          animationPlayState: playState,
          background:
            'radial-gradient(ellipse 45% 50% at 50% 48%, rgba(234,88,12,0.11) 0%, rgba(185,28,28,0.055) 44%, rgba(234,88,12,0.015) 72%, rgba(234,88,12,0) 100%)',
        }}
      />
    </div>
  );
});

/**
 * Tiny 4-point diamond glint star for negative space accents with baked radial halo
 * (zero SVG Gaussian blur filter).
 */
function DiamondGlint({
  x,
  y,
  size,
  className,
  haloGradId,
}: {
  x: number;
  y: number;
  size: number;
  className: string;
  haloGradId: string;
}) {
  const s = size;
  const i = size * 0.22;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <g className={className}>
        <circle r={s * 3.4} fill={`url(#${haloGradId})`} />
        <path
          d={`M 0 ${-s} C ${i} ${-i}, ${i} ${-i}, ${s} 0 C ${i} ${i}, ${i} ${i}, 0 ${s} C ${-i} ${i}, ${-i} ${i}, ${-s} 0 C ${-i} ${-i}, ${-i} ${-i}, 0 ${-s} Z`}
          fill="#FFF8DF"
        />
      </g>
    </g>
  );
}

/**
 * Pre-renders 3 small radial-gradient spark sprites once so the rAF loop uses only
 * ultra-fast drawImage() calls (zero per-frame createRadialGradient / shadowBlur).
 */
function buildSparkSprites(): HTMLCanvasElement[] {
  const stops: Array<[string, string, string]> = [
    ['rgba(255, 248, 220, 0.95)', 'rgba(253, 230, 138, 0.42)', 'rgba(253, 230, 138, 0)'],
    ['rgba(253, 230, 138, 0.95)', 'rgba(251, 191, 36, 0.42)', 'rgba(251, 191, 36, 0)'],
    ['rgba(251, 191, 36, 0.9)', 'rgba(234, 88, 12, 0.38)', 'rgba(234, 88, 12, 0)'],
  ];
  return stops.map(([c0, c1, c2]) => {
    const c = document.createElement('canvas');
    c.width = 24;
    c.height = 24;
    const gctx = c.getContext('2d');
    if (gctx) {
      const g = gctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      g.addColorStop(0, c0);
      g.addColorStop(0.4, c1);
      g.addColorStop(1, c2);
      gctx.fillStyle = g;
      gctx.fillRect(0, 0, 24, 24);
    }
    return c;
  });
}

/**
 * Ambient micro-particle ember dust & golden sparks drifting gently upward around the wordmark.
 * Uses pre-rendered sprites, dt clamping <= 0.05s, DPR cap <= 2, and IntersectionObserver pause.
 */
function HeroScriptSparksCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  const syncRef = useRef<(() => void) | null>(null);

  activeRef.current = active;

  useEffect(() => {
    syncRef.current?.();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (reduced) return;

    const sprites = buildSparkSprites();
    let cssW = 0;
    let cssH = 0;
    let dpr = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(300, Math.round(rect.width || 1200));
      const nextH = Math.max(120, Math.round(rect.height || 470));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (nextW === cssW && nextH === cssH && nextDpr === dpr) return;
      cssW = nextW;
      cssH = nextH;
      dpr = nextDpr;
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = 24;
    const particles = Array.from({ length: count }, (_, idx) => {
      const seed = (idx + 1) * 9301;
      const rand = (n: number) => ((seed * (n + 17)) % 49297) / 49297;
      return {
        nx: 0.06 + rand(1) * 0.88,
        ny: 0.12 + rand(2) * 0.82,
        r: 1.0 + rand(3) * 2.1,
        vyNorm: (0.028 + rand(4) * 0.052), // normalized height/sec
        ampPx: 6 + rand(5) * 14,
        freq: 0.48 + rand(6) * 0.84, // rad/sec
        phase: rand(7) * Math.PI * 2,
        spriteIdx: idx % 3,
      };
    });

    let rafId: number | null = null;
    let lastTs = 0;
    let elapsed = 0;
    let inView = true;

    const render = (now: number) => {
      if (document.hidden || !inView || !activeRef.current) {
        rafId = null;
        lastTs = 0;
        return;
      }
      const dt = lastTs === 0 ? 1 / 60 : Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      ctx.clearRect(0, 0, cssW, cssH);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.ny -= p.vyNorm * dt;
        if (p.ny < 0.04) {
          p.ny = 0.96 - (i % 5) * 0.03;
        }
        const x = p.nx * cssW + Math.sin(elapsed * p.freq + p.phase) * p.ampPx;
        const y = p.ny * cssH;
        const fadeBottom = Math.min(1, (1 - p.ny) / 0.19);
        const fadeTop = Math.min(1, p.ny / 0.19);
        const twinkle = 0.6 + 0.4 * Math.sin(elapsed * 3.0 + p.phase * 2);
        const alpha = Math.max(0, fadeBottom * fadeTop * twinkle * 0.85);
        const drawR = p.r * 3.6;

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprites[p.spriteIdx], x - drawR, y - drawR, drawR * 2, drawR * 2);
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(render);
    };

    const syncLoop = () => {
      const shouldRun = !document.hidden && inView && activeRef.current;
      if (!shouldRun && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastTs = 0;
      } else if (shouldRun && rafId === null) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(render);
      }
    };
    syncRef.current = syncLoop;

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              syncLoop();
            },
            { threshold: 0.01 },
          )
        : null;
    io?.observe(canvas);

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', syncLoop);
    syncLoop();

    return () => {
      syncRef.current = null;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncLoop);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-[8%] -inset-y-[16%] h-[132%] w-[116%] overflow-visible transition-opacity duration-300 ease-out"
      style={{ contain: 'strict', opacity: active ? 1 : 0 }}
    />
  );
}

/**
 * Pure two-layer sharp wordmark core (shared cleanly between live CoverView and FilmReelCoverPlate):
 * - BACK GLOW LAYER: Pre-baked silhouette glow PNG + soft radial ambient pools (animated via opacity only)
 * - FRONT CRISP CORE LAYER: Unfiltered native-resolution "Portfolio" calligraphy with ZERO blur,
 *   ZERO drop-shadow, ZERO preserve-3d downsampling, ZERO blown-out brightness clipping
 * - VECTOR ACCENT OVERLAY: Pure geometricPrecision tapered golden flourish & 3 diamond glints
 */
export const HeroScriptWordmarkLayers = memo(function HeroScriptWordmarkLayers({
  active,
  interactiveSpotlight = false,
  idPrefix = 'hsw',
}: {
  active: boolean;
  interactiveSpotlight?: boolean;
  idPrefix?: string;
}) {
  const neonTextures = usePrebakedWordmarkGlow();
  const haloGradId = `${idPrefix}-glint-halo`;
  const flourishGradId = `${idPrefix}-flourish-grad`;

  const playState = active ? 'running' : 'paused';

  return (
    <div
      className="relative mx-auto w-full aspect-[1256/494]"
      style={{ isolation: 'isolate' }}
    >
      {/* OUTER CRIMSON-AMBER NEON HALATION — breathes gently via opacity ONLY */}
      <div
        aria-hidden="true"
        className="hsw-aura-breath pointer-events-none absolute inset-0"
        style={{ isolation: 'isolate', animationPlayState: playState }}
      >
        {neonTextures ? (
          <img
            src={neonTextures.auraUrl}
            alt=""
            decoding="sync"
            aria-hidden="true"
            className="pointer-events-none absolute max-w-none select-none"
            style={{ ...GLOW_POS_STYLE, backfaceVisibility: 'hidden', transform: 'translate3d(0, 0, 0)' }}
          />
        ) : (
          <div className="absolute -inset-x-[8%] -inset-y-[20%] rounded-full bg-[radial-gradient(ellipse_56%_50%_at_48%_50%,rgba(251,191,36,0.28)_0%,rgba(234,88,12,0.20)_38%,rgba(153,27,27,0.13)_60%,transparent_78%)]" />
        )}
      </div>

      {/* CALLIGRAPHIC NEON FLOURISH — strictly BEHIND both the tight neon tube & crisp letterforms */}
      <svg
        viewBox="0 0 1200 470"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full overflow-visible transition-opacity duration-300 ease-out"
        shapeRendering="geometricPrecision"
        aria-hidden="true"
        style={{ opacity: active ? 1 : 0.72 }}
      >
        <defs>
          <linearGradient
            id={`${flourishGradId}-outer`}
            gradientUnits="userSpaceOnUse"
            x1="296"
            y1="0"
            x2="1086"
            y2="0"
          >
            <stop offset="0%" stopColor="#EA580C" stopOpacity="0" />
            <stop offset="18%" stopColor="#EA580C" stopOpacity="0.14" />
            <stop offset="56%" stopColor="#F59E0B" stopOpacity="0.18" />
            <stop offset="86%" stopColor="#EA580C" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id={`${flourishGradId}-mid`}
            gradientUnits="userSpaceOnUse"
            x1="296"
            y1="0"
            x2="1086"
            y2="0"
          >
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
            <stop offset="18%" stopColor="#F59E0B" stopOpacity="0.24" />
            <stop offset="60%" stopColor="#FBBF24" stopOpacity="0.28" />
            <stop offset="88%" stopColor="#F59E0B" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id={flourishGradId}
            gradientUnits="userSpaceOnUse"
            x1="296"
            y1="0"
            x2="1086"
            y2="0"
          >
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
            <stop offset="16%" stopColor="#FDE68A" stopOpacity="0.76" />
            <stop offset="62%" stopColor="#FFF7ED" stopOpacity="0.86" />
            <stop offset="90%" stopColor="#FDE68A" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Tapered multi-tier neon glow fading smoothly to zero at both tips (no blunt ends) */}
        <path
          d="M 296 426.5 Q 665 378.5, 1086 244"
          fill="none"
          stroke={`url(#${flourishGradId}-outer)`}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 296 426.5 Q 665 378.5, 1086 244"
          fill="none"
          stroke={`url(#${flourishGradId}-mid)`}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 296 426 Q 665 376, 1086 244 Q 665 381, 296 427.5 Z"
          fill={`url(#${flourishGradId})`}
          opacity={0.78}
        />
      </svg>

      {/* TIGHT INCANDESCENT NEON GAS TUBE CORE — stays permanently luminous right behind the sharp strokes */}
      {neonTextures && (
        <img
          src={neonTextures.coreUrl}
          alt=""
          decoding="sync"
          aria-hidden="true"
          className="pointer-events-none absolute z-[1] max-w-none select-none opacity-90"
          style={{ ...GLOW_POS_STYLE, backfaceVisibility: 'hidden', transform: 'translate3d(0, 0, 0)' }}
        />
      )}

      {/* FRONT CRISP CORE LAYER — isolated mix-blend normal, zero blur, zero opacity drop, GPU-promoted */}
      <img
        src={WORDMARK_SRC}
        alt=""
        width={1256}
        height={494}
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        draggable={false}
        aria-hidden="true"
        className="hero-wordmark-core pointer-events-none relative z-[2] block h-full w-full object-contain select-none"
      />

      {/* CSS ALPHA-MASKED SPECULAR SHEEN & CURSOR SPOTLIGHT — isolated GPU layer */}
      <div
        aria-hidden="true"
        className="hsw-letter-mask pointer-events-none absolute inset-0 z-[3] overflow-hidden transition-opacity duration-300 ease-out"
        style={{
          opacity: active ? 1 : 0,
          backfaceVisibility: 'hidden',
          transform: 'translate3d(0, 0, 0)',
          isolation: 'isolate',
        }}
      >
        <div
          className="hsw-specular-sweep absolute -inset-y-[10%] left-0 w-[22%]"
          style={{
            animationPlayState: playState,
            background:
              'linear-gradient(90deg, rgba(255,247,214,0) 0%, rgba(253,230,138,0.24) 34%, rgba(255,253,245,0.52) 50%, rgba(253,230,138,0.24) 66%, rgba(245,158,11,0) 100%)',
          }}
        />
        {interactiveSpotlight && (
          <div
            className="absolute left-1/2 top-1/2 h-[64%] w-[36%] -translate-x-1/2 -translate-y-1/2"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,252,235,0.36) 0%, rgba(253,230,138,0.18) 44%, rgba(245,158,11,0) 74%)',
              transform:
                'translate3d(calc(var(--px, 0) * 260px), calc(var(--py, 0) * 105px), 0)',
            }}
          />
        )}
      </div>

      {/* FOREGROUND GLINT STARS — permanently mounted, fade & pause smoothly */}
      <svg
        viewBox="0 0 1200 470"
        className={`pointer-events-none absolute inset-0 z-[4] h-full w-full overflow-visible transition-opacity duration-300 ease-out${active ? '' : ' hsw-paused'}`}
        shapeRendering="geometricPrecision"
        aria-hidden="true"
        style={{ opacity: active ? 1 : 0 }}
      >
        <defs>
          <radialGradient id={haloGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.80" />
            <stop offset="20%" stopColor="#FDE68A" stopOpacity="0.56" />
            <stop offset="46%" stopColor="#F59E0B" stopOpacity="0.25" />
            <stop offset="76%" stopColor="#EA580C" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g>
          <DiamondGlint x={166} y={398} size={9.5} className="hsw-star-a" haloGradId={haloGradId} />
          <DiamondGlint x={614} y={96} size={8} className="hsw-star-b" haloGradId={haloGradId} />
          <DiamondGlint x={918} y={92} size={10.5} className="hsw-star-c" haloGradId={haloGradId} />
        </g>
      </svg>
    </div>
  );
});

/**
 * Transparent cream-gold "Portfolio" calligraphy wordmark with complete cinematic FX:
 * - Pre-baked silhouette amber-crimson outer aura (zero per-frame SVG blur)
 * - Unfiltered crisp native-resolution foreground letterforms (no white blowout, no 3D downsample blur)
 * - Alpha-masked diagonal specular light sweep & cursor-reactive golden spotlight
 * - Crisp vector golden calligraphic flourish strictly below "ortfolio"
 * - 3 twinkling 4-point diamond glint stars with baked radial halos
 * - Ambient rising ember sparks & golden dust particles (sprite-cached, offscreen-paused)
 */
export const HeroScriptWordmark = memo(function HeroScriptWordmark({ active = true }: { active?: boolean }) {
  return (
    <div className="relative w-full overflow-visible" style={{ isolation: 'isolate' }}>
      <HeroScriptFxStyles />

      {/* Rising golden dust & ember sparks framing the wordmark */}
      <HeroScriptSparksCanvas active={active} />

      <div className="relative px-[1.5%] py-[0.85%]">
        <HeroScriptWordmarkLayers
          active={active}
          interactiveSpotlight
          idPrefix="hsw-hero"
        />
      </div>
    </div>
  );
});
