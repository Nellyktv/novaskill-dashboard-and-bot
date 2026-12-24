import { expect, it } from 'vitest';

import { getGrowth, getReportFacts } from './metrics.ts';

it('сверяет рост, конверсию и время пика с исходными данными', () => {
  expect(getGrowth('contacts')).toBe('91\u00a0%');
  expect(getGrowth('requests')).toBe('100\u00a0%');
  const facts = getReportFacts();
  expect(facts.conversion.ratio).toBe('6,1');
  expect(facts.ratio).toBe('9,8');
  expect(facts.window).toEqual({ start: '18:30', end: '22:30' });
  expect(facts.decision).toMatchObject({
    actual: '9,2',
    required: 7,
    base: 10,
    total: 12,
    time: '8 ч 40 мин',
  });
});
