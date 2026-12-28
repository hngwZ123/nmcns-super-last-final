import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Assignment, AssignmentCategory } from '../types/portfolio';
import {
  CATEGORY_LABELS,
  createNextAssignmentIndex,
  parseToolsInput,
  validateAssignmentDraft,
  type NewAssignmentDraft,
} from '../utils/portfolio';

interface AddAssignmentModalProps {
  existingAssignments: Assignment[];
  onClose: () => void;
  onAdd: (assignment: Assignment) => void;
}

const INITIAL_DRAFT: NewAssignmentDraft = {
  title: '',
  subtitle: '',
  category: 'thong-tin-tai-lieu',
  weekLabel: 'Tuần 15',
  completedDate: '12/2026',
  toolsText: '',
  objective: '',
  summary: '',
  reflection: '',
  externalUrl: '',
};

export function AddAssignmentModal({
  existingAssignments,
  onClose,
  onAdd,
}: AddAssignmentModalProps) {
  const [draft, setDraft] = useState<NewAssignmentDraft>(INITIAL_DRAFT);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateAssignmentDraft(draft);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const index = createNextAssignmentIndex(existingAssignments);
    const newAssignment: Assignment = {
      id: `bai-tap-${Date.now()}`,
      index,
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || `${CATEGORY_LABELS[draft.category]} · ${draft.weekLabel.trim()}`,
      category: draft.category,
      weekLabel: draft.weekLabel.trim(),
      completedDate: draft.completedDate.trim() || '12/2026',
      tools: parseToolsInput(draft.toolsText),
      artworkVariant: 'editorial-note',
      imageAlt: `Minh họa bài tập ${draft.title.trim()}`,
      objective: draft.objective.trim() || draft.summary.trim(),
      summary: draft.summary.trim(),
      processSteps: [
        'Xác định yêu cầu và tiêu chí đánh giá của bài tập.',
        'Thực hiện sản phẩm bằng công cụ phù hợp và kiểm tra lại kết quả.',
      ],
      deliverables: ['Bản nộp hoàn chỉnh lưu trữ trong hồ sơ học phần NMCNS.'],
      reflection:
        draft.reflection.trim() ||
        'Bài tập giúp củng cố kỹ năng số thực hành và thói quen làm việc có hệ thống.',
      externalUrl: draft.externalUrl.trim(),
    };

    onAdd(newAssignment);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/60 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-assignment-title"
        className="flex max-h-[90vh] w-full max-w-[580px] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-6 py-4">
          <h2
            id="add-assignment-title"
            className="font-display text-lg font-semibold text-[#111315]"
          >
            Thêm bài tập mới
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thêm bài tập"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-[#111315] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <div>
              <label htmlFor="asg-title" className="block text-xs font-medium text-zinc-700">
                Tiêu đề bài tập *
              </label>
              <input
                id="asg-title"
                type="text"
                value={draft.title}
                onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Ví dụ: Infographic tổng kết kỹ năng công dân số"
                aria-invalid={Boolean(errors.title)}
                className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.title && <p className="mt-1 text-xs text-rose-700">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="asg-category" className="block text-xs font-medium text-zinc-700">
                  Nhóm chủ đề
                </label>
                <select
                  id="asg-category"
                  value={draft.category}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      category: e.target.value as AssignmentCategory,
                    }))
                  }
                  className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                >
                  {(Object.keys(CATEGORY_LABELS) as AssignmentCategory[]).map((key) => (
                    <option key={key} value={key}>
                      {CATEGORY_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="asg-week" className="block text-xs font-medium text-zinc-700">
                  Tuần học *
                </label>
                <input
                  id="asg-week"
                  type="text"
                  value={draft.weekLabel}
                  onChange={(e) => setDraft((prev) => ({ ...prev, weekLabel: e.target.value }))}
                  placeholder="Tuần 15"
                  aria-invalid={Boolean(errors.weekLabel)}
                  className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                {errors.weekLabel && (
                  <p className="mt-1 text-xs text-rose-700">{errors.weekLabel}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="asg-summary" className="block text-xs font-medium text-zinc-700">
                Tóm tắt sản phẩm *
              </label>
              <textarea
                id="asg-summary"
                rows={3}
                value={draft.summary}
                onChange={(e) => setDraft((prev) => ({ ...prev, summary: e.target.value }))}
                placeholder="Mô tả ngắn gọn nội dung và kết quả chính của bài tập..."
                aria-invalid={Boolean(errors.summary)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm leading-relaxed text-[#111315] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.summary && <p className="mt-1 text-xs text-rose-700">{errors.summary}</p>}
            </div>

            <div>
              <label htmlFor="asg-tools" className="block text-xs font-medium text-zinc-700">
                Công cụ sử dụng (cách nhau bằng dấu phẩy)
              </label>
              <input
                id="asg-tools"
                type="text"
                value={draft.toolsText}
                onChange={(e) => setDraft((prev) => ({ ...prev, toolsText: e.target.value }))}
                placeholder="Canva, Google Docs, Excel"
                className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div>
              <label htmlFor="asg-reflection" className="block text-xs font-medium text-zinc-700">
                Bài học rút ra
              </label>
              <textarea
                id="asg-reflection"
                rows={2}
                value={draft.reflection}
                onChange={(e) => setDraft((prev) => ({ ...prev, reflection: e.target.value }))}
                placeholder="Điều bạn học được hoặc sẽ cải thiện ở lần sau..."
                className="mt-1 w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm leading-relaxed text-[#111315] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div>
              <label htmlFor="asg-url" className="block text-xs font-medium text-zinc-700">
                Liên kết minh chứng (Drive, GitHub, Canva)
              </label>
              <input
                id="asg-url"
                type="url"
                value={draft.externalUrl}
                onChange={(e) => setDraft((prev) => ({ ...prev, externalUrl: e.target.value }))}
                placeholder="https://..."
                aria-invalid={Boolean(errors.externalUrl)}
                className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.externalUrl && (
                <p className="mt-1 text-xs text-rose-700">{errors.externalUrl}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-zinc-200 bg-[#FAFAFA] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-[#111315] hover:bg-zinc-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Lưu bài tập
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
