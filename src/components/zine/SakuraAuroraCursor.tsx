import { memo, useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../../types/zine';

interface SakuraAuroraCursorProps {
  enabled: boolean;
  themeMode: ThemeMode;
}

type CursorVariant = 'default' | 'pointer' | 'text';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  life: number;
  maxLife: number;
  kind: 'star' | 'dot';
  colorIdx: number;
}

const MAX_PARTICLES = 36;
const LIGHT_COLORS = ['#B45309', '#D97706', '#C81E2E', '#1C100D'];
const DARK_COLORS = ['#FFF7ED', '#FDE68A', '#F59E0B', '#EA580C'];

function detectVariant(target: Element | null): CursorVariant {
  if (!target) return 'default';
  if (
    target.closest(
      'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]',
    )
  ) {
    return 'text';
  }
  if (
    target.closest(
      'a, button, [role="button"], [role="tab"], select, summary, label[for], .cursor-pointer',
    )
  ) {
    return 'pointer';
  }
  return 'default';
}

function makeStarSprite(color: string, glowColor: string): HTMLCanvasElement {
  const size = 24;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (!gctx) return c;
  const half = size / 2;

  // Soft baked radial halo (replaces expensive ctx.shadowBlur)
  const halo = gctx.createRadialGradient(half, half, 0, half, half, half);
  halo.addColorStop(0, glowColor);
  halo.addColorStop(0.45, 'rgba(245, 158, 11, 0.22)');
  halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
  gctx.fillStyle = halo;
  gctx.fillRect(0, 0, size, size);

  const r = 7;
  const inner = r * 0.22;
  gctx.fillStyle = color;
  gctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rad = i % 2 === 0 ? r : inner;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const px = half + Math.cos(angle) * rad;
    const py = half + Math.sin(angle) * rad;
    if (i === 0) gctx.moveTo(px, py);
    else gctx.lineTo(px, py);
  }
  gctx.closePath();
  gctx.fill();
  return c;
}

function makeDotSprite(color: string): HTMLCanvasElement {
  const size = 16;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (!gctx) return c;
  const half = size / 2;
  const g = gctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, color);
  g.addColorStop(0.42, color);
  g.addColorStop(1, 'rgba(245, 158, 11, 0)');
  gctx.fillStyle = g;
  gctx.fillRect(0, 0, size, size);
  return c;
}

export const SakuraAuroraCursor = memo(function SakuraAuroraCursor({
  enabled,
  themeMode,
}: SakuraAuroraCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorWrapRef = useRef<HTMLDivElement | null>(null);
  const cursorInnerRef = useRef<HTMLDivElement | null>(null);
  const isDarkRef = useRef(themeMode === 'dark');
  const variantRef = useRef<CursorVariant>('default');
  const pressedRef = useRef(false);
  const [finePointer, setFinePointer] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');

  isDarkRef.current = themeMode === 'dark';

  const applyInnerTransform = () => {
    const inner = cursorInnerRef.current;
    if (!inner) return;
    const v = variantRef.current;
    const p = pressedRef.current;
    inner.style.transform =
      v === 'text'
        ? `translate3d(-10px, -14px, 0) scale(${p ? 0.92 : 1})`
        : v === 'pointer'
          ? `scale(${p ? 0.94 : 1.15})`
          : `scale(${p ? 0.88 : 1})`;
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const active = enabled && finePointer;
  const activeRef = useRef(active);
  const syncActiveRef = useRef<(() => void) | null>(null);

  activeRef.current = active;

  useEffect(() => {
    syncActiveRef.current?.();
  }, [active]);

  useEffect(() => {
    if (!finePointer) {
      document.documentElement.classList.remove('custom-sakura-cursor');
      if (cursorWrapRef.current) cursorWrapRef.current.style.opacity = '0';
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    // Pre-render star & dot sprites once (zero ctx.shadowBlur in animation loop)
    const darkStars = DARK_COLORS.map((c) => makeStarSprite(c, 'rgba(245, 158, 11, 0.52)'));
    const lightStars = LIGHT_COLORS.map((c) => makeStarSprite(c, 'rgba(180, 83, 9, 0.34)'));
    const darkDots = DARK_COLORS.map((c) => makeDotSprite(c));
    const lightDots = LIGHT_COLORS.map((c) => makeDotSprite(c));

    let cancelled = false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;

    const resize = () => {
      if (cancelled || !canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = 1;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };
    resize();

    const particles: Particle[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 2,
      rotation: 0,
      rotationSpeed: 0,
      life: 0,
      maxLife: 1,
      kind: 'dot',
      colorIdx: 0,
    }));
    let writeHead = 0;
    let activeCount = 0;
    let lastX = -100;
    let lastY = -100;
    let lastSpawn = 0;
    let lastTarget: Element | null = null;
    let lastVariant: CursorVariant = 'default';
    let visibleFlag = false;
    let rafId: number | null = null;
    let lastFrame = 0;

    const syncActive = () => {
      if (activeRef.current) {
        document.documentElement.classList.add('custom-sakura-cursor');
      } else {
        document.documentElement.classList.remove('custom-sakura-cursor');
        visibleFlag = false;
        if (cursorWrapRef.current) cursorWrapRef.current.style.opacity = '0';
        for (let i = 0; i < MAX_PARTICLES; i += 1) {
          particles[i].active = false;
        }
        activeCount = 0;
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastFrame = 0;
        if (ctx) ctx.clearRect(0, 0, width, height);
      }
    };
    syncActiveRef.current = syncActive;
    syncActive();

    const MIN_FRAME_MS = 1000 / 30;
    const tick = (now: number) => {
      if (cancelled || document.hidden || !activeRef.current) {
        rafId = null;
        lastFrame = 0;
        return;
      }
      if (lastFrame !== 0 && now - lastFrame < MIN_FRAME_MS) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      // Clamp dt <= 0.05s (expressed in 60Hz ticks: max 3.0)
      const dtSec = lastFrame === 0 ? 1 / 30 : Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      const dt = dtSec * 60;
      lastFrame = now;

      if (ctx) {
        ctx.clearRect(0, 0, width, height);
        const dark = isDarkRef.current;
        const stars = dark ? darkStars : lightStars;
        const dots = dark ? darkDots : lightDots;

        let remaining = 0;
        for (let i = 0; i < MAX_PARTICLES; i += 1) {
          const p = particles[i];
          if (!p.active) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.active = false;
            continue;
          }
          remaining += 1;
          const progress = p.life / p.maxLife;
          const alpha =
            progress < 0.16 ? progress / 0.16 : Math.max(0, 1 - (progress - 0.16) / 0.84);

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation += p.rotationSpeed * dt;

          ctx.globalAlpha = alpha * (dark ? 0.9 : 0.75);
          if (p.kind === 'star') {
            const scale = 0.65 + Math.sin(progress * Math.PI) * 0.45;
            const drawSize = p.size * 3.2 * scale;
            const sprite = stars[p.colorIdx];
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            ctx.restore();
          } else {
            const drawSize = p.size * 3.6;
            const sprite = dots[p.colorIdx];
            ctx.drawImage(sprite, p.x - drawSize / 2, p.y - drawSize / 2, drawSize, drawSize);
          }
        }
        activeCount = remaining;
        ctx.globalAlpha = 1;
      }

      if (activeCount > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastFrame = 0;
      }
    };

    const startLoop = () => {
      if (rafId === null && !cancelled && activeRef.current) {
        lastFrame = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const spawnParticles = (x: number, y: number, count: number, boost = false) => {
      if (reducedMotion || !ctx || document.hidden || !activeRef.current) return;
      for (let i = 0; i < count; i += 1) {
        const p = particles[writeHead];
        writeHead = (writeHead + 1) % MAX_PARTICLES;
        if (!p.active) activeCount += 1;
        const kind: Particle['kind'] = Math.random() < 0.55 ? 'star' : 'dot';
        const angle = Math.random() * Math.PI * 2;
        const speed = boost ? 0.5 + Math.random() * 1.1 : 0.16 + Math.random() * 0.5;
        p.active = true;
        p.x = x + (Math.random() - 0.5) * 10 + 4;
        p.y = y + (Math.random() - 0.5) * 10 + 4;
        p.vx = Math.cos(angle) * speed * 0.45;
        p.vy = -0.25 - Math.random() * 0.45;
        p.size = kind === 'star' ? 3.5 + Math.random() * 3.5 : 1.1 + Math.random() * 1.5;
        p.rotation = Math.random() * Math.PI;
        p.rotationSpeed = (Math.random() - 0.5) * 0.04;
        p.life = 0;
        p.maxLife = 40 + Math.random() * 30;
        p.kind = kind;
        p.colorIdx = Math.floor(Math.random() * DARK_COLORS.length);
      }
      startLoop();
    };

    const handleMove = (e: PointerEvent) => {
      if (!activeRef.current) return;
      const x = e.clientX;
      const y = e.clientY;
      const wrap = cursorWrapRef.current;
      if (wrap) {
        wrap.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        if (!visibleFlag) {
          visibleFlag = true;
          wrap.style.opacity = '1';
        }
      }

      const target = e.target instanceof Element ? e.target : null;
      if (target !== lastTarget) {
        lastTarget = target;
        const nextVariant = detectVariant(target);
        if (nextVariant !== lastVariant) {
          lastVariant = nextVariant;
          variantRef.current = nextVariant;
          applyInnerTransform();
          setVariant(nextVariant);
        }
      }

      const dist = Math.hypot(x - lastX, y - lastY);
      const now = performance.now();
      if (dist >= 16 || (dist >= 6 && now - lastSpawn > 85)) {
        spawnParticles(x, y, 1, lastVariant === 'pointer');
        lastX = x;
        lastY = y;
        lastSpawn = now;
      }
    };

    const handleDown = (e: PointerEvent) => {
      if (!activeRef.current) return;
      pressedRef.current = true;
      applyInnerTransform();
      spawnParticles(e.clientX, e.clientY, 4, true);
    };

    const handleUp = () => {
      pressedRef.current = false;
      applyInnerTransform();
    };

    const handleLeave = () => {
      visibleFlag = false;
      if (cursorWrapRef.current) cursorWrapRef.current.style.opacity = '0';
    };

    const handleVisibility = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastFrame = 0;
      } else if (!document.hidden && activeCount > 0) {
        startLoop();
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleLeave);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      syncActiveRef.current = null;
      document.documentElement.classList.remove('custom-sakura-cursor');
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.documentElement.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [finePointer]);

  if (!finePointer) return null;

  const isDark = themeMode === 'dark';

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998] no-print transition-opacity duration-200 ease-out"
        style={{ isolation: 'isolate', contain: 'strict', opacity: active ? 1 : 0 }}
      />

      <div
        ref={cursorWrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] will-change-transform no-print"
        style={{
          isolation: 'isolate',
          opacity: 0,
          transition: 'opacity 140ms ease-out',
        }}
      >
        <div
          ref={cursorInnerRef}
          className="origin-top-left transition-transform duration-150 ease-out"
          style={{ transform: 'scale(1)' }}
        >
          {variant === 'text' ? (
            <svg width="20" height="28" viewBox="0 0 20 28" fill="none">
              <path
                d="M6 3 H14 M10 3 V25 M6 25 H14"
                stroke={isDark ? '#FFF7ED' : '#1C100D'}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              style={{
                marginLeft: '-3px',
                marginTop: '-3px',
              }}
            >
              {/* Sleek editorial diamond-star reticle pointer */}
              <path
                d="M3 3 L12.5 23 L15.2 15.2 L23 12.5 Z"
                fill={variant === 'pointer' ? '#F59E0B' : isDark ? '#FFF7ED' : '#1C100D'}
                stroke={isDark ? '#0B0605' : '#FFF7ED'}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {variant === 'pointer' && (
                <path
                  d="M19 4 C19.4 6.5 20.5 7.6 23 8 C20.5 8.4 19.4 9.5 19 12 C18.6 9.5 17.5 8.4 15 8 C17.5 7.6 18.6 6.5 19 4 Z"
                  fill={isDark ? '#FDE68A' : '#B45309'}
                />
              )}
            </svg>
          )}
        </div>
      </div>
    </>
  );
});
