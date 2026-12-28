/**
 * Pure geometry, sampling, timing, and physics math for the PC-first
 * Horizontal 35mm Filmstrip Reel transition demo (`#demo-film-reel`).
 * Zero DOM / React dependencies so it can be unit-tested deterministically.
 */

export type ReelSpeedPreset = 'snappy' | 'cinema' | 'relaxed';
export type ReelDirection = 'rtl' | 'ltr';

export interface ReelGeometry {
  vw: number;
  vh: number;
  gateScale: number;
  frameW: number;
  frameH: number;
  frameGap: number;
  stride: number;
  railH: number;
  /** Offset from viewport left to frame 0's left edge when centered */
  centerOffsetX: number;
  /** Offset from viewport top to frame top edge when centered */
  centerOffsetY: number;
}

export interface ReelTimelineDurations {
  pullBackMs: number;
  whipMs: number;
  accelMs: number;
  decelMs: number;
  settleMs: number;
  releaseMs: number;
  totalMs: number;
}

export interface ReelMotionSample {
  /** Phase index: 0 pull-back, 1 whip accel, 2 whip decel/settle, 3 release */
  phase: 0 | 1 | 2 | 3;
  /** Active scale of the film gate: 1.0 = full bleed, frameW/vw = pulled back */
  gateScale: number;
  /** Rail, seam, and edge stamp opacity (0..1) */
  chromeOpacity: number;
  /** Rail vertical peel outward offset in px during release/entry (0..56) */
  railPeelPx: number;
  /** Rail vertical peel percentage (0..100) for physical slide-out */
  railPeelPct: number;
  /** Continuous frame index along the reel (0 = Cover, N+1 = About landing) */
  frameProgress: number;
  /** Normalized speed 0..1 relative to peak whip velocity */
  speedNorm: number;
  /** Horizontal track translateX in px relative to viewport left */
  trackX: number;
  /** Exact instantaneous overshoot offset in px (0 when settle disabled) */
  detentOffsetPx: number;
  /** Approximate instantaneous velocity magnitude in px/s */
  velocityPxPerSec: number;
}

export const FRAME_COUNT_OPTIONS = [5, 6, 7, 8, 9, 10] as const;
export type ReelFrameCount = (typeof FRAME_COUNT_OPTIONS)[number];

export const BASE_WHIP_DURATION_MS: Record<ReelFrameCount, number> = {
  5: 1020,
  6: 1080,
  7: 1140,
  8: 1190,
  9: 1240,
  10: 1290,
};

export const SPEED_PRESET_MULTIPLIER: Record<ReelSpeedPreset, number> = {
  snappy: 0.78,
  cinema: 1.0,
  relaxed: 1.35,
};

export const PULL_BACK_MS = 230;
export const RELEASE_MS = 240;
export const DETENT_DURATION_MS = 110;
export const DETENT_MAX_PX = 5.5;
export const RELEASE_OVERLAP_MS = 100;
export const WHIP_ACCEL_SPLIT = 0.62;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Exact PC-first 35mm gate geometry derived solely from live viewport dims.
 * Zero hardcoded pixel assumptions for 1280×720, 1440×900, 1920×1080, or 21:9.
 */
export function computeReelGeometry(rawVw: number, rawVh: number): ReelGeometry {
  const vw = Math.max(320, Math.round(Number.isFinite(rawVw) ? rawVw : 1440));
  const vh = Math.max(240, Math.round(Number.isFinite(rawVh) ? rawVh : 900));
  const gateScale = vw >= 1920 ? 0.64 : vw >= 1280 ? 0.67 : 0.76;
  const frameW = Math.round(clamp(vw * gateScale, 300, 1480));
  const frameH = Math.round(frameW * (vh / vw));
  const frameGap = Math.round(clamp(vw * 0.022, 16, 44));
  const stride = frameW + frameGap;
  const railH = Math.round(clamp(frameH * 0.075, 28, 56));
  const centerOffsetX = (vw - frameW) / 2;
  const centerOffsetY = (vh - frameH) / 2;

  return {
    vw,
    vh,
    gateScale,
    frameW,
    frameH,
    frameGap,
    stride,
    railH,
    centerOffsetX,
    centerOffsetY,
  };
}

/**
 * Computes the horizontal track offset that centers frame index `i` in the viewport.
 */
export function trackCenterX(index: number, geom: ReelGeometry): number {
  return geom.centerOffsetX - index * geom.stride;
}

/**
 * Computes the whip phase duration in ms for a given frame count & speed preset.
 */
export function getWhipDurationMs(
  frameCount: ReelFrameCount,
  preset: ReelSpeedPreset,
): number {
  const base = BASE_WHIP_DURATION_MS[frameCount];
  return Math.round(base * SPEED_PRESET_MULTIPLIER[preset]);
}

export function getReelDurations(
  frameCount: ReelFrameCount,
  preset: ReelSpeedPreset,
  withOvershoot: boolean,
): ReelTimelineDurations {
  const whipMs = getWhipDurationMs(frameCount, preset);
  const accelMs = Math.round(whipMs * WHIP_ACCEL_SPLIT);
  const decelMs = whipMs - accelMs;
  const settleMs = withOvershoot ? DETENT_DURATION_MS : 0;
  const pullBackMs = PULL_BACK_MS;
  const releaseMs = RELEASE_MS;
  const overlap = Math.min(settleMs, RELEASE_OVERLAP_MS);
  return {
    pullBackMs,
    whipMs,
    accelMs,
    decelMs,
    settleMs,
    releaseMs,
    totalMs: pullBackMs + whipMs + settleMs + releaseMs - overlap,
  };
}

/**
 * Smart even sampling of `n` (5..10) plates from a 10-item deck (indices 0..9).
 * Always preserves first (0) and last (9) plates so narrative arc stays intact.
 */
export function samplePlateIndices(count: number, poolSize = 10): number[] {
  const n = Math.round(clamp(count, 1, poolSize));
  if (n === 1) return [0];
  if (n >= poolSize) return Array.from({ length: poolSize }, (_, i) => i);
  const result: number[] = [];
  for (let i = 0; i < n; i++) {
    const raw = (i * (poolSize - 1)) / (n - 1);
    const idx = Math.round(raw);
    result.push(idx);
  }
  for (let i = 1; i < result.length; i++) {
    if (result[i] <= result[i - 1]) {
      result[i] = Math.min(poolSize - 1, result[i - 1] + 1);
    }
  }
  return result;
}

/**
 * Continuous velocity-ramped S-curve across whip progress `u` (0..1).
 * Uses a confident (1 - t)^2.6 mechanical inertia tail (instead of an overly long
 * quartic tail) so the reel decelerates crisply right into the detent without
 * lingering motionless at near-zero velocity.
 */
const DECEL_POWER = 2.6;

export function evaluateWhipCurve(uRaw: number): { s: number; dsDu: number } {
  const u = clamp(uRaw, 0, 1);
  const p = WHIP_ACCEL_SPLIT;
  const q = 1 - p;
  const area1 = (2 / 3) * p;
  const area2 = q / (DECEL_POWER + 1);
  const totalArea = area1 + area2;
  const vMax = 1 / totalArea;

  if (u <= p) {
    const t = u / p;
    const integral = t + (Math.pow(1 - t, 3) - 1) / 3;
    const s = vMax * p * integral;
    const dsDu = vMax * (1 - Math.pow(1 - t, 2));
    return { s, dsDu };
  }

  const t = (u - p) / q;
  const integral2 = (1 - Math.pow(1 - t, DECEL_POWER + 1)) / (DECEL_POWER + 1);
  const s = vMax * (area1 + q * integral2);
  const dsDu = vMax * Math.pow(1 - t, DECEL_POWER);
  return { s: clamp(s, 0, 1), dsDu: Math.max(0, dsDu) };
}

/**
 * Computes peak velocity magnitude in px/s for display telemetry & speedNorm scaling.
 */
export function computePeakVelocityPxPerSec(
  geom: ReelGeometry,
  frameCount: ReelFrameCount,
  preset: ReelSpeedPreset,
): number {
  const totalStrides = frameCount + 1;
  const totalDistancePx = totalStrides * geom.stride;
  const whipSec = getWhipDurationMs(frameCount, preset) / 1000;
  const p = WHIP_ACCEL_SPLIT;
  const q = 1 - p;
  const vMaxNorm = 1 / ((2 / 3) * p + q / (DECEL_POWER + 1));
  return Math.round((totalDistancePx / whipSec) * vMaxNorm);
}

/**
 * Damped projector gate detent overshoot (<= DETENT_MAX_PX).
 * Smoothly swings past the landing slot, rebounds softly, and locks at 0px.
 */
export function evaluateDetentOvershootPx(tRaw: number, enabled: boolean): number {
  if (!enabled) return 0;
  const t = clamp(tRaw, 0, 1);
  if (t <= 0 || t >= 1) return 0;
  const envelope = Math.pow(1 - t, 2.2);
  const wave = Math.sin(t * Math.PI * 1.4);
  return clamp(DETENT_MAX_PX * envelope * wave * 1.32, -DETENT_MAX_PX, DETENT_MAX_PX);
}

/**
 * Evaluates full 4-phase filmstrip reel state at elapsed time `elapsedMs` (0..totalMs).
 * Gate expansion overlaps the final 95ms of the detent settle for zero dead pause.
 */
export function sampleReelTimeline(
  elapsedMs: number,
  geom: ReelGeometry,
  frameCount: ReelFrameCount,
  preset: ReelSpeedPreset,
  direction: ReelDirection,
  withOvershoot: boolean,
  reverse = false,
): ReelMotionSample {
  const d = getReelDurations(frameCount, preset, withOvershoot);
  const totalStrides = frameCount + 1;
  const baseGateScale = geom.frameW / geom.vw;
  const clampedMs = clamp(elapsedMs, 0, d.totalMs);
  const effectiveMs = reverse ? d.totalMs - clampedMs : clampedMs;
  const dirSign = direction === 'rtl' ? 1 : -1;
  const p = WHIP_ACCEL_SPLIT;
  const q = 1 - p;
  const vMaxNorm = 1 / ((2 / 3) * p + q / (DECEL_POWER + 1));
  const whipSec = d.whipMs / 1000;
  const peakPxPerSec = ((totalStrides * geom.stride) / whipSec) * vMaxNorm;

  const progressToTrackX = (progress: number) => {
    const logicalIdx = direction === 'rtl' ? progress : totalStrides - progress;
    return trackCenterX(logicalIdx, geom);
  };

  // Phase 0: Gate Pull-Back (0 -> pullBackMs)
  if (effectiveMs <= d.pullBackMs) {
    const t = easeOutCubic(effectiveMs / d.pullBackMs);
    return {
      phase: 0,
      gateScale: lerp(1, baseGateScale, t),
      chromeOpacity: t,
      railPeelPx: lerp(geom.railH, 0, t),
      railPeelPct: lerp(100, 0, t),
      frameProgress: 0,
      speedNorm: 0,
      trackX: progressToTrackX(0),
      detentOffsetPx: 0,
      velocityPxPerSec: 0,
    };
  }

  // Phase 1 & 2: High-Speed Whip + Confident Inertia Decel
  const whipStart = d.pullBackMs;
  const whipEnd = whipStart + d.whipMs;
  if (effectiveMs <= whipEnd) {
    const u = (effectiveMs - whipStart) / d.whipMs;
    const { s, dsDu } = evaluateWhipCurve(u);
    const frameProgress = s * totalStrides;
    const speedNorm = clamp(dsDu / vMaxNorm, 0, 1);
    const velocityPxPerSec = Math.round(speedNorm * peakPxPerSec);
    return {
      phase: u <= WHIP_ACCEL_SPLIT ? 1 : 2,
      gateScale: baseGateScale,
      chromeOpacity: 1,
      railPeelPx: 0,
      railPeelPct: 0,
      frameProgress,
      speedNorm,
      trackX: progressToTrackX(frameProgress),
      detentOffsetPx: 0,
      velocityPxPerSec,
    };
  }

  // Compute overlapped detent settle + continuous gate release (zero dead pause)
  const settleEnd = whipEnd + d.settleMs;
  const overlap = Math.min(d.settleMs, RELEASE_OVERLAP_MS);
  const releaseStart = settleEnd - overlap;
  const detentT = d.settleMs > 0 ? clamp((effectiveMs - whipEnd) / d.settleMs, 0, 1) : 1;
  const rawOvershoot = d.settleMs > 0 ? evaluateDetentOvershootPx(detentT, withOvershoot) : 0;
  const detentOffsetPx = -dirSign * rawOvershoot;

  const relRaw = effectiveMs >= releaseStart ? (effectiveMs - releaseStart) / d.releaseMs : 0;
  const relT = easeInOutCubic(relRaw);

  return {
    phase: relRaw > 0 ? 3 : 2,
    gateScale: lerp(baseGateScale, 1, relT),
    chromeOpacity: 1 - relT,
    railPeelPx: lerp(0, geom.railH, relT),
    railPeelPct: lerp(0, 100, relT),
    frameProgress: totalStrides,
    speedNorm: relRaw > 0 ? 0 : clamp((Math.abs(rawOvershoot) / DETENT_MAX_PX) * 0.12, 0, 0.12),
    trackX: progressToTrackX(totalStrides) + detentOffsetPx,
    detentOffsetPx,
    velocityPxPerSec: 0,
  };
}

/**
 * Formats a film-edge frame stamp code ("00A", "01".."10", "END").
 */
export function formatEdgeStamp(slotIndex: number, totalSlots: number): string {
  if (slotIndex === 0) return '00A';
  if (slotIndex === totalSlots - 1) return 'END';
  return String(slotIndex).padStart(2, '0');
}
