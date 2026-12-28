import { memo } from 'react';

interface SprocketMarginsProps {
  visible: boolean;
}

/**
 * 35mm sprocket margin exposure marks (#04).
 * Rendered exclusively on inner editorial tabs at ultra-wide screens (>=1440px).
 * Hidden on Cover (#trang-bia), #demo-wordmark, small screens, and @media print.
 */
export const SprocketMargins = memo(function SprocketMargins({ visible }: SprocketMarginsProps) {
  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="sprocket-margins"
      className="no-print pointer-events-none fixed inset-0 z-[2] hidden select-none min-[1440px]:block"
    >
      <div className="fixed top-1/2 left-4 flex -translate-y-1/2 flex-col items-center gap-12 opacity-[0.18] font-mono-tabular text-[9px] tracking-[0.26em] text-[#B45309] dark:text-[#FDE68A]">
        <span className="[writing-mode:vertical-rl] rotate-180">KODAK · 01A</span>
        <span className="h-8 w-px bg-current opacity-50" />
        <span className="[writing-mode:vertical-rl] rotate-180">FRAME 02A</span>
        <span className="h-8 w-px bg-current opacity-50" />
        <span className="[writing-mode:vertical-rl] rotate-180">SAFETY 400</span>
      </div>

      <div className="fixed top-1/2 right-4 flex -translate-y-1/2 flex-col items-center gap-12 opacity-[0.18] font-mono-tabular text-[9px] tracking-[0.26em] text-[#B45309] dark:text-[#FDE68A]">
        <span className="[writing-mode:vertical-rl]">ULIS · 26042489</span>
        <span className="h-8 w-px bg-current opacity-50" />
        <span className="[writing-mode:vertical-rl]">QH2026</span>
        <span className="h-8 w-px bg-current opacity-50" />
        <span className="[writing-mode:vertical-rl]">NMCNS · AI</span>
      </div>
    </div>
  );
});
