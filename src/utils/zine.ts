import type { InkAccentKey, InkLayers, ProjectArtId, ThemeMode, ZineProfile, ZineState } from '../types/zine';

export const INK_ACCENT_HEX: Record<InkAccentKey, { label: string; hex: string; soft: string }> = {
  troi: { label: 'Hổ phách', hex: '#D97706', soft: '#FEF3C7' },
  do: { label: 'Đỏ sẫm', hex: '#C81E2E', soft: '#FEE2E2' },
  den: { label: 'Ngà / Đen', hex: '#1C100D', soft: '#F5EDE4' },
};

export function parseThemeMode(raw: string | null | undefined): ThemeMode {
  return raw === 'light' ? 'light' : 'dark';
}

export function toggleThemeMode(mode: ThemeMode): ThemeMode {
  return mode === 'dark' ? 'light' : 'dark';
}

export function getAccentForTheme(
  key: InkAccentKey,
  mode: ThemeMode,
): { hex: string; onAccent: string; swatchHex: string } {
  if (mode === 'dark') {
    if (key === 'troi') return { hex: '#F59E0B', onAccent: '#0B0605', swatchHex: '#F59E0B' };
    if (key === 'do') return { hex: '#E11D2E', onAccent: '#FFF7ED', swatchHex: '#E11D2E' };
    return { hex: '#FFF7ED', onAccent: '#0B0605', swatchHex: '#FFF7ED' };
  }
  const base = INK_ACCENT_HEX[key].hex;
  return { hex: base, onAccent: '#FFF7ED', swatchHex: base };
}

export function getSurfaceForTheme(
  surfaceHex: string,
  accentHex: string,
  mode: ThemeMode,
  isDarkCard = false,
): { bg: string; border: string; accent: string; text: string; muted: string } {
  const normalizedBg = surfaceHex.toUpperCase();
  const normalizedAccent = accentHex.toUpperCase();

  if (mode === 'light') {
    if (isDarkCard || normalizedBg === '#0B0F17') {
      return {
        bg: '#160C09',
        border: 'rgba(217, 119, 6, 0.45)',
        accent: '#F59E0B',
        text: '#FFF7ED',
        muted: 'rgba(255,247,237,0.78)',
      };
    }
    if (normalizedBg === '#E0F2FE' || normalizedBg === '#F0F9FF') {
      return {
        bg: '#FDF3E7',
        border: 'rgba(180, 83, 9, 0.28)',
        accent: '#B45309',
        text: '#1C100D',
        muted: 'rgba(28,16,13,0.74)',
      };
    }
    if (normalizedBg === '#FEE2E2') {
      return {
        bg: '#FBEAE8',
        border: 'rgba(185, 28, 28, 0.26)',
        accent: '#B91C1C',
        text: '#1C100D',
        muted: 'rgba(28,16,13,0.74)',
      };
    }
    return {
      bg: '#FFFAF4',
      border: 'rgba(28,16,13,0.16)',
      accent: normalizedAccent === '#0284C7' ? '#B45309' : normalizedAccent === '#0B0F17' ? '#1C100D' : '#B91C1C',
      text: '#1C100D',
      muted: 'rgba(28,16,13,0.74)',
    };
  }

  // Dark mode: Unified obsidian glass + burnt amber / crimson / ivory accents
  const darkAccent =
    normalizedAccent === '#0B0F17'
      ? '#FFF7ED'
      : normalizedAccent === '#0284C7'
        ? '#F59E0B'
        : normalizedAccent === '#E11D2E'
          ? '#F87171'
          : accentHex;

  if (isDarkCard || normalizedBg === '#0B0F17') {
    return {
      bg: 'rgba(14, 7, 6, 0.86)',
      border: 'rgba(245, 158, 11, 0.36)',
      accent: '#FBBF24',
      text: '#FFF7ED',
      muted: 'rgba(255,247,237,0.78)',
    };
  }
  if (normalizedBg === '#E0F2FE' || normalizedBg === '#F0F9FF') {
    return {
      bg: 'rgba(30, 16, 10, 0.78)',
      border: 'rgba(245, 158, 11, 0.26)',
      accent: darkAccent,
      text: '#FFF7ED',
      muted: 'rgba(255,247,237,0.78)',
    };
  }
  if (normalizedBg === '#FEE2E2') {
    return {
      bg: 'rgba(36, 10, 12, 0.8)',
      border: 'rgba(225, 29, 46, 0.32)',
      accent: darkAccent,
      text: '#FFF7ED',
      muted: 'rgba(255,247,237,0.78)',
    };
  }
  return {
    bg: 'rgba(22, 13, 11, 0.76)',
    border: 'rgba(255, 237, 213, 0.16)',
    accent: darkAccent,
    text: '#FFF7ED',
    muted: 'rgba(255,247,237,0.78)',
  };
}

export function getAccentHexOnDark(hex: string, mode: ThemeMode): string {
  const upper = hex.toUpperCase();
  if (mode === 'light') {
    if (upper === '#0284C7') return '#B45309';
    if (upper === '#E11D2E') return '#B91C1C';
    if (upper === '#0B0F17') return '#1C100D';
    return hex;
  }
  if (upper === '#0B0F17') return '#FFF7ED';
  if (upper === '#0284C7') return '#F59E0B';
  if (upper === '#E11D2E') return '#F87171';
  return hex;
}

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function getCarouselOffset(itemIndex: number, activeIndex: number, total: number): number {
  if (total <= 0) return 0;
  let diff = itemIndex - activeIndex;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function toggleInkLayer(layers: InkLayers, key: keyof InkLayers): InkLayers {
  return {
    ...layers,
    [key]: !layers[key],
  };
}

export function countActiveInkLayers(layers: InkLayers): number {
  return Number(layers.troi) + Number(layers.do) + Number(layers.den);
}

export interface ValidationErrors {
  [field: string]: string;
}

export function validateZineProfile(profile: ZineProfile): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!profile.fullName.trim()) {
    errors.fullName = 'Vui lòng nhập họ và tên.';
  }
  if (!profile.studentId.trim()) {
    errors.studentId = 'Vui lòng nhập mã số sinh viên.';
  }
  if (!profile.school.trim()) {
    errors.school = 'Vui lòng nhập tên trường.';
  }
  if (!profile.courseName.trim()) {
    errors.courseName = 'Vui lòng nhập tên học phần.';
  }
  return errors;
}

export interface NewProjectDraft {
  title: string;
  posterWord: string;
  categoryLabel: string;
  subtitle: string;
  questionHeadline: string;
  taskDescription: string;
  artId: ProjectArtId;
}

export function validateNewProjectDraft(draft: NewProjectDraft): ValidationErrors {
  const errors: ValidationErrors = {};
  if (draft.title.trim().length < 4) {
    errors.title = 'Tiêu đề bài tập cần tối thiểu 4 ký tự.';
  }
  if (!draft.posterWord.trim()) {
    errors.posterWord = 'Nhập 1 từ ngắn hiển thị trên bìa tranh (VD: Notes).';
  }
  if (!draft.taskDescription.trim()) {
    errors.taskDescription = 'Vui lòng mô tả ngắn nội dung đề bài.';
  }
  return errors;
}

export function padTwoDigits(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

export function serializeZineState(state: ZineState): string {
  return JSON.stringify(state, null, 2);
}

export function parseZineState(raw: string): ZineState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<ZineState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.profile ||
      typeof parsed.profile.fullName !== 'string' ||
      !Array.isArray(parsed.projects) ||
      parsed.projects.length === 0 ||
      !Array.isArray(parsed.closerLookTabs) ||
      !Array.isArray(parsed.conclusionCards)
    ) {
      return null;
    }
    return {
      profile: parsed.profile,
      projects: parsed.projects,
      closerLookTabs: parsed.closerLookTabs,
      conclusionCards: parsed.conclusionCards,
    };
  } catch {
    return null;
  }
}
