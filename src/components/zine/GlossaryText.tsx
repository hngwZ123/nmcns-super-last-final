import { Fragment, useState, type ReactNode } from 'react';
import type { Lang } from '../../i18n/translations';
import { GLOSSARY_ENTRIES, type GlossaryEntry } from '../../utils/glossary';

const SORTED_TERMS = [...GLOSSARY_ENTRIES].sort((a, b) => b.term.length - a.term.length);
const ESCAPED = SORTED_TERMS.map((e) => e.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const GLOSSARY_REGEX = new RegExp(`(${ESCAPED.join('|')})`, 'gi');

function GlossaryTermSpan({ entry, label, lang }: { entry: GlossaryEntry; label: string; lang: Lang }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onBlur={() => setOpen(false)}
        aria-expanded={open}
        className="inline cursor-help border-b border-dotted border-[#D97706] font-medium text-inherit decoration-[#F59E0B] underline-offset-4 hover:text-[#B45309] dark:border-[#FBBF24] dark:hover:text-[#FDE68A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F59E0B] rounded-[2px]"
      >
        {label}
      </button>

      {open && (
        <span
          role="tooltip"
          className="no-print pointer-events-none absolute bottom-full left-1/2 z-[70] mb-2 block w-64 -translate-x-1/2 rounded-lg border border-[#F59E0B]/45 bg-[#120A07]/96 px-3 py-2 text-left text-[11.5px] font-normal leading-relaxed text-[#FFF7ED] shadow-2xl"
        >
          <span className="block font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#FDE68A]">
            {entry.term}
          </span>
          <span className="mt-0.5 block text-[#FFF7ED]/86">{entry.definition[lang]}</span>
        </span>
      )}
    </span>
  );
}

/**
 * Highlights curated academic/technical glossary terms inline with delicate
 * dotted amber underlines and concise 2-line VI/EN popovers (#28).
 */
export function GlossaryText({ text, lang }: { text: string; lang: Lang }): ReactNode {
  if (!text) return text;
  const parts = text.split(GLOSSARY_REGEX);
  if (parts.length <= 1) return text;

  const seen = new Set<string>();
  return (
    <>
      {parts.map((part, idx) => {
        const entry = SORTED_TERMS.find((e) => e.term.toLowerCase() === part.toLowerCase());
        if (!entry) return <Fragment key={idx}>{part}</Fragment>;
        const key = entry.term.toLowerCase();
        // Annotate only first occurrence per text block so prose stays calm
        if (seen.has(key)) return <Fragment key={idx}>{part}</Fragment>;
        seen.add(key);
        return <GlossaryTermSpan key={`${key}-${idx}`} entry={entry} label={part} lang={lang} />;
      })}
    </>
  );
}
