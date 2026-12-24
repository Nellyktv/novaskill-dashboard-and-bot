import { expect, it } from 'vitest';

import {
  getDecisionFacts,
  getFlowFacts,
  getFunnelFacts,
  getGrowth,
  getModelFacts,
  getReportFacts,
  getSpeedFacts,
  getTimingFacts,
} from './metrics.ts';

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

it('собирает факты страницы из функций отдельных блоков', () => {
  expect(getReportFacts()).toEqual({
    decision: getDecisionFacts(),
    model: getModelFacts(),
    ...getFlowFacts(),
    ...getTimingFacts(),
    ...getSpeedFacts(),
    ...getFunnelFacts(),
  });
});

it('согласует общие значения между блоками', () => {
  const decision = getDecisionFacts();
  const { performance } = getSpeedFacts();
  expect(performance.median).toBe(decision.time);
  expect(performance.managers).toBe(decision.actual);
  expect(getTimingFacts().share).toBe(decision.share);
  expect(getModelFacts().reserve).toBe(decision.reserve);
  expect(getModelFacts().alternative).toBe(9);
});
