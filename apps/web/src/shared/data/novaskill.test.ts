import { expect, it } from 'vitest';

import { EVENING, FLOW } from './novaskill.ts';

const OUTSIDE_PEAK_SHARE = 36;
const FULL_SHARE = 100;
const HOURS_PER_DAY = 24;

it('доли контактов в вечерний пик и вне него в сумме дают 100 %', () => {
  expect(EVENING.share + OUTSIDE_PEAK_SHARE).toBe(FULL_SHARE);
});

it('содержит данные за три месяца', () => {
  expect(Object.keys(FLOW)).toHaveLength(3);
});

it('в августе контактов больше, чем в июне', () => {
  expect(FLOW.august.contacts).toBeGreaterThan(FLOW.june.contacts);
});

it('вечерний пик начинается и заканчивается в пределах одних суток', () => {
  expect(EVENING.start).toBeGreaterThanOrEqual(0);
  expect(EVENING.start).toBeLessThan(EVENING.end);
  expect(EVENING.end).toBeLessThanOrEqual(HOURS_PER_DAY);
});
