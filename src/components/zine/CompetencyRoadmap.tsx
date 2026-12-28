import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { UI_TEXT, WEEK_META, type Lang } from '../../i18n/translations';
import type { ZineProject } from '../../types/zine';

interface CompetencyRoadmapProps {
  lang: Lang;
  projects: ZineProject[];
  accentHex: string;
  onOpenProject: (projectId: string) => void;
}

export function CompetencyRoadmap({
  lang,
  projects,
  accentHex,
  onOpenProject,
}: CompetencyRoadmapProps) {
  const t = UI_TEXT[lang].roadmap;

  return (
    <section
      id="lo-trinh-nang-luc"
      aria-label={`${t.title1} ${t.title2}`}
      className="border-t border-[#B45309]/18 px-6 py-10 dark:border-[#F59E0B]/18 sm:px-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B45309]/18 pb-4 dark:border-[#F59E0B]/18">
        <div>
          <p className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.22em] text-[#B45309] dark:text-[#FBBF24]">
            {t.kicker}
          </p>
          <h2 className="mt-2 font-serif-accent text-3xl font-bold leading-none tracking-tight text-[#1C100D] dark:text-[#FFF7ED] sm:text-4xl">
            {t.title1}{' '}
            <span className="italic" style={{ color: accentHex }}>
              {t.title2}
            </span>
          </h2>
          <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-[#1C100D]/70 dark:text-[#FFF7ED]/68 sm:text-sm">
            {t.subtitle}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B45309]/30 bg-[#FEF3C7]/60 px-3.5 py-1.5 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B45309] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/12 dark:text-[#FDE68A]">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {t.completed}
        </span>
      </div>

      {/* Horizontal timeline on Desktop / Vertical timeline on Mobile */}
      <div className="relative mt-8">
        {/* Desktop horizontal spine */}
        <div
          aria-hidden="true"
          className="hidden h-[2px] w-full bg-gradient-to-r from-[#991B1B]/30 via-[#F59E0B]/55 to-[#FDE68A]/40 lg:block"
        />

        {/* Mobile vertical spine */}
        <div
          aria-hidden="true"
          className="absolute bottom-3 left-[15px] top-3 w-[2px] bg-gradient-to-b from-[#991B1B]/35 via-[#F59E0B]/55 to-[#FDE68A]/35 lg:hidden"
        />

        <ol className="grid grid-cols-1 gap-4 lg:grid-cols-7 lg:gap-2.5">
          {projects.map((project) => {
            const meta = WEEK_META.find((m) => m.id === project.id);
            const title = lang === 'en' && meta ? meta.enTitle : project.title;
            const tags = meta ? meta.roadmapTags[lang] : project.keywords.slice(0, 2);

            return (
              <li key={project.id} className="relative flex lg:flex-col">
                {/* Node dot */}
                <div className="relative z-10 flex shrink-0 items-start justify-center lg:-mt-[9px] lg:mb-3">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#F59E0B] bg-[#0F0907] font-mono-tabular text-[11px] font-bold text-[#FDE68A] shadow-[0_0_16px_-2px_rgba(245,158,11,0.5)] lg:h-4 lg:w-4"
                    aria-hidden="true"
                  >
                    <span className="lg:hidden">{project.index}</span>
                  </span>
                </div>

                {/* Clickable milestone card */}
                <button
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="obsidian-glass group ml-3 flex w-full flex-1 flex-col justify-between rounded-xl p-3.5 text-left hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] lg:ml-0"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em]"
                        style={{ color: accentHex }}
                      >
                        {t.weekLabel} {project.index}
                      </span>
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-[#D97706] dark:text-[#FBBF24]"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-2 font-serif-accent text-[13.5px] font-bold leading-snug text-[#1C100D] group-hover:underline decoration-1 underline-offset-2 dark:text-[#FFF7ED] lg:line-clamp-3">
                      {title}
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#B45309]/18 bg-[#FEF3C7]/45 px-1.5 py-0.5 font-mono-tabular text-[9.5px] font-medium text-[#78350F] dark:border-[#F59E0B]/22 dark:bg-[#F59E0B]/10 dark:text-[#FDE68A]/90"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span className="mt-3 inline-flex items-center gap-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B45309] dark:text-[#F59E0B]">
                    {t.doneLabel}
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
