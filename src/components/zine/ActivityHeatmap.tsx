import { useState } from 'react';
import type { Lang } from '../../i18n/translations';
import { formatLocaleDate } from '../../utils/formatters';

interface ActivityHeatmapProps {
  lang: Lang;
  onOpenProject?: (projectId: string) => void;
}

interface HeatCell {
  date: string;
  level: 0 | 1 | 2 | 3;
  noteVi: string;
  noteEn: string;
  projectId?: string;
}

const MILESTONES: Record<string, { level: 1 | 2 | 3; vi: string; en: string; projectId: string }> = {
  '2026-10-12': { level: 1, vi: 'Bắt đầu thiết kế cây thư mục Tuần 01', en: 'Started Week 01 folder hierarchy', projectId: 'bai-01-archive' },
  '2026-10-15': { level: 2, vi: 'Thực hành 12 thao tác File Explorer', en: 'Practiced 12 File Explorer actions', projectId: 'bai-01-archive' },
  '2026-10-17': { level: 3, vi: 'Nộp Tuần 01 — Quản lý tệp tin', en: 'Submitted Week 01 — File Management', projectId: 'bai-01-archive' },
  '2026-10-21': { level: 1, vi: 'Tìm kiếm & lọc 10 nguồn học thuật', en: 'Curated 10 academic sources', projectId: 'bai-02-sources' },
  '2026-10-23': { level: 2, vi: 'Chấm điểm ma trận tin cậy Harvard', en: 'Scored Harvard credibility matrix', projectId: 'bai-02-sources' },
  '2026-10-25': { level: 3, vi: 'Nộp Tuần 02 — Tra cứu học thuật', en: 'Submitted Week 02 — Academic Search', projectId: 'bai-02-sources' },
  '2026-10-28': { level: 2, vi: 'Thử nghiệm prompt Role & CoT', en: 'Tested Role & CoT prompts', projectId: 'bai-03-prompt' },
  '2026-10-30': { level: 2, vi: 'Tổng hợp 4 nguyên tắc R-C-T-E', en: 'Synthesized 4 R-C-T-E principles', projectId: 'bai-03-prompt' },
  '2026-11-01': { level: 3, vi: 'Nộp Tuần 03 — Kỹ năng Prompt', en: 'Submitted Week 03 — Prompt Engineering', projectId: 'bai-03-prompt' },
  '2026-11-04': { level: 1, vi: 'Khởi tạo nhóm Messenger & Google Drive', en: 'Set up team Messenger & Drive', projectId: 'bai-04-together' },
  '2026-11-06': { level: 2, vi: 'Đồng biên tập Google Docs (Suggesting)', en: 'Co-edited Google Docs (Suggesting)', projectId: 'bai-04-together' },
  '2026-11-08': { level: 3, vi: 'Nộp Tuần 04 — Cộng tác số', en: 'Submitted Week 04 — Collaboration', projectId: 'bai-04-together' },
  '2026-11-11': { level: 1, vi: 'Phác thảo nội dung Infographic', en: 'Drafted Infographic outline', projectId: 'bai-05-create' },
  '2026-11-13': { level: 2, vi: 'Chỉnh bố cục & dấu tiếng Việt Canva AI', en: 'Refined layout & typography in Canva AI', projectId: 'bai-05-create' },
  '2026-11-15': { level: 3, vi: 'Nộp Tuần 05 — Sáng tạo cùng AI', en: 'Submitted Week 05 — AI Creation', projectId: 'bai-05-create' },
  '2026-11-18': { level: 1, vi: 'Đọc hướng dẫn UNESCO & ĐH Sydney', en: 'Reviewed UNESCO & Sydney AI policy', projectId: 'bai-06-ethics' },
  '2026-11-20': { level: 2, vi: 'Soạn 7 nguyên tắc liêm chính AI', en: 'Authored 7 AI integrity rules', projectId: 'bai-06-ethics' },
  '2026-11-22': { level: 3, vi: 'Nộp Tuần 06 — Đạo đức AI', en: 'Submitted Week 06 — AI Ethics', projectId: 'bai-06-ethics' },
  '2026-11-26': { level: 1, vi: 'Thiết kế học liệu 4 kỹ năng B1+', en: 'Designed 4-skill CEFR B1+ kit', projectId: 'bai-07-learn' },
  '2026-11-29': { level: 2, vi: 'Rà soát Human-in-the-loop', en: 'Human-in-the-loop QA pass', projectId: 'bai-07-learn' },
  '2026-12-01': { level: 3, vi: 'Nộp Tuần 07 — Học liệu cá nhân hóa', en: 'Submitted Week 07 — AI Learning Kit', projectId: 'bai-07-learn' },
};

function buildCalendarCells(): HeatCell[] {
  const cells: HeatCell[] = [];
  const start = new Date(Date.UTC(2026, 9, 12)); // Oct 12, 2026
  const end = new Date(Date.UTC(2026, 11, 6)); // Dec 6, 2026
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    const hit = MILESTONES[iso];
    cells.push({
      date: iso,
      level: hit?.level ?? 0,
      noteVi: hit?.vi ?? 'Ôn tập & tự học',
      noteEn: hit?.en ?? 'Review & self-study',
      projectId: hit?.projectId,
    });
  }
  return cells;
}

const HEAT_CELLS = buildCalendarCells();

const LEVEL_STYLES: Record<0 | 1 | 2 | 3, string> = {
  0: 'bg-[#1C100D]/10 dark:bg-white/[0.06] border-transparent',
  1: 'bg-[#F59E0B]/30 border-[#F59E0B]/40',
  2: 'bg-[#F59E0B]/62 border-[#FDE68A]/50',
  3: 'bg-[#FDE68A] border-[#FFFFFF]/65 shadow-[0_0_8px_rgba(251,191,36,0.55)]',
};

/**
 * Compact GitHub-style monochrome obsidian-to-amber submission heatmap (#26).
 */
export function ActivityHeatmap({ lang, onOpenProject }: ActivityHeatmapProps) {
  const [hovered, setHovered] = useState<HeatCell | null>(null);

  return (
    <section className="px-6 pb-8 sm:px-10">
      <div className="obsidian-glass rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#B45309]/15 pb-3 dark:border-[#F59E0B]/15">
          <div>
            <p className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.2em] text-[#B45309] dark:text-[#FBBF24]">
              {lang === 'vi' ? 'Nhịp độ học tập · Tháng 10–12/2026' : 'Course Activity · Oct–Dec 2026'}
            </p>
            <h3 className="mt-1 font-serif-accent text-xl font-bold text-[#1C100D] dark:text-[#FFF7ED]">
              {lang === 'vi' ? 'Bản đồ tiến độ 7 tuần' : '7-Week Submission Heatmap'}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 font-mono-tabular text-[10px] text-[#1C100D]/55 dark:text-[#FFF7ED]/55">
            <span>{lang === 'vi' ? 'Ít' : 'Less'}</span>
            {[0, 1, 2, 3].map((lvl) => (
              <span
                key={lvl}
                className={`inline-block h-2.5 w-2.5 rounded-[2px] border ${LEVEL_STYLES[lvl as 0 | 1 | 2 | 3]}`}
              />
            ))}
            <span>{lang === 'vi' ? 'Nộp bài' : 'Submit'}</span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <div className="grid min-w-[340px] grid-flow-col grid-rows-7 gap-1.5 w-fit">
            {HEAT_CELLS.map((cell) => (
              <button
                key={cell.date}
                type="button"
                aria-label={`${formatLocaleDate(cell.date, lang)}: ${lang === 'vi' ? cell.noteVi : cell.noteEn}`}
                onMouseEnter={() => setHovered(cell)}
                onFocus={() => setHovered(cell)}
                onClick={() => {
                  if (cell.projectId && onOpenProject) onOpenProject(cell.projectId);
                }}
                className={`h-3.5 w-3.5 rounded-[3px] border transition-transform hover:scale-125 sm:h-4 sm:w-4 ${LEVEL_STYLES[cell.level]} ${cell.projectId ? 'cursor-pointer' : 'cursor-default'}`}
              />
            ))}
          </div>
        </div>

        <p className="mt-3 min-h-[18px] font-mono-tabular text-[11px] text-[#78350F] dark:text-[#FDE68A]/85">
          {hovered ? (
            <>
              <strong>{formatLocaleDate(hovered.date, lang)}</strong> —{' '}
              {lang === 'vi' ? hovered.noteVi : hovered.noteEn}
            </>
          ) : lang === 'vi' ? (
            'Di chuột vào từng ô để xem cột mốc · Nhấn ô sáng để mở bài tương ứng.'
          ) : (
            'Hover any square to inspect milestones · Click highlighted cells to open that week.'
          )}
        </p>
      </div>
    </section>
  );
}
