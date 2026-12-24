// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { CURRENT_PERIOD } from '../../../shared/data/novaskill.ts';
import { SLIDER } from '../ReportPage.constants.ts';
import { useReportScenario } from './useReportScenario.ts';

const INITIAL_STATE = {
  period: CURRENT_PERIOD,
  funnel: 'warm',
  managersPerShift: SLIDER.initial,
  isRecommendationOpen: false,
};

afterEach(cleanup);

it('начинает с текущего месяца, тёплых контактов и закрытой рекомендации', () => {
  const { result } = renderHook(useReportScenario);
  expect(result.current).toMatchObject(INITIAL_STATE);
});

it('меняет только месяц', () => {
  const { result } = renderHook(useReportScenario);
  act(() => result.current.setPeriod('june'));
  expect(result.current).toMatchObject({ ...INITIAL_STATE, period: 'june' });
});

it('меняет только тип обращения', () => {
  const { result } = renderHook(useReportScenario);
  act(() => result.current.setFunnel('hot'));
  expect(result.current).toMatchObject({ ...INITIAL_STATE, funnel: 'hot' });
});

it('меняет только численность смены', () => {
  const { result } = renderHook(useReportScenario);
  act(() => result.current.setManagersPerShift(SLIDER.min));
  expect(result.current).toMatchObject({ ...INITIAL_STATE, managersPerShift: SLIDER.min });
});

it('открывает и закрывает рекомендацию, сохраняя выбранный сценарий', () => {
  const { result } = renderHook(useReportScenario);
  act(() => result.current.setPeriod('july'));
  act(() => result.current.openRecommendation());
  expect(result.current).toMatchObject({
    ...INITIAL_STATE,
    period: 'july',
    isRecommendationOpen: true,
  });
  act(() => result.current.closeRecommendation());
  expect(result.current).toMatchObject({ ...INITIAL_STATE, period: 'july' });
});
