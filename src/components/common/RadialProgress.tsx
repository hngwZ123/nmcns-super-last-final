import { memo } from 'react';

interface RadialProgressProps {
  /** 0 to 100 */
  percent: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/**
 * Compact inline circular SVG progress indicator (#31) for .zip packaging & print prep.
 */
export const RadialProgress = memo(function RadialProgress({
  percent,
  size = 16,
  strokeWidth = 2.2,
  className = '',
}: RadialProgressProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - clamped / 100);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`-rotate-90 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 140ms ease-out' }}
      />
    </svg>
  );
});
