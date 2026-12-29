import { memo, useId, type CSSProperties } from 'react';

interface CoverMetallicAccentsProps {
  effectsEnabled: boolean;
  perfTier?: 'full' | 'eco';
  /** Omit CSS contain: layout paint when mounted inside offscreen PDF capture slides. */
  disableContain?: boolean;
}

interface ChainLinkSpec {
  cx: number;
  cy: number;
  rot: number;
  /** Alternating orientation gives physically hooked 3D depth */
  face: 'front' | 'side';
  scale?: number;
  /** Direction facing the glowing central Portfolio wordmark */
  lightSide: 'right' | 'left';
}

const LEFT_HEAVY_CHAIN: ChainLinkSpec[] = [
  { cx: 18, cy: 10, rot: -10, face: 'front', scale: 1.05, lightSide: 'right' },
  { cx: 28, cy: 40, rot: -16, face: 'side', scale: 1.04, lightSide: 'right' },
  { cx: 40, cy: 70, rot: -23, face: 'front', scale: 1.02, lightSide: 'right' },
  { cx: 56, cy: 99, rot: -30, face: 'side', scale: 1.0, lightSide: 'right' },
  { cx: 75, cy: 126, rot: -38, face: 'front', scale: 0.99, lightSide: 'right' },
  { cx: 98, cy: 151, rot: -46, face: 'side', scale: 0.98, lightSide: 'right' },
  { cx: 124, cy: 173, rot: -54, face: 'front', scale: 0.97, lightSide: 'right' },
  { cx: 153, cy: 192, rot: -62, face: 'side', scale: 0.96, lightSide: 'right' },
  { cx: 183, cy: 207, rot: -70, face: 'front', scale: 0.95, lightSide: 'right' },
  { cx: 215, cy: 219, rot: -76, face: 'side', scale: 0.94, lightSide: 'right' },
];

const UPPER_LEFT_BG_CHAIN: ChainLinkSpec[] = [
  { cx: 14, cy: 10, rot: 22, face: 'front', scale: 0.72, lightSide: 'right' },
  { cx: 27, cy: 32, rot: 29, face: 'side', scale: 0.72, lightSide: 'right' },
  { cx: 42, cy: 54, rot: 36, face: 'front', scale: 0.7, lightSide: 'right' },
  { cx: 58, cy: 75, rot: 43, face: 'side', scale: 0.69, lightSide: 'right' },
  { cx: 77, cy: 95, rot: 50, face: 'front', scale: 0.68, lightSide: 'right' },
  { cx: 97, cy: 112, rot: 56, face: 'side', scale: 0.67, lightSide: 'right' },
];

const RIGHT_BALANCING_CHAIN: ChainLinkSpec[] = [
  { cx: 168, cy: 12, rot: 20, face: 'front', scale: 0.82, lightSide: 'left' },
  { cx: 155, cy: 37, rot: 27, face: 'side', scale: 0.81, lightSide: 'left' },
  { cx: 140, cy: 61, rot: 34, face: 'front', scale: 0.8, lightSide: 'left' },
  { cx: 122, cy: 84, rot: 41, face: 'side', scale: 0.79, lightSide: 'left' },
  { cx: 101, cy: 105, rot: 48, face: 'front', scale: 0.78, lightSide: 'left' },
  { cx: 78, cy: 123, rot: 55, face: 'side', scale: 0.77, lightSide: 'left' },
  { cx: 54, cy: 138, rot: 62, face: 'front', scale: 0.76, lightSide: 'left' },
];

/**
 * Heavy forged-steel/oxidized-copper 3D chain link with clean non-filtered AO shadow,
 * beveled cylindrical ridge, and bounce rim-lighting facing the central wordmark.
 */
function ForgedChainLink({
  link,
  idx,
  idPrefix,
}: {
  link: ChainLinkSpec;
  idx: number;
  idPrefix: string;
}) {
  const s = link.scale ?? 1;
  const rx = link.face === 'front' ? 14 : 6.2;
  const ry = link.face === 'front' ? 23 : 21;
  const bodyStroke = link.face === 'front' ? 8.2 : 6.6;
  const rimGrad = link.lightSide === 'right' ? `${idPrefix}-chainRimRight` : `${idPrefix}-chainRimLeft`;
  const rimOffsetX = link.lightSide === 'right' ? 2.1 : -2.1;

  return (
    <g
      key={idx}
      transform={`translate(${link.cx} ${link.cy}) rotate(${link.rot}) scale(${s})`}
    >
      {/* Interlocking contact ambient occlusion shadow (zero SVG Gaussian blur) */}
      <ellipse
        cx={link.lightSide === 'right' ? -2.2 : 2.2}
        cy="3.2"
        rx={rx + 0.8}
        ry={ry + 0.8}
        fill="none"
        stroke="#040201"
        strokeOpacity="0.62"
        strokeWidth={bodyStroke + 4}
      />

      {/* Base dark forged-steel / oxidized-copper cylindrical ring */}
      <ellipse
        cx="0"
        cy="0"
        rx={rx}
        ry={ry}
        fill="none"
        stroke={
          link.face === 'front'
            ? `url(#${idPrefix}-forgedSteelFront)`
            : `url(#${idPrefix}-forgedSteelSide)`
        }
        strokeWidth={bodyStroke}
      />

      {/* Recessed inner groove to convey real rounded metallic thickness */}
      <ellipse
        cx="0"
        cy="0"
        rx={Math.max(1.2, rx - 2.3)}
        ry={Math.max(4, ry - 2.3)}
        fill="none"
        stroke="#0A0604"
        strokeOpacity="0.78"
        strokeWidth={link.face === 'front' ? 2.1 : 1.4}
      />

      {/* Warm forged copper mid-tone bevel wrapping the cylinder */}
      <ellipse
        cx={rimOffsetX * 0.4}
        cy="-0.4"
        rx={rx + 0.8}
        ry={ry + 0.4}
        fill="none"
        stroke={`url(#${idPrefix}-oxidizedCopperBevel)`}
        strokeWidth={link.face === 'front' ? 2.4 : 1.8}
        strokeOpacity="0.6"
        strokeDasharray={link.face === 'front' ? '34 52' : '22 38'}
        strokeDashoffset={link.lightSide === 'right' ? -8 : 16}
        strokeLinecap="round"
      />

      {/* Razor-sharp warm amber/gold bounce rim-light strictly facing the Portfolio centerpiece */}
      <ellipse
        cx={rimOffsetX}
        cy="-0.8"
        rx={rx + 1.1}
        ry={ry + 0.6}
        fill="none"
        stroke={`url(#${rimGrad})`}
        strokeWidth={link.face === 'front' ? 2.0 : 1.5}
        strokeDasharray={link.face === 'front' ? '26 68' : '18 46'}
        strokeDashoffset={link.lightSide === 'right' ? -10 : 14}
        strokeLinecap="round"
        opacity="0.96"
      />
    </g>
  );
}

/**
 * Memoized 3D-like metallic chains & faceted obsidian/bronze shards.
 * Reads --px / --py CSS variables updated directly by CoverView (zero React re-renders).
 */
export const CoverMetallicAccents = memo(function CoverMetallicAccents({
  effectsEnabled,
  perfTier = 'full',
  disableContain = false,
}: CoverMetallicAccentsProps) {
  const rawId = useId();
  const idPrefix = `cma-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const parallaxOn = effectsEnabled && perfTier === 'full';
  const shardLeftStyle: CSSProperties | undefined = parallaxOn
    ? { transform: 'translate3d(calc(var(--px, 0) * -18px), calc(var(--py, 0) * -14px), 0) rotate(calc(var(--light-angle-num, 0) * 0.14deg))' }
    : undefined;

  const shardRightStyle: CSSProperties | undefined = parallaxOn
    ? { transform: 'translate3d(calc(var(--px, 0) * 16px), calc(var(--py, 0) * -11px), 0) rotate(calc(var(--light-angle-num, 0) * -0.14deg))' }
    : undefined;

  const chainLeftStyle: CSSProperties | undefined = parallaxOn
    ? { transform: 'translate3d(calc(var(--px, 0) * -28px), calc(var(--py, 0) * 18px), 0)' }
    : undefined;

  const chainBgLeftStyle: CSSProperties | undefined = parallaxOn
    ? { transform: 'translate3d(calc(var(--px, 0) * -9px), calc(var(--py, 0) * 6px), 0)' }
    : undefined;

  const chainBgRightStyle: CSSProperties | undefined = parallaxOn
    ? { transform: 'translate3d(calc(var(--px, 0) * 12px), calc(var(--py, 0) * 9px), 0)' }
    : undefined;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[18] overflow-hidden"
      style={disableContain ? { isolation: 'isolate' } : { isolation: 'isolate', contain: 'layout paint' }}
    >
      {/* Shared forged-metal & faceted-crystal SVG defs (zero SVG blur/drop-shadow filters) */}
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${idPrefix}-forgedSteelFront`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1A1412" />
            <stop offset="28%" stopColor="#3A261C" />
            <stop offset="56%" stopColor="#1A1412" />
            <stop offset="82%" stopColor="#4A2A1A" />
            <stop offset="100%" stopColor="#0D0907" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-forgedSteelSide`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3A261C" />
            <stop offset="35%" stopColor="#1A1412" />
            <stop offset="72%" stopColor="#52301E" />
            <stop offset="100%" stopColor="#0D0907" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-oxidizedCopperBevel`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B45309" stopOpacity="0.9" />
            <stop offset="48%" stopColor="#5C2D18" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0D0907" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-chainRimRight`} x1="100%" y1="10%" x2="0%" y2="90%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.98" />
            <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-chainRimLeft`} x1="0%" y1="15%" x2="100%" y2="85%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.96" />
            <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-shardFaceCore`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.95" />
            <stop offset="20%" stopColor="#D97706" />
            <stop offset="52%" stopColor="#3A1A0D" />
            <stop offset="100%" stopColor="#0B0604" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-shardFaceShadow`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2E1912" />
            <stop offset="55%" stopColor="#140A07" />
            <stop offset="100%" stopColor="#070403" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-shardFaceWarm`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4A210F" />
            <stop offset="50%" stopColor="#92400E" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-shardFaceCrimson`} x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#0B0504" />
            <stop offset="55%" stopColor="#450A0A" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>

          {/* #10 Prismatic edge-light dispersion: warm gold facing core -> subtle copper-violet on far bevels */}
          <linearGradient id={`${idPrefix}-shardMoltenEdge`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.92" />
            <stop offset="38%" stopColor="#FDE68A" stopOpacity="0.9" />
            <stop offset="72%" stopColor="#EA580C" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#581C87" stopOpacity="0.32" />
          </linearGradient>

          <linearGradient id={`${idPrefix}-shardSheenSweep`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFF7ED" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
          </linearGradient>

          <clipPath id={`${idPrefix}-clipShardLeft`}>
            <path d="M22 128 L58 54 L148 12 L106 86 L74 146 Z" />
          </clipPath>
          <clipPath id={`${idPrefix}-clipShardRight`}>
            <path d="M168 14 L124 94 L112 132 L18 106 L94 42 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* 1. Top-Left Sharp Faceted 3D Obsidian/Bronze Shard */}
      <div
        className="absolute left-[1.8%] top-[12%] hidden sm:block"
        style={{ isolation: 'isolate', ...shardLeftStyle }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.34)_0%,rgba(234,88,12,0.18)_36%,rgba(0,0,0,0.42)_58%,transparent_78%)]"
        />
        <div
          className="shard-buoyant-a"
          style={{ animationPlayState: effectsEnabled ? 'running' : 'paused' }}
        >
          <svg
            viewBox="0 0 165 160"
            className="neon-shard-glow relative h-24 w-24 md:h-32 md:w-32 lg:h-36 lg:w-36"
          >
            {/* Baked crisp contact shadow polygon (zero CSS drop-shadow raster thrash) */}
            <path d="M22 128 L58 54 L148 12 L106 86 L74 146 Z" transform="translate(2 8)" fill="rgba(0,0,0,0.42)" />
            <path d="M22 128 L58 54 L148 12 L106 86 L74 146 Z" fill={`url(#${idPrefix}-shardFaceShadow)`} />
            <path d="M22 128 L58 54 L76 74 L74 146 Z" fill="#170D0A" />
            <path d="M58 54 L148 12 L76 74 Z" fill={`url(#${idPrefix}-shardFaceWarm)`} />
            <path d="M76 74 L148 12 L106 86 Z" fill={`url(#${idPrefix}-shardFaceCore)`} />
            <path d="M76 74 L106 86 L74 146 Z" fill={`url(#${idPrefix}-shardFaceCrimson)`} />

            <g
              clipPath={`url(#${idPrefix}-clipShardLeft)`}
              className="transition-opacity duration-300 ease-out"
              style={{ opacity: effectsEnabled ? 1 : 0 }}
            >
              <rect
                x="-120"
                y="0"
                width="64"
                height="180"
                fill={`url(#${idPrefix}-shardSheenSweep)`}
                className="shard-specular-sweep"
                style={{ animationPlayState: effectsEnabled ? 'running' : 'paused' }}
              />
            </g>

            {/* Multi-tier amber neon edge glow (zero CSS drop-shadow filter thrash) */}
            <path
              d="M58 54 L148 12 L106 86 L74 146"
              fill="none"
              stroke="#EA580C"
              strokeOpacity="0.16"
              strokeWidth="12"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M58 54 L148 12 L106 86 L74 146"
              fill="none"
              stroke="#F59E0B"
              strokeOpacity="0.32"
              strokeWidth="6"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M58 54 L148 12 L106 86 L74 146"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.52"
              strokeWidth="2.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M58 54 L148 12 L106 86 L74 146"
              fill="none"
              stroke={`url(#${idPrefix}-shardMoltenEdge)`}
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            <path
              d="M76 74 L148 12 M76 74 L106 86 M76 74 L58 54 M76 74 L74 146"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.6"
              strokeWidth="0.95"
            />
          </svg>
        </div>
      </div>

      {/* 2. Top-Right Faceted 3D Liquid-Bronze Shard */}
      <div
        className="absolute right-[1.8%] top-[13%] hidden opacity-90 md:block"
        style={{ isolation: 'isolate', ...shardRightStyle }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.3)_0%,rgba(234,88,12,0.16)_36%,rgba(0,0,0,0.4)_58%,transparent_78%)]"
        />
        <div
          className="shard-buoyant-b"
          style={{ animationPlayState: effectsEnabled ? 'running' : 'paused' }}
        >
          <svg
            viewBox="0 0 185 150"
            className="neon-shard-glow relative h-24 w-28 lg:h-32 lg:w-36"
          >
            {/* Baked crisp contact shadow polygon (zero CSS drop-shadow raster thrash) */}
            <path d="M168 14 L124 94 L112 132 L18 106 L94 42 Z" transform="translate(-2 8)" fill="rgba(0,0,0,0.42)" />
            <path d="M168 14 L124 94 L112 132 L18 106 L94 42 Z" fill={`url(#${idPrefix}-shardFaceShadow)`} />
            <path d="M18 106 L94 42 L92 84 Z" fill={`url(#${idPrefix}-shardFaceCore)`} />
            <path d="M94 42 L168 14 L92 84 Z" fill={`url(#${idPrefix}-shardFaceWarm)`} opacity="0.86" />
            <path d="M92 84 L168 14 L124 94 L112 132 Z" fill={`url(#${idPrefix}-shardFaceCrimson)`} />
            <path d="M18 106 L92 84 L112 132 Z" fill="#1F0D09" />

            <g
              clipPath={`url(#${idPrefix}-clipShardRight)`}
              className="transition-opacity duration-300 ease-out"
              style={{ opacity: effectsEnabled ? 1 : 0 }}
            >
              <rect
                x="-120"
                y="0"
                width="64"
                height="170"
                fill={`url(#${idPrefix}-shardSheenSweep)`}
                className="shard-specular-sweep-delayed"
                style={{ animationPlayState: effectsEnabled ? 'running' : 'paused' }}
              />
            </g>

            {/* Multi-tier amber neon edge glow (zero CSS drop-shadow filter thrash) */}
            <path
              d="M168 14 L94 42 L18 106 L112 132"
              fill="none"
              stroke="#EA580C"
              strokeOpacity="0.14"
              strokeWidth="11"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M168 14 L94 42 L18 106 L112 132"
              fill="none"
              stroke="#F59E0B"
              strokeOpacity="0.3"
              strokeWidth="5.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M168 14 L94 42 L18 106 L112 132"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.48"
              strokeWidth="2.6"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M168 14 L94 42 L18 106 L112 132"
              fill="none"
              stroke={`url(#${idPrefix}-shardMoltenEdge)`}
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <path
              d="M92 84 L94 42 M92 84 L18 106 M92 84 L168 14 M92 84 L112 132"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.52"
              strokeWidth="0.9"
            />
          </svg>
        </div>
      </div>

      {/* 3. Far-depth Obsidian Shard (lower-right outer corner) */}
      <div
        className="absolute right-[2.8%] bottom-[16%] hidden opacity-36 lg:block [perspective:900px]"
        style={chainBgRightStyle}
      >
        <div
          className="shard-buoyant-c"
          style={{ animationPlayState: effectsEnabled ? 'running' : 'paused' }}
        >
          <svg viewBox="0 0 92 92" className="h-14 w-14">
            <path d="M12 72 L46 10 L80 42 L44 80 Z" fill={`url(#${idPrefix}-shardFaceShadow)`} />
            <path d="M12 72 L46 10 L46 46 Z" fill={`url(#${idPrefix}-shardFaceWarm)`} />
            <path d="M46 10 L80 42 L46 46 Z" fill={`url(#${idPrefix}-shardFaceCrimson)`} />
            <path
              d="M12 72 L46 10 L80 42"
              fill="none"
              stroke="#F59E0B"
              strokeOpacity="0.28"
              strokeWidth="5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M12 72 L46 10 L80 42"
              fill="none"
              stroke="#FDE68A"
              strokeOpacity="0.62"
              strokeWidth="1.15"
            />
          </svg>
        </div>
      </div>

      {/* 4. Upper-Left Background Chain (slow 11s pendulum sway + #41 atmospheric haze) */}
      <div
        className="absolute -left-5 top-[25%] hidden opacity-28 lg:block"
        style={chainBgLeftStyle}
      >
        <div
          className="chain-pendulum-11s"
          style={{ transformOrigin: '0% -20%', animationPlayState: effectsEnabled ? 'running' : 'paused' }}
        >
          <svg viewBox="0 0 130 140" className="h-32 w-28 overflow-visible">
            {UPPER_LEFT_BG_CHAIN.map((link, idx) => (
              <ForgedChainLink key={`ul-${idx}`} link={link} idx={idx} idPrefix={idPrefix} />
            ))}
          </svg>
        </div>
      </div>

      {/* 5. Mid-Right Background Chain (slow 13s pendulum sway + #41 atmospheric haze) */}
      <div
        className="absolute -right-6 top-[32%] hidden opacity-34 lg:block"
        style={chainBgRightStyle}
      >
        <div
          className="chain-pendulum-13s"
          style={{ transformOrigin: '100% -20%', animationPlayState: effectsEnabled ? 'running' : 'paused' }}
        >
          <svg viewBox="0 0 190 165" className="h-44 w-44 overflow-visible xl:h-52 xl:w-52">
            {RIGHT_BALANCING_CHAIN.map((link, idx) => (
              <ForgedChainLink key={`rb-${idx}`} link={link} idx={idx} idPrefix={idPrefix} />
            ))}
          </svg>
        </div>
      </div>

      {/* 6. Primary Bottom-Left Foreground Chain (8s pendulum sway) */}
      <div
        className="absolute -left-6 bottom-[82px] hidden opacity-96 sm:block"
        style={{ isolation: 'isolate', ...chainLeftStyle }}
      >
        <div
          className="chain-pendulum-8s"
          style={{ transformOrigin: '0% -18%', animationPlayState: effectsEnabled ? 'running' : 'paused' }}
        >
          <svg
            viewBox="0 0 250 250"
            className="h-48 w-44 overflow-visible md:h-60 md:w-56 lg:h-72 lg:w-68"
          >
            {LEFT_HEAVY_CHAIN.map((link, idx) => (
              <ForgedChainLink key={`lh-${idx}`} link={link} idx={idx} idPrefix={idPrefix} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
});
