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

// Значения, которые повторяются в нескольких блоках страницы.
const formatted = {
  time: () => t('time', RESPONSE),
  reserve: () => formatPercent(RESERVE_RATIO * PERCENT_SCALE),
  managers: () => formatNumber(CONTRACTOR.managers),
  window: () => ({ start: formatTime(EVENING.start), end: formatTime(EVENING.end) }),
  share: () => formatPercent(EVENING.share),
  fast: () => formatPercent(RESPONSE.fastShare),
  launchPeaks: () =>
    t('launchPeaks', {
      peak: LAUNCH.peak,
      ratio: Math.round(LAUNCH.peak / FLOW[CURRENT_PERIOD].contacts),
    }),
};

/** Решение и рекомендация: первый экран и модальное окно. */
export const getDecisionFacts = () => {
  const { perShift, base, total } = getStaffing(CURRENT_PERIOD);
  return {
    actual: formatted.managers(),
    required: perShift,
    base,
    total,
    reserve: formatted.reserve(),
    time: formatted.time(),
    waitHours: RESPONSE.hours,
    waitMinutes: RESPONSE.minutes,
    minutes: RESPONSE.fastMinutes,
    fast: formatted.fast(),
    share: formatted.share(),
    ...formatted.window(),
    launchPeaks: formatted.launchPeaks(),
  };
};

/** Блок «Поток и динамика»: дни запуска и соотношение контактов к заявкам. */
export const getFlowFacts = () => ({
  launch: LAUNCH,
  ratio: formatNumber(FLOW.august.contacts / FLOW.august.requests),
});

/** Блок «Когда приходят контакты». */
export const getTimingFacts = () => ({
  window: formatted.window(),
  evening: EVENING,
  share: formatted.share(),
  days: WORK_DAYS_PER_WEEK,
});

/** Блок «Скорость ответа и команда». */
export const getSpeedFacts = () => ({
  speedParams: { minutes: RESPONSE.fastMinutes, hours: RESPONSE.workHours },
  performance: {
    ...CONTRACTOR,
    managers: formatted.managers(),
    median: formatted.time(),
    fast: formatted.fast(),
    work: formatPercent(RESPONSE.workShare),
    automated: formatPercent(RESPONSE.automated),
    phone: t('minutes', { value: CONTRACTOR.phoneMinutes }),
    activity: t('hours', { value: formatNumber(CONTRACTOR.activeHours) }),
  },
});

/** Блок «Воронка продаж». */
export const getFunnelFacts = () => ({
  paymentDays: PAYMENT_DAYS,
  conversion: {
    ratio: formatNumber(FUNNELS.hot.paid / FUNNELS.warm.paid),
    hot: FUNNELS.hot.paid,
    warm: FUNNELS.warm.paid,
    count: FUNNEL_SIZE,
  },
});

/** Допущения модели под расчётом штата. */
export const getModelFacts = () => {
  const { perShift } = getStaffing(CURRENT_PERIOD);
  return {
    launchPeaks: formatted.launchPeaks(),
    daily: BASE_HOURS_AUGUST,
    hours: USEFUL_HOURS_PER_SHIFT,
    min: BALANCE_MIN_HOURS,
    max: BALANCE_MAX_HOURS,
    reserve: formatted.reserve(),
    shifts: ORIGINAL_SHIFTS,
    alternative: calcBaseStaff(perShift, ORIGINAL_SHIFTS),
    weekly: perShift * WORK_DAYS_PER_WEEK,
  };
};

/** Все факты страницы, собранные из блоков. */
export const getReportFacts = () => ({
  decision: getDecisionFacts(),
  model: getModelFacts(),
  ...getFlowFacts(),
  ...getTimingFacts(),
  ...getSpeedFacts(),
  ...getFunnelFacts(),
});

export const getKpis = (period: PeriodKey, hours: number, perShift: number) => ({
  ...FLOW[period],
  daily: formatHours(hours),
  perShift,
});
