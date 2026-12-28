import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import type { ZineProfile, ZineState } from '../../types/zine';
import { parseZineState, serializeZineState, validateZineProfile } from '../../utils/zine';

interface ZineEditorModalProps {
  state: ZineState;
  onClose: () => void;
  onSaveProfile: (profile: ZineProfile) => void;
  onImportState: (state: ZineState) => void;
  onReset: () => void;
}

export function ZineEditorModal({
  state,
  onClose,
  onSaveProfile,
  onImportState,
  onReset,
}: ZineEditorModalProps) {
  const [draft, setDraft] = useState<ZineProfile>(state.profile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateZineProfile(draft);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSaveProfile({
      ...draft,
      studioName: draft.studioName.trim() || 'Portfolio cá nhân',
      fullName: draft.fullName.trim(),
      studentId: draft.studentId.trim(),
      major: draft.major.trim(),
      school: draft.school.trim(),
      courseName: draft.courseName.trim(),
    });
    onClose();
  };

  const handleExport = () => {
    const blob = new Blob([serializeZineState(state)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skylane-26-${draft.studentId || 'vnu'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setNotice('Đã tải tệp sao lưu JSON về máy.');
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = typeof reader.result === 'string' ? parseZineState(reader.result) : null;
      if (!parsed) {
        setNotice('Tệp JSON không đúng định dạng.');
        return;
      }
      onImportState(parsed);
      setDraft(parsed.profile);
      setNotice('Đã khôi phục toàn bộ dữ liệu từ JSON.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#070403]/72 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="zine-editor-title"
        className="flex h-full w-full max-w-[460px] flex-col border-l border-[#B45309]/25 bg-[#FFFAF4] shadow-2xl dark:border-[#F59E0B]/25 dark:bg-[#120907]"
      >
        <div className="flex items-center justify-between border-b border-[#B45309]/18 px-6 py-4 dark:border-[#F59E0B]/18">
          <div>
            <h2 id="zine-editor-title" className="font-serif-accent text-xl font-bold tracking-tight text-[#1C100D] dark:text-[#FFF7ED]">
              Chỉnh sửa hồ sơ
            </h2>
            <p className="text-xs text-[#1C100D]/60 dark:text-[#FFF7ED]/55">Thay thông tin thật của bạn để nộp bài NMCNS.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng chỉnh sửa"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1C100D] hover:bg-[#FEF3C7] dark:text-[#FFF7ED] dark:hover:bg-[#F59E0B]/15 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="z-studio" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                  Tên zine / góc nhỏ
                </label>
                <input
                  id="z-studio"
                  type="text"
                  value={draft.studioName}
                  onChange={(e) => setDraft((p) => ({ ...p, studioName: e.target.value }))}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-zinc-300 bg-white px-3 focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
                />
              </div>
              <div>
                <label htmlFor="z-issue" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                  Số ấn phẩm (con dấu)
                </label>
                <input
                  id="z-issue"
                  type="text"
                  value={draft.issueNumber}
                  onChange={(e) => setDraft((p) => ({ ...p, issueNumber: e.target.value }))}
                  className="mt-1 font-mono-tabular min-h-[40px] w-full rounded-lg border border-zinc-300 bg-white px-3 focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="z-name" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                  Họ và tên *
                </label>
                <input
                  id="z-name"
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))}
                  className="mt-1 min-h-[40px] w-full rounded-lg border border-zinc-300 bg-white px-3 focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
                />
                {errors.fullName && <p className="mt-1 text-xs text-[#E11D2E]">{errors.fullName}</p>}
              </div>
              <div>
                <label htmlFor="z-mssv" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                  Mã số sinh viên *
                </label>
                <input
                  id="z-mssv"
                  type="text"
                  value={draft.studentId}
                  onChange={(e) => setDraft((p) => ({ ...p, studentId: e.target.value }))}
                  className="mt-1 font-mono-tabular min-h-[40px] w-full rounded-lg border border-zinc-300 bg-white px-3 focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
                />
                {errors.studentId && <p className="mt-1 text-xs text-[#E11D2E]">{errors.studentId}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="z-major" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                Ngành học
              </label>
              <input
                id="z-major"
                type="text"
                value={draft.major}
                onChange={(e) => setDraft((p) => ({ ...p, major: e.target.value }))}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-zinc-300 bg-white px-3 focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label htmlFor="z-school" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                Trường *
              </label>
              <input
                id="z-school"
                type="text"
                value={draft.school}
                onChange={(e) => setDraft((p) => ({ ...p, school: e.target.value }))}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-zinc-300 bg-white px-3 focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
              />
              {errors.school && <p className="mt-1 text-xs text-[#E11D2E]">{errors.school}</p>}
            </div>

            <div>
              <label htmlFor="z-course" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                Học phần *
              </label>
              <input
                id="z-course"
                type="text"
                value={draft.courseName}
                onChange={(e) => setDraft((p) => ({ ...p, courseName: e.target.value }))}
                className="mt-1 min-h-[40px] w-full rounded-lg border border-zinc-300 bg-white px-3 focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label htmlFor="z-bio1" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                Đoạn giới thiệu 1
              </label>
              <textarea
                id="z-bio1"
                rows={3}
                value={draft.bioPara1}
                onChange={(e) => setDraft((p) => ({ ...p, bioPara1: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 leading-relaxed focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label htmlFor="z-bio2" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                Đoạn giới thiệu 2
              </label>
              <textarea
                id="z-bio2"
                rows={2}
                value={draft.bioPara2}
                onChange={(e) => setDraft((p) => ({ ...p, bioPara2: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 leading-relaxed focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label htmlFor="z-sticky" className="block text-xs font-medium text-zinc-700 dark:text-white/80">
                Ghi chú xanh bên lề
              </label>
              <textarea
                id="z-sticky"
                rows={2}
                value={draft.stickyNoteQuote}
                onChange={(e) => setDraft((p) => ({ ...p, stickyNoteQuote: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 leading-relaxed focus:border-[#0284C7] focus:outline-none dark:border-white/20 dark:bg-[#070B12] dark:text-white dark:focus:border-[#38BDF8]"
              />
            </div>

            <div className="border-t border-zinc-200 pt-4 dark:border-white/15">
              <p className="text-xs font-medium text-zinc-700 dark:text-white/80">Sao lưu dữ liệu</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 text-xs font-medium text-[#0B0F17] hover:border-[#0B0F17] dark:border-white/20 dark:bg-[#151E2E] dark:text-white dark:hover:border-[#38BDF8] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" /> Xuất JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 text-xs font-medium text-[#0B0F17] hover:border-[#0B0F17] dark:border-white/20 dark:bg-[#151E2E] dark:text-white dark:hover:border-[#38BDF8] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" /> Nhập JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    onClose();
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-white/15 dark:text-white/70 dark:hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Đặt lại mẫu
                </button>
                <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
              </div>
              {notice && <p role="status" className="mt-2 text-xs font-medium text-[#0284C7] dark:text-[#38BDF8]">{notice}</p>}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#B45309]/18 bg-[#FFFAF4] px-6 py-4 dark:border-[#F59E0B]/18 dark:bg-[#0E0706]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-full border border-[#B45309]/25 px-5 text-xs font-semibold text-[#1C100D] hover:bg-[#FEF3C7] dark:border-[#F59E0B]/25 dark:text-[#FFF7ED] dark:hover:bg-[#F59E0B]/15 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-full bg-gradient-to-r from-[#991B1B] to-[#D97706] px-6 text-xs font-semibold text-[#FFF7ED] hover:brightness-110 cursor-pointer"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
