import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Trash2, X } from 'lucide-react';
import type { Assignment } from '../types/portfolio';
import { CATEGORY_LABELS, isSafeHttpUrl } from '../utils/portfolio';
import { ArtworkCanvas } from './ArtworkCanvas';

interface AssignmentModalProps {
  assignment: Assignment;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDelete: (id: string) => void;
}

export function AssignmentModal({
  assignment,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  onDelete,
}: AssignmentModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && totalCount > 1) onPrev();
      if (event.key === 'ArrowRight' && totalCount > 1) onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, onPrev, onNext, totalCount]);

  const hasExternalLink =
    Boolean(assignment.externalUrl?.trim()) && isSafeHttpUrl(assignment.externalUrl ?? '');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/70 p-4 backdrop-blur-xs md:p-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="assignment-modal-title"
        className="flex max-h-[90vh] w-full max-w-[960px] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-6 py-4">
          <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-500">
            <span className="font-mono-tabular font-medium text-[#1D4ED8]">
              {assignment.index}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{CATEGORY_LABELS[assignment.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular shrink-0">{assignment.completedDate}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp chi tiết bài tập"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-[#111315] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="h-[220px] w-full overflow-hidden border-b border-zinc-200 bg-zinc-100 sm:h-[290px]">
            <ArtworkCanvas
              variant={assignment.artworkVariant}
              imageUrl={assignment.imageUrl}
              imageAlt={assignment.imageAlt}
              index={assignment.index}
              title={assignment.title}
            />
          </div>

          <div className="px-6 py-8 md:px-10 md:py-10">
            <p className="text-xs font-medium text-zinc-500">{assignment.subtitle}</p>
            <h2
              id="assignment-modal-title"
              className="font-display mt-2 text-balance text-2xl font-semibold tracking-tight text-[#111315] md:text-3xl"
            >
              {assignment.title}
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-zinc-200 pb-6 text-xs text-zinc-600">
              <span>Công cụ sử dụng:</span>
              <span className="font-medium text-[#111315]">{assignment.tools.join(' · ')}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{assignment.weekLabel}</span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="space-y-6 md:col-span-7">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#111315]">
                    Mục tiêu học tập
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {assignment.objective}
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-base font-semibold text-[#111315]">
                    Quy trình thực hiện
                  </h3>
                  <ol className="mt-3 space-y-2.5">
                    {assignment.processSteps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-sm leading-relaxed text-zinc-600"
                      >
                        <span className="font-mono-tabular mt-0.5 text-xs font-medium text-[#1D4ED8] shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="space-y-6 md:col-span-5">
                <div className="rounded-xl border border-zinc-200 bg-[#FAFAFA] p-5">
                  <h3 className="font-display text-sm font-semibold text-[#111315]">
                    Sản phẩm đầu ra
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-600">
                    {assignment.deliverables.map((item, idx) => (
                      <li key={idx} className="border-b border-zinc-200/70 pb-2 last:border-b-0 last:pb-0">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-[#FAFAFA] p-5">
                  <h3 className="font-display text-sm font-semibold text-[#111315]">
                    Tự đánh giá & bài học rút ra
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {assignment.reflection}
                  </p>
                </div>

                {hasExternalLink && (
                  <a
                    href={assignment.externalUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF]"
                  >
                    Mở liên kết minh chứng
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-[#FAFAFA] px-6 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              disabled={totalCount <= 1}
              aria-label="Xem bài tập trước"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111315] transition-colors hover:border-zinc-400 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Trước
            </button>
            <span className="font-mono-tabular px-2 text-xs text-zinc-500">
              {currentIndex + 1} / {totalCount}
            </span>
            <button
              type="button"
              onClick={onNext}
              disabled={totalCount <= 1}
              aria-label="Xem bài tập tiếp theo"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111315] transition-colors hover:border-zinc-400 disabled:opacity-40 cursor-pointer"
            >
              Tiếp
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onDelete(assignment.id)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Xóa bài này
          </button>
        </div>
      </div>
    </div>
  );
}
