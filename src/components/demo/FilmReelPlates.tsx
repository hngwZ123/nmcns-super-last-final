import { memo, useState } from 'react';
import { ArrowRight, FileText, Sparkles } from 'lucide-react';
import heroBg from '../../assets/images/obsidian_amber_hero_bg_1798224110557.jpg';
import { SEED_ZINE } from '../../data/seedZine';
import type { Lang } from '../../i18n/translations';
import { SignatureSvg } from '../zine/SignatureSvg';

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
  const urls = new Set<string>([heroBg, SEED_ZINE.profile.photoUrl]);
  for (const plate of FILM_REEL_INTERMEDIATE_PLATES) {
    if (plate.imageUrl) urls.add(plate.imageUrl);
  }
  for (const item of CONTACT_GRID_ITEMS) {
    urls.add(item.src);
  }
  return Array.from(urls);
}

/** Local collision-proof silky-white glint helper (unique `fr-` gradient IDs). */
function FrSilkyGlint({
  d,
  baseWidth = 1.05,
  baseOpacity = 0.3,
  coreWidth = 1.5,
  durationSec,
  delaySec,
  active,
}: {
  d: string;
  baseWidth?: number;
  baseOpacity?: number;
  coreWidth?: number;
  durationSec: number;
  delaySec: number;
  active: boolean;
}) {
  const animStyle = active
    ? { animationDuration: `${durationSec}s`, animationDelay: `${delaySec}s` }
    : undefined;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" shapeRendering="geometricPrecision">
      <path d={d} stroke="#FDE68A" strokeWidth={baseWidth} strokeOpacity={baseOpacity} />
      {active && (
        <>
          <path
            d={d}
            pathLength={100}
            stroke="rgba(255,255,255,0.34)"
            strokeWidth={coreWidth + 1.8}
            className="wm-white-glint"
            style={animStyle}
          />
          <path
            d={d}
            pathLength={100}
            stroke="url(#fr-sweepWhiteCoreGrad)"
            strokeWidth={coreWidth}
            className="wm-white-glint"
            style={animStyle}
          />
        </>
      )}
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
 * Faithful Cover/Hero Plate (`i = 0`) reusing exact Portfolio wordmark geometry,
 * 6 silky-white glints, crimson `i` dot, `2026`, restored 6-stroke SignatureSvg,
 * and glowing bottom bar CTA. All SVG `<defs>` IDs are prefixed `fr-`.
 */
export const FilmReelCoverPlate = memo(function FilmReelCoverPlate({
  lang,
  effectsEnabled,
  onEnter,
  disableCta = false,
  fullBleed = false,
}: CoverPlateProps) {
  const { profile } = SEED_ZINE;
  const sub1 =
    lang === 'vi'
      ? '( NHẬP MÔN CÔNG NGHỆ SỐ VÀ'
      : '( INTRODUCTION TO DIGITAL';
  const sub2 =
    lang === 'vi'
      ? 'ỨNG DỤNG TRÍ TUỆ NHÂN TẠO )'
      : 'TECHNOLOGY & AI APPLICATIONS )';
  const greeting = lang === 'vi' ? 'CHÀO MỪNG ĐẾN VỚI HỒ SƠ CỦA' : 'WELCOME TO THE PORTFOLIO OF';
  const enterLabel = lang === 'vi' ? 'VÀO XEM PORTFOLIO' : 'ENTER PORTFOLIO';

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#070403] text-[#FFF7ED]"
      style={{ contain: 'layout paint style' }}
    >
      {/* Atmospheric backdrop + 70% Fire radial core wash */}
      <img
        src={heroBg}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-72"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_56%_at_46%_46%,rgba(245,158,11,0.28)_0%,rgba(234,88,12,0.22)_28%,rgba(127,29,29,0.26)_52%,rgba(7,4,3,0.88)_84%)]"
      />

      {/* Subtle obsidian corner shards */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <polygon points="0,0 190,0 92,165 0,240" fill="#090504" />
        <polygon points="1440,0 1230,0 1355,148 1440,220" fill="#0a0605" />
        <polygon points="0,900 155,900 220,760 0,690" fill="#080504" />
        <polygon points="1440,900 1265,900 1340,740 1440,665" fill="#090504" />
        {/* Faint corner chain silhouettes */}
        <g fill="none" stroke="rgba(253,230,138,0.16)" strokeWidth="2.2">
          <ellipse cx="64" cy="118" rx="18" ry="10" transform="rotate(-38 64 118)" />
          <ellipse cx="86" cy="136" rx="18" ry="10" transform="rotate(-38 86 136)" />
          <ellipse cx="108" cy="154" rx="18" ry="10" transform="rotate(-38 108 154)" />
          <ellipse cx="1376" cy="118" rx="18" ry="10" transform="rotate(38 1376 118)" />
          <ellipse cx="1354" cy="136" rx="18" ry="10" transform="rotate(38 1354 136)" />
          <ellipse cx="1332" cy="154" rx="18" ry="10" transform="rotate(38 1332 154)" />
        </g>
      </svg>

      {/* Lightweight ambient drifting fire embers inside Cover Frame 00A */}
      {effectsEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: '16%', bottom: '18%', size: 3, dur: '6.2s', delay: '0s', bg: '#FDE68A' },
            { left: '28%', bottom: '24%', size: 2.5, dur: '7.4s', delay: '1.1s', bg: '#F59E0B' },
            { left: '42%', bottom: '16%', size: 3.5, dur: '5.8s', delay: '0.6s', bg: '#FBBF24' },
            { left: '58%', bottom: '22%', size: 2.5, dur: '6.8s', delay: '1.9s', bg: '#EA580C' },
            { left: '71%', bottom: '19%', size: 3, dur: '7.1s', delay: '0.3s', bg: '#FDE68A' },
            { left: '84%', bottom: '26%', size: 2, dur: '6.4s', delay: '1.5s', bg: '#F59E0B' },
          ].map((e, i) => (
            <span
              key={i}
              className="absolute rounded-full opacity-75 animate-pulse"
              style={{
                left: e.left,
                bottom: e.bottom,
                width: e.size,
                height: e.size,
                backgroundColor: e.bg,
                boxShadow: `0 0 8px ${e.bg}`,
                animationDuration: e.dur,
                animationDelay: e.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle Hero top nav bar echoing Giới Thiệu so Cover ↔ About feel visually matched */}
      <header
        className={`relative z-10 flex items-center justify-between border-b border-[#F59E0B]/12 px-[3.5%] ${
          fullBleed ? 'pt-4 pb-3' : 'pt-[50px] pb-2.5'
        }`}
      >
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#FDE68A]/74 uppercase">
          ULIS-VNU · QH2026
        </span>
        <nav
          aria-hidden="true"
          className="hidden items-center gap-6 font-mono text-[10px] uppercase tracking-[0.22em] text-[#FFF7ED]/52 sm:flex"
        >
          <span>{lang === 'vi' ? 'Giới Thiệu' : 'About'}</span>
          <span>{lang === 'vi' ? 'Dự Án' : 'Projects'}</span>
          <span>{lang === 'vi' ? 'Kết Luận' : 'Conclusion'}</span>
          <span>{lang === 'vi' ? 'Tệp Bài Tập' : 'Files'}</span>
        </nav>
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#FFF7ED]/52 uppercase">
          EDITION · 2026
        </span>
      </header>

      {/* Centerpiece: Exact Portfolio Wordmark + 6 silky-white glints + Signature */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-[4%]">
        <div className="relative w-full max-w-[92%]">
          <svg
            viewBox="0 0 1200 470"
            className="block h-auto w-full overflow-visible"
            aria-label="Portfolio"
          >
            <defs>
              <linearGradient id="fr-sweepWhiteCoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.1" />
                <stop offset="28%" stopColor="#FFFBEB" stopOpacity="0.92" />
                <stop offset="52%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="76%" stopColor="#FFFBEB" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#FFFBEB" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="fr-ivoryAmberFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="56%" stopColor="#FFF7ED" />
                <stop offset="86%" stopColor="#FDE68A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
              <linearGradient id="fr-pLoopStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
                <stop offset="30%" stopColor="#FFFFFF" />
                <stop offset="72%" stopColor="#FFF7ED" />
                <stop offset="100%" stopColor="#FDE68A" />
              </linearGradient>
              <linearGradient id="fr-heroSlashGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#DC2626" stopOpacity="0" />
                <stop offset="18%" stopColor="#FDE68A" stopOpacity="0.78" />
                <stop offset="44%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="76%" stopColor="#FFF7ED" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
              </linearGradient>
              <filter id="fr-amberBloom" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="b1" />
                <feColorMatrix
                  in="b1"
                  type="matrix"
                  values="1 0 0 0 0.98  0 0.72 0 0 0.36  0 0 0.28 0 0.08  0 0 0 0.88 0"
                  result="ag"
                />
                <feMerge>
                  <feMergeNode in="ag" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="fr-wireNeonBloom" x="-34%" y="-34%" width="168%" height="168%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="wt" />
                <feColorMatrix
                  in="wt"
                  type="matrix"
                  values="1 0 0 0 1  0 0.7 0 0 0.3  0 0 0.2 0 0.05  0 0 0 0.92 0"
                  result="wa"
                />
                <feMerge>
                  <feMergeNode in="wa" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="fr-recNeonBloom" x="-110%" y="-110%" width="320%" height="320%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="rc" />
                <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="rw" />
                <feColorMatrix
                  in="rw"
                  type="matrix"
                  values="1 0 0 0 0.95  0 0.14 0 0 0.06  0 0 0.14 0 0.06  0 0 0 0.95 0"
                  result="rCr"
                />
                <feMerge>
                  <feMergeNode in="rCr" />
                  <feMergeNode in="rc" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <radialGradient id="fr-firePoolP" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#EA580C" stopOpacity="0.46" />
                <stop offset="54%" stopColor="#991B1B" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#070403" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="fr-firePoolCenter" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.38" />
                <stop offset="56%" stopColor="#C2410C" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#070403" stopOpacity="0" />
              </radialGradient>
              <mask id="fr-finalOCutMask">
                <rect x="-120" y="-120" width="240" height="240" fill="white" />
                <polygon points="-74,40 72,-80 76,-76 -70,44" fill="black" />
              </mask>
            </defs>

            <ellipse cx="320" cy="222" rx="280" ry="155" fill="url(#fr-firePoolP)" />
            <ellipse cx="640" cy="252" rx="255" ry="145" fill="url(#fr-firePoolCenter)" />
            <ellipse cx="960" cy="204" rx="210" ry="125" fill="url(#fr-firePoolCenter)" />

            {/* 1. P */}
            <g transform="translate(285, 220) skewX(-10) translate(-285, -220)">
              <g filter="url(#fr-amberBloom)">
                <path
                  d="M 118 202 C 138 92, 276 38, 444 58 C 562 74, 594 134, 536 192 C 488 240, 372 252, 274 240 C 334 236, 440 224, 484 182 C 522 146, 502 104, 412 88 C 292 68, 178 108, 134 202 Q 126 210 118 202 Z"
                  fill="url(#fr-ivoryAmberFill)"
                />
                <path
                  d="M 314 96 C 288 176, 250 274, 198 338 C 164 380, 112 394, 92 368 C 78 348, 96 322, 120 328 C 140 332, 146 352, 132 362 C 152 370, 182 346, 210 302 C 254 232, 282 162, 306 94 Z"
                  fill="url(#fr-ivoryAmberFill)"
                />
              </g>
              <path
                d="M 134 188 C 178 106, 308 66, 464 88 C 538 100, 566 146, 508 196"
                fill="none"
                stroke="url(#fr-pLoopStroke)"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.92"
              />
            </g>

            {/* 2. First 'o' */}
            <g transform="translate(362, 314) skewX(-10)">
              <ellipse cx="0" cy="0" rx="47" ry="71" fill="none" stroke="rgba(220,38,38,0.42)" strokeWidth="9" />
              <g filter="url(#fr-wireNeonBloom)">
                <ellipse cx="0" cy="0" rx="47" ry="71" fill="none" stroke="#FFFFFF" strokeWidth="3" />
                <ellipse cx="0" cy="0" rx="39" ry="61" fill="none" stroke="rgba(253,230,138,0.8)" strokeWidth="1.35" />
              </g>
            </g>

            {/* 3. 'r' -> 't' */}
            <g transform="translate(508, 290) skewX(-10) translate(-508, -290)">
              <g filter="url(#fr-wireNeonBloom)" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 422 222 L 436 222" stroke="#FDE68A" strokeWidth="1.9" />
                <path d="M 432 222 L 432 328" stroke="#FFFFFF" strokeWidth="3.2" />
                <path d="M 420 328 L 446 328" stroke="#FDE68A" strokeWidth="1.9" />
                <path d="M 432 260 C 440 226, 466 216, 488 228 C 502 236, 508 250, 532 250" stroke="#FFFFFF" strokeWidth="2.8" />
                <circle cx="487" cy="227" r="2.6" fill="#FFFFFF" />
                <path d="M 540 202 C 532 252, 526 304, 524 336 C 523 354, 536 362, 554 355 C 566 350, 576 340, 586 328" stroke="#FFFFFF" strokeWidth="4.4" />
              </g>
              <g filter="url(#fr-wireNeonBloom)">
                <path d="M 454 252 L 534 247 L 786 296 L 786 297.6 L 534 254.2 L 454 253.2 Z" fill="url(#fr-heroSlashGrad)" opacity="0.98" />
                <circle cx="534" cy="250.5" r="3.2" fill="#FFFFFF" />
              </g>
            </g>

            {/* 4. 'f' */}
            <g transform="translate(620, 240) skewX(-10) translate(-620, -240)">
              <text x="582" y="262" fontFamily="'Playfair Display', Georgia, serif" fontWeight="700" fontSize="216" fill="url(#fr-ivoryAmberFill)" filter="url(#fr-amberBloom)">
                f
              </text>
            </g>

            {/* 5. Second 'o' */}
            <g transform="translate(730, 232) skewX(-10)">
              <ellipse cx="0" cy="0" rx="42" ry="54" fill="none" stroke="rgba(220,38,38,0.38)" strokeWidth="9" />
              <g filter="url(#fr-wireNeonBloom)">
                <ellipse cx="0" cy="0" rx="42" ry="54" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
                <ellipse cx="0" cy="0" rx="28" ry="41" fill="none" stroke="rgba(253,230,138,0.72)" strokeWidth="1.25" />
                <g stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.96">
                  <line x1="0" y1="-64" x2="0" y2="-56" />
                  <line x1="46" y1="0" x2="54" y2="0" />
                  <line x1="0" y1="56" x2="0" y2="64" />
                  <line x1="-54" y1="0" x2="-46" y2="0" />
                </g>
              </g>
            </g>

            {/* 6. 'l' */}
            <g transform="translate(836, 240) skewX(-10) translate(-836, -240)">
              <text x="836" y="240" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontWeight="700" fontSize="212" fill="url(#fr-ivoryAmberFill)" filter="url(#fr-amberBloom)">
                l
              </text>
            </g>

            {/* 7. 'i' + crimson REC dot */}
            <g transform="translate(926, 224) skewX(-10)">
              <g filter="url(#fr-amberBloom)">
                <path d="M -6 -58 C -2 -60, 4 -60, 7 -58 L 6 24 C 3 26, -2 26, -6 24 Z" fill="url(#fr-ivoryAmberFill)" />
                <path d="M -15 -56 Q 0 -61 10 -57" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M -14 24 Q 0 28 15 22" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
              </g>
              <g transform="translate(0, -92)">
                <circle cx="0" cy="0" r="13" fill="rgba(220,38,38,0.44)" filter="url(#fr-recNeonBloom)" />
                <g className={effectsEnabled ? 'hero-rec-pulse' : ''}>
                  <circle cx="0" cy="0" r="14" fill="rgba(239,68,68,0.28)" />
                  <circle cx="0" cy="0" r="9.5" fill="rgba(220,38,38,0.68)" />
                  <circle cx="0" cy="0" r="6.8" fill="#FF3B30" />
                  <circle cx="-1.6" cy="-1.7" r="2.2" fill="#FFFFFF" opacity="0.98" />
                </g>
              </g>
            </g>

            {/* 8. Final solid 'o' with diagonal prism cut */}
            <g transform="translate(1042, 186) skewX(-10)">
              <g mask="url(#fr-finalOCutMask)" filter="url(#fr-amberBloom)">
                <text x="0" y="52" textAnchor="middle" fontFamily="'Playfair Display', Georgia, serif" fontWeight="800" fontSize="198" fill="url(#fr-ivoryAmberFill)">
                  o
                </text>
              </g>
              <g mask="url(#fr-finalOCutMask)">
                <line x1="-44" y1="20" x2="46" y2="-56" stroke="#FFFFFF" strokeWidth="1.25" opacity="0.86" strokeLinecap="round" />
              </g>
            </g>

            {/* 2026 stamp */}
            <text
              x="1044"
              y="114"
              textAnchor="middle"
              fontFamily="'JetBrains Mono', 'IBM Plex Mono', monospace"
              fontSize="10"
              letterSpacing="0.24em"
              fill="#FDE68A"
              opacity="0.72"
            >
              2026
            </text>

            {/* All 6 silky-white traveling glints */}
            <g>
              <g transform="translate(285, 220) skewX(-10) translate(-285, -220)">
                <FrSilkyGlint d="M 272 224 C 336 222, 404 214, 452 186" baseWidth={1.15} baseOpacity={0.34} coreWidth={1.55} durationSec={4.6} delaySec={0} active={effectsEnabled} />
                {effectsEnabled && (
                  <path
                    d="M 134 188 C 178 106, 308 66, 464 88 C 538 100, 566 146, 508 196"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="4.4"
                    strokeLinecap="round"
                    strokeDasharray="62 560"
                    className="p-arc-glint"
                  />
                )}
              </g>
              <g transform="translate(362, 314) skewX(-10)">
                <FrSilkyGlint d="M 0 -71 A 47 71 0 1 1 0 71 A 47 71 0 1 1 0 -71" baseWidth={1.05} baseOpacity={0.28} coreWidth={1.5} durationSec={5.0} delaySec={0.45} active={effectsEnabled} />
              </g>
              <g transform="translate(508, 290) skewX(-10) translate(-508, -290)">
                <FrSilkyGlint d="M 454 252.5 L 534 250.5 L 786 296.8" baseWidth={1.05} baseOpacity={0.36} coreWidth={1.65} durationSec={4.4} delaySec={0.85} active={effectsEnabled} />
              </g>
              <FrSilkyGlint d="M 578 352 C 632 372, 708 378, 846 376" baseWidth={1.05} baseOpacity={0.3} coreWidth={1.45} durationSec={4.8} delaySec={1.35} active={effectsEnabled} />
              <g transform="translate(730, 232) skewX(-10)">
                <FrSilkyGlint d="M 0 -54 A 42 54 0 1 1 0 54 A 42 54 0 1 1 0 -54" baseWidth={1.0} baseOpacity={0.28} coreWidth={1.45} durationSec={5.2} delaySec={1.15} active={effectsEnabled} />
              </g>
              <g transform="translate(1042, 186) skewX(-10)">
                <FrSilkyGlint d="M 46 -56 L -44 20" baseWidth={1.05} baseOpacity={0.38} coreWidth={1.6} durationSec={4.2} delaySec={1.85} active={effectsEnabled} />
              </g>
            </g>
          </svg>

          {/* Restored 6-stroke cursive signature + course subtitle */}
          <div className="pointer-events-none mt-2 flex flex-col items-center gap-1 sm:absolute sm:bottom-[1%] sm:right-[2%] sm:mt-0 sm:w-[46%] sm:items-end">
            <div className="-rotate-1">
              <SignatureSvg
                variant="gold"
                showReplay={false}
                immediate
                effectsEnabled={effectsEnabled}
                startDelayMs={180}
                intensity="hero"
                svgClassName="h-8 w-auto sm:h-10 lg:h-12"
              />
            </div>
            <p className="text-center font-sans text-[9px] font-medium uppercase leading-relaxed tracking-[0.18em] text-[#FFF7ED]/90 sm:text-right sm:text-[10px] sm:tracking-[0.21em]">
              <span>{sub1}</span>
              <br />
              <span>{sub2}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Cover bar */}
      <div
        className={`relative z-10 border-t border-[#F59E0B]/22 bg-[#0b0705]/92 px-[3.5%] pt-3.5 ${
          fullBleed ? 'pb-6' : 'pb-[118px]'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#F59E0B]/60 bg-[#0B0605] sm:h-12 sm:w-12">
              <img
                src={profile.photoUrl}
                alt={profile.fullName}
                className="h-full w-full scale-[1.22] object-cover object-[48%_48%]"
              />
            </div>
            <div>
              <p className="text-[9px] font-medium tracking-[0.14em] text-[#FFF7ED]/68">{greeting}</p>
              <p className="font-serif-accent text-lg font-bold leading-tight text-[#FFF7ED] sm:text-xl">
                {profile.fullName}
              </p>
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#FBBF24]/92">
                MSSV {profile.studentId} · ULIS-VNU
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={disableCta}
            onClick={onEnter}
            className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-full border border-[#FDE68A]/55 bg-gradient-to-r from-[#991B1B] via-[#C2410C] to-[#D97706] px-6 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFF7ED] shadow-[0_0_24px_rgba(234,88,12,0.44)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#FFF7ED] hover:shadow-[0_0_34px_rgba(245,158,11,0.68)] disabled:cursor-wait disabled:opacity-65 cursor-pointer"
          >
            <span>{enterLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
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
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-screen"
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
