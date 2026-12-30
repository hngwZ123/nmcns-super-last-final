import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang } from '../../i18n/translations';
import {
  clamp,
  computeReelGeometry,
  easeInOutCubic,
  easeOutCubic,
  formatEdgeStamp,
  lerp,
} from '../../utils/filmReelMath';
import {
  FILM_REEL_INTERMEDIATE_PLATES,
  FilmReelCoverPlate,
  FilmReelIntermediatePlate,
  prefetchFilmReelImages,
} from '../demo/FilmReelPlates';
import { getPrebakedWordmarkGlowUrl } from './HeroScriptWordmark';

const SPROCKET_SVG_URI = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='24' viewBox='0 0 40 24'%3E%3Crect x='10' y='5' width='20' height='14' rx='3' ry='3' fill='%23070403' stroke='rgba(245,158,11,0.22)' stroke-width='0.8'/%3E%3C/svg%3E")`;

const FRAME_COUNT = 3 as const;

// Strictly <= 800ms total wall-clock transition budget (including boot frames)
const PULL_BACK_MS = 110;
const WHIP_MS = 400;
const EXIT_MS = 190;
const TOTAL_MS = PULL_BACK_MS + WHIP_MS + EXIT_MS; // 700ms

interface LiveFilmReelTransitionProps {
  lang: Lang;
  effectsEnabled: boolean;
  /** Called while overlay is opaque so real AboutView mounts underneath with zero overlap */
  onSwitchPage: () => void;
  /** Called once the overlay finishes fading out and should unmount */
  onComplete: () => void;
}

/**
 * Fast, GPU-only 35mm filmstrip transition (Cover -> real Giới Thiệu).
 * - Drops the intermediate "Giới Thiệu" title plate completely
 * - Strictly <= 800ms total duration (700ms timeline)
 * - Animates only `transform` and `opacity` (zero filters, zero large moving shadows, zero per-frame setState)
 * - Pre-decodes lightweight thumbnail images and mounts real AboutView silently underneath before fade-out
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
  const seamRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stampRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const topRailRef = useRef<HTMLDivElement | null>(null);
  const bottomRailRef = useRef<HTMLDivElement | null>(null);
  const streakAmberRef = useRef<HTMLDivElement | null>(null);
  const edgeVigRef = useRef<HTMLDivElement | null>(null);

  const onSwitchPageRef = useRef(onSwitchPage);
  const onCompleteRef = useRef(onComplete);
  onSwitchPageRef.current = onSwitchPage;
  onCompleteRef.current = onComplete;

  const [viewport] = useState<{ vw: number; vh: number }>(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1440,
    vh: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const geom = useMemo(() => computeReelGeometry(viewport.vw, viewport.vh), [viewport]);

  const baseGateScale = geom.frameW / geom.vw;
  const trackGap = Math.round(geom.frameGap / baseGateScale);
  const trackStride = geom.vw + trackGap;
  const railTrackH = Math.round(geom.railH / baseGateScale);
  const railTileW = Math.max(36, Math.round(railTrackH * 1.05));
  const totalSlots = FRAME_COUNT + 1; // [Cover, plate01, plate02, plate03] — NO About title plate
  const totalTrackW = totalSlots * geom.vw + (totalSlots - 1) * trackGap;

  const slots = useMemo(() => {
    const cover = { kind: 'cover' as const, id: 'live-cover' };
    const mids = FILM_REEL_INTERMEDIATE_PLATES.slice(0, FRAME_COUNT).map((plate, i) => ({
      kind: 'plate' as const,
      id: `live-${plate.id}-${i}`,
      plate,
    }));
    return [cover, ...mids];
  }, []);

  useEffect(() => {
    let cancelled = false;
    let bootRafId: number | null = null;
    let rafId: number | null = null;
    let switched = false;

    const reduced =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    if (reduced || !effectsEnabled) {
      onSwitchPageRef.current();
      onCompleteRef.current();
      return;
    }

    document.body.dataset.transitioning = '1';

    // Ensure wordmark aura and lightweight thumbnails are warmed & decoded
    void getPrebakedWordmarkGlowUrl();
    const decodePromise = prefetchFilmReelImages(FRAME_COUNT);

    let startTime = 0;
    let lastChromeOpacity = -1;

    const apply = (elapsedMs: number) => {
      const t = clamp(elapsedMs, 0, TOTAL_MS);

      let gateScale = baseGateScale;
      let chromeOpacity = 0;
      let railPeelPct = 0;
      let frameProgress = 0;
      let speedNorm = 0;
      let rootOpacity = 1;

      if (t <= PULL_BACK_MS) {
        const p = easeOutCubic(t / PULL_BACK_MS);
        gateScale = lerp(1, baseGateScale, p);
        chromeOpacity = p;
        railPeelPct = lerp(100, 0, p);
        frameProgress = 0;
        speedNorm = 0;
      } else if (t <= PULL_BACK_MS + WHIP_MS) {
        const u = (t - PULL_BACK_MS) / WHIP_MS;
        const s = easeInOutCubic(u);
        gateScale = baseGateScale;
        chromeOpacity = 1;
        railPeelPct = 0;
        frameProgress = s * (totalSlots - 1);
        speedNorm = Math.sin(u * Math.PI);
      } else {
        const r = easeOutCubic((t - PULL_BACK_MS - WHIP_MS) / EXIT_MS);
        // Gently expand & keep gliding forward while fading straight into real AboutView underneath
        gateScale = lerp(baseGateScale, 1.02, r);
        chromeOpacity = 1 - r;
        railPeelPct = lerp(0, 100, r);
        frameProgress = totalSlots - 1 + r * 0.16;
        speedNorm = (1 - r) * 0.25;
        rootOpacity = 1 - r;
      }

      const trackTranslateX = -frameProgress * trackStride;

      if (rootRef.current) {
        rootRef.current.style.opacity = rootOpacity.toFixed(3);
      }
      if (stageScaleRef.current) {
        stageScaleRef.current.style.transform = `translate3d(0, 0, 0) scale(${gateScale.toFixed(5)})`;
      }
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${trackTranslateX.toFixed(2)}px, 0, 0)`;
      }

      if (lastChromeOpacity < 0 || Math.abs(chromeOpacity - lastChromeOpacity) >= 0.01) {
        lastChromeOpacity = chromeOpacity;
        const railOp = chromeOpacity.toFixed(3);
        for (let i = 0; i < totalSlots; i++) {
          const seam = seamRefs.current[i];
          if (seam) seam.style.opacity = railOp;
          const stamp = stampRefs.current[i];
          if (stamp) stamp.style.opacity = railOp;
        }
      }

      const railShiftX = ((trackTranslateX % railTileW) + railTileW) % railTileW - railTileW;
      if (topRailRef.current) {
        topRailRef.current.style.opacity = chromeOpacity.toFixed(3);
        topRailRef.current.style.transform = `translate3d(${railShiftX.toFixed(2)}px, -${railPeelPct.toFixed(2)}%, 0)`;
      }
      if (bottomRailRef.current) {
        bottomRailRef.current.style.opacity = chromeOpacity.toFixed(3);
        bottomRailRef.current.style.transform = `translate3d(${railShiftX.toFixed(2)}px, ${railPeelPct.toFixed(2)}%, 0)`;
      }
      if (streakAmberRef.current) {
        streakAmberRef.current.style.opacity = (speedNorm * 0.3).toFixed(3);
      }
      if (edgeVigRef.current) {
        edgeVigRef.current.style.opacity = (chromeOpacity * 0.78).toFixed(3);
      }
    };

    // Paint frame 0 immediately while the cover plate is fully opaque
    apply(0);

    const startLoop = () => {
      if (cancelled) return;
      const tick = (now: number) => {
        if (cancelled) return;
        if (startTime === 0) {
          startTime = now;
        }
        const elapsed = Math.max(0, now - startTime);

        // Mount real AboutView silently behind the opaque overlay well before fade-out starts
        if (!switched && elapsed >= PULL_BACK_MS * 0.5) {
          switched = true;
          onSwitchPageRef.current();
        }

        apply(elapsed);

        if (elapsed >= TOTAL_MS) {
          if (!switched) {
            switched = true;
            onSwitchPageRef.current();
          }
          rafId = null;
          onCompleteRef.current();
          return;
        }
        rafId = window.requestAnimationFrame(tick);
      };

      bootRafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        rafId = window.requestAnimationFrame(tick);
      });
    };

    // Start promptly: wait briefly (max 60ms) if thumbnails are still decoding on a cold load
    const decodeCap = window.setTimeout(startLoop, 60);
    let started = false;
    const launchOnce = () => {
      if (started || cancelled) return;
      started = true;
      window.clearTimeout(decodeCap);
      startLoop();
    };
    void decodePromise.then(launchOnce);

    return () => {
      cancelled = true;
      window.clearTimeout(decodeCap);
      if (bootRafId !== null) window.cancelAnimationFrame(bootRafId);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      delete document.body.dataset.transitioning;
    };
  }, [baseGateScale, effectsEnabled, geom, railTileW, totalSlots, trackStride]);

  return (
    <div
      ref={rootRef}
      data-testid="live-film-reel-overlay"
      aria-hidden="true"
      className="no-print print:hidden fixed inset-0 z-[120] overflow-hidden bg-[#070403] text-[#FFF7ED] select-none will-change-[opacity]"
      style={{ opacity: 1, isolation: 'isolate' }}
    >
      {/* Warm obsidian backlight pool */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_54%_at_50%_50%,rgba(217,119,6,0.22)_0%,rgba(120,53,15,0.12)_42%,#090605_74%,#070403_100%)]" />

      {/* Filmstrip Projection Stage */}
      <div
        ref={stageScaleRef}
        className="absolute inset-0 origin-center will-change-transform"
        style={{ transform: 'translate3d(0,0,0) scale(1)', isolation: 'isolate' }}
      >
        {/* Top 35mm sprocket rail */}
        <div
          ref={topRailRef}
          className="pointer-events-none absolute z-30 border-y border-[#F59E0B]/25 bg-[#120b08] will-change-transform"
          style={{
            top: -railTrackH,
            left: -railTileW,
            width: geom.vw + railTileW * 3,
            height: railTrackH,
            opacity: 0,
            backgroundImage: SPROCKET_SVG_URI,
            backgroundRepeat: 'repeat-x',
            backgroundPosition: 'left center',
            backgroundSize: `${railTileW}px ${Math.round(railTrackH * 0.62)}px`,
          }}
        />

        {/* Horizontal track — all 4 compact slots pre-rasterized and kept visible (zero mid-whip hitch) */}
        <div
          ref={trackRef}
          className="absolute left-0 top-0 flex h-full items-stretch will-change-transform"
          style={{
            width: totalTrackW,
            gap: trackGap,
            transform: 'translate3d(0,0,0)',
          }}
        >
          {slots.map((slot, slotIdx) => {
            const stamp = formatEdgeStamp(slotIdx, totalSlots + 1);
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
                      effectsEnabled={false}
                      onEnter={() => {}}
                      fullBleed
                    />
                  )}
                  {slot.kind === 'plate' && (
                    <FilmReelIntermediatePlate plate={slot.plate} lang={lang} />
                  )}
                </div>

                {slotIdx < totalSlots - 1 && (
                  <div
                    ref={(el) => {
                      seamRefs.current[slotIdx] = el;
                    }}
                    className="pointer-events-none absolute top-0 z-20 h-full w-[2px]"
                    style={{
                      right: -Math.round(trackGap / 2) - 1,
                      opacity: 0,
                      background:
                        'linear-gradient(180deg, rgba(253,230,138,0.88) 0%, #F59E0B 48%, rgba(220,38,38,0.48) 100%)',
                    }}
                  />
                )}

                <span
                  ref={(el) => {
                    stampRefs.current[slotIdx] = el;
                  }}
                  className="pointer-events-none absolute right-2 z-40 font-mono text-[10px] leading-none tracking-[0.22em] text-[#FDE68A]/78"
                  style={{
                    bottom: -Math.round(railTrackH * 0.22),
                    opacity: 0,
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
            left: -railTileW,
            width: geom.vw + railTileW * 3,
            height: railTrackH,
            opacity: 0,
            backgroundImage: SPROCKET_SVG_URI,
            backgroundRepeat: 'repeat-x',
            backgroundPosition: 'left center',
            backgroundSize: `${railTileW}px ${Math.round(railTrackH * 0.62)}px`,
          }}
        />
      </div>

      {/* Subtle horizontal motion streak (opacity only) */}
      <div
        ref={streakAmberRef}
        className="pointer-events-none absolute inset-x-0 inset-y-[16%] z-40"
        style={{
          opacity: 0,
          backgroundImage:
            'repeating-linear-gradient(180deg, transparent 0px, transparent 22px, rgba(245,158,11,0.34) 23px, transparent 25px, transparent 74px, rgba(253,230,138,0.28) 75px, transparent 77px)',
        }}
      />

      {/* Flanking obsidian vignette (opacity only) */}
      <div
        ref={edgeVigRef}
        className="pointer-events-none absolute inset-0 z-40"
        style={{
          opacity: 0,
          background:
            'linear-gradient(90deg, rgba(7,4,3,0.72) 0%, rgba(7,4,3,0.24) 14%, transparent 26%, transparent 74%, rgba(7,4,3,0.24) 86%, rgba(7,4,3,0.72) 100%)',
        }}
      />
    </div>
  );
}
