import { Search, X } from 'lucide-react';
import { SKILL_CATEGORIES, UI_TEXT, type Lang, type SkillCategoryKey } from '../../i18n/translations';
import { OdometerDigits } from './OdometerDigits';

interface SearchFilterBarProps {
  lang: Lang;
  query: string;
  activeCategory?: SkillCategoryKey;
  activeCategories?: SkillCategoryKey[];
  categoryCounts?: Record<SkillCategoryKey, number>;
  shownCount: number;
  totalCount: number;
  accentHex: string;
  onQueryChange: (value: string) => void;
  onCategoryChange?: (cat: SkillCategoryKey) => void;
  onToggleCategory?: (cat: SkillCategoryKey) => void;
  onClear: () => void;
}

export function SearchFilterBar({
  lang,
  query,
  activeCategory = 'all',
  activeCategories,
  categoryCounts,
  shownCount,
  totalCount,
  accentHex,
  onQueryChange,
  onCategoryChange,
  onToggleCategory,
  onClear,
}: SearchFilterBarProps) {
  const t = UI_TEXT[lang].projects;
  const effectiveSelected = activeCategories
    ? activeCategories.filter((c) => c !== 'all')
    : activeCategory === 'all'
      ? []
      : [activeCategory];
  const hasActiveFilter = query.trim().length > 0 || effectiveSelected.length > 0;

  const handleChipClick = (cat: SkillCategoryKey) => {
    if (onToggleCategory) {
      onToggleCategory(cat);
    } else if (onCategoryChange) {
      onCategoryChange(cat);
    }
  };

  return (
    <div className="obsidian-glass no-print rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B45309] dark:text-[#FBBF24]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="min-h-[42px] w-full rounded-xl border border-[#B45309]/25 bg-[#FFFAF4] pl-10 pr-10 text-sm text-[#1C100D] placeholder:text-[#1C100D]/45 focus:border-[#B45309] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40 dark:border-[#F59E0B]/25 dark:bg-[#0D0706] dark:text-[#FFF7ED] dark:placeholder:text-[#FFF7ED]/40 dark:focus:border-[#F59E0B]"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label={t.clearFilter}
              className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#1C100D]/55 hover:bg-[#B45309]/10 hover:text-[#1C100D] dark:text-[#FFF7ED]/55 dark:hover:bg-[#F59E0B]/20 dark:hover:text-[#FFF7ED] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Count & Clear button */}
        <div className="flex items-center justify-between gap-3 shrink-0 sm:justify-end">
          <span
            data-testid="filter-count"
            className="inline-flex items-center gap-1 font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[#1C100D]/70 dark:text-[#FDE68A]/85 whitespace-nowrap"
          >
            <OdometerDigits value={shownCount} />
            <span>/</span>
            <OdometerDigits value={totalCount} />
            <span>{lang === 'vi' ? 'BÀI' : 'ITEMS'}</span>
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#B91C1C]/35 bg-transparent px-3 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#B91C1C] hover:text-[#FFF7ED] dark:border-[#F87171]/40 dark:text-[#FCA5A5] dark:hover:bg-[#E11D2E] dark:hover:text-[#FFF7ED] cursor-pointer whitespace-nowrap"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              {t.clearFilter}
            </button>
          )}
        </div>
      </div>

      {/* #30 Multi-select Faceted Filter Pills with live dynamic counts */}
      <div
        role="group"
        aria-label={lang === 'vi' ? 'Lọc theo nhóm kỹ năng' : 'Filter by skill category'}
        className="mt-3.5 flex flex-wrap gap-2"
      >
        {SKILL_CATEGORIES.map((cat) => {
          const isActive =
            cat.key === 'all'
              ? effectiveSelected.length === 0
              : effectiveSelected.includes(cat.key);
          const count = categoryCounts?.[cat.key];
          const isZero = typeof count === 'number' && count === 0 && !isActive && cat.key !== 'all';

          return (
            <button
              key={cat.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleChipClick(cat.key)}
              className={`min-h-[32px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-[border-color,background-color,color,box-shadow,opacity] cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'border-transparent shadow-[0_0_16px_-4px_rgba(245,158,11,0.55)]'
                  : isZero
                    ? 'border-[#B45309]/12 bg-transparent text-[#1C100D]/38 opacity-55 hover:opacity-85 dark:border-[#F59E0B]/12 dark:text-[#FFF7ED]/35'
                    : 'border-[#B45309]/20 bg-transparent text-[#1C100D]/72 hover:border-[#B45309]/55 hover:text-[#B45309] dark:border-[#F59E0B]/20 dark:text-[#FFF7ED]/70 dark:hover:border-[#F59E0B]/55 dark:hover:text-[#FDE68A]'
              }`}
              style={
                isActive
                  ? {
                      backgroundColor: accentHex,
                      color:
                        accentHex === '#FFF7ED' || accentHex === '#F59E0B' || accentHex === '#FBBF24'
                          ? '#070403'
                          : '#FFF7ED',
                    }
                  : undefined
              }
            >
              <span>{cat.label[lang]}</span>
              {typeof count === 'number' && (
                <span className="ml-1.5 font-mono-tabular text-[10px] opacity-80">
                  ({count})
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

