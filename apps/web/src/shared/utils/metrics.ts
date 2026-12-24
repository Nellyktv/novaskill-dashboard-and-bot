import {
  BASE_HOURS_AUGUST,
  BALANCE_MIN_HOURS,
  BALANCE_MAX_HOURS,
  CONTRACTOR,
  CURRENT_PERIOD,
  EVENING,
  FLOW,
  FUNNELS,
  FUNNEL_SIZE,
  LAUNCH,
  ORIGINAL_SHIFTS,
  PAYMENT_DAYS,
  RESERVE_RATIO,
  RESPONSE,
  USEFUL_HOURS_PER_SHIFT,
  WORK_DAYS_PER_WEEK,
} from '../data/novaskill.ts';
import { t } from '../i18n/t.ts';
import type { PeriodKey } from '../types/report.ts';
import { formatHours, formatNumber, formatPercent, formatTime } from './format.ts';
import { calcBaseStaff, calcDailyHours, calcPerShift, calcStaffWithReserve } from './staffing.ts';

const PERCENT_SCALE = 100;
export const getStaffing = (period: PeriodKey) => {
  const hours = calcDailyHours(period);
  const perShift = calcPerShift(hours);
  const base = calcBaseStaff(perShift);
  return { hours, perShift, base, total: calcStaffWithReserve(base) };
};

export const getGrowth = (key: keyof typeof FLOW.august) =>
  formatPercent(Math.round((FLOW.august[key] / FLOW.june[key] - 1) * PERCENT_SCALE));

export const getReportFacts = () => {
  const { perShift, base, total } = getStaffing(CURRENT_PERIOD);
  const time = t('time', RESPONSE);
  const reserve = formatPercent(RESERVE_RATIO * PERCENT_SCALE);
  const managers = formatNumber(CONTRACTOR.managers);
  const window = { start: formatTime(EVENING.start), end: formatTime(EVENING.end) };
  const share = formatPercent(EVENING.share);
  const fast = formatPercent(RESPONSE.fastShare);
  const launchPeaks = t('launchPeaks', {
    peak: LAUNCH.peak,
    ratio: Math.round(LAUNCH.peak / FLOW[CURRENT_PERIOD].contacts),
  });
  const decision = {
    actual: managers,
    required: perShift,
    base,
    total,
    reserve,
    time,
    waitHours: RESPONSE.hours,
    waitMinutes: RESPONSE.minutes,
    minutes: RESPONSE.fastMinutes,
    fast,
    share,
    ...window,
    launchPeaks,
  };
  const performance = {
    ...CONTRACTOR,
    managers,
    median: time,
    fast,
    work: formatPercent(RESPONSE.workShare),
    automated: formatPercent(RESPONSE.automated),
    phone: t('minutes', { value: CONTRACTOR.phoneMinutes }),
    activity: t('hours', { value: formatNumber(CONTRACTOR.activeHours) }),
  };
  const model = {
    launchPeaks,
    daily: BASE_HOURS_AUGUST,
    hours: USEFUL_HOURS_PER_SHIFT,
    min: BALANCE_MIN_HOURS,
    max: BALANCE_MAX_HOURS,
    reserve,
    shifts: ORIGINAL_SHIFTS,
    alternative: calcBaseStaff(perShift, ORIGINAL_SHIFTS),
    weekly: perShift * WORK_DAYS_PER_WEEK,
  };
  return {
    decision,
    performance,
    model,
    window,
    evening: EVENING,
    share,
    speedParams: { minutes: RESPONSE.fastMinutes, hours: RESPONSE.workHours },
    launch: LAUNCH,
    ratio: formatNumber(FLOW.august.contacts / FLOW.august.requests),
    days: WORK_DAYS_PER_WEEK,
    paymentDays: PAYMENT_DAYS,
    conversion: {
      ratio: formatNumber(FUNNELS.hot.paid / FUNNELS.warm.paid),
      hot: FUNNELS.hot.paid,
      warm: FUNNELS.warm.paid,
      count: FUNNEL_SIZE,
    },
  };
};

export const getKpis = (period: PeriodKey, hours: number, perShift: number) => ({
  ...FLOW[period],
  daily: formatHours(hours),
  perShift,
});
