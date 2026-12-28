import type { Lang } from '../i18n/translations';

export interface SeasonalWhisper {
  id: 'tet' | 'teachers' | 'christmas' | 'semester-end';
  tint: string;
  label: { vi: string; en: string };
}

/**
 * Detects key Vietnamese/academic calendar dates for a tasteful ambient tint
 * & whisper greeting on the Cover (#32). Returns null on all ordinary days.
 */
export function detectSeasonalWhisper(date: Date = new Date()): SeasonalWhisper | null {
  const month = date.getMonth() + 1; // 1–12
  const day = date.getDate();

  // Tết Nguyên Đán window (approximate Jan 20 – Feb 16)
  if ((month === 1 && day >= 20) || (month === 2 && day <= 16)) {
    return {
      id: 'tet',
      tint: 'rgba(239, 68, 68, 0.34)',
      label: {
        vi: 'Chúc mừng năm mới — an khang & sáng tạo',
        en: 'Happy Lunar New Year — warmth & creative spark',
      },
    };
  }

  // Vietnamese Teachers' Day (Nov 18 – Nov 21)
  if (month === 11 && day >= 18 && day <= 21) {
    return {
      id: 'teachers',
      tint: 'rgba(251, 191, 36, 0.38)',
      label: {
        vi: 'Tri ân ngày Nhà giáo Việt Nam 20/11',
        en: "Honoring Vietnamese Teachers' Day — Nov 20",
      },
    };
  }

  // Christmas (Dec 22 – Dec 26)
  if (month === 12 && day >= 22 && day <= 26) {
    return {
      id: 'christmas',
      tint: 'rgba(245, 158, 11, 0.36)',
      label: {
        vi: 'Mùa lễ ấm áp — Giáng sinh an lành',
        en: 'Warm holiday season — peaceful Christmas',
      },
    };
  }

  // End-of-semester showcase window (Dec 10 – Dec 21 & May 15 – Jun 5)
  if ((month === 12 && day >= 10 && day <= 21) || (month === 5 && day >= 15) || (month === 6 && day <= 5)) {
    return {
      id: 'semester-end',
      tint: 'rgba(234, 88, 12, 0.34)',
      label: {
        vi: 'Khép lại một học kỳ trọn vẹn tại ULIS-VNU',
        en: 'Closing a rewarding semester at ULIS-VNU',
      },
    };
  }

  return null;
}
