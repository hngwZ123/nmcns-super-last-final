import { memo } from 'react';

interface OpticsBackdropLayersProps {
  effectsEnabled: boolean;
  isCover: boolean;
  perfTier: 'full' | 'eco';
  paused?: boolean;
}

/**
 * Lightweight optical chrome (full-screen gobo slats, grain, and light-leak layers
 * have been merged into static WebP backdrops: /assets/cover-backdrop-merged.webp
 * and /assets/inner-backdrop-dark.webp).
 */
export const OpticsBackdropLayers = memo(function OpticsBackdropLayers({
  isCover,
}: OpticsBackdropLayersProps) {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none"
      style={{ isolation: 'isolate', contain: 'strict' }}
    >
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
 * Retained empty component for compatibility; ghost flare & mist overlays are
 * merged into /assets/cover-backdrop-merged.webp.
 */
export const HeroOpticsOverlays = memo(function HeroOpticsOverlays(_props: {
  effectsEnabled: boolean;
  perfTier: 'full' | 'eco';
}) {
  return null;
});
