export type Lang = 'vi' | 'en';

export type SkillCategoryKey =
  | 'all'
  | 'file-management'
  | 'academic-search'
  | 'prompt-engineering'
  | 'digital-collaboration'
  | 'ai-creation'
  | 'ai-ethics'
  | 'ai-learning-materials';

export const CONTACT_EMAIL = 'kayash0904@gmail.com';
export const PORTFOLIO_URL = 'https://nguyentuanhung-portfolio.vercel.app/';

export interface QuoteItem {
  text: string;
  topic: string;
}

export const QUOTE_DECK: Record<Lang, QuoteItem[]> = {
  vi: [
    {
      text: '“Quan sát chậm một chút. Hiểu sâu thêm một tầng.”',
      topic: 'Ghi chú cá nhân',
    },
    {
      text: '“Một khung hình phim đẹp không nằm ở độ nét, mà ở cảm xúc người chụp dừng lại để nhìn.”',
      topic: 'Nhiếp ảnh phim 35mm',
    },
    {
      text: '“Trong tâm lý học liên văn hóa, hiểu khác biệt luôn bắt đầu từ việc tạm ngừng phán xét.”',
      topic: 'Tâm lý học giáo dục',
    },
    {
      text: '“AI không thay thế tư duy — nó khuếch đại độ rõ ràng trong câu hỏi mà ta đặt ra.”',
      topic: 'Công nghệ số & AI',
    },
  ],
  en: [
    {
      text: '“Observe a little slower. Understand one layer deeper.”',
      topic: 'Personal note',
    },
    {
      text: '“A good film frame is never about sharpness—it is about pausing long enough to notice.”',
      topic: '35mm analog film',
    },
    {
      text: '“In intercultural psychology, understanding difference begins when we pause judgment.”',
      topic: 'Educational psychology',
    },
    {
      text: '“AI does not replace thinking—it amplifies the clarity of the questions we ask.”',
      topic: 'Digital tech & AI',
    },
  ],
};

export function getTimeOfDayGreeting(lang: Lang): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return lang === 'vi' ? 'Chào buổi sáng, mình là' : "Good morning, I'm";
  }
  if (hour >= 12 && hour < 18) {
    return lang === 'vi' ? 'Chào buổi chiều, mình là' : "Good afternoon, I'm";
  }
  return lang === 'vi' ? 'Chào buổi tối, mình là' : "Good evening, I'm";
}

export interface WeekMetaTranslation {
  id: string;
  index: string;
  categoryKey: Exclude<SkillCategoryKey, 'all'>;
  enCategoryLabel: string;
  enTitle: string;
  enSubtitle: string;
  enTask: string;
  enResult: string;
  enObstacle: string;
  enHandling: string;
  enSteps: Array<{ num: string; label: string; detail: string }>;
  roadmapTags: { vi: string[]; en: string[] };
}

export const SKILL_CATEGORIES: Array<{
  key: SkillCategoryKey;
  label: { vi: string; en: string };
}> = [
  { key: 'all', label: { vi: 'Tất cả', en: 'All' } },
  { key: 'file-management', label: { vi: 'Quản lý tệp', en: 'File Management' } },
  { key: 'academic-search', label: { vi: 'Tra cứu học thuật', en: 'Academic Search' } },
  { key: 'prompt-engineering', label: { vi: 'Kỹ năng Prompt', en: 'Prompt Engineering' } },
  { key: 'digital-collaboration', label: { vi: 'Cộng tác số', en: 'Digital Collaboration' } },
  { key: 'ai-creation', label: { vi: 'Sáng tạo cùng AI', en: 'AI Creation' } },
  { key: 'ai-ethics', label: { vi: 'Đạo đức AI', en: 'AI Ethics' } },
  { key: 'ai-learning-materials', label: { vi: 'Học liệu AI', en: 'AI Learning Materials' } },
];

export const WEEK_META: WeekMetaTranslation[] = [
  {
    id: 'bai-01-archive',
    index: '01',
    categoryKey: 'file-management',
    enCategoryLabel: 'FILE MANAGEMENT',
    enTitle: 'File and Folder Management Practice on Windows',
    enSubtitle: 'Organizing academic directory trees, verifying Copy vs Cut workflows, and safely practicing Delete vs Shift+Delete recovery in Windows File Explorer.',
    enTask: 'Create a structured multi-level academic folder system, practice file operations without risking originals, and document every Windows File Explorer step.',
    enResult: 'Completed a clean hierarchical folder tree with consistent ASCII naming and verified recovery workflow between Recycle Bin and permanent deletion.',
    enObstacle: 'Initial nested folders risked breaking paths and mixing draft copies with final submission files.',
    enHandling: 'Separated raw drafts from final exports in dedicated archive folders outside system directories and double-checked targets before deleting.',
    enSteps: [
      { num: '01', label: 'Directory Design', detail: 'Build a clear multi-level folder hierarchy separated by week and file type.' },
      { num: '02', label: 'Copy vs Cut Check', detail: 'Verify source persistence when copying versus moving across folders.' },
      { num: '03', label: 'Safe Deletion', detail: 'Compare standard Delete recovery from Recycle Bin against permanent Shift+Delete.' },
      { num: '04', label: 'Evidence Log', detail: 'Capture sequential screenshots proving each completed operation.' },
    ],
    roadmapTags: {
      vi: ['File Explorer', 'Cấu trúc thư mục', 'Copy / Cut / Delete'],
      en: ['File Explorer', 'Folder Tree', 'Copy / Cut / Delete'],
    },
  },
  {
    id: 'bai-02-sources',
    index: '02',
    categoryKey: 'academic-search',
    enCategoryLabel: 'ACADEMIC SEARCH',
    enTitle: 'Academic Information Search and Evaluation Report',
    enSubtitle: 'Curating 10 credible sources on intercultural educational psychology, scoring authority and currency, and formatting Harvard citations.',
    enTask: 'Find 10 academic and policy sources on student psychological adjustment in multicultural education, evaluate credibility across 4 tiers, and build a Harvard bibliography.',
    enResult: 'Compiled 5 peer-reviewed journal articles, 3 scholarly books/databases, and 2 UNESCO/OECD reports with structured credibility scores (Levels 3–4).',
    enObstacle: 'Search results mixed generic blog summaries with peer-reviewed studies and lacked uniform metadata.',
    enHandling: 'Cross-checked publishers (APA, Elsevier, SAGE, Taylor & Francis), filtered 2021–2026 dates, and standardized every entry in Harvard format.',
    enSteps: [
      { num: '01', label: 'Scope & Keywords', detail: 'Define topic boundaries (2021–2026) in intercultural educational psychology.' },
      { num: '02', label: 'Source Curation', detail: 'Gather 5 journal papers, 3 academic books/databases, and 2 open reports.' },
      { num: '03', label: 'Credibility Matrix', detail: 'Score authority, publisher, methodology, and recency from Level 1 to Level 4.' },
      { num: '04', label: 'Harvard References', detail: 'Standardize all citations alphabetically with access dates for web reports.' },
    ],
    roadmapTags: {
      vi: ['10 tài liệu', 'Đánh giá nguồn', 'Chuẩn Harvard / APA'],
      en: ['10 Sources', 'Credibility Matrix', 'Harvard / APA'],
    },
  },
  {
    id: 'bai-03-prompt',
    index: '03',
    categoryKey: 'prompt-engineering',
    enCategoryLabel: 'PROMPT ENGINEERING',
    enTitle: 'Practical Report: Writing Effective Prompts for Study Tasks',
    enSubtitle: 'Testing basic, improved, and advanced prompts (Role, Chain-of-Thought, Few-shot) across three real psychology learning tasks.',
    enTask: 'Compare three tiers of prompt design on summarizing textbooks, explaining complex psychology concepts, and building review quizzes, then derive reusable rules.',
    enResult: 'Synthesized the 4 golden R-C-T-E principles (Role, Context, Task & Constraints, Examples) showing clear gains in structure, accuracy, and depth.',
    enObstacle: 'Basic prompts returned vague, generic summaries that skipped nuance or invented inconsistent structures.',
    enHandling: 'Iteratively added explicit persona roles, step-by-step reasoning chains, word limits, table formats, and concrete few-shot examples.',
    enSteps: [
      { num: '01', label: 'Baseline Prompt', detail: 'Run short open-ended prompts to observe generic output limitations.' },
      { num: '02', label: 'Structured Prompt', detail: 'Add clear audience, bullet constraints, and targeted focus sections.' },
      { num: '03', label: 'Advanced R-C-T-E', detail: 'Apply Role Prompting, Chain-of-Thought, and Few-shot rubrics.' },
      { num: '04', label: 'Comparative Review', detail: 'Evaluate output clarity and synthesize four practical prompting rules.' },
    ],
    roadmapTags: {
      vi: ['Role Prompting', 'Chain-of-Thought', 'R-C-T-E'],
      en: ['Role Prompting', 'Chain-of-Thought', 'R-C-T-E'],
    },
  },
  {
    id: 'bai-04-together',
    index: '04',
    categoryKey: 'digital-collaboration',
    enCategoryLabel: 'DIGITAL COLLABORATION',
    enTitle: 'Setting Up and Using Online Collaboration Tools',
    enSubtitle: 'Coordinating a 6-member team across Messenger, Google Docs, and Google Drive with naming rules, version history, and role permissions.',
    enTask: 'Document personal setup and contributions in a 1-week team project using Messenger for coordination, Google Docs for co-writing, and Google Drive for storage.',
    enResult: 'Delivered 5/5 assigned tasks (100%) with pinned Messenger updates, Google Docs Suggesting/Version History logs, and a 2-level Drive structure.',
    enObstacle: 'Divergent class schedules, simultaneous editing overwrites, and inconsistent file names slowed team assembly.',
    enHandling: 'Used Messenger polls (21:30–22:30 slot), enforced Comment/Suggesting rules, and unified Drive naming as [Group]_[Task]_[Date].',
    enSteps: [
      { num: '01', label: 'Channel Setup', detail: 'Launch dedicated Messenger group with pinned deadlines and meeting polls.' },
      { num: '02', label: 'Co-authoring Docs', detail: 'Draft sections live with Comment, Suggesting, and Version History audits.' },
      { num: '03', label: 'Drive Governance', detail: 'Organize 2-level folders with Editor vs Viewer access controls.' },
      { num: '04', label: 'Progress Tracking', detail: 'Report updates 3+ times weekly and review teammates’ drafts.' },
    ],
    roadmapTags: {
      vi: ['Messenger', 'Google Docs', 'Google Drive'],
      en: ['Messenger', 'Google Docs', 'Google Drive'],
    },
  },
  {
    id: 'bai-05-create',
    index: '05',
    categoryKey: 'ai-creation',
    enCategoryLabel: 'AI CREATION',
    enTitle: 'Applying Generative AI to Design a Mental Health Infographic',
    enSubtitle: 'Pairing ChatGPT content structuring with Canva AI visual layout to produce a readable student mental well-being infographic.',
    enTask: 'Use generative AI tools responsibly to plan, draft, and visually compose an educational infographic supporting student mental health awareness.',
    enResult: 'Produced a balanced, high-contrast infographic combining concise copy, scannable visual hierarchy, and human-edited Vietnamese terminology.',
    enObstacle: 'Raw AI layouts crowded text blocks and occasionally distorted Vietnamese diacritics or tone.',
    enHandling: 'Tightened copy lengths manually, adjusted grid spacing and font pairing, and verified every visual claim before exporting.',
    enSteps: [
      { num: '01', label: 'Content Outline', detail: 'Structure key awareness pillars and actionable tips with ChatGPT.' },
      { num: '02', label: 'Visual Composition', detail: 'Generate clean layout variations and icon pairings in Canva AI.' },
      { num: '03', label: 'Human Editing', detail: 'Fix typography spacing, Vietnamese diacritics, and color contrast.' },
      { num: '04', label: 'Final Export', detail: 'Review readability for student peers and archive source assets.' },
    ],
    roadmapTags: {
      vi: ['ChatGPT', 'Canva AI', 'Infographic'],
      en: ['ChatGPT', 'Canva AI', 'Infographic'],
    },
  },
  {
    id: 'bai-06-ethics',
    index: '06',
    categoryKey: 'ai-ethics',
    enCategoryLabel: 'AI ETHICS',
    enTitle: 'Responsible Use of Artificial Intelligence in Learning & Research',
    enSubtitle: 'Analyzing academic integrity boundaries, UNESCO & University of Sydney guidelines, AI disclosure logs, and 7 personal commitment rules.',
    enTask: 'Evaluate ethical risks of generative AI in higher education (ULIS context), complete an AI-assisted English essay with prompt log, and define 7 personal rules.',
    enResult: 'Established a 6-step verification workflow, transparent English disclosure statement, and a 7-rule personal AI ethics charter plus visual infographic.',
    enObstacle: 'Fluent AI prose can mask hallucinated citations, subtle bias, or accidental over-reliance that weakens independent thinking.',
    enHandling: 'Drafted personal outlines first, verified every factual claim against original UNESCO/academic sources, and disclosed exact AI assistance scope.',
    enSteps: [
      { num: '01', label: 'Policy Review', detail: 'Compare ULIS academic expectations with University of Sydney & UNESCO guidance.' },
      { num: '02', label: 'Prompt Audit Log', detail: 'Document each English essay prompt and its exact supportive purpose.' },
      { num: '03', label: '6-Step Verification', detail: 'Read, classify, fact-check, critique, rewrite independently, and disclose.' },
      { num: '04', label: '7-Rule Charter', detail: 'Commit to purpose, independent thinking, verification, transparency, and privacy.' },
    ],
    roadmapTags: {
      vi: ['Liêm chính học thuật', '7 nguyên tắc', 'Minh bạch AI'],
      en: ['Academic Integrity', '7 Personal Rules', 'AI Disclosure'],
    },
  },
  {
    id: 'bai-07-learn',
    index: '07',
    categoryKey: 'ai-learning-materials',
    enCategoryLabel: 'AI LEARNING MATERIALS',
    enTitle: 'Applying AI to Build Personalized Foreign Language Study Materials',
    enSubtitle: 'Designing a CEFR B1+ four-skill learning package (Reading, Listening, Speaking, Writing) guided by a Human-in-the-loop review process.',
    enTask: 'Create personalized English learning resources tailored to CEFR B1+ learners across 4 language skills while auditing AI-generated exercises for accuracy.',
    enResult: 'Built an adaptable four-skill study kit with level-calibrated prompts, targeted feedback rubrics, and teacher/student review checkpoints.',
    enObstacle: 'AI exercises occasionally drifted above B1+ vocabulary levels or included unnatural phrasing in speaking dialogues.',
    enHandling: 'Constrained CEFR vocabulary explicitly, tested prompts iteratively, and refined final answer keys using a human-in-the-loop pass.',
    enSteps: [
      { num: '01', label: 'Learner Profiling', detail: 'Specify CEFR B1+ proficiency, study goals, and common learner bottlenecks.' },
      { num: '02', label: '4-Skill Generation', detail: 'Draft paired Reading, Listening, Speaking, and Writing practice tasks.' },
      { num: '03', label: 'Difficulty Calibration', detail: 'Tune vocabulary load and add concise explanation keys.' },
      { num: '04', label: 'Human-in-the-loop', detail: 'Audit tone, cultural appropriateness, and pedagogical validity.' },
    ],
    roadmapTags: {
      vi: ['CEFR B1+', 'Học liệu 4 kỹ năng', 'Human-in-the-loop'],
      en: ['CEFR B1+', '4-Skill Kit', 'Human-in-the-loop'],
    },
  },
];

export const CLOSER_LOOK_EN: Record<
  'hobbies' | 'skills' | 'goals' | 'portfolio',
  { label: string; title: string; body: string }
> = {
  hobbies: {
    label: 'Hobbies',
    title: 'Film photography & everyday observation',
    body: 'Away from the screen, I enjoy walking with a film camera and noticing small moments of human interaction. Observing light, gesture, and space sharpens how I lay out content that feels calm and readable.',
  },
  skills: {
    label: 'Skills',
    title: 'Checking nuance before concluding',
    body: 'My major trains me to weigh context, cultural bias, and credibility. Across seven weeks I practiced academic search, Harvard/APA citations, R-C-T-E prompting, and transparent team collaboration.',
  },
  goals: {
    label: 'Goals',
    title: 'Turning scattered sources into clear perspective',
    body: 'I aim to use digital tools and AI deliberately as thinking partners—helping research faster while preserving an honest, independent student voice in every final paper.',
  },
  portfolio: {
    label: 'Portfolio',
    title: 'Documenting the full trail of iteration',
    body: 'This portfolio preserves both polished outputs and authentic process artifacts: folder trees, source matrices, prompt iterations, team logs, and original PDF evidence for Weeks 1–7.',
  },
};

export const CONCLUSION_EN: Record<string, { kicker: string; title: string; body: string }> = {
  '01': {
    kicker: 'KNOWLEDGE',
    title: 'Source quality beats raw quantity',
    body: 'At first I assumed more links meant a stronger report. Comparing them side by side showed a few credible, focused sources outweigh dozens of unverified summaries.',
  },
  '02': {
    kicker: 'SKILLS',
    title: 'Ask with clear intention',
    body: 'Useful AI answers start from knowing what you actually need: critique, grammar polish, or plain explanation. Defining context and limits cuts filler dramatically.',
  },
  '03': {
    kicker: 'CHALLENGE',
    title: 'Easy to scatter across too many apps',
    body: 'During group deadlines, chatting in one app while editing drafts elsewhere caused me to nearly miss a crucial review comment right before final submission.',
  },
  '04': {
    kicker: 'FIX',
    title: 'Anchor everything to one workflow',
    body: 'I started with clean File Explorer folders, consistent ASCII naming, careful Delete vs Shift+Delete checks, and keeping all team feedback directly inside Google Docs.',
  },
  '05': {
    kicker: 'APPLICATION',
    title: 'Design breathing room for readers',
    body: 'Whether writing an academic report or designing an infographic, hierarchy, short paragraphs, and balanced contrast let readers grasp key points without fatigue.',
  },
  '06': {
    kicker: 'OUTLOOK',
    title: 'Keep your own voice with AI',
    body: 'AI speeds up outlining and language checks, yet judgment, cultural empathy, and academic responsibility always belong to the learner submitting the work.',
  },
};

export const UI_TEXT = {
  vi: {
    nav: {
      cover: 'Trang bìa',
      about: 'Giới Thiệu',
      projects: 'Dự Án',
      conclusion: 'Kết Luận',
      files: 'Tệp bài tập',
      mystery: 'Mystery Box',
    },
    controls: {
      downloadPdf: 'Tải PDF Portfolio',
      effectsOn: 'Hiệu ứng nền',
      effectsOff: 'Đã tắt hiệu ứng',
      toggleEffectsAria: 'Bật hoặc tắt hiệu ứng lửa/hạt nền',
      toggleThemeDark: 'Chuyển sang chế độ tối',
      toggleThemeLight: 'Chuyển sang chế độ sáng',
      toggleCursorOn: 'Tắt con trỏ sao vàng',
      toggleCursorOff: 'Bật con trỏ sao vàng',
      langLabel: 'Đổi ngôn ngữ Việt / Anh',
      soundOn: 'Tắt âm thanh nền',
      soundOff: 'Bật âm thanh nền ấm',
      backToTop: 'Về đầu trang',
      zoomIn: 'Phóng to',
      zoomOut: 'Thu nhỏ',
      closeLightbox: 'Đóng ảnh phóng to',
    },
    cover: {
      topLeft: 'PORTFOLIO CÁ NHÂN',
      topCenterName: 'NGUYỄN TUẤN HƯNG',
      topRight: 'ULIS • VNU',
      subtitleLine1: '( NHẬP MÔN CÔNG NGHỆ SỐ',
      subtitleLine2: 'VÀ ỨNG DỤNG TRÍ TUỆ NHÂN TẠO )',
      greeting: 'Xin chào, mình là',
      welcomePrefix: 'Chào mừng đến với',
      welcomeHighlight: 'Portfolio cá nhân',
      welcomeSuffix: 'của mình',
      enterBtn: 'Vào xem portfolio',
      effectsBadgeOff: 'Chế độ tiết kiệm hiệu ứng',
    },
    about: {
      kicker: 'Hồ sơ học tập · ULIS VNU',
      stamp: 'Giới thiệu',
      heading1: 'Giới',
      heading2: 'Thiệu',
      aboutMeKicker: 'Đôi dòng về mình',
      bio1: 'Mình là Nguyễn Tuấn Hưng, sinh viên ngành Tâm lý học giáo dục liên văn hóa tại ULIS-VNU. Mình luôn tò mò cách ngôn ngữ, bối cảnh văn hóa và trải nghiệm sống tạo nên cách mỗi người hiểu một thông điệp — và khi học các công cụ số, mình nhận ra việc tổ chức ý tưởng rõ ràng cũng ảnh hưởng mạnh mẽ đến cảm giác của người đọc.',
      bio2: 'Xuyên suốt học phần này, mình rèn thói quen làm việc có hệ thống hơn: biết chọn lọc nguồn học thuật đáng tin, đặt yêu cầu mạch lạc khi trao đổi với AI và giữ lại trọn vẹn dấu vết từng lần chỉnh sửa để tự nhìn lại quá trình tiến bộ.',
      mssv: 'Mã số sinh viên',
      majorLabel: 'Ngành học',
      majorValue: 'Tâm lý học giáo dục liên văn hóa',
      schoolLabel: 'Trường',
      schoolValue: 'Trường Đại học Ngoại ngữ — ĐHQGHN (ULIS-VNU)',
      courseLabel: 'Học phần',
      courseValue: 'Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo',
      noteLabel: 'Ghi chú',
      noteQuote: '“Quan sát chậm một chút. Hiểu sâu thêm một tầng.”',
      factsLabel: 'Điểm nhanh',
      fact1Label: 'Cơ sở học tập',
      fact1Val: 'ULIS — ĐHQGHN',
      fact2Label: 'Thú vui ngoài giờ',
      fact2Val: 'Ảnh phim & quan sát phố',
      fact3Label: 'Hướng quan tâm',
      fact3Val: 'Tâm lý học & học tập cùng AI',
      closerKicker: 'Hồ sơ mở rộng · Chạm để mở từng mục',
      closerHeading1: 'Nhìn',
      closerHeading2: 'gần hơn',
      frameLabel: 'KHUNG',
      openBadge: 'ĐANG MỞ',
    },
    roadmap: {
      kicker: 'Hành trình 7 tuần thực hành',
      title1: 'Lộ trình',
      title2: 'Năng lực số',
      subtitle: 'Tuần 1 → Tuần 7 · Chạm vào từng mốc để mở chi tiết bài tập và minh chứng gốc.',
      completed: '7 / 7 hoàn tất',
      weekLabel: 'Tuần',
      doneLabel: 'Hoàn tất',
    },
    projects: {
      kicker: 'Bộ sưu tập',
      unit: 'bài thực hành',
      heading1: 'Dự',
      heading2: 'Án',
      rackTab: 'Chồng thẻ',
      indexTab: 'Mục lục',
      flipBack: 'Lật mặt sau',
      flipFront: 'Lật mặt trước',
      backLabel: 'Mặt sau',
      cardLabel: 'THẺ',
      tapToClose: 'Chạm để úp lại',
      openArticle: 'Đọc bài',
      openFull: 'Mở bài đầy đủ',
      searchPlaceholder: 'Tìm tuần, chủ đề hoặc kỹ năng (VD: Prompt, Google Drive, Harvard)…',
      clearFilter: 'Xóa bộ lọc',
      showingCount: (shown: number, total: number) => `Đang hiển thị ${shown}/${total} bài tập`,
      emptyTitle: 'Không tìm thấy bài tập phù hợp',
      emptyDesc: 'Hãy thử từ khóa khác (có dấu hoặc không dấu) hoặc chọn lại bộ lọc “Tất cả”.',
    },
    detail: {
      issuePrefix: 'Bản in số',
      backToProjects: 'Dự Án',
      nextArticle: 'Bài sau',
      prevArticle: 'Bài trước',
      printSingle: 'Xem PDF / In',
      fontSizeLabel: 'Cỡ chữ',
      shortcutHint: 'Phím tắt: ← / → đổi tuần · Esc quay lại',
      taskLabel: 'Đề bài / Mục tiêu',
      stepsLabel: 'Quy trình thực hiện',
      resultLabel: 'Kết quả đạt được',
      obstacleLabel: 'Khó khăn gặp phải',
      handlingLabel: 'Cách khắc phục',
      evidenceLabel: 'Minh chứng đính kèm',
    },
    conclusion: {
      kicker: 'Nhật ký sau học phần',
      heading1: 'Kết',
      heading2: 'Luận',
      noteTag: '( Ghi chú cuối kỳ )',
      reread: 'Đọc lại bài',
      plateKicker: 'Thử chồng 3 lớp sắc độ',
      plateQuote: 'Công nghệ không thay thế cách nghĩ — nó mở rộng cách một người sắp xếp và chia sẻ góc nhìn của mình.',
      plateHint: 'Chạm vào từng bản màu để bật hoặc tắt lớp in trên khung trưng bày.',
      plateTitle1: 'Góc nhỏ',
      plateTitle2: 'của mình.',
      plates: { troi: 'Hổ phách', do: 'Đỏ sẫm', den: 'Đen tuyền' },
      exportBannerTitle: 'Xuất toàn bộ Portfolio thành tệp PDF chuẩn A4',
      contactKicker: 'Liên hệ & Chia sẻ nhanh',
      contactTitle: 'Kết nối & mã QR truy cập Portfolio',
      copyEmail: 'Sao chép email',
      emailCopied: 'Đã sao chép email!',
      downloadQr: 'Tải mã QR',
      qrHint: 'Quét để mở trực tiếp portfolio trên điện thoại hoặc chèn vào slide thuyết trình.',
    },
    gratitude: {
      kicker: 'GỬI LỜI CẢM ƠN · 2026',
      title: 'Thư tri ân môn học',
      para1: 'Em xin gửi lời cảm ơn chân thành đến giảng viên học phần Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo đã xây dựng lộ trình học trực tuyến mạch lạc, hệ thống học liệu rõ ràng cùng những hướng dẫn và phản hồi kịp thời xuyên suốt khóa học. Đồng thời, em cũng cảm ơn các bạn trong lớp đã phối hợp ăn ý và hỗ trợ nhau hiệu quả qua các hoạt động làm việc nhóm trực tuyến.',
      para2: 'Qua bảy bài tập thực tế, điều quý giá nhất em nhận được không chỉ là kỹ năng dùng công cụ số hay viết prompt hiệu quả, mà là ý thức giữ vững liêm chính học thuật và sử dụng AI một cách tỉnh táo, có trách nhiệm. Hành trang này chắc chắn sẽ theo em trong suốt chặng đường học tập và nghiên cứu phía trước.',
      signOff: 'Nguyễn Tuấn Hưng · MSSV 26042489 · QH2026',
      replaySignature: 'Vẽ lại chữ ký',
    },
    files: {
      kicker: 'Lưu trữ minh chứng gốc',
      heading1: 'Tệp',
      heading2: 'bài tập',
      subtitle: 'Toàn bộ bài tập của mình được lưu ở đây. Bấm vào thư mục để mở.',
      openFolder: 'Mở thư mục bài tập',
      closeFolder: 'Thu gọn thư mục bài tập',
      drawerTitle: 'Thư mục bài tập tuần 1 – 7',
      downloadZip: 'Tải trọn bộ 7 PDF gốc (.zip)',
      packagingZip: 'Đang đóng gói...',
      zipError: 'Không thể đóng gói tệp .zip lúc này. Bạn có thể tải từng tệp bên dưới.',
      viewPdf: 'Xem PDF',
      openPage: 'Mở bài',
      downloadPdf: 'Tải PDF',
      pages: 'trang',
      week: 'Tuần',
    },
    footer: {
      copyEmailShort: 'Email',
      copiedShort: 'Đã chép',
    },
  },
  en: {
    nav: {
      cover: 'Cover',
      about: 'About',
      projects: 'Projects',
      conclusion: 'Conclusion',
      files: 'Assignment Files',
      mystery: 'Mystery Box',
    },
    controls: {
      downloadPdf: 'Download PDF Portfolio',
      effectsOn: 'Background Effects',
      effectsOff: 'Effects Off',
      toggleEffectsAria: 'Toggle background fire and particle effects',
      toggleThemeDark: 'Switch to dark mode',
      toggleThemeLight: 'Switch to light mode',
      toggleCursorOn: 'Disable star reticle cursor',
      toggleCursorOff: 'Enable star reticle cursor',
      langLabel: 'Switch language Vietnamese / English',
      soundOn: 'Mute ambient sound',
      soundOff: 'Enable warm ambient sound',
      backToTop: 'Back to top',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      closeLightbox: 'Close preview',
    },
    cover: {
      topLeft: 'PERSONAL PORTFOLIO',
      topCenterName: 'NGUYỄN TUẤN HƯNG',
      topRight: 'ULIS • VNU',
      subtitleLine1: '( INTRODUCTION TO DIGITAL TECHNOLOGY',
      subtitleLine2: 'AND AI APPLICATIONS )',
      greeting: 'Hello, I am',
      welcomePrefix: 'Welcome to my',
      welcomeHighlight: 'Personal Portfolio',
      welcomeSuffix: '',
      enterBtn: 'Explore Portfolio',
      effectsBadgeOff: 'Lightweight mode active',
    },
    about: {
      kicker: 'Student Dossier · ULIS VNU',
      stamp: 'About Me',
      heading1: 'About',
      heading2: 'Me',
      aboutMeKicker: 'A short note about me',
      bio1: 'I am Nguyen Tuan Hung, majoring in Intercultural Educational Psychology at ULIS-VNU. I am deeply curious about how language, cultural context, and lived experience shape how people interpret messages—and how structured digital work improves clarity for readers.',
      bio2: 'Throughout this course, I built more systematic habits: evaluating credible academic sources, crafting structured prompts when working with AI, and preserving full revision trails so I can reflect honestly on progress.',
      mssv: 'Student ID',
      majorLabel: 'Major',
      majorValue: 'Intercultural Educational Psychology',
      schoolLabel: 'University',
      schoolValue: 'University of Languages & International Studies — VNU (ULIS)',
      courseLabel: 'Course',
      courseValue: 'Introduction to Digital Technology & AI Applications',
      noteLabel: 'Note',
      noteQuote: '“Observe a little slower. Understand one layer deeper.”',
      factsLabel: 'Quick Facts',
      fact1Label: 'Campus',
      fact1Val: 'ULIS — VNU Hanoi',
      fact2Label: 'Off-screen Hobby',
      fact2Val: 'Film photography & street observation',
      fact3Label: 'Focus Area',
      fact3Val: 'Psychology & AI-assisted learning',
      closerKicker: 'Extended profile · Tap each panel',
      closerHeading1: 'A closer',
      closerHeading2: 'look',
      frameLabel: 'PANEL',
      openBadge: 'OPEN',
    },
    roadmap: {
      kicker: '7-Week Practice Journey',
      title1: 'Digital Competency',
      title2: 'Roadmap',
      subtitle: 'Week 1 → Week 7 · Click any milestone to open that week’s detailed report and original evidence.',
      completed: '7 / 7 completed',
      weekLabel: 'Week',
      doneLabel: 'Completed',
    },
    projects: {
      kicker: 'Collection',
      unit: 'assignments',
      heading1: 'Pro',
      heading2: 'jects',
      rackTab: 'Card Deck',
      indexTab: 'Index Grid',
      flipBack: 'Flip to details',
      flipFront: 'Flip to cover',
      backLabel: 'Back',
      cardLabel: 'CARD',
      tapToClose: 'Tap to flip back',
      openArticle: 'Open',
      openFull: 'Open full report',
      searchPlaceholder: 'Search week, title, topic, or skill (e.g., Prompt, Google Drive, Harvard)…',
      clearFilter: 'Clear filter',
      showingCount: (shown: number, total: number) => `Showing ${shown}/${total} assignments`,
      emptyTitle: 'No matching assignments found',
      emptyDesc: 'Try a different keyword (accented or unaccented) or reset the filter to “All”.',
    },
    detail: {
      issuePrefix: 'Issue',
      backToProjects: 'Projects',
      nextArticle: 'Next Week',
      prevArticle: 'Previous Week',
      printSingle: 'View PDF / Print',
      fontSizeLabel: 'Text size',
      shortcutHint: 'Shortcuts: ← / → switch week · Esc back to grid',
      taskLabel: 'Task / Objective',
      stepsLabel: 'Workflow Steps',
      resultLabel: 'Key Result',
      obstacleLabel: 'Challenge Encountered',
      handlingLabel: 'Solution Applied',
      evidenceLabel: 'Attached Original Evidence',
    },
    conclusion: {
      kicker: 'End-of-course reflections',
      heading1: 'Con',
      heading2: 'clusion',
      noteTag: '( Final Notes )',
      reread: 'Revisit Week',
      plateKicker: 'Interactive 3-plate overprint',
      plateQuote: 'Technology does not replace thinking — it expands how clearly a person organizes and shares perspective.',
      plateHint: 'Click each ink plate to toggle layers on the display frame.',
      plateTitle1: 'My quiet',
      plateTitle2: 'corner.',
      plates: { troi: 'Amber', do: 'Crimson', den: 'Obsidian' },
      exportBannerTitle: 'Export Full A4 Portfolio PDF',
      contactKicker: 'Quick Contact & Share',
      contactTitle: 'Connect & Portfolio QR Code',
      copyEmail: 'Copy Email',
      emailCopied: 'Email copied!',
      downloadQr: 'Download QR',
      qrHint: 'Scan to open the portfolio on mobile or place directly inside printed reports and slides.',
    },
    gratitude: {
      kicker: 'WITH GRATITUDE · 2026',
      title: 'Gratitude Note',
      para1: 'I would like to express my sincere thanks to the lecturer of Introduction to Digital Technology and AI Applications for designing a clear online curriculum, well-structured materials, and timely remote guidance throughout the course. I am also grateful to my classmates for collaborating smoothly and supporting one another across our online group milestones.',
      para2: 'Across these seven assignments, the most meaningful takeaway has been more than digital tools or structured prompting—it has been the commitment to academic integrity and mindful, responsible AI use. These habits will stay with me throughout the rest of my studies and research.',
      signOff: 'Nguyễn Tuấn Hưng · MSSV 26042489 · QH2026',
      replaySignature: 'Replay signature',
    },
    files: {
      kicker: 'Original Evidence Archive',
      heading1: 'Assignment',
      heading2: 'Files',
      subtitle: 'All 7 original PDF assignments are stored here. Click the folder to open.',
      openFolder: 'Open assignment folder',
      closeFolder: 'Collapse assignment folder',
      drawerTitle: 'Assignment Folder (Weeks 1 – 7)',
      downloadZip: 'Download All 7 Original PDFs (.zip)',
      packagingZip: 'Packaging...',
      zipError: 'Could not bundle the .zip archive right now. You can still download individual PDFs below.',
      viewPdf: 'View PDF',
      openPage: 'Open Week',
      downloadPdf: 'Download PDF',
      pages: 'pages',
      week: 'Week',
    },
    footer: {
      copyEmailShort: 'Email',
      copiedShort: 'Copied',
    },
  },
} as const;
