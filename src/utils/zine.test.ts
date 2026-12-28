import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countActiveInkLayers,
  getAccentForTheme,
  getCarouselOffset,
  getSurfaceForTheme,
  padTwoDigits,
  parseThemeMode,
  parseZineState,
  serializeZineState,
  toggleInkLayer,
  toggleThemeMode,
  validateNewProjectDraft,
  validateZineProfile,
  wrapIndex,
} from './zine';
import { SEED_ZINE } from '../data/seedZine';

test('wrapIndex wraps safely in both directions', () => {
  assert.equal(wrapIndex(0, 6), 0);
  assert.equal(wrapIndex(-1, 6), 5);
  assert.equal(wrapIndex(6, 6), 0);
  assert.equal(wrapIndex(8, 6), 2);
  assert.equal(wrapIndex(3, 0), 0);
});

test('getCarouselOffset computes shortest signed offset for 5-card fan', () => {
  assert.equal(getCarouselOffset(0, 0, 6), 0);
  assert.equal(getCarouselOffset(1, 0, 6), 1);
  assert.equal(getCarouselOffset(5, 0, 6), -1);
  assert.equal(getCarouselOffset(4, 0, 6), -2);
  assert.equal(getCarouselOffset(2, 0, 6), 2);
  assert.equal(getCarouselOffset(0, 5, 6), 1);
});

test('toggleInkLayer flips only the targeted dress-code layer', () => {
  const initial = { troi: true, do: true, den: true };
  assert.equal(countActiveInkLayers(initial), 3);

  const withoutRed = toggleInkLayer(initial, 'do');
  assert.deepEqual(withoutRed, { troi: true, do: false, den: true });
  assert.equal(countActiveInkLayers(withoutRed), 2);

  const restored = toggleInkLayer(withoutRed, 'do');
  assert.deepEqual(restored, initial);
});

test('validateZineProfile flags missing required student fields', () => {
  const bad = validateZineProfile({
    ...SEED_ZINE.profile,
    fullName: '',
    studentId: '  ',
    school: '',
    courseName: '',
  });
  assert.ok(bad.fullName);
  assert.ok(bad.studentId);
  assert.ok(bad.school);
  assert.ok(bad.courseName);
  assert.deepEqual(validateZineProfile(SEED_ZINE.profile), {});
});

test('validateNewProjectDraft enforces title, posterWord, and description', () => {
  const bad = validateNewProjectDraft({
    title: 'ab',
    posterWord: '',
    categoryLabel: 'GHI CHÚ',
    subtitle: '',
    questionHeadline: '',
    taskDescription: '',
    artId: 'archive',
  });
  assert.ok(bad.title);
  assert.ok(bad.posterWord);
  assert.ok(bad.taskDescription);

  const ok = validateNewProjectDraft({
    title: 'Tổng kết kỹ năng đọc hiểu số',
    posterWord: 'Notes',
    categoryLabel: 'GHI CHÚ',
    subtitle: 'Tuần 14',
    questionHeadline: 'Cách ghi chú hiệu quả?',
    taskDescription: 'Tóm tắt lại phương pháp Cornell và kiểm chứng nguồn.',
    artId: 'sources',
  });
  assert.deepEqual(ok, {});
});

test('padTwoDigits formats single digits with leading zero', () => {
  assert.equal(padTwoDigits(1), '01');
  assert.equal(padTwoDigits(12), '12');
  assert.equal(padTwoDigits(-2), '00');
});

test('serializeZineState and parseZineState round-trip safely', () => {
  const json = serializeZineState(SEED_ZINE);
  const parsed = parseZineState(json);
  assert.ok(parsed);
  assert.equal(parsed.projects.length, 7);
  assert.equal(parsed.profile.studentId, SEED_ZINE.profile.studentId);
  assert.equal(parseZineState('not-json'), null);
  assert.equal(parseZineState('{"projects": []}'), null);
});

test('theme helpers toggle mode and keep obsidian amber-crimson accents high-contrast', () => {
  assert.equal(parseThemeMode(null), 'dark');
  assert.equal(parseThemeMode('invalid'), 'dark');
  assert.equal(parseThemeMode('light'), 'light');
  assert.equal(toggleThemeMode('light'), 'dark');
  assert.equal(toggleThemeMode('dark'), 'light');

  const darkIvoryAccent = getAccentForTheme('den', 'dark');
  assert.equal(darkIvoryAccent.hex, '#FFF7ED');
  assert.equal(darkIvoryAccent.onAccent, '#0B0605');

  const lightCrimsonAccent = getAccentForTheme('do', 'light');
  assert.equal(lightCrimsonAccent.hex, '#C81E2E');
  assert.equal(lightCrimsonAccent.onAccent, '#FFF7ED');

  const darkAmberCard = getSurfaceForTheme('#E0F2FE', '#0284C7', 'dark');
  assert.equal(darkAmberCard.accent, '#F59E0B');
  assert.equal(darkAmberCard.text, '#FFF7ED');

  const darkCrimsonCard = getSurfaceForTheme('#FEE2E2', '#E11D2E', 'dark');
  assert.equal(darkCrimsonCard.accent, '#F87171');
  assert.equal(darkCrimsonCard.text, '#FFF7ED');
});
