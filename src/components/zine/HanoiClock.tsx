import { useEffect, useState } from 'react';

function formatHanoiTime(): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
    return `${formatted} ICT`;
  } catch {
    return 'ICT';
  }
}

interface HanoiClockProps {
  className?: string;
}

/**
 * Tiny live clock showing current local time in Hanoi (Asia/Ho_Chi_Minh)
 * with a subtle pulsing live indicator dot.
 */
export function HanoiClock({ className = '' }: HanoiClockProps) {
  const [timeStr, setTimeStr] = useState<string>(formatHanoiTime);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeStr(formatHanoiTime());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono-tabular text-[10px] tracking-[0.14em] uppercase whitespace-nowrap ${className}`}
      title="Hanoi, Vietnam (Asia/Ho_Chi_Minh)"
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F59E0B] opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />
      </span>
      <span className="opacity-65">HANOI</span>
      <span>{timeStr}</span>
    </span>
  );
}
