import { CheckCircle2, FileText, Mail } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CLOSER_LOOK_EN,
  CONCLUSION_EN,
  CONTACT_EMAIL,
  PORTFOLIO_URL,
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
  ZineProfile,
  ZineProject,
} from '../../types/zine';
import { safeAssetUrl } from '../../utils/zipDownload';
import { PDF_PAGE_COUNTS } from './FilesView';
import { SIGNATURE_PATHS } from './SignatureSvg';

interface FullWebCaptureDeckProps {
  lang: Lang;
  profile: ZineProfile;
  tabs: CloserLookTab[];
  projects: ZineProject[];
  cards: ConclusionCard[];
}

function StaticGoldSignature({ className = 'h-12 w-auto' }: { className?: string }) {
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
          stroke={idx === SIGNATURE_PATHS.length - 1 ? '#F59E0B' : '#FDE68A'}
          strokeWidth={idx === 5 || idx === 6 ? 2.2 : 2.55}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
    </svg>
  );
}

function MiniPosterBadge({
  word,
  index,
  accentHex,
  size = 'sm',
}: {
  word: string;
  index: string;
  accentHex: string;
  size?: 'sm' | 'md';
}) {
  const isMd = size === 'md';
  return (
    <div
      className={`flex flex-col justify-between rounded-xl border bg-[#140B08] ${
        isMd ? 'h-[164px] w-[132px] p-3.5' : 'h-[126px] w-[104px] p-2.5'
      }`}
      style={{ borderColor: accentHex || '#F59E0B' }}
    >
      <div className="flex items-center justify-between">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: accentHex || '#F59E0B' }}
        />
        <span className="whitespace-nowrap font-mono-tabular text-[8.5px] font-bold tracking-[0.16em] text-[#FDE68A]/80">
          N° {index}
        </span>
      </div>
      <p
        className={`my-auto text-center font-serif-accent font-bold italic leading-none text-[#FFF7ED] ${
          isMd ? 'text-[22px]' : 'text-[17px]'
        }`}
      >
        {word}
      </p>
      <div className="flex items-center justify-between border-t border-[#F59E0B]/20 pt-1.5 font-mono-tabular text-[7.5px] uppercase tracking-[0.16em] text-[#FDE68A]/65">
        <span className="whitespace-nowrap">PORTFOLIO</span>
        <span className="whitespace-nowrap">2026</span>
      </div>
    </div>
  );
}

function CaptureTable({ table }: { table: EvidenceTable }) {
  return (
    <div className="my-3 overflow-hidden rounded-md border border-[#1C100D]/18 bg-white">
      <table className="w-full border-collapse text-left text-[11px] leading-[1.45] text-[#0B0F17]">
        <thead>
          <tr className="bg-[#1C100D] text-[#FFF7ED]">
            {table.headers.map((header, i) => (
              <th
                key={i}
                className="border-r border-[#FFF7ED]/15 px-2.5 py-2 font-mono-tabular text-[9.5px] font-bold uppercase tracking-wider last:border-r-0"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className={rIdx % 2 === 1 ? 'bg-[#FFF8EE]' : 'bg-white'}
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className="border-t border-r border-[#1C100D]/12 px-2.5 py-2 align-top last:border-r-0"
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

function CaptureImages({ images, fallbackAlt }: { images: EvidenceImage[]; fallbackAlt: string }) {
  const isGrid = images.length >= 2;
  return (
    <div className={`my-2.5 grid gap-3 ${isGrid ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {images.map((img, i) => (
        <figure
          key={`${img.src}-${i}`}
          className="overflow-hidden rounded-md border border-[#1C100D]/15 bg-[#FAF7F2] p-2"
        >
          <img
            src={safeAssetUrl(img.src)}
            alt={img.caption || fallbackAlt}
            loading="eager"
            decoding="sync"
            className={`mx-auto block h-auto w-auto max-w-full rounded-[2px] object-contain ${
              isGrid ? 'max-h-[420px]' : 'max-h-[600px]'
            }`}
          />
          {img.caption && (
            <figcaption className="mt-1.5 text-center font-mono-tabular text-[10px] leading-snug text-[#78350F]">
              {img.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

/**
 * Keeps each EvidencePage intact as one crisp, scrollable-feel PDF page so the
 * full website exports in ~40 clean pages instead of 80+ sparse fragments.
 * Only splits very image-heavy pages (> 6 images) into readable chunks.
 */
function chunkEvidencePage(page: EvidencePage): EvidenceItem[][] {
  const items = page.items ?? [];
  if (items.length === 0) return [];

  let totalImages = 0;
  for (const item of items) totalImages += item.images?.length ?? 0;
  if (totalImages <= 6) {
    return [items];
  }

  const chunks: EvidenceItem[][] = [];
  let current: EvidenceItem[] = [];
  let currentImages = 0;

  for (const item of items) {
    const imgCount = item.images?.length ?? 0;
    if (current.length > 0 && currentImages + imgCount > 4) {
      chunks.push(current);
      current = [];
      currentImages = 0;
    }

    if (imgCount > 4 && item.images) {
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
      for (let i = 0; i < item.images.length; i += 4) {
        chunks.push([{ images: item.images.slice(i, i + 4) }]);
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
 * Off-screen static dark-obsidian capture deck mirroring the live website UI
 * (Cover, About 01-04, Projects grid, ALL 7 weeks' full reports + ALL 60 evidence
 * images + ALL 12 tables + ALL 311 items, Conclusion + Gratitude Letter + signature,
 * and 7-PDF Archive directory) with ZERO animated effects and ZERO audio.
 */
export function FullWebCaptureDeck({
  lang,
  profile,
  tabs,
  projects,
  cards,
}: FullWebCaptureDeckProps) {
  const aboutT = UI_TEXT[lang].about;
  const coverT = UI_TEXT[lang].cover;
  const concT = UI_TEXT[lang].conclusion;
  const filesT = UI_TEXT[lang].files;

  const slideBase =
    'box-border w-[1120px] bg-[#090504] text-[#FFF7ED] px-10 py-9 font-sans';
  const sheetBase =
    'rounded-2xl border border-[#F59E0B]/28 bg-[#120A07] px-9 py-8';

  return (
    <div
      id="portfolio-capture-deck"
      aria-hidden="true"
      className="no-print pointer-events-none"
      style={{
        position: 'fixed',
        left: '-20000px',
        top: 0,
        width: '1120px',
        zIndex: -1,
        backgroundColor: '#090504',
      }}
    >
      {/* SLIDE 1: COVER */}
      <section
        data-capture-page="true"
        data-capture-label={lang === 'vi' ? 'Trang bìa' : 'Cover'}
        className={`${slideBase} flex min-h-[760px] flex-col justify-between`}
        style={{
          backgroundImage:
            'radial-gradient(ellipse 68% 54% at 22% 40%, rgba(180,83,9,0.22) 0%, transparent 65%), radial-gradient(ellipse 60% 48% at 80% 35%, rgba(153,27,27,0.24) 0%, transparent 62%)',
        }}
      >
        <div className="flex items-center justify-between border-b border-[#F59E0B]/25 pb-4 font-mono-tabular text-[11px] font-medium uppercase tracking-[0.22em] text-[#FDE68A]/85">
          <span className="whitespace-nowrap shrink-0">{coverT.topLeft}</span>
          <span className="whitespace-nowrap shrink-0">{profile.fullName.toUpperCase()}</span>
          <span className="whitespace-nowrap shrink-0">{coverT.topRight}</span>
        </div>

        <div className="my-auto py-16 text-center">
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.28em] text-[#FBBF24]">
            {coverT.subtitleLine1} {coverT.subtitleLine2}
          </p>
          <h1 className="mt-5 font-serif-accent text-[112px] font-bold leading-[1.02] tracking-[-0.03em] text-[#FFF7ED]">
            Portfolio
          </h1>
          <p className="mt-2 font-mono-tabular text-[15px] tracking-[0.42em] text-[#F59E0B]">
            · 2026 ·
          </p>
          <div className="mt-6 flex justify-center">
            <StaticGoldSignature className="h-14 w-auto" />
          </div>
          <p className="mt-4 font-serif-accent text-2xl italic text-[#FDE68A]">
            {profile.fullName}
          </p>
          <p className="mt-2 font-mono-tabular text-xs uppercase tracking-[0.2em] text-[#FFF7ED]/72">
            MSSV {profile.studentId} · {aboutT.majorValue}
          </p>
          <p className="mt-1 text-sm text-[#FFF7ED]/62">{aboutT.schoolValue}</p>
        </div>

        <div className="flex items-center justify-between border-t border-[#F59E0B]/25 pt-5">
          <div className="flex items-center gap-4">
            <img
              src={safeAssetUrl(profile.photoUrl)}
              alt={profile.fullName}
              loading="eager"
              decoding="sync"
              className="h-16 w-16 rounded-full border border-[#F59E0B]/55 object-cover"
            />
            <div className="text-xs leading-relaxed">
              <p className="text-sm font-bold text-[#FFF7ED]">{profile.fullName}</p>
              <p className="text-[#FFF7ED]/75">{CONTACT_EMAIL}</p>
              <p className="font-mono-tabular text-[11px] text-[#FBBF24]">{PORTFOLIO_URL}</p>
            </div>
          </div>
          <div className="rounded-lg border border-[#F59E0B]/35 bg-white p-2">
            <QRCodeSVG value={PORTFOLIO_URL} size={74} bgColor="#FFFFFF" fgColor="#1C100D" level="M" />
          </div>
        </div>
      </section>

      {/* SLIDE 2: VOL. 01 · ABOUT (BIO + PORTRAIT + ACADEMIC INFO) */}
      <section
        data-capture-page="true"
        data-capture-label={lang === 'vi' ? 'Giới thiệu' : 'About'}
        className={slideBase}
      >
        <div className={sheetBase}>
          <div className="flex items-center justify-between gap-4 border-b border-[#F59E0B]/22 pb-3 font-mono-tabular text-[10.5px] uppercase tracking-[0.18em] text-[#FFF7ED]/65">
            <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
              {aboutT.kicker}
            </span>
            <span className="whitespace-nowrap shrink-0 text-[#FDE68A]">VOL. 01 / 04</span>
          </div>

          <div className="mt-6 flex items-baseline justify-between gap-4">
            <h2 className="whitespace-nowrap font-serif-accent text-5xl font-bold leading-[1.15] tracking-tight text-[#FFF7ED]">
              {aboutT.heading1}{' '}
              <span className="font-semibold italic text-[#F59E0B]">{aboutT.heading2}</span>
            </h2>
            <span className="whitespace-nowrap shrink-0 font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-[#FDE68A]/80">
              {aboutT.stamp}
            </span>
          </div>

          <div className="mt-8 grid grid-cols-12 gap-8">
            <div className="col-span-3">
              <div className="rounded-xl border border-[#F59E0B]/35 bg-[#0A0504] p-3">
                <img
                  src={safeAssetUrl(profile.photoUrl)}
                  alt={`FIG. 01 / ${profile.fullName}`}
                  loading="eager"
                  decoding="sync"
                  className="block aspect-[4/4.6] w-full rounded-lg border border-[#F59E0B]/25 object-cover object-center"
                />
                <p className="mt-3 text-center font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[#FDE68A]">
                  FIG. 01 / <span className="font-serif-accent italic text-xs normal-case text-[#FFF7ED]">{profile.fullName}</span>
                </p>
              </div>
            </div>

            <div className="col-span-6 space-y-4">
              <p className="font-mono-tabular text-[10.5px] uppercase tracking-[0.2em] text-[#FBBF24]">
                01 / {aboutT.aboutMeKicker}
              </p>
              <h3 className="font-serif-accent text-3xl font-bold text-[#FFF7ED]">{profile.fullName}</h3>
              <p className="text-[13.5px] leading-[1.82] text-[#FFF7ED]/82">{aboutT.bio1}</p>
              <p className="text-[13.5px] leading-[1.82] text-[#FFF7ED]/82">{aboutT.bio2}</p>

              <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#F59E0B]/25 pt-4 text-[12.5px]">
                <div>
                  <dt className="font-mono-tabular text-[9.5px] uppercase tracking-[0.18em] text-[#FBBF24]">{aboutT.mssv}</dt>
                  <dd className="mt-0.5 font-mono-tabular font-semibold text-[#FFF7ED]">{profile.studentId}</dd>
                </div>
                <div>
                  <dt className="font-mono-tabular text-[9.5px] uppercase tracking-[0.18em] text-[#FBBF24]">{aboutT.majorLabel}</dt>
                  <dd className="mt-0.5 font-medium text-[#FFF7ED]">{aboutT.majorValue}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-mono-tabular text-[9.5px] uppercase tracking-[0.18em] text-[#FBBF24]">{aboutT.schoolLabel}</dt>
                  <dd className="mt-0.5 font-medium text-[#FFF7ED]">{aboutT.schoolValue}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-mono-tabular text-[9.5px] uppercase tracking-[0.18em] text-[#FBBF24]">{aboutT.courseLabel}</dt>
                  <dd className="mt-0.5 font-medium text-[#FFF7ED]">{aboutT.courseValue}</dd>
                </div>
              </dl>
            </div>

            <div className="col-span-3 space-y-4">
              <div className="rounded-xl border border-[#F59E0B]/30 bg-[#1B100A] p-5">
                <p className="font-mono-tabular text-[9.5px] uppercase tracking-[0.2em] text-[#FBBF24]">
                  {aboutT.factsLabel}
                </p>
                <ul className="mt-3.5 space-y-3 text-xs">
                  <li>
                    <span className="block font-mono-tabular text-[9px] uppercase tracking-wider text-[#FFF7ED]/50">{aboutT.fact1Label}</span>
                    <span className="font-medium text-[#FFF7ED]">{aboutT.fact1Val}</span>
                  </li>
                  <li>
                    <span className="block font-mono-tabular text-[9px] uppercase tracking-wider text-[#FFF7ED]/50">{aboutT.fact2Label}</span>
                    <span className="font-medium text-[#FFF7ED]">{aboutT.fact2Val}</span>
                  </li>
                  <li>
                    <span className="block font-mono-tabular text-[9px] uppercase tracking-wider text-[#FFF7ED]/50">{aboutT.fact3Label}</span>
                    <span className="font-medium text-[#FFF7ED]">{aboutT.fact3Val}</span>
                  </li>
                </ul>
              </div>
              <div className="rounded-xl border border-[#E11D2E]/35 bg-[#1B0C0B] p-5">
                <p className="font-serif-accent text-sm italic leading-relaxed text-[#FDE68A]">
                  “{profile.stickyNoteQuote}”
                </p>
              </div>
            </div>
          </div>

          {/* All 4 Closer Look Cards expanded */}
          <div className="mt-8 border-t border-[#F59E0B]/22 pt-6">
            <p className="font-mono-tabular text-[10px] uppercase tracking-[0.22em] text-[#FBBF24]">
              {aboutT.closerHeading1} {aboutT.closerHeading2} (01 – 04)
            </p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              {tabs.map((tab) => {
                const tr = lang === 'en' ? CLOSER_LOOK_EN[tab.id] : null;
                return (
                  <article
                    key={tab.id}
                    className="rounded-xl border border-[#F59E0B]/25 bg-[#180E0A] p-4"
                  >
                    <p className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#FBBF24]">
                      {tab.index} / {tr ? tr.label : tab.label}
                    </p>
                    <h4 className="mt-1 font-serif-accent text-lg font-bold leading-snug text-[#FFF7ED]">
                      {tr ? tr.title : tab.title}
                    </h4>
                    <p className="mt-1.5 text-[12px] leading-[1.68] text-[#FFF7ED]/78">
                      {tr ? tr.body : tab.body}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SLIDE 3: VOL. 02 · OVERVIEW OF ALL 7 ASSIGNMENTS */}
      <section
        data-capture-page="true"
        data-capture-label={lang === 'vi' ? 'Tổng quan 7 bài tập' : '7 Assignments Overview'}
        className={slideBase}
      >
        <div className={sheetBase}>
          <div className="flex items-center justify-between gap-4 border-b border-[#F59E0B]/22 pb-3 font-mono-tabular text-[10.5px] uppercase tracking-[0.18em] text-[#FFF7ED]/65">
            <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
              {UI_TEXT[lang].projects.kicker}
            </span>
            <span className="whitespace-nowrap shrink-0 text-[#FDE68A]">VOL. 02 / 04 · 7 / 7</span>
          </div>

          <h2 className="mt-6 whitespace-nowrap font-serif-accent text-5xl font-bold leading-[1.15] tracking-tight text-[#FFF7ED]">
            {UI_TEXT[lang].projects.heading1}{' '}
            <span className="italic text-[#F59E0B]">{UI_TEXT[lang].projects.heading2}</span>
          </h2>

          <div className="mt-7 grid grid-cols-2 gap-4">
            {projects.map((project) => {
              const meta = WEEK_META.find((m) => m.id === project.id);
              const title = lang === 'en' && meta ? meta.enTitle : project.title;
              const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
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
                  className="flex items-start gap-4 rounded-xl border border-[#F59E0B]/25 bg-[#170D0A] p-3.5"
                >
                  <MiniPosterBadge
                    word={project.posterWord}
                    index={project.index}
                    accentHex={project.accentHex}
                    size="sm"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="whitespace-nowrap font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#FBBF24]">
                          {UI_TEXT[lang].roadmap.weekLabel} {project.index} · {category}
                        </span>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                      </div>
                      <h3 className="mt-1 font-serif-accent text-[15.5px] font-bold leading-snug text-[#FFF7ED]">
                        {title}
                      </h3>
                      <p className="mt-1 text-[11px] leading-[1.52] text-[#FFF7ED]/72">
                        {project.subtitle}
                      </p>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono-tabular text-[9px] uppercase tracking-wider text-[#FDE68A]/90">
                      {imgCount > 0 && (
                        <span className="whitespace-nowrap rounded border border-[#F59E0B]/35 bg-[#0D0705] px-2 py-0.5">
                          {imgCount} ảnh
                        </span>
                      )}
                      {tableCount > 0 && (
                        <span className="whitespace-nowrap rounded border border-[#E11D2E]/40 bg-[#0D0705] px-2 py-0.5">
                          {tableCount} bảng
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* WEEKLY FULL REPORTS + EVERY EVIDENCE PAGE (IMAGES, TABLES, TEXT) */}
      {projects.map((project) => {
        const meta = WEEK_META.find((m) => m.id === project.id);
        const title = lang === 'en' && meta ? meta.enTitle : project.title;
        const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
        const task = lang === 'en' && meta ? meta.enTask : project.taskDescription;
        const steps = lang === 'en' && meta ? meta.enSteps : project.readingSteps;
        const result = lang === 'en' && meta ? meta.enResult : project.resultNote;
        const obstacle = lang === 'en' && meta ? meta.enObstacle : project.obstacleNote;
        const handling = lang === 'en' && meta ? meta.enHandling : project.handlingNote;

        return (
          <div key={project.id}>
            {/* WEEK OVERVIEW SLIDE */}
            <section
              data-capture-page="true"
              data-capture-label={`${UI_TEXT[lang].roadmap.weekLabel} ${project.index} · ${category}`}
              className={slideBase}
            >
              <div className={sheetBase}>
                <div className="flex items-start justify-between gap-6 border-b border-[#F59E0B]/25 pb-5">
                  <div className="flex-1 min-w-0">
                    <p className="whitespace-nowrap font-mono-tabular text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#FBBF24]">
                      {UI_TEXT[lang].roadmap.weekLabel} {project.index} / 07 · {category}
                    </p>
                    <h2 className="mt-2 font-serif-accent text-4xl font-bold leading-[1.18] text-[#FFF7ED]">
                      {title}
                    </h2>
                    <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#FFF7ED]/78">
                      {project.subtitle}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="whitespace-nowrap rounded border border-[#F59E0B]/30 bg-[#1B100A] px-2.5 py-0.5 font-mono-tabular text-[9.5px] uppercase tracking-wider text-[#FDE68A]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <MiniPosterBadge
                      word={project.posterWord}
                      index={project.index}
                      accentHex={project.accentHex}
                      size="md"
                    />
                  </div>
                </div>

                {/* Objective & Question */}
                <div className="mt-5 rounded-xl border border-[#F59E0B]/25 bg-[#170D0A] p-5">
                  <p className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#FBBF24]">
                    {UI_TEXT[lang].detail.taskLabel}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-[1.72] text-[#FFF7ED]/88">{task}</p>
                  {project.questionHeadline && (
                    <p className="mt-3 border-l-2 border-[#E11D2E] pl-3 font-serif-accent text-sm italic text-[#FDE68A]">
                      “{project.questionHeadline}”
                    </p>
                  )}
                </div>

                {/* Result / Obstacle / Handling */}
                <div className="mt-4 grid grid-cols-3 gap-4">
                  <div className="rounded-xl border border-[#F59E0B]/25 bg-[#160E0A] p-4">
                    <p className="font-mono-tabular text-[9px] font-bold uppercase tracking-[0.16em] text-[#FBBF24]">
                      {UI_TEXT[lang].detail.resultLabel}
                    </p>
                    <p className="mt-1.5 text-[12px] leading-[1.65] text-[#FFF7ED]/82">{result}</p>
                  </div>
                  <div className="rounded-xl border border-[#E11D2E]/30 bg-[#190B0B] p-4">
                    <p className="font-mono-tabular text-[9px] font-bold uppercase tracking-[0.16em] text-[#FCA5A5]">
                      {UI_TEXT[lang].detail.obstacleLabel}
                    </p>
                    <p className="mt-1.5 text-[12px] leading-[1.65] text-[#FFF7ED]/82">{obstacle}</p>
                  </div>
                  <div className="rounded-xl border border-[#FDE68A]/25 bg-[#150E0B] p-4">
                    <p className="font-mono-tabular text-[9px] font-bold uppercase tracking-[0.16em] text-[#FDE68A]">
                      {UI_TEXT[lang].detail.handlingLabel}
                    </p>
                    <p className="mt-1.5 text-[12px] leading-[1.65] text-[#FFF7ED]/82">{handling}</p>
                  </div>
                </div>

                {/* Reading / Workflow Steps */}
                <div className="mt-5">
                  <p className="font-mono-tabular text-[10px] font-bold uppercase tracking-[0.2em] text-[#FBBF24]">
                    {UI_TEXT[lang].detail.stepsLabel}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-3">
                    {steps.map((step) => (
                      <div
                        key={step.num}
                        className="flex items-start gap-3 rounded-lg border border-[#F59E0B]/20 bg-[#140B08] px-4 py-3"
                      >
                        <span className="shrink-0 font-mono-tabular text-xs font-bold text-[#F59E0B]">
                          {step.num}
                        </span>
                        <div>
                          <p className="text-[12.5px] font-bold text-[#FFF7ED]">{step.label}</p>
                          <p className="mt-0.5 text-[11.5px] leading-[1.58] text-[#FFF7ED]/75">
                            {step.detail}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {project.transferBody && (
                  <div className="mt-4 rounded-xl border border-[#F59E0B]/20 bg-[#1A1009] px-5 py-3">
                    <span className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#FBBF24]">
                      {project.transferLabel}:{' '}
                    </span>
                    <span className="text-[12px] text-[#FFF7ED]/82">{project.transferBody}</span>
                  </div>
                )}
              </div>
            </section>

            {/* ALL EVIDENCE PAGES — CRISP WHITE DOC SHEET INSIDE DARK OBSIDIAN FRAME */}
            {project.evidencePages.map((ep) => {
              const chunks = chunkEvidencePage(ep);
              if (chunks.length === 0) {
                return (
                  <section
                    key={`${project.id}-ep-${ep.pageNumber}`}
                    data-capture-page="true"
                    data-capture-label={`Tuần ${project.index} · Minh chứng tr.${ep.pageNumber}`}
                    className={slideBase}
                  >
                    <div className="overflow-hidden rounded-2xl border border-[#F59E0B]/28 bg-[#120A07]">
                      <div className="flex items-center justify-between border-b border-[#F59E0B]/22 bg-[#1A0F0B] px-6 py-3 font-mono-tabular text-[10.5px] text-[#FDE68A]">
                        <span>
                          TUẦN {project.index} · {project.evidenceDocLabel || title}
                        </span>
                        <span>MINH CHỨNG · TR. {ep.pageNumber}</span>
                      </div>
                      <div className="bg-[#1B1210] p-6">
                        <article className="rounded-md bg-white p-7 text-[#0B0F17]">
                          <h3 className="font-serif-accent text-xl font-bold text-[#1C100D]">
                            {ep.heading}
                          </h3>
                          <div className="mt-3 space-y-2 text-[12.5px] leading-[1.72]">
                            {ep.lines.map((line, i) => (
                              <p key={i} className="whitespace-pre-wrap">{line}</p>
                            ))}
                          </div>
                          {ep.note && (
                            <p className="mt-4 border-t border-[#1C100D]/15 pt-3 text-[11px] italic text-[#78350F]">
                              {ep.note}
                            </p>
                          )}
                        </article>
                      </div>
                    </div>
                  </section>
                );
              }

              return chunks.map((items, cIdx) => (
                <section
                  key={`${project.id}-ep-${ep.pageNumber}-c${cIdx}`}
                  data-capture-page="true"
                  data-capture-label={`Tuần ${project.index} · Minh chứng tr.${ep.pageNumber}${chunks.length > 1 ? ` (${cIdx + 1}/${chunks.length})` : ''}`}
                  className={slideBase}
                >
                  <div className="overflow-hidden rounded-2xl border border-[#F59E0B]/28 bg-[#120A07]">
                    <div className="flex items-center justify-between gap-4 border-b border-[#F59E0B]/22 bg-[#1A0F0B] px-6 py-3 font-mono-tabular text-[10.5px] text-[#FDE68A]">
                      <span className="truncate pr-4">
                        TUẦN {project.index} · {ep.heading || project.evidenceDocLabel || title}
                      </span>
                      <span className="whitespace-nowrap shrink-0">
                        TR. {ep.pageNumber}
                        {chunks.length > 1 ? ` · PHẦN ${cIdx + 1}/${chunks.length}` : ''}
                      </span>
                    </div>

                    <div className="bg-[#1B1210] p-6">
                      <article className="rounded-md bg-white px-7 py-6 text-[#0B0F17]">
                        {cIdx === 0 && ep.heading && (
                          <h3 className="mb-3 border-b border-[#B45309]/30 pb-2 font-serif-accent text-xl font-bold text-[#1C100D]">
                            {ep.heading}
                          </h3>
                        )}

                        <div className="space-y-2.5 text-[12px] leading-[1.66]">
                          {items.map((item, iIdx) => (
                            <div key={iIdx}>
                              {item.text && (
                                <p
                                  className={`whitespace-pre-wrap ${
                                    item.bold ? 'font-bold text-[#1C100D]' : 'text-[#0B0F17]/90'
                                  }`}
                                >
                                  {item.text}
                                </p>
                              )}
                              {item.subLines && item.subLines.length > 0 && (
                                <ul className="mt-1 space-y-1 pl-4 text-[11.5px] text-[#0B0F17]/82 list-disc">
                                  {item.subLines.map((sub, sIdx) => (
                                    <li key={sIdx} className="whitespace-pre-wrap">{sub}</li>
                                  ))}
                                </ul>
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

                        {cIdx === chunks.length - 1 && ep.note && (
                          <p className="mt-4 border-t border-[#1C100D]/15 pt-2.5 text-[10.5px] italic text-[#78350F]">
                            {ep.note}
                          </p>
                        )}
                      </article>
                    </div>
                  </div>
                </section>
              ));
            })}
          </div>
        );
      })}

      {/* CONCLUSION, GRATITUDE LETTER & QR */}
      <section
        data-capture-page="true"
        data-capture-label={lang === 'vi' ? 'Kết luận & Thư tri ân' : 'Conclusion & Gratitude'}
        className={slideBase}
      >
        <div className={sheetBase}>
          <div className="flex items-center justify-between gap-4 border-b border-[#F59E0B]/22 pb-3 font-mono-tabular text-[10.5px] uppercase tracking-[0.18em] text-[#FFF7ED]/65">
            <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
              {concT.kicker}
            </span>
            <span className="whitespace-nowrap shrink-0 text-[#FDE68A]">VOL. 03 / 04</span>
          </div>

          <div className="mt-6 flex items-baseline justify-between gap-4">
            <h2 className="whitespace-nowrap font-serif-accent text-4xl font-bold leading-[1.18] text-[#FFF7ED]">
              {concT.heading1}{' '}
              <span className="italic text-[#F59E0B]">{concT.heading2}</span>
            </h2>
            <span className="whitespace-nowrap shrink-0 font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#FDE68A]/75">
              {concT.noteTag}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3.5">
            {cards.map((card) => {
              const tr = lang === 'en' ? CONCLUSION_EN[card.index] : null;
              return (
                <article
                  key={card.id}
                  className="rounded-xl border border-[#F59E0B]/25 bg-[#170D0A] p-4"
                >
                  <p className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#FBBF24]">
                    {card.index} / {tr ? tr.kicker : card.kicker}
                  </p>
                  <h3 className="mt-1 font-serif-accent text-lg font-bold leading-snug text-[#FFF7ED]">
                    {tr ? tr.title : card.title}
                  </h3>
                  <p className="mt-1.5 text-[11.5px] leading-[1.65] text-[#FFF7ED]/78">
                    {tr ? tr.body : card.body}
                  </p>
                </article>
              );
            })}
          </div>

          <blockquote className="mt-5 rounded-xl border border-[#F59E0B]/30 bg-[#1A0F0A] px-6 py-4 font-serif-accent text-lg italic leading-relaxed text-[#FDE68A]">
            “{concT.plateQuote}”
          </blockquote>

          {/* Gratitude Letter */}
          <article className="mt-5 rounded-xl border border-[#F59E0B]/35 bg-[#140D09] p-6">
            <div className="flex items-center justify-between border-b border-[#F59E0B]/20 pb-2.5">
              <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FBBF24]">
                {UI_TEXT[lang].gratitude.kicker}
              </span>
              <span className="font-mono-tabular text-[10px] text-[#FDE68A]/70">2026</span>
            </div>
            <h3 className="mt-3 font-serif-accent text-2xl font-bold text-[#FFF7ED]">
              {UI_TEXT[lang].gratitude.title}
            </h3>
            <div className="mt-2.5 space-y-2.5 text-[12.5px] leading-[1.78] text-[#FFF7ED]/82">
              <p>{UI_TEXT[lang].gratitude.para1}</p>
              <p>{UI_TEXT[lang].gratitude.para2}</p>
            </div>
            <div className="mt-4 flex flex-col items-end border-t border-[#F59E0B]/15 pt-3">
              <StaticGoldSignature className="h-12 w-auto" />
              <p className="mt-1 font-mono-tabular text-[10px] tracking-[0.14em] text-[#FDE68A]/85">
                {UI_TEXT[lang].gratitude.signOff}
              </p>
            </div>
          </article>

          {/* Contact + QR */}
          <div className="mt-5 flex items-center justify-between rounded-xl border border-[#F59E0B]/25 bg-[#170D0A] px-6 py-4">
            <div>
              <p className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#FBBF24]">
                {concT.contactKicker}
              </p>
              <p className="mt-0.5 font-serif-accent text-xl font-bold text-[#FFF7ED]">
                {profile.fullName}
              </p>
              <p className="mt-1 flex items-center gap-1.5 font-mono-tabular text-xs text-[#FFF7ED]/80">
                <Mail className="h-3.5 w-3.5 text-[#F59E0B]" />
                {CONTACT_EMAIL}
              </p>
              <p className="mt-0.5 font-mono-tabular text-[11px] text-[#FDE68A]">{PORTFOLIO_URL}</p>
            </div>
            <div className="rounded-lg border border-[#F59E0B]/35 bg-white p-2">
              <QRCodeSVG value={PORTFOLIO_URL} size={78} bgColor="#FFFFFF" fgColor="#1C100D" level="M" />
            </div>
          </div>
        </div>
      </section>

      {/* VOL. 04 · 7 ORIGINAL PDFs DIRECTORY */}
      <section
        data-capture-page="true"
        data-capture-label={lang === 'vi' ? 'Tệp bài tập (7 PDF gốc)' : 'Original 7 PDFs'}
        className={slideBase}
      >
        <div className={sheetBase}>
          <div className="flex items-center justify-between gap-4 border-b border-[#F59E0B]/22 pb-3 font-mono-tabular text-[10.5px] uppercase tracking-[0.18em] text-[#FFF7ED]/65">
            <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
              {filesT.kicker}
            </span>
            <span className="whitespace-nowrap shrink-0 text-[#FDE68A]">VOL. 04 / 04 · 7 PDF</span>
          </div>

          <h2 className="mt-6 whitespace-nowrap font-serif-accent text-4xl font-bold leading-[1.18] text-[#FFF7ED]">
            {filesT.heading1} <span className="italic text-[#F59E0B]">{filesT.heading2}</span>
          </h2>
          <p className="mt-2 text-sm text-[#FFF7ED]/72">
            {lang === 'vi'
              ? 'Danh mục đầy đủ 7 tệp PDF minh chứng gốc (Tuần 1 – Tuần 7) đi kèm hồ sơ năng lực số.'
              : 'Complete archive directory of all 7 original PDF assignment files (Weeks 1 – 7).'}
          </p>

          <div className="mt-6 space-y-3">
            {projects.map((project) => {
              const meta = WEEK_META.find((m) => m.id === project.id);
              const title = lang === 'en' && meta ? meta.enTitle : project.title;
              const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
              const fileName =
                project.evidencePdfName ||
                `Bài tập tuần ${Number(project.index)} - ${profile.fullName}.pdf`;
              const pageCount = PDF_PAGE_COUNTS[project.id];

              return (
                <div
                  key={project.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#F59E0B]/22 bg-[#170D0A] px-5 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E11D2E]/45 bg-[#991B1B] font-mono-tabular text-[10px] font-bold text-[#FFF7ED]">
                      PDF
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-bold text-[#FFF7ED]">{fileName}</p>
                      <p className="mt-0.5 text-[11.5px] text-[#FFF7ED]/72">
                        {filesT.week} {Number(project.index)} · {category} · {title}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono-tabular text-xs font-semibold text-[#FDE68A]">
                    <FileText className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                    <span className="whitespace-nowrap">
                      {pageCount ? `${pageCount} ${filesT.pages}` : 'PDF'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#F59E0B]/22 pt-4 font-mono-tabular text-[10.5px] text-[#FFF7ED]/65">
            <span className="whitespace-nowrap shrink-0">
              {profile.fullName} · MSSV {profile.studentId} · ULIS-VNU
            </span>
            <span className="whitespace-nowrap shrink-0 text-[#FDE68A]">{PORTFOLIO_URL}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
