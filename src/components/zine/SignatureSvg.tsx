import { memo, useEffect, useId, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface SignatureSvgProps {
  /** Use dark ink for print/white-paper layouts */
  variant?: 'gold' | 'ink';
  replayLabel?: string;
  /** Custom sizing classes for the SVG element */
  svgClassName?: string;
  /** Show subtle hover replay icon (default true) */
  showReplay?: boolean;
  /** Draw immediately after mount without waiting for IntersectionObserver */
  immediate?: boolean;
  /** Respect Background Effects toggle (true by default) */
  effectsEnabled?: boolean;
  /** Delay before draw-on starts (ms), useful on Hero after wordmark settles */
  startDelayMs?: number;
  /** Harmonized glow intensity: 'hero' (~88%) or 'letter' (100%) */
  intensity?: 'hero' | 'letter';
  /** Optional callback fired once the 6-stroke underline finishes drawing (#11) */
  onComplete?: () => void;
}

/**
 * Exact original handwritten cursive "Nguyễn Tuấn Hưng" signature paths
 * (includes both circumflex ^ accents [5..6] and full-length slanted underline [7]).
 */
export const SIGNATURE_PATHS = [
  'M 12 46 C 16 26, 22 10, 25 14 C 28 18, 25 41, 31 39 C 38 36, 46 14, 52 12 C 55 11, 51 29, 49 36 C 48 40, 54 38, 59 31 C 63 26, 67 28, 66 34 C 65 40, 62 52, 57 52 C 53 52, 56 41, 66 35 C 74 30, 81 26, 84 30 C 86 33, 81 39, 86 39 C 92 39, 98 28, 102 28 C 105 28, 102 38, 108 38 C 115 38, 121 27, 127 28 C 132 29, 130 38, 138 36',
  'M 148 16 C 160 13, 174 12, 188 13',
  'M 164 14 C 160 26, 156 38, 154 44 C 158 42, 166 35, 172 29 C 175 26, 172 37, 178 38 C 185 38, 190 28, 196 29 C 201 30, 197 38, 204 38 C 210 38, 215 29, 221 29 C 225 29, 223 38, 232 35',
  'M 244 12 C 240 24, 237 36, 235 44',
  'M 239 29 C 248 27, 255 21, 260 13 C 256 26, 253 38, 254 42 C 258 40, 264 31, 270 30 C 274 29, 271 38, 277 38 C 283 38, 289 29, 294 30 C 299 31, 295 45, 290 50 C 285 55, 280 50, 286 43 C 295 34, 314 31, 332 32',
  'M 110 21 C 113 18, 118 19, 120 22',
  'M 194 21 C 197 17, 203 18, 205 21',
  'M 20 53 C 96 47, 218 45, 326 42',
];

interface StrokeSpec {
  id: string;
  d: string;
  delayMs: number;
  durationMs: number;
  easing: string;
  coreWidth: number;
  midWidth: number;
  outerWidth: number;
}

/**
 * 6 logical calligraphy strokes with overlapping parallel timing (~1.12s total):
 * 1. stroke-nguyen: 0ms - 550ms
 * 2. stroke-tuan:   130ms - 680ms (crossbar 130-340ms + stem/body 200-680ms)
 * 3. stroke-hung:   360ms - 880ms (stem 360-550ms + body 430-880ms)
 * 4. accent-nguyen: 680ms - 820ms
 * 5. accent-tuan:   790ms - 920ms
 * 6. stroke-underline: 930ms - 1120ms (snappy decisive sweep)
 */
const SIGNATURE_STROKES: StrokeSpec[] = [
  {
    id: 'stroke-nguyen',
    d: SIGNATURE_PATHS[0],
    delayMs: 0,
    durationMs: 550,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    coreWidth: 2.35,
    midWidth: 5.35,
    outerWidth: 9.2,
  },
  {
    id: 'stroke-tuan-bar',
    d: SIGNATURE_PATHS[1],
    delayMs: 130,
    durationMs: 210,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    coreWidth: 2.35,
    midWidth: 5.35,
    outerWidth: 9.2,
  },
  {
    id: 'stroke-tuan-body',
    d: SIGNATURE_PATHS[2],
    delayMs: 200,
    durationMs: 480,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    coreWidth: 2.35,
    midWidth: 5.35,
    outerWidth: 9.2,
  },
  {
    id: 'stroke-hung-stem',
    d: SIGNATURE_PATHS[3],
    delayMs: 360,
    durationMs: 190,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    coreWidth: 2.35,
    midWidth: 5.35,
    outerWidth: 9.2,
  },
  {
    id: 'stroke-hung-body',
    d: SIGNATURE_PATHS[4],
    delayMs: 430,
    durationMs: 450,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    coreWidth: 2.35,
    midWidth: 5.35,
    outerWidth: 9.2,
  },
  {
    id: 'accent-nguyen',
    d: SIGNATURE_PATHS[5],
    delayMs: 680,
    durationMs: 140,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    coreWidth: 2.05,
    midWidth: 4.65,
    outerWidth: 8.2,
  },
  {
    id: 'accent-tuan',
    d: SIGNATURE_PATHS[6],
    delayMs: 790,
    durationMs: 130,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    coreWidth: 2.05,
    midWidth: 4.65,
    outerWidth: 8.2,
  },
  {
    id: 'stroke-underline',
    d: SIGNATURE_PATHS[7],
    delayMs: 930,
    durationMs: 190,
    easing: 'cubic-bezier(0.25, 0.9, 0.35, 1)',
    coreWidth: 2.05,
    midWidth: 4.8,
    outerWidth: 8.8,
  },
];

/**
 * Multi-stroke parallel calligraphy signature ("Nguyễn Tuấn Hưng"):
 * - 6 independent normalized `pathLength="100"` strokes with overlapping ~1.12s timeline
 * - Zero clip-path wipe, zero pen-tip orb dot, zero post-draw dimming
 * - Permanent vivid warm-gold neon glow locked with `animation-fill-mode: forwards`
 * - Hover circular replay button (hidden at rest, fades in on hover)
 * - Full static visibility under prefers-reduced-motion and @media print
 */
export const SignatureSvg = memo(function SignatureSvg({
  variant = 'gold',
  replayLabel = 'Replay signature',
  svgClassName = 'h-12 w-auto sm:h-14',
  showReplay = true,
  immediate = false,
  effectsEnabled = true,
  startDelayMs = 0,
  intensity = 'letter',
  onComplete,
}: SignatureSvgProps) {
  const uid = useId().replace(/:/g, '');
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(variant === 'ink' || immediate);
  const [replayKey, setReplayKey] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (variant === 'ink' || immediate) {
      setVisible(true);
      return;
    }
    const node = wrapperRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [variant, immediate]);

  const handleReplay = () => {
    if (variant === 'ink') return;
    setVisible(true);
    setReplayKey((k) => k + 1);
  };

  const coreGradId = `sig-core-${uid}`;
  const underlineGradId = `sig-ul-${uid}`;

  const isGold = variant === 'gold';
  const shouldAnimate = isGold && visible && effectsEnabled;
  const glowScale = intensity === 'hero' ? 0.88 : 1;
  // On manual replay (replayKey > 0), start immediately without entrance wait
  const baseDelayMs = replayKey > 0 ? 0 : Math.max(0, startDelayMs);

  useEffect(() => {
    if (!shouldAnimate || !onCompleteRef.current) return;
    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
    if (reduced) return;
    const timer = window.setTimeout(() => {
      onCompleteRef.current?.();
    }, baseDelayMs + 1130);
    return () => window.clearTimeout(timer);
  }, [shouldAnimate, baseDelayMs, replayKey]);

  const outerColor = `rgba(217, 119, 6, ${(0.28 * glowScale).toFixed(3)})`;
  const midColor = `rgba(245, 158, 11, ${(0.58 * glowScale).toFixed(3)})`;

  const getStrokeClass = () => {
    if (!isGold || !effectsEnabled) return 'sig-stroke-static';
    if (!visible) return 'sig-stroke-waiting';
    return 'sig-stroke-draw';
  };

  const strokeClass = getStrokeClass();

  return (
    <div ref={wrapperRef} className="group relative inline-flex items-center gap-2.5">
      <div
        key={replayKey}
        onClick={isGold && showReplay ? handleReplay : undefined}
        className={`relative inline-block overflow-visible ${isGold && showReplay ? 'cursor-pointer' : ''}`}
      >
        <svg
          viewBox="0 0 344 62"
          className={`${svgClassName} overflow-visible`}
          role="img"
          aria-label="Nguyễn Tuấn Hưng signature"
        >
          <defs>
            <linearGradient id={coreGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              {isGold ? (
                <>
                  <stop offset="0%" stopColor="#FFFBEB" />
                  <stop offset="50%" stopColor="#FDE68A" />
                  <stop offset="86%" stopColor="#FFFBEB" />
                  <stop offset="100%" stopColor="#FDE68A" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#78350F" />
                  <stop offset="52%" stopColor="#B45309" />
                  <stop offset="100%" stopColor="#1C100D" />
                </>
              )}
            </linearGradient>

            <linearGradient id={underlineGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              {isGold ? (
                <>
                  <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.1" />
                  <stop offset="14%" stopColor="#FDE68A" stopOpacity="0.92" />
                  <stop offset="50%" stopColor="#FFFBEB" stopOpacity="1" />
                  <stop offset="88%" stopColor="#FDE68A" stopOpacity="0.94" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.2" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#78350F" stopOpacity="0.2" />
                  <stop offset="50%" stopColor="#B45309" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1C100D" stopOpacity="0.15" />
                </>
              )}
            </linearGradient>
          </defs>

          {SIGNATURE_STROKES.map((stroke) => {
            const isUnderline = stroke.id === 'stroke-underline';
            const style = shouldAnimate
              ? {
                  animationDelay: `${baseDelayMs + stroke.delayMs}ms`,
                  animationDuration: `${stroke.durationMs}ms`,
                  animationTimingFunction: stroke.easing,
                }
              : undefined;

            return (
              <g key={stroke.id} data-stroke={stroke.id} fill="none" strokeLinecap="round" strokeLinejoin="round">
                {isGold && (
                  <>
                    {/* Static outer warm amber halo (permanent, zero animated blur) */}
                    <path
                      d={stroke.d}
                      pathLength={100}
                      stroke={outerColor}
                      strokeWidth={stroke.outerWidth}
                      className={strokeClass}
                      style={style}
                    />
                    {/* Static mid molten amber neon halo */}
                    <path
                      d={stroke.d}
                      pathLength={100}
                      stroke={midColor}
                      strokeWidth={stroke.midWidth}
                      className={strokeClass}
                      style={style}
                    />
                  </>
                )}
                {/* Permanent bright cream-gold core stroke */}
                <path
                  d={stroke.d}
                  pathLength={100}
                  stroke={isUnderline ? `url(#${underlineGradId})` : `url(#${coreGradId})`}
                  strokeWidth={isGold ? stroke.coreWidth : isUnderline ? 1.55 : stroke.coreWidth}
                  className={`ink-signature-path ${strokeClass}`}
                  style={style}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {isGold && showReplay && (
        <button
          type="button"
          data-no-ripple="true"
          onClick={handleReplay}
          title={replayLabel}
          aria-label={replayLabel}
          className="no-print inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-transparent text-[#FDE68A]/85 opacity-0 transition-[opacity,border-color,color,box-shadow,transform] duration-200 hover:rotate-[-25deg] hover:border-[#FDE68A] hover:text-[#FFFBEB] hover:shadow-[0_0_12px_rgba(245,158,11,0.45)] focus-visible:opacity-100 group-hover:opacity-100 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
});
