export type ZinePage = 'about' | 'projects' | 'conclusion' | 'files' | 'mystery';

export type ProjectArtId = 'archive' | 'sources' | 'prompt' | 'together' | 'create' | 'ethics' | 'learn';

export type InkAccentKey = 'troi' | 'do' | 'den';

export type ThemeMode = 'light' | 'dark';

export interface ZineProfile {
  studioName: string;
  fullName: string;
  studentId: string;
  major: string;
  school: string;
  courseName: string;
  issueNumber: string;
  bioPara1: string;
  bioPara2: string;
  stickyNoteQuote: string;
  closingQuote: string;
  photoUrl: string;
}

export interface CloserLookTab {
  id: 'hobbies' | 'skills' | 'goals' | 'portfolio';
  index: string;
  label: string;
  title: string;
  body: string;
  accentHex: string;
  surfaceHex: string;
  tabBgHex: string;
  textHex?: string;
  stampIcon: 'heart' | 'quill' | 'target' | 'folder';
}

export interface EvidenceImage {
  src: string;
  caption?: string;
}

export interface EvidenceTable {
  headers: string[];
  rows: string[][];
}

export interface EvidenceItem {
  text?: string;
  bold?: boolean;
  subLines?: string[];
  images?: EvidenceImage[];
  table?: EvidenceTable;
}

export interface EvidencePage {
  pageNumber: number;
  heading: string;
  lines: string[];
  note: string;
  items?: EvidenceItem[];
}

export interface ZineProject {
  id: string;
  index: string;
  posterWord: string;
  artId: ProjectArtId;
  categoryLabel: string;
  title: string;
  subtitle: string;
  accentHex: string;
  bannerBgHex: string;
  bannerBorderHex: string;
  questionHeadline: string;
  taskDescription: string;
  keywords: string[];
  readingSteps: Array<{
    num: string;
    label: string;
    detail: string;
  }>;
  resultNote: string;
  obstacleNote: string;
  handlingNote: string;
  transferLabel: string;
  transferBody: string;
  evidencePages: EvidencePage[];
  evidenceFileUrl?: string;
  evidenceFileName?: string;
  evidenceDocLabel?: string;
  evidencePdfUrl?: string;
  evidencePdfName?: string;
}

export interface ConclusionCard {
  id: string;
  index: string;
  kicker: string;
  title: string;
  body: string;
  targetProjectId: string;
  targetProjectIndex: string;
  surfaceHex: string;
  accentHex: string;
  dark?: boolean;
  iconKey: 'search' | 'sparkles' | 'alert' | 'wrench' | 'book' | 'compass';
}

export interface InkLayers {
  troi: boolean;
  do: boolean;
  den: boolean;
}

export interface ZineState {
  profile: ZineProfile;
  projects: ZineProject[];
  closerLookTabs: CloserLookTab[];
  conclusionCards: ConclusionCard[];
}
