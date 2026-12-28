import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileDown,
  Flame,
  Globe,
  Maximize2,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { UI_TEXT, WEEK_META, type Lang } from '../../i18n/translations';
import type { ZinePage, ZineProject } from '../../types/zine';
import { safeVibrate } from '../../utils/haptics';
import { normalizeVi } from '../../utils/search';

interface CommandItem {
  id: string;
  group: 'weeks' | 'tabs' | 'actions';
  label: string;
  subtitle?: string;
  keywords: string;
  icon: 'week' | 'tab' | 'lang' | 'effects' | 'sound' | 'zen' | 'pdf';
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  lang: Lang;
  projects: ZineProject[];
  effectsEnabled: boolean;
  isSoundEnabled: boolean;
  onClose: () => void;
  onOpenCover: () => void;
  onNavigate: (page: ZinePage) => void;
  onOpenProject: (projectId: string) => void;
  onToggleLang: () => void;
  onToggleEffects: () => void;
  onToggleSound: () => void;
  onToggleZen: () => void;
  onDownloadPdf: () => void;
}

/**
 * Spotlight Command Palette (Ctrl+K / Cmd+K) (#21):
 * Diacritic-insensitive Vietnamese fuzzy search across weeks, tabs, and actions.
 * Morphs into a thumb-friendly bottom sheet on mobile (<640px, #44).
 */
export function CommandPalette({
  open,
  lang,
  projects,
  effectsEnabled,
  isSoundEnabled,
  onClose,
  onOpenCover,
  onNavigate,
  onOpenProject,
  onToggleLang,
  onToggleEffects,
  onToggleSound,
  onToggleZen,
  onDownloadPdf,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIdx(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
    };
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const t = UI_TEXT[lang];
    const weekItems: CommandItem[] = projects.map((p) => {
      const meta = WEEK_META.find((m) => m.id === p.id);
      const num = Number(p.index);
      const title = lang === 'en' && meta ? meta.enTitle : p.title;
      return {
        id: `week-${p.id}`,
        group: 'weeks',
        label: `${lang === 'vi' ? 'Tuần' : 'Week'} ${p.index} — ${title}`,
        subtitle: lang === 'en' && meta ? meta.enCategoryLabel : p.categoryLabel,
        keywords: normalizeVi(
          `tuan ${num} week ${num} ${p.index} ${p.posterWord} ${p.title} ${p.subtitle} ${meta?.enTitle ?? ''} ${p.keywords.join(' ')} ${meta?.roadmapTags.en.join(' ') ?? ''}`,
        ),
        icon: 'week',
        run: () => onOpenProject(p.id),
      };
    });

    const tabItems: CommandItem[] = [
      {
        id: 'tab-cover',
        group: 'tabs',
        label: t.nav.cover,
        subtitle: lang === 'vi' ? 'Trang mở đầu Portfolio' : 'Portfolio Hero Cover',
        keywords: normalizeVi('trang bia cover hero home'),
        icon: 'tab',
        run: onOpenCover,
      },
      {
        id: 'tab-about',
        group: 'tabs',
        label: t.nav.about,
        subtitle: 'VOL. 01 / 04',
        keywords: normalizeVi('gioi thieu about ho so'),
        icon: 'tab',
        run: () => onNavigate('about'),
      },
      {
        id: 'tab-projects',
        group: 'tabs',
        label: t.nav.projects,
        subtitle: 'VOL. 02 / 04',
        keywords: normalizeVi('du an projects 7 tuan bai tap'),
        icon: 'tab',
        run: () => onNavigate('projects'),
      },
      {
        id: 'tab-conclusion',
        group: 'tabs',
        label: t.nav.conclusion,
        subtitle: lang === 'vi' ? 'Tổng kết & Thư tri ân môn học' : 'Conclusion & Gratitude Letter',
        keywords: normalizeVi('ket luan thu tri an gratitude conclusion'),
        icon: 'tab',
        run: () => onNavigate('conclusion'),
      },
      {
        id: 'tab-files',
        group: 'tabs',
        label: t.nav.files,
        subtitle: '7 PDF · ZIP',
        keywords: normalizeVi('tep bai tap pdf files archive zip thu muc'),
        icon: 'tab',
        run: () => onNavigate('files'),
      },
      {
        id: 'tab-mystery',
        group: 'tabs',
        label: t.nav.mystery,
        subtitle: lang === 'vi' ? 'Bản đồ 3D ẩn · Mở niêm phong' : 'Hidden 3D Map · Unseal',
        keywords: normalizeVi('mystery box 3d map ban do an niem phong easter egg'),
        icon: 'tab',
        run: () => onNavigate('mystery'),
      },
    ];

    const actionItems: CommandItem[] = [
      {
        id: 'act-lang',
        group: 'actions',
        label: lang === 'vi' ? 'Chuyển sang English (EN)' : 'Switch to Tiếng Việt (VI)',
        keywords: normalizeVi('ngon ngu language vi en english viet'),
        icon: 'lang',
        run: onToggleLang,
      },
      {
        id: 'act-effects',
        group: 'actions',
        label: effectsEnabled
          ? lang === 'vi'
            ? 'Tắt hiệu ứng nền'
            : 'Pause background effects'
          : lang === 'vi'
            ? 'Bật hiệu ứng nền'
            : 'Enable background effects',
        keywords: normalizeVi('hieu ung effects lua embers animation'),
        icon: 'effects',
        run: onToggleEffects,
      },
      {
        id: 'act-sound',
        group: 'actions',
        label: isSoundEnabled
          ? lang === 'vi'
            ? 'Tắt âm thanh'
            : 'Mute sound'
          : lang === 'vi'
            ? 'Bật âm thanh'
            : 'Enable sound',
        keywords: normalizeVi('am thanh sound audio music mute'),
        icon: 'sound',
        run: onToggleSound,
      },
      {
        id: 'act-zen',
        group: 'actions',
        label: lang === 'vi' ? 'Bật / tắt chế độ đọc Zen' : 'Toggle Zen reading mode',
        keywords: normalizeVi('zen reading focus doc tap trung'),
        icon: 'zen',
        run: onToggleZen,
      },
      {
        id: 'act-pdf',
        group: 'actions',
        label: lang === 'vi' ? 'Tải PDF toàn bộ Portfolio' : 'Download full web PDF',
        keywords: normalizeVi('tai pdf download print in export'),
        icon: 'pdf',
        run: onDownloadPdf,
      },
    ];

    return [...weekItems, ...tabItems, ...actionItems];
  }, [
    lang,
    projects,
    effectsEnabled,
    isSoundEnabled,
    onOpenCover,
    onNavigate,
    onOpenProject,
    onToggleLang,
    onToggleEffects,
    onToggleSound,
    onToggleZen,
    onDownloadPdf,
  ]);

  const filtered = useMemo(() => {
    const q = normalizeVi(query);
    if (!q) return items;
    const tokens = q.split(' ').filter(Boolean);
    return items.filter((item) => {
      const hay = `${normalizeVi(item.label)} ${item.keywords}`;
      return tokens.every((tk) => hay.includes(tk));
    });
  }, [items, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        safeVibrate(8);
        filtered[activeIdx].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIdx, onClose]);

  if (!open) return null;

  const renderIcon = (icon: CommandItem['icon']) => {
    switch (icon) {
      case 'week':
        return <BookOpen className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />;
      case 'lang':
        return <Globe className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />;
      case 'effects':
        return <Flame className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />;
      case 'sound':
        return isSoundEnabled ? (
          <Volume2 className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4 text-[#FFF7ED]/55" aria-hidden="true" />
        );
      case 'zen':
        return <Maximize2 className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />;
      case 'pdf':
        return <FileDown className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />;
      default:
        return <ArrowRight className="h-4 w-4 text-[#FDE68A]/80" aria-hidden="true" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'vi' ? 'Bảng lệnh nhanh' : 'Command Palette'}
      data-testid="command-palette"
      onClick={onClose}
      className="no-print fixed inset-0 z-[190] flex items-end justify-center bg-[#070403]/78 backdrop-blur-sm sm:items-start sm:pt-[14vh] sm:px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[620px] overflow-hidden rounded-t-2xl border border-[#F59E0B]/35 bg-[#110806]/96 text-[#FFF7ED] shadow-2xl sm:rounded-2xl"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {/* Mobile bottom-sheet drag indicator */}
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-[#FDE68A]/25 sm:hidden" aria-hidden="true" />

        <div className="flex items-center gap-3 border-b border-[#F59E0B]/20 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'vi'
                ? 'Tìm tuần, tab, thư tri ân, pdf hoặc thao tác...'
                : 'Search weeks, tabs, gratitude letter, pdf, or actions...'
            }
            aria-label={lang === 'vi' ? 'Tìm nhanh' : 'Quick search'}
            className="w-full bg-transparent text-sm text-[#FFF7ED] placeholder:text-[#FFF7ED]/40 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F59E0B]/25 text-[#FFF7ED]/70 hover:border-[#F59E0B] hover:text-[#FFF7ED] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <ul className="max-h-[56vh] overflow-y-auto p-2 sm:max-h-[420px]" role="listbox">
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-xs text-[#FFF7ED]/55">
              {lang === 'vi' ? 'Không tìm thấy kết quả phù hợp.' : 'No matching commands found.'}
            </li>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <li key={item.id} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => {
                      safeVibrate(8);
                      item.run();
                      onClose();
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#F59E0B]/18 text-[#FFF7ED]'
                        : 'text-[#FFF7ED]/80 hover:bg-[#FFF7ED]/5'
                    }`}
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#F59E0B]/20 bg-[#0A0504]">
                      {renderIcon(item.icon)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.label}</span>
                      {item.subtitle && (
                        <span className="block truncate font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-[#FDE68A]/60">
                          {item.subtitle}
                        </span>
                      )}
                    </span>
                    <ArrowRight className={`h-3.5 w-3.5 shrink-0 transition-opacity ${selected ? 'opacity-90 text-[#FBBF24]' : 'opacity-0'}`} />
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="hidden items-center justify-between border-t border-[#F59E0B]/15 px-4 py-2 font-mono-tabular text-[10px] text-[#FFF7ED]/48 sm:flex">
          <span>↑↓ {lang === 'vi' ? 'chọn' : 'navigate'} · Enter {lang === 'vi' ? 'mở' : 'open'}</span>
          <span>Esc {lang === 'vi' ? 'đóng' : 'close'}</span>
        </div>
      </div>
    </div>
  );
}
