import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  FileArchive,
  FileText,
  Folder,
  FolderOpen,
  X,
} from 'lucide-react';
import { UI_TEXT, WEEK_META, type Lang, type SkillCategoryKey } from '../../i18n/translations';
import type { ThemeMode, ZinePage, ZineProfile, ZineProject } from '../../types/zine';
import { ASSIGNMENT_DATES, formatLocaleDate } from '../../utils/formatters';
import { countProjectsByCategory, filterProjectsMulti } from '../../utils/search';
import { downloadSelectedPdfsZip, safeAssetUrl } from '../../utils/zipDownload';
import { RadialProgress } from '../common/RadialProgress';
import type { ToastOptions } from '../common/ToastProvider';
import { HighlightText } from './HighlightText';
import { OdometerDigits } from './OdometerDigits';
import { PdfCanvasViewer } from './PdfCanvasViewer';
import { RisographPoster } from './RisographPoster';
import { ScrambleText } from './ScrambleText';
import { SearchFilterBar } from './SearchFilterBar';
import { ZineFooter } from './ZineFooter';

type SortKey = 'week' | 'pages' | 'size' | 'date';
type SortDir = 'asc' | 'desc';

const HEAD_CACHE_KEY = 'pdf_head_meta_v1';

interface PdfMetaInfo {
  ok: boolean;
  bytes: number | null;
}

function formatMb(bytes: number | null | undefined): string {
  if (!bytes || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface FilesViewProps {
  profile: ZineProfile;
  projects: ZineProject[];
  accentHex: string;
  onAccentTextHex: string;
  themeMode: ThemeMode;
  lang: Lang;
  searchQuery: string;
  activeCategories: SkillCategoryKey[];
  viewedIds?: string[];
  online?: boolean;
  onSearchChange: (q: string) => void;
  onToggleCategory: (cat: SkillCategoryKey) => void;
  onClearFilter: () => void;
  onOpenProject: (projectId: string) => void;
  onNavigate: (page: ZinePage) => void;
  onNotify?: (msg: string, options?: ToastOptions) => void;
}

export const PDF_PAGE_COUNTS: Record<string, number> = {
  'bai-01-archive': 9,
  'bai-02-sources': 4,
  'bai-03-prompt': 23,
  'bai-04-together': 14,
  'bai-05-create': 10,
  'bai-06-ethics': 8,
  'bai-07-learn': 13,
};

export function FilesView({
  profile,
  projects,
  accentHex,
  onAccentTextHex,
  themeMode,
  lang,
  searchQuery,
  activeCategories,
  viewedIds = [],
  online = true,
  onSearchChange,
  onToggleCategory,
  onClearFilter,
  onOpenProject,
  onNavigate,
  onNotify,
}: FilesViewProps) {
  const [folderOpen, setFolderOpen] = useState(false);
  const [previewProject, setPreviewProject] = useState<ZineProject | null>(null);
  const [zipLoading, setZipLoading] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);
  const [zipError, setZipError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('week');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hoverPreview, setHoverPreview] = useState<{ project: ZineProject; x: number; y: number } | null>(null);
  const [headMeta, setHeadMeta] = useState<Record<string, PdfMetaInfo>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.sessionStorage.getItem(HEAD_CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const isDark = themeMode === 'dark';
  const t = UI_TEXT[lang].files;
  const pt = UI_TEXT[lang].projects;
  const hasActiveFilter = searchQuery.trim().length > 0 || activeCategories.some((c) => c !== 'all');

  // Auto-open the drawer when the user actively searches or filters
  const isDrawerVisible = folderOpen || hasActiveFilter;

  useEffect(() => {
    if (!previewProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewProject]);

  const allPdfProjects = useMemo(
    () => projects.filter((p) => Boolean(p.evidencePdfUrl)),
    [projects],
  );

  // #25 Background HEAD integrity check cached in sessionStorage
  useEffect(() => {
    if (!isDrawerVisible || typeof window === 'undefined') return;
    let cancelled = false;
    const pending = allPdfProjects.filter((p) => p.evidencePdfUrl && !headMeta[p.id]);
    if (pending.length === 0) return;

    Promise.all(
      pending.map(async (p) => {
        try {
          const encoded = safeAssetUrl(p.evidencePdfUrl!);
          const res = await fetch(encoded, { method: 'HEAD' });
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          const isValidPdf = res.ok && !ct.includes('text/html');
          const lenHeader = res.headers.get('content-length');
          const bytes = lenHeader ? Number(lenHeader) : null;
          return [p.id, { ok: isValidPdf, bytes: bytes && Number.isFinite(bytes) ? bytes : null }] as const;
        } catch {
          return [p.id, { ok: false, bytes: null }] as const;
        }
      }),
    ).then((entries) => {
      if (cancelled) return;
      setHeadMeta((prev) => {
        const next = { ...prev };
        for (const [id, info] of entries) {
          next[id] = info;
        }
        try {
          window.sessionStorage.setItem(HEAD_CACHE_KEY, JSON.stringify(next));
        } catch {
          // Ignore sessionStorage errors
        }
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [isDrawerVisible, allPdfProjects, headMeta]);

  const categoryCounts = useMemo(
    () => countProjectsByCategory(allPdfProjects, searchQuery),
    [allPdfProjects, searchQuery],
  );

  const filteredPdfProjects = useMemo(() => {
    const base = filterProjectsMulti(allPdfProjects, searchQuery, activeCategories);
    const mult = sortDir === 'asc' ? 1 : -1;
    return [...base].sort((a, b) => {
      if (sortKey === 'week') return (Number(a.index) - Number(b.index)) * mult;
      if (sortKey === 'pages') return ((PDF_PAGE_COUNTS[a.id] ?? 0) - (PDF_PAGE_COUNTS[b.id] ?? 0)) * mult;
      if (sortKey === 'size') return ((headMeta[a.id]?.bytes ?? 0) - (headMeta[b.id]?.bytes ?? 0)) * mult;
      const da = ASSIGNMENT_DATES[a.id] ?? '';
      const db = ASSIGNMENT_DATES[b.id] ?? '';
      return da.localeCompare(db) * mult;
    });
  }, [allPdfProjects, searchQuery, activeCategories, sortKey, sortDir, headMeta]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleDownloadZip = async (targets?: ZineProject[]) => {
    if (zipLoading) return;
    if (!online) {
      onNotify?.(
        lang === 'vi'
          ? 'Đang ngoại tuyến — cần kết nối mạng để tải tệp ZIP.'
          : 'You are offline — internet connection required to download ZIP.',
      );
      return;
    }
    const list = targets && targets.length > 0 ? targets : allPdfProjects;
    setZipLoading(true);
    setZipProgress(0);
    setZipError(null);
    try {
      const { fetchedCount, failedFiles } = await downloadSelectedPdfsZip(list, {
        customZipName:
          targets && targets.length > 0 && targets.length < allPdfProjects.length
            ? `26042489_NguyenTuanHung_${targets.length}_Selected_PDFs.zip`
            : undefined,
        onProgress: setZipProgress,
      });
      if (failedFiles.length > 0) {
        onNotify?.(
          lang === 'vi'
            ? `Đã tải ${fetchedCount} PDF hợp lệ. Bỏ qua ${failedFiles.length} tệp lỗi: ${failedFiles.join(', ')}`
            : `Downloaded ${fetchedCount} valid PDF(s). Skipped ${failedFiles.length} invalid file(s): ${failedFiles.join(', ')}`,
        );
      } else {
        onNotify?.(
          lang === 'vi'
            ? `Đã đóng gói & tải xuống ${fetchedCount} tệp PDF gốc (.zip)`
            : `Bundled & downloaded ${fetchedCount} original PDFs (.zip)`,
        );
      }
    } catch {
      setZipError(t.zipError);
    } finally {
      window.setTimeout(() => {
        setZipLoading(false);
        setZipProgress(0);
      }, 350);
    }
  };

  return (
    <div className="bg-[#FFFAF4] dark:bg-[#0F0907]">
      {/* Running Zine Line */}
      <div className="flex items-center justify-between border-b border-[#B45309]/18 px-6 py-3.5 text-[10px] font-mono-tabular font-medium tracking-[0.22em] uppercase text-[#1C100D]/60 dark:border-[#F59E0B]/18 dark:text-[#FFF7ED]/55 sm:px-10">
        <span className="inline-flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
          {t.kicker} · <OdometerDigits value={allPdfProjects.length} /> PDF
        </span>
        <ScrambleText text="VOL. 04 / 04" />
      </div>

      {/* Main Centered Brushed-Copper Metallic Folder Showcase */}
      <section className="px-6 py-12 sm:px-10 sm:py-14">
        <div className="mx-auto max-w-[820px] text-center">
          <h1 className="halation-heading font-serif-accent text-4xl font-bold tracking-[-0.02em] text-[#1C100D] dark:text-[#FFF7ED] sm:text-5xl">
            {t.heading1} <span className="italic" style={{ color: accentHex }}>{t.heading2}</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-balance text-sm leading-relaxed text-[#1C100D]/72 dark:text-[#FFF7ED]/70 sm:text-[15px]">
            {t.subtitle}
          </p>

          {/* Bundle Download Action */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleDownloadZip()}
              disabled={zipLoading}
              data-testid="download-zip-btn"
              className="cover-btn-sweep inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#FDE68A]/50 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-5 py-2 text-xs font-semibold tracking-wide text-[#FFF7ED] shadow-[0_0_22px_-4px_rgba(234,88,12,0.5)] transition-transform hover:-translate-y-0.5 disabled:opacity-80 disabled:cursor-wait cursor-pointer"
            >
              {zipLoading ? (
                <RadialProgress percent={zipProgress} size={16} />
              ) : (
                <FileArchive className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{zipLoading ? `${t.packagingZip} ${zipProgress}%` : t.downloadZip}</span>
            </button>

            <a
              href="/portfolio-text-export.zip"
              download="portfolio-text-export.zip"
              onClick={async (e) => {
                e.preventDefault();
                try {
                  const res = await fetch('/portfolio-text-export.zip');
                  if (!res.ok) throw new Error('download failed');
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'portfolio-text-export.zip';
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
                  onNotify?.(
                    lang === 'vi'
                      ? 'Đã tải bộ 17 file .txt nội dung Portfolio (.zip)'
                      : 'Downloaded 17 portfolio text files (.zip)',
                  );
                } catch {
                  onNotify?.(
                    lang === 'vi'
                      ? 'Không thể tải tệp .zip nội dung text lúc này.'
                      : 'Could not download the text .zip archive right now.',
                  );
                }
              }}
              data-testid="download-text-zip-btn"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#F59E0B]/55 bg-[#F59E0B]/15 px-5 py-2 text-xs font-semibold text-[#B45309] transition-colors hover:bg-[#F59E0B] hover:text-[#070403] dark:text-[#FDE68A] dark:hover:bg-[#F59E0B] dark:hover:text-[#070403] cursor-pointer"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === 'vi'
                  ? 'Tải trọn bộ 17 file .txt (.zip)'
                  : 'Download 17 Text Files (.zip)'}
              </span>
            </a>

            {selectedIds.length > 0 && (
              <button
                type="button"
                disabled={zipLoading}
                onClick={() =>
                  handleDownloadZip(allPdfProjects.filter((p) => selectedIds.includes(p.id)))
                }
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#F59E0B]/55 bg-[#F59E0B]/15 px-5 py-2 text-xs font-semibold text-[#B45309] hover:bg-[#F59E0B] hover:text-[#070403] dark:text-[#FDE68A] dark:hover:bg-[#F59E0B] dark:hover:text-[#070403] cursor-pointer"
              >
                {zipLoading ? <RadialProgress percent={zipProgress} size={16} /> : <Download className="h-4 w-4" />}
                <span>
                  {lang === 'vi'
                    ? `Tải ${selectedIds.length} tệp đã chọn (.zip)`
                    : `Download ${selectedIds.length} Selected (.zip)`}
                </span>
              </button>
            )}
          </div>
          {zipError && (
            <p className="mx-auto mt-3 max-w-md text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
              {zipError}
            </p>
          )}

          {/* Interactive Metallic Copper/Obsidian Folder Button */}
          <div className="mt-9 flex flex-col items-center">
            <button
              type="button"
              data-no-ripple="true"
              onClick={() => setFolderOpen((prev) => !prev)}
              aria-expanded={isDrawerVisible}
              aria-controls="assignment-files-drawer"
              className="group flex flex-col items-center border-0 bg-transparent p-0 shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]/70 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-[#0F0907] cursor-pointer"
            >
              <div className="pointer-events-none relative h-44 w-56 transition-transform duration-300 ease-out group-hover:-translate-y-2 sm:h-48 sm:w-64">
                <svg
                  viewBox="0 0 240 184"
                  className="pointer-events-none h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="copperFolderBack" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor={isDark ? '#451A03' : '#78350F'} />
                      <stop offset="100%" stopColor={isDark ? '#1C0D09' : '#451A03'} />
                    </linearGradient>
                    <linearGradient id="copperFolderFront" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={isDark ? '#2B150E' : '#92400E'} />
                      <stop offset="48%" stopColor={isDark ? '#1D0F0B' : '#78350F'} />
                      <stop offset="100%" stopColor={isDark ? '#120806' : '#451A03'} />
                    </linearGradient>
                    <linearGradient id="copperRim" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.8" />
                      <stop offset="50%" stopColor="#D97706" />
                      <stop offset="100%" stopColor="#991B1B" stopOpacity="0.7" />
                    </linearGradient>
                  </defs>

                  {/* Back folder body with tab */}
                  <path
                    d="M14 34 C14 23 23 14 34 14 L88 14 C96 14 101 18 106 25 L114 34 L206 34 C217 34 226 43 226 54 L226 154 C226 165 217 174 206 174 L34 174 C23 174 14 165 14 154 Z"
                    fill="url(#copperFolderBack)"
                    stroke="url(#copperRim)"
                    strokeWidth="1.6"
                  />

                  {/* Peeking ivory document sheets inside folder */}
                  <g
                    style={{
                      transform: isDrawerVisible ? 'translateY(-16px)' : 'translateY(0px)',
                      transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <rect
                      x="28"
                      y="38"
                      width="184"
                      height="90"
                      rx="8"
                      fill="#FFF7ED"
                      stroke="#D97706"
                      strokeOpacity="0.35"
                      strokeWidth="1.2"
                    />
                    <rect x="44" y="54" width="68" height="4" rx="2" fill="#B91C1C" opacity="0.82" />
                    <rect x="120" y="54" width="44" height="4" rx="2" fill="#D97706" opacity="0.72" />
                  </g>

                  {/* Front brushed dark-copper metallic flap */}
                  <rect
                    x="14"
                    y="62"
                    width="212"
                    height="112"
                    rx="18"
                    fill="url(#copperFolderFront)"
                    stroke="url(#copperRim)"
                    strokeWidth="1.8"
                    style={{
                      transformOrigin: '50% 100%',
                      transform: isDrawerVisible ? 'scaleY(0.9) skewX(-2deg)' : 'scaleY(1)',
                      transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  {/* Fine brushed metallic highlight */}
                  <rect
                    x="26"
                    y="70"
                    width="188"
                    height="2"
                    rx="1"
                    fill="#FDE68A"
                    opacity="0.4"
                  />
                  {/* Subtle centered four-point emblem */}
                  <path
                    d="M120 103 C121.6 113.5 124.5 116.4 135 118 C124.5 119.6 121.6 122.5 120 133 C118.4 122.5 115.5 119.6 105 118 C115.5 116.4 118.4 113.5 120 103 Z"
                    fill="#F59E0B"
                    opacity="0.85"
                  />
                </svg>
              </div>

              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-[#1C100D] transition-colors group-hover:text-[#B45309] dark:text-[#FFF7ED] dark:group-hover:text-[#FDE68A]">
                {isDrawerVisible ? (
                  <>
                    <FolderOpen className="h-4 w-4 text-[#B91C1C] dark:text-[#F87171]" aria-hidden="true" />
                    {t.closeFolder}
                  </>
                ) : (
                  <>
                    <Folder className="h-4 w-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
                    {t.openFolder}
                  </>
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Synced Search & Filter Bar */}
        <div className="mx-auto mt-10 max-w-[920px]">
          <SearchFilterBar
            lang={lang}
            query={searchQuery}
            activeCategories={activeCategories}
            categoryCounts={categoryCounts}
            shownCount={filteredPdfProjects.length}
            totalCount={allPdfProjects.length}
            accentHex={accentHex}
            onQueryChange={(val) => {
              onSearchChange(val);
              if (!folderOpen && val.trim().length > 0) setFolderOpen(true);
            }}
            onToggleCategory={(cat) => {
              onToggleCategory(cat);
              if (!folderOpen && cat !== 'all') setFolderOpen(true);
            }}
            onClear={onClearFilter}
          />
        </div>

        {/* Expanded Folder Contents Drawer */}
        {isDrawerVisible && (
          <div
            id="assignment-files-drawer"
            data-testid="files-drawer"
            className="obsidian-glass mx-auto mt-6 max-w-[920px] rounded-2xl p-5 text-left sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B45309]/18 pb-4 dark:border-[#F59E0B]/18">
              <div>
                <h2 className="font-serif-accent text-xl font-bold text-[#1C100D] dark:text-[#FFF7ED]">
                  {t.drawerTitle}
                </h2>
                <p className="mt-0.5 text-xs text-[#1C100D]/62 dark:text-[#FFF7ED]/60">
                  {profile.fullName} · MSSV {profile.studentId} · {filteredPdfProjects.length}/{allPdfProjects.length} PDF
                </p>
              </div>
              <span className="font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#B45309] dark:text-[#FBBF24]">
                {UI_TEXT[lang].roadmap.completed}
              </span>
            </div>

            {filteredPdfProjects.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-serif-accent text-lg font-bold text-[#1C100D] dark:text-[#FFF7ED]">
                  {pt.emptyTitle}
                </p>
                <p className="mt-1.5 text-xs text-[#1C100D]/65 dark:text-[#FFF7ED]/65">
                  {pt.emptyDesc}
                </p>
                <button
                  type="button"
                  onClick={onClearFilter}
                  className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#B45309]/35 px-4 text-xs font-semibold text-[#B45309] hover:bg-[#B45309] hover:text-[#FFF7ED] dark:border-[#F59E0B]/40 dark:text-[#FDE68A] dark:hover:bg-[#F59E0B] dark:hover:text-[#070403] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  {pt.clearFilter}
                </button>
              </div>
            ) : (
              <>
                {/* #19 Sortable Header Controls & #24 Select All */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#B45309]/14 pb-2.5 text-[10.5px] font-mono-tabular uppercase tracking-[0.14em] text-[#1C100D]/65 dark:border-[#FFF7ED]/10 dark:text-[#FDE68A]/70">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={
                        filteredPdfProjects.length > 0 &&
                        filteredPdfProjects.every((p) => selectedIds.includes(p.id))
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds(filteredPdfProjects.map((p) => p.id));
                        } else {
                          setSelectedIds([]);
                        }
                      }}
                      className="h-3.5 w-3.5 accent-[#F59E0B]"
                    />
                    <span>{lang === 'vi' ? 'Chọn tất cả' : 'Select all'}</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { key: 'week', vi: 'Tuần', en: 'Week' },
                        { key: 'pages', vi: 'Số trang', en: 'Pages' },
                        { key: 'size', vi: 'Dung lượng', en: 'Size' },
                        { key: 'date', vi: 'Ngày nộp', en: 'Date' },
                      ] as const
                    ).map((col) => {
                      const active = sortKey === col.key;
                      return (
                        <button
                          key={col.key}
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className={`inline-flex items-center gap-0.5 rounded-full border px-2.5 py-1 transition-colors cursor-pointer ${
                            active
                              ? 'border-[#F59E0B] bg-[#F59E0B]/18 text-[#B45309] dark:text-[#FDE68A]'
                              : 'border-transparent hover:border-[#F59E0B]/35'
                          }`}
                        >
                          {lang === 'vi' ? col.vi : col.en}
                          {active &&
                            (sortDir === 'asc' ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            ))}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <ul className="mt-1 divide-y divide-[#B45309]/12 dark:divide-[#FFF7ED]/10">
                  {filteredPdfProjects.map((project) => {
                    const pageCount = PDF_PAGE_COUNTS[project.id];
                    const meta = WEEK_META.find((m) => m.id === project.id);
                    const displayTitle = lang === 'en' && meta ? meta.enTitle : project.title;
                    const fileName =
                      project.evidencePdfName || `Bài tập tuần ${Number(project.index)} - Nguyễn Tuấn Hưng.pdf`;
                    const checked = selectedIds.includes(project.id);
                    const info = headMeta[project.id];
                    const dateIso = ASSIGNMENT_DATES[project.id];

                    return (
                      <li
                        key={project.id}
                        onMouseMove={(e) => {
                          if (window.matchMedia?.('(pointer: fine)').matches) {
                            setHoverPreview({ project, x: e.clientX, y: e.clientY });
                          }
                        }}
                        onMouseLeave={() => setHoverPreview(null)}
                        className="optics-archive-row flex flex-col gap-3 px-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSelect(project.id)}
                            aria-label={`Chọn ${fileName}`}
                            className="mt-3 h-3.5 w-3.5 shrink-0 accent-[#F59E0B]"
                          />
                          <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E11D2E]/40 bg-[#991B1B]/90 font-mono-tabular text-[10px] font-semibold text-[#FFF7ED]">
                            PDF
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-semibold text-[#1C100D] dark:text-[#FFF7ED]">
                                <HighlightText text={fileName} query={searchQuery} />
                              </p>
                              {viewedIds.includes(project.id) && (
                                <span
                                  data-testid={`files-viewed-${project.index}`}
                                  title={lang === 'vi' ? 'Đã xem' : 'Viewed'}
                                  aria-label={lang === 'vi' ? 'Đã xem' : 'Viewed'}
                                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B] shadow-[0_0_8px_rgba(245,158,11,0.85)]"
                                />
                              )}
                              {info?.ok && (
                                <span
                                  title={lang === 'vi' ? 'Tệp gốc hợp lệ' : 'Verified original file'}
                                  className="inline-flex items-center gap-1 rounded border border-[#10B981]/30 bg-[#10B981]/10 px-1.5 py-0.5 font-mono-tabular text-[9.5px] font-semibold text-[#059669] dark:text-[#6EE7B7]"
                                >
                                  <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
                                  {formatMb(info.bytes)}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[#1C100D]/62 dark:text-[#FFF7ED]/60">
                              {t.week} {Number(project.index)} ·{' '}
                              <HighlightText text={displayTitle} query={searchQuery} />
                              {pageCount ? ` · ${pageCount} ${t.pages}` : ''}
                              {dateIso ? ` · ${formatLocaleDate(dateIso, lang)}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pl-4">
                          <button
                            type="button"
                            onClick={() => setPreviewProject(project)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#B45309]/25 bg-transparent px-3.5 text-xs font-semibold text-[#1C100D] transition-colors hover:border-[#B45309] hover:text-[#B45309] dark:border-[#F59E0B]/30 dark:text-[#FFF7ED] dark:hover:border-[#F59E0B] dark:hover:bg-[#F59E0B]/15 dark:hover:text-[#FDE68A] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.viewPdf}
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenProject(project.id)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#1C100D]/20 bg-transparent px-3.5 text-xs font-semibold text-[#1C100D] transition-colors hover:bg-[#1C100D] hover:text-[#FFF7ED] dark:border-white/20 dark:text-[#FFF7ED] dark:hover:bg-[#FFF7ED] dark:hover:text-[#070403] cursor-pointer"
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.openPage}
                          </button>

                          <a
                            href={safeAssetUrl(project.evidencePdfUrl!)}
                            download={fileName}
                            className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#991B1B] to-[#D97706] px-3.5 text-xs font-semibold text-[#FFF7ED] transition-opacity hover:opacity-90"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.downloadPdf}
                          </a>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}
      </section>

      {/* #36 Floating Desktop Hover Cover Preview Card */}
      {hoverPreview && (
        <div
          aria-hidden="true"
          className="no-print pointer-events-none fixed z-[85] hidden w-[132px] overflow-hidden rounded-lg border border-[#F59E0B]/45 bg-[#0A0504] p-1 shadow-2xl md:block"
          style={{
            left: `${Math.min(window.innerWidth - 156, hoverPreview.x + 22)}px`,
            top: `${Math.max(16, Math.min(window.innerHeight - 196, hoverPreview.y - 84))}px`,
          }}
        >
          <div className="h-[162px] w-full">
            <RisographPoster
              artId={hoverPreview.project.artId}
              posterWord={hoverPreview.project.posterWord}
              index={hoverPreview.project.index}
              studioName={profile.studioName}
            />
          </div>
        </div>
      )}

      {/* Preview PDF Modal — keeps real PDF pages readable on crisp white paper inside obsidian chrome */}
      {previewProject && previewProject.evidencePdfUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewProject.evidencePdfName || previewProject.title}`}
          onClick={() => setPreviewProject(null)}
          className="no-print fixed inset-0 z-[100] flex items-center justify-center bg-[#070403]/92 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-[980px] flex-col overflow-hidden rounded-2xl border border-[#F59E0B]/30 bg-[#140A08] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#F59E0B]/20 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#FFF7ED]">
                  {previewProject.evidencePdfName || previewProject.title}
                </p>
                <p className="truncate text-xs text-[#FFF7ED]/60">
                  {t.week} {Number(previewProject.index)} · {previewProject.title}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={safeAssetUrl(previewProject.evidencePdfUrl)}
                  download={
                    previewProject.evidencePdfName || `bai-tap-tuan-${Number(previewProject.index)}.pdf`
                  }
                  className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#991B1B] to-[#D97706] px-3.5 text-xs font-semibold text-[#FFF7ED] hover:brightness-110"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.downloadPdf}
                </a>
                <button
                  type="button"
                  aria-label="Close PDF preview"
                  onClick={() => setPreviewProject(null)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#F59E0B]/30 bg-transparent text-[#FFF7ED] hover:bg-[#F59E0B] hover:text-[#070403] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto bg-[#0B0605] p-4 sm:p-6">
              <PdfCanvasViewer
                url={safeAssetUrl(previewProject.evidencePdfUrl)}
                fileName={
                  previewProject.evidencePdfName || `bai-tap-tuan-${Number(previewProject.index)}.pdf`
                }
                zoomed={false}
              />
            </div>
          </div>
        </div>
      )}

      <ZineFooter
        studioName={profile.studioName}
        volumeIndex="04"
        nextLabel={UI_TEXT[lang].nav.mystery}
        nextPage="mystery"
        accentHex={accentHex}
        onAccentTextHex={onAccentTextHex}
        lang={lang}
        onNavigate={onNavigate}
        onNotify={onNotify}
      />
    </div>
  );
}
