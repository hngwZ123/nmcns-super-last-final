import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import type { PortfolioState, StudentProfile } from '../types/portfolio';
import {
  parsePortfolioImport,
  serializePortfolioExport,
  validateProfile,
} from '../utils/portfolio';

interface ProfileEditorDrawerProps {
  portfolio: PortfolioState;
  onClose: () => void;
  onSaveProfile: (profile: StudentProfile) => void;
  onImportPortfolio: (state: PortfolioState) => void;
  onResetAll: () => void;
}

export function ProfileEditorDrawer({
  portfolio,
  onClose,
  onSaveProfile,
  onImportPortfolio,
  onResetAll,
}: ProfileEditorDrawerProps) {
  const [draft, setDraft] = useState<StudentProfile>(portfolio.profile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const updateField = <K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setStatusMessage('');
  };

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateProfile(draft);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;
    onSaveProfile({
      ...draft,
      fullName: draft.fullName.trim(),
      studentId: draft.studentId.trim(),
      school: draft.school.trim(),
      faculty: draft.faculty.trim(),
      cohort: draft.cohort.trim(),
      email: draft.email.trim(),
      githubUrl: draft.githubUrl.trim(),
    });
    onClose();
  };

  const handleExport = () => {
    const json = serializePortfolioExport(portfolio);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `portfolio-nmcns-${draft.studentId.trim() || 'vnu'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage('Đã tải tệp sao lưu JSON về máy.');
  };

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? parsePortfolioImport(reader.result) : null;
      if (!result) {
        setStatusMessage('Tệp JSON không hợp lệ.');
        return;
      }
      onImportPortfolio(result);
      setDraft(result.profile);
      setStatusMessage('Đã khôi phục dữ liệu từ tệp JSON.');
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111315]/50 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-editor-title"
        className="flex h-full w-full max-w-[480px] flex-col border-l border-zinc-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-6 py-4">
          <div>
            <h2
              id="profile-editor-title"
              className="font-display text-lg font-semibold text-[#111315]"
            >
              Chỉnh sửa hồ sơ cá nhân
            </h2>
            <p className="text-xs text-zinc-500">
              Thay đổi được tự động lưu trên trình duyệt của bạn.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng chỉnh sửa hồ sơ"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-[#111315] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} noValidate className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ed-name" className="block text-xs font-medium text-zinc-700">
                  Họ và tên
                </label>
                <input
                  id="ed-name"
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                {errors.fullName && <p className="mt-1 text-xs text-rose-700">{errors.fullName}</p>}
              </div>
              <div>
                <label htmlFor="ed-mssv" className="block text-xs font-medium text-zinc-700">
                  Mã số sinh viên
                </label>
                <input
                  id="ed-mssv"
                  type="text"
                  value={draft.studentId}
                  onChange={(e) => updateField('studentId', e.target.value)}
                  className="mt-1 font-mono-tabular min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                {errors.studentId && (
                  <p className="mt-1 text-xs text-rose-700">{errors.studentId}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="ed-school" className="block text-xs font-medium text-zinc-700">
                Trường / Đơn vị thuộc ĐHQGHN
              </label>
              <input
                id="ed-school"
                type="text"
                value={draft.school}
                onChange={(e) => updateField('school', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
              {errors.school && <p className="mt-1 text-xs text-rose-700">{errors.school}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ed-faculty" className="block text-xs font-medium text-zinc-700">
                  Khoa
                </label>
                <input
                  id="ed-faculty"
                  type="text"
                  value={draft.faculty}
                  onChange={(e) => updateField('faculty', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
              </div>
              <div>
                <label htmlFor="ed-cohort" className="block text-xs font-medium text-zinc-700">
                  Khóa / Lớp
                </label>
                <input
                  id="ed-cohort"
                  type="text"
                  value={draft.cohort}
                  onChange={(e) => updateField('cohort', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ed-headline" className="block text-xs font-medium text-zinc-700">
                Tiêu đề trang chính
              </label>
              <input
                id="ed-headline"
                type="text"
                value={draft.headline}
                onChange={(e) => updateField('headline', e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div>
              <label htmlFor="ed-bio" className="block text-xs font-medium text-zinc-700">
                Giới thiệu ngắn
              </label>
              <textarea
                id="ed-bio"
                rows={3}
                value={draft.bio}
                onChange={(e) => updateField('bio', e.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm leading-relaxed text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div>
              <label htmlFor="ed-goal" className="block text-xs font-medium text-zinc-700">
                Mục tiêu học tập
              </label>
              <textarea
                id="ed-goal"
                rows={2}
                value={draft.goal}
                onChange={(e) => updateField('goal', e.target.value)}
                className="mt-1 w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 py-2 text-sm leading-relaxed text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ed-email" className="block text-xs font-medium text-zinc-700">
                  Email liên hệ
                </label>
                <input
                  id="ed-email"
                  type="email"
                  value={draft.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-700">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="ed-github" className="block text-xs font-medium text-zinc-700">
                  Liên kết GitHub
                </label>
                <input
                  id="ed-github"
                  type="url"
                  value={draft.githubUrl}
                  onChange={(e) => updateField('githubUrl', e.target.value)}
                  placeholder="https://github.com/..."
                  className="mt-1 min-h-[42px] w-full rounded-md border border-zinc-300 bg-[#FAFAFA] px-3 text-sm text-[#111315] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                {errors.githubUrl && (
                  <p className="mt-1 text-xs text-rose-700">{errors.githubUrl}</p>
                )}
              </div>
            </div>

            <div className="border-t border-zinc-200 pt-4">
              <p className="text-xs font-medium text-zinc-700">Sao lưu & khôi phục dữ liệu</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111315] hover:border-zinc-400 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Xuất JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-[#111315] hover:border-zinc-400 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Nhập JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    onClose();
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-[#111315] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Đặt lại mẫu
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>
              {statusMessage && (
                <p role="status" className="mt-2 text-xs text-[#1D4ED8]">
                  {statusMessage}
                </p>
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
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
