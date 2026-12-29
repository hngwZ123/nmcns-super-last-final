import { memo, useId, useState } from 'react';
import { ArrowRight, FileText, Sparkles } from 'lucide-react';
import heroBg from '../../assets/images/obsidian_amber_hero_bg_1798224110557.jpg';
import { SEED_ZINE } from '../../data/seedZine';
import { UI_TEXT, type Lang } from '../../i18n/translations';
import { CoverMetallicAccents } from '../zine/CoverMetallicAccents';
import { HeroScriptFxStyles } from '../zine/HeroScriptWordmark';

export interface FilmReelPlateSpec {
  id: string;
  code: string;
  eyebrowVi: string;
  eyebrowEn: string;
  titleVi: string;
  titleEn: string;
  captionVi: string;
  captionEn: string;
  tag: string;
  imageUrl?: string;
  imageAlt?: string;
  imageFit?: 'cover' | 'contain';
  cropTaskbar?: boolean;
  scrimAlpha?: number;
  enlargeMedia?: boolean;
  variant:
    | 'contact-grid'
    | 'evidence-split'
    | 'rcte'
    | 'ethics-quote'
    | 'constellation'
    | 'archive-stack';
}

const CONTACT_GRID_ITEMS = [
  { label: 'N° 01', src: '/assets/evidence/week1/step03_create_folder.png' },
  { label: 'N° 03', src: '/assets/evidence/week3/task1_hinh2.png' },
  { label: 'N° 04', src: '/assets/evidence/week4/hinh6a_drive_folders.png' },
  { label: 'N° 05', src: '/assets/evidence/week5/canva_magic_design.png' },
  { label: 'N° 06', src: '/assets/evidence/week6/infographic_ai_co_trach_nhiem.png' },
  { label: 'N° 07', src: '/assets/evidence/week7/hinh1_ai_materials.png' },
];

export const FILM_REEL_INTERMEDIATE_PLATES: FilmReelPlateSpec[] = [
  {
    id: 'plate-01-contact-grid',
    code: '01',
    eyebrowVi: 'BẢNG TIẾP XÚC · 35MM CONTACT SHEET',
    eyebrowEn: '35MM CONTACT SHEET · N° 01–07',
    titleVi: 'Tổng quan 7 tuần thực hành',
    titleEn: '7-Week Practice Contact Sheet',
    captionVi: 'Mỗi khung hình là một dấu mốc thực hành số xuyên suốt học kỳ QH2026.',
    captionEn: 'Each frame documents a concrete digital milestone across QH2026.',
    tag: 'INDEX',
    variant: 'contact-grid',
  },
  {
    id: 'plate-02-week1',
    code: '02',
    eyebrowVi: 'TUẦN 01 · TÌM KIẾM & QUẢN LÝ',
    eyebrowEn: 'WEEK 01 · SEARCH & ORGANIZATION',
    titleVi: 'N° 01 — Tổ chức dữ liệu số',
    titleEn: 'N° 01 — Digital File Hygiene',
    captionVi: 'Cây thư mục, phân loại lưu trữ và phục hồi tài liệu học tập.',
    captionEn: 'Structured folders, safe archiving, and file recovery workflows.',
    tag: 'SEARCH',
    imageUrl: '/assets/evidence/week1/step03_create_folder.png',
    imageAlt: 'Minh chứng tuần 1 tạo thư mục',
    imageFit: 'cover',
    variant: 'evidence-split',
  },
  {
    id: 'plate-03-week2',
    code: '03',
    eyebrowVi: 'TUẦN 02 · KỸ THUẬT ĐẶT CÂU LỆNH',
    eyebrowEn: 'WEEK 02 · PROMPT ENGINEERING',
    titleVi: 'N° 02 — Khung R–C–T–E',
    titleEn: 'N° 02 — R–C–T–E Framework',
    captionVi: 'Vai trò · Bối cảnh · Nhiệm vụ · Kiểm chứng đầu ra AI.',
    captionEn: 'Role · Context · Task · Evaluation for dependable AI outputs.',
    tag: 'PROMPT',
    variant: 'rcte',
  },
  {
    id: 'plate-04-week3',
    code: '04',
    eyebrowVi: 'TUẦN 03 · KỸ NĂNG VĂN PHÒNG',
    eyebrowEn: 'WEEK 03 · PRODUCTIVITY SUITE',
    titleVi: 'N° 03 — Soạn thảo & trình\u00A0bày',
    titleEn: 'N° 03 — Docs & Presentation',
    captionVi: 'Chuẩn hóa bố cục báo cáo, bảng biểu và slide học thuật.',
    captionEn: 'Academic report layout, spreadsheets, and structured slide decks.',
    tag: 'TEAMWORK',
    imageUrl: '/assets/evidence/week3/task1_hinh2.png',
    imageAlt: 'Minh chứng tuần 3 thực hành văn phòng',
    imageFit: 'cover',
    variant: 'evidence-split',
  },
  {
    id: 'plate-05-week4',
    code: '05',
    eyebrowVi: 'TUẦN 04 · CỘNG TÁC TRỰC TUYẾN',
    eyebrowEn: 'WEEK 04 · ONLINE COLLABORATION',
    titleVi: 'N° 04 — Google Docs → Drive',
    titleEn: 'N° 04 — Google Docs → Drive',
    captionVi: 'Làm việc nhóm đồng bộ qua bình luận, lịch sử và phân quyền.',
    captionEn: 'Synchronous teamwork via comments, revision history, and sharing.',
    tag: 'TOGETHER',
    imageUrl: '/assets/evidence/week4/hinh3_docs_content.png',
    imageAlt: 'Minh chứng tuần 4 Google Docs',
    imageFit: 'cover',
    cropTaskbar: true,
    enlargeMedia: true,
    scrimAlpha: 0.3,
    variant: 'evidence-split',
  },
  {
    id: 'plate-06-week5',
    code: '06',
    eyebrowVi: 'TUẦN 05 · SÁNG TẠO NỘI DUNG SỐ',
    eyebrowEn: 'WEEK 05 · DIGITAL CREATION',
    titleVi: 'N° 05 — Infographic Sức khỏe tinh thần',
    titleEn: 'N° 05 — Mental Health Infographic',
    captionVi: 'Kết hợp AI tạo sinh và Canva để trực quan hóa tri thức tâm lý.',
    captionEn: 'Combining generative AI and Canva to visualize psychological insight.',
    tag: 'CREATE',
    imageUrl: '/assets/evidence/week5/infographic_healthy_mind.png',
    imageAlt: 'Infographic sức khỏe tinh thần tuần 5',
    imageFit: 'contain',
    scrimAlpha: 0.3,
    variant: 'evidence-split',
  },
  {
    id: 'plate-07-week6',
    code: '07',
    eyebrowVi: 'TUẦN 06 · ĐẠO ĐỨC AI',
    eyebrowEn: 'WEEK 06 · AI ETHICS',
    titleVi: 'N° 06 — Trách nhiệm & Minh bạch',
    titleEn: 'N° 06 — Responsibility & Integrity',
    captionVi: '“AI hỗ trợ tư duy — con người chịu trách nhiệm cuối cùng.”',
    captionEn: '“AI amplifies thought — humans carry final accountability.”',
    tag: 'ETHICS',
    imageUrl: '/assets/evidence/week6/infographic_ai_co_trach_nhiem.png',
    imageAlt: 'Infographic AI có trách nhiệm tuần 6',
    imageFit: 'contain',
    scrimAlpha: 0.3,
    variant: 'ethics-quote',
  },
  {
    id: 'plate-08-week7-synthesis',
    code: '08',
    eyebrowVi: 'TUẦN 07 · TỔNG HỢP & PHẢN CHIẾU',
    eyebrowEn: 'WEEK 07 · SYNTHESIS & REFLECTION',
    titleVi: 'N° 07 — Di chuyển xanh & AI học tập',
    titleEn: 'N° 07 — Green Mobility & Synthesis',
    captionVi: 'Khép lại học phần bằng học liệu trực quan và phản hồi thực tế từ người học.',
    captionEn: 'Closing the semester with visual learning materials and learner feedback.',
    tag: 'SYNTHESIS',
    imageUrl: '/assets/evidence/week7/infographic_green_mobility.png',
    imageAlt: 'Infographic di chuyển xanh tuần 7',
    imageFit: 'contain',
    scrimAlpha: 0.32,
    variant: 'evidence-split',
  },
  {
    id: 'plate-09-constellation',
    code: '09',
    eyebrowVi: 'HỆ SINH THÁI · 01 → 07',
    eyebrowEn: 'SKILL MAP · 01 → 07',
    titleVi: 'Chòm sao kỹ năng số',
    titleEn: 'Skill Constellation',
    captionVi: 'Bảy chặng nối liền từ nền tảng tìm kiếm đến sáng tạo có trách nhiệm.',
    captionEn: 'Seven connected nodes from information literacy to responsible creation.',
    tag: 'MAP',
    variant: 'constellation',
  },
  {
    id: 'plate-10-archive',
    code: '10',
    eyebrowVi: 'KHO LƯU TRỮ · QH2026',
    eyebrowEn: 'ARCHIVE STACK · QH2026',
    titleVi: '7 Hồ sơ PDF hoàn chỉnh',
    titleEn: '7 Complete PDF Archives',
    captionVi: 'Tổng hợp minh chứng, báo cáo và sản phẩm thực hành xuyên suốt học kỳ.',
    captionEn: 'Curated evidence, reports, and coursework artifacts across the semester.',
    tag: 'ARCHIVE',
    variant: 'archive-stack',
  },
];

export function getAllFilmReelImageUrls(): string[] {
  const urls = new Set<string>([
    heroBg,
    '/assets/portfolio-script-demo.png',
    SEED_ZINE.profile.photoUrl,
  ]);
  for (const plate of FILM_REEL_INTERMEDIATE_PLATES) {
    if (plate.imageUrl) urls.add(plate.imageUrl);
  }
  for (const item of CONTACT_GRID_ITEMS) {
    urls.add(item.src);
  }
  return Array.from(urls);
}

function FrFourPointStar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        d="M16 1 C17.1 10.6 21.4 14.9 31 16 C21.4 17.1 17.1 21.4 16 31 C14.9 21.4 10.6 17.1 1 16 C10.6 14.9 14.9 10.6 16 1 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function FrDiamondGlint({
  x,
  y,
  size,
  className,
}: {
  x: number;
  y: number;
  size: number;
  className?: string;
}) {
  const s = size;
  const i = size * 0.22;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={`M 0 ${-s} C ${i} ${-i}, ${i} ${-i}, ${s} 0 C ${i} ${i}, ${i} ${i}, 0 ${s} C ${-i} ${i}, ${-i} ${i}, ${-s} 0 C ${-i} ${-i}, ${-i} ${-i}, 0 ${-s} Z`}
        fill="#FFF8DF"
        className={className}
      />
    </g>
  );
}

interface CoverPlateProps {
  lang: Lang;
  effectsEnabled: boolean;
  onEnter: () => void;
  disableCta?: boolean;
  fullBleed?: boolean;
}

/**
 * Faithful Cover/Hero Plate (`i = 0`) synced 1:1 with live `CoverView.tsx`:
 * - Obsidian-amber fiery backdrop + volumetric light cones + corner wisps
 * - 3D forged-steel/oxidized-copper chains & faceted obsidian/bronze shards
 * - Calligraphic `/assets/portfolio-script-demo.png` wordmark + tapered golden flourish
 *   + 3 diamond glint stars + ground-plane contact shadow & floor reflection
 * - Matching header & bottom dark glass bar (unique `useId()` SVG defs to avoid collisions)
 */
export const FilmReelCoverPlate = memo(function FilmReelCoverPlate({
  lang,
  effectsEnabled,
  onEnter,
  disableCta = false,
  fullBleed = false,
}: CoverPlateProps) {
  const rawId = useId();
  const idPrefix = `fr-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { profile } = SEED_ZINE;
  const coverT = UI_TEXT[lang].cover;
  const greeting = lang === 'vi' ? 'Chào mừng bạn ·' : 'Welcome ·';

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#060302] text-[#FFF7ED]"
      style={{ contain: 'layout paint style' }}
    >
      {effectsEnabled && <HeroScriptFxStyles />}
      {/* Background: Deep smoky obsidian-black illuminated by crimson-amber fiery haze */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-8 overflow-hidden">
        <img
          src={heroBg}
          alt=""
          decoding="async"
          className="h-full w-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_24%_52%,rgba(234,88,12,0.26)_0%,rgba(153,27,27,0.18)_34%,rgba(8,4,3,0.72)_72%,rgba(5,2,2,0.92)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_38%,rgba(245,158,11,0.2)_0%,rgba(185,28,28,0.14)_36%,transparent_66%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060302]/72 via-transparent to-[#060302]/96" />
      </div>

      {/* Volumetric light cones matching live CoverView */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="volumetric-core" />
        <div className="volumetric-cone-left" />
        <div className="volumetric-cone-right" />
        <div className="volumetric-horizon-haze" />
      </div>

      {/* Static fiery glowing corner wisps matching CoverView depth */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 -bottom-10 h-[82%] w-[480px] rounded-full bg-[radial-gradient(ellipse_at_35%_68%,rgba(234,88,12,0.4)_0%,rgba(153,27,27,0.26)_36%,rgba(245,158,11,0.1)_58%,transparent_76%)] opacity-80" />
        <div className="absolute -right-24 -bottom-10 h-[80%] w-[480px] rounded-full bg-[radial-gradient(ellipse_at_65%_68%,rgba(234,88,12,0.38)_0%,rgba(127,29,29,0.24)_36%,rgba(253,230,138,0.1)_58%,transparent_76%)] opacity-75" />
        <div className="absolute right-[10%] top-[10%] h-60 w-[460px] rounded-full bg-[radial-gradient(ellipse_at_50%_50%,rgba(245,158,11,0.24)_0%,rgba(185,28,28,0.14)_46%,transparent_74%)] opacity-65" />
      </div>

      {/* Soft anamorphic lens vignette */}
      <div aria-hidden="true" className="anamorphic-vignette pointer-events-none absolute inset-0 z-[28]" />

      {/* 3D forged-steel/oxidized-copper interlocked chains & faceted obsidian/bronze shards */}
      <CoverMetallicAccents effectsEnabled={effectsEnabled} perfTier="eco" />

      {/* Top Header matching live CoverView */}
      <header
        className={`relative z-30 flex items-center justify-between gap-2 px-4 font-mono-tabular text-[10px] font-medium uppercase tracking-[0.18em] text-[#FFF7ED]/88 sm:px-10 sm:text-[11px] sm:tracking-[0.22em] ${
          fullBleed ? 'py-5 sm:py-6' : 'pt-[50px] pb-3'
        }`}
        style={fullBleed ? { paddingTop: 'max(1.25rem, env(safe-area-inset-top))' } : undefined}
      >
        <div className="flex shrink-0 items-center gap-2">
          <FrFourPointStar className="h-3 w-3 shrink-0 text-[#F59E0B]" />
          <span className="whitespace-nowrap">{coverT.topLeft}</span>
        </div>

        <div className="hidden whitespace-nowrap text-center md:block">
          <span className="text-[#FFF7ED]">{coverT.topCenterName}</span>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2">
          <span className="hidden whitespace-nowrap text-[#FFF7ED]/88 sm:inline">
            {coverT.topRight}
          </span>
          <span className="hidden h-3 w-px bg-[#F59E0B]/30 sm:inline-block" aria-hidden="true" />
          <span className="inline-flex h-8 items-center rounded-full border border-[#F59E0B]/35 bg-black/55 px-2.5 font-mono-tabular text-[10px] font-bold tracking-wider text-[#FFF7ED]">
            <span className={lang === 'vi' ? 'text-[#FBBF24]' : 'opacity-45'}>VI</span>
            <span className="mx-1 opacity-40">|</span>
            <span className={lang === 'en' ? 'text-[#FBBF24]' : 'opacity-45'}>EN</span>
          </span>
        </div>
      </header>

      {/* Centerpiece: Calligraphic "Portfolio" wordmark synced 1:1 with live CoverView */}
      <div className="relative z-[24] flex flex-1 flex-col items-center justify-center px-3 sm:px-8">
        <div className="relative w-full max-w-[1180px]">
          {/* Ambient neon halo behind wordmark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-[4%] -inset-y-[6%] rounded-full bg-[radial-gradient(ellipse_56%_50%_at_44%_50%,rgba(251,191,36,0.32)_0%,rgba(234,88,12,0.24)_36%,rgba(153,27,27,0.16)_58%,transparent_78%)]"
          />

          <div className="relative mx-auto w-full">
            <svg
              viewBox="0 0 1200 470"
              className="relative block h-auto w-full overflow-visible"
              aria-label="Portfolio"
            >
              <defs>
                <filter id={`${idPrefix}-amberBloom`} x="-28%" y="-32%" width="156%" height="164%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="b0" />
                  <feFlood floodColor="#FDE68A" floodOpacity="0.82" result="c0" />
                  <feComposite in="c0" in2="b0" operator="in" result="g0" />
                  <feGaussianBlur in="SourceAlpha" stdDeviation="7.5" result="b1" />
                  <feFlood floodColor="#F59E0B" floodOpacity="0.72" result="c1" />
                  <feComposite in="c1" in2="b1" operator="in" result="g1" />
                  <feGaussianBlur in="SourceAlpha" stdDeviation="18" result="b2" />
                  <feFlood floodColor="#EA580C" floodOpacity="0.52" result="c2" />
                  <feComposite in="c2" in2="b2" operator="in" result="g2" />
                  <feMerge>
                    <feMergeNode in="g2" />
                    <feMergeNode in="g1" />
                    <feMergeNode in="g0" />
                  </feMerge>
                </filter>

                <filter id={`${idPrefix}-glintBloom`} x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="gb1" />
                  <feFlood floodColor="#FDE68A" floodOpacity="0.88" result="gc1" />
                  <feComposite in="gc1" in2="gb1" operator="in" result="gg1" />
                  <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="gb2" />
                  <feFlood floodColor="#F59E0B" floodOpacity="0.65" result="gc2" />
                  <feComposite in="gc2" in2="gb2" operator="in" result="gg2" />
                  <feMerge>
                    <feMergeNode in="gg2" />
                    <feMergeNode in="gg1" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                <filter id={`${idPrefix}-silhouetteAura`} x="-35%" y="-40%" width="170%" height="180%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="18" result="ab1" />
                  <feFlood floodColor="#F59E0B" floodOpacity="0.46" result="ac1" />
                  <feComposite in="ac1" in2="ab1" operator="in" result="ag1" />
                  <feGaussianBlur in="SourceAlpha" stdDeviation="36" result="ab2" />
                  <feFlood floodColor="#B91C1C" floodOpacity="0.48" result="ac2" />
                  <feComposite in="ac2" in2="ab2" operator="in" result="ag2" />
                  <feMerge>
                    <feMergeNode in="ag2" />
                    <feMergeNode in="ag1" />
                  </feMerge>
                </filter>

                <mask id={`${idPrefix}-letterMask`} style={{ maskType: 'alpha' }}>
                  <image
                    href="/assets/portfolio-script-demo.png"
                    x="18"
                    y="4"
                    width="1164"
                    height="458"
                    preserveAspectRatio="xMidYMid meet"
                  />
                </mask>

                <linearGradient id={`${idPrefix}-sheenGrad`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0" />
                  <stop offset="32%" stopColor="#FDE68A" stopOpacity="0.35" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="68%" stopColor="#FDE68A" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </linearGradient>

                <linearGradient id={`${idPrefix}-flourishGrad`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
                  <stop offset="22%" stopColor="#FDE68A" stopOpacity="0.88" />
                  <stop offset="65%" stopColor="#FFF7ED" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Soft outer heat aura following the exact calligraphy silhouette */}
              <g opacity={0.96}>
                <image
                  href="/assets/portfolio-script-demo.png"
                  x="18"
                  y="4"
                  width="1164"
                  height="458"
                  preserveAspectRatio="xMidYMid meet"
                  filter={`url(#${idPrefix}-silhouetteAura)`}
                />
              </g>

              {/* Tight multi-layer incandescent neon tube glow behind crisp letters */}
              <image
                href="/assets/portfolio-script-demo.png"
                x="18"
                y="4"
                width="1164"
                height="458"
                preserveAspectRatio="xMidYMid meet"
                filter={`url(#${idPrefix}-amberBloom)`}
              />

              {/* Tapered golden calligraphic flourish strictly below "ortfolio" */}
              <path
                d="M 296 426 Q 665 376, 1086 244 Q 665 381, 296 427.5 Z"
                fill={`url(#${idPrefix}-flourishGrad)`}
                opacity={0.62}
                filter={`url(#${idPrefix}-glintBloom)`}
              />

              {/* Exact razor-sharp unfiltered "Portfolio" calligraphic letterforms */}
              <image
                href="/assets/portfolio-script-demo.png"
                x="18"
                y="4"
                width="1164"
                height="458"
                preserveAspectRatio="xMidYMid meet"
                style={{
                  filter:
                    'brightness(1.06) contrast(1.05) drop-shadow(0 0 8px rgba(253,230,138,0.52)) drop-shadow(0 0 22px rgba(245,158,11,0.38))',
                }}
              />

              {/* Alpha-masked diagonal specular sweep */}
              {effectsEnabled && (
                <g mask={`url(#${idPrefix}-letterMask)`} style={{ mixBlendMode: 'screen' }}>
                  <rect
                    x="0"
                    y="-40"
                    width="210"
                    height="560"
                    fill={`url(#${idPrefix}-sheenGrad)`}
                    opacity={0.82}
                    className="hsw-specular-sweep"
                  />
                </g>
              )}

              {/* Three delicate 4-point diamond glint stars matching live CoverView */}
              <g opacity={0.96} filter={`url(#${idPrefix}-glintBloom)`}>
                <FrDiamondGlint x={166} y={398} size={9.5} className={effectsEnabled ? 'hsw-star-a' : ''} />
                <FrDiamondGlint x={614} y={96} size={8} className={effectsEnabled ? 'hsw-star-b' : ''} />
                <FrDiamondGlint x={918} y={92} size={10.5} className={effectsEnabled ? 'hsw-star-c' : ''} />
              </g>
            </svg>

            {/* Ground-plane contact shadow + ambient floor reflection */}
            <div
              aria-hidden="true"
              className="mx-auto -mt-2 h-6 w-[62%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.62)_0%,rgba(69,10,10,0.22)_45%,transparent_75%)]"
            />
            <div
              aria-hidden="true"
              className="wordmark-floor-reflection mx-auto -mt-5 h-10 w-[78%] sm:-mt-6 sm:h-14"
            />

            {/* Right-aligned course subtitle matching live CoverView (no legacy floating signature) */}
            <div className="mt-5 flex flex-col items-center gap-1.5 px-2 sm:absolute sm:bottom-[3%] sm:right-[3%] sm:mt-0 sm:w-[48%] sm:items-end sm:gap-1 sm:px-0 md:gap-2">
              <p className="text-center font-sans text-[10px] font-medium uppercase leading-relaxed tracking-[0.16em] text-[#FFF7ED]/94 sm:pr-1 sm:text-right sm:text-[11px] sm:tracking-[0.21em]">
                <span>{coverT.subtitleLine1}</span>
                <br />
                <span>{coverT.subtitleLine2}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom dark glass footer bar matching live CoverView */}
      <footer
        className={`relative z-30 border-t border-[#F59E0B]/22 bg-[#0b0705]/92 px-6 sm:px-10 ${
          fullBleed ? 'py-5 sm:py-6' : 'pt-4 pb-[118px]'
        }`}
        style={fullBleed ? { paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' } : undefined}
      >
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-5 md:grid-cols-12">
          <div className="order-2 flex flex-col items-center text-center md:order-1 md:col-span-5 md:flex-row md:items-center md:gap-4 md:text-left">
            <div className="relative mb-2 h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#F59E0B]/60 bg-[#0B0605] shadow-[0_0_24px_rgba(234,88,12,0.4)] md:mb-0 sm:h-16 sm:w-16">
              <img
                src={profile.photoUrl}
                alt={profile.fullName}
                className="h-full w-full scale-[1.22] object-cover object-[48%_48%]"
              />
            </div>
            <div>
              <p className="text-[11px] font-medium tracking-wider text-[#FFF7ED]/72">{greeting}</p>
              <p className="font-serif-accent text-xl font-bold leading-tight tracking-tight text-[#FFF7ED] sm:text-2xl">
                {profile.fullName}
              </p>
              <p className="mt-0.5 whitespace-nowrap font-mono-tabular text-[11px] font-medium tracking-[0.14em] text-[#FBBF24]/92">
                MSSV {profile.studentId} · ULIS-VNU
              </p>
            </div>
          </div>

          <div className="order-1 text-center md:order-2 md:col-span-4">
            <p className="text-xs font-medium tracking-wide text-[#FFF7ED]/85 sm:text-sm">
              {coverT.welcomePrefix}{' '}
              <span className="font-serif-accent italic text-[#FBBF24]">
                {coverT.welcomeHighlight}
              </span>
              {coverT.welcomeSuffix ? ` ${coverT.welcomeSuffix}` : ''}
            </p>
          </div>

          <div className="order-3 flex justify-center md:col-span-3 md:justify-end">
            <button
              type="button"
              disabled={disableCta}
              onClick={onEnter}
              className="inline-flex min-h-[46px] items-center gap-2.5 whitespace-nowrap rounded-full border border-[#FDE68A]/55 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FFF7ED] shadow-[0_0_26px_rgba(234,88,12,0.46)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#FFF7ED] hover:shadow-[0_0_40px_rgba(245,158,11,0.72)] disabled:cursor-wait disabled:opacity-65 cursor-pointer"
            >
              <span>{coverT.enterBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
});

/**
 * Unified `Giới Thiệu` Closing Title Plate (`i = N + 1`).
 * Renders only clean centered Fire/35mm typography ("Giới Thiệu") with zero duplicate
 * navbar or mismatched bio layout so the crossfade into the real `AboutView` feels seamless.
 */
export const FilmReelAboutPlate = memo(function FilmReelAboutPlate({
  lang,
}: {
  lang: Lang;
  fullBleed?: boolean;
}) {
  const { profile } = SEED_ZINE;
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#070403] px-6 text-center text-[#FFF7ED]"
      style={{ contain: 'layout paint style' }}
    >
      {/* Warm obsidian-amber darkroom glow matching Cover and AboutView */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_56%_48%_at_50%_50%,rgba(245,158,11,0.22)_0%,rgba(180,83,9,0.1)_42%,#070403_82%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: "url('/assets/film-grain-128.png')", backgroundRepeat: 'repeat' }}
      />

      <div className="relative z-10 flex flex-col items-center">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.34em] text-[#FDE68A]/80">
          {lang === 'vi' ? 'CHƯƠNG 01 · 01 / 04' : 'CHAPTER 01 · 01 / 04'}
        </span>

        <h2 className="mt-5 font-serif-accent text-[clamp(3.2rem,8.8vw,7.4rem)] font-bold italic leading-[1.02] tracking-tight text-[#FFF7ED] drop-shadow-[0_12px_40px_rgba(245,158,11,0.18)]">
          {lang === 'vi' ? 'Giới Thiệu' : 'About'}
        </h2>

        <div
          aria-hidden="true"
          className="mt-7 h-px w-28 bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent"
        />

        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.26em] text-[#FFF7ED]/62">
          {profile.fullName} · ULIS-VNU · QH2026
        </p>
      </div>
    </div>
  );
});

/** Safe image frame with subtle warm-obsidian editorial scrim to prevent bright-white strobing. */
function PlateMedia({
  src,
  alt,
  fit = 'cover',
  grayscale = false,
  cropTaskbar = false,
  scrimAlpha = 0.28,
}: {
  src: string;
  alt: string;
  fit?: 'cover' | 'contain';
  grayscale?: boolean;
  cropTaskbar?: boolean;
  scrimAlpha?: number;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#140d0a] font-mono text-[10px] uppercase tracking-[0.22em] text-[#FDE68A]/55">
        ARCHIVE · 35MM
      </div>
    );
  }
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0705]">
      <img
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        onError={() => setFailed(true)}
        className={`h-full w-full brightness-[0.86] contrast-[0.95] ${
          cropTaskbar
            ? 'origin-top scale-[1.12] object-cover object-top'
            : fit === 'contain'
              ? 'object-contain bg-[#0c0705] p-2'
              : 'object-cover'
        } ${grayscale ? 'grayscale contrast-[1.06]' : ''}`}
      />
      {/* Warm-obsidian tint scrim + inner darkroom vignette to tame high-speed white flashing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: `rgba(12, 7, 5, ${scrimAlpha})`,
          boxShadow: 'inset 0 0 38px rgba(7, 4, 3, 0.56)',
        }}
      />
    </div>
  );
}

/**
 * Renders one widescreen 35mm intermediate portfolio plate card (`01`..`10`).
 * Optimized with `contain: layout paint style` for silky 60fps horizontal whips.
 */
export const FilmReelIntermediatePlate = memo(function FilmReelIntermediatePlate({
  plate,
  lang,
}: {
  plate: FilmReelPlateSpec;
  lang: Lang;
}) {
  const eyebrow = lang === 'vi' ? plate.eyebrowVi : plate.eyebrowEn;
  const title = lang === 'vi' ? plate.titleVi : plate.titleEn;
  const caption = lang === 'vi' ? plate.captionVi : plate.captionEn;

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#0e0907] text-[#FFF7ED]"
      style={{ contain: 'layout paint style' }}
    >
      {/* Ambient darkroom edge glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_72%_32%,rgba(234,88,12,0.14)_0%,transparent_72%)]"
      />

      {/* Top plate header (clean week/index tag without duplicate oversized strip digit) */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#F59E0B]/16 px-[4%] py-[2.2%]">
        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#FDE68A]/82">
          {eyebrow}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F59E0B]/70">
          {plate.tag}
        </span>
      </div>

      {/* Plate content variants */}
      <div className="relative z-10 flex flex-1 items-center px-[4.5%] py-[3.5%]">
        {plate.variant === 'contact-grid' && (
          <div className="grid h-full w-full grid-cols-12 items-center gap-6">
            <div className="col-span-4 flex flex-col justify-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#F59E0B]">
                ULIS-VNU · QH2026
              </p>
              <h3 className="mt-2 font-serif-accent text-3xl font-bold leading-tight text-[#FFF7ED] lg:text-4xl">
                {title}
              </h3>
              <div className="my-3 h-[1px] w-14 bg-[#F59E0B]/55" />
              <p className="font-sans text-xs leading-relaxed text-[#FFF7ED]/72 sm:text-sm">
                {caption}
              </p>
            </div>
            <div className="col-span-8 grid grid-cols-3 gap-2.5">
              {CONTACT_GRID_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col border border-[#F59E0B]/24 bg-[#120b08] p-1.5"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <PlateMedia src={item.src} alt={item.label} />
                  </div>
                  <span className="mt-1 font-mono text-[9px] tracking-[0.2em] text-[#FDE68A]/74">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {plate.variant === 'evidence-split' && plate.imageUrl && (
          <div className="grid h-full w-full grid-cols-12 items-center gap-6">
            <div className={`${plate.enlargeMedia ? 'col-span-4' : 'col-span-5'} flex flex-col justify-center`}>
              <h3 className="font-serif-accent text-2xl font-bold leading-tight text-[#FFF7ED] sm:text-3xl lg:text-4xl [text-wrap:balance]">
                {title}
              </h3>
              <div className="my-3.5 h-[1px] w-14 bg-[#F59E0B]/55" />
              <p className="font-sans text-xs leading-relaxed text-[#FFF7ED]/74 sm:text-sm">
                {caption}
              </p>
            </div>
            <div className={plate.enlargeMedia ? 'col-span-8 h-[92%]' : 'col-span-7 h-[86%]'}>
              <div className="h-full w-full overflow-hidden border border-[#F59E0B]/28 bg-[#090605] p-1.5 shadow-[0_20px_44px_rgba(0,0,0,0.62)]">
                <PlateMedia
                  src={plate.imageUrl}
                  alt={plate.imageAlt || title}
                  fit={plate.imageFit}
                  cropTaskbar={plate.cropTaskbar}
                  scrimAlpha={plate.scrimAlpha}
                />
              </div>
            </div>
          </div>
        )}

        {plate.variant === 'rcte' && (
          <div className="grid w-full grid-cols-12 items-center gap-6">
            <div className="col-span-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#F59E0B]">
                PROMPT ARCHITECTURE
              </span>
              <h3 className="mt-2 font-serif-accent text-3xl font-bold leading-tight text-[#FFF7ED] lg:text-4xl">
                {title}
              </h3>
              <p className="mt-3 font-sans text-sm leading-relaxed text-[#FFF7ED]/72">{caption}</p>
            </div>
            <div className="col-span-7 grid grid-cols-2 gap-3.5">
              {[
                { key: 'R', label: 'Role', desc: lang === 'vi' ? 'Định danh chuyên gia' : 'Expert persona' },
                { key: 'C', label: 'Context', desc: lang === 'vi' ? 'Bối cảnh học thuật' : 'Academic framing' },
                { key: 'T', label: 'Task', desc: lang === 'vi' ? 'Mục tiêu cụ thể' : 'Concrete deliverable' },
                { key: 'E', label: 'Evaluation', desc: lang === 'vi' ? 'Kiểm chứng & phản biện' : 'Verify & critique' },
              ].map((item) => (
                <div
                  key={item.key}
                  className="border border-[#F59E0B]/28 bg-[#140d0a] px-4 py-4"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif-accent text-3xl font-bold text-[#FDE68A]">
                      {item.key}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F59E0B]/80">
                      {item.label}
                    </span>
                  </div>
                  <p className="mt-2 font-sans text-xs text-[#FFF7ED]/72">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {plate.variant === 'ethics-quote' && (
          <div className="grid h-full w-full grid-cols-12 items-center gap-6">
            <div className="col-span-7">
              <div className="border-l-2 border-[#DC2626] pl-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#FCA5A5]/92">
                  WEEK 06 · AI ETHICS
                </p>
                <blockquote className="mt-3 font-serif-accent text-2xl italic leading-snug text-[#FFF7ED] sm:text-3xl lg:text-[34px] [text-wrap:balance]">
                  {caption}
                </blockquote>
                <p className="mt-4 font-mono text-xs font-semibold tracking-[0.12em] text-[#FDE68A]/90 sm:text-sm">
                  {title}
                </p>
              </div>
            </div>
            {plate.imageUrl && (
              <div className="col-span-5 h-[84%]">
                <div className="h-full w-full overflow-hidden border border-[#DC2626]/38 bg-[#090605] p-1.5">
                  <PlateMedia
                    src={plate.imageUrl}
                    alt={plate.imageAlt || title}
                    fit="contain"
                    scrimAlpha={plate.scrimAlpha}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {plate.variant === 'constellation' && (
          <div className="flex w-full flex-col items-center">
            <svg viewBox="0 0 820 270" className="h-auto w-full max-w-[820px]" aria-hidden="true">
              <path
                d="M 75 188 Q 190 92, 310 135 T 550 108 T 745 162"
                fill="none"
                stroke="#F59E0B"
                strokeOpacity="0.22"
                strokeWidth="7"
              />
              <path
                d="M 75 188 Q 190 92, 310 135 T 550 108 T 745 162"
                fill="none"
                stroke="#FDE68A"
                strokeOpacity="0.62"
                strokeWidth="2"
                strokeDasharray="7 5"
              />
              {[
                { x: 75, y: 188, n: '01', label: 'Search' },
                { x: 192, y: 122, n: '02', label: 'Prompt' },
                { x: 310, y: 135, n: '03', label: 'Office' },
                { x: 430, y: 168, n: '04', label: 'Together' },
                { x: 550, y: 108, n: '05', label: 'Create' },
                { x: 648, y: 92, n: '06', label: 'Ethics' },
                { x: 745, y: 162, n: '07', label: 'Synthesis' },
              ].map((node) => (
                <g key={node.n} transform={`translate(${node.x}, ${node.y})`}>
                  <circle r="33" fill="rgba(245,158,11,0.12)" />
                  <circle r="24" fill="#120b08" stroke="#F59E0B" strokeWidth="1.9" />
                  <circle r="5.5" fill="#FFFBEB" />
                  <text
                    y="-36"
                    textAnchor="middle"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="#FDE68A"
                  >
                    {node.n}
                  </text>
                  <text
                    y="45"
                    textAnchor="middle"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="11"
                    fill="#FFF7ED"
                    opacity="0.86"
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
            <h3 className="mt-2 font-serif-accent text-2xl font-bold text-[#FFF7ED] sm:text-3xl">
              {title}
            </h3>
            <p className="mt-1 font-sans text-xs text-[#FFF7ED]/72 sm:text-sm">{caption}</p>
          </div>
        )}

        {plate.variant === 'archive-stack' && (
          <div className="grid w-full grid-cols-12 items-center gap-6">
            <div className="col-span-5">
              <Sparkles className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
              <h3 className="mt-3 font-serif-accent text-3xl font-bold leading-tight text-[#FFF7ED] lg:text-4xl">
                {title}
              </h3>
              <p className="mt-3 font-sans text-sm leading-relaxed text-[#FFF7ED]/72">{caption}</p>
            </div>
            <div className="col-span-7 flex flex-col gap-2">
              {['01', '02', '03', '04', '05', '06', '07'].map((wk) => (
                <div
                  key={wk}
                  className="flex items-center justify-between border border-[#F59E0B]/22 bg-[#140d0a] px-4 py-2"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                    <span className="font-mono text-[11px] tracking-[0.16em] text-[#FFF7ED]/86">
                      {lang === 'vi' ? `BÀI TẬP TUẦN ${wk}` : `WEEK ${wk} ARCHIVE`}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#FDE68A]/70">
                    PDF · QH2026
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
});
