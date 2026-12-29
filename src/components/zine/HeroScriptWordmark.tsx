import type { CSSProperties } from 'react';

/**
 * Scoped CSS keyframes for the hero script wordmark cinematic effects.
 * Pure GPU-composited transform & opacity only (zero blur/filter thrashing).
 */
export function HeroScriptFxStyles() {
  return (
    <style>{`
      @keyframes hswSpecularSweep {
        0% { transform: translate3d(-420px, 0, 0) skewX(-22deg); opacity: 0; }
        14% { opacity: 0.9; }
        54% { opacity: 0.9; }
        68% { transform: translate3d(1480px, 0, 0) skewX(-22deg); opacity: 0; }
        100% { transform: translate3d(1480px, 0, 0) skewX(-22deg); opacity: 0; }
      }
      @keyframes hswAuraBreath {
        0%, 100% { opacity: 0.62; transform: scale3d(1, 1, 1); }
        50% { opacity: 0.92; transform: scale3d(1.03, 1.03, 1); }
      }
      @keyframes hswStarTwinkle {
        0%, 100% { opacity: 0.28; transform: scale(0.75) rotate(0deg); }
        50% { opacity: 0.96; transform: scale(1.12) rotate(12deg); }
      }
      @keyframes hswRayDriftA {
        0%, 100% { transform: translate3d(-2%, 0, 0) rotate(-24deg); opacity: 0.65; }
        50% { transform: translate3d(2.5%, 0, 0) rotate(-21deg); opacity: 0.95; }
      }
      @keyframes hswRayDriftB {
        0%, 100% { transform: translate3d(2%, 0, 0) rotate(-28deg); opacity: 0.55; }
        50% { transform: translate3d(-2%, 0, 0) rotate(-25deg); opacity: 0.9; }
      }
      .hsw-specular-sweep {
        animation: hswSpecularSweep 5.2s cubic-bezier(0.32, 0.08, 0.24, 1) infinite;
      }
      .hsw-aura-breath {
        transform-origin: center;
        animation: hswAuraBreath 4.6s ease-in-out infinite;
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
        animation: hswRayDriftA 11s ease-in-out infinite;
      }
      .hsw-ray-b {
        animation: hswRayDriftB 13s ease-in-out 1.8s infinite;
      }
      .hsw-tilt-stage {
        transform: perspective(1200px) rotateY(calc(var(--px, 0) * 3.8deg)) rotateX(calc(var(--py, 0) * -2.8deg));
        will-change: transform;
      }
      .hsw-wordmark-img {
        filter: drop-shadow(0 0 14px rgba(245, 158, 11, 0.42));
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
 * Wide, ultra-soft volumetric diagonal light shafts built with feathered radial/linear
 * gradients (ZERO CSS blur(), ZERO mix-blend-mode — locked 60fps on every GPU/iframe).
 */
export function HeroScriptBackdropRays({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15] overflow-hidden"
    >
      <div
        className="hsw-ray-a absolute -top-[28%] left-[12%] h-[155%] w-[28vw] max-w-[400px]"
        style={{
          background:
            'radial-gradient(ellipse 50% 65% at 50% 50%, rgba(245,158,11,0.16) 0%, rgba(234,88,12,0.07) 48%, transparent 78%)',
        }}
      />
      <div
        className="hsw-ray-b absolute -top-[30%] left-[42%] h-[160%] w-[32vw] max-w-[460px]"
        style={{
          background:
            'radial-gradient(ellipse 50% 65% at 50% 50%, rgba(253,230,138,0.13) 0%, rgba(217,119,6,0.06) 50%, transparent 78%)',
        }}
      />
      <div
        className="hsw-ray-a absolute -top-[24%] right-[6%] h-[150%] w-[24vw] max-w-[340px]"
        style={{
          background:
            'radial-gradient(ellipse 50% 65% at 50% 50%, rgba(234,88,12,0.13) 0%, rgba(185,28,28,0.05) 52%, transparent 78%)',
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
 * Transparent cream-gold "Portfolio" calligraphy wordmark rendered on pure GPU layers:
 * - Soft feathered radial amber-crimson silhouette aura (replaces stdDeviation=32 SVG blur)
 * - Ultra-thin tapered golden calligraphic flourish strictly below "ortfolio"
 * - Single crisp PNG wordmark with lightweight static drop-shadow
 * - 3 tiny twinkling diamond glint stars in negative space
 * - Gentle interactive 3D tilt (±3.8deg max)
 * (Ambient sparks are already rendered off-thread by HeroAtmosphereCanvas.)
 */
export function HeroScriptWordmark({ active = true }: { active?: boolean }) {
  const auraStyle: CSSProperties = {
    background:
      'radial-gradient(ellipse 54% 46% at 50% 52%, rgba(251,191,36,0.28) 0%, rgba(234,88,12,0.18) 38%, rgba(153,27,27,0.11) 62%, transparent 80%)',
  };

  return (
    <div className="relative w-full overflow-visible">
      <HeroScriptFxStyles />

      <div className={`relative w-full overflow-visible ${active ? 'hsw-tilt-stage' : ''}`}>
        {/* Feathered radial heat aura behind wordmark (zero SVG blur cost) */}
        {active && (
          <div
            aria-hidden="true"
            className="hsw-aura-breath pointer-events-none absolute -inset-x-[6%] -inset-y-[12%] rounded-full"
            style={auraStyle}
          />
        )}

        <svg
          viewBox="0 0 1200 470"
          className="relative block h-auto w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Tapered golden flourish gradient */}
            <linearGradient id="hswFlourishGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
              <stop offset="22%" stopColor="#FDE68A" stopOpacity="0.85" />
              <stop offset="65%" stopColor="#FFF7ED" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>

            {/* Subtle champagne-gold sheen sweeping across letter area */}
            <linearGradient id="hswSheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0" />
              <stop offset="40%" stopColor="#FDE68A" stopOpacity="0.14" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>

            <clipPath id="hswSweepClip">
              <rect x="60" y="30" width="1080" height="410" rx="24" />
            </clipPath>
          </defs>

          {/* 1. Ultra-thin tapered golden calligraphic flourish strictly BELOW "ortfolio" */}
          {active && (
            <path
              d="M 296 426 Q 665 376, 1086 244 Q 665 381, 296 427.5 Z"
              fill="url(#hswFlourishGrad)"
              opacity={0.55}
            />
          )}

          {/* 2. Exact crisp "Portfolio" letterforms (single draw call, zero heavy SVG blur) */}
          <image
            href="/assets/portfolio-script-demo.png"
            x="18"
            y="4"
            width="1164"
            height="458"
            preserveAspectRatio="xMidYMid meet"
            className="hsw-wordmark-img"
          />

          {/* 3. Subtle diagonal sheen clipped to wordmark bounds (no alpha mask / no mix-blend) */}
          {active && (
            <g clipPath="url(#hswSweepClip)">
              <rect
                x="0"
                y="0"
                width="180"
                height="470"
                fill="url(#hswSheenGrad)"
                className="hsw-specular-sweep"
              />
            </g>
          )}

          {/* 4. Three tiny delicate 4-point diamond glint stars drifting in negative space */}
          {active && (
            <g opacity={0.94}>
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

