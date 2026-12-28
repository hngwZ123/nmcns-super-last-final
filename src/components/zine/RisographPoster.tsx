import type { ProjectArtId } from '../../types/zine';

interface RisographPosterProps {
  artId: ProjectArtId;
  posterWord: string;
  index: string;
  studioName: string;
  className?: string;
}

const POSTER_THEMES: Record<
  ProjectArtId,
  { bg: string; text: string; corner: string; dot: string; border: string }
> = {
  archive: {
    bg: '#1A0E0A',
    text: '#FFF7ED',
    corner: '#F59E0B',
    dot: '#F59E0B',
    border: 'rgba(245,158,11,0.34)',
  },
  sources: {
    bg: '#140B09',
    text: '#FFF7ED',
    corner: '#FDE68A',
    dot: '#E11D2E',
    border: 'rgba(253,230,138,0.28)',
  },
  prompt: {
    bg: '#0E0706',
    text: '#FFF7ED',
    corner: '#F87171',
    dot: '#F59E0B',
    border: 'rgba(225,29,46,0.35)',
  },
  together: {
    bg: '#1E0F0B',
    text: '#FFF7ED',
    corner: '#F59E0B',
    dot: '#FDE68A',
    border: 'rgba(245,158,11,0.3)',
  },
  create: {
    bg: '#180909',
    text: '#FFF7ED',
    corner: '#FBBF24',
    dot: '#E11D2E',
    border: 'rgba(217,119,6,0.34)',
  },
  ethics: {
    bg: '#2A0A0D',
    text: '#FFF7ED',
    corner: '#FDE68A',
    dot: '#FFF7ED',
    border: 'rgba(244,63,94,0.42)',
  },
  learn: {
    bg: '#120A07',
    text: '#FFF7ED',
    corner: '#F59E0B',
    dot: '#F59E0B',
    border: 'rgba(251,191,36,0.34)',
  },
};

export function RisographPoster({
  artId,
  posterWord,
  index,
  studioName,
  className = '',
}: RisographPosterProps) {
  const theme = POSTER_THEMES[artId];

  return (
    <div
      className={`flex h-full w-full flex-col justify-between rounded-[12px] border bg-[#0E0806] p-2.5 poster-shadow select-none ${className}`}
      style={{ borderColor: theme.border }}
    >
      <div
        className="relative flex flex-1 flex-col overflow-hidden rounded-[7px] border border-[#FFF7ED]/10 px-3.5 pt-3 pb-2"
        style={{
          backgroundColor: theme.bg,
          backgroundImage:
            'radial-gradient(ellipse 85% 60% at 50% 0%, rgba(245,158,11,0.12), transparent 68%)',
        }}
      >
        {/* Top Swiss editorial header */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div
            className="font-serif-accent text-[clamp(1.45rem,2.3vw,1.95rem)] font-bold italic leading-none tracking-[-0.02em]"
            style={{ color: theme.text }}
          >
            {posterWord}
          </div>
          <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0" style={{ color: theme.dot }} aria-hidden="true">
            <path d="M8 0 C8.7 5.2 10.8 7.3 16 8 C10.8 8.7 8.7 10.8 8 16 C7.3 10.8 5.2 8.7 0 8 C5.2 7.3 7.3 5.2 8 0 Z" fill="currentColor" />
          </svg>
        </div>

        <div className="relative flex flex-1 items-center justify-center pt-1.5">
          {/* 01 ARCHIVE: Obsidian drafting grid + stacked ivory/copper/crimson dossiers */}
          {artId === 'archive' && (
            <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden="true">
              <defs>
                <pattern id="arc-grid-obs" width="18" height="18" patternUnits="userSpaceOnUse">
                  <path d="M18 0 L0 0 0 18" fill="none" stroke="#F59E0B" strokeOpacity="0.14" strokeWidth="0.8" />
                </pattern>
              </defs>
              <rect x="0" y="0" width="220" height="180" fill="url(#arc-grid-obs)" />
              <rect x="34" y="36" width="104" height="114" rx="4" fill="#2A120D" stroke="#D97706" strokeOpacity="0.45" strokeWidth="1.2" />
              <rect x="54" y="24" width="110" height="118" rx="4" fill="#991B1B" opacity="0.88" transform="rotate(6 109 83)" />
              <rect x="70" y="42" width="108" height="108" rx="4" fill="#140A08" stroke="#FDE68A" strokeOpacity="0.72" strokeWidth="1.6" />
              <rect x="86" y="60" width="48" height="8" fill="#F59E0B" />
              <rect x="86" y="80" width="72" height="3.5" fill="#FFF7ED" opacity="0.85" />
              <rect x="86" y="94" width="56" height="3.5" fill="#D97706" opacity="0.75" />
              <rect x="86" y="108" width="68" height="3" fill="#FFF7ED" opacity="0.28" />
              <rect x="86" y="122" width="42" height="3" fill="#FFF7ED" opacity="0.22" />
              <path d="M28 80 H56 L64 90 H94 V126 H28 Z" fill="#1E100C" stroke="#F59E0B" strokeWidth="1.5" />
              <circle cx="152" cy="132" r="9" fill="#E11D2E" />
              <circle cx="152" cy="132" r="3" fill="#FFF7ED" />
            </svg>
          )}

          {/* 02 SOURCES: Precision copper lens crosshair */}
          {artId === 'sources' && (
            <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden="true">
              <rect x="20" y="16" width="180" height="148" fill="none" stroke="#F59E0B" strokeWidth="1" strokeOpacity="0.22" />
              <line x1="110" y1="12" x2="110" y2="168" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.55" />
              <line x1="18" y1="90" x2="202" y2="90" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 4" strokeOpacity="0.55" />
              <rect x="48" y="34" width="122" height="106" rx="2" fill="#23120D" stroke="#FDE68A" strokeOpacity="0.35" strokeWidth="1.4" transform="rotate(-6 109 87)" />
              <line x1="130" y1="116" x2="176" y2="158" stroke="#D97706" strokeWidth="10" strokeLinecap="round" />
              <line x1="130" y1="116" x2="176" y2="158" stroke="#FFF7ED" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.85" />
              <circle cx="102" cy="88" r="44" fill="#0B0605" stroke="#F59E0B" strokeWidth="2" />
              <circle cx="102" cy="88" r="33" fill="none" stroke="#FFF7ED" strokeOpacity="0.5" strokeWidth="1.2" />
              <circle cx="102" cy="88" r="21" fill="#991B1B" opacity="0.85" />
              <circle cx="102" cy="88" r="9" fill="#FDE68A" />
              <circle cx="88" cy="74" r="3.5" fill="#FFF7ED" />
            </svg>
          )}

          {/* 03 PROMPT: Minimal smoked-glass terminal */}
          {artId === 'prompt' && (
            <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden="true">
              <line x1="18" y1="158" x2="202" y2="158" stroke="#F59E0B" strokeWidth="1" strokeOpacity="0.35" />
              <rect x="24" y="24" width="172" height="122" rx="6" fill="#180D0A" stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="1.5" />
              <line x1="24" y1="50" x2="196" y2="50" stroke="#F59E0B" strokeOpacity="0.28" strokeWidth="1" />
              <circle cx="42" cy="37" r="3.5" fill="#E11D2E" />
              <circle cx="55" cy="37" r="3.5" fill="#F59E0B" />
              <circle cx="68" cy="37" r="3.5" fill="#FFF7ED" opacity="0.7" />
              <path d="M50 76 L80 94 L50 112" fill="none" stroke="#FFF7ED" strokeWidth="7" strokeLinecap="square" strokeLinejoin="miter" />
              <rect x="92" y="102" width="52" height="8" fill="#F59E0B" />
              <rect x="92" y="76" width="74" height="4.5" fill="#FFF7ED" opacity="0.75" />
              <rect x="92" y="88" width="44" height="4" fill="#E11D2E" opacity="0.8" />
              <circle cx="170" cy="126" r="13" fill="#991B1B" stroke="#FDE68A" strokeOpacity="0.6" strokeWidth="1.2" />
              <path d="M164 126 L176 126 M170 120 L170 132" stroke="#FFF7ED" strokeWidth="2.2" />
            </svg>
          )}

          {/* 04 TOGETHER: Interlocking brushed-copper orbital rings */}
          {artId === 'together' && (
            <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden="true">
              <circle cx="110" cy="90" r="68" fill="none" stroke="#F59E0B" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 4" />
              <circle cx="110" cy="58" r="28" fill="none" stroke="#FFF7ED" strokeOpacity="0.88" strokeWidth="5.5" />
              <circle cx="80" cy="108" r="28" fill="none" stroke="#D97706" strokeWidth="5.5" />
              <circle cx="140" cy="108" r="28" fill="none" stroke="#E11D2E" strokeWidth="5.5" />
              <circle cx="110" cy="92" r="13" fill="#140A08" stroke="#FDE68A" strokeWidth="1.5" />
              <circle cx="110" cy="92" r="4" fill="#F59E0B" />
              <line x1="20" y1="90" x2="40" y2="90" stroke="#FFF7ED" strokeOpacity="0.55" strokeWidth="1.5" />
              <line x1="180" y1="90" x2="200" y2="90" stroke="#F59E0B" strokeWidth="1.5" />
            </svg>
          )}

          {/* 05 CREATE: Architectural compass over crimson-amber diagonal */}
          {artId === 'create' && (
            <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden="true">
              <polygon points="0,126 220,38 220,92 0,180" fill="#991B1B" opacity="0.5" />
              <polygon points="0,180 220,92 220,96 0,180" fill="#F59E0B" />
              <circle cx="152" cy="58" r="25" fill="none" stroke="#FDE68A" strokeWidth="2" />
              <circle cx="152" cy="58" r="9" fill="#E11D2E" />
              <g transform="translate(86 96)">
                <path d="M0 -62 L42 58 L30 58 L0 -32 L-30 58 L-42 58 Z" fill="#FFF7ED" />
                <circle cx="0" cy="-60" r="11" fill="#180909" stroke="#F59E0B" strokeWidth="3" />
                <rect x="-34" y="8" width="68" height="5" fill="#F59E0B" />
              </g>
              <rect x="136" y="132" width="54" height="5" fill="#FFF7ED" opacity="0.82" />
              <rect x="136" y="144" width="34" height="3" fill="#F59E0B" opacity="0.85" />
            </svg>
          )}

          {/* 06 ETHICS: Obsidian shield framed in ivory & copper */}
          {artId === 'ethics' && (
            <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden="true">
              <circle cx="110" cy="90" r="70" fill="none" stroke="#FDE68A" strokeWidth="1" strokeDasharray="5 5" opacity="0.4" />
              <path
                d="M110 18 L170 42 V92 C170 130 144 154 110 166 C76 154 50 130 50 92 V42 Z"
                fill="#140708"
                stroke="#FDE68A"
                strokeWidth="2.2"
              />
              <path
                d="M110 34 L154 52 V90 C154 119 134 139 110 149 C86 139 66 119 66 90 V52 Z"
                fill="#991B1B"
                opacity="0.72"
              />
              <path
                d="M84 91 L103 111 L139 70"
                fill="none"
                stroke="#FFF7ED"
                strokeWidth="8.5"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
          )}

          {/* 07 LEARN: Open editorial folio in ivory, amber & crimson */}
          {artId === 'learn' && (
            <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden="true">
              <circle cx="110" cy="90" r="68" fill="none" stroke="#F59E0B" strokeWidth="1" strokeDasharray="4 5" opacity="0.45" />
              <path d="M110 48 L36 38 V138 L110 148 Z" fill="#1F120E" stroke="#FDE68A" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M110 48 L184 38 V138 L110 148 Z" fill="#140A08" stroke="#F59E0B" strokeWidth="1.8" strokeLinejoin="round" />
              <line x1="50" y1="68" x2="96" y2="74" stroke="#FFF7ED" strokeWidth="3.5" strokeLinecap="square" />
              <line x1="50" y1="84" x2="88" y2="89" stroke="#F59E0B" strokeWidth="3" strokeLinecap="square" />
              <line x1="50" y1="100" x2="94" y2="106" stroke="#FFF7ED" strokeWidth="2.5" strokeOpacity="0.32" strokeLinecap="square" />
              <line x1="50" y1="116" x2="82" y2="120" stroke="#FFF7ED" strokeWidth="2.5" strokeOpacity="0.28" strokeLinecap="square" />
              <rect x="128" y="64" width="40" height="32" rx="3" fill="#2A100D" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.2" />
              <path d="M138 80 L145 87 L158 72" fill="none" stroke="#FDE68A" strokeWidth="3" strokeLinecap="square" />
              <line x1="126" y1="112" x2="170" y2="106" stroke="#FFF7ED" strokeWidth="3" strokeLinecap="square" />
              <line x1="126" y1="124" x2="156" y2="120" stroke="#E11D2E" strokeWidth="3" strokeLinecap="square" />
              <path d="M105 42 H115 V92 L110 83 L105 92 Z" fill="#E11D2E" />
            </svg>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 px-1 text-[9.5px] font-mono-tabular font-medium tracking-[0.18em] uppercase text-[#FFF7ED]/60">
        <span className="truncate">{studioName}</span>
        <span className="shrink-0" style={{ color: theme.corner }}>
          N° {index}
        </span>
      </div>
    </div>
  );
}
