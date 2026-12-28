import { useMemo, useState } from 'react';
import { WEEK_META, type Lang } from '../../i18n/translations';
import type { ZineProject } from '../../types/zine';
import { safeVibrate } from '../../utils/haptics';

interface SkillConstellationMapProps {
  projects: ZineProject[];
  lang: Lang;
  onOpenProject: (projectId: string) => void;
}

interface NodeCoord {
  x: number;
  y: number;
}

interface ConstellationEdge {
  from: number;
  to: number;
  label: string;
  /** Quadratic curve control point (cx, cy). */
  cx: number;
  cy: number;
  /** Explicit pill label center (lx, ly) tuned to avoid all stars & captions. */
  lx: number;
  ly: number;
  /** Explicit backing pill width for crisp uniform horizontal padding. */
  pillW: number;
}

const NODE_COORDS: NodeCoord[] = [
  { x: 96, y: 182 }, // 01 Archive
  { x: 212, y: 108 }, // 02 Sources
  { x: 332, y: 168 }, // 03 Prompt
  { x: 450, y: 118 }, // 04 Together
  { x: 564, y: 186 }, // 05 Create
  { x: 680, y: 112 }, // 06 Ethics
  { x: 786, y: 168 }, // 07 Learn
];

const CONSTELLATION_EDGES: ConstellationEdge[] = [
  { from: 0, to: 1, label: 'Zotero / Search', cx: 132, cy: 118, lx: 126, ly: 112, pillW: 106 },
  { from: 1, to: 2, label: 'CRAAP → Prompt', cx: 288, cy: 108, lx: 294, ly: 72, pillW: 108 },
  { from: 2, to: 3, label: 'R-C-T-E Team', cx: 382, cy: 124, lx: 374, ly: 106, pillW: 92 },
  // Arcs cleanly underneath node 04 Together so label sits in open bottom pocket.
  { from: 2, to: 4, label: 'Generative AI', cx: 448, cy: 238, lx: 448, ly: 224, pillW: 96 },
  // Label pushed right into open gap between nodes 04 and 06.
  { from: 3, to: 4, label: 'Docs → Canva', cx: 526, cy: 126, lx: 546, ly: 128, pillW: 96 },
  { from: 4, to: 5, label: 'AI Ethics', cx: 636, cy: 174, lx: 644, ly: 180, pillW: 70 },
  { from: 5, to: 6, label: 'Reflection', cx: 748, cy: 116, lx: 750, ly: 106, pillW: 76 },
  // High arch cleanly clearing node 04 Together.
  { from: 0, to: 6, label: 'Archive → Portfolio', cx: 441, cy: -14, lx: 441, ly: 34, pillW: 132 },
];

/**
 * Interactive 2D Skill Constellation Map (#22):
 * Plots Weeks 01–07 as glowing amber star nodes linked by thin curves showing
 * inherited skills and tools. Uses nested <g> separation so hover scale never
 * overrides SVG translate() positioning, plus obsidian backing pills for edges.
 */
export function SkillConstellationMap({
  projects,
  lang,
  onOpenProject,
}: SkillConstellationMapProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const activeIdx = hoveredIdx ?? focusedIdx;

  const ordered = useMemo(
    () => [...projects].sort((a, b) => Number(a.index) - Number(b.index)).slice(0, 7),
    [projects],
  );

  const connectedSet = useMemo(() => {
    const s = new Set<number>();
    if (activeIdx === null) return s;
    s.add(activeIdx);
    for (const edge of CONSTELLATION_EDGES) {
      if (edge.from === activeIdx) s.add(edge.to);
      if (edge.to === activeIdx) s.add(edge.from);
    }
    return s;
  }, [activeIdx]);

  if (ordered.length < 7) return null;

  const activeProj = activeIdx !== null ? ordered[activeIdx] : null;
  const activeMeta = activeProj ? WEEK_META.find((m) => m.id === activeProj.id) : null;

  return (
    <div
      data-testid="skill-constellation-map"
      className="no-print mt-8 rounded-2xl border border-[#B45309]/22 bg-[#0B0605]/94 p-5 text-[#FFF7ED] dark:border-[#F59E0B]/22 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F59E0B]/15 pb-3">
        <div>
          <p className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.2em] text-[#FBBF24]">
            {lang === 'vi' ? 'Chòm sao kỹ năng · 01 → 07' : 'Skill Constellation · 01 → 07'}
          </p>
          <p className="mt-0.5 text-xs text-[#FFF7ED]/62">
            {lang === 'vi'
              ? 'Di chuột hoặc chọn một ngôi sao để xem mạch liên kết giữa 7 tuần học.'
              : 'Hover or click a star node to trace connected skills across all 7 weeks.'}
          </p>
        </div>
        <span
          className="font-mono-tabular min-h-[18px] text-[10.5px] font-semibold text-[#FDE68A]"
          style={{
            opacity: activeProj ? 1 : 0,
            transition: 'opacity 180ms ease',
          }}
        >
          {activeProj
            ? `${activeProj.index} · ${lang === 'en' && activeMeta ? activeMeta.enTitle : activeProj.title}`
            : '\u00A0'}
        </span>
      </div>

      <div className="mt-3 overflow-x-auto py-2">
        <svg
          viewBox="0 0 880 264"
          className="h-auto w-full min-w-[600px] overflow-visible"
          role="img"
          aria-label={lang === 'vi' ? 'Bản đồ chòm sao kỹ năng 7 tuần' : '7-week skill constellation map'}
        >
          {/* Layer 1: Background orbital ring & connecting curves (strictly non-interactive) */}
          <g className="pointer-events-none">
            <ellipse
              cx="440"
              cy="146"
              rx="392"
              ry="84"
              fill="none"
              stroke="rgba(245,158,11,0.08)"
              strokeDasharray="4 8"
            />
            {CONSTELLATION_EDGES.map((edge) => {
              const p1 = NODE_COORDS[edge.from];
              const p2 = NODE_COORDS[edge.to];
              const lit = activeIdx !== null && (edge.from === activeIdx || edge.to === activeIdx);
              const dim = activeIdx !== null && !lit;
              return (
                <path
                  key={`${edge.from}-${edge.to}`}
                  d={`M ${p1.x} ${p1.y} Q ${edge.cx} ${edge.cy} ${p2.x} ${p2.y}`}
                  fill="none"
                  stroke={lit ? '#FDE68A' : 'rgba(245,158,11,0.3)'}
                  strokeWidth={lit ? 1.9 : 1}
                  style={{
                    opacity: dim ? 0.16 : 1,
                    transition: 'stroke 200ms ease, opacity 200ms ease, stroke-width 200ms ease',
                  }}
                />
              );
            })}
          </g>

          {/* Layer 2: Star nodes with isolated nested <g> (static outer translate, animated inner scale) */}
          <g>
            {ordered.map((proj, idx) => {
              const { x, y } = NODE_COORDS[idx];
              const isActive = activeIdx === idx;
              const isLinked = connectedSet.has(idx);
              const isDim = activeIdx !== null && !isLinked;
              const isFocused = focusedIdx === idx;

              return (
                <g key={proj.id} transform={`translate(${x}, ${y})`}>
                  {/* 1. Stationary invisible hit target — NEVER moves or scales */}
                  <circle
                    r={36}
                    fill="transparent"
                    role="button"
                    tabIndex={0}
                    aria-label={`${lang === 'vi' ? 'Mở tuần' : 'Open week'} ${proj.index} — ${proj.posterWord}`}
                    className="cursor-pointer focus:outline-none"
                    data-testid={`constellation-node-${proj.index}`}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                    onFocus={() => setFocusedIdx(idx)}
                    onBlur={() => setFocusedIdx((prev) => (prev === idx ? null : prev))}
                    onClick={() => {
                      safeVibrate(8);
                      onOpenProject(proj.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        safeVibrate(8);
                        onOpenProject(proj.id);
                      }
                    }}
                  />

                  {/* 2. Inner visual group ONLY for hover scale/glow — has NO translate() attribute */}
                  <g
                    className="pointer-events-none"
                    style={{
                      transformBox: 'fill-box',
                      transformOrigin: 'center',
                      transform: isActive ? 'scale(1.16)' : 'scale(1)',
                      opacity: isDim ? 0.28 : 1,
                      transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
                    }}
                  >
                    {isFocused && (
                      <circle
                        r={26}
                        fill="none"
                        stroke="#FDE68A"
                        strokeWidth={1.2}
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      r={20}
                      fill={isActive ? 'rgba(245,158,11,0.28)' : 'rgba(245,158,11,0.12)'}
                      stroke={isActive ? 'rgba(253,230,138,0.65)' : 'rgba(245,158,11,0.2)'}
                      strokeWidth={isActive ? 1.2 : 0.8}
                      style={{ transition: 'fill 220ms ease, stroke 220ms ease' }}
                    />
                    <path
                      d="M0 -11 C1.4 -2.8 2.8 -1.4 11 0 C2.8 1.4 1.4 2.8 0 11 C-1.4 2.8 -2.8 1.4 -11 0 C-2.8 -1.4 -1.4 -2.8 0 -11 Z"
                      fill={isActive ? '#FFFBEB' : isLinked ? '#FDE68A' : '#F59E0B'}
                      style={{ transition: 'fill 200ms ease' }}
                    />
                  </g>

                  {/* 3. Node text labels — completely stationary, never scaled */}
                  <g
                    className="pointer-events-none select-none"
                    style={{
                      opacity: isDim ? 0.32 : 1,
                      transition: 'opacity 220ms ease',
                    }}
                  >
                    <text
                      y="30"
                      textAnchor="middle"
                      fill={isActive ? '#FFFBEB' : '#FDE68A'}
                      fontSize="10.5"
                      fontWeight="600"
                      className="font-mono-tabular"
                    >
                      {proj.index}
                    </text>
                    <text
                      y="43"
                      textAnchor="middle"
                      fill={isActive ? 'rgba(255,251,235,0.92)' : 'rgba(255,247,237,0.68)'}
                      fontSize="9.5"
                      className="font-sans"
                    >
                      {proj.posterWord}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>

          {/* Layer 3: Topmost active edge labels with dark obsidian backing pills */}
          <g className="pointer-events-none select-none" data-testid="constellation-edge-labels">
            {CONSTELLATION_EDGES.map((edge) => {
              const lit = activeIdx !== null && (edge.from === activeIdx || edge.to === activeIdx);
              if (!lit) return null;
              const pillH = 19;
              return (
                <g key={`lbl-${edge.from}-${edge.to}`}>
                  <rect
                    x={edge.lx - edge.pillW / 2}
                    y={edge.ly - pillH / 2}
                    width={edge.pillW}
                    height={pillH}
                    rx={5}
                    fill="#0B0705"
                    fillOpacity={0.94}
                    stroke="rgba(245,158,11,0.34)"
                    strokeWidth={0.85}
                  />
                  <text
                    x={edge.lx}
                    y={edge.ly + 3.2}
                    textAnchor="middle"
                    fill="#FDE68A"
                    fontSize="9.5"
                    fontWeight="500"
                    className="font-mono-tabular"
                  >
                    {edge.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
