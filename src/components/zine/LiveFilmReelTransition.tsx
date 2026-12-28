import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from '../../i18n/translations';
import {
  clamp,
  computeReelGeometry,
  formatEdgeStamp,
  getReelDurations,
  sampleReelTimeline,
} from '../../utils/filmReelMath';
import {
  FILM_REEL_INTERMEDIATE_PLATES,
  FilmReelAboutPlate,
  FilmReelCoverPlate,
  FilmReelIntermediatePlate,
  getAllFilmReelImageUrls,
} from '../demo/FilmReelPlates';

const SPROCKET_SVG_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='24' viewBox='0 0 40 24'%3E%3Crect x='10' y='5' width='20' height='14' rx='3' ry='3' fill='%23070403' stroke='rgba(245,158,11,0.22)' stroke-width='0.8'/%3E%3C/svg%3E")`;

const FRAME_COUNT = 10 as const;

interface LiveFilmReelTransitionProps {
  lang: Lang;
  effectsEnabled: boolean;
  /** Called right as the reel settles onto the landing frame so live Giới Thiệu mounts underneath */
  onSwitchPage: () => void;
  /** Called once the full-bleed fade-out finishes and overlay should unmount */
  onComplete: () => void;
}

/**
 * Production horizontal 35mm filmstrip reel transition (Cover -> Giới Thiệu).
 * - Zero demo HUD/controls
 * - Zero stationary bright vertical center bar
 * - GPU-only compositor motion (`transform`, `opacity`)
 * - Seamless handoff to live `AboutView` with zero flash/jump
 */
export function LiveFilmReelTransition({
  lang,
  effectsEnabled,
  onSwitchPage,
  onComplete,
}: LiveFilmReelTransitionProps) {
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

  const onSwitchPageRef = useRef(onSwitchPage);
  const onCompleteRef = useRef(onComplete);
  onSwitchPageRef.current = onSwitchPage;
  onCompleteRef.current = onComplete;

  const [viewport] = useState<{ vw: number; vh: number }>(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const geom = useMemo(() => computeReelGeometry(viewport.vw, viewport.vh), [viewport]);
  const durations = useMemo(
    () => getReelDurations(FRAME_COUNT, 'cinema', true),
    [],
  );

  const baseGateScale = geom.frameW / geom.vw;
  const trackGap = Math.round(geom.frameGap / baseGateScale);
  const trackStride = geom.vw + trackGap;
  const railTrackH = Math.round(geom.railH / baseGateScale);
  const totalSlots = FRAME_COUNT + 2;
  const totalTrackW = totalSlots * geom.vw + (totalSlots - 1) * trackGap;

  const slots = useMemo(() => {
    const cover = { kind: 'cover' as const, id: 'live-cover' };
    const about = { kind: 'about' as const, id: 'live-about' };
    const mids = FILM_REEL_INTERMEDIATE_PLATES.slice(0, FRAME_COUNT).map((plate, i) => ({
      kind: 'plate' as const,
      id: `live-${plate.id}-${i}`,
      plate,
    }));
    return [cover, ...mids, about];
  }, []);

  useEffect(() => {
    let cancelled = false;
    let rafId: number | null = null;
    let fadeTimerId: number | null = null;
    let finishTimerId: number | null = null;
    let switched = false;

    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    if (reduced || !effectsEnabled) {
      onSwitchPageRef.current();
      onCompleteRef.current();
      return;
    }

    let started = false;

    const startPlayback = () => {
      if (cancelled || started) return;
      started = true;
      const startTime = performance.now();

      const apply = (elapsedMs: number) => {
        const sample = sampleReelTimeline(
          elapsedMs,
          geom,
          FRAME_COUNT,
          'cinema',
          'rtl',
          true,
          false,
        );

        const detentTrackPx = sample.detentOffsetPx / baseGateScale;
        const trackTranslateX = -sample.frameProgress * trackStride + detentTrackPx;
        const stretchX =
          sample.speedNorm > 0.3 ? 1 + (sample.speedNorm - 0.3) * 0.064 : 1;

        if (stageScaleRef.current) {
          stageScaleRef.current.style.transform = `translate3d(0, 0, 0) scale(${sample.gateScale.toFixed(5)})`;
        }
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${trackTranslateX.toFixed(2)}px, 0, 0) scaleX(${stretchX.toFixed(4)})`;
          trackRef.current.style.setProperty('--reel-chrome', sample.chromeOpacity.toFixed(3));
        }

        const railOpacity = sample.chromeOpacity.toFixed(3);
        if (topRailRef.current) {
          topRailRef.current.style.opacity = railOpacity;
          topRailRef.current.style.transform = `translate3d(${trackTranslateX.toFixed(2)}px, -${sample.railPeelPct.toFixed(2)}%, 0)`;
        }
        if (bottomRailRef.current) {
          bottomRailRef.current.style.opacity = railOpacity;
          bottomRailRef.current.style.transform = `translate3d(${trackTranslateX.toFixed(2)}px, ${sample.railPeelPct.toFixed(2)}%, 0)`;
        }

        const effectiveSpeed = sample.speedNorm;
        const peakBoost = effectiveSpeed > 0.35 ? clamp((effectiveSpeed - 0.35) / 0.65, 0, 1) : 0;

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
          edgeVigRef.current.style.opacity = (sample.chromeOpacity * 0.92).toFixed(3);
        }

        if (!switched && sample.phase >= 3) {
          switched = true;
          onSwitchPageRef.current();
        }
      };

      // Render frame 0 immediately so there is zero flash on mount
      apply(0);

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = Math.max(0, now - startTime);
        const t = Math.min(elapsed, durations.totalMs);
        apply(t);

        if (elapsed >= durations.totalMs) {
          rafId = null;
          if (!switched) {
            switched = true;
            onSwitchPageRef.current();
          }
          // Brief silky crossfade into the real interactive AboutView underneath
          fadeTimerId = window.setTimeout(() => {
            if (cancelled) return;
            if (rootRef.current) {
              rootRef.current.style.opacity = '0';
            }
            finishTimerId = window.setTimeout(() => {
              if (!cancelled) onCompleteRef.current();
            }, 260);
          }, 40);
          return;
        }
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    };

    // Quick pre-decode warm-up capped at 320ms so clicking feels instant
    const urls = getAllFilmReelImageUrls();
    const safety = window.setTimeout(startPlayback, 320);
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
      window.clearTimeout(safety);
      startPlayback();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (fadeTimerId !== null) window.clearTimeout(fadeTimerId);
      if (finishTimerId !== null) window.clearTimeout(finishTimerId);
    };
  }, [baseGateScale, durations.totalMs, effectsEnabled, geom, trackStride]);

  return (
    <div
      ref={rootRef}
      data-testid="live-film-reel-overlay"
      aria-hidden="true"
      className="no-print print:hidden fixed inset-0 z-[120] overflow-hidden bg-[#070403] text-[#FFF7ED] select-none transition-opacity duration-[260ms] ease-out"
      style={{ opacity: 1 }}
    >
      {/* Warm obsidian backlight pool + pre-baked grain */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_54%_at_50%_50%,rgba(217,119,6,0.22)_0%,rgba(120,53,15,0.12)_42%,#090605_74%,#070403_100%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-screen"
        style={{ backgroundImage: "url('/assets/film-grain-128.png')", backgroundRepeat: 'repeat' }}
      />

      {/* Filmstrip Projection Stage */}
      <div
        ref={stageScaleRef}
        className="absolute inset-0 origin-center will-change-transform"
        style={{ transform: 'translate3d(0,0,0) scale(1)' }}
      >
        {/* Top 35mm sprocket rail */}
        <div
          ref={topRailRef}
          className="pointer-events-none absolute z-30 border-y border-[#F59E0B]/25 bg-[#120b08] will-change-transform"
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

        {/* Horizontal track */}
        <div
          ref={trackRef}
          className="absolute left-0 top-0 flex h-full items-stretch origin-center will-change-transform"
          style={{
            width: totalTrackW,
            gap: trackGap,
            transform: 'translate3d(0,0,0)',
          }}
        >
          {slots.map((slot, slotIdx) => {
            const stamp = formatEdgeStamp(slotIdx, totalSlots);
            return (
              <div
                key={slot.id}
                className="relative shrink-0 bg-[#0b0705]"
                style={{ width: geom.vw, height: geom.vh }}
              >
                <div
                  className="relative h-full w-full overflow-hidden"
                  style={{ contain: 'layout paint style' }}
                >
                  {slot.kind === 'cover' && (
                    <FilmReelCoverPlate
                      lang={lang}
                      effectsEnabled={effectsEnabled}
                      onEnter={() => {}}
                      fullBleed
                    />
                  )}
                  {slot.kind === 'about' && <FilmReelAboutPlate lang={lang} fullBleed />}
                  {slot.kind === 'plate' && (
                    <FilmReelIntermediatePlate plate={slot.plate} lang={lang} />
                  )}
                </div>

                {/* Vertical amber seam divider in the frame gap */}
                {slotIdx < totalSlots - 1 && (
                  <div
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

                <span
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

        {/* Bottom 35mm sprocket rail */}
        <div
          ref={bottomRailRef}
          className="pointer-events-none absolute z-30 border-y border-[#F59E0B]/25 bg-[#120b08] will-change-transform"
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

      {/* Horizontal 180deg motion-blur filaments */}
      <div
        ref={streakAmberRef}
        className="pointer-events-none absolute inset-0 z-40 origin-center"
        style={{
          opacity: 0,
          backgroundImage:
            'repeating-linear-gradient(180deg, transparent 0px, transparent 17px, rgba(245,158,11,0.44) 18px, rgba(245,158,11,0.18) 20px, transparent 21.5px, transparent 61px, rgba(217,119,6,0.36) 62px, transparent 64.5px, transparent 119px)',
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%)',
        }}
      />
      <div
        ref={streakIvoryRef}
        className="pointer-events-none absolute inset-0 z-40 origin-center"
        style={{
          opacity: 0,
          backgroundImage:
            'repeating-linear-gradient(180deg, transparent 0px, transparent 37px, rgba(255,251,235,0.52) 38px, transparent 39.5px, transparent 91px, rgba(253,230,138,0.42) 92px, transparent 94px, transparent 157px)',
          maskImage: 'linear-gradient(180deg, transparent 0%, #000 20%, #000 80%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent 0%, #000 20%, #000 80%, transparent 100%)',
        }}
      />

      {/* Horizontal shutter-drag edge smear */}
      <div
        ref={shutterDragRef}
        className="pointer-events-none absolute inset-0 z-40"
        style={{
          opacity: 0,
          background:
            'linear-gradient(90deg, rgba(234,88,12,0.28) 0%, rgba(245,158,11,0.08) 12%, transparent 28%, transparent 72%, rgba(245,158,11,0.08) 88%, rgba(234,88,12,0.28) 100%)',
        }}
      />

      {/* Top film-leak wash */}
      <div
        ref={filmLeakRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-40 h-[34%]"
        style={{
          opacity: 0,
          background:
            'radial-gradient(ellipse 68% 78% at 50% -8%, rgba(245,158,11,0.95) 0%, rgba(220,38,38,0.45) 45%, transparent 78%)',
        }}
      />

      {/* Flanking obsidian vignette */}
      <div
        ref={edgeVigRef}
        className="pointer-events-none absolute inset-0 z-40"
        style={{
          opacity: 0,
          background:
            'linear-gradient(90deg, rgba(7,4,3,0.74) 0%, rgba(7,4,3,0.28) 14%, transparent 26%, transparent 74%, rgba(7,4,3,0.28) 86%, rgba(7,4,3,0.74) 100%)',
        }}
      />
    </div>
  );
}
