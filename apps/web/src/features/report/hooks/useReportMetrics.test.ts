// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import { CURRENT_PERIOD, FLOW, FUNNELS } from '../../../shared/data/novaskill.ts';
import { t } from '../../../shared/i18n/t.ts';
import type { PeriodKey } from '../../../shared/types/report.ts';
import { formatHours } from '../../../shared/utils/format.ts';
import {
  calcBaseStaff,
  calcDailyHours,
  calcLoad,
  calcPerShift,
  calcStaffWithReserve,
  getLoadStatus,
  getShiftPresets,
} from '../../../shared/utils/staffing.ts';
import { PERIOD_OPTIONS, SHIFT_KEYS, SLIDER, STAGE_KEYS } from '../ReportPage.constants.ts';
import { useReportMetrics, type Metrics } from './useReportMetrics.ts';
import { useReportScenario } from './useReportScenario.ts';

afterEach(cleanup);

const renderMetrics = () =>
  renderHook(() => {
    const scenario = useReportScenario();
    const metrics = useReportMetrics(scenario);
    return { scenario, metrics };
  }).result;

const checkStaffing = (metrics: Metrics, period: PeriodKey, managers: number) => {
  const daily = calcDailyHours(period);
  const shift = calcPerShift(daily);
  const base = calcBaseStaff(shift);
  const load = calcLoad(daily, managers);
  const status = getLoadStatus(load);

  expect(metrics.kpis.map(({ value }) => value)).toEqual([
    FLOW[period].contacts,
    FLOW[period].requests,
    formatHours(daily),
    shift,
  ]);
  expect(metrics.staff.map(({ value }) => value)).toEqual([
    shift,
    base,
    calcStaffWithReserve(base),
  ]);
  expect(metrics.load).toBe(t('hours', { value: formatHours(load) }));
  expect(metrics.status).toBe(status);
  expect(metrics.hint).toBe(t(`${status}Hint`));
};

it('показывает начальную нагрузку и меняет этапы при выборе горячих заявок', () => {
  const result = renderMetrics();
  checkStaffing(result.current.metrics, CURRENT_PERIOD, SLIDER.initial);
  const stages = () => result.current.metrics.stages.map(({ value }) => value);
  expect(stages()).toEqual(STAGE_KEYS.map((key) => FUNNELS.warm[key]));
  act(() => result.current.scenario.setFunnel('hot'));
  expect(stages()).toEqual(STAGE_KEYS.map((key) => FUNNELS.hot[key]));
});

it.each(PERIOD_OPTIONS)('сверяет штат, быстрые сценарии и дефицит за $key', ({ key: period }) => {
  const result = renderMetrics();
  act(() => result.current.scenario.setPeriod(period));
  const presets = getShiftPresets(calcDailyHours(period));
  checkStaffing(result.current.metrics, period, SLIDER.initial);

  for (const labelKey of SHIFT_KEYS) {
    const managers = presets[labelKey];
    expect(result.current.metrics.shiftOptions).toContainEqual(
      expect.objectContaining({ labelKey, key: managers }),
    );
    act(() => result.current.scenario.setManagersPerShift(managers));
    checkStaffing(result.current.metrics, period, managers);
  }

  const belowMinimum = presets.minimum - SLIDER.step;
  act(() => result.current.scenario.setManagersPerShift(belowMinimum));
  checkStaffing(result.current.metrics, period, belowMinimum);
});
