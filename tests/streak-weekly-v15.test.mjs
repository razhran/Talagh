import assert from 'node:assert/strict';
import {
  WEEKLY_STREAK_SKIP_LIMIT,
  weekStart,
  weeklyLessonCount,
  weeklyStreakSkipsUsed,
  weeklyStreakSkipBalance,
  canUseWeeklyStreakSkip,
  consecutiveDays
} from '../js/engine.js';

assert.equal(WEEKLY_STREAK_SKIP_LIMIT, 3);
assert.equal(weekStart('2026-11-29'), '2026-11-29'); // Sunday
assert.equal(weekStart('2026-12-05'), '2026-11-29'); // Saturday

const week = [
  { id: '2026-11-29', completed: true },
  { id: '2026-11-30', streakSkipped: true },
  { id: '2026-12-01', completed: true },
  { id: '2026-12-02', streakSkipped: true }
];
assert.equal(weeklyLessonCount(week, '2026-12-03'), 2);
assert.equal(weeklyStreakSkipsUsed(week, '2026-12-03'), 2);
assert.equal(weeklyStreakSkipBalance(week, '2026-12-03'), 1);
assert.equal(canUseWeeklyStreakSkip(week, '2026-12-03'), true);

const fullAllowance = [
  ...week,
  { id: '2026-12-03', streakSkipped: true }
];
assert.equal(weeklyStreakSkipBalance(fullAllowance, '2026-12-04'), 0);
assert.equal(canUseWeeklyStreakSkip(fullAllowance, '2026-12-04'), false);

// A skip can only be used if four lesson days can still be completed that week.
assert.equal(canUseWeeklyStreakSkip([], '2026-12-05'), false); // Saturday
assert.equal(canUseWeeklyStreakSkip([{ id: '2026-12-05', completed: true }], '2026-12-05'), false);
assert.equal(canUseWeeklyStreakSkip([{ id: '2026-12-05', streakSkipped: true }], '2026-12-05'), false);

// The allowance resets at the next Sunday.
assert.equal(weekStart('2026-12-06'), '2026-12-06');
assert.equal(weeklyStreakSkipBalance(fullAllowance, '2026-12-06'), 3);
assert.equal(weeklyLessonCount(fullAllowance, '2026-12-06'), 0);

// Both completed lessons and deliberately skipped days preserve consecutive streak days.
assert.equal(consecutiveDays([
  { id: '2026-11-29', completed: true },
  { id: '2026-11-30', streakSkipped: true },
  { id: '2026-12-01', completed: true }
], '2026-12-01'), 3);
assert.equal(consecutiveDays([
  { id: '2026-11-29', completed: true },
  { id: '2026-11-30', streakSkipped: true }
], '2026-12-01'), 2);

console.log('Weekly streak skip allowance tests passed.');
