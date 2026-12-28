import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import type { Lang } from '../../i18n/translations';

/**
 * Subscribe cleanly to browser online / offline events (#41).
 */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return online;
}

/** Calm non-blocking offline pill (#41). */
export function OfflineBanner({ lang, online }: { lang: Lang; online: boolean }) {
  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-banner"
      className="no-print fixed left-1/2 z-[165] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#F59E0B]/45 bg-[#160C09]/96 px-4 py-2 text-[11px] font-medium text-[#FDE68A] shadow-2xl whitespace-nowrap"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
      <span>
        {lang === 'vi'
          ? 'Đang xem bản lưu tạm — tải PDF cần kết nối mạng'
          : 'Viewing cached copy — internet required to download PDFs'}
      </span>
    </div>
  );
}
