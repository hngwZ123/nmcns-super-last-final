import { memo, useState } from 'react';
import { ArrowLeft, Eye, Grid, Pause, Play, Sparkles } from 'lucide-react';
import {
  SweepFinalODiagonal,
  SweepFirstORim,
  SweepLowerLeadArc,
  SweepPBowlInner,
  SweepSecondORim,
  SweepTCrossbarSlash,
  WordmarkLightSweepDefs,
} from '../optics/WordmarkLightSweeps';
import { SignatureSvg } from './zine/SignatureSvg';

interface PortfolioWordmarkDemoProps {
  onBackToLive: () => void;
}

type ViewMode = 'demo' | 'reference' | 'split';
type SlantMode = 'uniform' | 'alternating';

const DemoStarburst = memo(function DemoStarburst({ animate }: { animate: boolean }) {
  return (
    <g>
      <defs>
        <radialGradient id="demoIrisGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.92" />
          <stop offset="22%" stopColor="#FDE68A" stopOpacity="0.58" />
          <stop offset="54%" stopColor="#F59E0B" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="demoRayV" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFBEB" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="demoRayH" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFBEB" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="0" cy="0" r="34" fill="url(#demoIrisGlow)" />
      <line x1="0" y1="-58" x2="0" y2="58" stroke="url(#demoRayV)" strokeWidth="1.05" opacity="0.72" />
      <line x1="-39" y1="0" x2="39" y2="0" stroke="url(#demoRayH)" strokeWidth="1.05" opacity="0.68" />
      <g className={animate ? 'hero-aperture-spin' : ''}>
        <path
          d="M 0 -42 C 2.2 -12, 10 -3, 30 0 C 10 3, 2.2 12, 0 42 C -2.2 12, -10 3, -30 0 C -10 -3, -2.2 -12, 0 -42 Z"
          fill="rgba(253,230,138,0.28)"
          stroke="#FFF7ED"
          strokeWidth="0.9"
          strokeOpacity="0.78"
        />
        <path
          d="M -22 -28 C -4 -6, -4 -4, 0 0 C 4 -4, 4 -6, 22 -28 M -22 28 C -4 6, -4 4, 0 0 C 4 4, 4 6, 22 28"
          fill="none"
          stroke="rgba(251,191,36,0.58)"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <ellipse cx="0" cy="0" rx="18" ry="26" fill="none" stroke="rgba(253,230,138,0.32)" strokeWidth="0.8" />
        <circle cx="0" cy="0" r="3.1" fill="#FFFBEB" />
      </g>
    </g>
  );
});

const LegacyReferenceWordmark = memo(function LegacyReferenceWordmark() {
  return (
    <div className="relative mx-auto w-full max-w-[1060px] opacity-90">
      <svg viewBox="0 0 1200 470" className="block h-auto w-full overflow-visible" aria-hidden="true">
        <text
          x="600"
          y="255"
          textAnchor="middle"
          fontFamily="'Playfair Display', Georgia, serif"
          fontWeight="700"
          fontStyle="italic"
          fontSize="168"
          fill="#FFF7ED"
          opacity="0.85"
        >
          Portfolio
        </text>
        <text
          x="600"
          y="310"
          textAnchor="middle"
          fontFamily="'JetBrains Mono', monospace"
          fontSize="13"
          letterSpacing="0.2em"
          fill="#F59E0B"
          opacity="0.7"
        >
          ( READ-ONLY REFERENCE · PRE-REDESIGN )
        </text>
      </svg>
    </div>
  );
});

/**
 * Isolated #demo-wordmark prototype showcasing all 5 Part-1 fixes:
 * 1. Removed FIG. 00 / 35MM / F/2.0 (only optional subtle 2026 near final o).
 * 2. Ethereal amber optical refraction / soft curved starburst in 1st o (no heavy wheel/bullseye).
 * 3. Closed smooth upper-left sweeping arch on P.
 * 4. Restored original cursive full-name "Nguyễn Tuấn Hưng" neon SignatureSvg (no MTH monogram).
 * 5. Harmonized italic skewX(-10) across f / 2nd o / l / i / final o with zero right-edge clipping.
 */
export function PortfolioWordmarkDemo({ onBackToLive }: PortfolioWordmarkDemoProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('demo');
  const [slantMode, setSlantMode] = useState<SlantMode>('uniform');
  const [showGrid, setShowGrid] = useState(false);
  const [showYearStamp, setShowYearStamp] = useState(true);
  const [showRefractionO, setShowRefractionO] = useState(true);
  const [showLigature, setShowLigature] = useState(true);
  const [showRecDot, setShowRecDot] = useState(true);
  const [showGhost, setShowGhost] = useState(true);
  const [showSignature, setShowSignature] = useState(true);
  const [motionOn, setMotionOn] = useState(true);
  const [softNeonMax, setSoftNeonMax] = useState(true);

  const solidSkew = slantMode === 'uniform' ? 'skewX(-10)' : 'skewX(-2)';
  const wireSkew = slantMode === 'uniform' ? 'skewX(-10)' : 'skewX(-11)';
  const haloOpacity = softNeonMax ? 1 : 0.45;

  return (
    <div
      data-testid="wordmark-demo-root"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-x-hidden bg-[#070403] text-[#FFF7ED]"
    >
      {/* Subtle warm amber volumetric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_58%_48%_at_48%_46%,rgba(245,158,11,0.22)_0%,rgba(153,27,27,0.16)_42%,rgba(7,4,3,0)_76%)]"
      />

      {showGrid && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 opacity-22"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(245,158,11,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.35) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      )}

      {/* Compact Demo Top Bar */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#F59E0B]/20 bg-[#0b0705]/90 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToLive}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#F59E0B]/35 px-3 text-xs font-semibold text-[#FDE68A] transition-colors hover:bg-[#F59E0B] hover:text-[#070403] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Trang bìa chính</span>
          </button>
          <span className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#FFF7ED]/70">
            #demo-wordmark · Isolated Preview
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-[#F59E0B]/25 bg-[#070403]/80 p-0.5 text-[11px]">
          {(
            [
              ['demo', 'New Demo'],
              ['reference', 'Reference'],
              ['split', 'Overlay'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setViewMode(key)}
              className={`rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
                viewMode === key
                  ? 'bg-[#F59E0B] text-[#070403]'
                  : 'text-[#FFF7ED]/70 hover:text-[#FFF7ED]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Comparison Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-10">
        {viewMode === 'reference' && <LegacyReferenceWordmark />}

        {(viewMode === 'demo' || viewMode === 'split') && (
          <div className="relative w-full max-w-[1160px]">
            {viewMode === 'split' && (
              <div className="pointer-events-none absolute inset-0 opacity-28">
                <LegacyReferenceWordmark />
              </div>
            )}

            {/* STATIC BACK HALO LAYER — fixed SVG blur strictly isolated from animations; only wrapper opacity changes */}
            <svg
              viewBox="0 0 1200 470"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 block h-auto w-full overflow-visible transition-opacity duration-300"
              style={{ opacity: haloOpacity, transform: 'translate3d(0, 0, 0)' }}
            >
              <defs>
                <filter id="dSolidBloom" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation={3.2} result="b1" />
                  <feColorMatrix
                    in="b1"
                    type="matrix"
                    values="1 0 0 0 0.98  0 0.72 0 0 0.36  0 0 0.28 0 0.08  0 0 0 0.88 0"
                    result="a"
                  />
                  <feGaussianBlur in="SourceGraphic" stdDeviation={10} result="b2" />
                  <feColorMatrix
                    in="b2"
                    type="matrix"
                    values="1 0 0 0 0.92  0 0.34 0 0 0.08  0 0 0.12 0 0.02  0 0 0 0.7 0"
                    result="c"
                  />
                  <feMerge>
                    <feMergeNode in="c" />
                    <feMergeNode in="a" />
                  </feMerge>
                </filter>
                <filter id="dWireBloom" x="-36%" y="-36%" width="172%" height="172%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation={2.4} result="w1" />
                  <feColorMatrix
                    in="w1"
                    type="matrix"
                    values="1 0 0 0 1  0 0.7 0 0 0.3  0 0 0.2 0 0.05  0 0 0 0.94 0"
                  />
                </filter>
                <mask id="dFinalOCutHalo">
                  <rect x="-120" y="-120" width="240" height="240" fill="white" />
                  <polygon points="-74,40 72,-80 76,-76 -70,44" fill="black" />
                </mask>
              </defs>
              <g transform={`translate(285, 220) ${solidSkew} translate(-285, -220)`} filter="url(#dSolidBloom)">
                <path d="M 118 202 C 138 92, 276 38, 444 58 C 562 74, 594 134, 536 192 C 488 240, 372 252, 274 240 C 334 236, 440 224, 484 182 C 522 146, 502 104, 412 88 C 292 68, 178 108, 134 202 Q 126 210 118 202 Z" fill="#FDE68A" />
                <path d="M 314 96 C 288 176, 250 274, 198 338 C 164 380, 112 394, 92 368 C 78 348, 96 322, 120 328 C 140 332, 146 352, 132 362 C 152 370, 182 346, 210 302 C 254 232, 282 162, 306 94 Z" fill="#FDE68A" />
              </g>
              <g transform={`translate(362, 314) ${wireSkew}`} filter="url(#dWireBloom)">
                <ellipse cx="0" cy="0" rx="47" ry="71" fill="none" stroke="#FDE68A" strokeWidth="3.4" />
              </g>
              <g transform={`translate(508, 290) ${wireSkew} translate(-508, -290)`} filter="url(#dWireBloom)" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 432 222 L 432 328" stroke="#FDE68A" strokeWidth="3.4" />
                <path d={showLigature ? 'M 432 260 C 440 226, 466 216, 488 228 C 502 236, 508 250, 532 250' : 'M 432 260 C 440 226, 466 216, 488 228'} stroke="#FDE68A" strokeWidth="3" />
                <path d="M 540 202 C 532 252, 526 304, 524 336 C 523 354, 536 362, 554 355 C 566 350, 576 340, 586 328" stroke="#FDE68A" strokeWidth="4.4" />
              </g>
              <g transform={`translate(620, 240) ${solidSkew} translate(-620, -240)`} filter="url(#dSolidBloom)">
                <text x="582" y="262" fontFamily="'Playfair Display', Georgia, serif" fontWeight="700" fontSize="216" fill="#FDE68A">f</text>
              </g>
              <g transform={`translate(730, 232) ${wireSkew}`} filter="url(#dWireBloom)">
                <ellipse cx="0" cy="0" rx="42" ry="54" fill="none" stroke="#FDE68A" strokeWidth="3.4" />
              </g>
              <g transform={`translate(836, 240) ${solidSkew} translate(-836, -240)`} filter="url(#dSolidBloom)">
                <text x="836" y="240" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontWeight="700" fontSize="212" fill="#FDE68A">l</text>
              </g>
              <g transform={`translate(926, 224) ${solidSkew}`} filter="url(#dSolidBloom)">
                <path d="M -6 -58 C -2 -60, 4 -60, 7 -58 L 6 24 C 3 26, -2 26, -6 24 Z" fill="#FDE68A" />
              </g>
              <g transform={`translate(1042, 186) ${solidSkew}`} mask="url(#dFinalOCutHalo)" filter="url(#dSolidBloom)">
                <text x="0" y="52" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontWeight="800" fontSize="198" fill="#FDE68A">o</text>
              </g>
            </svg>

            {/* RAZOR-SHARP FRONT CORE LAYER — zero blur, zero filter, zero mix-blend-mode, isolated GPU plane */}
            <svg
              viewBox="0 0 1200 470"
              className="relative z-[2] block h-auto w-full overflow-visible"
              style={{ transform: 'translate3d(0, 0, 0)' }}
              role="img"
              aria-label="Portfolio 35mm neon wordmark prototype"
            >
              <defs>
                <linearGradient id="dIvoryFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="56%" stopColor="#FFF7ED" />
                  <stop offset="86%" stopColor="#FDE68A" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
                <linearGradient id="dSlashGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#DC2626" stopOpacity="0" />
                  <stop offset="18%" stopColor="#FDE68A" stopOpacity="0.82" />
                  <stop offset="44%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="76%" stopColor="#FFF7ED" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="dLeadLine" x1="0%" y1="0%" x2="100%" y2="20%">
                  <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.84" />
                  <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </linearGradient>
                <mask id="dFinalOCut">
                  <rect x="-120" y="-120" width="240" height="240" fill="white" />
                  <polygon points="-74,40 72,-80 76,-76 -70,44" fill="black" />
                </mask>
                <WordmarkLightSweepDefs />
              </defs>

              {/* Smooth closed P arch */}
              <g transform={`translate(285, 220) ${solidSkew} translate(-285, -220)`}>
                {showGhost && (
                  <g transform="translate(5.5, 4.5)" opacity="0.2" fill="none" stroke="#F59E0B" strokeWidth="1.2">
                    <path d="M 118 202 C 138 92, 276 38, 444 58 C 562 74, 594 134, 536 192 C 488 240, 372 252, 274 240 C 334 236, 440 224, 484 182 C 522 146, 502 104, 412 88 C 292 68, 178 108, 134 202 Q 126 210 118 202 Z" />
                    <path d="M 314 96 C 288 176, 250 274, 198 338 C 164 380, 112 394, 92 368 C 78 348, 96 322, 120 328 C 140 332, 146 352, 132 362 C 152 370, 182 346, 210 302 C 254 232, 282 162, 306 94 Z" />
                  </g>
                )}
                <g>
                  <path
                    d="M 118 202 C 138 92, 276 38, 444 58 C 562 74, 594 134, 536 192 C 488 240, 372 252, 274 240 C 334 236, 440 224, 484 182 C 522 146, 502 104, 412 88 C 292 68, 178 108, 134 202 Q 126 210 118 202 Z"
                    fill="url(#dIvoryFill)"
                  />
                  <path
                    d="M 314 96 C 288 176, 250 274, 198 338 C 164 380, 112 394, 92 368 C 78 348, 96 322, 120 328 C 140 332, 146 352, 132 362 C 152 370, 182 346, 210 302 C 254 232, 282 162, 306 94 Z"
                    fill="url(#dIvoryFill)"
                  />
                </g>
                {motionOn && (
                  <path
                    d="M 134 188 C 178 106, 308 66, 464 88 C 538 100, 566 146, 508 196"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeDasharray="62 560"
                    className="p-arc-glint"
                  />
                )}
                <SweepPBowlInner active={motionOn} />
              </g>

              {/* 1st o — ethereal refraction starburst */}
              <g transform={`translate(362, 314) ${wireSkew}`}>
                <ellipse cx="0" cy="0" rx="47" ry="71" fill="none" stroke="rgba(220,38,38,0.44)" strokeWidth="9" />
                <g>
                  <ellipse cx="0" cy="0" rx="47" ry="71" fill="none" stroke="#FFFFFF" strokeWidth="3" />
                  <ellipse cx="0" cy="0" rx="39" ry="61" fill="none" stroke="rgba(253,230,138,0.82)" strokeWidth="1.3" />
                </g>
                {showRefractionO && <DemoStarburst animate={motionOn} />}
                <SweepFirstORim active={motionOn} />
              </g>

              {/* r -> t ligature */}
              <g transform={`translate(508, 290) ${wireSkew} translate(-508, -290)`}>
                <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 422 222 L 436 222" stroke="#FDE68A" strokeWidth="1.9" />
                  <path d="M 432 222 L 432 328" stroke="#FFFFFF" strokeWidth="3.2" />
                  <path d="M 420 328 L 446 328" stroke="#FDE68A" strokeWidth="1.9" />
                  <path
                    d={
                      showLigature
                        ? 'M 432 260 C 440 226, 466 216, 488 228 C 502 236, 508 250, 532 250'
                        : 'M 432 260 C 440 226, 466 216, 488 228'
                    }
                    stroke="#FFFFFF"
                    strokeWidth="2.8"
                  />
                  <path
                    d="M 540 202 C 532 252, 526 304, 524 336 C 523 354, 536 362, 554 355 C 566 350, 576 340, 586 328"
                    stroke="#FFFFFF"
                    strokeWidth="4.4"
                  />
                  <path d="M 454 252 L 534 247 L 786 296 L 786 297.6 L 534 254.2 L 454 253.2 Z" fill="url(#dSlashGrad)" />
                  <circle cx="534" cy="250.5" r="3.2" fill="#FFFFFF" />
                </g>
                <SweepTCrossbarSlash active={motionOn} />
              </g>

              <SweepLowerLeadArc active={motionOn} />

              {/* Harmonized f */}
              <g transform={`translate(620, 240) ${solidSkew} translate(-620, -240)`}>
                <text
                  x="582"
                  y="262"
                  fontFamily="'Playfair Display', Georgia, serif"
                  fontWeight="700"
                  fontSize="216"
                  fill="url(#dIvoryFill)"
                >
                  f
                </text>
              </g>

              {/* Harmonized 2nd o */}
              <g transform={`translate(730, 232) ${wireSkew}`}>
                <ellipse cx="0" cy="0" rx="42" ry="54" fill="none" stroke="rgba(220,38,38,0.4)" strokeWidth="9" />
                <g>
                  <ellipse cx="0" cy="0" rx="42" ry="54" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
                  <ellipse cx="0" cy="0" rx="28" ry="41" fill="none" stroke="rgba(253,230,138,0.75)" strokeWidth="1.25" />
                  <g stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round">
                    <line x1="0" y1="-64" x2="0" y2="-56" />
                    <line x1="46" y1="0" x2="54" y2="0" />
                    <line x1="0" y1="56" x2="0" y2="64" />
                    <line x1="-54" y1="0" x2="-46" y2="0" />
                  </g>
                </g>
                <SweepSecondORim active={motionOn} />
              </g>

              {/* l */}
              <g transform={`translate(836, 240) ${solidSkew} translate(-836, -240)`}>
                <text
                  x="836"
                  y="240"
                  textAnchor="middle"
                  fontFamily="'Playfair Display', Georgia, serif"
                  fontWeight="700"
                  fontSize="212"
                  fill="url(#dIvoryFill)"
                >
                  l
                </text>
              </g>

              {/* i + REC dot */}
              <g transform={`translate(926, 224) ${solidSkew}`}>
                <g>
                  <path d="M -6 -58 C -2 -60, 4 -60, 7 -58 L 6 24 C 3 26, -2 26, -6 24 Z" fill="url(#dIvoryFill)" />
                  <path d="M -15 -56 Q 0 -61 10 -57" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                  <path d="M -14 24 Q 0 28 15 22" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                </g>
                {showRecDot && (
                  <g transform="translate(0, -92)" className={motionOn ? 'hero-rec-pulse' : ''}>
                    <circle cx="0" cy="0" r="21" fill="rgba(220,38,38,0.22)" />
                    <circle cx="0" cy="0" r="12" fill="rgba(220,38,38,0.52)" />
                    <circle cx="0" cy="0" r="8" fill="#ef4444" />
                    <circle cx="-1.9" cy="-1.9" r="2.6" fill="#FFFFFF" />
                  </g>
                )}
              </g>

              {/* Final o with diagonal cut */}
              <g transform={`translate(1042, 186) ${solidSkew}`}>
                <g mask="url(#dFinalOCut)">
                  <text
                    x="0"
                    y="52"
                    textAnchor="middle"
                    fontFamily="'Playfair Display', Georgia, serif"
                    fontWeight="800"
                    fontSize="198"
                    fill="url(#dIvoryFill)"
                  >
                    o
                  </text>
                </g>
                <g mask="url(#dFinalOCut)">
                  <line x1="-44" y1="20" x2="46" y2="-56" stroke="#FFFFFF" strokeWidth="1.25" opacity="0.88" strokeLinecap="round" />
                </g>
                <SweepFinalODiagonal active={motionOn} />
              </g>

              {/* Subtle toggleable 2026 stamp only (FIG. 00 / 35MM / F/2.0 removed) */}
              {showYearStamp && (
                <text
                  x="1044"
                  y="114"
                  textAnchor="middle"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize="9.5"
                  letterSpacing="0.24em"
                  fill="#FDE68A"
                  opacity="0.72"
                >
                  2026
                </text>
              )}
            </svg>

            {/* Restored original cursive SignatureSvg + safely padded course subtitle */}
            {showSignature && (
              <div className="mt-5 flex flex-col items-center gap-1.5 px-2 sm:absolute sm:bottom-[3%] sm:right-[4%] sm:mt-0 sm:w-[48%] sm:items-end sm:px-0">
                <SignatureSvg
                  variant="gold"
                  immediate
                  showReplay
                  effectsEnabled={motionOn}
                  intensity="hero"
                  replayLabel="Vẽ lại chữ ký"
                  svgClassName="h-9 w-auto sm:h-11 md:h-12 lg:h-14"
                />
                <p className="text-center font-sans text-[10px] font-medium uppercase leading-relaxed tracking-[0.16em] text-[#FFF7ED]/92 sm:text-right sm:text-[11px] sm:tracking-[0.2em]">
                  ( NHẬP MÔN CÔNG NGHỆ SỐ
                  <br />
                  VÀ ỨNG DỤNG TRÍ TUỆ NHÂN TẠO )
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Floating Control Strip */}
      <footer className="relative z-20 border-t border-[#F59E0B]/20 bg-[#0b0705]/92 px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-center gap-2 text-[11px]">
          {[
            ['Starburst o', showRefractionO, setShowRefractionO],
            ['r → t Ligature', showLigature, setShowLigature],
            ['REC Dot', showRecDot, setShowRecDot],
            ['Ghost Outline', showGhost, setShowGhost],
            ['2026 Stamp', showYearStamp, setShowYearStamp],
            ['Cursive Signature', showSignature, setShowSignature],
          ].map(([label, val, setter]) => (
            <button
              key={label as string}
              type="button"
              onClick={() => (setter as (v: boolean) => void)(!(val as boolean))}
              className={`rounded-full border px-3 py-1 font-medium transition-colors cursor-pointer ${
                val
                  ? 'border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FDE68A]'
                  : 'border-white/15 bg-transparent text-white/45'
              }`}
            >
              {val ? '✓ ' : ''}
              {label as string}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setSlantMode((s) => (s === 'uniform' ? 'alternating' : 'uniform'))}
            className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/30 px-3 py-1 text-[#FFF7ED]/85 cursor-pointer"
          >
            <Eye className="h-3 w-3 text-[#FBBF24]" />
            {slantMode === 'uniform' ? 'Uniform 10°' : 'Alternating'}
          </button>

          <button
            type="button"
            onClick={() => setSoftNeonMax((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/30 px-3 py-1 text-[#FFF7ED]/85 cursor-pointer"
          >
            <Sparkles className="h-3 w-3 text-[#FBBF24]" />
            {softNeonMax ? 'Neon Bloom Max' : 'Crisp Neon'}
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 cursor-pointer ${
              showGrid ? 'border-[#F59E0B] text-[#FDE68A]' : 'border-white/15 text-white/60'
            }`}
          >
            <Grid className="h-3 w-3" />
            Grid
          </button>

          <button
            type="button"
            onClick={() => setMotionOn((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/35 px-3 py-1 text-[#FDE68A] cursor-pointer"
          >
            {motionOn ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {motionOn ? 'Motion On' : 'Paused'}
          </button>
        </div>
      </footer>
    </div>
  );
}
