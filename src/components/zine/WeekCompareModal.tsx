import { useEffect, useState } from 'react';
import { ArrowLeftRight, X } from 'lucide-react';
import { WEEK_META, type Lang } from '../../i18n/translations';
import type { ZineProject } from '../../types/zine';
import { ASSIGNMENT_DATES, formatLocaleDate, formatWeekLabel } from '../../utils/formatters';
import { PDF_PAGE_COUNTS } from './FilesView';

interface WeekCompareModalProps {
  open: boolean;
  projects: ZineProject[];
  lang: Lang;
  onClose: () => void;
  onOpenProject: (id: string) => void;
}

/**
 * Side-by-side 2-week comparison modal (#18).
 */
export function WeekCompareModal({
  open,
  projects,
  lang,
  onClose,
  onOpenProject,
}: WeekCompareModalProps) {
  const [leftId, setLeftId] = useState(projects[0]?.id ?? '');
  const [rightId, setRightId] = useState(projects[2]?.id ?? projects[1]?.id ?? '');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const left = projects.find((p) => p.id === leftId) ?? projects[0];
  const right = projects.find((p) => p.id === rightId) ?? projects[1] ?? projects[0];
  if (!left || !right) return null;

  const getFields = (p: ZineProject) => {
    const meta = WEEK_META.find((m) => m.id === p.id);
    const iso = ASSIGNMENT_DATES[p.id] ?? '2026-11-01';
    return {
      title: lang === 'en' && meta ? meta.enTitle : p.title,
      objective: lang === 'en' && meta ? meta.enTask : p.taskDescription,
      tools: (lang === 'en' && meta ? meta.roadmapTags.en : p.keywords).join(' · '),
      coreSkill: lang === 'en' && meta ? meta.enCategoryLabel : p.categoryLabel,
      outcome: lang === 'en' && meta ? meta.enResult : p.resultNote,
      challenge: lang === 'en' && meta ? meta.enObstacle : p.obstacleNote,
      solution: lang === 'en' && meta ? meta.enHandling : p.handlingNote,
      date: formatLocaleDate(iso, lang),
      pages: `${PDF_PAGE_COUNTS[p.id] ?? 8} ${lang === 'vi' ? 'trang' : 'pages'}`,
    };
  };

  const lf = getFields(left);
  const rf = getFields(right);

  const rows: Array<{ label: string; l: string; r: string }> = [
    { label: lang === 'vi' ? 'Chủ đề' : 'Title', l: lf.title, r: rf.title },
    { label: lang === 'vi' ? 'Mục tiêu' : 'Objective', l: lf.objective, r: rf.objective },
    { label: lang === 'vi' ? 'Công cụ / Từ khóa' : 'Tools', l: lf.tools, r: rf.tools },
    { label: lang === 'vi' ? 'Kỹ năng cốt lõi' : 'Core Skill', l: lf.coreSkill, r: rf.coreSkill },
    { label: lang === 'vi' ? 'Kết quả' : 'Outcome', l: lf.outcome, r: rf.outcome },
    { label: lang === 'vi' ? 'Điểm vướng' : 'Challenge', l: lf.challenge, r: rf.challenge },
    { label: lang === 'vi' ? 'Cách xử lý' : 'Solution', l: lf.solution, r: rf.solution },
    { label: lang === 'vi' ? 'Ngày nộp' : 'Submission Date', l: lf.date, r: rf.date },
    { label: lang === 'vi' ? 'Số trang PDF' : 'Page Count', l: lf.pages, r: rf.pages },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'vi' ? 'So sánh 2 tuần' : 'Compare two weeks'}
      onClick={onClose}
      className="no-print fixed inset-0 z-[150] flex items-center justify-center bg-[#070403]/88 p-4 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-[920px] flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/35 bg-[#140A08] text-[#FFF7ED] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#F59E0B]/20 px-5 py-4">
          <h2 className="inline-flex items-center gap-2 font-serif-accent text-xl font-bold">
            <ArrowLeftRight className="h-4 w-4 text-[#FBBF24]" />
            {lang === 'vi' ? 'So sánh 2 tuần thực hành' : 'Compare Two Weeks'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F59E0B]/30 hover:bg-[#F59E0B] hover:text-[#070403] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 border-b border-[#F59E0B]/15 bg-[#0D0706] px-5 py-3">
          <select
            aria-label="Left week"
            value={left.id}
            onChange={(e) => setLeftId(e.target.value)}
            className="rounded-lg border border-[#F59E0B]/30 bg-[#1A0E0A] px-3 py-2 text-xs font-semibold text-[#FDE68A]"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {formatWeekLabel(p.index, lang)} — {p.posterWord}
              </option>
            ))}
          </select>
          <select
            aria-label="Right week"
            value={right.id}
            onChange={(e) => setRightId(e.target.value)}
            className="rounded-lg border border-[#F59E0B]/30 bg-[#1A0E0A] px-3 py-2 text-xs font-semibold text-[#FDE68A]"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {formatWeekLabel(p.index, lang)} — {p.posterWord}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          <div className="divide-y divide-[#F59E0B]/12">
            {rows.map((row) => (
              <div key={row.label} className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-12 sm:gap-4">
                <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FBBF24] sm:col-span-2">
                  {row.label}
                </p>
                <p className="text-xs leading-relaxed text-[#FFF7ED]/85 sm:col-span-5">{row.l}</p>
                <p className="text-xs leading-relaxed text-[#FFF7ED]/85 sm:col-span-5 sm:border-l sm:border-[#F59E0B]/15 sm:pl-4">
                  {row.r}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#F59E0B]/20 bg-[#0D0706] px-5 py-3 text-xs">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProject(left.id);
            }}
            className="font-semibold text-[#FDE68A] hover:underline cursor-pointer"
          >
            → {formatWeekLabel(left.index, lang)}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenProject(right.id);
            }}
            className="font-semibold text-[#FDE68A] hover:underline cursor-pointer"
          >
            → {formatWeekLabel(right.index, lang)}
          </button>
        </div>
      </div>
    </div>
  );
}
