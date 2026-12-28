import { Fragment } from 'react';

interface HighlightTextProps {
  text: string;
  query: string;
}

function stripChar(ch: string): string {
  return ch
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

/**
 * Highlights matching substrings (case-insensitive, supporting both accented and
 * unaccented Vietnamese search queries) using a subtle warm amber <mark>.
 */
export function HighlightText({ text, query }: HighlightTextProps) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  // Build normalized string plus index map back to original character offsets
  let norm = '';
  const normToOrigStart: number[] = [];
  const normToOrigEnd: number[] = [];

  for (let i = 0; i < text.length; i += 1) {
    const mapped = stripChar(text[i]);
    for (let j = 0; j < mapped.length; j += 1) {
      norm += mapped[j];
      normToOrigStart.push(i);
      normToOrigEnd.push(i + 1);
    }
  }

  const tokens = trimmed
    .split(/\s+/)
    .map((tk) => stripChar(tk).replace(/[^a-z0-9]/g, ''))
    .filter((tk) => tk.length > 0);

  if (tokens.length === 0) return <>{text}</>;

  const ranges: Array<[number, number]> = [];
  for (const tk of tokens) {
    let from = 0;
    while (from < norm.length) {
      const idx = norm.indexOf(tk, from);
      if (idx === -1) break;
      const origStart = normToOrigStart[idx];
      const origEnd = normToOrigEnd[idx + tk.length - 1];
      if (origStart !== undefined && origEnd !== undefined) {
        ranges.push([origStart, origEnd]);
      }
      from = idx + tk.length;
    }
  }

  if (ranges.length === 0) return <>{text}</>;

  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: Array<[number, number]> = [];
  for (const r of ranges) {
    const prev = merged[merged.length - 1];
    if (!prev || r[0] > prev[1]) {
      merged.push([r[0], r[1]]);
    } else if (r[1] > prev[1]) {
      prev[1] = r[1];
    }
  }

  const parts: Array<{ text: string; hit: boolean }> = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      parts.push({ text: text.slice(cursor, start), hit: false });
    }
    parts.push({ text: text.slice(start, end), hit: true });
    cursor = end;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), hit: false });
  }

  return (
    <>
      {parts.map((part, idx) =>
        part.hit ? (
          <mark
            key={idx}
            className="rounded bg-amber-500/25 px-0.5 text-amber-950 dark:text-amber-200"
          >
            {part.text}
          </mark>
        ) : (
          <Fragment key={idx}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}
