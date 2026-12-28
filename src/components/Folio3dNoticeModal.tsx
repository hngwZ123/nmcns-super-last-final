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
                ? 'About this 3D experience'
                : 'Giới thiệu về bản đồ 3D'}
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
                Thank you for taking the time to explore this portfolio.
              </p>
              <p>
                The 3D interactive map you are about to open is a{' '}
                <span className="font-semibold text-[#FDE68A]">
                  supplementary side portfolio
                </span>{' '}
                created to offer a{' '}
                <span className="font-semibold text-[#FDE68A]">
                  multi-sensory, interactive experience
                </span>{' '}
                alongside the main site.
              </p>
              <p>
                Please note that the information shown inside{' '}
                <span className="font-semibold text-[#FDE68A]">
                  does not cover all content from the primary portfolio
                </span>
                . For complete details, written reflections, and full evidence files, please
                refer back to the main portfolio.
              </p>
            </>
          ) : (
            <>
              <p>
                Cảm ơn bạn và quý thầy cô đã dành thời gian khám phá portfolio này.
              </p>
              <p>
                Phần bản đồ 3D sắp mở là một{' '}
                <span className="font-semibold text-[#FDE68A]">
                  portfolio phụ
                </span>{' '}
                được xây dựng với mục tiêu{' '}
                <span className="font-semibold text-[#FDE68A]">
                  tạo ra đa trải nghiệm tương tác
                </span>{' '}
                mới mẻ và trực quan hơn cho người sử dụng.
              </p>
              <p>
                Những thông tin hiển thị trong không gian 3D này{' '}
                <span className="font-semibold text-[#FDE68A]">
                  không bao gồm toàn bộ nội dung của portfolio chính
                </span>
                . Để xem đầy đủ chi tiết, bài viết và toàn bộ minh chứng hoàn chỉnh, vui lòng
                quay lại xem tại portfolio chính.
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
