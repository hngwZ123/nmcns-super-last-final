import { useEffect, useRef, type CSSProperties } from 'react';

/**
 * Scoped CSS keyframes for the hero script wordmark cinematic effects.
 * All animations use GPU-composited transform & opacity only.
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
 * Wide, ultra-soft volumetric diagonal light shafts drifting slowly behind the wordmark.
 * Mount strictly behind the wordmark layer so beams softly wash through the backdrop.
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
 * Ambient micro-particle ember dust & golden sparks drifting gently upward around the wordmark.
 */
function HeroScriptSparksCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (reduced) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 1200;
    const height = 470;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = 24;
    const particles = Array.from({ length: count }, (_, idx) => {
      const seed = (idx + 1) * 9301;
      const rand = (n: number) => (((seed * (n + 17)) % 49297) / 49297);
      return {
        x: 70 + rand(1) * 1060,
        y: 60 + rand(2) * 390,
        r: 1 + rand(3) * 2.1,
        vy: 0.22 + rand(4) * 0.42,
        amp: 6 + rand(5) * 14,
        freq: 0.008 + rand(6) * 0.014,
        phase: rand(7) * Math.PI * 2,
        life: rand(8),
        color:
          idx % 3 === 0
            ? 'rgba(255, 248, 220,'
            : idx % 3 === 1
              ? 'rgba(251, 191, 36,'
              : 'rgba(234, 88, 12,',
      };
    });

    let rafId: number | null = null;
    let tick = 0;

    const render = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(render);
        return;
      }
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.y -= p.vy;
        if (p.y < 18) {
          p.y = height - 18 - (i % 5) * 14;
          p.life = 0;
        }
        const x = p.x + Math.sin(tick * p.freq + p.phase) * p.amp;
        const fadeBottom = Math.min(1, (height - p.y) / 90);
        const fadeTop = Math.min(1, p.y / 90);
        const twinkle = 0.6 + 0.4 * Math.sin(tick * 0.05 + p.phase * 2);
        const alpha = fadeBottom * fadeTop * twinkle * 0.85;

        const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 3.2);
        g.addColorStop(0, `${p.color} ${alpha.toFixed(3)})`);
        g.addColorStop(0.45, `${p.color} ${(alpha * 0.35).toFixed(3)})`);
        g.addColorStop(1, `${p.color} 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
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
 * Transparent cream-gold "Portfolio" calligraphy wordmark with complete cinematic FX:
 * - Subtle breathing amber-crimson outer silhouette aura
 * - Diagonal specular light sweep strictly alpha-masked to the exact letterforms
 * - Cursor-reactive soft golden spotlight strictly alpha-masked to the letters
 * - Ultra-thin tapered golden calligraphic flourish strictly below "ortfolio"
 * - 3 tiny twinkling diamond glint stars in negative space
 * - Ambient rising ember sparks & golden dust particles
 * - Gentle interactive 3D tilt (±5deg max) responding to CoverView --px/--py
 */
export function HeroScriptWordmark({ active = true }: { active?: boolean }) {
  const spotlightStyle: CSSProperties = {
    transform: 'translate(calc(var(--px, 0) * 320px), calc(var(--py, 0) * 140px))',
  };

  return (
    <div className="relative w-full overflow-visible">
      <HeroScriptFxStyles />

      <div className={`relative w-full overflow-visible ${active ? 'hsw-tilt-stage' : ''}`}>
        {/* Rising golden dust & ember sparks framing the wordmark */}
        <HeroScriptSparksCanvas active={active} />

        <svg
          viewBox="0 0 1200 470"
          className="relative block h-auto w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Multi-tier incandescent amber-orange neon bloom (used on dedicated glow layer & glints) */}
            <filter id="hswAmberBloom" x="-28%" y="-32%" width="156%" height="164%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="b0" />
              <feFlood floodColor="#FDE68A" floodOpacity="0.82" result="c0" />
              <feComposite in="c0" in2="b0" operator="in" result="g0" />

              <feGaussianBlur in="SourceAlpha" stdDeviation="7.5" result="b1" />
              <feFlood floodColor="#F59E0B" floodOpacity="0.72" result="c1" />
              <feComposite in="c1" in2="b1" operator="in" result="g1" />

              <feGaussianBlur in="SourceAlpha" stdDeviation="18" result="b2" />
              <feFlood floodColor="#EA580C" floodOpacity="0.52" result="c2" />
              <feComposite in="c2" in2="b2" operator="in" result="g2" />

              <feMerge>
                <feMergeNode in="g2" />
                <feMergeNode in="g1" />
                <feMergeNode in="g0" />
              </feMerge>
            </filter>

            {/* Tight glow filter for vector diamond glints & flourish (keeps core crisp) */}
            <filter id="hswGlintBloom" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="gb1" />
              <feFlood floodColor="#FDE68A" floodOpacity="0.88" result="gc1" />
              <feComposite in="gc1" in2="gb1" operator="in" result="gg1" />
              <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="gb2" />
              <feFlood floodColor="#F59E0B" floodOpacity="0.65" result="gc2" />
              <feComposite in="gc2" in2="gb2" operator="in" result="gg2" />
              <feMerge>
                <feMergeNode in="gg2" />
                <feMergeNode in="gg1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Wide breathing amber-crimson aura silhouettes strictly behind letters */}
            <filter id="hswSilhouetteAura" x="-35%" y="-40%" width="170%" height="180%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="18" result="ab1" />
              <feFlood floodColor="#F59E0B" floodOpacity="0.46" result="ac1" />
              <feComposite in="ac1" in2="ab1" operator="in" result="ag1" />

              <feGaussianBlur in="SourceAlpha" stdDeviation="36" result="ab2" />
              <feFlood floodColor="#B91C1C" floodOpacity="0.48" result="ac2" />
              <feComposite in="ac2" in2="ab2" operator="in" result="ag2" />

              <feMerge>
                <feMergeNode in="ag2" />
                <feMergeNode in="ag1" />
              </feMerge>
            </filter>

            {/* Exact alpha mask of the PNG letterforms so sweeps & spotlight never bleed */}
            <mask id="hswLetterMask" style={{ maskType: 'alpha' }}>
              <image
                href="/assets/portfolio-script-demo.png"
                x="18"
                y="4"
                width="1164"
                height="458"
                preserveAspectRatio="xMidYMid meet"
              />
            </mask>

            {/* Diagonal champagne-gold specular sheen gradient */}
            <linearGradient id="hswSheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0" />
              <stop offset="32%" stopColor="#FDE68A" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="68%" stopColor="#FDE68A" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>

            {/* Cursor-reactive soft golden spotlight strictly inside the letters */}
            <radialGradient id="hswCursorSpot" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="42%" stopColor="#FDE68A" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>

            {/* Tapered golden flourish gradient */}
            <linearGradient id="hswFlourishGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
              <stop offset="22%" stopColor="#FDE68A" stopOpacity="0.88" />
              <stop offset="65%" stopColor="#FFF7ED" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* 1. Breathing wide warm amber-crimson neon aura strictly following the calligraphy silhouette */}
          <g className={active ? 'hsw-aura-breath' : undefined} opacity={0.96}>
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

          {/* 2. Tight multi-layer incandescent neon tube glow behind the crisp letterforms */}
          <image
            href="/assets/portfolio-script-demo.png"
            x="18"
            y="4"
            width="1164"
            height="458"
            preserveAspectRatio="xMidYMid meet"
            filter="url(#hswAmberBloom)"
          />

          {/* 3. Ultra-thin tapered golden calligraphic flourish strictly BELOW "ortfolio" */}
          {active && (
            <path
              d="M 296 426 Q 665 376, 1086 244 Q 665 381, 296 427.5 Z"
              fill="url(#hswFlourishGrad)"
              opacity={0.62}
              filter="url(#hswGlintBloom)"
            />
          )}

          {/* 4. Exact razor-sharp UNFILTERED "Portfolio" letterforms at full native resolution */}
          <image
            href="/assets/portfolio-script-demo.png"
            x="18"
            y="4"
            width="1164"
            height="458"
            preserveAspectRatio="xMidYMid meet"
            style={{
              filter:
                'brightness(1.06) contrast(1.05) drop-shadow(0 0 8px rgba(253,230,138,0.52)) drop-shadow(0 0 22px rgba(245,158,11,0.38))',
            }}
          />

          {/* 5. Alpha-masked specular light sweep + interactive cursor golden spotlight */}
          {active && (
            <g mask="url(#hswLetterMask)" style={{ mixBlendMode: 'screen' }}>
              <rect
                x="0"
                y="-40"
                width="210"
                height="560"
                fill="url(#hswSheenGrad)"
                opacity={0.82}
                className="hsw-specular-sweep"
              />
              <ellipse
                cx="600"
                cy="235"
                rx="210"
                ry="150"
                fill="url(#hswCursorSpot)"
                opacity="0.52"
                style={spotlightStyle}
              />
            </g>
          )}

          {/* 6. Three delicate 4-point diamond glint stars drifting in negative space */}
          {active && (
            <g opacity={0.96} filter="url(#hswGlintBloom)">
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
