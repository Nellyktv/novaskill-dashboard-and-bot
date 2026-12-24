import { describe, expect, it } from 'vitest';

import { formatHours, formatNumber, formatPercent, formatTime } from './format.ts';

describe('formatTime', () => {
  it.each([
    [8, '08:00'],
    [8 + 40 / 60, '08:40'],
    [8.9999, '09:00'],
    [0, '00:00'],
  ] as const)('форматирует %f как %s', (hour, expected) => {
    expect(formatTime(hour)).toBe(expected);
  });

  it('округляет время после 23:59 до конца шкалы суток — 24:00', () => {
    expect(formatTime(23.995)).toBe('24:00');
    expect(formatTime(24)).toBe('24:00');
  });
});

it('formatNumber разделяет тысячи неразрывным пробелом и округляет до десятых', () => {
  expect(formatNumber(12345.67)).toBe('12\u00a0345,7');
  expect(formatNumber(8)).toBe('8');
});

it('formatHours всегда выводит один знак после запятой', () => {
  expect(formatHours(8)).toBe('8,0');
  expect(formatHours(6.25)).toBe('6,3');
});

it('formatPercent ставит неразрывный пробел перед знаком процента', () => {
  expect(formatPercent(12.3)).toBe('12,3\u00a0%');
});
