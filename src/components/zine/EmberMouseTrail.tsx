import { memo, useEffect, useRef, useState } from 'react';

interface EmberParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxAge: number;
  curlPhase: number;
  curlFreq: number;
}

interface EmberMouseTrailProps {
  active: boolean;
}

const MAX_PARTICLES = 40;
const SPAWN_INTERVAL_MS = 35;

let cachedSparkSprite: HTMLCanvasElement | null = null;

function createSparkSprite(): HTMLCanvasElement {
  if (cachedSparkSprite) return cachedSparkSprite;
  const sprite = document.createElement('canvas');
  sprite.width = 16;
  sprite.height = 16;
  const sctx = sprite.getContext('2d');
  if (sctx) {
    const g = sctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, 'rgba(254, 243, 199, 1)');
    g.addColorStop(0.32, 'rgba(251, 191, 36, 0.85)');
    g.addColorStop(0.68, 'rgba(234, 88, 12, 0.45)');
    g.addColorStop(1, 'rgba(153, 27, 27, 0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 16, 16);
  }
  cachedSparkSprite = sprite;
  return sprite;
}

/**
 * Lightweight Cover-only canvas stamping pre-rendered amber sparks.
 * Keeps canvas mounted permanently and pauses/fades smoothly on Flame FX toggle
 * (zero buffer reallocation, zero duplicate RAF loops).
 */
export const EmberMouseTrail = memo(function EmberMouseTrail({ active }: EmberMouseTrailProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  const pauseClearRef = useRef<(() => void) | null>(null);
  const [shouldInit, setShouldInit] = useState(active);

  activeRef.current = active;

  useEffect(() => {
    if (active) {
      setShouldInit(true);
    } else {
      pauseClearRef.current?.();
    }
  }, [active]);

  useEffect(() => {
    if (!shouldInit || typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!isFinePointer || prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparkSprite = createSparkSprite();
    const particles: EmberParticle[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: 1.5,
      age: 0,
      maxAge: 1,
      curlPhase: 0,
      curlFreq: 0.01,
    }));
    let writeHead = 0;
    let activeCount = 0;
    let cancelled = false;
    let lastSpawn = 0;
    let rafId: number | null = null;
    let lastTime = 0;
    let inView = true;

    let offsetX = 0;
    let offsetY = 0;
    let cssWidth = 0;
    let cssHeight = 0;
    let currentDpr = 1;

    const resize = () => {
      if (cancelled) return;
      const rect = canvas.getBoundingClientRect();
      offsetX = rect.left;
      offsetY = rect.top;
      const nextW = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nextH = Math.max(1, Math.round(rect.height || window.innerHeight));
      const nextDpr = 1;
      if (nextW === cssWidth && nextH === cssHeight && nextDpr === currentDpr) {
        return;
      }
      cssWidth = nextW;
      cssHeight = nextH;
      currentDpr = nextDpr;
      canvas.width = nextW;
      canvas.height = nextH;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    const MIN_FRAME_MS = 1000 / 30;
    const draw = (now: number) => {
      if (cancelled || !activeRef.current || !inView || document.hidden) {
        rafId = null;
        lastTime = 0;
        return;
      }
      if (lastTime !== 0 && now - lastTime < MIN_FRAME_MS) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      const dt = lastTime === 0 ? 33 : Math.min(50, Math.max(1, now - lastTime));
      lastTime = now;
      const dtSec = dt / 1000;

      ctx.clearRect(0, 0, cssWidth, cssHeight);

      let remaining = 0;
      for (let i = 0; i < MAX_PARTICLES; i += 1) {
        const p = particles[i];
        if (!p.active) continue;
        p.age += dt;
        if (p.age >= p.maxAge) {
          p.active = false;
          continue;
        }
        remaining += 1;

        const life = 1 - p.age / p.maxAge;
        const curl = Math.sin(p.age * p.curlFreq + p.curlPhase) * 18;
        p.x += (p.vx + curl) * dtSec;
        p.y += p.vy * dtSec;
        p.vy *= 0.985;

        const r = p.radius * (0.45 + 0.55 * life);
        const glowR = r * 3.1;
        const d = glowR * 2;

        ctx.globalAlpha = life;
        ctx.drawImage(sparkSprite, p.x - glowR, p.y - glowR, d, d);
      }
      activeCount = remaining;
      ctx.globalAlpha = 1;

      if (activeCount > 0) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        rafId = null;
        lastTime = 0;
      }
    };

    const startLoop = () => {
      if (rafId === null && !cancelled && activeRef.current && inView && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    pauseClearRef.current = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
      for (let i = 0; i < MAX_PARTICLES; i += 1) {
        particles[i].active = false;
      }
      activeCount = 0;
      ctx.clearRect(0, 0, cssWidth, cssHeight);
    };

    const spawnSparks = (x: number, y: number) => {
      const count = Math.random() > 0.45 ? 2 : 1;
      for (let i = 0; i < count; i += 1) {
        const p = particles[writeHead];
        writeHead = (writeHead + 1) % MAX_PARTICLES;
        if (!p.active) activeCount += 1;
        p.active = true;
        p.x = x + (Math.random() - 0.5) * 6;
        p.y = y + (Math.random() - 0.5) * 6;
        p.vx = (Math.random() - 0.5) * 20;
        p.vy = -(34 + Math.random() * 44);
        p.radius = 1.5 + Math.random() * 2.0;
        p.age = 0;
        p.maxAge = 420 + Math.random() * 180;
        p.curlPhase = Math.random() * Math.PI * 2;
        p.curlFreq = 0.008 + Math.random() * 0.007;
      }
      startLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!activeRef.current || !inView || document.hidden) return;
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const now = performance.now();
      if (now - lastSpawn < SPAWN_INTERVAL_MS) return;
      lastSpawn = now;
      spawnSparks(e.clientX - offsetX, e.clientY - offsetY);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (!inView && rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
                lastTime = 0;
              }
            },
            { threshold: 0.01 },
          )
        : null;
    io?.observe(canvas);
    const onVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastTime = 0;
      }
    };
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      pauseClearRef.current = null;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [shouldInit]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="ember-mouse-trail"
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 z-[29] hidden h-full w-full transition-opacity duration-300 ease-out [@media(pointer:fine)]:block"
      style={{
        isolation: 'isolate',
        contain: 'strict',
        opacity: active ? 1 : 0,
      }}
    />
  );
});
