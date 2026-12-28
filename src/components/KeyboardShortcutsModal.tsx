import React, { useEffect, useRef } from 'react';
import { Keyboard, X } from 'lucide-react';

export interface ShortcutItem {
  keys: string[];
  labelVi: string;
  labelEn: string;
  sequence?: boolean;
}

export interface ShortcutGroup {
  titleVi: string;
  titleEn: string;
  items: ShortcutItem[];
}

interface KeyboardShortcutsModalProps {
  open: boolean;
  lang: 'vi' | 'en';
  onClose: () => void;
}

const SYSTEM_GROUP: ShortcutGroup = {
  titleVi: 'Hệ thống',
  titleEn: 'System',
  items: [
    { keys: ['?'], labelVi: 'Bật / tắt bảng phím tắt', labelEn: 'Toggle shortcuts modal' },
    { keys: ['Esc'], labelVi: 'Đóng hộp thoại, menu hoặc lớp phủ đang mở', labelEn: 'Close open modal, drawer, or overlay' },
    { keys: ['L'], labelVi: 'Đổi nhanh ngôn ngữ VI | EN', labelEn: 'Toggle language VI | EN' },
    { keys: ['T'], labelVi: 'Cuộn mượt lên đầu trang', labelEn: 'Scroll smoothly to top' },
    { keys: ['B'], labelVi: 'Cuộn xuống cuối trang (Kết luận / Footer)', labelEn: 'Scroll to bottom (Footer / Conclusion)' },
    { keys: ['Ctrl', 'K'], labelVi: 'Mở bảng lệnh nhanh', labelEn: 'Open Command Palette' },
    { keys: ['Alt', 'P'], labelVi: 'Mở / thoát Bản đồ 3D lái xe (Easter Egg)', labelEn: 'Toggle hidden 3D Driving Portfolio' },
  ],
};

const NAV_FIRE_GROUP: ShortcutGroup = {
  titleVi: 'Điều hướng nhanh',
  titleEn: 'Quick Navigation',
  items: [
    { keys: ['G', 'H'], sequence: true, labelVi: 'Về trang bìa / Hero', labelEn: 'Go to Cover / Hero' },
    { keys: ['G', 'A'], sequence: true, labelVi: 'Mục Giới thiệu', labelEn: 'Go to About' },
    { keys: ['G', 'P'], sequence: true, labelVi: 'Khu Dự án / Tuần 01–07', labelEn: 'Go to Projects / Weeks 01–07' },
    { keys: ['G', 'K'], sequence: true, labelVi: 'Trang Kết luận', labelEn: 'Go to Conclusion' },
    { keys: ['G', 'F'], sequence: true, labelVi: 'Kho tệp PDF gốc', labelEn: 'Go to PDF Files Archive' },
    { keys: ['1–7'], labelVi: 'Mở trực tiếp báo cáo Tuần 01 đến Tuần 07', labelEn: 'Open Week 01 to 07 directly' },
  ],
};

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  open,
  lang,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const groups = [SYSTEM_GROUP, NAV_FIRE_GROUP];

  return (
    <div
      className="no-print fixed inset-0 z-[190] flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm transition-opacity duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="keyboard-shortcuts-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="relative flex w-full max-w-2xl max-h-[86dvh] flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/45 bg-[#120A07] text-[#FFF7ED] shadow-[0_28px_80px_rgba(0,0,0,0.62)] transition-transform duration-200"
      >
        <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#FFF7ED]/10 bg-[#120A07] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2.5">
            <Keyboard className="h-5 w-5 text-[#FBBF24]" aria-hidden="true" />
            <div>
              <h2 id="keyboard-shortcuts-title" className="text-base font-bold tracking-tight sm:text-lg">
                {lang === 'vi' ? 'Bảng phím tắt toàn cục' : 'Global Keyboard Shortcuts'}
              </h2>
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FFF7ED]/68">
                {lang === 'vi' ? 'NHẤN ? ĐỂ BẬT/TẮT' : 'PRESS ? TO TOGGLE'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'vi' ? 'Đóng bảng phím tắt' : 'Close shortcuts modal'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#F59E0B] text-[#0A0504] transition-colors hover:bg-[#FBBF24]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="space-y-6">
          {groups.map((group) => (
            <section key={group.titleEn} className="space-y-2.5">
              <h3 className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#FBBF24]">
                {lang === 'vi' ? group.titleVi : group.titleEn}
              </h3>
              <div className="divide-y divide-[#FFF7ED]/10 rounded-xl border border-[#FFF7ED]/10 bg-[#190D09]">
                {group.items.map((item) => (
                  <div
                    key={item.labelEn}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs sm:text-[13px]"
                  >
                    <span className="leading-snug">
                      {lang === 'vi' ? item.labelVi : item.labelEn}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1">
                      {item.keys.map((k, idx) => (
                        <React.Fragment key={`${k}-${idx}`}>
                          {idx > 0 && (
                            <span className="font-sans text-[10.5px] font-medium text-[#FFF7ED]/68">
                              {item.sequence ? (lang === 'vi' ? 'rồi' : 'then') : '+'}
                            </span>
                          )}
                          <kbd className="inline-flex min-w-[26px] items-center justify-center rounded-md border border-[#F59E0B]/45 bg-[#2A160E] px-2 py-0.5 font-mono text-[10.5px] font-bold tabular-nums text-[#FDE68A] shadow-sm">
                            {k}
                          </kbd>
                        </React.Fragment>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#FFF7ED]/10 pt-4 font-sans text-[11.5px] text-[#FFF7ED]/68">
          <span>{lang === 'vi' ? 'Tự động bỏ qua khi đang gõ trong ô nhập liệu.' : 'Automatically disabled while typing in inputs.'}</span>
          <span className="font-mono font-semibold">ESC</span>
        </div>
        </div>
      </div>
    </div>
  );
};
