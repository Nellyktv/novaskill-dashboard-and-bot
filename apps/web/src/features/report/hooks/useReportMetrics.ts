import { FLOW, FUNNELS } from '../../../shared/data/novaskill.ts';
import { t } from '../../../shared/i18n/t.ts';
import { formatHours } from '../../../shared/utils/format.ts';
import { getGrowth, getKpis, getReportFacts, getStaffing } from '../../../shared/utils/metrics.ts';
import { calcLoad, getLoadStatus, getShiftPresets } from '../../../shared/utils/staffing.ts';
import {
  GROWTH_SERIES,
  KPI_KEYS,
  PERIOD_OPTIONS,
  SHIFT_KEYS,
  STAFF_KEYS,
  STAGE_KEYS,
} from '../ReportPage.constants.ts';
import type { useReportScenario } from './useReportScenario.ts';

const FACTS = getReportFacts();
const SERIES = GROWTH_SERIES.map(({ key, labelKey }) => ({
  key,
  label: t(labelKey),
  growth: t('change', { percent: getGrowth(key) }),
  points: PERIOD_OPTIONS.map(({ key: month, labelKey, shortKey }) => ({
    month,
    label: t(labelKey),
    short: t(shortKey),
    value: FLOW[month][key],
  })),
}));

export const useReportMetrics = ({
  period,
  funnel,
  managersPerShift,
}: ReturnType<typeof useReportScenario>) => {
  const staffing = getStaffing(period);
  const presets = getShiftPresets(staffing.hours);
  const kpis = getKpis(period, staffing.hours, staffing.perShift);
  const load = calcLoad(staffing.hours, managersPerShift);
  const status = getLoadStatus(load);
  return {
    ...FACTS,
    series: SERIES,
    kpis: KPI_KEYS.map((key) => ({ label: t(key), value: kpis[key] })),
    stages: STAGE_KEYS.map((key) => ({
      label: t(key, { days: FACTS.paymentDays }),
      value: FUNNELS[funnel][key],
    })),
    staff: STAFF_KEYS.map((key) => ({ label: t(key), value: staffing[key] })),
    shiftOptions: SHIFT_KEYS.map((labelKey) => ({
      key: presets[labelKey],
      labelKey,
      params: { managers: FACTS.performance.managers },
    })),
    load: t('hours', { value: formatHours(load) }),
    status,
    hint: t(`${status}Hint`),
  };
};

export type Metrics = ReturnType<typeof useReportMetrics>;
