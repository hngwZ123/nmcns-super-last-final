import { memo, useState } from 'react';
import { SignatureSvg } from './SignatureSvg';

interface CoverSignatureBadgeProps {
  fullName: string;
  effectsEnabled: boolean;
  onSignatureComplete?: () => void;
}

/**
 * Isolated bottom-left name -> handwritten signature hover/focus badge.
 * Keeps hover/focus/replay state local so interacting with it never re-renders CoverView.
 */
export const CoverSignatureBadge = memo(function CoverSignatureBadge({
  fullName,
  effectsEnabled,
  onSignatureComplete,
}: CoverSignatureBadgeProps) {
  const [sigHovered, setSigHovered] = useState(false);
  const [sigFocusVisible, setSigFocusVisible] = useState(false);
  const [sigPlayKey, setSigPlayKey] = useState(0);
  const sigActive = sigHovered || sigFocusVisible;

  return (
    <div
      tabIndex={0}
      onMouseEnter={() => {
        if (!sigActive) setSigPlayKey((k) => k + 1);
        setSigHovered(true);
      }}
      onMouseLeave={() => setSigHovered(false)}
      onFocus={(e) => {
        let isFocusVisible = false;
        try {
          isFocusVisible = e.currentTarget.matches(':focus-visible');
        } catch {
          isFocusVisible = false;
        }
        if (isFocusVisible) {
          if (!sigActive) setSigPlayKey((k) => k + 1);
          setSigFocusVisible(true);
        }
      }}
      onBlur={() => setSigFocusVisible(false)}
      className="relative inline-flex cursor-pointer items-center overflow-visible outline-none focus-visible:ring-1 focus-visible:ring-[#F59E0B]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#0b0705]"
    >
      <span
        className={`font-serif-accent text-xl font-bold leading-tight tracking-tight text-[#FFF7ED] transition-[opacity,transform] duration-[260ms] ease-out sm:text-2xl ${
          sigActive ? 'translate-y-[-2px] opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        {fullName}
      </span>
      <span
        aria-hidden={!sigActive}
        className={`pointer-events-none absolute left-[-4px] top-[52%] z-10 flex h-[120%] w-auto max-w-none -translate-y-1/2 items-center overflow-visible transition-opacity duration-[280ms] ease-out ${
          sigActive ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {sigPlayKey > 0 && (
          <SignatureSvg
            key={sigPlayKey}
            variant="gold"
            showReplay={false}
            immediate
            effectsEnabled={effectsEnabled}
            startDelayMs={0}
            intensity="hero"
            svgClassName="h-[30px] w-auto max-w-none sm:h-[36px]"
            onComplete={sigActive ? onSignatureComplete : undefined}
          />
        )}
      </span>
    </div>
  );
});
