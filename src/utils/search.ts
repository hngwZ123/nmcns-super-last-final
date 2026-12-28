import { SKILL_CATEGORIES, WEEK_META, type SkillCategoryKey } from '../i18n/translations';
import type { ZineProject } from '../types/zine';

/**
 * Normalizes Vietnamese text (lowercase + stripped diacritics + đ -> d)
 * so search matches both accented and unaccented queries seamlessly.
 */
export function normalizeVi(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getProjectCategory(projectId: string): Exclude<SkillCategoryKey, 'all'> {
  return WEEK_META.find((m) => m.id === projectId)?.categoryKey ?? 'file-management';
}

export function filterProjects(
  projects: ZineProject[],
  query: string,
  category: SkillCategoryKey,
): ZineProject[] {
  const normQuery = normalizeVi(query);
  return projects.filter((project) => {
    const meta = WEEK_META.find((m) => m.id === project.id);
    if (category !== 'all' && meta?.categoryKey !== category) {
      return false;
    }
    if (!normQuery) return true;

    const weekNum = String(Number(project.index));
    const catLabels = SKILL_CATEGORIES.find((c) => c.key === meta?.categoryKey)?.label;
    const haystack = normalizeVi(
      [
        `tuan ${weekNum}`,
        `week ${weekNum}`,
        project.index,
        project.posterWord,
        project.categoryLabel,
        project.title,
        project.subtitle,
        ...project.keywords,
        catLabels?.vi ?? '',
        catLabels?.en ?? '',
        meta?.enCategoryLabel ?? '',
        meta?.enTitle ?? '',
        meta?.enSubtitle ?? '',
        ...(meta?.roadmapTags.vi ?? []),
        ...(meta?.roadmapTags.en ?? []),
      ].join(' '),
    );
    const tokens = normQuery.split(' ').filter(Boolean);
    return tokens.every((token) => haystack.includes(token));
  });
}

/**
 * Multi-select faceted filter helper (#30): empty categories array matches all.
 */
export function filterProjectsMulti(
  projects: ZineProject[],
  query: string,
  categories: SkillCategoryKey[],
): ZineProject[] {
  const active = categories.filter((c) => c !== 'all');
  if (active.length === 0) return filterProjects(projects, query, 'all');
  return filterProjects(projects, query, 'all').filter((project) => {
    const meta = WEEK_META.find((m) => m.id === project.id);
    return meta ? active.includes(meta.categoryKey) : false;
  });
}

/**
 * Dynamic category counts reflecting the current search query (#30).
 */
export function countProjectsByCategory(
  projects: ZineProject[],
  query: string,
): Record<SkillCategoryKey, number> {
  const matchingQuery = filterProjects(projects, query, 'all');
  const counts: Record<string, number> = { all: matchingQuery.length };
  for (const cat of SKILL_CATEGORIES) {
    if (cat.key === 'all') continue;
    counts[cat.key] = matchingQuery.filter((p) => getProjectCategory(p.id) === cat.key).length;
  }
  return counts as Record<SkillCategoryKey, number>;
}

export function buildWeekShareUrl(projectIndex: string): string {
  const weekNum = Number(projectIndex);
  if (typeof window === 'undefined') {
    return `?week=${weekNum}`;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('week', String(weekNum));
  url.hash = '';
  return url.toString();
}

export function parseInitialWeekFromUrl(projects: ZineProject[]): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const weekParam = params.get('week');
  if (weekParam) {
    const num = Number.parseInt(weekParam, 10);
    if (!Number.isNaN(num) && num >= 1) {
      const target = projects.find((p) => Number(p.index) === num);
      if (target) return target.id;
    }
  }
  const hashMatch = window.location.hash.match(/^#du-an-0?(\d+)$/i);
  if (hashMatch) {
    const num = Number.parseInt(hashMatch[1], 10);
    const target = projects.find((p) => Number(p.index) === num);
    if (target) return target.id;
  }
  return null;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}
