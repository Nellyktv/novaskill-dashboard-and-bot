import {
  BALANCE_MAX_HOURS,
  BALANCE_MIN_HOURS,
  BASE_HOURS_AUGUST,
  CONTRACTOR,
  CURRENT_PERIOD,
  FLOW,
  RESERVE_RATIO,
  SHIFTS_PER_EMPLOYEE_5_2,
  USEFUL_HOURS_PER_SHIFT,
  WORK_DAYS_PER_WEEK,
} from '../data/novaskill.ts';
import type { LoadStatus, PeriodKey } from '../types/report.ts';

export const CONTRACTOR_PER_SHIFT = Math.round(CONTRACTOR.managers);

export const calcDailyHours = (period: PeriodKey) =>
  (BASE_HOURS_AUGUST * FLOW[period].contacts) / FLOW[CURRENT_PERIOD].contacts;

export const calcPerShift = (hours: number) => Math.ceil(hours / USEFUL_HOURS_PER_SHIFT);

export const getShiftPresets = (hours: number) => ({
  minimum: calcPerShift(hours),
  extra: Math.ceil(hours / BALANCE_MIN_HOURS),
  asNow: CONTRACTOR_PER_SHIFT,
});

export const calcBaseStaff = (perShift: number, shifts = SHIFTS_PER_EMPLOYEE_5_2) =>
  Math.ceil((perShift * WORK_DAYS_PER_WEEK) / shifts);

export const calcStaffWithReserve = (base: number) => Math.ceil(base * (1 + RESERVE_RATIO));

export const calcLoad = (hours: number, managersPerShift: number) => hours / managersPerShift;

export const getLoadStatus = (hours: number): LoadStatus => {
  if (hours > BALANCE_MAX_HOURS) return 'deficit';
  if (hours <= BALANCE_MIN_HOURS) return 'reserve';
  return 'balance';
};
