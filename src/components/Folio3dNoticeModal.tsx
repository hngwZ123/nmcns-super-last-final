import React, { useEffect } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';

interface Folio3dNoticeModalProps {
  open: boolean;
  lang?: 'vi' | 'en';
  onConfirm: () => void;
  onCancel: () => void;
}

export const Folio3dNoticeModal: React.FC<Folio3dNoticeModalProps> = ({
  open,
  lang = 'vi',
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const prevBody = document.body.style.overflow;
    const prevDoc = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevDoc;
    };
  }, [open, onCancel]);

  if (!open) return null;

  const isEn = lang === 'en';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="folio3d-notice-title"
      data-testid="folio3d-notice-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      className="no-print fixed inset-0 z-[215] flex items-center justify-center bg-[#070403]/82 p-4 backdrop-blur-sm sm:p-6"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#F59E0B]/40 bg-[#140A08] text-[#FFF7ED] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F59E0B]/20 px-5 py-4 sm:px-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F59E0B]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isEn ? 'A quick note before entering' : 'Lưu ý nhỏ trước khi mở'}
            </p>
            <h2
              id="folio3d-notice-title"
              className="mt-1 text-lg font-bold leading-snug text-[#FFF7ED] sm:text-xl"
            >
              {isEn
                ? 'A thank-you note to the lecturers'
                : 'Lời nhắn gửi tới quý thầy cô'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={isEn ? 'Close notice' : 'Đóng lưu ý'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#FFF7ED]/20 text-[#FFF7ED]/80 transition-colors hover:border-[#F59E0B] hover:text-[#FDE68A] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-3.5 px-5 py-5 text-sm leading-relaxed text-[#FFF7ED]/88 sm:px-6">
          {isEn ? (
            <>
              <p>
                First of all, thank you sincerely for taking the time to review my portfolio.
              </p>
              <p>
                The 3D interactive version you are about to open is an{' '}
                <span className="font-semibold text-[#FDE68A]">
                  experimental side portfolio
                </span>{' '}
                and is{' '}
                <span className="font-semibold text-[#FDE68A]">
                  not part of the main graded submission
                </span>
                .
              </p>
              <p>
                I kindly hope you enjoy it purely for entertainment rather than using it to
                evaluate the overall assignment. All official work is presented in full in
                the primary portfolio.
              </p>
            </>
          ) : (
            <>
              <p>
                Trước hết, em xin gửi lời cảm ơn chân thành đến quý thầy cô đã dành thời gian
                xem qua portfolio của em.
              </p>
              <p>
                Phần bản đồ 3D sắp mở là một{' '}
                <span className="font-semibold text-[#FDE68A]">
                  portfolio phụ mang tính thử nghiệm
                </span>
                ,{' '}
                <span className="font-semibold text-[#FDE68A]">
                  không tính vào phần nội dung chấm bài chính
                </span>{' '}
                của học phần.
              </p>
              <p>
                Em rất mong quý thầy cô xem phần này với mục đích{' '}
                <span className="font-semibold text-[#FDE68A]">giải trí, thư giãn</span>{' '}
                thay vì nhìn vào đó để đánh giá tổng thể cả bài nộp. Toàn bộ nội dung chính
                thức đều đã được trình bày đầy đủ ở portfolio chính ạ.
              </p>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#FFF7ED]/10 bg-[#1B0E0A]/75 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onCancel}
            data-testid="folio3d-notice-cancel-btn"
            className="rounded-full border border-[#FFF7ED]/25 bg-transparent px-4 py-2 text-xs font-semibold text-[#FFF7ED]/85 transition-colors hover:border-[#F59E0B]/70 hover:text-[#FFF7ED] cursor-pointer"
          >
            {isEn ? 'Back to main portfolio' : 'Quay lại bài chính'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid="folio3d-notice-confirm-btn"
            autoFocus
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B] px-5 py-2 text-xs font-bold text-[#120907] shadow-[0_6px_22px_rgba(245,158,11,0.3)] transition-colors hover:bg-[#FBBF24] cursor-pointer"
          >
            {isEn ? 'Enter 3D map' : 'Đã hiểu · Vào bản đồ 3D'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
