import { RefreshCw, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import type { Lang } from '../../i18n/translations';

interface PwaUpdatePromptProps {
  lang: Lang;
}

/**
 * Non-blocking PWA update notification pill (#42, registerType: 'prompt').
 * Never forces an unexpected reload mid-reading.
 */
export function PwaUpdatePrompt({ lang }: PwaUpdatePromptProps) {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(err) {
      if (import.meta.env.DEV) {
        console.warn('[PWA] Registration skipped:', err);
      }
    },
  });

  if (!needRefresh) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="pwa-update-prompt"
      className="no-print fixed left-5 z-[166] flex items-center gap-2.5 rounded-full border border-[#F59E0B]/50 bg-[#140A08]/96 px-4 py-2 text-[11px] font-medium text-[#FDE68A] shadow-2xl"
      style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
    >
      <RefreshCw className="h-3.5 w-3.5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
      <span>
        {lang === 'vi' ? 'Đã có phiên bản mới của Portfolio.' : 'A new version is ready.'}
      </span>
      <button
        type="button"
        onClick={() => void updateServiceWorker(true)}
        className="rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[10px] font-bold text-[#070403] hover:brightness-110 cursor-pointer"
      >
        {lang === 'vi' ? 'Cập nhật' : 'Reload'}
      </button>
      <button
        type="button"
        onClick={() => setNeedRefresh(false)}
        aria-label={lang === 'vi' ? 'Đóng' : 'Dismiss'}
        className="text-[#FFF7ED]/55 hover:text-[#FFF7ED] cursor-pointer"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
