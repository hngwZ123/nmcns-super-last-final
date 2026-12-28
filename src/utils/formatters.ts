import { CONTACT_EMAIL, PORTFOLIO_URL, type Lang } from '../i18n/translations';

/**
 * Canonical assignment submission dates across Oct–Dec 2026 coursework.
 */
export const ASSIGNMENT_DATES: Record<string, string> = {
  'bai-01-archive': '2026-10-17',
  'bai-02-sources': '2026-10-25',
  'bai-03-prompt': '2026-11-01',
  'bai-04-together': '2026-11-08',
  'bai-05-create': '2026-11-15',
  'bai-06-ethics': '2026-11-22',
  'bai-07-learn': '2026-12-01',
};

/**
 * Editorial pull-quotes for long weekly reports (#14).
 */
export const ASSIGNMENT_PULL_QUOTES: Record<string, { vi: string; en: string }> = {
  'bai-03-prompt': {
    vi: '“4 nguyên tắc R-C-T-E (Role · Context · Task · Examples) giúp câu trả lời của AI chính xác, có cấu trúc và giảm hẳn nội dung sáo rỗng.”',
    en: '“The 4 R-C-T-E principles (Role · Context · Task · Examples) sharply improve accuracy, structure, and nuance in AI outputs.”',
  },
  'bai-04-together': {
    vi: '“Hoàn thành 5/5 đầu việc (100%) trong nhóm 6 thành viên nhờ lịch họp 21:30–22:30 và quy tắc đặt tên thống nhất [Nhóm]_[Việc]_[Ngày].”',
    en: '“Delivered 5/5 assigned tasks (100%) across a 6-member team using a shared 21:30–22:30 window and unified [Group]_[Task]_[Date] naming.”',
  },
};

/**
 * Locale-aware date formatting using Intl.DateTimeFormat (#13).
 */
export function formatLocaleDate(isoDate: string, lang: Lang): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return isoDate;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  if (lang === 'vi') {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Locale-aware week label (#13).
 */
export function formatWeekLabel(num: string | number, lang: Lang): string {
  const padded = String(Number(num) || 1).padStart(2, '0');
  return lang === 'vi' ? `Tuần ${padded}` : `Week ${padded}`;
}

/**
 * Builds a standards-compliant vCard 3.0 string (#30).
 */
export function buildVcardContent(): string {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Nguyễn;Tuấn Hưng;;;',
    'FN:Nguyễn Tuấn Hưng',
    'ORG:ULIS-VNU (University of Languages & International Studies)',
    'TITLE:Student · Intercultural Educational Psychology',
    `EMAIL;TYPE=INTERNET:${CONTACT_EMAIL}`,
    `URL:${PORTFOLIO_URL}`,
    'NOTE:MSSV 26042489 · Portfolio Nhập môn Công nghệ số & Ứng dụng AI (2026)',
    'END:VCARD',
  ].join('\r\n');
}

/**
 * Triggers one-click download of Nguyen_Tuan_Hung_ULIS.vcf (#30).
 */
export function downloadContactVcard(): void {
  const blob = new Blob([buildVcardContent()], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Nguyen_Tuan_Hung_ULIS.vcf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1800);
}

