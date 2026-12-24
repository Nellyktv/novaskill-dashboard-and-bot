import { expect, it } from 'vitest';

import { formatMoscowDate } from './formatMoscowDate.ts';

it.each([
  ['2026-06-30T12:04:05Z', '30.06.2026, 15:04:05'],
  ['2026-12-31T21:00:00Z', '01.01.2027, 00:00:00'],
])('форматирует %s по московскому времени', (date, expected) => {
  expect(formatMoscowDate(new Date(date))).toBe(expected);
});
