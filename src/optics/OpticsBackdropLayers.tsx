import { memo, useEffect, useState } from 'react';

interface OpticsBackdropLayersProps {
  effectsEnabled: boolean;
  isCover: boolean;
  perfTier: 'full' | 'eco';
  paused?: boolean;
}

/**
 * Generates dual-scale offscreen canvas monochrome grain tiles once per session
 * (zero SVG feTurbulence filter cost per frame).
 */
function useDualGrainDataUris(enabled: boolean) {
  const [tiles, setTiles] = useState<{ fine: string; coarse: string } | null>(null);

  useEffect(() => {
    if (!enabled || tiles || typeof document === 'undefined') return;
    const makeTile = (size: number, contrast: number) => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      if (!ctx) return '';
      const img = ctx.createImageData(size, size);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(128 + (Math.random() - 0.5) * contrast);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      return c.toDataURL('image/png');
    };
    setTiles({ fine: makeTile(64, 96), coarse: makeTile(192, 62) });
  }, [enabled, tiles]);

  return tiles;
}

/**
 * Ambient optical framing, dual-scale grain jitter, light-leak, gobo slats,
 * matte-box ultrawide rails, and auto-iris exposure veil.
 */
export const OpticsBackdropLayers = memo(function OpticsBackdropLayers({
  effectsEnabled,
  isCover,
  perfTier,
  paused = false,
}: OpticsBackdropLayersProps) {
  const animActive = effectsEnabled && perfTier === 'full' && !paused;
  const grain = useDualGrainDataUris(effectsEnabled && perfTier === 'full');

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none"
      style={{ isolation: 'isolate', contain: 'strict' }}
    >
      {/* #20 Static Gobo window-blind light-cutting silhouette */}
      <div className="optics-gobo-slats absolute inset-0" />

      {/* #22 Dual-Scale Organic Grain with steps(4) @ ~8fps jitter (pause & fade, zero remount) */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out"
        style={{ opacity: effectsEnabled && perfTier === 'full' && grain ? 1 : 0 }}
      >
        {grain && (
          <>
            <div
              className="optics-grain-jitter absolute -inset-4 opacity-[0.028]"
              style={{
                backgroundImage: `url(${grain.fine})`,
                backgroundRepeat: 'repeat',
                animationPlayState: animActive ? 'running' : 'paused',
              }}
            />
            <div
              className="absolute inset-0 opacity-[0.022]"
              style={{ backgroundImage: `url(${grain.coarse})`, backgroundRepeat: 'repeat' }}
            />
          </>
        )}
      </div>

      {/* #21 Occasional feather-soft film edge light-leak drift (pause & fade, zero remount) */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out"
        style={{ opacity: animActive ? 1 : 0 }}
      >
        <div
          className="optics-light-leak absolute inset-y-0 left-0 w-[18vw]"
          style={{
            animationPlayState: animActive ? 'running' : 'paused',
          }}
        />
      </div>

      {/* #23 Auto-iris exposure stabilization veil */}
      <div
        className="absolute inset-0 bg-[#070403] transition-opacity duration-500"
        style={{ opacity: 'var(--iris-dip, 0)' }}
      />

      {/* #02 Subtle Barrel/Pincushion framing guides & #27 sparse margin emulsion ticks (inner tabs only) */}
      {!isCover && (
        <div className="hidden min-[1280px]:block">
          <div className="optics-barrel-guide-left fixed inset-y-16 left-2 w-5" />
          <div className="optics-barrel-guide-right fixed inset-y-16 right-2 w-5" />
          <span className="fixed top-[28%] left-1.5 h-3 w-px bg-[#FDE68A]/10 opacity-50" />
          <span className="fixed top-[72%] right-1.5 h-3 w-px bg-[#FDE68A]/10 opacity-50" />
        </div>
      )}

      {/* #49 Ultrawide Matte-Box Vignette Rails (>=1920px / 21:9) */}
      {isCover && (
        <>
          <div className="hidden min-[1920px]:block fixed inset-y-0 left-0 w-[12vw] bg-[linear-gradient(90deg,rgba(7,4,3,0.88)_0%,transparent_100%)]" />
          <div className="hidden min-[1920px]:block fixed inset-y-0 right-0 w-[12vw] bg-[linear-gradient(270deg,rgba(7,4,3,0.88)_0%,transparent_100%)]" />
        </>
      )}
    </div>
  );
});

/**
 * #03 Cursor-countering multi-element ghost flare aperture polygons +
 * #48 Thermal convection mist silhouettes on Cover/Hero only.
 */
export const HeroOpticsOverlays = memo(function HeroOpticsOverlays({
  effectsEnabled,
  perfTier,
}: {
  effectsEnabled: boolean;
  perfTier: 'full' | 'eco';
}) {
  const full = perfTier === 'full';
  const playState = effectsEnabled ? 'running' : 'paused';
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none absolute inset-0 z-[14] overflow-hidden transition-opacity duration-300 ease-out"
      style={{
        isolation: 'isolate',
        contain: 'layout paint',
        opacity: effectsEnabled ? 1 : 0,
        visibility: effectsEnabled ? 'visible' : 'hidden',
      }}
    >
      {/* #03 Ghost flare aperture chain countering mouse movement (-0.18x, -0.32x, -0.50x) */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out"
        style={{ opacity: full ? 1 : 0 }}
      >
        <div
          className="absolute top-[42%] left-[44%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 opacity-[0.06]"
          style={{
            transform: 'translate3d(calc(var(--px, 0) * -18px), calc(var(--py, 0) * -14px), 0)',
            clipPath: 'polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)',
            background: 'radial-gradient(circle, rgba(253,230,138,0.85) 0%, rgba(245,158,11,0.3) 65%, transparent 100%)',
          }}
        />
        <div
          className="absolute top-[54%] left-[56%] h-14 w-14 -translate-x-1/2 -translate-y-1/2 opacity-[0.07]"
          style={{
            transform: 'translate3d(calc(var(--px, 0) * -32px), calc(var(--py, 0) * -24px), 0)',
            clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
            background: 'radial-gradient(circle, rgba(251,191,36,0.9) 0%, rgba(220,38,38,0.28) 70%, transparent 100%)',
          }}
        />
        <div
          className="absolute top-[60%] left-[63%] h-9 w-9 -translate-x-1/2 -translate-y-1/2 opacity-[0.05]"
          style={{
            transform: 'translate3d(calc(var(--px, 0) * -50px), calc(var(--py, 0) * -36px), 0)',
            clipPath: 'polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%)',
            background: 'radial-gradient(circle, rgba(255,251,235,0.8) 0%, rgba(245,158,11,0.35) 70%, transparent 100%)',
          }}
        />
      </div>

      {/* #48 Thermal convection mist ribbons drifting gently upward behind lower chains */}
      <div
        className="optics-mist-ribbon-a absolute -bottom-16 left-[4%] h-72 w-[44vw] opacity-[0.06]"
        style={{ animationPlayState: playState }}
      />
      <div
        className="optics-mist-ribbon-b absolute -bottom-20 right-[6%] h-80 w-[40vw] opacity-[0.055]"
        style={{ animationPlayState: playState }}
      />
    </div>
  );
});
