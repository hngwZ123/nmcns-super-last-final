import { useEffect } from 'react';
import { ArrowUpRight, Network, X } from 'lucide-react';
import { WEEK_META, type Lang } from '../../i18n/translations';
import type { ZineProject } from '../../types/zine';
import { formatWeekLabel } from '../../utils/formatters';

interface SkillGraphDrawerProps {
  skill: string | null;
  projects: ZineProject[];
  lang: Lang;
  onClose: () => void;
  onOpenProject: (id: string) => void;
}

/**
 * Right-side mini-drawer showing all weeks sharing a clicked skill or tool (#28).
 */
export function SkillGraphDrawer({
  skill,
  projects,
  lang,
  onClose,
  onOpenProject,
}: SkillGraphDrawerProps) {
  useEffect(() => {
    if (!skill) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [skill, onClose]);

  if (!skill) return null;

  const q = skill.toLowerCase();
  const matched = projects.filter((p) => {
    const meta = WEEK_META.find((m) => m.id === p.id);
    const haystack = [
      p.categoryLabel,
      p.title,
      p.subtitle,
      ...p.keywords,
      ...(meta?.roadmapTags.vi ?? []),
      ...(meta?.roadmapTags.en ?? []),
      p.taskDescription,
      p.resultNote,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Skill graph: ${skill}`}
      onClick={onClose}
      className="no-print fixed inset-0 z-[155] flex justify-end bg-[#070403]/70 backdrop-blur-[2px]"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-sm flex-col border-l border-[#F59E0B]/30 bg-[#120907] p-5 text-[#FFF7ED] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#F59E0B]/20 pb-3">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#FBBF24]">
              <Network className="h-3.5 w-3.5" />
              {lang === 'vi' ? 'Bản đồ kỹ năng' : 'Skill Graph'}
            </p>
            <h2 className="mt-0.5 truncate font-serif-accent text-xl font-bold">{skill}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close skill drawer"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F59E0B]/30 hover:bg-[#F59E0B] hover:text-[#070403] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs text-[#FFF7ED]/65">
          {lang === 'vi'
            ? `Tìm thấy ${matched.length} tuần có áp dụng “${skill}”.`
            : `Found ${matched.length} week(s) applying “${skill}”.`}
        </p>

        <ul className="mt-4 flex-1 space-y-2.5 overflow-y-auto">
          {matched.map((p) => {
            const meta = WEEK_META.find((m) => m.id === p.id);
            const title = lang === 'en' && meta ? meta.enTitle : p.title;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProject(p.id);
                  }}
                  className="group flex w-full items-start justify-between gap-2 rounded-xl border border-[#F59E0B]/20 bg-[#1B0F0B] p-3.5 text-left transition-colors hover:border-[#F59E0B]/60 cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FBBF24]">
                      {formatWeekLabel(p.index, lang)}
                    </span>
                    <p className="mt-1 text-xs font-semibold leading-snug text-[#FFF7ED]">{title}</p>
                  </div>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#FDE68A]/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
