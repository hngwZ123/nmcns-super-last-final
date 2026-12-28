import { useEffect, useState } from 'react';
import { ListTree } from 'lucide-react';
import type { Lang } from '../../i18n/translations';

export interface TocSection {
  id: string;
  label: string;
}

interface DetailMiniTocProps {
  sections: TocSection[];
  lang: Lang;
}

/**
 * Compact sticky mini Table of Contents placed in the right column of long
 * assignment reports (desktop only, hidden on mobile and print).
 */
export function DetailMiniToc({ sections, lang }: DetailMiniTocProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});

  useEffect(() => {
    setActiveId(sections[0]?.id ?? '');
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-18% 0px -55% 0px',
        threshold: [0.05, 0.25],
      },
    );

    elements.forEach((el) => observer.observe(el));

    let rafId: number | null = null;
    const updateProgress = () => {
      rafId = null;
      const vh = window.innerHeight || 800;
      const next: Record<string, number> = {};
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const total = Math.max(1, rect.height + vh * 0.25);
        const passed = vh * 0.35 - rect.top;
        next[s.id] = Math.max(0, Math.min(1, passed / total));
      }
      setProgressMap(next);
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [sections]);

  const handleJump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActiveId(id);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside
      aria-label={lang === 'vi' ? 'Mục lục nhanh' : 'On this page'}
      data-testid="detail-mini-toc"
      className="no-print hidden lg:block"
    >
      <div className="obsidian-glass sticky top-24 rounded-xl p-3.5">
        <p className="mb-2.5 flex items-center gap-1.5 font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#B45309] dark:text-[#FBBF24]">
          <ListTree className="h-3 w-3 shrink-0" aria-hidden="true" />
          {lang === 'vi' ? 'Mục lục' : 'Contents'}
        </p>
        <ul className="space-y-1.5">
          {sections.map((section) => {
            const isActive = activeId === section.id;
            const pct = progressMap[section.id] ?? 0;
            return (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => handleJump(section.id)}
                  className={`relative flex w-full flex-col gap-1 overflow-hidden rounded-md px-2 py-1.5 text-left text-[11.5px] leading-snug transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#F59E0B]/15 font-semibold text-[#B45309] dark:text-[#FDE68A]'
                      : 'text-[#1C100D]/62 hover:text-[#1C100D] dark:text-[#FFF7ED]/56 dark:hover:text-[#FFF7ED]'
                  }`}
                >
                  <span className="flex w-full items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                        isActive ? 'bg-[#F59E0B] neon-tab-line' : 'bg-current opacity-25'
                      }`}
                    />
                    <span className="truncate">{section.label}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-[1.5px] w-full overflow-hidden rounded-full bg-[#B45309]/12 dark:bg-white/10"
                  >
                    <span
                      className={`block h-full origin-left rounded-full bg-[#F59E0B] transition-transform duration-150 ${
                        isActive ? 'neon-tab-line' : 'opacity-65'
                      }`}
                      style={{ transform: `scaleX(${pct.toFixed(3)})` }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
