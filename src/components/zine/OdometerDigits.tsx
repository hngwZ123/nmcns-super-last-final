import { memo } from 'react';

interface OdometerDigitsProps {
  value: number | string;
  minDigits?: number;
  className?: string;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Mechanical vintage camera frame-counter odometer (#16) using GPU-only translate3d
 * vertical drum strips for numeric metadata counters.
 */
export const OdometerDigits = memo(function OdometerDigits({
  value,
  minDigits = 0,
  className = '',
}: OdometerDigitsProps) {
  const raw = String(value);
  const padded = minDigits > 0 && /^\d+$/.test(raw) ? raw.padStart(minDigits, '0') : raw;

  return (
    <span
      className={`inline-flex items-baseline font-mono-tabular tabular-nums ${className}`}
      aria-label={padded}
    >
      {padded.split('').map((ch, idx) => {
        if (!/\d/.test(ch)) {
          return (
            <span key={`s-${idx}`} aria-hidden="true">
              {ch}
            </span>
          );
        }
        const digit = Number(ch);
        return (
          <span
            key={`d-${idx}`}
            aria-hidden="true"
            className="relative inline-block h-[1.15em] overflow-hidden align-bottom leading-[1.15em]"
          >
            <span
              className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: `translate3d(0, ${-digit * 10}%, 0)` }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1.15em] leading-[1.15em]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
});
