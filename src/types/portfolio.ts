export type AssignmentCategory =
  | 'thong-tin-tai-lieu'
  | 'du-lieu-bang-tinh'
  | 'da-phuong-tien'
  | 'ai-an-toan-so';

export type SkillLevel = 'Thành thạo' | 'Khá' | 'Đang rèn luyện';

export interface StudentProfile {
  fullName: string;
  studentId: string;
  school: string;
  faculty: string;
  cohort: string;
  courseName: string;
  courseCode: string;
  semester: string;
  location: string;
  headline: string;
  bio: string;
  goal: string;
  email: string;
  githubUrl: string;
  avatarUrl: string;
}

export type AssignmentArtworkVariant = 'photo' | 'citation-grid' | 'security-grid' | 'editorial-note';

export interface Assignment {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: AssignmentCategory;
  weekLabel: string;
  completedDate: string;
  tools: string[];
  featured?: boolean;
  artworkVariant: AssignmentArtworkVariant;
  imageUrl?: string;
  imageAlt: string;
  objective: string;
  summary: string;
  processSteps: string[];
  deliverables: string[];
  reflection: string;
  externalUrl?: string;
}

export interface SkillItem {
  name: string;
  level: SkillLevel;
  note: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  subtitle: string;
  items: SkillItem[];
}

export interface TimelineMilestone {
  week: string;
  title: string;
  description: string;
}

export interface FeedbackEntry {
  id: string;
  authorName: string;
  authorEmail: string;
  role: string;
  message: string;
  createdAt: string;
}

export interface PortfolioState {
  profile: StudentProfile;
  assignments: Assignment[];
  skills: SkillGroup[];
  timeline: TimelineMilestone[];
  feedbacks: FeedbackEntry[];
}
