import { useEffect, useRef, type CSSProperties } from 'react';

/**
 * Scoped CSS keyframes for the hero script wordmark cinematic effects.
 * Respects prefers-reduced-motion automatically.
 */
export function HeroScriptFxStyles() {
  return (
    <style>{`
      @keyframes hswSpecularSweep {
        0% { transform: translateX(-420px) skewX(-22deg); opacity: 0; }
        12% { opacity: 1; }
        58% { opacity: 1; }
        72% { transform: translateX(1480px) skewX(-22deg); opacity: 0; }
        100% { transform: translateX(1480px) skewX(-22deg); opacity: 0; }
      }
      @keyframes hswAuraBreath {
        0%, 100% { opacity: 0.62; transform: scale(1); }
        50% { opacity: 0.96; transform: scale(1.028); }
      }
      @keyframes hswStarTwinkle {
        0%, 100% { opacity: 0.22; transform: scale(0.72) rotate(0deg); }
        50% { opacity: 0.95; transform: scale(1.12) rotate(12deg); }
      }
      @keyframes hswRayDriftA {
        0%, 100% { transform: translateX(-2%) rotate(-24deg); opacity: 0.72; }
        50% { transform: translateX(2.5%) rotate(-21deg); opacity: 1; }
      }
      @keyframes hswRayDriftB {
        0%, 100% { transform: translateX(2%) rotate(-28deg); opacity: 0.6; }
        50% { transform: translateX(-2%) rotate(-25deg); opacity: 0.95; }
      }
      .hsw-specular-sweep {
        animation: hswSpecularSweep 4.5s cubic-bezier(0.32, 0.08, 0.24, 1) infinite;
      }
      .hsw-aura-breath {
        transform-box: fill-box;
        transform-origin: center;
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
      .hsw-tilt-stage {
        transform-style: preserve-3d;
        transform: perspective(1100px) rotateY(calc(var(--px, 0) * 5deg)) rotateX(calc(var(--py, 0) * -4deg));
        will-change: transform;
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
        .hsw-tilt-stage {
          transform: none !important;
        }
      }
    `}</style>
  );
}

/**
 * Wide, ultra-soft volumetric diagonal light shafts drifting strictly behind the wordmark.
 */
export function HeroScriptBackdropRays({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15] overflow-hidden"
      style={{ mixBlendMode: 'screen' }}
    >
      <div
        className="hsw-ray-a absolute -top-[28%] left-[14%] h-[155%] w-[24vw] max-w-[340px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(251,191,36,0) 0%, rgba(245,158,11,0.14) 38%, rgba(234,88,12,0.08) 68%, rgba(245,158,11,0) 100%)',
          opacity: 0.9,
          filter: 'blur(26px)',
        }}
      />
      <div
        className="hsw-ray-b absolute -top-[30%] left-[44%] h-[160%] w-[28vw] max-w-[400px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(253,230,138,0) 0%, rgba(251,191,36,0.12) 42%, rgba(217,119,6,0.07) 72%, rgba(251,191,36,0) 100%)',
          opacity: 0.85,
          filter: 'blur(30px)',
        }}
      />
      <div
        className="hsw-ray-a absolute -top-[24%] right-[8%] h-[150%] w-[20vw] max-w-[280px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(251,191,36,0) 0%, rgba(234,88,12,0.11) 46%, rgba(185,28,28,0.05) 75%, rgba(234,88,12,0) 100%)',
          opacity: 0.78,
          filter: 'blur(28px)',
        }}
      />
    </div>
  );
}

/**
 * Lightweight low-density canvas of tiny crisp golden-amber sparks drifting gently upward.
 */
function HeroScriptSparksCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = 24;
    let rafId = 0;
    let w = 1;
    let h = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sparks = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 1.5,
      vy: 14 + Math.random() * 18,
      phase: idx * 0.9 + Math.random() * Math.PI * 2,
      sway: 10 + Math.random() * 14,
      alpha: 0.32 + Math.random() * 0.5,
      gold: Math.random() > 0.3,
    }));

    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      ctx.clearRect(0, 0, w, h);

      for (const s of sparks) {
        s.y -= s.vy * dt;
        s.phase += dt * 1.25;
        const drawX = s.x + Math.sin(s.phase) * s.sway;
        if (s.y < -8) {
          s.y = h + 6;
          s.x = Math.random() * w;
        }
        const edgeFade = Math.min(1, s.y / 60, (h - s.y) / 60);
        const a = Math.max(0, s.alpha * edgeFade);

        ctx.beginPath();
        ctx.arc(drawX, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? `rgba(253, 224, 128, ${a.toFixed(3)})`
          : `rgba(251, 146, 60, ${a.toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize, { passive: true });
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-[8%] -inset-y-[16%] h-[132%] w-[116%] overflow-visible"
    />
  );
}

/**
 * Tiny 4-point diamond glint star for negative space accents.
 */
function DiamondGlint({
  x,
  y,
  size,
  className,
}: {
  x: number;
  y: number;
  size: number;
  className: string;
}) {
  const s = size;
  const i = size * 0.22;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M 0 ${-s} C ${i} ${-i}, ${i} ${-i}, ${s} 0 C ${i} ${i}, ${i} ${i}, 0 ${s} C ${-i} ${i}, ${-i} ${i}, ${-s} 0 C ${-i} ${-i}, ${-i} ${-i}, 0 ${-s} Z`}
        fill="#FFF8DF"
        className={className}
      />
    </g>
  );
}

/**
 * Transparent cream-gold "Portfolio" calligraphy layered with full cinematic FX:
 * - Organic silhouette breathing heat aura
 * - Ultra-thin tapered golden calligraphic flourish strictly below "ortfolio"
 * - 3 tiny twinkling diamond glint stars in negative space
 * - Molten champagne-gold diagonal specular sweep clipped inside letterforms
 * - Subtle interactive 3D tilt (±5deg max) + cursor spotlight clipped inside letters
 * - Lightweight rising golden-amber spark particles
 */
export function HeroScriptWordmark({ active = true }: { active?: boolean }) {
  const spotlightStyle: CSSProperties = {
    transform: 'translate(calc(var(--px, 0) * 320px), calc(var(--py, 0) * 140px))',
  };

  return (
    <div className="relative w-full overflow-visible">
      <HeroScriptFxStyles />

      <div className={`relative w-full overflow-visible ${active ? 'hsw-tilt-stage' : ''}`}>
        {/* Rising low-density golden spark dust layer */}
        {active && <HeroScriptSparksCanvas active={active} />}

        <svg
          viewBox="0 0 1200 470"
          className="relative block h-auto w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Base soft amber-crimson bloom preserving original warm look */}
            <filter id="hswAmberBloom" x="-26%" y="-26%" width="152%" height="152%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3.8" result="blur1" />
              <feColorMatrix
                in="blur1"
                type="matrix"
                values="1 0 0 0 0.98  0 0.72 0 0 0.34  0 0 0.24 0 0.06  0 0 0 0.92 0"
                result="amberGlow"
              />
              <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur2" />
              <feColorMatrix
                in="blur2"
                type="matrix"
                values="1 0 0 0 0.92  0 0.34 0 0 0.08  0 0 0.12 0 0.02  0 0 0 0.7 0"
                result="crimsonGlow"
              />
              <feMerge>
                <feMergeNode in="crimsonGlow" />
                <feMergeNode in="amberGlow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Organic silhouette heat aura blur (multi-layer amber/crimson-orange) */}
            <filter id="hswSilhouetteAura" x="-30%" y="-35%" width="160%" height="170%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="16" result="softMid" />
              <feColorMatrix
                in="softMid"
                type="matrix"
                values="0 0 0 0 0.96  0 0 0 0 0.48  0 0 0 0 0.08  0 0 0 0.78 0"
                result="amberAura"
              />
              <feGaussianBlur in="SourceAlpha" stdDeviation="32" result="softWide" />
              <feColorMatrix
                in="softWide"
                type="matrix"
                values="0 0 0 0 0.85  0 0 0 0 0.22  0 0 0 0 0.05  0 0 0 0.56 0"
                result="crimsonAura"
              />
              <feMerge>
                <feMergeNode in="crimsonAura" />
                <feMergeNode in="amberAura" />
              </feMerge>
            </filter>

            {/* Exact silhouette mask so specular sweep & cursor spotlight stay strictly inside letterforms */}
            <mask
              id="hswLetterMask"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="1200"
              height="470"
              style={{ maskType: 'alpha' }}
            >
              <image
                href="/assets/portfolio-script-demo.png"
                x="18"
                y="4"
                width="1164"
                height="458"
                preserveAspectRatio="xMidYMid meet"
              />
            </mask>

            {/* Soft diagonal champagne-gold sheen */}
            <linearGradient id="hswSheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0" />
              <stop offset="32%" stopColor="#FDE68A" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="68%" stopColor="#FDE68A" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>

            {/* Subtle interactive cursor spotlight inside letterforms */}
            <radialGradient id="hswCursorSpot" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#FDE68A" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>

            {/* Tapered golden flourish gradient */}
            <linearGradient id="hswFlourishGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
              <stop offset="22%" stopColor="#FDE68A" stopOpacity="0.85" />
              <stop offset="65%" stopColor="#FFF7ED" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. Organic Silhouette Heat Aura (strictly BEHIND exact "Portfolio" shape) */}
          {active && (
            <g className="hsw-aura-breath" opacity={0.92}>
              <image
                href="/assets/portfolio-script-demo.png"
                x="18"
                y="4"
                width="1164"
                height="458"
                preserveAspectRatio="xMidYMid meet"
                filter="url(#hswSilhouetteAura)"
              />
            </g>
          )}

          {/* 2. Ultra-thin tapered golden calligraphic flourish strictly BELOW "ortfolio" */}
          {active && (
            <path
              d="M 296 426 Q 665 376, 1086 244 Q 665 381, 296 427.5 Z"
              fill="url(#hswFlourishGrad)"
              opacity={0.48}
            />
          )}

          {/* 3. Exact crisp "Portfolio" letterforms */}
          <image
            href="/assets/portfolio-script-demo.png"
            x="18"
            y="4"
            width="1164"
            height="458"
            preserveAspectRatio="xMidYMid meet"
            filter="url(#hswAmberBloom)"
          />

          {/* 4. Molten Gold Specular Sweep + Cursor Spotlight strictly clipped inside letterforms */}
          {active && (
            <g mask="url(#hswLetterMask)" style={{ mixBlendMode: 'screen' }}>
              <rect
                x="0"
                y="-40"
                width="210"
                height="560"
                fill="url(#hswSheenGrad)"
                opacity={0.78}
                className="hsw-specular-sweep"
              />
              <ellipse
                cx="600"
                cy="235"
                rx="210"
                ry="150"
                fill="url(#hswCursorSpot)"
                opacity="0.48"
                style={spotlightStyle}
              />
            </g>
          )}

          {/* 5. Three tiny delicate 4-point diamond glint stars drifting in negative space */}
          {active && (
            <g opacity={0.92} filter="url(#hswAmberBloom)">
              <DiamondGlint x={166} y={398} size={9.5} className="hsw-star-a" />
              <DiamondGlint x={614} y={96} size={8} className="hsw-star-b" />
              <DiamondGlint x={918} y={92} size={10.5} className="hsw-star-c" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
