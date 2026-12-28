import type { Lang } from '../i18n/translations';

export interface GlossaryEntry {
  term: string;
  aliases?: string[];
  definition: Record<Lang, string>;
}

/**
 * Curated academic & technical glossary for inline dotted-amber tooltips (#28).
 */
export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    term: 'ULIS-VNU',
    definition: {
      vi: 'Trường Đại học Ngoại ngữ — Đại học Quốc gia Hà Nội, đơn vị đào tạo nơi thực hiện học phần.',
      en: 'University of Languages and International Studies — Vietnam National University, Hanoi.',
    },
  },
  {
    term: 'QH2026',
    definition: {
      vi: 'Khóa tuyển sinh đại học chính quy năm 2026 của Đại học Quốc gia Hà Nội.',
      en: 'The 2026 undergraduate cohort admitted to Vietnam National University, Hanoi.',
    },
  },
  {
    term: 'R-C-T-E',
    definition: {
      vi: 'Khung viết prompt 4 thành phần: Role (Vai trò), Context (Bối cảnh), Task (Nhiệm vụ), Examples (Ví dụ mẫu).',
      en: 'A 4-part prompt framework: Role, Context, Task, and Examples for structured AI responses.',
    },
  },
  {
    term: 'Chain-of-Thought',
    definition: {
      vi: 'Kỹ thuật gợi mở AI suy luận từng bước trước khi kết luận, giúp giảm sai sót logic.',
      en: 'A prompting technique asking AI to reason step-by-step before answering to reduce logical errors.',
    },
  },
  {
    term: 'Prompt Injection',
    definition: {
      vi: 'Kiểu tấn công chèn chỉ dẫn độc hại vào dữ liệu đầu vào nhằm làm lệch hành vi ban đầu của mô hình AI.',
      en: 'An attack inserting hidden instructions into input data to override an AI model’s original intent.',
    },
  },
  {
    term: 'Halation',
    definition: {
      vi: 'Hiệu ứng quầng sáng đỏ-hổ phách mềm quanh vùng tương phản cao trên phim 35mm cổ điển.',
      en: 'A soft crimson-amber glow blooming around bright highlights in classic 35mm celluloid film.',
    },
  },
  {
    term: 'CRAAP',
    definition: {
      vi: 'Thang đánh giá nguồn tin học thuật: Tính cập nhật, Mức liên quan, Uy tín tác giả, Độ chính xác, Mục đích.',
      en: 'Academic source rubric: Currency, Relevance, Authority, Accuracy, and Purpose.',
    },
  },
  {
    term: 'A4 Print CSS',
    definition: {
      vi: 'Bộ quy tắc @media print tối ưu trang web thành bố cục giấy A4 sạch sẽ, giữ nguyên dấu tiếng Việt và hình ảnh.',
      en: 'Dedicated @media print rules formatting web content into crisp A4 pages with intact fonts and imagery.',
    },
  },
  {
    term: 'Zotero',
    definition: {
      vi: 'Phần mềm quản lý tài liệu tham khảo mã nguồn mở hỗ trợ lưu trữ, gắn thẻ và trích dẫn APA/MLA tự động.',
      en: 'Open-source reference manager for organizing sources, tagging papers, and generating APA/MLA citations.',
    },
  },
  {
    term: 'Canva',
    definition: {
      vi: 'Nền tảng thiết kế đồ họa trực tuyến dùng để dựng Infographic, slide thuyết trình và bố cục học thuật.',
      en: 'Web-based design studio used to craft infographics, slide decks, and academic visual layouts.',
    },
  },
];

export function findGlossaryEntry(text: string): GlossaryEntry | null {
  const lower = text.trim().toLowerCase();
  return (
    GLOSSARY_ENTRIES.find(
      (e) =>
        e.term.toLowerCase() === lower ||
        (e.aliases ?? []).some((a) => a.toLowerCase() === lower),
    ) ?? null
  );
}
