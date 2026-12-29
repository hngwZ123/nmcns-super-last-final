import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlignLeft,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  FileCode2,
  FileText,
  Flame,
  Lightbulb,
  Maximize2,
  Minimize2,
  NotebookPen,
  Printer,
  Wrench,
  X,
} from 'lucide-react';
import { UI_TEXT, WEEK_META, type Lang } from '../../i18n/translations';
import type { EvidenceImage, EvidenceItem, ThemeMode, ZineProfile, ZineProject } from '../../types/zine';
import { BEHIND_THE_SCENES_NOTES } from '../../utils/behindTheScenes';
import {
  ASSIGNMENT_DATES,
  ASSIGNMENT_PULL_QUOTES,
  formatLocaleDate,
  formatWeekLabel,
} from '../../utils/formatters';
import { safeVibrate } from '../../utils/haptics';
import { getAccentHexOnDark, getSurfaceForTheme, wrapIndex } from '../../utils/zine';
import { SafeMedia } from '../common/SafeMedia';
import type { ToastOptions } from '../common/ToastProvider';
import { AmbientPaletteStrip } from './AmbientPaletteStrip';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { DetailMiniToc } from './DetailMiniToc';
import { GlossaryText } from './GlossaryText';
import { LightboxModal } from './LightboxModal';
import { PdfCanvasViewer } from './PdfCanvasViewer';
import { RisographPoster } from './RisographPoster';
import { ScrambleText } from './ScrambleText';
import { SkillGraphDrawer } from './SkillGraphDrawer';

const REPORT_FONT_SIZES = [14, 16, 18, 20] as const;
const FONT_SIZE_KEY = 'obsidian_report_font_idx_v1';
const MEASURE_KEY = 'obsidian_reading_measure_v1';
const DYSLEXIA_KEY = 'obsidian_dyslexia_mode_v1';
const AMBER_SOFT_KEY = 'obsidian_amber_soft_v1';

function loadFontIdx(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = Number(window.localStorage.getItem(FONT_SIZE_KEY));
    if (Number.isInteger(raw) && raw >= 0 && raw < REPORT_FONT_SIZES.length) {
      return raw;
    }
  } catch {
    // Ignore storage restrictions
  }
  return 0;
}

function loadBoolPref(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function detectEvidenceKind(url: string, fileName?: string): 'pdf' | 'image' | 'text' {
  const target = (fileName || url).toLowerCase();
  if (target.endsWith('.pdf')) return 'pdf';
  if (/\.(png|jpe?g|webp|gif|svg)$/.test(target)) return 'image';
  return 'text';
}

function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface ProjectDetailViewProps {
  profile: ZineProfile;
  projects: ZineProject[];
  project: ZineProject;
  themeMode: ThemeMode;
  lang: Lang;
  zenMode?: boolean;
  onToggleZen?: () => void;
  onBackToProjects: () => void;
  onSelectProject: (projectId: string) => void;
  onPrintSingle?: () => void;
  onNotify?: (msg: string, options?: ToastOptions) => void;
  onLightboxOpenChange?: (open: boolean) => void;
}

export function ProjectDetailView({
  profile,
  projects,
  project,
  themeMode,
  lang,
  zenMode: zenModeProp,
  onToggleZen,
  onBackToProjects,
  onSelectProject,
  onPrintSingle,
  onNotify,
  onLightboxOpenChange,
}: ProjectDetailViewProps) {
  const hasRichItems = project.evidencePages.some((ep) => ep.items && ep.items.length > 0);
  const allImages: EvidenceImage[] = project.evidencePages.flatMap((ep) =>
    (ep.items ?? []).flatMap((item) => item.images ?? []),
  );
  const defaultViewerMode: 'doc' | 'file' | 'pages' | 'pdf' = hasRichItems
    ? 'doc'
    : project.evidenceFileUrl
      ? 'file'
      : 'pages';

  const [pageIdx, setPageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [viewerMode, setViewerMode] = useState<'doc' | 'file' | 'pages' | 'pdf'>(defaultViewerMode);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [fileText, setFileText] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [fontIdx, setFontIdx] = useState<number>(loadFontIdx);
  const [narrowMeasure, setNarrowMeasure] = useState<boolean>(() => loadBoolPref(MEASURE_KEY));
  const [dyslexiaMode, setDyslexiaMode] = useState<boolean>(() => loadBoolPref(DYSLEXIA_KEY));
  const [amberSoft, setAmberSoft] = useState<boolean>(() => loadBoolPref(AMBER_SOFT_KEY));
  const [internalZen, setInternalZen] = useState(false);
  const zenMode = zenModeProp ?? internalZen;
  const toggleZen = useCallback(() => {
    if (onToggleZen) {
      onToggleZen();
    } else {
      setInternalZen((v) => !v);
    }
    safeVibrate(8);
  }, [onToggleZen]);
  const [obstacleOpen, setObstacleOpen] = useState(true);
  const [handlingOpen, setHandlingOpen] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [resumeSectionId, setResumeSectionId] = useState<string | null>(null);
  const reportFontPx = REPORT_FONT_SIZES[fontIdx];

  useEffect(() => {
    try {
      window.localStorage.setItem(FONT_SIZE_KEY, String(fontIdx));
    } catch {
      // Ignore storage restrictions
    }
  }, [fontIdx]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MEASURE_KEY, narrowMeasure ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
  }, [narrowMeasure]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DYSLEXIA_KEY, dyslexiaMode ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
  }, [dyslexiaMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AMBER_SOFT_KEY, amberSoft ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
  }, [amberSoft]);

  const evidenceKind = project.evidenceFileUrl
    ? detectEvidenceKind(project.evidenceFileUrl, project.evidenceFileName)
    : null;

  useEffect(() => {
    const rich = project.evidencePages.some((ep) => ep.items && ep.items.length > 0);
    setViewerMode(rich ? 'doc' : project.evidenceFileUrl ? 'file' : 'pages');
    setPageIdx(0);
    setZoomed(false);
    setLightboxIdx(null);
    setCopied(false);
    setFileText(null);
    setFileSize(null);
    setFileError(null);

    if (!project.evidenceFileUrl || detectEvidenceKind(project.evidenceFileUrl, project.evidenceFileName) !== 'text') {
      return;
    }

    const controller = new AbortController();
    fetch(project.evidenceFileUrl, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await res.arrayBuffer();
        const decoded = new TextDecoder('utf-8').decode(buf).replace(/^\uFEFF/, '');
        setFileSize(buf.byteLength);
        setFileText(decoded);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setFileError('Không tải được nội dung tệp đính kèm.');
      });

    return () => controller.abort();
  }, [project.id, project.evidenceFileUrl, project.evidenceFileName, project.evidencePages]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : wrapIndex(prev + 1, allImages.length)));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) => (prev === null ? null : wrapIndex(prev - 1, allImages.length)));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIdx, allImages.length]);

  useEffect(() => {
    onLightboxOpenChange?.(lightboxIdx !== null);
    return () => {
      onLightboxOpenChange?.(false);
    };
  }, [lightboxIdx, onLightboxOpenChange]);

  const isDark = themeMode === 'dark';
  const currentIdx = projects.findIndex((p) => p.id === project.id);
  const prevProject = projects[wrapIndex(currentIdx - 1, projects.length)];
  const nextProject = projects[wrapIndex(currentIdx + 1, projects.length)];
  const safePageIdx = wrapIndex(pageIdx, project.evidencePages.length);
  const currentEvidence = project.evidencePages[safePageIdx];
  const meta = WEEK_META.find((m) => m.id === project.id);
  const t = UI_TEXT[lang].detail;

  const displayCategory = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
  const displayTitle = lang === 'en' && meta ? meta.enTitle : project.title;
  const displaySubtitle = lang === 'en' && meta ? meta.enSubtitle : project.subtitle;
  const displayTask = lang === 'en' && meta ? meta.enTask : project.taskDescription;
  const displaySteps = lang === 'en' && meta ? meta.enSteps : project.readingSteps;
  const displayResult = lang === 'en' && meta ? meta.enResult : project.resultNote;
  const displayObstacle = lang === 'en' && meta ? meta.enObstacle : project.obstacleNote;
  const displayHandling = lang === 'en' && meta ? meta.enHandling : project.handlingNote;
  const displayKeywords = lang === 'en' && meta ? meta.roadmapTags.en : project.keywords;

  const heroSurface = getSurfaceForTheme(project.bannerBgHex, project.accentHex, themeMode);
  const pAccent = getAccentHexOnDark(project.accentHex, themeMode);

  const handlePrint = () => {
    if (onPrintSingle) {
      onPrintSingle();
    } else {
      window.print();
    }
  };

  const dateIso = ASSIGNMENT_DATES[project.id];
  const formattedDate = dateIso ? formatLocaleDate(dateIso, lang) : '';
  const pullQuote = ASSIGNMENT_PULL_QUOTES[project.id]?.[lang];
  const btsNote = BEHIND_THE_SCENES_NOTES[project.id];
  const nextMeta = WEEK_META.find((m) => m.id === nextProject.id);
  const nextDisplayTitle = lang === 'en' && nextMeta ? nextMeta.enTitle : nextProject.title;
  const nextDisplayCategory = lang === 'en' && nextMeta ? nextMeta.enCategoryLabel : nextProject.categoryLabel;

  // #25 Total word count -> ~200 wpm live remaining reading time
  const totalWordCount = useMemo(() => {
    const pieces: string[] = [
      displayTask,
      displayResult,
      displayObstacle,
      displayHandling,
      ...displaySteps.map((s) => `${s.label} ${s.detail}`),
    ];
    for (const ep of project.evidencePages) {
      if (ep.items && ep.items.length > 0) {
        for (const it of ep.items) {
          if (it.text) pieces.push(it.text);
          if (it.subLines) pieces.push(it.subLines.join(' '));
        }
      } else if (ep.lines) {
        pieces.push(ep.lines.join(' '));
      }
    }
    return pieces.join(' ').trim().split(/\s+/).filter(Boolean).length;
  }, [displayTask, displayResult, displayObstacle, displayHandling, displaySteps, project.evidencePages]);

  const totalReadMinutes = Math.max(1, Math.round(totalWordCount / 200));
  const remainingMinutes = Math.max(1, Math.ceil(totalReadMinutes * (1 - readProgress)));

  const sectionLabels = useMemo<Record<string, string>>(
    () => ({
      'sec-task': lang === 'vi' ? 'Đề bài' : 'Objective',
      'sec-steps': lang === 'vi' ? 'Quy trình' : 'Workflow',
      'sec-insights': lang === 'vi' ? 'Kết quả & Xử lý' : 'Outcomes',
      'minh-chung-viewer': lang === 'vi' ? 'Minh chứng' : 'Evidence',
    }),
    [lang],
  );

  // Track reading progress for #25 remaining-time pill
  useEffect(() => {
    let rafId: number | null = null;
    let lastPct = -1;
    let docHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const measure = () => {
      docHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const flush = () => {
      rafId = null;
      const pct = docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 1;
      if (Math.abs(pct - lastPct) >= 0.015 || pct === 0 || pct === 1) {
        lastPct = pct;
        setReadProgress(pct);
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(flush);
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    flush();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [project.id]);

  // #24 Smart Scroll Position Memory (sessionStorage per assignment)
  useEffect(() => {
    const storageKey = `scroll_mem_${project.id}`;
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved && saved !== 'sec-task' && sectionLabels[saved]) {
        setResumeSectionId(saved);
      } else {
        setResumeSectionId(null);
      }
    } catch {
      setResumeSectionId(null);
    }

    if (typeof IntersectionObserver === 'undefined') return;
    const sectionIds = ['sec-task', 'sec-steps', 'sec-insights', 'minh-chung-viewer'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topId = visible[0]?.target.id;
        if (!topId) return;
        try {
          window.sessionStorage.setItem(storageKey, topId);
        } catch {
          // Ignore storage restrictions
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0.05 },
    );

    const timer = window.setTimeout(() => {
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [project.id, sectionLabels]);

  // Keyboard shortcuts: Esc (exit Zen first, else back to grid), ArrowLeft (prev week), ArrowRight (next week)
  useEffect(() => {
    if (lightboxIdx !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (zenMode) {
          toggleZen();
        } else {
          onBackToProjects();
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setPageIdx(0);
        setZoomed(false);
        onSelectProject(nextProject.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setPageIdx(0);
        setZoomed(false);
        onSelectProject(prevProject.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, zenMode, toggleZen, onBackToProjects, onSelectProject, nextProject.id, prevProject.id]);

  const handleJump = (targetId: string) => {
    setPageIdx(0);
    setZoomed(false);
    setLightboxIdx(null);
    onSelectProject(targetId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyFile = async () => {
    if (!fileText) return;
    try {
      await navigator.clipboard.writeText(fileText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const openLightboxBySrc = (src: string) => {
    const idx = allImages.findIndex((img) => img.src === src);
    if (idx >= 0) setLightboxIdx(idx);
  };

  const renderEvidenceItems = (items: EvidenceItem[]) => (
    <div className="space-y-4">
      {items.map((item, idx) => (
        <div key={idx} className="space-y-2.5">
          {item.text && (
            <p
              className={`whitespace-pre-wrap leading-[1.75] text-[#0B0F17] ${
                item.bold ? 'font-bold' : ''
              }`}
              style={{ fontSize: `${reportFontPx}px` }}
            >
              {item.text}
            </p>
          )}
          {item.subLines && item.subLines.length > 0 && (
            <div className="space-y-1.5 leading-[1.75] text-[#0B0F17]" style={{ fontSize: `${reportFontPx}px` }}>
              {item.subLines.map((sub, sIdx) => (
                <p key={sIdx} className="whitespace-pre-wrap">
                  {sub}
                </p>
              ))}
            </div>
          )}
          {item.table && (
            <div className="overflow-x-auto pt-1">
              <table
                className={`w-full border-collapse border border-[#0B0F17]/30 text-left text-[11.5px] leading-[1.55] text-[#0B0F17] ${
                  item.table.headers.length >= 6 ? 'min-w-[780px]' : ''
                }`}
              >
                {item.table.headers.length > 0 && (
                  <thead>
                    <tr className="bg-[#F1F5F9]">
                      {item.table.headers.map((head, hIdx) => (
                        <th
                          key={hIdx}
                          className="border border-[#0B0F17]/30 px-2.5 py-2 font-bold align-top whitespace-pre-wrap"
                        >
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {item.table.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="even:bg-[#F8FAFC]">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="border border-[#0B0F17]/25 px-2.5 py-2 align-top whitespace-pre-wrap"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {item.images && item.images.length > 0 && (
            <div className="space-y-3 pt-1">
              {item.images.map((img, iIdx) => (
                <figure key={img.src} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => openLightboxBySrc(img.src)}
                    aria-label={img.caption ? `Phóng to ${img.caption}` : `Phóng to ảnh ${iIdx + 1}`}
                    className="mx-auto block w-fit max-w-full overflow-hidden rounded border border-[#0B0F17]/15 bg-[#0B0F17] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] cursor-pointer"
                  >
                    <SafeMedia
                      src={img.src}
                      alt={img.caption || `Ảnh minh chứng ${iIdx + 1}`}
                      loading="lazy"
                      className="block max-w-full h-auto"
                    />
                  </button>
                  {img.caption && (
                    <figcaption className="text-center text-[11.5px] italic text-[#0B0F17]/60">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const rawLines = fileText ? fileText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n') : [];

  return (
    <div>
      {/* Running Zine Line */}
      <div className="flex items-center justify-between border-b border-[#B45309]/18 px-6 py-3.5 text-[10px] font-mono-tabular font-medium tracking-[0.22em] uppercase text-[#1C100D]/60 dark:border-[#F59E0B]/18 dark:text-[#FFF7ED]/55 sm:px-10">
        <span className="inline-flex items-center gap-2.5">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: pAccent }} />
          {t.issuePrefix} {project.index}
        </span>
        <ScrambleText text={`VOL. ${project.index} / ${String(projects.length).padStart(2, '0')}`} />
      </div>

      {/* Minimal Breadcrumb Trail */}
      {!zenMode && (
        <nav
          aria-label="Breadcrumb"
          data-testid="detail-breadcrumb"
          className="no-print flex flex-wrap items-center gap-1.5 px-6 pt-4 pb-1 text-xs uppercase tracking-[0.14em] text-[#78350F]/72 dark:text-[#FDE68A]/58 sm:px-10"
        >
          <button
            type="button"
            onClick={onBackToProjects}
            className="transition-colors hover:text-[#B45309] dark:hover:text-[#FBBF24] cursor-pointer"
          >
            {t.backToProjects}
          </button>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
          <span className="font-mono-tabular whitespace-nowrap">
            {UI_TEXT[lang].roadmap.weekLabel} {project.index}
          </span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
          <span className="font-medium text-[#B45309] dark:text-[#F59E0B] truncate max-w-[260px] sm:max-w-none">
            {displayCategory}
          </span>
        </nav>
      )}

      {/* #24 Smart Scroll Position Memory Resume Pill */}
      {resumeSectionId && !zenMode && (
        <div
          data-testid="resume-reading-pill"
          className="no-print mx-6 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-4 py-2 text-xs text-[#1C100D] dark:text-[#FDE68A] sm:mx-10"
        >
          <span className="inline-flex items-center gap-2">
            <BookmarkCheck className="h-3.5 w-3.5 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
            {lang === 'vi'
              ? `Tiếp tục đọc từ mục “${sectionLabels[resumeSectionId]}”?`
              : `Resume reading at “${sectionLabels[resumeSectionId]}”?`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const target = document.getElementById(resumeSectionId);
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setResumeSectionId(null);
              }}
              className="rounded-full bg-[#F59E0B] px-3 py-1 text-[11px] font-bold text-[#070403] hover:brightness-110 cursor-pointer"
            >
              {lang === 'vi' ? 'Đi tới' : 'Jump'}
            </button>
            <button
              type="button"
              onClick={() => setResumeSectionId(null)}
              aria-label={lang === 'vi' ? 'Bỏ qua' : 'Dismiss'}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#F59E0B]/20 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <section className="px-6 pt-4 sm:px-10">
        <div
          className="obsidian-glass grid grid-cols-1 items-center gap-8 rounded-2xl p-6 sm:grid-cols-12 sm:p-9"
          style={{
            backgroundColor: heroSurface.bg,
            borderColor: heroSurface.border,
          }}
        >
          <div className="flex justify-center sm:col-span-4">
            <div
              className="h-[248px] w-[190px] -rotate-2 sm:h-[268px] sm:w-[206px]"
              style={{ viewTransitionName: `project-art-${project.id}` }}
            >
              <RisographPoster
                artId={project.artId}
                posterWord={project.posterWord}
                index={project.index}
                studioName={profile.studioName}
              />
            </div>
          </div>

          <div className="sm:col-span-8">
            <p
              className="font-mono-tabular text-[10.5px] font-medium tracking-[0.2em] uppercase"
              style={{ color: heroSurface.accent }}
            >
              {formatWeekLabel(project.index, lang)} / {displayCategory}
              {formattedDate ? ` · ${formattedDate}` : ''}
            </p>
            <h1
              className="font-serif-accent mt-2 text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
              style={{ color: heroSurface.text, viewTransitionName: `project-title-${project.id}` }}
            >
              {displayTitle}
            </h1>
            <p className="mt-3 max-w-[54ch] text-sm leading-relaxed sm:text-[15px]" style={{ color: heroSurface.muted }}>
              {displaySubtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const target = document.getElementById('minh-chung-viewer');
                  if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                className="cover-btn-sweep inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#FDE68A]/50 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-5 py-2 text-xs font-semibold text-[#FFF7ED] shadow-[0_0_22px_-4px_rgba(234,88,12,0.45)] transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                {hasRichItems
                  ? allImages.length > 0
                    ? `${lang === 'vi' ? 'Minh chứng' : 'Evidence'} · .docx (${allImages.length})`
                    : `${lang === 'vi' ? 'Minh chứng' : 'Evidence'} · .docx`
                  : project.evidenceFileUrl
                    ? `${lang === 'vi' ? 'Minh chứng · Tệp gốc' : 'Evidence · File'}`
                    : `${lang === 'vi' ? 'Minh chứng' : 'Evidence'} · ${project.evidencePages.length}`}
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-transparent px-4 py-2 text-xs font-semibold text-[#1C100D] hover:border-[#F59E0B] hover:text-[#B45309] dark:text-[#FFF7ED] dark:hover:bg-[#F59E0B]/15 dark:hover:text-[#FDE68A] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                {t.printSingle}
              </button>
              <button
                type="button"
                onClick={toggleZen}
                data-testid="zen-mode-toggle"
                aria-pressed={zenMode}
                className={`no-print inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  zenMode
                    ? 'border-[#F59E0B] bg-[#F59E0B] text-[#070403]'
                    : 'border-[#F59E0B]/30 bg-transparent text-[#1C100D] hover:border-[#F59E0B] dark:text-[#FFF7ED]/85 dark:hover:bg-[#F59E0B]/15'
                }`}
              >
                {zenMode ? <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />}
                {zenMode
                  ? lang === 'vi'
                    ? 'Thoát Zen'
                    : 'Exit Zen'
                  : lang === 'vi'
                    ? 'Chế độ Zen'
                    : 'Zen Mode'}
              </button>
            </div>

            {/* #20 Ambient Palette Strip extracted from week artwork */}
            <div className="no-print mt-5">
              <AmbientPaletteStrip
                projectId={project.id}
                sampleImageSrc={allImages[0]?.src}
                lang={lang}
                onNotify={onNotify}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Sub-nav Strip */}
      {!zenMode && (
        <div className="no-print mx-6 mt-5 flex flex-col gap-2 border-b border-[#B45309]/18 pb-4 dark:border-[#F59E0B]/18 sm:mx-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToProjects}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#1C100D]/72 hover:text-[#B45309] dark:text-[#FFF7ED]/72 dark:hover:text-[#FDE68A] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.backToProjects}
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {projects.map((p) => {
                const active = p.id === project.id;
                const bg = getAccentHexOnDark(p.accentHex, themeMode);
                const activeBg = isDark ? (bg === '#F87171' ? '#E11D2E' : bg) : bg;
                const fg = isDark ? (activeBg === '#E11D2E' ? '#FFF7ED' : '#070403') : '#FFF7ED';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleJump(p.id)}
                    className={`font-mono-tabular min-h-[30px] min-w-[32px] rounded-full px-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? ''
                        : 'border border-[#B45309]/20 bg-transparent text-[#1C100D]/68 hover:border-[#B45309] dark:border-[#F59E0B]/20 dark:text-[#FFF7ED]/68 dark:hover:border-[#F59E0B]'
                    }`}
                    style={active ? { backgroundColor: activeBg, color: fg } : undefined}
                  >
                    {p.index}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleJump(nextProject.id)}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#1C100D]/72 hover:text-[#B45309] dark:text-[#FFF7ED]/72 dark:hover:text-[#FDE68A] cursor-pointer"
            >
              {t.nextArticle}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-center font-mono-tabular text-[10px] tracking-[0.12em] text-[#1C100D]/45 dark:text-[#FFF7ED]/40">
            {t.shortcutHint}
          </p>
        </div>
      )}

      {/* Main report body + sticky right-hand Mini-TOC (desktop only) */}
      <div
        className={`px-6 py-10 sm:px-10 ${
          zenMode ? 'flex justify-center' : 'lg:grid lg:grid-cols-[minmax(0,1fr)_168px] lg:gap-8 lg:items-start'
        }`}
      >
        <div
          className={`min-w-0 ${zenMode || narrowMeasure ? 'mx-auto max-w-[65ch]' : ''} ${
            dyslexiaMode ? 'dyslexia-mode' : ''
          } ${amberSoft ? 'amber-soft-reading rounded-2xl p-4 sm:p-6' : ''}`}
        >
          {/* Đề bài / Mục tiêu */}
          <section id="sec-task" className="scroll-mt-24">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <p
                  className="font-mono-tabular text-[10px] font-medium tracking-[0.2em] uppercase"
                  style={{ color: pAccent }}
                >
                  {t.taskLabel}
                </p>
                <h2 className="font-serif-accent mt-2 text-2xl font-bold leading-snug text-[#1C100D] dark:text-[#FFF7ED]">
                  {lang === 'en' && meta ? meta.enTitle : project.questionHeadline}
                </h2>
              </div>

              <div className="md:col-span-7">
                <p className="leading-[1.82] text-[#1C100D]/80 dark:text-[#FFF7ED]/78" style={{ fontSize: `${reportFontPx}px` }}>
                  <GlossaryText text={displayTask} lang={lang} />
                </p>
                {/* #28 Clickable skill/tool chips opening cross-week drawer */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {displayKeywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => setSelectedSkill(kw)}
                      className="rounded-full border border-[#B45309]/25 bg-[#FEF3C7]/45 px-2.5 py-0.5 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.12em] text-[#B45309] transition-colors hover:border-[#F59E0B] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10 dark:text-[#FDE68A] dark:hover:bg-[#F59E0B]/20 cursor-pointer"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* #14 Editorial Pull-Quote Breakout (Weeks 3 & 4) */}
            {pullQuote && (
              <blockquote className="my-8 border-l-[3px] border-[#F59E0B] bg-[#F59E0B]/6 px-5 py-4 font-serif-accent text-lg italic leading-relaxed text-[#1C100D] dark:text-[#FDE68A] sm:text-xl">
                {pullQuote}
              </blockquote>
            )}

            {/* Reading / Process rows */}
            <div id="sec-steps" className="mt-10 scroll-mt-24 border-t border-[#B45309]/18 pt-8 dark:border-[#F59E0B]/18">
              <h3 className="flex items-center gap-2 font-serif-accent text-xl font-bold text-[#1C100D] dark:text-[#FFF7ED]">
                <span className="font-mono-tabular text-xs" style={{ color: pAccent }}>
                  {'//'}
                </span>
                {t.stepsLabel}
              </h3>

              <ol className="mt-4 divide-y divide-[#B45309]/14 border-t border-b border-[#B45309]/14 dark:divide-[#FFF7ED]/10 dark:border-[#FFF7ED]/10">
                {displaySteps.map((step) => (
                  <li
                    key={step.num}
                    className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <div className="flex items-baseline gap-3 sm:col-span-4">
                      <span
                        className="font-mono-tabular text-xs font-semibold"
                        style={{ color: pAccent }}
                      >
                        {step.num}
                      </span>
                      <span className="text-sm font-semibold text-[#1C100D] dark:text-[#FFF7ED]">{step.label}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#1C100D]/72 dark:text-[#FFF7ED]/72 sm:col-span-8">
                      <GlossaryText text={step.detail} lang={lang} />
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* 3-Column Insight Boxes with #20 Collapsible Grid-Row Accordions */}
            <div id="sec-insights" className="mt-10 scroll-mt-24 grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="obsidian-glass rounded-xl p-5">
                <h4 className="flex items-center gap-2 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B45309] dark:text-[#FBBF24]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.resultLabel}
                </h4>
                <p className="mt-3 text-xs leading-[1.8] text-[#1C100D]/78 dark:text-[#FFF7ED]/78">
                  <GlossaryText text={displayResult} lang={lang} />
                </p>
              </div>

              <div className="obsidian-glass rounded-xl p-5">
                <button
                  type="button"
                  onClick={() => setObstacleOpen((v) => !v)}
                  aria-expanded={obstacleOpen}
                  className="flex w-full items-center justify-between gap-2 text-left font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B91C1C] dark:text-[#F87171] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.obstacleLabel}
                  </span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${obstacleOpen ? 'rotate-180' : ''}`} />
                </button>
                <div className="grid-accordion-panel" data-open={obstacleOpen ? 'true' : 'false'}>
                  <div className="grid-accordion-inner">
                    <p className="mt-3 text-xs leading-[1.8] text-[#1C100D]/78 dark:text-[#FFF7ED]/78">
                      <GlossaryText text={displayObstacle} lang={lang} />
                    </p>
                  </div>
                </div>
              </div>

              <div className="obsidian-glass rounded-xl p-5">
                <button
                  type="button"
                  onClick={() => setHandlingOpen((v) => !v)}
                  aria-expanded={handlingOpen}
                  className="flex w-full items-center justify-between gap-2 text-left font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1C100D] dark:text-[#FFF7ED] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.handlingLabel}
                  </span>
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${handlingOpen ? 'rotate-180' : ''}`} />
                </button>
                <div className="grid-accordion-panel" data-open={handlingOpen ? 'true' : 'false'}>
                  <div className="grid-accordion-inner">
                    <p className="mt-3 text-xs leading-[1.8] text-[#1C100D]/78 dark:text-[#FFF7ED]/78">
                      <GlossaryText text={displayHandling} lang={lang} />
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* #31 Behind-the-Scenes Reflection Card ("Ghi chú của Hưng") */}
            {btsNote && (
              <div
                data-testid="behind-the-scenes-card"
                className="obsidian-glass mt-8 rounded-xl border border-[#F59E0B]/28 p-5 sm:p-6"
              >
                <h4 className="flex items-center gap-2 font-serif-accent text-lg font-bold text-[#1C100D] dark:text-[#FDE68A]">
                  <NotebookPen className="h-4 w-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
                  {lang === 'vi' ? 'Ghi chú của Hưng' : 'Hung’s Behind-the-Scenes Note'}
                </h4>
                <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <dt className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B45309] dark:text-[#FBBF24]">
                      {lang === 'vi' ? 'Điều bất ngờ' : 'Surprising'}
                    </dt>
                    <dd className="mt-1.5 text-xs leading-[1.75] text-[#1C100D]/78 dark:text-[#FFF7ED]/78">
                      {btsNote.surprising[lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B91C1C] dark:text-[#F87171]">
                      {lang === 'vi' ? 'Phần tốn công nhất' : 'Most Effort'}
                    </dt>
                    <dd className="mt-1.5 text-xs leading-[1.75] text-[#1C100D]/78 dark:text-[#FFF7ED]/78">
                      {btsNote.timeConsuming[lang]}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1C100D]/75 dark:text-[#FDE68A]">
                      {lang === 'vi' ? 'Bài học đọng lại' : 'Lasting Takeaway'}
                    </dt>
                    <dd className="mt-1.5 text-xs leading-[1.75] text-[#1C100D]/78 dark:text-[#FFF7ED]/78">
                      {btsNote.takeaway[lang]}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Transfer strip */}
            <div className="obsidian-glass mt-8 flex flex-col gap-3 rounded-xl px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 shrink-0">
                <Lightbulb className="h-4 w-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
                <span className="font-serif-accent text-base font-bold text-[#1C100D] dark:text-[#FFF7ED]">
                  {project.transferLabel}
                </span>
              </div>
              <p className="max-w-[54ch] text-xs leading-relaxed text-[#1C100D]/72 dark:text-[#FFF7ED]/72 sm:text-right">
                {project.transferBody}
              </p>
            </div>
          </section>
        </div>

        {!zenMode && (
          <DetailMiniToc
            lang={lang}
            sections={[
              { id: 'sec-task', label: lang === 'vi' ? 'Đề bài' : 'Objective' },
              { id: 'sec-steps', label: lang === 'vi' ? 'Quy trình' : 'Workflow' },
              { id: 'sec-insights', label: lang === 'vi' ? 'Kết quả & Xử lý' : 'Outcomes' },
              { id: 'minh-chung-viewer', label: lang === 'vi' ? 'Minh chứng' : 'Evidence' },
            ]}
          />
        )}
      </div>

      {/* Minh chứng embedded file & paginated document viewer */}
      <section id="minh-chung-viewer" className="scroll-mt-24 border-t border-[#B45309]/18 px-6 py-10 dark:border-[#F59E0B]/18 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-serif-accent text-2xl font-bold tracking-tight text-[#1C100D] dark:text-[#FFF7ED]">
              {t.evidenceLabel}
            </h3>
            {(hasRichItems || project.evidenceFileUrl) && (
              <div
                role="tablist"
                aria-label="Chế độ xem minh chứng"
                className="no-print obsidian-glass inline-flex items-center rounded-full p-0.5"
              >
                {hasRichItems ? (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewerMode === 'doc'}
                    onClick={() => setViewerMode('doc')}
                    className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewerMode === 'doc'
                        ? 'bg-[#1C100D] text-[#FFF7ED] dark:bg-[#F59E0B] dark:text-[#070403]'
                        : 'text-[#1C100D]/70 hover:text-[#1C100D] dark:text-[#FFF7ED]/70 dark:hover:text-[#FFF7ED]'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Toàn bộ (.docx)
                  </button>
                ) : (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewerMode === 'file'}
                    onClick={() => setViewerMode('file')}
                    className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                      viewerMode === 'file'
                        ? 'bg-[#1C100D] text-[#FFF7ED] dark:bg-[#F59E0B] dark:text-[#070403]'
                        : 'text-[#1C100D]/70 hover:text-[#1C100D] dark:text-[#FFF7ED]/70 dark:hover:text-[#FFF7ED]'
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Tệp gốc
                  </button>
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewerMode === 'pages'}
                  onClick={() => setViewerMode('pages')}
                  className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewerMode === 'pages'
                      ? 'bg-[#1C100D] text-[#FFF7ED] dark:bg-[#F59E0B] dark:text-[#070403]'
                      : 'text-[#1C100D]/70 hover:text-[#1C100D] dark:text-[#FFF7ED]/70 dark:hover:text-[#FFF7ED]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Chia trang ({project.evidencePages.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewerMode === 'pdf'}
                  onClick={() => setViewerMode('pdf')}
                  className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewerMode === 'pdf'
                      ? 'bg-[#E11D2E] text-[#FFF7ED]'
                      : 'text-[#1C100D]/70 hover:text-[#1C100D] dark:text-[#FFF7ED]/70 dark:hover:text-[#FFF7ED]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  PDF gốc
                </button>
              </div>
            )}
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {viewerMode === 'pages' && (
              <>
                <label htmlFor="evidence-select" className="sr-only">
                  Chọn trang minh chứng
                </label>
                <select
                  id="evidence-select"
                  value={safePageIdx}
                  onChange={(e) => setPageIdx(Number(e.target.value))}
                  className="min-h-[36px] rounded-full border border-[#F59E0B]/25 bg-[#160C09] px-3.5 text-xs font-semibold text-[#FFF7ED]"
                >
                  {project.evidencePages.map((ep, idx) => (
                    <option key={ep.pageNumber} value={idx}>
                      Trang {ep.pageNumber} — {ep.heading.replace(/^\d+\.\s*/, '')}
                    </option>
                  ))}
                </select>
              </>
            )}

            {project.evidenceFileUrl && (
              <a
                href={project.evidenceFileUrl}
                download={project.evidenceFileName || 'minh-chung.txt'}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#B45309]/25 bg-transparent px-3.5 text-xs font-semibold text-[#1C100D] hover:border-[#B45309] dark:border-[#F59E0B]/30 dark:text-[#FFF7ED] dark:hover:border-[#F59E0B]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Tải tệp gốc
              </a>
            )}

            {/* Accessibility Font-Size Adjuster (A- | A | A+) */}
            <div
              role="group"
              aria-label={t.fontSizeLabel}
              className="obsidian-glass inline-flex h-[36px] items-center rounded-full px-1 font-mono-tabular text-[11px] font-semibold text-[#1C100D] dark:text-[#FFF7ED]"
            >
              <button
                type="button"
                onClick={() => setFontIdx((prev) => Math.max(0, prev - 1))}
                disabled={fontIdx === 0}
                aria-label={`${t.fontSizeLabel} -`}
                data-testid="font-decrease"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#F59E0B]/20 disabled:opacity-35 cursor-pointer"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontIdx(0)}
                aria-label={`${t.fontSizeLabel} default`}
                data-testid="font-reset"
                className="inline-flex h-7 items-center justify-center rounded-full px-2 text-[#B45309] dark:text-[#FBBF24] hover:bg-[#F59E0B]/20 cursor-pointer"
                title={`${reportFontPx}px`}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontIdx((prev) => Math.min(REPORT_FONT_SIZES.length - 1, prev + 1))}
                disabled={fontIdx === REPORT_FONT_SIZES.length - 1}
                aria-label={`${t.fontSizeLabel} +`}
                data-testid="font-increase"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#F59E0B]/20 disabled:opacity-35 cursor-pointer"
              >
                A+
              </button>
            </div>

            {/* #12 Reading Measure Toggle (65ch / Full) */}
            <button
              type="button"
              onClick={() => setNarrowMeasure((v) => !v)}
              aria-pressed={narrowMeasure}
              title={lang === 'vi' ? 'Chuyển độ rộng dòng đọc (65ch / Đầy đủ)' : 'Toggle reading measure (65ch / Full)'}
              className={`inline-flex h-[36px] items-center gap-1 rounded-full border px-3 font-mono-tabular text-[11px] font-semibold transition-colors cursor-pointer ${
                narrowMeasure
                  ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#B45309] dark:text-[#FDE68A]'
                  : 'border-[#B45309]/25 text-[#1C100D]/75 dark:border-[#F59E0B]/30 dark:text-[#FFF7ED]/75'
              }`}
            >
              <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {narrowMeasure ? '65ch' : 'Full'}
            </button>

            {/* #17 Dyslexia-Friendly Spacing Toggle */}
            <button
              type="button"
              onClick={() => setDyslexiaMode((v) => !v)}
              aria-pressed={dyslexiaMode}
              title={lang === 'vi' ? 'Chế độ giãn dòng dễ đọc' : 'Dyslexia-friendly spacing'}
              className={`inline-flex h-[36px] items-center rounded-full border px-3 font-mono-tabular text-[11px] font-semibold transition-colors cursor-pointer ${
                dyslexiaMode
                  ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#B45309] dark:text-[#FDE68A]'
                  : 'border-[#B45309]/25 text-[#1C100D]/75 dark:border-[#F59E0B]/30 dark:text-[#FFF7ED]/75'
              }`}
            >
              Aa+
            </button>

            {/* #34 Amber Soft Night-Reading Filter Toggle */}
            <button
              type="button"
              onClick={() => setAmberSoft((v) => !v)}
              aria-pressed={amberSoft}
              data-testid="amber-soft-toggle"
              title={lang === 'vi' ? 'Chế độ đọc dịu mắt hổ phách' : 'Warm amber soft reading mode'}
              className={`inline-flex h-[36px] items-center gap-1 rounded-full border px-3 font-mono-tabular text-[11px] font-semibold transition-colors cursor-pointer ${
                amberSoft
                  ? 'border-[#F59E0B] bg-[#F59E0B]/25 text-[#B45309] dark:text-[#FDE68A]'
                  : 'border-[#B45309]/25 text-[#1C100D]/75 dark:border-[#F59E0B]/30 dark:text-[#FFF7ED]/75'
              }`}
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'vi' ? 'Dịu mắt' : 'Amber'}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#991B1B] to-[#D97706] px-4 text-xs font-semibold text-[#FFF7ED] hover:brightness-110 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              {t.printSingle}
            </button>
          </div>
        </div>

        {/* #19 Interactive Before / After Comparison Slider (Weeks 03 & 05) */}
        {(project.id === 'bai-03-prompt' || project.id === 'bai-05-create') && allImages.length >= 2 && (
          <div className="no-print mt-6">
            <BeforeAfterSlider
              beforeSrc={allImages[0].src}
              afterSrc={allImages[allImages.length - 1].src}
              beforeLabel={lang === 'vi' ? 'Phiên bản đầu' : 'Initial Draft'}
              afterLabel={lang === 'vi' ? 'Bản hoàn thiện' : 'Refined Output'}
              caption={
                project.id === 'bai-03-prompt'
                  ? lang === 'vi'
                    ? 'Kéo thanh giữa để so sánh prompt mở đầu và kết quả sau khi tinh chỉnh R-C-T-E.'
                    : 'Drag the handle to compare the initial prompt output with the refined R-C-T-E result.'
                  : lang === 'vi'
                    ? 'Kéo thanh giữa để đối chiếu phác thảo ban đầu và sản phẩm trực quan hoàn thiện.'
                    : 'Drag the handle to compare the initial draft and refined visual output.'
              }
              lang={lang}
            />
          </div>
        )}

        {viewerMode === 'doc' && hasRichItems ? (
          <>
            {/* .docx Document Header Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-t-xl border border-[#F59E0B]/22 bg-[#160C09] px-4 py-2.5 text-xs text-[#FFF7ED]/85">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#D97706] text-[9px] font-black text-[#070403]">
                  W
                </span>
                <span className="truncate font-semibold text-[#FFF7ED]">
                  {project.evidenceDocLabel || `${project.title}.docx`}
                </span>
                <span className="font-mono-tabular text-[10px] font-medium uppercase tracking-wider text-[#FDE68A]/80">
                  · {allImages.length > 0 ? `DOCX · ${allImages.length} ảnh minh chứng` : 'DOCX'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="no-print inline-flex items-center gap-1 font-semibold text-[#FDE68A] hover:text-[#FFF7ED] cursor-pointer"
              >
                {zoomed ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                {zoomed ? 'Thu nhỏ' : 'Phóng to'}
              </button>
            </div>

            {/* Full scrollable Word-style document sheet (kept crisp white for verbatim readability) */}
            <div className="rounded-b-xl border border-t-0 border-[#F59E0B]/20 bg-[#1B1210] p-4 sm:p-8">
              <article
                data-testid="docx-evidence-viewer"
                className={`mx-auto rounded-[4px] border border-[#0B0F17]/20 bg-white p-6 text-[#0B0F17] shadow-md transition-[max-width] duration-200 sm:p-10 ${
                  zoomed ? 'max-w-[1040px]' : 'max-w-[920px]'
                } ${amberSoft ? 'amber-soft-reading' : ''}`}
              >
                <div className="space-y-6">
                  {project.evidencePages.map((ep, epIdx) => (
                    <div key={ep.pageNumber} className={epIdx > 0 ? 'cv-auto' : undefined}>
                      {ep.items ? renderEvidenceItems(ep.items) : (
                        <div className="space-y-2.5 leading-[1.85] text-[#0B0F17]">
                          {ep.lines.map((line, idx) => (
                            <p key={idx} className="whitespace-pre-wrap">{line}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </>
        ) : viewerMode === 'file' && project.evidenceFileUrl ? (
          <>
            {/* Embedded file toolbar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-t-xl border border-[#F59E0B]/22 bg-[#160C09] px-4 py-2.5 text-xs text-[#FFF7ED]/85">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#F59E0B]/30 bg-[#F59E0B]/15 text-[#FBBF24]">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="truncate font-mono-tabular font-semibold text-[#FFF7ED]">
                  {project.evidenceFileName || 'tep-minh-chung'}
                </span>
                {fileSize !== null && (
                  <span className="font-mono-tabular text-[11px] text-[#FFF7ED]/55">
                    · {formatByteSize(fileSize)}
                  </span>
                )}
                {evidenceKind === 'text' && fileText !== null && (
                  <span className="rounded border border-[#F59E0B]/25 bg-[#0E0706] px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold uppercase text-[#FDE68A]/85">
                    UTF-8 · {rawLines.length} dòng
                  </span>
                )}
              </div>

              <div className="no-print flex items-center gap-3 shrink-0">
                {evidenceKind === 'text' && fileText !== null && (
                  <button
                    type="button"
                    onClick={handleCopyFile}
                    className="inline-flex items-center gap-1 font-semibold text-[#FDE68A] hover:text-[#FFF7ED] cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#F59E0B]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Đã chép' : 'Sao chép'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex items-center gap-1 font-semibold text-[#FDE68A] hover:text-[#FFF7ED] cursor-pointer"
                >
                  {zoomed ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  {zoomed ? 'Thu nhỏ' : 'Phóng to'}
                </button>
              </div>
            </div>

            {/* Embedded file viewport */}
            <div className="rounded-b-xl border border-t-0 border-[#F59E0B]/20 bg-[#1B1210] p-4 sm:p-8">
              {evidenceKind === 'pdf' && (
                <iframe
                  src={project.evidenceFileUrl}
                  title={project.evidenceFileName || 'Tệp minh chứng PDF'}
                  className={`mx-auto block w-full rounded-md border border-[#0B0F17]/20 bg-white shadow-sm ${
                    zoomed ? 'h-[760px] max-w-[920px]' : 'h-[580px] max-w-[760px]'
                  }`}
                />
              )}

              {evidenceKind === 'image' && (
                <img
                  src={project.evidenceFileUrl}
                  alt={project.evidenceFileName || 'Ảnh minh chứng'}
                  className={`mx-auto block rounded-md border border-[#0B0F17]/20 bg-white shadow-sm ${
                    zoomed ? 'max-w-[920px] w-full' : 'max-w-[680px] w-full'
                  }`}
                />
              )}

              {evidenceKind === 'text' && (
                <div
                  className={`mx-auto overflow-hidden rounded-[6px] border border-[#0B0F17]/25 bg-white text-[#0B0F17] shadow-sm transition-[max-width] duration-200 ${
                    zoomed ? 'max-w-[920px]' : 'max-w-[740px]'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-[#0B0F17]/15 bg-[#F8FAFC] px-5 py-2.5 text-[10px] font-mono-tabular font-semibold uppercase tracking-wider text-[#0B0F17]/60">
                    <span>{profile.school}</span>
                    <span>Tệp đính kèm gốc · MSSV: {profile.studentId}</span>
                  </div>

                  {fileError && (
                    <div className="p-8 text-center text-sm text-[#E11D2E]">
                      {fileError} Bạn vẫn có thể bấm nút <strong>Tải tệp gốc</strong> phía trên.
                    </div>
                  )}

                  {!fileError && fileText === null && (
                    <div className="p-8 text-center text-sm text-[#0B0F17]/60">
                      Đang mở tệp đính kèm…
                    </div>
                  )}

                  {!fileError && fileText !== null && (
                    <div
                      data-testid="embedded-evidence-file"
                      className={`max-h-[560px] overflow-auto bg-white py-4 font-mono-tabular leading-[1.7] ${
                        zoomed ? 'text-[13.5px]' : 'text-[12.5px]'
                      }`}
                    >
                      {rawLines.map((line, i) => {
                        const isBlank = line.trim().length === 0;
                        return (
                          <div
                            key={i}
                            className={`grid grid-cols-[3rem_1fr] gap-3 px-4 ${
                              isBlank ? 'h-2.5' : 'py-0.5 hover:bg-[#E0F2FE]/45'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="select-none text-right text-[11px] text-[#0B0F17]/30"
                            >
                              {isBlank ? '' : i + 1}
                            </span>
                            <span className="whitespace-pre-wrap break-words text-[#0B0F17]/90">
                              {line}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        ) : viewerMode === 'pdf' ? (
          <>
            {/* Original PDF Header Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-t-xl border border-[#F59E0B]/22 bg-[#160C09] px-4 py-2.5 text-xs text-[#FFF7ED]/85">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="inline-flex h-6 items-center justify-center rounded bg-[#991B1B] px-1.5 text-[9px] font-bold uppercase tracking-wider text-[#FFF7ED] shrink-0">
                  PDF
                </span>
                <span className="truncate font-semibold text-[#FFF7ED]">
                  {project.evidencePdfName || `Bài tập tuần ${Number(project.index)} - Nguyễn Tuấn Hưng.pdf`}
                </span>
                {project.evidencePdfUrl ? (
                  <span className="font-mono-tabular text-[10px] font-medium uppercase tracking-wider text-[#FDE68A]/80">
                    · Tệp PDF gốc
                  </span>
                ) : (
                  <span className="font-mono-tabular text-[10px] font-medium uppercase tracking-wider text-[#FFF7ED]/45">
                    · Chưa có tệp PDF
                  </span>
                )}
              </div>

              <div className="no-print flex items-center gap-3 shrink-0">
                {project.evidencePdfUrl && (
                  <>
                    <a
                      href={project.evidencePdfUrl}
                      download={project.evidencePdfName || `bai-tap-tuan-${Number(project.index)}.pdf`}
                      className="inline-flex items-center gap-1 font-semibold text-[#F87171] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Tải PDF gốc
                    </a>
                    <button
                      type="button"
                      onClick={() => setZoomed((z) => !z)}
                      className="inline-flex items-center gap-1 font-semibold text-[#FDE68A] hover:text-[#FFF7ED] cursor-pointer"
                    >
                      {zoomed ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                      {zoomed ? 'Thu nhỏ' : 'Phóng to'}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Embedded original PDF viewport */}
            <div className="rounded-b-xl border border-t-0 border-[#F59E0B]/20 bg-[#1B1210] p-4 sm:p-8">
              {project.evidencePdfUrl ? (
                <div className={`mx-auto transition-[max-width] duration-200 ${zoomed ? 'max-w-[1040px]' : 'max-w-[920px]'}`}>
                  <PdfCanvasViewer
                    url={project.evidencePdfUrl}
                    fileName={project.evidencePdfName || `bai-tap-tuan-${Number(project.index)}.pdf`}
                    zoomed={zoomed}
                  />
                </div>
              ) : (
                <div
                  data-testid="pdf-missing-state"
                  className="mx-auto max-w-[680px] rounded-[6px] border border-[#0B0F17]/20 bg-white px-6 py-12 text-center text-[#0B0F17] shadow-sm"
                >
                  <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E11D2E]/25 bg-[#FEE2E2] text-[#E11D2E]">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h4 className="font-display text-lg font-black">
                    Chưa có tệp PDF gốc cho tuần {Number(project.index)}
                  </h4>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#0B0F17]/70">
                    Bài tập tuần {Number(project.index)} hiện chỉ có tệp văn bản gốc đã được đưa nguyên văn vào mục{' '}
                    <strong>Toàn bộ (.docx)</strong>. Bạn có thể gửi thêm tệp PDF gốc để gắn trực tiếp vào tab này.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setViewerMode(hasRichItems ? 'doc' : 'pages')}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1C100D] px-4 text-xs font-semibold text-[#FFF7ED] hover:bg-[#B45309] cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Xem bản .docx nguyên văn
                    </button>
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#1C100D]/25 bg-white px-4 text-xs font-semibold text-[#1C100D] hover:border-[#B45309] hover:bg-[#FEF3C7]/45 cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      In / Lưu PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Viewer bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-t-xl border border-[#F59E0B]/22 bg-[#160C09] px-4 py-2 text-xs text-[#FFF7ED]/80">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Trang minh chứng trước"
                  onClick={() => setPageIdx((p) => wrapIndex(p - 1, project.evidencePages.length))}
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#F59E0B]/25 bg-[#0E0706] text-[#FFF7ED] hover:border-[#F59E0B] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono-tabular font-semibold">
                  Trang {safePageIdx + 1} / {project.evidencePages.length}
                </span>
                <button
                  type="button"
                  aria-label="Trang minh chứng sau"
                  onClick={() => setPageIdx((p) => wrapIndex(p + 1, project.evidencePages.length))}
                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#F59E0B]/25 bg-[#0E0706] text-[#FFF7ED] hover:border-[#F59E0B] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1 font-semibold text-[#FDE68A] hover:text-[#FFF7ED] cursor-pointer"
              >
                {zoomed ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                {zoomed ? 'Thu nhỏ' : 'Phóng to'}
              </button>
            </div>

            {/* Simulated Printed Academic Document Page (always crisp white paper for print realism) */}
            <div className="rounded-b-xl border border-t-0 border-[#F59E0B]/20 bg-[#1B1210] p-5 sm:p-10">
              <article
                className={`mx-auto rounded-[4px] border border-[#0B0F17]/20 bg-white p-8 text-[#0B0F17] shadow-md transition-[max-width] duration-200 sm:p-12 ${
                  zoomed ? 'max-w-[780px] text-[15px]' : 'max-w-[580px] text-[13.5px]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#0B0F17]/15 pb-3 text-[10px] font-mono-tabular font-semibold uppercase tracking-wider text-[#0B0F17]/55">
                  <span>{profile.school}</span>
                  <span>MSSV: {profile.studentId}</span>
                </div>

                {!currentEvidence.items && (
                  <h4 className="font-display mt-6 text-lg font-black text-[#0B0F17]">
                    {currentEvidence.heading}
                  </h4>
                )}

                <div className={currentEvidence.items ? 'mt-6' : 'mt-4'}>
                  {currentEvidence.items ? (
                    renderEvidenceItems(currentEvidence.items)
                  ) : (
                    <div className="space-y-2.5 leading-[1.85] text-[#0B0F17]/85" style={{ fontSize: `${reportFontPx}px` }}>
                      {currentEvidence.lines.map((line, idx) => (
                        <p key={idx}>{line}</p>
                      ))}
                    </div>
                  )}
                </div>

                {currentEvidence.note.trim().length > 0 && (
                  <p className="mt-8 border-t border-dashed border-[#0B0F17]/25 pt-4 text-xs italic text-[#0B0F17]/60">
                    Ghi chú: {currentEvidence.note}
                  </p>
                )}
              </article>
            </div>
          </>
        )}
      </section>

      {/* #27 Next-Week Peek Card at bottom */}
      <section className="no-print border-t border-[#B45309]/18 px-6 py-8 dark:border-[#F59E0B]/18 sm:px-10">
        <button
          type="button"
          onClick={() => handleJump(nextProject.id)}
          data-testid="next-week-peek-card"
          className="obsidian-glass group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#F59E0B]/28 px-6 py-5 text-left transition-colors hover:border-[#F59E0B] cursor-pointer"
        >
          <div className="min-w-0">
            <p className="font-mono-tabular text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#B45309] dark:text-[#FBBF24]">
              {project.index} → {nextProject.index} · {lang === 'vi' ? 'Bài tiếp theo' : 'Up Next'} · {nextDisplayCategory}
            </p>
            <h4 className="font-serif-accent mt-1.5 truncate text-xl font-bold text-[#1C100D] group-hover:text-[#B45309] dark:text-[#FFF7ED] dark:group-hover:text-[#FDE68A] sm:text-2xl">
              {nextDisplayTitle}
            </h4>
            <p className="mt-1 font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#1C100D]/55 dark:text-[#FFF7ED]/55">
              {nextProject.posterWord}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#B45309] transition-transform duration-200 group-hover:translate-x-1 dark:text-[#FDE68A]">
            <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* #25 Live Remaining Read-Time Pill (fades cleanly near footer) */}
      <div
        data-testid="remaining-read-time-pill"
        className={`no-print fixed left-5 bottom-5 z-[110] inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#120907]/92 px-3 py-1.5 font-mono-tabular text-[10.5px] font-semibold text-[#FDE68A] shadow-lg transition-opacity duration-300 safe-pb ${
          readProgress > 0.92 ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <Clock className="h-3 w-3 text-[#F59E0B]" aria-hidden="true" />
        <span>
          {lang === 'vi'
            ? `~${remainingMinutes} phút đọc còn lại`
            : `~${remainingMinutes} min left`}
        </span>
      </div>

      {/* Fullscreen Lightbox for Evidence Screenshots with 1x / 1.5x zoom */}
      <LightboxModal
        images={allImages.map((img, i) => ({
          src: img.src,
          caption: img.caption,
          alt: img.caption || `Ảnh minh chứng ${i + 1}`,
        }))}
        index={lightboxIdx}
        lang={lang}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
      {/* #28 Cross-Week Skill/Tool Graph Drawer */}
      <SkillGraphDrawer
        skill={selectedSkill}
        projects={projects}
        lang={lang}
        onClose={() => setSelectedSkill(null)}
        onOpenProject={handleJump}
      />
    </div>
  );
}
