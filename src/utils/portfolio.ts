import type {
  Assignment,
  AssignmentCategory,
  PortfolioState,
  SkillGroup,
  StudentProfile,
} from '../types/portfolio';

export const CATEGORY_OPTIONS: Array<{ id: 'all' | AssignmentCategory; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'thong-tin-tai-lieu', label: 'Thông tin & Tài liệu' },
  { id: 'du-lieu-bang-tinh', label: 'Dữ liệu & Bảng tính' },
  { id: 'da-phuong-tien', label: 'Đa phương tiện' },
  { id: 'ai-an-toan-so', label: 'AI & An toàn số' },
];

export const CATEGORY_LABELS: Record<AssignmentCategory, string> = {
  'thong-tin-tai-lieu': 'Thông tin & Tài liệu',
  'du-lieu-bang-tinh': 'Dữ liệu & Bảng tính',
  'da-phuong-tien': 'Đa phương tiện',
  'ai-an-toan-so': 'AI & An toàn số',
};

export function deriveShortBrand(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Portfolio';
  if (parts.length <= 2) return parts.join(' ');
  return parts.slice(-2).join(' ');
}

export function formatPadNumber(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

export function filterAssignments(
  assignments: Assignment[],
  category: 'all' | AssignmentCategory,
  query = '',
): Assignment[] {
  const normalizedQuery = query.trim().toLowerCase();
  return assignments.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      item.title,
      item.subtitle,
      item.summary,
      item.objective,
      item.tools.join(' '),
      CATEGORY_LABELS[item.category],
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function getPortfolioSummary(assignments: Assignment[], skills: SkillGroup[]) {
  const totalSkills = skills.reduce((sum, group) => sum + group.items.length, 0);
  const masteredCount = skills.reduce(
    (sum, group) => sum + group.items.filter((item) => item.level === 'Thành thạo').length,
    0,
  );
  return {
    assignmentCount: assignments.length,
    skillGroupCount: skills.length,
    totalSkills,
    masteredCount,
  };
}

export interface ValidationErrors {
  [field: string]: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateProfile(profile: StudentProfile): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!profile.fullName.trim()) {
    errors.fullName = 'Vui lòng nhập họ và tên.';
  }
  if (!profile.studentId.trim()) {
    errors.studentId = 'Vui lòng nhập mã số sinh viên.';
  }
  if (!profile.school.trim()) {
    errors.school = 'Vui lòng nhập trường hoặc đơn vị đào tạo.';
  }
  if (!profile.email.trim() || !EMAIL_PATTERN.test(profile.email.trim())) {
    errors.email = 'Địa chỉ email chưa hợp lệ.';
  }
  if (!isSafeHttpUrl(profile.githubUrl)) {
    errors.githubUrl = 'Liên kết GitHub phải bắt đầu bằng https:// hoặc http://.';
  }
  return errors;
}

export interface NewAssignmentDraft {
  title: string;
  subtitle: string;
  category: AssignmentCategory;
  weekLabel: string;
  completedDate: string;
  toolsText: string;
  objective: string;
  summary: string;
  reflection: string;
  externalUrl: string;
}

export function validateAssignmentDraft(draft: NewAssignmentDraft): ValidationErrors {
  const errors: ValidationErrors = {};
  if (draft.title.trim().length < 4) {
    errors.title = 'Tiêu đề bài tập cần tối thiểu 4 ký tự.';
  }
  if (!draft.summary.trim()) {
    errors.summary = 'Vui lòng mô tả ngắn gọn nội dung sản phẩm.';
  }
  if (!draft.weekLabel.trim()) {
    errors.weekLabel = 'Vui lòng ghi rõ tuần học hoặc chương.';
  }
  if (!isSafeHttpUrl(draft.externalUrl)) {
    errors.externalUrl = 'Liên kết minh chứng phải bắt đầu bằng https:// hoặc http://.';
  }
  return errors;
}

export interface FeedbackDraft {
  authorName: string;
  authorEmail: string;
  role: string;
  message: string;
}

export function validateFeedbackDraft(draft: FeedbackDraft): ValidationErrors {
  const errors: ValidationErrors = {};
  if (draft.authorName.trim().length < 2) {
    errors.authorName = 'Vui lòng nhập tên người góp ý.';
  }
  if (!draft.authorEmail.trim() || !EMAIL_PATTERN.test(draft.authorEmail.trim())) {
    errors.authorEmail = 'Vui lòng nhập email hợp lệ.';
  }
  if (draft.message.trim().length < 10) {
    errors.message = 'Nội dung nhận xét cần tối thiểu 10 ký tự.';
  }
  return errors;
}

export function createNextAssignmentIndex(assignments: Assignment[]): string {
  return formatPadNumber(assignments.length + 1);
}

export function parseToolsInput(toolsText: string): string[] {
  const parsed = toolsText
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  return parsed.length > 0 ? Array.from(new Set(parsed)).slice(0, 6) : ['Tự thực hành'];
}

export function serializePortfolioExport(state: PortfolioState): string {
  return JSON.stringify(state, null, 2);
}

export function parsePortfolioImport(rawJson: string): PortfolioState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<PortfolioState>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.profile ||
      typeof parsed.profile.fullName !== 'string' ||
      !Array.isArray(parsed.assignments) ||
      !Array.isArray(parsed.skills) ||
      !Array.isArray(parsed.timeline)
    ) {
      return null;
    }
    return {
      profile: parsed.profile,
      assignments: parsed.assignments,
      skills: parsed.skills,
      timeline: parsed.timeline,
      feedbacks: Array.isArray(parsed.feedbacks) ? parsed.feedbacks : [],
    };
  } catch {
    return null;
  }
}

export function skillLevelScore(level: 'Thành thạo' | 'Khá' | 'Đang rèn luyện'): number {
  switch (level) {
    case 'Thành thạo':
      return 90;
    case 'Khá':
      return 70;
    case 'Đang rèn luyện':
      return 48;
  }
}
