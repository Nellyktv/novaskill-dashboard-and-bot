import type { Flow, Funnel, FunnelKey, PeriodKey } from '../types/report.ts';

export const FLOW: Record<PeriodKey, Flow> = {
  june: { contacts: 92, requests: 9 },
  july: { contacts: 127, requests: 14 },
  august: { contacts: 176, requests: 18 },
};
export const CURRENT_PERIOD = 'august';
export const LAUNCH = { average: 420, peak: 690, hotPeak: 86, days: 2 };
export const EVENING = { start: 18.5, end: 22.5, share: 64 };
export const CONTRACTOR = {
  staff: 12,
  managers: 9.2,
  calls: 96,
  messages: 118,
  phoneMinutes: 128,
  activeHours: 6.2,
};
export const RESPONSE = {
  hours: 8,
  minutes: 40,
  fastMinutes: 15,
  fastShare: 6,
  workHours: 3,
  workShare: 34,
  automated: 65,
};
export const FUNNEL_SIZE = 100;
export const PAYMENT_DAYS = 14;
export const FUNNELS: Record<FunnelKey, Funnel> = {
  warm: { dialogue: 64, order: 18, paid: 7 },
  hot: { dialogue: 82, order: 61, paid: 43 },
};
export const USEFUL_HOURS_PER_SHIFT = 7;
export const BASE_HOURS_AUGUST = 48;
export const WORK_DAYS_PER_WEEK = 7;
export const SHIFTS_PER_EMPLOYEE_5_2 = 5;
export const ORIGINAL_SHIFTS = 6;
export const RESERVE_RATIO = 0.2;
export const BALANCE_MIN_HOURS = 6;
export const BALANCE_MAX_HOURS = 7;
