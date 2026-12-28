import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createNextAssignmentIndex,
  deriveShortBrand,
  filterAssignments,
  getPortfolioSummary,
  parsePortfolioImport,
  parseToolsInput,
  serializePortfolioExport,
  skillLevelScore,
  validateAssignmentDraft,
  validateFeedbackDraft,
  validateProfile,
} from './portfolio';
import { SEED_PORTFOLIO } from '../data/seedPortfolio';

test('deriveShortBrand returns concise two-word display mark for Vietnamese names', () => {
  assert.equal(deriveShortBrand('Nguyễn Tuấn Hưng'), 'Tuấn Hưng');
  assert.equal(deriveShortBrand('Lê Anh'), 'Lê Anh');
  assert.equal(deriveShortBrand('   '), 'Portfolio');
});

test('filterAssignments filters accurately by category and search query', () => {
  const all = filterAssignments(SEED_PORTFOLIO.assignments, 'all');
  assert.equal(all.length, 6);

  const dataOnly = filterAssignments(SEED_PORTFOLIO.assignments, 'du-lieu-bang-tinh');
  assert.equal(dataOnly.length, 1);
  assert.equal(dataOnly[0].id, 'phan-tich-du-lieu-bang-tinh');

  const queryMatch = filterAssignments(SEED_PORTFOLIO.assignments, 'all', 'Zotero');
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].index, '05');

  const empty = filterAssignments(SEED_PORTFOLIO.assignments, 'da-phuong-tien', 'khong-ton-tai');
  assert.equal(empty.length, 0);
});

test('getPortfolioSummary computes assignment and skill counts accurately', () => {
  const summary = getPortfolioSummary(SEED_PORTFOLIO.assignments, SEED_PORTFOLIO.skills);
  assert.equal(summary.assignmentCount, 6);
  assert.equal(summary.skillGroupCount, 3);
  assert.equal(summary.totalSkills, 9);
  assert.equal(summary.masteredCount, 4);
});

test('validateProfile rejects missing name, studentId, bad email, and unsafe URL', () => {
  const errors = validateProfile({
    ...SEED_PORTFOLIO.profile,
    fullName: '',
    studentId: ' ',
    email: 'invalid-email',
    githubUrl: 'javascript:alert(1)',
  });
  assert.ok(errors.fullName);
  assert.ok(errors.studentId);
  assert.ok(errors.email);
  assert.ok(errors.githubUrl);

  const valid = validateProfile(SEED_PORTFOLIO.profile);
  assert.deepEqual(valid, {});
});

test('validateAssignmentDraft validates required fields and URL protocol', () => {
  const invalid = validateAssignmentDraft({
    title: 'ab',
    subtitle: '',
    category: 'thong-tin-tai-lieu',
    weekLabel: '',
    completedDate: '12/2026',
    toolsText: '',
    objective: '',
    summary: '',
    reflection: '',
    externalUrl: 'ftp://example.com/file',
  });
  assert.ok(invalid.title);
  assert.ok(invalid.weekLabel);
  assert.ok(invalid.summary);
  assert.ok(invalid.externalUrl);

  const valid = validateAssignmentDraft({
    title: 'Báo cáo thực hành tuần 15',
    subtitle: 'Tổng kết học phần',
    category: 'ai-an-toan-so',
    weekLabel: 'Tuần 15',
    completedDate: '12/2026',
    toolsText: 'Google Docs, Canva',
    objective: 'Tổng kết kỹ năng số',
    summary: 'Bản tổng hợp các kỹ năng đạt được sau một học kỳ.',
    reflection: 'Rất hữu ích',
    externalUrl: 'https://example.com/report',
  });
  assert.deepEqual(valid, {});
});

test('validateFeedbackDraft checks name, email, and message length', () => {
  const errors = validateFeedbackDraft({
    authorName: 'A',
    authorEmail: 'wrong',
    role: 'Giảng viên',
    message: 'Ngắn',
  });
  assert.ok(errors.authorName);
  assert.ok(errors.authorEmail);
  assert.ok(errors.message);
});

test('parseToolsInput trims, deduplicates, and supplies fallback label', () => {
  assert.deepEqual(parseToolsInput('Excel, Google Sheets, Excel,  '), ['Excel', 'Google Sheets']);
  assert.deepEqual(parseToolsInput('   '), ['Tự thực hành']);
});

test('createNextAssignmentIndex formats sequential padded numbers', () => {
  assert.equal(createNextAssignmentIndex(SEED_PORTFOLIO.assignments), '07');
});

test('serializePortfolioExport and parsePortfolioImport round-trip safely', () => {
  const raw = serializePortfolioExport(SEED_PORTFOLIO);
  const parsed = parsePortfolioImport(raw);
  assert.ok(parsed);
  assert.equal(parsed.profile.studentId, SEED_PORTFOLIO.profile.studentId);
  assert.equal(parsed.assignments.length, SEED_PORTFOLIO.assignments.length);
  assert.equal(parsePortfolioImport('{broken-json'), null);
  assert.equal(parsePortfolioImport('{"hello":"world"}'), null);
});

test('skillLevelScore maps qualitative Vietnamese levels deterministically', () => {
  assert.equal(skillLevelScore('Thành thạo'), 90);
  assert.equal(skillLevelScore('Khá'), 70);
  assert.equal(skillLevelScore('Đang rèn luyện'), 48);
});
