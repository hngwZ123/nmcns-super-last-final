import { memo } from 'react';

interface WordmarkLightSweepsProps {
  active: boolean;
}

/**
 * Silky-white specular glints across all 6 Portfolio wordmark hairline accents,
 * matching the crisp white-to-ivory streak gliding along the curved P arch:
 * 1. P inner hairline arc (4.6s, delay 0s)
 * 2. 1st hollow 'o' perimeter rim (5.0s, delay 0.45s) + 5 radial glint tick flashes
 * 3. Extended 't' crossbar beam (4.4s, delay 0.85s)
 * 4. Lower arc leading toward signature (4.8s, delay 1.35s)
 * 5. 2nd hollow 'o' perimeter rim (5.2s, delay 1.15s) + 5 radial notch flashes
 * 6. Final solid 'o' diagonal cut slash (4.2s, delay 1.85s)
 *
 * Pure CSS stroke-dashoffset (18 -> -112) with dasharray "16 120" (gap 120 > 100
 * so no duplicate stubby dash ever appears). Zero orange/crimson muddy halos,
 * zero rAF mutations, zero animated blur filters.
 */
export const WordmarkLightSweepDefs = memo(function WordmarkLightSweepDefs() {
  return (
    <linearGradient id="sweepWhiteCoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.1" />
      <stop offset="28%" stopColor="#FFFBEB" stopOpacity="0.92" />
      <stop offset="52%" stopColor="#FFFFFF" stopOpacity="1" />
      <stop offset="76%" stopColor="#FFFBEB" stopOpacity="0.9" />
      <stop offset="100%" stopColor="#FFFBEB" stopOpacity="0.1" />
    </linearGradient>
  );
});

interface SilkyWhiteGlintProps {
  d: string;
  baseWidth?: number;
  baseOpacity?: number;
  coreWidth?: number;
  durationSec: number;
  delaySec: number;
  active: boolean;
}

function SilkyWhiteGlint({
  d,
  baseWidth = 1.05,
  baseOpacity = 0.3,
  coreWidth = 1.5,
  durationSec,
  delaySec,
  active,
}: SilkyWhiteGlintProps) {
  return (
    <g
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      shapeRendering="geometricPrecision"
    >
      {/* Delicate resting warm-ivory hairline (always softly visible at rest) */}
      <path d={d} stroke="#FDE68A" strokeWidth={baseWidth} strokeOpacity={baseOpacity} />

      {/* Single subtle tight white sheen underneath */}
      <path
        d={d}
        pathLength={100}
        stroke="rgba(255, 255, 255, 0.35)"
        strokeWidth={coreWidth + 1.8}
        className="wm-white-glint"
        style={{
          opacity: active ? undefined : 0,
          animationDuration: `${durationSec}s`,
          animationDelay: `${delaySec}s`,
          animationPlayState: active ? 'running' : 'paused',
        }}
      />
      {/* Crisp pure white-to-ivory core streak */}
      <path
        d={d}
        pathLength={100}
        stroke="url(#sweepWhiteCoreGrad)"
        strokeWidth={coreWidth}
        className="wm-white-glint"
        style={{
          opacity: active ? undefined : 0,
          animationDuration: `${durationSec}s`,
          animationDelay: `${delaySec}s`,
          animationPlayState: active ? 'running' : 'paused',
        }}
      />
    </g>
  );
}

/** #1 Inner hairline under P's bowl (upper-left arc) */
export const SweepPBowlInner = memo(function SweepPBowlInner({ active }: WordmarkLightSweepsProps) {
  return (
    <SilkyWhiteGlint
      d="M 272 224 C 336 222, 404 214, 452 186"
      baseWidth={1.15}
      baseOpacity={0.34}
      coreWidth={1.55}
      durationSec={4.6}
      delaySec={0}
      active={active}
    />
  );
});

const FIRST_O_TICKS = [
  { angleDeg: -75, delay: 0.56 }, // ~12:30
  { angleDeg: -30, delay: 0.72 }, // ~2:00
  { angleDeg: 15, delay: 0.88 }, // ~3:30
  { angleDeg: 60, delay: 1.04 }, // ~5:00
  { angleDeg: 105, delay: 1.2 }, // ~6:30
];

/** #2 1st hollow 'o' — perimeter rim glint clockwise + 5 delicate radial glint tick flashes */
export const SweepFirstORim = memo(function SweepFirstORim({ active }: WordmarkLightSweepsProps) {
  const rimPath = 'M 0 -71 A 47 71 0 1 1 0 71 A 47 71 0 1 1 0 -71';
  return (
    <g shapeRendering="geometricPrecision">
      <SilkyWhiteGlint
        d={rimPath}
        baseWidth={1.05}
        baseOpacity={0.28}
        coreWidth={1.5}
        durationSec={5.0}
        delaySec={0.45}
        active={active}
      />
      {FIRST_O_TICKS.map((tick, idx) => {
        const rad = (tick.angleDeg * Math.PI) / 180;
        const x1 = Math.cos(rad) * 48;
        const y1 = Math.sin(rad) * 72;
        const x2 = Math.cos(rad) * 56;
        const y2 = Math.sin(rad) * 81;
        return (
          <line
            key={idx}
            x1={x1.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke="#FFFBEB"
            strokeWidth="1.2"
            strokeLinecap="round"
            className={active ? 'wm-tick-pulse' : ''}
            style={
              active
                ? { animationDuration: '5.0s', animationDelay: `${tick.delay}s` }
                : { opacity: 0.25 }
            }
          />
        );
      })}
    </g>
  );
});

/** #3 Extended 't' crossbar specular light beam under 'f' & 2nd 'o' */
export const SweepTCrossbarSlash = memo(function SweepTCrossbarSlash({ active }: WordmarkLightSweepsProps) {
  return (
    <SilkyWhiteGlint
      d="M 454 252.5 L 534 250.5 L 786 296.8"
      baseWidth={1.05}
      baseOpacity={0.36}
      coreWidth={1.65}
      durationSec={4.4}
      delaySec={0.85}
      active={active}
    />
  );
});

/** #4 Lower sweeping hairline arc below 't' leading gracefully toward signature */
export const SweepLowerLeadArc = memo(function SweepLowerLeadArc({ active }: WordmarkLightSweepsProps) {
  return (
    <SilkyWhiteGlint
      d="M 578 352 C 632 372, 708 378, 846 376"
      baseWidth={1.05}
      baseOpacity={0.3}
      coreWidth={1.45}
      durationSec={4.8}
      delaySec={1.35}
      active={active}
    />
  );
});

const SECOND_O_NOTCHES = [
  { angleDeg: -135, delay: 1.9 }, // ~10:30
  { angleDeg: -90, delay: 1.28 }, // ~12:00
  { angleDeg: -45, delay: 1.44 }, // ~1:30
  { angleDeg: 0, delay: 1.6 }, // ~3:00
  { angleDeg: 45, delay: 1.76 }, // ~4:30
];

/** #5 2nd hollow 'o' — perimeter rim glint + 5 sequential delicate radial notch flashes */
export const SweepSecondORim = memo(function SweepSecondORim({ active }: WordmarkLightSweepsProps) {
  const rimPath = 'M 0 -54 A 42 54 0 1 1 0 54 A 42 54 0 1 1 0 -54';
  return (
    <g shapeRendering="geometricPrecision">
      <SilkyWhiteGlint
        d={rimPath}
        baseWidth={1.0}
        baseOpacity={0.28}
        coreWidth={1.45}
        durationSec={5.2}
        delaySec={1.15}
        active={active}
      />
      {SECOND_O_NOTCHES.map((notch, idx) => {
        const rad = (notch.angleDeg * Math.PI) / 180;
        const x1 = Math.cos(rad) * 44;
        const y1 = Math.sin(rad) * 56;
        const x2 = Math.cos(rad) * 52;
        const y2 = Math.sin(rad) * 65;
        return (
          <line
            key={idx}
            x1={x1.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke="#FFFBEB"
            strokeWidth="1.15"
            strokeLinecap="round"
            className={active ? 'wm-tick-pulse' : ''}
            style={
              active
                ? { animationDuration: '5.2s', animationDelay: `${notch.delay}s` }
                : { opacity: 0.25 }
            }
          />
        );
      })}
    </g>
  );
});

/** #6 Final solid 'o' — diagonal slash specular glint (upper-right -> lower-left) */
export const SweepFinalODiagonal = memo(function SweepFinalODiagonal({ active }: WordmarkLightSweepsProps) {
  return (
    <SilkyWhiteGlint
      d="M 46 -56 L -44 20"
      baseWidth={1.05}
      baseOpacity={0.38}
      coreWidth={1.6}
      durationSec={4.2}
      delaySec={1.85}
      active={active}
    />
  );
});
