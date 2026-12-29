import {
  AlertCircle,
  AlignLeft,
  ArrowRight,
  CheckCircle2,
  FileArchive,
  FileText,
  Flame,
  Lightbulb,
  Mail,
  Maximize2,
  NotebookPen,
  Printer,
  QrCode,
  Wrench,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import heroBg from '../../assets/images/obsidian_amber_hero_bg_1798224110557.jpg';
import mysteryBoxCover from '../../assets/images/mystery_box_cover_1798472201785.jpg';
import {
  CLOSER_LOOK_EN,
  CONCLUSION_EN,
  CONTACT_EMAIL,
  PORTFOLIO_URL,
  QUOTE_DECK,
  UI_TEXT,
  WEEK_META,
  type Lang,
} from '../../i18n/translations';
import type {
  ConclusionCard,
  CloserLookTab,
  EvidenceImage,
  EvidenceItem,
  EvidencePage,
  EvidenceTable,
  ThemeMode,
  ZinePage,
  ZineProfile,
  ZineProject,
} from '../../types/zine';
import { BEHIND_THE_SCENES_NOTES } from '../../utils/behindTheScenes';
import {
  ASSIGNMENT_DATES,
  ASSIGNMENT_PULL_QUOTES,
  formatLocaleDate,
  formatWeekLabel,
} from '../../utils/formatters';
import { getAccentHexOnDark, getSurfaceForTheme } from '../../utils/zine';
import { safeAssetUrl } from '../../utils/zipDownload';
import { CoverMetallicAccents } from './CoverMetallicAccents';
import { PDF_PAGE_COUNTS } from './FilesView';
import { RisographPoster } from './RisographPoster';
import { SIGNATURE_PATHS } from './SignatureSvg';

interface FullWebCaptureDeckProps {
  lang: Lang;
  themeMode?: ThemeMode;
  accentHex?: string;
  profile: ZineProfile;
  tabs: CloserLookTab[];
  projects: ZineProject[];
  cards: ConclusionCard[];
}

function FourPointStar({
  className = 'h-3 w-3',
  color,
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={color ? { color } : undefined}
      aria-hidden="true"
    >
      <path
        d="M12 1 C13 8.2 15.8 11 23 12 C15.8 13 13 15.8 12 23 C11 15.8 8.2 13 1 12 C8.2 11 11 8.2 12 1 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function StaticGoldSignature({
  className = 'h-12 w-auto',
  isDark = true,
}: {
  className?: string;
  isDark?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 344 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Nguyễn Tuấn Hưng signature"
    >
      {SIGNATURE_PATHS.map((d, idx) => (
        <path
          key={idx}
          d={d}
          stroke={
            idx === SIGNATURE_PATHS.length - 1
              ? isDark
                ? '#F59E0B'
                : '#B45309'
              : isDark
                ? '#FDE68A'
                : '#78350F'
          }
          strokeWidth={idx === 5 || idx === 6 ? 2.2 : 2.55}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
    </svg>
  );
}

/** Mirrored top browser chrome strip so every interior page looks like a real app screenshot. */
function CaptureHeaderChrome({
  studioName,
  activePage,
  lang,
  isDark,
  accentHex,
}: {
  studioName: string;
  activePage: ZinePage;
  lang: Lang;
  isDark: boolean;
  accentHex: string;
}) {
  const nav = UI_TEXT[lang].nav;
  const items: Array<{ key: ZinePage; label: string }> = [
    { key: 'about', label: nav.about },
    { key: 'projects', label: nav.projects },
    { key: 'conclusion', label: nav.conclusion },
    { key: 'files', label: nav.files },
    { key: 'mystery', label: nav.mystery },
  ];

  return (
    <div
      className="mb-4 flex items-center justify-between gap-4 rounded-xl border px-5 py-2.5"
      style={{
        backgroundColor: isDark ? '#0B0605' : '#FFFAF4',
        borderColor: isDark ? 'rgba(245,158,11,0.22)' : 'rgba(180,83,9,0.22)',
      }}
    >
      <div className="flex items-center gap-2">
        <FourPointStar className="h-3 w-3 shrink-0" color={accentHex} />
        <span
          className="whitespace-nowrap font-serif-accent text-xs font-bold tracking-[0.14em] uppercase"
          style={{ color: isDark ? '#FFF7ED' : '#1C100D' }}
        >
          {studioName}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        {items.map((item) => {
          const active = item.key === activePage;
          return (
            <span
              key={item.key}
              className="whitespace-nowrap rounded-full px-3 py-1 font-sans text-[10.5px] font-semibold"
              style={{
                backgroundColor: active
                  ? isDark
                    ? 'rgba(245,158,11,0.2)'
                    : 'rgba(180,83,9,0.14)'
                  : 'transparent',
                color: active
                  ? accentHex
                  : isDark
                    ? 'rgba(255,247,237,0.62)'
                    : 'rgba(28,16,13,0.62)',
                border: active
                  ? `1px solid ${isDark ? 'rgba(245,158,11,0.45)' : 'rgba(180,83,9,0.4)'}`
                  : '1px solid transparent',
              }}
            >
              {item.label}
            </span>
          );
        })}
      </div>

      <div className="flex items-center gap-2 font-mono-tabular text-[9.5px] font-bold tracking-wider">
        <span
          className="rounded-full border px-2 py-0.5"
          style={{
            borderColor: isDark ? 'rgba(245,158,11,0.35)' : 'rgba(180,83,9,0.3)',
            color: isDark ? '#FDE68A' : '#B45309',
          }}
        >
          {lang.toUpperCase()}
        </span>
        <span
          className="rounded-full border px-2 py-0.5"
          style={{
            borderColor: isDark ? 'rgba(255,247,237,0.18)' : 'rgba(28,16,13,0.18)',
            color: isDark ? 'rgba(255,247,237,0.65)' : 'rgba(28,16,13,0.65)',
          }}
        >
          {isDark ? 'DARK' : 'LIGHT'}
        </span>
      </div>
    </div>
  );
}

/** Static 7-week Submission Heatmap mirroring ActivityHeatmap.tsx with full legend. */
const HEATMAP_MILESTONES: Record<string, { level: 1 | 2 | 3; vi: string; en: string }> = {
  '2026-10-12': { level: 1, vi: 'Bắt đầu cây thư mục Tuần 01', en: 'Started Week 01 folder tree' },
  '2026-10-15': { level: 2, vi: 'Thực hành 12 thao tác Explorer', en: 'Practiced 12 Explorer actions' },
  '2026-10-17': { level: 3, vi: 'Nộp Tuần 01 — Quản lý tệp tin', en: 'Submitted Week 01 — Files' },
  '2026-10-21': { level: 1, vi: 'Tìm kiếm 10 nguồn học thuật', en: 'Curated 10 academic sources' },
  '2026-10-23': { level: 2, vi: 'Chấm điểm ma trận Harvard', en: 'Scored Harvard matrix' },
  '2026-10-25': { level: 3, vi: 'Nộp Tuần 02 — Tra cứu học thuật', en: 'Submitted Week 02 — Search' },
  '2026-10-28': { level: 2, vi: 'Thử nghiệm prompt Role & CoT', en: 'Tested Role & CoT prompts' },
  '2026-10-30': { level: 2, vi: 'Tổng hợp 4 nguyên tắc R-C-T-E', en: 'Synthesized R-C-T-E rules' },
  '2026-11-01': { level: 3, vi: 'Nộp Tuần 03 — Kỹ năng Prompt', en: 'Submitted Week 03 — Prompt' },
  '2026-11-04': { level: 1, vi: 'Tạo nhóm Messenger & Drive', en: 'Set up team workspace' },
  '2026-11-06': { level: 2, vi: 'Đồng biên tập Google Docs', en: 'Co-edited Google Docs' },
  '2026-11-08': { level: 3, vi: 'Nộp Tuần 04 — Cộng tác số', en: 'Submitted Week 04 — Team' },
  '2026-11-11': { level: 1, vi: 'Phác thảo Infographic', en: 'Drafted Infographic outline' },
  '2026-11-13': { level: 2, vi: 'Tinh chỉnh Canva AI', en: 'Refined layout in Canva AI' },
  '2026-11-15': { level: 3, vi: 'Nộp Tuần 05 — Sáng tạo cùng AI', en: 'Submitted Week 05 — AI Create' },
  '2026-11-18': { level: 1, vi: 'Đọc hướng dẫn UNESCO & Sydney', en: 'Reviewed UNESCO & Sydney policy' },
  '2026-11-20': { level: 2, vi: 'Soạn 7 nguyên tắc liêm chính AI', en: 'Authored 7 AI integrity rules' },
  '2026-11-22': { level: 3, vi: 'Nộp Tuần 06 — Đạo đức AI', en: 'Submitted Week 06 — Ethics' },
  '2026-11-26': { level: 1, vi: 'Thiết kế học liệu CEFR B1+', en: 'Designed CEFR B1+ kit' },
  '2026-11-29': { level: 2, vi: 'Rà soát Human-in-the-loop', en: 'Human-in-the-loop QA pass' },
  '2026-12-01': { level: 3, vi: 'Nộp Tuần 07 — Học liệu AI', en: 'Submitted Week 07 — Learning Kit' },
};

function buildHeatmapCells() {
  const cells: Array<{ date: string; level: 0 | 1 | 2 | 3 }> = [];
  const start = new Date(Date.UTC(2026, 9, 12));
  const end = new Date(Date.UTC(2026, 11, 6));
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    cells.push({ date: iso, level: HEATMAP_MILESTONES[iso]?.level ?? 0 });
  }
  return cells;
}

const STATIC_HEAT_CELLS = buildHeatmapCells();

/** Static 2D Skill Constellation Map mirroring SkillConstellationMap.tsx with ALL edge labels visible. */
const CONSTELLATION_NODES = [
  { x: 96, y: 182 },
  { x: 212, y: 108 },
  { x: 332, y: 168 },
  { x: 450, y: 118 },
  { x: 564, y: 186 },
  { x: 680, y: 112 },
  { x: 786, y: 168 },
];

const CONSTELLATION_EDGES = [
  { from: 0, to: 1, label: 'Zotero / Search', cx: 132, cy: 118, lx: 126, ly: 108, pillW: 104 },
  { from: 1, to: 2, label: 'CRAAP → Prompt', cx: 288, cy: 108, lx: 294, ly: 72, pillW: 106 },
  { from: 2, to: 3, label: 'R-C-T-E Team', cx: 382, cy: 124, lx: 374, ly: 106, pillW: 92 },
  { from: 2, to: 4, label: 'Generative AI', cx: 448, cy: 238, lx: 448, ly: 226, pillW: 96 },
  { from: 3, to: 4, label: 'Docs → Canva', cx: 526, cy: 126, lx: 546, ly: 128, pillW: 96 },
  { from: 4, to: 5, label: 'AI Ethics', cx: 636, cy: 174, lx: 644, ly: 184, pillW: 70 },
  { from: 5, to: 6, label: 'Reflection', cx: 748, cy: 116, lx: 750, ly: 102, pillW: 76 },
  { from: 0, to: 6, label: 'Archive → Portfolio', cx: 441, cy: -14, lx: 441, ly: 34, pillW: 132 },
];

function StaticConstellationMap({
  projects,
  lang,
}: {
  projects: ZineProject[];
  lang: Lang;
}) {
  const ordered = [...projects].sort((a, b) => Number(a.index) - Number(b.index)).slice(0, 7);
  if (ordered.length < 7) return null;

  return (
    <div
      className="mt-6 rounded-2xl border p-5"
      style={{
        backgroundColor: '#0B0605',
        borderColor: 'rgba(245,158,11,0.28)',
        color: '#FFF7ED',
      }}
    >
      <div className="flex items-baseline justify-between gap-2 border-b border-[#F59E0B]/18 pb-2.5">
        <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FBBF24]">
          {lang === 'vi' ? 'Chòm sao kỹ năng · 01 → 07' : 'Skill Constellation · 01 → 07'}
        </p>
        <p className="text-[11px] text-[#FFF7ED]/62">
          {lang === 'vi'
            ? 'Mạch liên kết toàn bộ kỹ năng & công cụ qua 7 tuần học'
            : 'Complete skill & tool connections across all 7 weeks'}
        </p>
      </div>

      <svg viewBox="0 0 880 264" className="mt-3 h-auto w-full overflow-visible">
        <ellipse
          cx="440"
          cy="146"
          rx="392"
          ry="84"
          fill="none"
          stroke="rgba(245,158,11,0.12)"
          strokeDasharray="4 8"
        />
        {CONSTELLATION_EDGES.map((edge) => {
          const p1 = CONSTELLATION_NODES[edge.from];
          const p2 = CONSTELLATION_NODES[edge.to];
          return (
            <path
              key={`${edge.from}-${edge.to}`}
              d={`M ${p1.x} ${p1.y} Q ${edge.cx} ${edge.cy} ${p2.x} ${p2.y}`}
              fill="none"
              stroke="rgba(253,230,138,0.52)"
              strokeWidth={1.35}
            />
          );
        })}

        {ordered.map((proj, idx) => {
          const { x, y } = CONSTELLATION_NODES[idx];
          return (
            <g key={proj.id} transform={`translate(${x}, ${y})`}>
              <circle
                r={19}
                fill="rgba(245,158,11,0.18)"
                stroke="rgba(253,230,138,0.45)"
                strokeWidth={1}
              />
              <path
                d="M0 -10.5 C1.4 -2.8 2.8 -1.4 10.5 0 C2.8 1.4 1.4 2.8 0 10.5 C-1.4 2.8 -2.8 1.4 -10.5 0 C-2.8 -1.4 -1.4 -2.8 0 -10.5 Z"
                fill="#FDE68A"
              />
              <text
                y="31"
                textAnchor="middle"
                fill="#FDE68A"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {proj.index}
              </text>
              <text
                y="45"
                textAnchor="middle"
                fill="rgba(255,247,237,0.84)"
                fontSize="9.5"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {proj.posterWord}
              </text>
            </g>
          );
        })}

        {CONSTELLATION_EDGES.map((edge) => (
          <g key={`lbl-${edge.from}-${edge.to}`}>
            <rect
              x={edge.lx - edge.pillW / 2}
              y={edge.ly - 9.5}
              width={edge.pillW}
              height={19}
              rx={5}
              fill="#0B0705"
              fillOpacity={0.95}
              stroke="rgba(245,158,11,0.42)"
              strokeWidth={0.9}
            />
            <text
              x={edge.lx}
              y={edge.ly + 3.2}
              textAnchor="middle"
              fill="#FDE68A"
              fontSize="9.2"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {edge.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Brushed-copper metallic folder SVG mirroring FilesView.tsx. */
function StaticCopperFolder({ isDark }: { isDark: boolean }) {
  return (
    <svg viewBox="0 0 240 184" className="h-32 w-44 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="capCopperBack" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={isDark ? '#451A03' : '#78350F'} />
          <stop offset="100%" stopColor={isDark ? '#1C0D09' : '#451A03'} />
        </linearGradient>
        <linearGradient id="capCopperFront" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDark ? '#2B150E' : '#92400E'} />
          <stop offset="48%" stopColor={isDark ? '#1D0F0B' : '#78350F'} />
          <stop offset="100%" stopColor={isDark ? '#120806' : '#451A03'} />
        </linearGradient>
        <linearGradient id="capCopperRim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#991B1B" stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <path
        d="M14 34 C14 23 23 14 34 14 L88 14 C96 14 101 18 106 25 L114 34 L206 34 C217 34 226 43 226 54 L226 154 C226 165 217 174 206 174 L34 174 C23 174 14 165 14 154 Z"
        fill="url(#capCopperBack)"
        stroke="url(#capCopperRim)"
        strokeWidth="1.6"
      />
      <rect
        x="28"
        y="28"
        width="184"
        height="90"
        rx="8"
        fill="#FFF7ED"
        stroke="#D97706"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
      <rect x="44" y="44" width="68" height="4" rx="2" fill="#B91C1C" opacity="0.82" />
      <rect x="120" y="44" width="44" height="4" rx="2" fill="#D97706" opacity="0.72" />
      <rect
        x="14"
        y="62"
        width="212"
        height="112"
        rx="18"
        fill="url(#capCopperFront)"
        stroke="url(#capCopperRim)"
        strokeWidth="1.8"
      />
      <rect x="26" y="70" width="188" height="2" rx="1" fill="#FDE68A" opacity="0.4" />
      <path
        d="M120 103 C121.6 113.5 124.5 116.4 135 118 C124.5 119.6 121.6 122.5 120 133 C118.4 122.5 115.5 119.6 105 118 C115.5 116.4 118.4 113.5 120 103 Z"
        fill="#F59E0B"
        opacity="0.88"
      />
    </svg>
  );
}

function CaptureTable({ table }: { table: EvidenceTable }) {
  return (
    <div className="pt-1">
      <table className="w-full border-collapse border border-[#0B0F17]/30 text-left text-[11.5px] leading-[1.55] text-[#0B0F17]">
        {table.headers.length > 0 && (
          <thead>
            <tr className="bg-[#F1F5F9]">
              {table.headers.map((head, hIdx) => (
                <th
                  key={hIdx}
                  className="border border-[#0B0F17]/30 px-2.5 py-2 align-top font-bold whitespace-pre-wrap"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {table.rows.map((row, rIdx) => (
            <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'}>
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
  );
}

function CaptureImages({
  images,
  fallbackAlt,
}: {
  images: EvidenceImage[];
  fallbackAlt: string;
}) {
  return (
    <div className="space-y-3 pt-1">
      {images.map((img, i) => (
        <figure key={`${img.src}-${i}`} className="space-y-1">
          <div className="mx-auto block w-fit max-w-full overflow-hidden rounded border border-[#0B0F17]/15 bg-[#0B0F17]">
            <img
              src={safeAssetUrl(img.src)}
              alt={img.caption || fallbackAlt}
              loading="eager"
              decoding="sync"
              className="block h-auto max-w-full"
            />
          </div>
          {img.caption && (
            <figcaption className="text-center text-[11.5px] italic text-[#0B0F17]/60">
              {img.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

/**
 * Splits image-heavy evidence pages into balanced chunks (max 3 full-width screenshots
 * per slide) so every screenshot stays sharp, full-width, uncropped, and comfortably
 * inside browser canvas capture limits.
 */
function chunkEvidencePage(page: EvidencePage): EvidenceItem[][] {
  const items = page.items ?? [];
  if (items.length === 0) return [];

  const MAX_IMGS_PER_CHUNK = 3;
  let totalImages = 0;
  for (const item of items) totalImages += item.images?.length ?? 0;
  if (totalImages <= MAX_IMGS_PER_CHUNK) {
    return [items];
  }

  const chunks: EvidenceItem[][] = [];
  let current: EvidenceItem[] = [];
  let currentImages = 0;

  for (const item of items) {
    const imgCount = item.images?.length ?? 0;
    if (current.length > 0 && imgCount > 0 && currentImages + imgCount > MAX_IMGS_PER_CHUNK) {
      chunks.push(current);
      current = [];
      currentImages = 0;
    }

    if (imgCount > MAX_IMGS_PER_CHUNK && item.images) {
      if (item.text || item.subLines?.length || item.table) {
        current.push({
          text: item.text,
          bold: item.bold,
          subLines: item.subLines,
          table: item.table,
        });
        chunks.push(current);
        current = [];
        currentImages = 0;
      }
      for (let i = 0; i < item.images.length; i += MAX_IMGS_PER_CHUNK) {
        chunks.push([{ images: item.images.slice(i, i + MAX_IMGS_PER_CHUNK) }]);
      }
      continue;
    }

    current.push(item);
    currentImages += imgCount;
  }

  if (current.length > 0) chunks.push(current);
  return chunks;
}

/**
 * Full Screenshot-Faithful Capture Deck mirroring EVERY live section of the web app:
 * 1. Cover (actual fire backdrop + calligraphic wordmark PNG + dark glass footer)
 * 2. About Vol. 01 Part 1 (masthead + barcode + viewfinder portrait + bio + QuoteDeck + facts)
 * 3. About Vol. 01 Part 2 (all 4 Closer Look cards + 7-week CompetencyRoadmap + ActivityHeatmap)
 * 4. Projects Vol. 02 (all 7 real RisographPoster cards + full 2D SkillConstellationMap)
 * 5. ALL 7 Weeks' Full Report Pages (RisographPoster + pull-quote + steps + 3 insights + Hung's Note + transfer)
 * 6. ALL Evidence Pages (all 60 screenshots, 12 tables, all text/sublines/notes)
 * 7. Conclusion Vol. 03 (all 6 reflection cards + 3-Plate Print Simulator + Gratitude Letter + signature + ContactQrCard)
 * 8. Files Vol. 04 (Brushed-copper folder SVG + full 7-PDF archive table with dates & page counts)
 * 9. Mystery Box Showcase (actual opened 3D diorama photo + highlights)
 */
export function FullWebCaptureDeck({
  lang,
  themeMode = 'dark',
  accentHex: accentProp,
  profile,
  tabs,
  projects,
  cards,
}: FullWebCaptureDeckProps) {
  const isDark = themeMode === 'dark';
  const accentHex = accentProp || (isDark ? '#F59E0B' : '#B45309');

  const pageBg = isDark ? '#070403' : '#F6EFE7';
  const sheetBg = isDark ? '#0F0907' : '#FFFAF4';
  const cardBg = isDark ? '#160C09' : '#FFFFFF';
  const cardSubBg = isDark ? '#1B100A' : '#FEF8F1';
  const textPrimary = isDark ? '#FFF7ED' : '#1C100D';
  const textMuted = isDark ? 'rgba(255,247,237,0.78)' : 'rgba(28,16,13,0.78)';
  const textSoft = isDark ? 'rgba(255,247,237,0.58)' : 'rgba(28,16,13,0.58)';
  const borderMain = isDark ? 'rgba(245,158,11,0.24)' : 'rgba(180,83,9,0.22)';
  const borderStrong = isDark ? 'rgba(245,158,11,0.38)' : 'rgba(180,83,9,0.35)';
  const goldLabel = isDark ? '#FBBF24' : '#B45309';
  const goldSoft = isDark ? '#FDE68A' : '#78350F';

  const aboutT = UI_TEXT[lang].about;
  const coverT = UI_TEXT[lang].cover;
  const projT = UI_TEXT[lang].projects;
  const concT = UI_TEXT[lang].conclusion;
  const filesT = UI_TEXT[lang].files;
  const roadT = UI_TEXT[lang].roadmap;
  const quotes = QUOTE_DECK[lang];

  const totalPdfPages = projects.reduce((sum, p) => sum + (PDF_PAGE_COUNTS[p.id] ?? 0), 0);

  const slideBase = 'box-border w-[1180px] px-8 py-7 font-sans';
  const slideStyle = { backgroundColor: pageBg, color: textPrimary };
  const sheetStyle = {
    backgroundColor: sheetBg,
    borderColor: borderMain,
    boxShadow: isDark
      ? '0 24px 60px -24px rgba(0,0,0,0.85), 0 0 0 1px rgba(245,158,11,0.12)'
      : '0 20px 50px -24px rgba(28,16,13,0.18)',
  };

  const mysteryCopy =
    lang === 'vi'
      ? {
          kicker: 'Mục ẩn · Thế giới 3D tương tác',
          titleMain: 'Mystery',
          titleAccent: 'Box',
          desc: 'Bên trong niêm phong là một thế giới thu nhỏ có thể tự lái xe khám phá: dạo qua ngã tư tượng điêu khắc ULIS, thử ném bowling và xem lại trọn bộ 7 tuần bài tập.',
          highlights: [
            { num: '01', label: 'Tượng ULIS low-poly' },
            { num: '02', label: 'Sân chơi & bowling' },
            { num: '03', label: '7 tuần trên bản đồ' },
          ],
          cta: 'Khám phá bản đồ 3D (#folio-3d)',
        }
      : {
          kicker: 'Hidden chapter · Interactive 3D world',
          titleMain: 'Mystery',
          titleAccent: 'Box',
          desc: 'Behind the seal sits a playable miniature driving world: cruise past the ULIS low-poly sculptures, try the bowling lane, and revisit all seven weekly stops.',
          highlights: [
            { num: '01', label: 'ULIS low-poly statues' },
            { num: '02', label: 'Bowling playground' },
            { num: '03', label: '7 weekly stops' },
          ],
          cta: 'Explore 3D map (#folio-3d)',
        };

  return (
    <div
      id="portfolio-capture-deck"
      aria-hidden="true"
      className="no-print pointer-events-none"
      style={{
        position: 'fixed',
        left: '-18000px',
        top: 0,
        width: '1180px',
        zIndex: -1,
        backgroundColor: pageBg,
      }}
    >
      {/* 1. COVER — Full screenshot-faithful replica of live CoverView.tsx */}
      <section
        data-capture-page="true"
        data-capture-bg="#060302"
        data-capture-label={lang === 'vi' ? 'Trang bìa' : 'Cover'}
        className="relative box-border flex h-[760px] w-[1180px] flex-col justify-between overflow-hidden bg-[#060302] font-sans text-[#FFF7ED]"
      >
        {/* Fiery obsidian-amber backdrop */}
        <div className="pointer-events-none absolute -inset-4 overflow-hidden">
          <img
            src={heroBg}
            alt=""
            loading="eager"
            decoding="sync"
            className="h-full w-full object-cover object-center opacity-90"
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(ellipse at 24% 52%, rgba(234,88,12,0.26) 0%, rgba(153,27,27,0.18) 34%, rgba(8,4,3,0.72) 72%, rgba(5,2,2,0.92) 100%), radial-gradient(ellipse at 78% 38%, rgba(245,158,11,0.2) 0%, rgba(185,28,28,0.14) 36%, transparent 66%), linear-gradient(180deg, rgba(6,3,2,0.72) 0%, transparent 45%, rgba(6,3,2,0.96) 100%)',
            }}
          />
        </div>

        {/* Volumetric light cones & horizon haze (explicit px/percent sizing for 1180×760 slide) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute left-1/2 top-[44%] h-[88%] w-[118%] -translate-x-1/2 -translate-y-1/2"
            style={{
              background:
                'radial-gradient(ellipse 54% 48% at 50% 50%, rgba(245,158,11,0.22) 0%, rgba(234,88,12,0.12) 38%, rgba(127,29,29,0.06) 62%, transparent 78%)',
            }}
          />
          <div className="volumetric-cone-left" />
          <div className="volumetric-cone-right" />
          <div className="volumetric-horizon-haze" />
        </div>

        {/* Static fiery glowing corner wisps matching live CoverView */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -left-24 -bottom-10 h-[82%] w-[460px] rounded-full opacity-82"
            style={{
              background:
                'radial-gradient(ellipse at 35% 68%, rgba(234,88,12,0.42) 0%, rgba(153,27,27,0.28) 36%, rgba(245,158,11,0.12) 58%, transparent 76%)',
            }}
          />
          <div
            className="absolute -right-24 -bottom-10 h-[80%] w-[460px] rounded-full opacity-78"
            style={{
              background:
                'radial-gradient(ellipse at 65% 68%, rgba(234,88,12,0.4) 0%, rgba(127,29,29,0.26) 36%, rgba(253,230,138,0.1) 58%, transparent 76%)',
            }}
          />
          <div
            className="absolute left-[18%] bottom-[8%] h-56 w-[500px] rounded-full opacity-68"
            style={{
              background:
                'radial-gradient(ellipse at 50% 75%, rgba(234,88,12,0.3) 0%, rgba(153,27,27,0.18) 46%, transparent 74%)',
            }}
          />
          <div
            className="absolute right-[10%] top-[10%] h-56 w-[440px] rounded-full opacity-62"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(245,158,11,0.24) 0%, rgba(185,28,28,0.14) 46%, transparent 74%)',
            }}
          />
        </div>

        {/* Soft anamorphic lens vignette */}
        <div
          aria-hidden="true"
          className="anamorphic-vignette pointer-events-none absolute inset-0 z-[28]"
        />

        {/* 3D forged-steel/oxidized-copper interlocked chains & faceted obsidian/bronze shards */}
        <CoverMetallicAccents effectsEnabled={false} perfTier="full" disableContain />

        {/* Top header bar */}
        <header className="relative z-30 flex items-center justify-between px-10 py-6 font-mono-tabular text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFF7ED]/90">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <FourPointStar className="h-3 w-3 shrink-0" color="#F59E0B" />
            <span>{coverT.topLeft}</span>
          </div>
          <span className="whitespace-nowrap">{coverT.topCenterName}</span>
          <div className="flex items-center gap-2.5 whitespace-nowrap">
            <span>{coverT.topRight}</span>
            <span className="inline-block h-3 w-px bg-[#F59E0B]/30" aria-hidden="true" />
            <span className="inline-flex h-7 items-center rounded-full border border-[#F59E0B]/35 bg-black/55 px-2.5 text-[10px] font-bold tracking-wider">
              <span className={lang === 'vi' ? 'text-[#FBBF24]' : 'opacity-45'}>VI</span>
              <span className="mx-1 opacity-40">|</span>
              <span className={lang === 'en' ? 'text-[#FBBF24]' : 'opacity-45'}>EN</span>
            </span>
          </div>
        </header>

        {/* Centerpiece: Exact calligraphic "Portfolio" wordmark + flourish + diamond glints + reflection */}
        <div className="relative z-[24] flex flex-1 flex-col items-center justify-center px-8">
          <div className="relative w-full max-w-[980px]">
            {/* Ambient neon hearth halo behind wordmark */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-[4%] -inset-y-[6%] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse 56% 50% at 44% 50%, rgba(251,191,36,0.34) 0%, rgba(234,88,12,0.24) 36%, rgba(153,27,27,0.16) 58%, transparent 78%)',
              }}
            />

            <div className="relative mx-auto w-full">
              {/* Exact 1200×470 stage so flourish & diamond stars align pixel-for-pixel with letters */}
              <div className="relative mx-auto aspect-[1200/470] w-[940px] max-w-full">
                <img
                  src="/assets/portfolio-script-demo.png"
                  alt="Portfolio"
                  loading="eager"
                  decoding="sync"
                  className="relative block h-full w-full object-contain"
                  style={{
                    padding: '0.85% 1.5% 1.7% 1.5%',
                    boxSizing: 'border-box',
                    filter:
                      'drop-shadow(0 0 12px rgba(251,191,36,0.68)) drop-shadow(0 0 32px rgba(234,88,12,0.46)) drop-shadow(0 0 58px rgba(153,27,27,0.32))',
                  }}
                />

                {/* Pure-vector overlay: tapered golden flourish + 3 diamond glint stars */}
                <svg
                  viewBox="0 0 1200 470"
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="cap-cover-flourishGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
                      <stop offset="22%" stopColor="#FDE68A" stopOpacity="0.88" />
                      <stop offset="65%" stopColor="#FFF7ED" stopOpacity="0.94" />
                      <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 296 426 Q 665 376, 1086 244 Q 665 381, 296 427.5 Z"
                    fill="url(#cap-cover-flourishGrad)"
                    opacity={0.56}
                  />
                  <g opacity={0.95}>
                    <g transform="translate(166, 398)">
                      <path
                        d="M 0 -9.5 C 2.09 -2.09, 2.09 -2.09, 9.5 0 C 2.09 2.09, 2.09 2.09, 0 9.5 C -2.09 2.09, -2.09 2.09, -9.5 0 C -2.09 -2.09, -2.09 -2.09, 0 -9.5 Z"
                        fill="#FFF8DF"
                      />
                    </g>
                    <g transform="translate(614, 96)">
                      <path
                        d="M 0 -8 C 1.76 -1.76, 1.76 -1.76, 8 0 C 1.76 1.76, 1.76 1.76, 0 8 C -1.76 1.76, -1.76 1.76, -8 0 C -1.76 -1.76, -1.76 -1.76, 0 -8 Z"
                        fill="#FFF8DF"
                      />
                    </g>
                    <g transform="translate(918, 92)">
                      <path
                        d="M 0 -10.5 C 2.31 -2.31, 2.31 -2.31, 10.5 0 C 2.31 2.31, 2.31 2.31, 0 10.5 C -2.31 2.31, -2.31 2.31, -10.5 0 C -2.31 -2.31, -2.31 -2.31, 0 -10.5 Z"
                        fill="#FFF8DF"
                      />
                    </g>
                  </g>
                </svg>
              </div>

              {/* Ground-plane contact shadow + ambient floor reflection */}
              <div
                aria-hidden="true"
                className="mx-auto -mt-2 h-6 w-[62%] rounded-full"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(0,0,0,0.62) 0%, rgba(69,10,10,0.22) 45%, transparent 75%)',
                }}
              />
              <div
                aria-hidden="true"
                className="wordmark-floor-reflection mx-auto -mt-5 h-12 w-[78%]"
              />

              {/* Right-aligned course subtitle matching live CoverView */}
              <div className="absolute bottom-[6%] right-[3%] flex w-[48%] flex-col items-end">
                <p className="pr-1 text-right font-sans text-[11px] font-medium uppercase leading-relaxed tracking-[0.21em] text-[#FFF7ED]/95">
                  <span>{coverT.subtitleLine1}</span>
                  <br />
                  <span>{coverT.subtitleLine2}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom dark glass footer bar matching live CoverView */}
        <footer className="relative z-30 border-t border-[#F59E0B]/28 bg-[#0B0705]/92 px-10 py-5">
          <div className="mx-auto grid w-full max-w-[1320px] grid-cols-12 items-center gap-5">
            <div className="col-span-5 flex items-center gap-4">
              <div
                className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#F59E0B]/65 bg-[#0B0605]"
                style={{ boxShadow: '0 0 24px rgba(234,88,12,0.4)' }}
              >
                <img
                  src={safeAssetUrl(profile.photoUrl)}
                  alt={profile.fullName}
                  loading="eager"
                  decoding="sync"
                  className="h-full w-full scale-[1.22] object-cover object-[48%_48%]"
                />
              </div>
              <div>
                <p className="text-[11px] font-medium tracking-wider text-[#FFF7ED]/72">
                  {lang === 'vi' ? 'Chào mừng bạn ·' : 'Welcome ·'}
                </p>
                <p className="font-serif-accent text-2xl font-bold leading-tight tracking-tight text-[#FFF7ED]">
                  {profile.fullName}
                </p>
                <p className="mt-0.5 whitespace-nowrap font-mono-tabular text-[11px] font-medium tracking-[0.14em] text-[#FBBF24]/92">
                  MSSV {profile.studentId} · ULIS-VNU
                </p>
              </div>
            </div>

            <div className="col-span-4 text-center">
              <p className="text-sm font-medium tracking-wide text-[#FFF7ED]/86">
                {coverT.welcomePrefix}{' '}
                <span className="font-serif-accent italic text-[#FBBF24]">
                  {coverT.welcomeHighlight}
                </span>
                {coverT.welcomeSuffix ? ` ${coverT.welcomeSuffix}` : ''}
              </p>
              <p className="mt-1 font-mono-tabular text-[10px] tracking-[0.18em] text-[#FDE68A]/75">
                {PORTFOLIO_URL}
              </p>
            </div>

            <div className="col-span-3 flex justify-end">
              <span
                className="inline-flex min-h-[46px] items-center gap-2.5 whitespace-nowrap rounded-full border border-[#FDE68A]/55 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF7ED]"
                style={{
                  backgroundImage: 'linear-gradient(90deg, #991B1B 0%, #C2410C 50%, #D97706 100%)',
                  boxShadow: '0 0 26px rgba(234,88,12,0.46)',
                }}
              >
                <span>{coverT.enterBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </div>
        </footer>
      </section>

      {/* 2. ABOUT VOL. 01 — PART 1: Masthead + Profile + QuoteDeck + Facts */}
      <section
        data-capture-page="true"
        data-capture-bg={pageBg}
        data-capture-label={lang === 'vi' ? 'Giới thiệu (1/2) · Hồ sơ' : 'About (1/2) · Profile'}
        className={slideBase}
        style={slideStyle}
      >
        <CaptureHeaderChrome
          studioName={profile.studioName}
          activePage="about"
          lang={lang}
          isDark={isDark}
          accentHex={accentHex}
        />

        <div className="overflow-hidden rounded-2xl border px-9 py-8" style={sheetStyle}>
          {/* Running line */}
          <div
            className="flex items-center justify-between border-b pb-3 font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.2em]"
            style={{ borderColor: borderMain, color: textSoft }}
          >
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
              {aboutT.kicker}
            </span>
            <span style={{ color: goldSoft }}>VOL. 01 / 04</span>
          </div>

          {/* Masthead with barcode stamp & seal */}
          <div className="mt-7 grid grid-cols-12 items-center gap-5">
            <div className="col-span-3 flex flex-col items-start gap-2">
              <span
                className="font-mono-tabular text-[9.5px] font-medium uppercase tracking-[0.24em]"
                style={{ color: goldSoft }}
              >
                {aboutT.stamp}
              </span>
              <div className="flex items-center gap-1.5">
                {[2, 1, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2].map((w, i) => (
                  <span
                    key={i}
                    className="inline-block h-6 rounded-[0.5px]"
                    style={{
                      width: `${w * 2}px`,
                      backgroundColor:
                        i === 4
                          ? accentHex
                          : i === 8
                            ? isDark
                              ? '#E11D2E'
                              : '#B91C1C'
                            : isDark
                              ? 'rgba(255,247,237,0.55)'
                              : 'rgba(28,16,13,0.45)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="col-span-6 text-center">
              <h2 className="font-serif-accent text-6xl font-bold leading-[1.18] tracking-[-0.015em]">
                <span>{aboutT.heading1} </span>
                <span className="italic" style={{ color: accentHex }}>
                  {aboutT.heading2}
                </span>
              </h2>
            </div>

            <div className="col-span-3 flex justify-end">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full border"
                style={{ borderColor: borderStrong }}
              >
                <FourPointStar className="h-8 w-8" color={accentHex} />
              </div>
            </div>
          </div>

          {/* 3-Column Editorial Profile */}
          <div className="mt-9 grid grid-cols-12 items-start gap-8">
            {/* Left: Analog Viewfinder Portrait */}
            <div className="col-span-3">
              <div
                className="rounded-xl border p-3.5"
                style={{ backgroundColor: cardBg, borderColor: borderStrong }}
              >
                <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-lg border border-[#F59E0B]/30 bg-[#090504]">
                  <img
                    src={safeAssetUrl(profile.photoUrl)}
                    alt={`FIG. 01 / ${profile.fullName}`}
                    loading="eager"
                    decoding="sync"
                    className="h-full w-full scale-[1.24] object-cover object-[48%_56%]"
                  />
                  {/* Corner viewfinder brackets */}
                  <span className="absolute top-2 left-2 h-3 w-3 border-t-[1.5px] border-l-[1.5px] border-[#FDE68A]/80" />
                  <span className="absolute top-2 right-2 h-3 w-3 border-t-[1.5px] border-r-[1.5px] border-[#FDE68A]/80" />
                  <span className="absolute bottom-2 left-2 h-3 w-3 border-b-[1.5px] border-l-[1.5px] border-[#FDE68A]/80" />
                  <span className="absolute bottom-2 right-2 h-3 w-3 border-b-[1.5px] border-r-[1.5px] border-[#FDE68A]/80" />
                </div>
                <p
                  className="mt-3 text-center font-mono-tabular text-[10px] uppercase tracking-[0.14em]"
                  style={{ color: textSoft }}
                >
                  <span className="font-bold" style={{ color: accentHex }}>
                    FIG. 01
                  </span>{' '}
                  /{' '}
                  <span
                    className="font-serif-accent text-xs italic font-medium normal-case"
                    style={{ color: textPrimary }}
                  >
                    {profile.fullName}
                  </span>
                </p>
              </div>
            </div>

            {/* Center: Bio & Academic DL */}
            <div className="col-span-6 space-y-4">
              <p
                className="font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.2em]"
                style={{ color: textSoft }}
              >
                <span style={{ color: accentHex }}>01</span> / {aboutT.aboutMeKicker}
              </p>
              <h3 className="font-serif-accent text-3xl font-bold leading-[1.24] tracking-[-0.01em]">
                {profile.fullName}
              </h3>
              <p className="drop-cap text-[14px] leading-[1.82]" style={{ color: textMuted }}>
                {aboutT.bio1}
              </p>
              <p className="text-[14px] leading-[1.82]" style={{ color: textMuted }}>
                {aboutT.bio2}
              </p>

              <dl
                className="mt-5 grid grid-cols-2 border-t text-[12.5px]"
                style={{ borderColor: borderMain }}
              >
                <div className="border-b py-3 pr-4" style={{ borderColor: borderMain }}>
                  <dt
                    className="font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: goldLabel }}
                  >
                    {aboutT.mssv}
                  </dt>
                  <dd className="mt-1 font-mono-tabular font-semibold">{profile.studentId}</dd>
                </div>
                <div
                  className="border-b border-l py-3 pl-4"
                  style={{ borderColor: borderMain }}
                >
                  <dt
                    className="font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: goldLabel }}
                  >
                    {aboutT.majorLabel}
                  </dt>
                  <dd className="mt-1 font-medium">{aboutT.majorValue}</dd>
                </div>
                <div className="col-span-2 border-b py-3" style={{ borderColor: borderMain }}>
                  <dt
                    className="font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: goldLabel }}
                  >
                    {aboutT.schoolLabel}
                  </dt>
                  <dd className="mt-1 font-medium">{aboutT.schoolValue}</dd>
                </div>
                <div className="col-span-2 border-b py-3" style={{ borderColor: borderMain }}>
                  <dt
                    className="font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: goldLabel }}
                  >
                    {aboutT.courseLabel}
                  </dt>
                  <dd className="mt-1 font-medium">{aboutT.courseValue}</dd>
                </div>
              </dl>
            </div>

            {/* Right: QuoteDeck (all 4 reflections) + Quick Facts */}
            <div className="col-span-3 space-y-4">
              <div
                className="rounded-xl border p-4"
                style={{ backgroundColor: cardBg, borderColor: borderMain }}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <FourPointStar className="h-2.5 w-2.5" color={accentHex} />
                  <p
                    className="font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: goldSoft }}
                  >
                    {aboutT.noteLabel} · {quotes.length}
                  </p>
                  <FourPointStar className="h-2.5 w-2.5" color={accentHex} />
                </div>
                <div
                  className="my-2.5 h-px w-full"
                  style={{
                    backgroundImage: `linear-gradient(90deg, transparent, ${accentHex}, transparent)`,
                    opacity: 0.45,
                  }}
                />
                <div className="space-y-3">
                  {quotes.map((q, i) => (
                    <div
                      key={q.topic}
                      className={i > 0 ? 'border-t pt-2.5' : ''}
                      style={i > 0 ? { borderColor: borderMain } : undefined}
                    >
                      <p className="font-serif-accent text-[11.5px] italic leading-relaxed">
                        {q.text}
                      </p>
                      <p
                        className="mt-0.5 font-mono-tabular text-[8.5px] uppercase tracking-[0.14em]"
                        style={{ color: goldLabel }}
                      >
                        0{i + 1} · {q.topic}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="rounded-xl border p-4"
                style={{ backgroundColor: cardSubBg, borderColor: borderMain }}
              >
                <div
                  className="flex items-center justify-between border-b pb-2"
                  style={{ borderColor: borderMain }}
                >
                  <p
                    className="font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.2em]"
                    style={{ color: textSoft }}
                  >
                    {aboutT.factsLabel}
                  </p>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
                </div>
                <ul className="mt-3 space-y-2.5 text-[11.5px]">
                  <li>
                    <span
                      className="block font-mono-tabular text-[9px] uppercase tracking-wider"
                      style={{ color: textSoft }}
                    >
                      {aboutT.fact1Label}
                    </span>
                    <span className="font-medium">{aboutT.fact1Val}</span>
                  </li>
                  <li>
                    <span
                      className="block font-mono-tabular text-[9px] uppercase tracking-wider"
                      style={{ color: textSoft }}
                    >
                      {aboutT.fact2Label}
                    </span>
                    <span className="font-medium">{aboutT.fact2Val}</span>
                  </li>
                  <li>
                    <span
                      className="block font-mono-tabular text-[9px] uppercase tracking-wider"
                      style={{ color: textSoft }}
                    >
                      {aboutT.fact3Label}
                    </span>
                    <span className="font-medium">{aboutT.fact3Val}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT VOL. 01 — PART 2: 4 Closer Look Cards + 7-Week Roadmap + Activity Heatmap */}
      <section
        data-capture-page="true"
        data-capture-bg={pageBg}
        data-capture-label={
          lang === 'vi'
            ? 'Giới thiệu (2/2) · Góc nhìn, Lộ trình & Tiến độ'
            : 'About (2/2) · Closer Look, Roadmap & Heatmap'
        }
        className={slideBase}
        style={slideStyle}
      >
        <CaptureHeaderChrome
          studioName={profile.studioName}
          activePage="about"
          lang={lang}
          isDark={isDark}
          accentHex={accentHex}
        />

        <div className="overflow-hidden rounded-2xl border px-9 py-8" style={sheetStyle}>
          {/* All 4 Closer Look Accordion Cards expanded in their authentic surface colors */}
          <div className="flex items-end justify-between border-b pb-3" style={{ borderColor: borderMain }}>
            <div>
              <p
                className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.22em]"
                style={{ color: goldLabel }}
              >
                {aboutT.closerKicker}
              </p>
              <h3 className="mt-1 font-serif-accent text-3xl font-bold leading-[1.2]">
                {aboutT.closerHeading1}{' '}
                <span className="italic" style={{ color: accentHex }}>
                  {aboutT.closerHeading2}
                </span>
              </h3>
            </div>
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.18em]" style={{ color: goldSoft }}>
              01 – 0{tabs.length}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            {tabs.map((tab) => {
              const tr = lang === 'en' ? CLOSER_LOOK_EN[tab.id] : null;
              const tabTheme = getSurfaceForTheme(
                tab.surfaceHex,
                tab.accentHex,
                themeMode,
                tab.textHex === '#FFFFFF',
              );
              return (
                <article
                  key={tab.id}
                  className="relative overflow-hidden rounded-xl border p-5"
                  style={{
                    backgroundColor: tabTheme.bg,
                    borderColor: isDark ? 'rgba(245,158,11,0.24)' : 'rgba(180,83,9,0.24)',
                    color: tabTheme.text,
                  }}
                >
                  <p
                    className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: tabTheme.accent }}
                  >
                    <FourPointStar className="h-2.5 w-2.5" color={tabTheme.accent} />
                    {tab.index} / {tr ? tr.label : tab.label}
                  </p>
                  <h4 className="mt-2 font-serif-accent text-xl font-bold leading-snug">
                    {tr ? tr.title : tab.title}
                  </h4>
                  <p className="mt-2 text-[12px] leading-[1.72]" style={{ color: tabTheme.muted }}>
                    {tr ? tr.body : tab.body}
                  </p>
                  <span
                    className="pointer-events-none absolute right-4 bottom-1 font-serif-accent text-5xl font-bold italic opacity-10"
                    style={{ color: tabTheme.accent }}
                  >
                    {tab.index}
                  </span>
                </article>
              );
            })}
          </div>

          {/* 7-Week Digital Competency Roadmap */}
          <div className="mt-8 border-t pt-6" style={{ borderColor: borderMain }}>
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p
                  className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.22em]"
                  style={{ color: goldLabel }}
                >
                  {roadT.kicker}
                </p>
                <h3 className="mt-1.5 whitespace-nowrap font-serif-accent text-2xl font-bold leading-[1.28]">
                  {roadT.title1}{' '}
                  <span className="italic" style={{ color: accentHex }}>
                    {roadT.title2}
                  </span>
                </h3>
              </div>
              <span
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{
                  borderColor: borderStrong,
                  backgroundColor: isDark ? 'rgba(245,158,11,0.14)' : 'rgba(254,243,199,0.75)',
                  color: goldSoft,
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" style={{ color: accentHex }} />
                {roadT.completed}
              </span>
            </div>

            <div
              className="mt-5 h-[2px] w-full"
              style={{
                background: 'linear-gradient(90deg, rgba(153,27,27,0.45), rgba(245,158,11,0.7), rgba(253,230,138,0.5))',
              }}
            />

            <div className="mt-4 grid grid-cols-4 gap-3">
              {projects.map((project) => {
                const meta = WEEK_META.find((m) => m.id === project.id);
                const title = lang === 'en' && meta ? meta.enTitle : project.title;
                const tags = meta ? meta.roadmapTags[lang] : project.keywords.slice(0, 2);
                return (
                  <div
                    key={project.id}
                    className="flex flex-col justify-between overflow-hidden rounded-lg border p-3.5"
                    style={{ backgroundColor: cardBg, borderColor: borderMain }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-wider"
                          style={{ color: accentHex }}
                        >
                          {roadT.weekLabel} {project.index}
                        </span>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: goldLabel }} />
                      </div>
                      <p className="mt-2 font-serif-accent text-[12.5px] font-bold leading-[1.42]">
                        {title}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded border px-1.5 py-0.5 font-mono-tabular text-[8.5px] leading-tight"
                          style={{
                            borderColor: borderMain,
                            color: goldSoft,
                            backgroundColor: isDark ? 'rgba(245,158,11,0.08)' : '#FEF3C7',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* 8th balanced completion card */}
              <div
                className="flex flex-col justify-between rounded-lg border p-3.5"
                style={{
                  backgroundColor: isDark ? 'rgba(245,158,11,0.1)' : '#FEF3C7',
                  borderColor: borderStrong,
                }}
              >
                <span
                  className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: goldLabel }}
                >
                  {lang === 'vi' ? 'Tổng kết lộ trình' : 'Roadmap Summary'}
                </span>
                <div>
                  <p className="font-serif-accent text-2xl font-bold leading-[1.2]" style={{ color: accentHex }}>
                    {projects.length}/{projects.length} {lang === 'vi' ? 'tuần' : 'weeks'}
                  </p>
                  <p className="mt-1 text-[10.5px] leading-[1.45]" style={{ color: textMuted }}>
                    {lang === 'vi'
                      ? 'Đầy đủ báo cáo, bảng dữ liệu & 60 ảnh minh chứng.'
                      : 'Complete reports, tables & 60 evidence images.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Week Activity Heatmap */}
          <div
            className="mt-7 rounded-xl border p-5"
            style={{ backgroundColor: cardBg, borderColor: borderMain }}
          >
            <div className="flex items-baseline justify-between border-b pb-2.5" style={{ borderColor: borderMain }}>
              <div>
                <p
                  className="font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: goldLabel }}
                >
                  {lang === 'vi'
                    ? 'Nhịp độ học tập · Tháng 10–12/2026'
                    : 'Course Activity · Oct–Dec 2026'}
                </p>
                <h4 className="mt-0.5 font-serif-accent text-xl font-bold">
                  {lang === 'vi' ? 'Bản đồ tiến độ 7 tuần' : '7-Week Submission Heatmap'}
                </h4>
              </div>
              <div className="flex items-center gap-1.5 font-mono-tabular text-[9.5px]" style={{ color: textSoft }}>
                <span>{lang === 'vi' ? 'Ít' : 'Less'}</span>
                {[0, 1, 2, 3].map((lvl) => (
                  <span
                    key={lvl}
                    className="inline-block h-2.5 w-2.5 rounded-[2px] border"
                    style={{
                      backgroundColor:
                        lvl === 0
                          ? isDark
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(28,16,13,0.09)'
                          : lvl === 1
                            ? 'rgba(245,158,11,0.34)'
                            : lvl === 2
                              ? 'rgba(245,158,11,0.68)'
                              : '#FDE68A',
                      borderColor: lvl === 3 ? '#F59E0B' : 'transparent',
                    }}
                  />
                ))}
                <span>{lang === 'vi' ? 'Nộp bài' : 'Submit'}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-8">
              <div className="grid grid-flow-col grid-rows-7 gap-1.5">
                {STATIC_HEAT_CELLS.map((cell) => (
                  <span
                    key={cell.date}
                    className="h-4 w-4 rounded-[3px] border"
                    style={{
                      backgroundColor:
                        cell.level === 0
                          ? isDark
                            ? 'rgba(255,255,255,0.06)'
                            : 'rgba(28,16,13,0.09)'
                          : cell.level === 1
                            ? 'rgba(245,158,11,0.34)'
                            : cell.level === 2
                              ? 'rgba(245,158,11,0.68)'
                              : '#FDE68A',
                      borderColor: cell.level === 3 ? '#F59E0B' : 'transparent',
                    }}
                  />
                ))}
              </div>

              <div className="grid flex-1 grid-cols-2 gap-x-5 gap-y-1.5 text-[10.5px]">
                {projects.map((p) => {
                  const dateIso = ASSIGNMENT_DATES[p.id];
                  const hit = dateIso ? HEATMAP_MILESTONES[dateIso] : null;
                  return (
                    <div key={p.id} className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-[2px] bg-[#FDE68A] border border-[#F59E0B]" />
                      <span className="font-mono-tabular font-semibold" style={{ color: goldLabel }}>
                        {dateIso ? formatLocaleDate(dateIso, lang) : ''}
                      </span>
                      <span className="truncate" style={{ color: textMuted }}>
                        {hit ? (lang === 'vi' ? hit.vi : hit.en) : p.title}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PROJECTS VOL. 02 — All 7 REAL RisographPoster Cards + Full 2D SkillConstellationMap */}
      <section
        data-capture-page="true"
        data-capture-bg={pageBg}
        data-capture-label={
          lang === 'vi'
            ? 'Dự án · 7 Poster & Chòm sao kỹ năng'
            : 'Projects · 7 Posters & Skill Constellation'
        }
        className={slideBase}
        style={slideStyle}
      >
        <CaptureHeaderChrome
          studioName={profile.studioName}
          activePage="projects"
          lang={lang}
          isDark={isDark}
          accentHex={accentHex}
        />

        <div className="overflow-hidden rounded-2xl border px-9 py-8" style={sheetStyle}>
          <div
            className="flex items-center justify-between border-b pb-3 font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.2em]"
            style={{ borderColor: borderMain, color: textSoft }}
          >
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
              {projT.kicker} · 0{projects.length} {projT.unit}
            </span>
            <span style={{ color: goldSoft }}>VOL. 02 / 04</span>
          </div>

          <h2 className="mt-5 font-serif-accent text-5xl font-bold leading-[1.22] tracking-tight">
            {projT.heading1}{' '}
            <span className="italic" style={{ color: accentHex }}>
              {projT.heading2}
            </span>
          </h2>

          {/* All 7 authentic RisographPoster cards */}
          <div className="mt-6 grid grid-cols-4 gap-4">
            {projects.map((project) => {
              const meta = WEEK_META.find((m) => m.id === project.id);
              const title = lang === 'en' && meta ? meta.enTitle : project.title;
              const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
              const dateIso = ASSIGNMENT_DATES[project.id];
              const pAccent = getAccentHexOnDark(project.accentHex, themeMode);
              let imgCount = 0;
              let tableCount = 0;
              for (const ep of project.evidencePages) {
                for (const it of ep.items ?? []) {
                  if (it.images) imgCount += it.images.length;
                  if (it.table) tableCount++;
                }
              }

              return (
                <article
                  key={project.id}
                  className="flex flex-col rounded-xl border p-3"
                  style={{ backgroundColor: cardBg, borderColor: borderMain }}
                >
                  <div className="h-[224px] w-full">
                    <RisographPoster
                      artId={project.artId}
                      posterWord={project.posterWord}
                      index={project.index}
                      studioName={profile.studioName}
                    />
                  </div>
                  <div className="mt-3 flex flex-1 flex-col justify-between">
                    <div>
                      <p
                        className="font-mono-tabular text-[9px] font-bold uppercase tracking-[0.16em]"
                        style={{ color: pAccent }}
                      >
                        {project.index} / {category}
                      </p>
                      <h3 className="mt-1 font-serif-accent text-[13.5px] font-bold leading-snug">
                        {title}
                      </h3>
                      <p className="mt-1 text-[10.5px] leading-[1.5]" style={{ color: textMuted }}>
                        {project.subtitle}
                      </p>
                    </div>
                    <div
                      className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t pt-2 font-mono-tabular text-[8.5px]"
                      style={{ borderColor: borderMain, color: goldSoft }}
                    >
                      <span>{dateIso ? formatLocaleDate(dateIso, lang) : ''}</span>
                      <span>
                        {imgCount > 0 ? `${imgCount} ảnh` : ''}
                        {imgCount > 0 && tableCount > 0 ? ' · ' : ''}
                        {tableCount > 0 ? `${tableCount} bảng` : ''}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* 8th summary tile balancing the 4x2 grid */}
            <div
              className="flex flex-col justify-between rounded-xl border p-5"
              style={{
                backgroundColor: isDark ? '#1A0F0A' : '#FEF3C7',
                borderColor: borderStrong,
              }}
            >
              <div>
                <p
                  className="font-mono-tabular text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: goldLabel }}
                >
                  {lang === 'vi' ? 'Tổng kết học phần' : 'Course Summary'}
                </p>
                <p className="mt-3 font-serif-accent text-4xl font-bold leading-none" style={{ color: accentHex }}>
                  7 / 7
                </p>
                <p className="mt-2 text-xs leading-relaxed" style={{ color: textMuted }}>
                  {lang === 'vi'
                    ? 'Hoàn thành trọn bộ 7 tuần thực hành Nhập môn Công nghệ số & Ứng dụng AI tại ULIS-VNU.'
                    : 'Completed all 7 practical coursework weeks in Digital Tech & AI at ULIS-VNU.'}
                </p>
              </div>
              <div
                className="space-y-1.5 border-t pt-3 font-mono-tabular text-[10.5px]"
                style={{ borderColor: borderMain }}
              >
                <div className="flex justify-between">
                  <span style={{ color: textSoft }}>{lang === 'vi' ? 'Ảnh minh chứng' : 'Evidence images'}</span>
                  <span className="font-bold" style={{ color: goldSoft }}>60</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: textSoft }}>{lang === 'vi' ? 'Bảng dữ liệu' : 'Data tables'}</span>
                  <span className="font-bold" style={{ color: goldSoft }}>12</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: textSoft }}>{lang === 'vi' ? 'Tổng trang PDF gốc' : 'Original PDF pages'}</span>
                  <span className="font-bold" style={{ color: goldSoft }}>{totalPdfPages}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Full 2D Skill Constellation Map */}
          <StaticConstellationMap projects={projects} lang={lang} />
        </div>
      </section>

      {/* 5 & 6. ALL 7 WEEKS — FULL DETAIL SLIDE + ALL EVIDENCE PAGES */}
      {projects.map((project) => {
        const meta = WEEK_META.find((m) => m.id === project.id);
        const title = lang === 'en' && meta ? meta.enTitle : project.title;
        const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
        const subtitle = lang === 'en' && meta ? meta.enSubtitle : project.subtitle;
        const task = lang === 'en' && meta ? meta.enTask : project.taskDescription;
        const steps = lang === 'en' && meta ? meta.enSteps : project.readingSteps;
        const result = lang === 'en' && meta ? meta.enResult : project.resultNote;
        const obstacle = lang === 'en' && meta ? meta.enObstacle : project.obstacleNote;
        const handling = lang === 'en' && meta ? meta.enHandling : project.handlingNote;
        const btsNote = BEHIND_THE_SCENES_NOTES[project.id];
        const pullQuote = ASSIGNMENT_PULL_QUOTES[project.id]?.[lang];
        const dateIso = ASSIGNMENT_DATES[project.id];
        const pAccent = getAccentHexOnDark(project.accentHex, themeMode);
        const heroSurface = getSurfaceForTheme(project.bannerBgHex, project.accentHex, themeMode);

        return (
          <div key={project.id}>
            {/* WEEK OVERVIEW REPORT SLIDE (mirroring ProjectDetailView.tsx) */}
            <section
              data-capture-page="true"
              data-capture-bg={pageBg}
              data-capture-label={`${formatWeekLabel(project.index, lang)} · ${category}`}
              className={slideBase}
              style={slideStyle}
            >
              <CaptureHeaderChrome
                studioName={profile.studioName}
                activePage="projects"
                lang={lang}
                isDark={isDark}
                accentHex={accentHex}
              />

              <div className="overflow-hidden rounded-2xl border px-9 py-8" style={sheetStyle}>
                <div
                  className="flex items-center justify-between border-b pb-3 font-mono-tabular text-[10px] font-medium uppercase tracking-[0.2em]"
                  style={{ borderColor: borderMain, color: textSoft }}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: pAccent }} />
                    {UI_TEXT[lang].detail.issuePrefix} {project.index} · {category}
                  </span>
                  <span style={{ color: goldSoft }}>
                    VOL. {project.index} / 0{projects.length}
                  </span>
                </div>

                {/* Hero Banner with real RisographPoster */}
                <div
                  className="mt-5 grid grid-cols-12 items-center gap-7 rounded-2xl border p-6"
                  style={{ backgroundColor: heroSurface.bg, borderColor: heroSurface.border }}
                >
                  <div className="col-span-3 flex justify-center">
                    <div className="h-[238px] w-[184px]">
                      <RisographPoster
                        artId={project.artId}
                        posterWord={project.posterWord}
                        index={project.index}
                        studioName={profile.studioName}
                      />
                    </div>
                  </div>
                  <div className="col-span-9">
                    <p
                      className="font-mono-tabular text-[10.5px] font-semibold uppercase tracking-[0.2em]"
                      style={{ color: heroSurface.accent }}
                    >
                      {formatWeekLabel(project.index, lang)} / {category}
                      {dateIso ? ` · ${formatLocaleDate(dateIso, lang)}` : ''}
                    </p>
                    <h2
                      className="mt-2 font-serif-accent text-4xl font-bold leading-[1.24]"
                      style={{ color: heroSurface.text }}
                    >
                      {title}
                    </h2>
                    <p className="mt-2.5 text-[13.5px] leading-[1.65]" style={{ color: heroSurface.muted }}>
                      {subtitle}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded-full border px-2.5 py-0.5 font-mono-tabular text-[9.5px] font-semibold uppercase tracking-wider"
                          style={{
                            borderColor: heroSurface.accent,
                            color: heroSurface.text,
                            backgroundColor: isDark ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.55)',
                          }}
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Task + Editorial Pull Quote */}
                <div
                  className="mt-5 rounded-xl border p-5"
                  style={{ backgroundColor: cardBg, borderColor: borderMain }}
                >
                  <p
                    className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.18em]"
                    style={{ color: pAccent }}
                  >
                    {UI_TEXT[lang].detail.taskLabel}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-[1.76]" style={{ color: textMuted }}>
                    {task}
                  </p>
                  {pullQuote ? (
                    <blockquote
                      className="mt-3.5 border-l-[3px] pl-4 font-serif-accent text-[15px] italic leading-relaxed"
                      style={{ borderColor: accentHex, color: goldSoft }}
                    >
                      {pullQuote}
                    </blockquote>
                  ) : (
                    project.questionHeadline && (
                      <p
                        className="mt-3 border-l-2 pl-3 font-serif-accent text-sm italic"
                        style={{ borderColor: '#E11D2E', color: goldSoft }}
                      >
                        “{project.questionHeadline}”
                      </p>
                    )
                  )}
                </div>

                {/* Workflow Steps */}
                <div className="mt-5">
                  <p
                    className="font-mono-tabular text-[10px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: goldLabel }}
                  >
                    {'// '}
                    {UI_TEXT[lang].detail.stepsLabel}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-3">
                    {steps.map((step) => (
                      <div
                        key={step.num}
                        className="flex items-start gap-3 rounded-lg border px-4 py-3"
                        style={{ backgroundColor: cardBg, borderColor: borderMain }}
                      >
                        <span
                          className="shrink-0 font-mono-tabular text-xs font-bold"
                          style={{ color: pAccent }}
                        >
                          {step.num}
                        </span>
                        <div>
                          <p className="text-[12.5px] font-bold">{step.label}</p>
                          <p className="mt-0.5 text-[11.5px] leading-[1.58]" style={{ color: textMuted }}>
                            {step.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3-Column Insight Boxes (ALL expanded) */}
                <div className="mt-5 grid grid-cols-3 gap-4">
                  <div className="rounded-xl border p-4" style={{ backgroundColor: cardBg, borderColor: borderMain }}>
                    <p
                      className="flex items-center gap-1.5 font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.16em]"
                      style={{ color: goldLabel }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {UI_TEXT[lang].detail.resultLabel}
                    </p>
                    <p className="mt-2 text-[11.5px] leading-[1.68]" style={{ color: textMuted }}>
                      {result}
                    </p>
                  </div>
                  <div
                    className="rounded-xl border p-4"
                    style={{
                      backgroundColor: isDark ? '#190B0B' : '#FEF2F2',
                      borderColor: isDark ? 'rgba(225,29,46,0.34)' : 'rgba(185,28,28,0.28)',
                    }}
                  >
                    <p
                      className="flex items-center gap-1.5 font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.16em]"
                      style={{ color: isDark ? '#FCA5A5' : '#B91C1C' }}
                    >
                      <AlertCircle className="h-3.5 w-3.5" />
                      {UI_TEXT[lang].detail.obstacleLabel}
                    </p>
                    <p className="mt-2 text-[11.5px] leading-[1.68]" style={{ color: textMuted }}>
                      {obstacle}
                    </p>
                  </div>
                  <div className="rounded-xl border p-4" style={{ backgroundColor: cardSubBg, borderColor: borderMain }}>
                    <p className="flex items-center gap-1.5 font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.16em]">
                      <Wrench className="h-3.5 w-3.5" style={{ color: accentHex }} />
                      {UI_TEXT[lang].detail.handlingLabel}
                    </p>
                    <p className="mt-2 text-[11.5px] leading-[1.68]" style={{ color: textMuted }}>
                      {handling}
                    </p>
                  </div>
                </div>

                {/* Behind-the-Scenes Note ("Ghi chú của Hưng") */}
                {btsNote && (
                  <div
                    className="mt-4 rounded-xl border p-4"
                    style={{ backgroundColor: cardBg, borderColor: borderStrong }}
                  >
                    <p
                      className="flex items-center gap-2 font-serif-accent text-base font-bold"
                      style={{ color: goldSoft }}
                    >
                      <NotebookPen className="h-4 w-4" style={{ color: accentHex }} />
                      {lang === 'vi' ? 'Ghi chú của Hưng' : 'Hung’s Behind-the-Scenes Note'}
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-4 text-[11.5px] leading-[1.62]">
                      <div>
                        <p className="font-mono-tabular text-[9px] font-bold uppercase tracking-[0.14em]" style={{ color: goldLabel }}>
                          {lang === 'vi' ? 'Điều bất ngờ' : 'Surprising'}
                        </p>
                        <p className="mt-1" style={{ color: textMuted }}>{btsNote.surprising[lang]}</p>
                      </div>
                      <div>
                        <p className="font-mono-tabular text-[9px] font-bold uppercase tracking-[0.14em]" style={{ color: isDark ? '#F87171' : '#B91C1C' }}>
                          {lang === 'vi' ? 'Phần tốn công nhất' : 'Most Effort'}
                        </p>
                        <p className="mt-1" style={{ color: textMuted }}>{btsNote.timeConsuming[lang]}</p>
                      </div>
                      <div>
                        <p className="font-mono-tabular text-[9px] font-bold uppercase tracking-[0.14em]" style={{ color: goldSoft }}>
                          {lang === 'vi' ? 'Bài học đọng lại' : 'Lasting Takeaway'}
                        </p>
                        <p className="mt-1" style={{ color: textMuted }}>{btsNote.takeaway[lang]}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Transfer strip */}
                {project.transferBody && (
                  <div
                    className="mt-4 flex items-center justify-between gap-5 rounded-xl border px-5 py-3"
                    style={{ backgroundColor: cardSubBg, borderColor: borderMain }}
                  >
                    <span className="inline-flex shrink-0 items-center gap-2 font-serif-accent text-sm font-bold">
                      <Lightbulb className="h-4 w-4" style={{ color: accentHex }} />
                      {project.transferLabel}
                    </span>
                    <span className="text-right text-[11.5px]" style={{ color: textMuted }}>
                      {project.transferBody}
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* ALL MINH CHỨNG ĐÍNH KÈM — Exact replica of ProjectDetailView.tsx "Toàn bộ (.docx)" viewer */}
            {(() => {
              let weekImageCount = 0;
              for (const ep of project.evidencePages) {
                for (const it of ep.items ?? []) {
                  weekImageCount += it.images?.length ?? 0;
                }
              }
              const docLabel =
                project.evidenceDocLabel ||
                `Bài tập tuần ${Number(project.index)} - ${profile.fullName}.docx`;
              const detailT = UI_TEXT[lang].detail;

              let renderedFirstHeader = false;
              const renderMinhChungTopChrome = () => (
                <div className="mb-5 flex flex-col gap-3.5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                    <h3
                      className="shrink-0 whitespace-nowrap font-serif-accent text-2xl font-bold leading-[1.28] tracking-tight"
                      style={{ color: textPrimary }}
                    >
                      {detailT.evidenceLabel}
                    </h3>
                    <div
                      className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border p-0.5"
                      style={{
                        backgroundColor: isDark ? 'rgba(22,12,9,0.92)' : 'rgba(255,255,255,0.9)',
                        borderColor: borderMain,
                      }}
                    >
                      <span
                        className="inline-flex min-h-[30px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold"
                        style={{
                          backgroundColor: isDark ? '#F59E0B' : '#1C100D',
                          color: isDark ? '#070403' : '#FFF7ED',
                        }}
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Toàn bộ (.docx)
                      </span>
                      <span
                        className="inline-flex min-h-[30px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold"
                        style={{ color: textMuted }}
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Chia trang ({project.evidencePages.length})
                      </span>
                      <span
                        className="inline-flex min-h-[30px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold"
                        style={{ color: textMuted }}
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        PDF gốc
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className="inline-flex h-[34px] items-center rounded-full border px-1 font-mono-tabular text-[11px] font-semibold"
                      style={{
                        backgroundColor: isDark ? 'rgba(22,12,9,0.92)' : 'rgba(255,255,255,0.9)',
                        borderColor: borderMain,
                        color: textPrimary,
                      }}
                    >
                      <span className="inline-flex h-7 w-7 items-center justify-center opacity-80">A-</span>
                      <span
                        className="inline-flex h-7 items-center justify-center px-2"
                        style={{ color: goldLabel }}
                      >
                        A
                      </span>
                      <span className="inline-flex h-7 w-7 items-center justify-center opacity-80">A+</span>
                    </div>
                    <span
                      className="inline-flex h-[34px] items-center gap-1 rounded-full border px-3 font-mono-tabular text-[11px] font-semibold"
                      style={{ borderColor: borderStrong, color: textMuted }}
                    >
                      <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Full
                    </span>
                    <span
                      className="inline-flex h-[34px] items-center rounded-full border px-3 font-mono-tabular text-[11px] font-semibold"
                      style={{ borderColor: borderStrong, color: textMuted }}
                    >
                      Aa+
                    </span>
                    <span
                      className="inline-flex h-[34px] items-center gap-1 rounded-full border px-3 font-mono-tabular text-[11px] font-semibold"
                      style={{ borderColor: borderStrong, color: textMuted }}
                    >
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === 'vi' ? 'Dịu mắt' : 'Amber'}
                    </span>
                    <span className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#991B1B] to-[#D97706] px-4 text-xs font-semibold text-[#FFF7ED]">
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      {detailT.printSingle}
                    </span>
                  </div>
                </div>
              );

              return project.evidencePages.map((ep) => {
                const chunks = chunkEvidencePage(ep);
                const pageChunks: Array<{ items: EvidenceItem[] | null; cIdx: number; total: number }> =
                  chunks.length === 0
                    ? [{ items: null, cIdx: 0, total: 1 }]
                    : chunks.map((items, cIdx) => ({ items, cIdx, total: chunks.length }));

                return pageChunks.map(({ items, cIdx, total }) => {
                  const showFullTop = !renderedFirstHeader;
                  renderedFirstHeader = true;

                  return (
                    <section
                      key={`${project.id}-ep-${ep.pageNumber}-c${cIdx}`}
                      data-capture-page="true"
                      data-capture-bg={pageBg}
                      data-capture-label={`Tuần ${project.index} · Minh chứng tr.${ep.pageNumber}${total > 1 ? ` (${cIdx + 1}/${total})` : ''}`}
                      className={slideBase}
                      style={slideStyle}
                    >
                      <div
                        className="overflow-hidden rounded-2xl border px-9 py-7"
                        style={sheetStyle}
                      >
                        {showFullTop && renderMinhChungTopChrome()}

                        {/* Exact .docx Document Header Bar matching ProjectDetailView.tsx */}
                        <div
                          className="flex items-center justify-between gap-3 rounded-t-xl border px-4 py-2.5 text-xs"
                          style={{
                            backgroundColor: isDark ? '#160C09' : '#FEF3C7',
                            borderColor: isDark ? 'rgba(245,158,11,0.22)' : 'rgba(180,83,9,0.25)',
                            color: isDark ? 'rgba(255,247,237,0.85)' : '#1C100D',
                          }}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#D97706] text-[9px] font-black text-[#070403]">
                              W
                            </span>
                            <span className="truncate font-semibold">{docLabel}</span>
                            <span
                              className="shrink-0 font-mono-tabular text-[10px] font-medium uppercase tracking-wider"
                              style={{ color: isDark ? 'rgba(253,230,138,0.8)' : '#78350F' }}
                            >
                              ·{' '}
                              {weekImageCount > 0
                                ? `DOCX · ${weekImageCount} ảnh minh chứng`
                                : 'DOCX'}
                              {!showFullTop && ` · TR. ${ep.pageNumber}`}
                              {total > 1 ? ` (${cIdx + 1}/${total})` : ''}
                            </span>
                          </div>
                          <span
                            className="inline-flex shrink-0 items-center gap-1 font-semibold"
                            style={{ color: isDark ? '#FDE68A' : '#92400E' }}
                          >
                            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'vi' ? 'Phóng to' : 'Expand'}
                          </span>
                        </div>

                        {/* Dark viewport frame + crisp white Word-style paper sheet */}
                        <div
                          className="rounded-b-xl border border-t-0 p-6"
                          style={{
                            backgroundColor: isDark ? '#1B1210' : '#EFE7DD',
                            borderColor: isDark ? 'rgba(245,158,11,0.2)' : 'rgba(180,83,9,0.22)',
                          }}
                        >
                          <article className="mx-auto max-w-[920px] rounded-[4px] border border-[#0B0F17]/20 bg-white p-9 text-[#0B0F17] shadow-md">
                            {items === null ? (
                              <div className="space-y-2.5 text-[14px] leading-[1.85] text-[#0B0F17]">
                                {ep.heading && (
                                  <h4 className="mb-2 font-bold text-[#0B0F17]">{ep.heading}</h4>
                                )}
                                {ep.lines.map((line, i) => (
                                  <p key={i} className="whitespace-pre-wrap">
                                    {line}
                                  </p>
                                ))}
                              </div>
                            ) : (
                              <div className="space-y-4">
                                {items.map((item, iIdx) => (
                                  <div key={iIdx} className="space-y-2.5">
                                    {item.text && (
                                      <p
                                        className={`whitespace-pre-wrap text-[14px] leading-[1.75] text-[#0B0F17] ${
                                          item.bold ? 'font-bold' : ''
                                        }`}
                                      >
                                        {item.text}
                                      </p>
                                    )}
                                    {item.subLines && item.subLines.length > 0 && (
                                      <div className="space-y-1.5 text-[14px] leading-[1.75] text-[#0B0F17]">
                                        {item.subLines.map((sub, sIdx) => (
                                          <p key={sIdx} className="whitespace-pre-wrap">
                                            {sub}
                                          </p>
                                        ))}
                                      </div>
                                    )}
                                    {item.table && <CaptureTable table={item.table} />}
                                    {item.images && item.images.length > 0 && (
                                      <CaptureImages
                                        images={item.images}
                                        fallbackAlt={`${title} — Minh chứng`}
                                      />
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </article>
                        </div>
                      </div>
                    </section>
                  );
                });
              });
            })()}
          </div>
        );
      })}

      {/* 7. CONCLUSION VOL. 03 — 6 Reflection Cards + 3-Plate Print Simulator + Gratitude Letter + QR */}
      <section
        data-capture-page="true"
        data-capture-bg={pageBg}
        data-capture-label={
          lang === 'vi'
            ? 'Kết luận · Phản tư, 3 lớp mực & Thư tri ân'
            : 'Conclusion · Reflections, 3-Plate & Gratitude'
        }
        className={slideBase}
        style={slideStyle}
      >
        <CaptureHeaderChrome
          studioName={profile.studioName}
          activePage="conclusion"
          lang={lang}
          isDark={isDark}
          accentHex={accentHex}
        />

        <div className="overflow-hidden rounded-2xl border px-9 py-8" style={sheetStyle}>
          <div
            className="flex items-center justify-between border-b pb-3 font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.2em]"
            style={{ borderColor: borderMain, color: textSoft }}
          >
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
              {concT.kicker}
            </span>
            <span style={{ color: goldSoft }}>VOL. 03 / 04</span>
          </div>

          <div className="mt-5 flex items-baseline justify-between gap-4">
            <h2 className="font-serif-accent text-4xl font-bold leading-[1.15]">
              {concT.heading1}{' '}
              <span className="italic" style={{ color: accentHex }}>
                {concT.heading2}
              </span>
            </h2>
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.2em]" style={{ color: goldSoft }}>
              {concT.noteTag}
            </span>
          </div>

          {/* 2x3 Reflection Grid in exact surface themes */}
          <div className="mt-5 grid grid-cols-2 gap-3.5">
            {cards.map((card) => {
              const tr = lang === 'en' ? CONCLUSION_EN[card.index] : null;
              const cardTheme = getSurfaceForTheme(card.surfaceHex, card.accentHex, themeMode, card.dark);
              return (
                <article
                  key={card.id}
                  className="rounded-xl border p-4"
                  style={{
                    backgroundColor: cardTheme.bg,
                    borderColor: cardTheme.border,
                    color: cardTheme.text,
                  }}
                >
                  <p
                    className="inline-flex items-center gap-1.5 font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.18em]"
                    style={{ color: cardTheme.accent }}
                  >
                    <FourPointStar className="h-2.5 w-2.5" color={cardTheme.accent} />
                    {card.index} / {tr ? tr.kicker : card.kicker}
                  </p>
                  <h3 className="mt-1.5 font-serif-accent text-lg font-bold leading-snug">
                    {tr ? tr.title : card.title}
                  </h3>
                  <p className="mt-1.5 text-[11.5px] leading-[1.65]" style={{ color: cardTheme.muted }}>
                    {tr ? tr.body : card.body}
                  </p>
                </article>
              );
            })}
          </div>

          {/* 3-Plate Print Simulator */}
          <div
            className="mt-6 grid grid-cols-12 items-center gap-8 rounded-2xl border p-6"
            style={{ backgroundColor: cardBg, borderColor: borderMain }}
          >
            <div className="col-span-4 flex justify-center">
              <div
                className="relative flex h-[210px] w-[210px] items-center justify-center overflow-hidden rounded-xl border"
                style={{
                  backgroundColor: isDark ? '#0E0706' : '#FAF3EB',
                  borderColor: borderStrong,
                }}
              >
                <div className="absolute h-28 w-28 -translate-x-7 -translate-y-7 rotate-6 rounded-lg bg-[#D97706] opacity-85" />
                <div className="absolute h-28 w-28 translate-x-7 translate-y-7 rounded-full bg-[#B91C1C] opacity-85" />
                <div
                  className="absolute h-20 w-32 translate-x-5 -translate-y-9 -rotate-6 rounded-sm border"
                  style={{
                    backgroundColor: isDark ? 'rgba(18,9,7,0.9)' : 'rgba(28,16,13,0.9)',
                    borderColor: 'rgba(253,230,138,0.55)',
                  }}
                />
                <div className="relative z-10 rounded-md border border-[#F59E0B]/50 bg-[#0A0504]/92 px-4 py-2.5 text-center">
                  <p className="font-serif-accent text-lg font-bold leading-tight text-[#FFF7ED]">
                    {concT.plateTitle1}
                    <br />
                    <span className="italic text-[#FBBF24]">{concT.plateTitle2}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="col-span-8">
              <p
                className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.22em]"
                style={{ color: goldLabel }}
              >
                {concT.plateKicker}
              </p>
              <blockquote className="mt-2 font-serif-accent text-2xl font-bold leading-snug">
                “{concT.plateQuote}”
              </blockquote>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#F59E0B] px-4 py-1 text-[11px] font-bold text-[#070403]">
                  {concT.plates.troi}
                </span>
                <span className="rounded-full bg-[#E11D2E] px-4 py-1 text-[11px] font-bold text-[#FFF7ED]">
                  {concT.plates.do}
                </span>
                <span
                  className="rounded-full px-4 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: isDark ? '#FFF7ED' : '#1C100D',
                    color: isDark ? '#070403' : '#FFF7ED',
                  }}
                >
                  {concT.plates.den}
                </span>
              </div>
              <p className="mt-3 text-right font-serif-accent text-lg italic" style={{ color: goldSoft }}>
                ( {profile.fullName} )
              </p>
            </div>
          </div>

          {/* Gratitude Letter + Gold Signature */}
          <article
            className="mt-5 rounded-xl border p-6"
            style={{ backgroundColor: cardSubBg, borderColor: borderStrong }}
          >
            <div
              className="flex items-center justify-between border-b pb-2"
              style={{ borderColor: borderMain }}
            >
              <span
                className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.22em]"
                style={{ color: goldLabel }}
              >
                {UI_TEXT[lang].gratitude.kicker}
              </span>
              <span className="font-mono-tabular text-[10px]" style={{ color: goldSoft }}>
                2026
              </span>
            </div>
            <h3 className="mt-3 font-serif-accent text-2xl font-bold">
              {UI_TEXT[lang].gratitude.title}
            </h3>
            <div className="mt-2.5 space-y-2 text-[12.5px] leading-[1.78]" style={{ color: textMuted }}>
              <p>{UI_TEXT[lang].gratitude.para1}</p>
              <p>{UI_TEXT[lang].gratitude.para2}</p>
            </div>
            <div
              className="mt-4 flex flex-col items-end border-t pt-3"
              style={{ borderColor: borderMain }}
            >
              <StaticGoldSignature className="h-12 w-auto" isDark={isDark} />
              <p className="mt-1 font-mono-tabular text-[10px] tracking-[0.14em]" style={{ color: goldSoft }}>
                {UI_TEXT[lang].gratitude.signOff}
              </p>
            </div>
          </article>

          {/* Contact QR Card */}
          <div
            className="mt-5 flex items-center justify-between rounded-xl border px-6 py-4"
            style={{ backgroundColor: cardBg, borderColor: borderMain }}
          >
            <div>
              <p
                className="inline-flex items-center gap-1.5 font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.2em]"
                style={{ color: goldLabel }}
              >
                <QrCode className="h-3.5 w-3.5" />
                {concT.contactKicker}
              </p>
              <p className="mt-1 font-serif-accent text-xl font-bold">{concT.contactTitle}</p>
              <p className="mt-1 flex items-center gap-1.5 font-mono-tabular text-xs" style={{ color: textMuted }}>
                <Mail className="h-3.5 w-3.5" style={{ color: accentHex }} />
                {CONTACT_EMAIL}
              </p>
              <p className="mt-0.5 font-mono-tabular text-[11px]" style={{ color: goldSoft }}>
                {PORTFOLIO_URL}
              </p>
            </div>
            <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FFF7ED] p-2.5">
              <QRCodeSVG value={PORTFOLIO_URL} size={86} bgColor="#FFF7ED" fgColor="#1C100D" level="M" />
            </div>
          </div>
        </div>
      </section>

      {/* 8. FILES VOL. 04 — Brushed-Copper Folder + Complete 7-PDF Directory */}
      <section
        data-capture-page="true"
        data-capture-bg={pageBg}
        data-capture-label={lang === 'vi' ? 'Tệp bài tập (7 PDF gốc)' : 'Original 7 PDFs'}
        className={slideBase}
        style={slideStyle}
      >
        <CaptureHeaderChrome
          studioName={profile.studioName}
          activePage="files"
          lang={lang}
          isDark={isDark}
          accentHex={accentHex}
        />

        <div className="overflow-hidden rounded-2xl border px-9 py-8" style={sheetStyle}>
          <div
            className="flex items-center justify-between border-b pb-3 font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.2em]"
            style={{ borderColor: borderMain, color: textSoft }}
          >
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentHex }} />
              {filesT.kicker} · {projects.length} PDF
            </span>
            <span style={{ color: goldSoft }}>VOL. 04 / 04 · {totalPdfPages} {filesT.pages}</span>
          </div>

          <div className="mt-6 flex items-center justify-between gap-8 rounded-2xl border p-6" style={{ backgroundColor: cardBg, borderColor: borderMain }}>
            <div className="flex-1">
              <h2 className="font-serif-accent text-4xl font-bold leading-[1.15]">
                {filesT.heading1}{' '}
                <span className="italic" style={{ color: accentHex }}>
                  {filesT.heading2}
                </span>
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed" style={{ color: textMuted }}>
                {filesT.subtitle}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#FDE68A]/50 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-4 py-2 text-xs font-semibold text-[#FFF7ED]">
                <FileArchive className="h-4 w-4" />
                <span>{filesT.downloadZip}</span>
              </div>
            </div>
            <StaticCopperFolder isDark={isDark} />
          </div>

          <div className="mt-6 space-y-2.5">
            {projects.map((project) => {
              const meta = WEEK_META.find((m) => m.id === project.id);
              const title = lang === 'en' && meta ? meta.enTitle : project.title;
              const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
              const fileName =
                project.evidencePdfName ||
                `Bài tập tuần ${Number(project.index)} - ${profile.fullName}.pdf`;
              const pageCount = PDF_PAGE_COUNTS[project.id];
              const dateIso = ASSIGNMENT_DATES[project.id];

              return (
                <div
                  key={project.id}
                  className="flex items-center justify-between gap-4 rounded-xl border px-5 py-3.5"
                  style={{ backgroundColor: cardBg, borderColor: borderMain }}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E11D2E]/45 bg-[#991B1B] font-mono-tabular text-[10px] font-bold text-[#FFF7ED]">
                      PDF
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-bold">{fileName}</p>
                      <p className="mt-0.5 text-[11.5px]" style={{ color: textMuted }}>
                        {filesT.week} {Number(project.index)} · {category} · {title}
                        {dateIso ? ` · ${formatLocaleDate(dateIso, lang)}` : ''}
                      </p>
                    </div>
                  </div>
                  <div
                    className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono-tabular text-xs font-semibold"
                    style={{ color: goldSoft }}
                  >
                    <FileText className="h-4 w-4 shrink-0" style={{ color: accentHex }} />
                    <span>{pageCount ? `${pageCount} ${filesT.pages}` : 'PDF'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. MYSTERY BOX — Opened 3D Diorama Showcase + Final Colophon */}
      <section
        data-capture-page="true"
        data-capture-bg={pageBg}
        data-capture-label={lang === 'vi' ? 'Mystery Box · Thế giới 3D' : 'Mystery Box · 3D World'}
        className={slideBase}
        style={slideStyle}
      >
        <CaptureHeaderChrome
          studioName={profile.studioName}
          activePage="mystery"
          lang={lang}
          isDark={isDark}
          accentHex={accentHex}
        />

        <div className="overflow-hidden rounded-2xl border" style={sheetStyle}>
          <div className="grid grid-cols-12 items-stretch">
            <div className="relative col-span-6 overflow-hidden bg-[#0A0504]">
              <img
                src={mysteryBoxCover}
                alt="Mystery Box 3D diorama"
                loading="eager"
                decoding="sync"
                className="h-[460px] w-full object-cover object-center"
              />
            </div>

            <div className="col-span-6 flex flex-col justify-between p-10">
              <div>
                <p
                  className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.22em]"
                  style={{ color: goldLabel }}
                >
                  {mysteryCopy.kicker}
                </p>
                <h2 className="mt-3 font-serif-accent text-5xl font-bold leading-tight">
                  {mysteryCopy.titleMain}{' '}
                  <span className="italic" style={{ color: accentHex }}>
                    {mysteryCopy.titleAccent}
                  </span>
                </h2>
                <p className="mt-4 text-[14.5px] leading-[1.8]" style={{ color: textMuted }}>
                  {mysteryCopy.desc}
                </p>

                <div
                  className="mt-7 grid grid-cols-3 gap-4 border-t pt-5"
                  style={{ borderColor: borderMain }}
                >
                  {mysteryCopy.highlights.map((h) => (
                    <div key={h.num}>
                      <p
                        className="font-mono-tabular text-xs font-bold tracking-[0.14em]"
                        style={{ color: goldLabel }}
                      >
                        {h.num}
                      </p>
                      <p className="mt-1 text-xs font-medium leading-snug">{h.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A]/65 bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#F59E0B] px-6 py-3 text-xs font-bold text-[#0D0706]">
                  <span>{mysteryCopy.cta}</span>
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>

          <div
            className="flex items-center justify-between border-t px-9 py-4 font-mono-tabular text-[10.5px]"
            style={{ borderColor: borderMain, color: textSoft }}
          >
            <span>
              {profile.fullName} · MSSV {profile.studentId} · ULIS-VNU
            </span>
            <span style={{ color: goldSoft }}>{PORTFOLIO_URL}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
