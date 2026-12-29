import { useState } from 'react';
import { CheckCircle2, FileText, ImageOff, Mail } from 'lucide-react';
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
import type { CloserLookTab, ConclusionCard, EvidenceImage, ZineProfile, ZineProject } from '../../types/zine';
import { safeAssetUrl } from '../../utils/zipDownload';
import { PDF_PAGE_COUNTS } from './FilesView';
import { GratitudeLetter } from './GratitudeLetter';
import { SignatureSvg } from './SignatureSvg';

interface PortfolioPrintViewProps {
  lang: Lang;
  profile: ZineProfile;
  tabs: CloserLookTab[];
  projects: ZineProject[];
  cards: ConclusionCard[];
}

interface PrintImageProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Eager, print-safe image with darkroom placeholder fallback so broken URLs
 * never render empty frames or broken browser icons in exported PDFs.
 */
function PrintImage({ src, alt, className = '' }: PrintImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex min-h-[36mm] w-full flex-col items-center justify-center gap-1.5 rounded border border-[#B45309]/40 bg-[#FAF2E7] px-3 py-5 text-center text-[#78350F]"
      >
        <ImageOff className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
        <p className="font-mono-tabular text-[9px] font-semibold uppercase tracking-wider">
          {alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={safeAssetUrl(src)}
      alt={alt}
      loading="eager"
      decoding="sync"
      referrerPolicy="no-referrer"
      onError={() => {
        console.warn('[PDF Audit] Failed image in print view:', src);
        setFailed(true);
      }}
      className={className}
    />
  );
}

function collectProjectEvidenceImages(project: ZineProject): EvidenceImage[] {
  const collected: EvidenceImage[] = [];
  const seen = new Set<string>();
  for (const page of project.evidencePages) {
    for (const item of page.items ?? []) {
      for (const img of item.images ?? []) {
        if (img.src && !seen.has(img.src)) {
          seen.add(img.src);
          collected.push(img);
        }
      }
    }
  }
  return collected;
}

/**
 * Clean A4 document rendered exclusively when printing the portfolio PDF
 * (activated via html[data-print-mode="portfolio"] inside @media print).
 *
 * Editions:
 * - compact: Cover -> 7 Weekly Summaries -> Conclusion -> Gratitude Letter (with signature)
 * - full:    Cover -> About (01-04) -> Full 7 Weeks + Evidence Images -> Conclusion -> Gratitude Letter -> 7 Original PDFs Directory
 */
export function PortfolioPrintView({
  lang,
  profile,
  tabs,
  projects,
  cards,
}: PortfolioPrintViewProps) {
  const aboutT = UI_TEXT[lang].about;

  return (
    <div id="portfolio-print-doc" className="portfolio-print-only text-[#1C100D]">
      {/* PAGE 1: COVER PAGE (clamped safely to printable A4 height so it never overflows onto a blank page) */}
      <section className="print-chapter-first box-border flex min-h-[246mm] max-h-[266mm] flex-col justify-between rounded-sm border border-[#1C100D]/22 bg-[#FFFAF4] p-10">
        <div className="flex items-center justify-between border-b border-[#B45309]/40 pb-4 font-mono-tabular text-[10px] uppercase tracking-[0.22em] text-[#78350F]">
          <span>{UI_TEXT[lang].cover.topLeft}</span>
          <span>{UI_TEXT[lang].cover.topRight}</span>
        </div>

        <div className="my-auto py-12 text-center">
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.26em] text-[#B45309]">
            {UI_TEXT[lang].cover.subtitleLine1} {UI_TEXT[lang].cover.subtitleLine2}
          </p>
          <h1 className="sr-only">Portfolio</h1>
          <img
            src="/assets/portfolio-script-demo.png"
            alt="Portfolio"
            loading="eager"
            decoding="sync"
            className="mx-auto mt-5 block h-auto w-[138mm] max-w-full object-contain"
            style={{
              filter: 'brightness(0.24) sepia(0.85) saturate(2.1) contrast(1.4)',
            }}
          />
          <div className="mx-auto mt-6 h-[2px] w-24 bg-[#B45309]" />
          <p className="mt-6 font-serif-accent text-2xl italic text-[#78350F]">
            {profile.fullName}
          </p>
          <div className="mt-2 flex justify-center">
            <SignatureSvg
              variant="ink"
              immediate
              effectsEnabled={false}
              showReplay={false}
              svgClassName="h-10 w-auto opacity-100"
            />
          </div>
          <p className="mt-3 font-mono-tabular text-xs uppercase tracking-[0.2em] text-[#1C100D]/80">
            MSSV {profile.studentId} · {aboutT.majorValue}
          </p>
          <p className="mt-1 text-xs text-[#1C100D]/70">{aboutT.schoolValue}</p>
        </div>

        <div className="flex items-center justify-between border-t border-[#B45309]/40 pt-5">
          <div className="flex items-center gap-4">
            <PrintImage
              src={profile.photoUrl}
              alt={profile.fullName}
              className="print-cover-avatar h-16 w-16 rounded-full border border-[#B45309]/50 object-cover"
            />
            <div className="text-xs leading-relaxed">
              <p className="font-bold text-[#1C100D]">{profile.fullName}</p>
              <p className="text-[#1C100D]/75">{CONTACT_EMAIL}</p>
              <p className="font-mono-tabular text-[10px] text-[#78350F]">{PORTFOLIO_URL}</p>
            </div>
          </div>

          <div className="border border-[#1C100D]/20 bg-white p-2">
            <QRCodeSVG value={PORTFOLIO_URL} size={68} bgColor="#FFFFFF" fgColor="#1C100D" level="M" />
          </div>
        </div>
      </section>

      {/* CHAPTER 1: ABOUT (FULL EDITION ONLY — ALL 4 SUBSECTIONS 01-04 EXPANDED) */}
      <section className="print-chapter print-full-only py-4">
        <div className="print-card flex items-baseline justify-between border-b-2 border-[#B45309] pb-2.5">
          <h2 className="font-serif-accent text-3xl font-bold leading-tight text-[#1C100D]">
            01. {aboutT.heading1} {aboutT.heading2}
          </h2>
          <span className="font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#78350F]">
            {profile.studentId} · ULIS-VNU
          </span>
        </div>

        <div className="mt-6 grid grid-cols-12 gap-6">
          <div className="col-span-3">
            <PrintImage
              src={profile.photoUrl}
              alt={`FIG. 01 / ${profile.fullName}`}
              className="print-about-portrait w-full rounded border border-[#1C100D]/20 object-cover"
            />
            <p className="mt-2 text-center font-mono-tabular text-[9.5px] uppercase tracking-wider text-[#78350F]">
              FIG. 01 / {profile.fullName}
            </p>
          </div>
          <div className="col-span-9 space-y-3 text-[12px] leading-relaxed text-[#1C100D]/90">
            <p>{aboutT.bio1}</p>
            <p>{aboutT.bio2}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#1C100D]/15 pt-4 text-[11px]">
              <div>
                <dt className="font-mono-tabular text-[9px] uppercase tracking-wider text-[#B45309]">
                  {aboutT.mssv}
                </dt>
                <dd className="font-semibold">{profile.studentId}</dd>
              </div>
              <div>
                <dt className="font-mono-tabular text-[9px] uppercase tracking-wider text-[#B45309]">
                  {aboutT.majorLabel}
                </dt>
                <dd className="font-semibold">{aboutT.majorValue}</dd>
              </div>
              <div>
                <dt className="font-mono-tabular text-[9px] uppercase tracking-wider text-[#B45309]">
                  {aboutT.schoolLabel}
                </dt>
                <dd className="font-semibold">{aboutT.schoolValue}</dd>
              </div>
              <div>
                <dt className="font-mono-tabular text-[9px] uppercase tracking-wider text-[#B45309]">
                  {aboutT.courseLabel}
                </dt>
                <dd className="font-semibold">{aboutT.courseValue}</dd>
              </div>
            </dl>
          </div>
        </div>

        <h3 className="mt-8 border-b border-[#1C100D]/20 pb-2 font-serif-accent text-xl font-bold leading-tight text-[#1C100D]">
          {aboutT.closerHeading1} {aboutT.closerHeading2} (01 - 04)
        </h3>
        <div className="mt-4 grid grid-cols-2 gap-4">
          {tabs.map((tab) => {
            const tr = lang === 'en' ? CLOSER_LOOK_EN[tab.id] : null;
            return (
              <article key={tab.id} className="print-card rounded border border-[#1C100D]/20 bg-[#FFFAF4] p-4">
                <p className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
                  {tab.index} / {tr ? tr.label : tab.label}
                </p>
                <h4 className="mt-1 font-serif-accent text-base font-bold leading-snug text-[#1C100D]">
                  {tr ? tr.title : tab.title}
                </h4>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#1C100D]/85">
                  {tr ? tr.body : tab.body}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* CHAPTER 2 (COMPACT): CONCISE 7 WEEKLY SUMMARIES */}
      <section className="print-chapter print-compact-only py-4">
        <div className="print-card flex items-baseline justify-between border-b-2 border-[#B45309] pb-2.5">
          <h2 className="font-serif-accent text-3xl font-bold leading-tight text-[#1C100D]">
            01. {lang === 'vi' ? 'Tổng hợp 7 bài tập thực hành' : 'Summary of All 7 Assignments'}
          </h2>
          <span className="font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#78350F]">
            7 / 7 {UI_TEXT[lang].roadmap.doneLabel}
          </span>
        </div>

        <div className="print-flow mt-3 space-y-2.5">
          {projects.map((project) => {
            const meta = WEEK_META.find((m) => m.id === project.id);
            const title = lang === 'en' && meta ? meta.enTitle : project.title;
            const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
            const task = lang === 'en' && meta ? meta.enTask : project.taskDescription;
            const result = lang === 'en' && meta ? meta.enResult : project.resultNote;
            const obstacle = lang === 'en' && meta ? meta.enObstacle : project.obstacleNote;
            const handling = lang === 'en' && meta ? meta.enHandling : project.handlingNote;

            return (
              <article
                key={project.id}
                className="print-card rounded border border-[#1C100D]/22 bg-white px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between border-b border-[#1C100D]/12 pb-1">
                  <div>
                    <span className="font-mono-tabular text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
                      {UI_TEXT[lang].roadmap.weekLabel} {project.index} · {category}
                    </span>
                    <h3 className="mt-0.5 font-serif-accent text-[13.5px] font-bold leading-snug text-[#1C100D]">
                      {title}
                    </h3>
                  </div>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                </div>

                <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[9.5px] leading-[1.42]">
                  <div>
                    <p className="font-mono-tabular text-[8px] font-bold uppercase tracking-wider text-[#78350F]">
                      {UI_TEXT[lang].detail.taskLabel}
                    </p>
                    <p className="mt-0.5 text-[#1C100D]/85">{task}</p>
                  </div>
                  <div>
                    <p className="font-mono-tabular text-[8px] font-bold uppercase tracking-wider text-[#78350F]">
                      {UI_TEXT[lang].detail.resultLabel}
                    </p>
                    <p className="mt-0.5 text-[#1C100D]/85">{result}</p>
                  </div>
                  <div>
                    <p className="font-mono-tabular text-[8px] font-bold uppercase tracking-wider text-[#991B1B]">
                      {UI_TEXT[lang].detail.obstacleLabel}
                    </p>
                    <p className="mt-0.5 text-[#1C100D]/85">{obstacle}</p>
                  </div>
                  <div>
                    <p className="font-mono-tabular text-[8px] font-bold uppercase tracking-wider text-[#1C100D]">
                      {UI_TEXT[lang].detail.handlingLabel}
                    </p>
                    <p className="mt-0.5 text-[#1C100D]/85">{handling}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* CHAPTER 2 (FULL): ALL 7 WEEKLY ASSIGNMENTS WITH WORKFLOW STEPS & EVIDENCE IMAGES */}
      <div className="print-full-only">
        {projects.map((project, idx) => {
          const meta = WEEK_META.find((m) => m.id === project.id);
          const title = lang === 'en' && meta ? meta.enTitle : project.title;
          const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
          const task = lang === 'en' && meta ? meta.enTask : project.taskDescription;
          const steps = lang === 'en' && meta ? meta.enSteps : project.readingSteps;
          const result = lang === 'en' && meta ? meta.enResult : project.resultNote;
          const obstacle = lang === 'en' && meta ? meta.enObstacle : project.obstacleNote;
          const handling = lang === 'en' && meta ? meta.enHandling : project.handlingNote;
          const evidenceImages = collectProjectEvidenceImages(project);

          return (
            <section key={project.id} className="print-chapter py-4">
              {/* Compact chapter header */}
              <div className="print-card flex items-baseline justify-between border-b-2 border-[#B45309] pb-2.5">
                <div>
                  <p className="font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#B45309]">
                    02.{idx + 1} · {UI_TEXT[lang].roadmap.weekLabel} {project.index} · {category}
                  </p>
                  <h2 className="mt-1 font-serif-accent text-2xl font-bold leading-snug text-[#1C100D]">
                    {title}
                  </h2>
                </div>
                <span className="shrink-0 pl-4 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em] text-[#78350F]">
                  {UI_TEXT[lang].roadmap.doneLabel}
                </span>
              </div>

              {/* Objective & Summary Grid (atomic small card) */}
              <div className="print-card mt-4 rounded border border-[#1C100D]/20 bg-[#FFFAF4] p-4">
                <p className="font-mono-tabular text-[9px] font-bold uppercase tracking-wider text-[#B45309]">
                  {UI_TEXT[lang].detail.taskLabel}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#1C100D]/88">{task}</p>

                <div className="mt-3 grid grid-cols-3 gap-3 border-t border-[#1C100D]/12 pt-3 text-[10px] leading-relaxed">
                  <div>
                    <p className="font-mono-tabular text-[8.5px] font-bold uppercase tracking-wider text-[#78350F]">
                      {UI_TEXT[lang].detail.resultLabel}
                    </p>
                    <p className="mt-0.5 text-[#1C100D]/85">{result}</p>
                  </div>
                  <div>
                    <p className="font-mono-tabular text-[8.5px] font-bold uppercase tracking-wider text-[#991B1B]">
                      {UI_TEXT[lang].detail.obstacleLabel}
                    </p>
                    <p className="mt-0.5 text-[#1C100D]/85">{obstacle}</p>
                  </div>
                  <div>
                    <p className="font-mono-tabular text-[8.5px] font-bold uppercase tracking-wider text-[#1C100D]">
                      {UI_TEXT[lang].detail.handlingLabel}
                    </p>
                    <p className="mt-0.5 text-[#1C100D]/85">{handling}</p>
                  </div>
                </div>
              </div>

              {/* Workflow Steps */}
              <div className="print-flow mt-4">
                <h3 className="print-keep-with-next mb-2 font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#78350F]">
                  {UI_TEXT[lang].detail.stepsLabel}
                </h3>
                <div className="space-y-2">
                  {steps.map((step) => (
                    <div
                      key={step.num}
                      className="print-card flex items-start gap-3 rounded border border-[#1C100D]/15 bg-white px-3.5 py-2.5"
                    >
                      <span className="shrink-0 font-mono-tabular text-[10px] font-bold text-[#B45309]">
                        {step.num}
                      </span>
                      <div className="text-[10.5px] leading-relaxed">
                        <p className="font-bold text-[#1C100D]">{step.label}</p>
                        <p className="mt-0.5 text-[#1C100D]/82">{step.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Evidence Images (each figure+caption is an atomic print-card — never wrapping the whole week) */}
              {evidenceImages.length > 0 && (
                <div className="print-flow mt-5">
                  <div className="print-card">
                    <h3 className="print-keep-with-next mb-2.5 font-mono-tabular text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#78350F]">
                      {UI_TEXT[lang].detail.evidenceLabel} ({evidenceImages.length})
                    </h3>
                    <figure className="mb-3 rounded border border-[#1C100D]/18 bg-white p-2.5">
                      <PrintImage
                        src={evidenceImages[0].src}
                        alt={evidenceImages[0].caption || `${title} — 1`}
                        className="print-evidence-img mx-auto block max-w-full rounded-sm"
                      />
                      {evidenceImages[0].caption && (
                        <figcaption className="mt-1.5 text-center font-mono-tabular text-[9px] leading-snug text-[#78350F]">
                          {evidenceImages[0].caption}
                        </figcaption>
                      )}
                    </figure>
                  </div>
                  <div className="print-flow space-y-3">
                    {evidenceImages.slice(1).map((img, i) => (
                      <figure
                        key={img.src}
                        className="print-card rounded border border-[#1C100D]/18 bg-white p-2.5"
                      >
                        <PrintImage
                          src={img.src}
                          alt={img.caption || `${title} — ${i + 2}`}
                          className="print-evidence-img mx-auto block max-w-full rounded-sm"
                        />
                        {img.caption && (
                          <figcaption className="mt-1.5 text-center font-mono-tabular text-[9px] leading-snug text-[#78350F]">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* CHAPTER 3: CONCLUSION, GRATITUDE LETTER & QR */}
      <section className="print-chapter py-2">
        <div className="print-card flex items-baseline justify-between border-b-2 border-[#B45309] pb-2">
          <h2 className="font-serif-accent text-2xl font-bold leading-tight text-[#1C100D]">
            <span className="print-compact-only">02. </span>
            <span className="print-full-only">03. </span>
            {UI_TEXT[lang].conclusion.heading1} {UI_TEXT[lang].conclusion.heading2}
          </h2>
          <span className="font-mono-tabular text-[9.5px] uppercase tracking-[0.2em] text-[#78350F]">
            {UI_TEXT[lang].conclusion.noteTag}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {cards.map((card) => {
            const tr = lang === 'en' ? CONCLUSION_EN[card.index] : null;
            return (
              <article key={card.id} className="print-card rounded border border-[#1C100D]/20 bg-[#FFFAF4] px-3 py-2.5">
                <p className="font-mono-tabular text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#B45309]">
                  {card.index} / {tr ? tr.kicker : card.kicker}
                </p>
                <h3 className="mt-0.5 font-serif-accent text-[13px] font-bold leading-snug text-[#1C100D]">
                  {tr ? tr.title : card.title}
                </h3>
                <p className="mt-1 text-[9.5px] leading-[1.45] text-[#1C100D]/82">
                  {tr ? tr.body : card.body}
                </p>
              </article>
            );
          })}
        </div>

        <blockquote className="print-card mt-3 rounded border border-[#B45309]/35 bg-[#FFFAF4] px-3.5 py-2 font-serif-accent text-[12.5px] italic leading-relaxed text-[#1C100D]">
          “{UI_TEXT[lang].conclusion.plateQuote}”
        </blockquote>

        <GratitudeLetter lang={lang} printLight />

        <div className="print-card mt-3 flex items-center justify-between rounded border border-[#1C100D]/20 bg-white px-4 py-3">
          <div>
            <p className="font-mono-tabular text-[9px] font-bold uppercase tracking-[0.18em] text-[#B45309]">
              {UI_TEXT[lang].conclusion.contactKicker}
            </p>
            <p className="mt-0.5 font-serif-accent text-base font-bold text-[#1C100D]">{profile.fullName}</p>
            <p className="mt-0.5 flex items-center gap-1.5 font-mono-tabular text-[11px] text-[#1C100D]/80">
              <Mail className="h-3 w-3 text-[#B45309]" aria-hidden="true" />
              {CONTACT_EMAIL}
            </p>
            <p className="mt-0.5 font-mono-tabular text-[9.5px] text-[#78350F]">{PORTFOLIO_URL}</p>
          </div>

          <div className="border border-[#1C100D]/20 bg-white p-1.5">
            <QRCodeSVG value={PORTFOLIO_URL} size={68} bgColor="#FFFFFF" fgColor="#1C100D" level="M" />
          </div>
        </div>
      </section>

      {/* CHAPTER 4 (FULL ONLY): ORIGINAL 7 PDFs DIRECTORY — ZERO TRAILING BREAK */}
      <section className="print-chapter print-full-only py-4">
        <div className="print-card flex items-baseline justify-between border-b-2 border-[#B45309] pb-2.5">
          <h2 className="font-serif-accent text-3xl font-bold leading-tight text-[#1C100D]">
            04. {UI_TEXT[lang].files.heading1} {UI_TEXT[lang].files.heading2}
          </h2>
          <span className="font-mono-tabular text-[10px] uppercase tracking-[0.2em] text-[#78350F]">
            {projects.length} PDF · {UI_TEXT[lang].roadmap.doneLabel}
          </span>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-[#1C100D]/78">
          {lang === 'vi'
            ? 'Danh mục đầy đủ 7 tệp PDF minh chứng gốc (Tuần 1 – Tuần 7) được lưu trữ trong bản portfolio điện tử.'
            : 'Complete directory of all 7 original PDF assignment files (Weeks 1 – 7) archived in the digital portfolio.'}
        </p>

        <div className="print-flow mt-4 space-y-2.5">
          {projects.map((project) => {
            const meta = WEEK_META.find((m) => m.id === project.id);
            const title = lang === 'en' && meta ? meta.enTitle : project.title;
            const category = lang === 'en' && meta ? meta.enCategoryLabel : project.categoryLabel;
            const fileName =
              project.evidencePdfName || `Bài tập tuần ${Number(project.index)} - ${profile.fullName}.pdf`;
            const pageCount = PDF_PAGE_COUNTS[project.id];

            return (
              <div
                key={project.id}
                className="print-card flex items-center justify-between gap-4 rounded border border-[#1C100D]/20 bg-[#FFFAF4] px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#991B1B]/35 bg-[#991B1B] font-mono-tabular text-[9px] font-bold text-white">
                    PDF
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-bold text-[#1C100D]">{fileName}</p>
                    <p className="mt-0.5 text-[10px] text-[#1C100D]/75">
                      {UI_TEXT[lang].files.week} {Number(project.index)} · {category} · {title}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 font-mono-tabular text-[10px] font-semibold text-[#78350F]">
                  <FileText className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                  <span>{pageCount ? `${pageCount} ${UI_TEXT[lang].files.pages}` : 'PDF'}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="print-card mt-6 flex items-center justify-between border-t border-[#B45309]/35 pt-4 text-[10px] text-[#78350F]">
          <span className="font-mono-tabular uppercase tracking-[0.16em]">
            {profile.fullName} · MSSV {profile.studentId} · ULIS-VNU
          </span>
          <span className="font-mono-tabular">{PORTFOLIO_URL}</span>
        </div>
      </section>
    </div>
  );
}
