import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Film,
  Gauge,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { Lang } from '../i18n/translations';
import {
  clamp,
  computePeakVelocityPxPerSec,
  computeReelGeometry,
  formatEdgeStamp,
  FRAME_COUNT_OPTIONS,
  getReelDurations,
  samplePlateIndices,
  sampleReelTimeline,
  type ReelDirection,
  type ReelFrameCount,
  type ReelSpeedPreset,
} from '../utils/filmReelMath';
import {
  FILM_REEL_INTERMEDIATE_PLATES,
  FilmReelAboutPlate,
  FilmReelCoverPlate,
  FilmReelIntermediatePlate,
  getAllFilmReelImageUrls,
} from './demo/FilmReelPlates';

interface FilmReelTransitionDemoProps {
  onBackToLive: () => void;
}

const SPROCKET_SVG_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='24' viewBox='0 0 40 24'%3E%3Crect x='10' y='5' width='20' height='14' rx='3' ry='3' fill='%23070403' stroke='rgba(245,158,11,0.22)' stroke-width='0.8'/%3E%3C/svg%3E")`;

const SPEED_LABELS: Record<ReelSpeedPreset, string> = {
  snappy: 'Snappy',
  cinema: 'Cinema',
  relaxed: 'Relaxed',
};

export function FilmReelTransitionDemo({ onBackToLive }: FilmReelTransitionDemoProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageScaleRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const topRailRef = useRef<HTMLDivElement | null>(null);
  const bottomRailRef = useRef<HTMLDivElement | null>(null);
  const streakAmberRef = useRef<HTMLDivElement | null>(null);
  const streakIvoryRef = useRef<HTMLDivElement | null>(null);
  const edgeVigRef = useRef<HTMLDivElement | null>(null);
  const shutterDragRef = useRef<HTMLDivElement | null>(null);
  const filmLeakRef = useRef<HTMLDivElement | null>(null);
  const telemetryFrameRef = useRef<HTMLSpanElement | null>(null);
  const telemetrySpeedRef = useRef<HTMLSpanElement | null>(null);
  const scrubInputRef = useRef<HTMLInputElement | null>(null);
  const controlBarRef = useRef<HTMLDivElement | null>(null);

  const rafRef = useRef<number | null>(null);
  const releaseWillChangeTimerRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);
  const reverseRef = useRef<boolean>(false);
  const prevTrackXRef = useRef<number | null>(null);
  const prevPhaseRef = useRef<number>(-1);

  const [viewport, setViewport] = useState<{ vw: number; vh: number }>(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [frameCount, setFrameCount] = useState<ReelFrameCount>(10);
  const [speedPreset, setSpeedPreset] = useState<ReelSpeedPreset>('cinema');
  const [direction, setDirection] = useState<ReelDirection>('rtl');
  const [showStreaks, setShowStreaks] = useState<boolean>(true);
  const [withOvershoot, setWithOvershoot] = useState<boolean>(true);
  const [lang, setLang] = useState<Lang>('vi');
  const [assetsReady, setAssetsReady] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [landedState, setLandedState] = useState<'cover' | 'mid' | 'about'>('cover');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  // Track prefers-reduced-motion live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Measure live viewport / container with ResizeObserver
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewport((prev) =>
          Math.abs(prev.vw - Math.round(rect.width)) <= 1 &&
          Math.abs(prev.vh - Math.round(rect.height)) <= 1
            ? prev
            : { vw: Math.round(rect.width), vh: Math.round(rect.height) },
        );
      }
    };
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pre-warm all images with decode() before enabling first playback
  useEffect(() => {
    let cancelled = false;
    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) setAssetsReady(true);
    }, 1800);
    const urls = getAllFilmReelImageUrls();
    Promise.all(
      urls.map(
        (url) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.src = url;
            img.decode().then(() => resolve(), () => resolve());
          }),
      ),
    ).then(() => {
      if (!cancelled) {
        window.clearTimeout(safetyTimer);
        setAssetsReady(true);
      }
    });
    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  const geom = useMemo(() => computeReelGeometry(viewport.vw, viewport.vh), [viewport]);
  const durations = useMemo(
    () => getReelDurations(frameCount, speedPreset, withOvershoot),
    [frameCount, speedPreset, withOvershoot],
  );
  const peakVelocityPx = useMemo(
    () => computePeakVelocityPxPerSec(geom, frameCount, speedPreset),
    [geom, frameCount, speedPreset],
  );
  const sampledPlates = useMemo(() => {
    const idxs = samplePlateIndices(frameCount, FILM_REEL_INTERMEDIATE_PLATES.length);
    return idxs.map((idx) => FILM_REEL_INTERMEDIATE_PLATES[idx]);
  }, [frameCount]);

  // Track-space dimensions: when stageScale === baseGateScale (frameW/vw),
  // each slot renders at exact frameW × frameH with exact frameGap & railH.
  const baseGateScale = geom.frameW / geom.vw;
  const trackGap = Math.round(geom.frameGap / baseGateScale);
  const trackStride = geom.vw + trackGap;
  const railTrackH = Math.round(geom.railH / baseGateScale);
  const totalSlots = frameCount + 2; // Cover (0) + N intermediate + About (N+1)
  const totalStrides = frameCount + 1;

  // Store latest config in refs for zero-closure RAF physics
  const cfgRef = useRef({
    geom,
    durations,
    frameCount,
    speedPreset,
    direction,
    showStreaks,
    withOvershoot,
    baseGateScale,
    trackStride,
    totalStrides,
  });
  cfgRef.current = {
    geom,
    durations,
    frameCount,
    speedPreset,
    direction,
    showStreaks,
    withOvershoot,
    baseGateScale,
    trackStride,
    totalStrides,
  };

  const applyMotionSample = useCallback(
    (elapsedMs: number, reverse: boolean, isManualScrub = false, dtMs = 0) => {
      const c = cfgRef.current;
      const sample = sampleReelTimeline(
        elapsedMs,
        c.geom,
        c.frameCount,
        c.speedPreset,
        c.direction,
        c.withOvershoot,
        reverse,
      );

      // Logical slot coordinate in track space (0 = Cover on left, N+1 = About on right)
      const logicalIdx =
        c.direction === 'rtl' ? sample.frameProgress : c.totalStrides - sample.frameProgress;
      const detentTrackPx = sample.detentOffsetPx / c.baseGateScale;
      const trackTranslateX = -logicalIdx * c.trackStride + detentTrackPx;

      // Track horizontal displacement velocity ONLY during active whip (Phase 1 & 2)
      const isActiveWhip = isPlayingRef.current && !isManualScrub && (sample.phase === 1 || sample.phase === 2);
      if (sample.phase !== prevPhaseRef.current) {
        prevPhaseRef.current = sample.phase;
        prevTrackXRef.current = sample.trackX;
      }
      let measuredSpeedPx = 0;
      if (isActiveWhip && prevTrackXRef.current !== null && dtMs > 0) {
        const rawSpeed = Math.abs((sample.trackX - prevTrackXRef.current) / (dtMs / 1000));
        measuredSpeedPx = rawSpeed >= 10 && Number.isFinite(rawSpeed) ? Math.round(rawSpeed) : 0;
      }
      prevTrackXRef.current = sample.trackX;

      // Horizontal shutter drag stretch when speedNorm > 0.30
      const stretchX =
        c.showStreaks && !isManualScrub && sample.speedNorm > 0.3
          ? 1 + (sample.speedNorm - 0.3) * 0.064
          : 1;

      if (stageScaleRef.current) {
        stageScaleRef.current.style.transform = `translate3d(0, 0, 0) scale(${sample.gateScale.toFixed(5)})`;
      }
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${trackTranslateX.toFixed(2)}px, 0, 0) scaleX(${stretchX.toFixed(4)})`;
      }

      // Physical rail peel-off: slides -100% / +100% vertically as opacity fades 1 -> 0
      const railOpacity = sample.chromeOpacity.toFixed(3);
      if (topRailRef.current) {
        topRailRef.current.style.opacity = railOpacity;
        topRailRef.current.style.transform = `translate3d(${trackTranslateX.toFixed(2)}px, -${sample.railPeelPct.toFixed(2)}%, 0)`;
      }
      if (bottomRailRef.current) {
        bottomRailRef.current.style.opacity = railOpacity;
        bottomRailRef.current.style.transform = `translate3d(${trackTranslateX.toFixed(2)}px, ${sample.railPeelPct.toFixed(2)}%, 0)`;
      }
      if (trackRef.current) {
        trackRef.current.style.setProperty('--reel-chrome', railOpacity);
      }

      const effectiveSpeed = c.showStreaks && !isManualScrub ? sample.speedNorm : 0;
      const peakBoost = effectiveSpeed > 0.35 ? clamp((effectiveSpeed - 0.35) / 0.65, 0, 1) : 0;

      // Horizontal 180deg filaments: clearly visible & sleek (peak 0.48-0.58 during whip)
      if (streakAmberRef.current) {
        streakAmberRef.current.style.opacity = (effectiveSpeed * 0.38 + peakBoost * 0.2).toFixed(3);
        streakAmberRef.current.style.transform = `scaleX(${(1 + effectiveSpeed * 0.24).toFixed(3)})`;
      }
      if (streakIvoryRef.current) {
        streakIvoryRef.current.style.opacity = (effectiveSpeed * 0.3 + peakBoost * 0.22).toFixed(3);
        streakIvoryRef.current.style.transform = `scaleX(${(1 + effectiveSpeed * 0.36).toFixed(3)})`;
      }
      if (shutterDragRef.current) {
        shutterDragRef.current.style.opacity = (peakBoost * 0.62).toFixed(3);
      }
      if (filmLeakRef.current) {
        filmLeakRef.current.style.opacity = (effectiveSpeed * 0.14).toFixed(3);
      }
      if (edgeVigRef.current) {
        // Flanking dark-obsidian gate vignette stays gently active whenever rails are visible
        edgeVigRef.current.style.opacity = (sample.chromeOpacity * 0.92).toFixed(3);
      }

      if (rootRef.current) {
        rootRef.current.style.setProperty('--reel-speed', effectiveSpeed.toFixed(3));
      }

      // Direct DOM telemetry: strictly 00/11 on Cover, 11/11 on Giới Thiệu, 0 px/s at rest
      const pad = (n: number) => String(n).padStart(2, '0');
      if (telemetryFrameRef.current) {
        const displayIdx = Math.round(clamp(sample.frameProgress, 0, c.totalStrides));
        telemetryFrameRef.current.textContent = `${pad(displayIdx)}/${pad(c.totalStrides)}`;
      }
      if (telemetrySpeedRef.current) {
        if (isManualScrub) {
          telemetrySpeedRef.current.textContent = 'SCRUB';
        } else if (isActiveWhip) {
          telemetrySpeedRef.current.textContent = `${measuredSpeedPx} px/s`;
        } else {
          telemetrySpeedRef.current.textContent = '0 px/s';
        }
      }
      if (scrubInputRef.current && !isManualScrub) {
        scrubInputRef.current.value = sample.frameProgress.toFixed(3);
      }
    },
    [],
  );

  const setWillChangeActive = useCallback((active: boolean) => {
    const val = active ? 'transform' : 'auto';
    if (stageScaleRef.current) stageScaleRef.current.style.willChange = val;
    if (trackRef.current) trackRef.current.style.willChange = val;
    if (topRailRef.current) topRailRef.current.style.willChange = val;
    if (bottomRailRef.current) bottomRailRef.current.style.willChange = val;
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    isPlayingRef.current = false;
  }, []);

  const scheduleWillChangeRelease = useCallback(() => {
    if (releaseWillChangeTimerRef.current !== null) {
      window.clearTimeout(releaseWillChangeTimerRef.current);
    }
    releaseWillChangeTimerRef.current = window.setTimeout(() => {
      setWillChangeActive(false);
    }, 200);
  }, [setWillChangeActive]);

  const startPlayback = useCallback(
    (reverse: boolean) => {
      stopRaf();
      if (releaseWillChangeTimerRef.current !== null) {
        window.clearTimeout(releaseWillChangeTimerRef.current);
        releaseWillChangeTimerRef.current = null;
      }

      reverseRef.current = reverse;
      const d = cfgRef.current.durations;

      if (reducedMotion) {
        elapsedRef.current = d.totalMs;
        applyMotionSample(d.totalMs, reverse, true);
        setIsPlaying(false);
        setLandedState(reverse ? 'cover' : 'about');
        return;
      }

      elapsedRef.current = 0;
      prevPhaseRef.current = -1;
      prevTrackXRef.current = null;
      setWillChangeActive(true);
      isPlayingRef.current = true;
      setIsPlaying(true);
      setLandedState('mid');
      if (controlBarRef.current) controlBarRef.current.style.opacity = '0.15';
      lastFrameTimeRef.current = performance.now();

      const tick = (now: number) => {
        if (!isPlayingRef.current) return;
        const dt = Math.min(33, Math.max(0, now - lastFrameTimeRef.current));
        lastFrameTimeRef.current = now;
        elapsedRef.current += dt;

        const total = cfgRef.current.durations.totalMs;
        const done = elapsedRef.current >= total;
        const t = Math.min(elapsedRef.current, total);
        applyMotionSample(t, reverseRef.current, false, dt);

        if (done) {
          isPlayingRef.current = false;
          rafRef.current = null;
          prevTrackXRef.current = null;
          prevPhaseRef.current = -1;
          if (controlBarRef.current) controlBarRef.current.style.opacity = '1';
          if (telemetrySpeedRef.current) telemetrySpeedRef.current.textContent = '0 px/s';
          setIsPlaying(false);
          setLandedState(reverseRef.current ? 'cover' : 'about');
          scheduleWillChangeRelease();
          return;
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [applyMotionSample, reducedMotion, scheduleWillChangeRelease, setWillChangeActive, stopRaf],
  );

  // Sync resting DOM positions whenever config or viewport changes while idle
  useEffect(() => {
    if (isPlayingRef.current) return;
    prevTrackXRef.current = null;
    prevPhaseRef.current = -1;
    if (landedState === 'about') {
      applyMotionSample(durations.totalMs, false, false, 0);
    } else if (landedState === 'cover') {
      applyMotionSample(0, false, false, 0);
    } else {
      applyMotionSample(elapsedRef.current, false, true, 0);
    }
  }, [applyMotionSample, durations.totalMs, geom, landedState, direction, frameCount, withOvershoot]);

  // Manual scrub handler (0 .. totalStrides)
  const handleScrub = useCallback(
    (progressVal: number) => {
      stopRaf();
      setWillChangeActive(true);
      if (controlBarRef.current) controlBarRef.current.style.opacity = '1';
      setIsPlaying(false);
      const clamped = clamp(progressVal, 0, totalStrides);

      if (clamped <= 0.001) {
        elapsedRef.current = 0;
        prevTrackXRef.current = null;
        prevPhaseRef.current = -1;
        applyMotionSample(0, false, false, 0);
        setLandedState('cover');
      } else if (clamped >= totalStrides - 0.001) {
        elapsedRef.current = durations.totalMs;
        prevTrackXRef.current = null;
        prevPhaseRef.current = -1;
        applyMotionSample(durations.totalMs, false, false, 0);
        setLandedState('about');
      } else {
        // Direct pulled-back gate view at exact frame progress
        const c = cfgRef.current;
        const logicalIdx = c.direction === 'rtl' ? clamped : c.totalStrides - clamped;
        const tx = -logicalIdx * c.trackStride;
        if (stageScaleRef.current) {
          stageScaleRef.current.style.transform = `translate3d(0,0,0) scale(${c.baseGateScale.toFixed(5)})`;
        }
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${tx.toFixed(2)}px,0,0) scaleX(1)`;
        }
        if (topRailRef.current) {
          topRailRef.current.style.opacity = '1';
          topRailRef.current.style.transform = `translate3d(${tx.toFixed(2)}px,0,0)`;
        }
        if (bottomRailRef.current) {
          bottomRailRef.current.style.opacity = '1';
          bottomRailRef.current.style.transform = `translate3d(${tx.toFixed(2)}px,0,0)`;
        }
        if (trackRef.current) {
          trackRef.current.style.setProperty('--reel-chrome', '1');
        }
        if (streakAmberRef.current) streakAmberRef.current.style.opacity = '0';
        if (streakIvoryRef.current) streakIvoryRef.current.style.opacity = '0';
        if (shutterDragRef.current) shutterDragRef.current.style.opacity = '0';
        if (filmLeakRef.current) filmLeakRef.current.style.opacity = '0';
        if (edgeVigRef.current) edgeVigRef.current.style.opacity = '0.92';
        if (telemetryFrameRef.current) {
          const idx = Math.round(clamped);
          const pad = (n: number) => String(n).padStart(2, '0');
          telemetryFrameRef.current.textContent = `${pad(idx)}/${pad(c.totalStrides)}`;
        }
        if (telemetrySpeedRef.current) telemetrySpeedRef.current.textContent = 'SCRUB';
        elapsedRef.current = durations.pullBackMs + (clamped / totalStrides) * durations.whipMs;
        setLandedState('mid');
      }
      if (scrubInputRef.current) scrubInputRef.current.value = clamped.toFixed(3);
      scheduleWillChangeRelease();
    },
    [applyMotionSample, durations, scheduleWillChangeRelease, setWillChangeActive, stopRaf, totalStrides],
  );

  // Keyboard shortcuts: Space/Enter play/replay, Left/Right step scrub
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        if (landedState === 'about') {
          startPlayback(true);
        } else {
          startPlayback(false);
        }
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        const current = Number(scrubInputRef.current?.value ?? (landedState === 'about' ? totalStrides : 0));
        handleScrub(Math.min(totalStrides, Math.round(current) + 1));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        const current = Number(scrubInputRef.current?.value ?? (landedState === 'about' ? totalStrides : 0));
        handleScrub(Math.max(0, Math.round(current) - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleScrub, landedState, startPlayback, totalStrides]);

  // Cleanup all RAF & timers on unmount
  useEffect(() => {
    return () => {
      stopRaf();
      if (releaseWillChangeTimerRef.current !== null) {
        window.clearTimeout(releaseWillChangeTimerRef.current);
      }
    };
  }, [stopRaf]);

  // Build ordered slot list matching visual reading direction
  const slots = useMemo(() => {
    const cover = { kind: 'cover' as const, id: 'slot-cover' };
    const about = { kind: 'about' as const, id: 'slot-about' };
    const mids = sampledPlates.map((plate, i) => ({
      kind: 'plate' as const,
      id: `${plate.id}-${i}`,
      plate,
      num: i + 1,
    }));
    const ordered = [cover, ...mids, about];
    return direction === 'rtl' ? ordered : ordered.slice().reverse();
  }, [direction, sampledPlates]);

  const totalTrackW = totalSlots * geom.vw + (totalSlots - 1) * trackGap;
  const whipDurationSec = (durations.whipMs / 1000).toFixed(2);

  return (
    <div
      ref={rootRef}
      data-testid="film-reel-demo-root"
      data-reel-state={isPlaying ? 'playing' : landedState}
      data-frame-count={frameCount}
      data-direction={direction}
      data-speed-preset={speedPreset}
      className="no-print print:hidden relative h-screen w-screen overflow-hidden bg-[#070403] text-[#FFF7ED] select-none"
      style={{ '--reel-speed': '0' } as React.CSSProperties}
    >
      {/* Outer warm void atmosphere: amber projector backlight pool + pre-baked film grain + ember dust */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_54%_at_50%_50%,rgba(217,119,6,0.22)_0%,rgba(120,53,15,0.12)_42%,#090605_74%,#070403_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-screen"
        style={{ backgroundImage: "url('/assets/film-grain-128.png')", backgroundRepeat: 'repeat' }}
      />
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: '12%', top: '7%', s: 2.5, c: '#FDE68A' },
            { left: '34%', top: '5%', s: 2, c: '#F59E0B' },
            { left: '68%', top: '6%', s: 2.5, c: '#FBBF24' },
            { left: '86%', top: '8%', s: 2, c: '#EA580C' },
            { left: '22%', bottom: '12%', s: 2, c: '#F59E0B' },
            { left: '54%', bottom: '11%', s: 2.5, c: '#FDE68A' },
            { left: '81%', bottom: '13%', s: 2, c: '#FBBF24' },
          ].map((dot, idx) => (
            <span
              key={idx}
              className="absolute rounded-full opacity-50"
              style={{
                left: dot.left,
                top: dot.top,
                bottom: dot.bottom,
                width: dot.s,
                height: dot.s,
                backgroundColor: dot.c,
                boxShadow: `0 0 6px ${dot.c}`,
              }}
            />
          ))}
        </div>
      )}

      {/* Filmstrip Projection Stage — scaled by gateScale centered on viewport */}
      <div
        ref={stageScaleRef}
        className="absolute inset-0 origin-center"
        style={{
          transform: 'translate3d(0,0,0) scale(1)',
        }}
      >
        {/* TOP 35MM SPROCKET RAIL (matte obsidian + repeating cut-outs locked to track X) */}
        <div
          ref={topRailRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-30 border-y border-[#F59E0B]/25 bg-[#120b08]"
          style={{
            top: -railTrackH,
            left: -trackGap,
            width: totalTrackW + trackGap * 2,
            height: railTrackH,
            opacity: 0,
            backgroundImage: SPROCKET_SVG_URI,
            backgroundRepeat: 'repeat-x',
            backgroundPosition: 'center',
            backgroundSize: `${Math.max(36, Math.round(railTrackH * 1.05))}px ${Math.round(railTrackH * 0.62)}px`,
          }}
        />

        {/* HORIZONTAL FILMSTRIP TRACK (Cover + N plates + About) */}
        <div
          ref={trackRef}
          data-testid="film-reel-track"
          className="absolute left-0 top-0 flex h-full items-stretch origin-center"
          style={{
            width: totalTrackW,
            gap: trackGap,
            transform: 'translate3d(0,0,0)',
          }}
        >
          {slots.map((slot, slotIdx) => {
            const logicalIdx = direction === 'rtl' ? slotIdx : totalSlots - 1 - slotIdx;
            const stamp = formatEdgeStamp(logicalIdx, totalSlots);
            return (
              <div
                key={slot.id}
                className="relative shrink-0 bg-[#0b0705]"
                style={{
                  width: geom.vw,
                  height: geom.vh,
                }}
              >
                <div
                  className="relative h-full w-full overflow-hidden"
                  style={{ contain: 'layout paint style' }}
                >
                  {slot.kind === 'cover' && (
                    <FilmReelCoverPlate
                      lang={lang}
                      effectsEnabled={!reducedMotion}
                      disableCta={!assetsReady && landedState === 'cover'}
                      onEnter={() => startPlayback(false)}
                    />
                  )}
                  {slot.kind === 'about' && <FilmReelAboutPlate lang={lang} />}
                  {slot.kind === 'plate' && (
                    <FilmReelIntermediatePlate plate={slot.plate} lang={lang} />
                  )}
                </div>

                {/* Vertical amber seam divider centered in the gap (hidden at full-bleed rest) */}
                {slotIdx < totalSlots - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 z-20 h-full w-[2px]"
                    style={{
                      right: -Math.round(trackGap / 2) - 1,
                      opacity: 'var(--reel-chrome, 0)',
                      background:
                        'linear-gradient(180deg, rgba(253,230,138,0.88) 0%, #F59E0B 48%, rgba(220,38,38,0.48) 100%)',
                      boxShadow: '0 0 14px rgba(220,38,38,0.32)',
                    }}
                  />
                )}

                {/* Monospaced edge frame stamp tucked strictly onto the bottom sprocket rail */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 z-40 font-mono text-[10px] leading-none tracking-[0.22em] text-[#FDE68A]/78"
                  style={{
                    bottom: -Math.round(railTrackH * 0.22),
                    opacity: 'var(--reel-chrome, 0)',
                  }}
                >
                  {stamp}
                </span>
              </div>
            );
          })}
        </div>

        {/* BOTTOM 35MM SPROCKET RAIL (matte obsidian + repeating cut-outs + film stock stamp) */}
        <div
          ref={bottomRailRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-30 border-y border-[#F59E0B]/25 bg-[#120b08]"
          style={{
            top: geom.vh,
            left: -trackGap,
            width: totalTrackW + trackGap * 2,
            height: railTrackH,
            opacity: 0,
            backgroundImage: SPROCKET_SVG_URI,
            backgroundRepeat: 'repeat-x',
            backgroundPosition: 'center',
            backgroundSize: `${Math.max(36, Math.round(railTrackH * 1.05))}px ${Math.round(railTrackH * 0.62)}px`,
          }}
        />
      </div>

      {/* GPU-Safe Horizontal Motion-Blur Filaments (180deg ONLY — peak 0.48-0.58, zero vertical bars) */}
      <div
        ref={streakAmberRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 origin-center"
        style={{
          opacity: 0,
          backgroundImage:
            'repeating-linear-gradient(180deg, transparent 0px, transparent 17px, rgba(245,158,11,0.44) 18px, rgba(245,158,11,0.18) 20px, transparent 21.5px, transparent 61px, rgba(217,119,6,0.36) 62px, transparent 64.5px, transparent 119px)',
          maskImage:
            'linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%)',
        }}
      />
      <div
        ref={streakIvoryRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40 origin-center"
        style={{
          opacity: 0,
          backgroundImage:
            'repeating-linear-gradient(180deg, transparent 0px, transparent 37px, rgba(255,251,235,0.52) 38px, transparent 39.5px, transparent 91px, rgba(253,230,138,0.42) 92px, transparent 94px, transparent 157px)',
          maskImage:
            'linear-gradient(180deg, transparent 0%, #000 20%, #000 80%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, #000 20%, #000 80%, transparent 100%)',
        }}
      />

      {/* Horizontal Shutter-Drag Edge Smear Simulation (no filter: blur) */}
      <div
        ref={shutterDragRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40"
        style={{
          opacity: 0,
          background:
            'linear-gradient(90deg, rgba(234,88,12,0.28) 0%, rgba(245,158,11,0.08) 12%, transparent 28%, transparent 72%, rgba(245,158,11,0.08) 88%, rgba(234,88,12,0.28) 100%)',
        }}
      />

      {/* Subtle warm curved film-leak wash near top sprocket rail during peak speed */}
      <div
        ref={filmLeakRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-40 h-[34%]"
        style={{
          opacity: 0,
          background:
            'radial-gradient(ellipse 68% 78% at 50% -8%, rgba(245,158,11,0.95) 0%, rgba(220,38,38,0.45) 45%, transparent 78%)',
        }}
      />

      {/* Stationary Flanking Edge Vignette receding side-peeking adjacent frames */}
      <div
        ref={edgeVigRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40"
        style={{
          opacity: 0,
          background:
            'linear-gradient(90deg, rgba(7,4,3,0.74) 0%, rgba(7,4,3,0.28) 14%, transparent 26%, transparent 74%, rgba(7,4,3,0.28) 86%, rgba(7,4,3,0.74) 100%)',
        }}
      />

      {/* Top-Left Isolated Demo Back Badge + Live Mono Telemetry Badge */}
      <div className="pointer-events-none fixed top-3 left-3 right-3 z-50 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToLive}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#0e0907]/88 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FDE68A] transition-colors hover:border-[#FDE68A] hover:bg-[#1a110c] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'vi' ? 'Về trang bìa gốc' : 'Back to live Cover'}</span>
        </button>

        <div
          data-testid="film-reel-telemetry"
          className="pointer-events-auto inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-[#F59E0B]/28 bg-[#0e0907]/88 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.1em] text-[#FFF7ED]/86"
        >
          <Film className="h-3 w-3 text-[#F59E0B]" aria-hidden="true" />
          <span>
            {geom.vw}×{geom.vh}
          </span>
          <span className="text-[#F59E0B]/40">·</span>
          <span>
            Gate {geom.frameW}×{geom.frameH}
          </span>
          <span className="text-[#F59E0B]/40">·</span>
          <span>{frameCount}f</span>
          <span className="text-[#F59E0B]/40">·</span>
          <span>{whipDurationSec}s</span>
          <span className="text-[#F59E0B]/40">·</span>
          <span ref={telemetrySpeedRef} className="text-[#FDE68A]" title={`Peak ~${peakVelocityPx} px/s`}>
            0 px/s
          </span>
          <span className="text-[#F59E0B]/40">·</span>
          <span ref={telemetryFrameRef} className="text-[#F59E0B]">
            00/{String(totalStrides).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Compact Floating Obsidian Glass Control Bar (docked strictly below bottom sprocket rail) */}
      <div
        ref={controlBarRef}
        data-testid="film-reel-controls"
        className="fixed bottom-2 left-1/2 z-50 flex w-[min(1140px,calc(100vw-24px))] -translate-x-1/2 flex-col gap-1.5 rounded-2xl border border-[#F59E0B]/28 bg-[#0d0806]/92 px-3.5 py-2 shadow-[0_14px_36px_rgba(0,0,0,0.78)] transition-opacity duration-200"
      >
        {/* Row 1: Play / Reverse / Manual Scrub Slider */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!assetsReady}
            onClick={() => startPlayback(false)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#FDE68A]/60 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-4 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFF7ED] hover:border-[#FFF7ED] disabled:opacity-60 cursor-pointer"
          >
            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
            <span>
              {landedState === 'about'
                ? lang === 'vi'
                  ? 'Phát lại'
                  : 'Replay'
                : lang === 'vi'
                  ? 'Vào xem →'
                  : 'Enter →'}
            </span>
          </button>

          <button
            type="button"
            disabled={!assetsReady}
            onClick={() => startPlayback(true)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#160f0b] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FDE68A] hover:border-[#FDE68A] disabled:opacity-60 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{lang === 'vi' ? 'Quay về Bìa' : 'Reverse'}</span>
          </button>

          {/* Scrub Bar */}
          <div className="flex min-w-[200px] flex-1 items-center gap-2 px-1">
            <button
              type="button"
              aria-label={lang === 'vi' ? 'Khung trước' : 'Previous frame'}
              onClick={() => {
                const cur = Number(scrubInputRef.current?.value ?? 0);
                handleScrub(Math.max(0, Math.round(cur) - 1));
              }}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F59E0B]/25 text-[#FDE68A] hover:border-[#F59E0B] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <label htmlFor="film-reel-scrub" className="sr-only">
              {lang === 'vi' ? 'Tua khung hình 35mm' : 'Scrub 35mm frame'}
            </label>
            <input
              id="film-reel-scrub"
              ref={scrubInputRef}
              type="range"
              min={0}
              max={totalStrides}
              step={0.01}
              defaultValue={0}
              onChange={(e) => handleScrub(Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-[#2a1c14] accent-[#F59E0B]"
            />
            <button
              type="button"
              aria-label={lang === 'vi' ? 'Khung sau' : 'Next frame'}
              onClick={() => {
                const cur = Number(scrubInputRef.current?.value ?? 0);
                handleScrub(Math.min(totalStrides, Math.round(cur) + 1));
              }}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F59E0B]/25 text-[#FDE68A] hover:border-[#F59E0B] cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Row 2: Frame count, Speed presets, Direction, Toggles, VI/EN */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F59E0B]/15 pt-2">
          {/* Frame Count 5..10 */}
          <div className="flex items-center gap-1" role="group" aria-label="Frame count">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFF7ED]/52">
              {lang === 'vi' ? 'Khung' : 'Frames'}
            </span>
            {FRAME_COUNT_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={frameCount === n}
                onClick={() => setFrameCount(n)}
                className={`h-6 min-w-[26px] rounded border px-1.5 font-mono text-[10px] transition-colors cursor-pointer ${
                  frameCount === n
                    ? 'border-[#F59E0B] bg-[#F59E0B]/22 text-[#FDE68A]'
                    : 'border-white/12 bg-transparent text-[#FFF7ED]/62 hover:border-[#F59E0B]/45 hover:text-[#FFF7ED]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          {/* Speed Presets */}
          <div className="flex items-center gap-1" role="group" aria-label="Speed preset">
            <Gauge className="mr-0.5 h-3 w-3 text-[#F59E0B]/75" aria-hidden="true" />
            {(['snappy', 'cinema', 'relaxed'] as ReelSpeedPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={speedPreset === preset}
                onClick={() => setSpeedPreset(preset)}
                className={`h-6 rounded border px-2 font-mono text-[10px] transition-colors cursor-pointer ${
                  speedPreset === preset
                    ? 'border-[#F59E0B] bg-[#F59E0B]/22 text-[#FDE68A]'
                    : 'border-white/12 text-[#FFF7ED]/62 hover:border-[#F59E0B]/45 hover:text-[#FFF7ED]'
                }`}
              >
                {SPEED_LABELS[preset]}
              </button>
            ))}
          </div>

          {/* Direction + Toggles + Lang */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDirection((d) => (d === 'rtl' ? 'ltr' : 'rtl'))}
              className="inline-flex h-6 items-center gap-1 rounded border border-[#F59E0B]/28 bg-[#160f0b] px-2 font-mono text-[10px] text-[#FDE68A] hover:border-[#F59E0B] cursor-pointer"
            >
              <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
              <span>{direction === 'rtl' ? 'R → L' : 'L → R'}</span>
            </button>

            <button
              type="button"
              aria-pressed={showStreaks}
              onClick={() => setShowStreaks((v) => !v)}
              className={`inline-flex h-6 items-center gap-1 rounded border px-2 font-mono text-[10px] cursor-pointer ${
                showStreaks
                  ? 'border-[#F59E0B]/70 bg-[#F59E0B]/18 text-[#FDE68A]'
                  : 'border-white/12 text-[#FFF7ED]/52'
              }`}
            >
              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Streaks</span>
            </button>

            <button
              type="button"
              aria-pressed={withOvershoot}
              onClick={() => setWithOvershoot((v) => !v)}
              className={`h-6 rounded border px-2 font-mono text-[10px] cursor-pointer ${
                withOvershoot
                  ? 'border-[#F59E0B]/70 bg-[#F59E0B]/18 text-[#FDE68A]'
                  : 'border-white/12 text-[#FFF7ED]/52'
              }`}
            >
              Detent
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
              className="h-6 rounded border border-[#F59E0B]/28 px-2 font-mono text-[10px] font-semibold text-[#FDE68A] hover:border-[#F59E0B] cursor-pointer"
            >
              {lang === 'vi' ? 'VI | en' : 'vi | EN'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
