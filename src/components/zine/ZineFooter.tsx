import { useState } from 'react';
import { ArrowRight, Check, Mail, MessageSquare, UserPlus } from 'lucide-react';
import { CONTACT_EMAIL, UI_TEXT, type Lang } from '../../i18n/translations';
import type { ZinePage } from '../../types/zine';
import { downloadContactVcard } from '../../utils/formatters';
import { copyTextSafely } from '../../utils/search';
import type { ToastOptions } from '../common/ToastProvider';
import { HanoiClock } from './HanoiClock';
import { OdometerDigits } from './OdometerDigits';

interface ZineFooterProps {
  lang?: Lang;
  studioName: string;
  volumeIndex: string;
  nextLabel: string;
  nextPage: ZinePage;
  accentHex: string;
  onAccentTextHex?: string;
  onNavigate: (page: ZinePage) => void;
  onOpenFeedback?: () => void;
  onNotify?: (message: string, options?: ToastOptions) => void;
}

export function ZineFooter({
  lang = 'vi',
  studioName,
  volumeIndex,
  nextLabel,
  nextPage,
  accentHex,
  onAccentTextHex = '#FFF7ED',
  onNavigate,
  onOpenFeedback,
  onNotify,
}: ZineFooterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely(CONTACT_EMAIL);
    if (ok) {
      setCopied(true);
      onNotify?.(UI_TEXT[lang].conclusion.emailCopied, { kind: 'copy' });
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <footer
      className="no-print mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#B45309]/20 px-6 py-6 dark:border-[#F59E0B]/20 sm:px-10"
      style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
    >
        <div className="flex flex-wrap items-center gap-3 text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#1C100D]/65 dark:text-[#FFF7ED]/60">
          <span className="inline-flex items-center gap-2">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accentHex }}
              aria-hidden="true"
            />
            <span className="font-mono-tabular">{studioName}</span>
            <span className="text-[#D97706] dark:text-[#F59E0B]/70">/</span>
            <OdometerDigits value={volumeIndex} className="font-mono-tabular" />
          </span>

          <span className="hidden h-3 w-px bg-[#B45309]/25 sm:inline-block dark:bg-[#F59E0B]/25" aria-hidden="true" />

          <button
            type="button"
            onClick={handleCopyEmail}
            title={UI_TEXT[lang].conclusion.copyEmail}
            className="inline-flex items-center gap-1.5 font-mono-tabular text-[10.5px] normal-case tracking-normal text-[#1C100D]/72 transition-colors hover:text-[#B45309] dark:text-[#FFF7ED]/68 dark:hover:text-[#FDE68A] cursor-pointer"
          >
            {copied ? <Check className="h-3 w-3 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" /> : <Mail className="h-3 w-3" aria-hidden="true" />}
            <span>{copied ? UI_TEXT[lang].footer.copiedShort : CONTACT_EMAIL}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadContactVcard();
              onNotify?.(lang === 'vi' ? 'Đã tải danh bạ (.vcf)' : 'Downloaded contact (.vcf)');
            }}
            className="hidden items-center gap-1 font-mono-tabular text-[10.5px] normal-case tracking-normal text-[#1C100D]/65 transition-colors hover:text-[#B45309] dark:text-[#FFF7ED]/60 dark:hover:text-[#FDE68A] sm:inline-flex cursor-pointer"
          >
            <UserPlus className="h-3 w-3" aria-hidden="true" />
            <span>.vcf</span>
          </button>

          {onOpenFeedback && (
            <button
              type="button"
              onClick={onOpenFeedback}
              className="hidden items-center gap-1 font-mono-tabular text-[10.5px] normal-case tracking-normal text-[#1C100D]/65 transition-colors hover:text-[#B45309] dark:text-[#FFF7ED]/60 dark:hover:text-[#FDE68A] sm:inline-flex cursor-pointer"
            >
              <MessageSquare className="h-3 w-3" aria-hidden="true" />
              <span>{lang === 'vi' ? 'Gửi lời nhắn' : 'Message'}</span>
            </button>
          )}

          <span className="hidden h-3 w-px bg-[#B45309]/25 md:inline-block dark:bg-[#F59E0B]/25" aria-hidden="true" />

          <HanoiClock className="text-[#1C100D]/62 dark:text-[#FDE68A]/70" />
        </div>

        <button
          type="button"
          onClick={() => onNavigate(nextPage)}
          className="cover-btn-sweep inline-flex min-h-[40px] items-center gap-2 rounded-full border border-transparent px-5 py-2 text-xs font-semibold tracking-wider uppercase transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_24px_-4px_rgba(245,158,11,0.5)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F0907]"
          style={{ backgroundColor: accentHex, color: onAccentTextHex }}
        >
          <span>{nextLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
    </footer>
  );
}

