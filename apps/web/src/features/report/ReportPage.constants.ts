import type { Params, TextKey } from '../../shared/i18n/t.ts';
import type { FunnelKey, PeriodKey } from '../../shared/types/report.ts';
import { CONTRACTOR_PER_SHIFT } from '../../shared/utils/staffing.ts';

export interface Option<T> {
  key: T;
  labelKey: TextKey;
  params?: Params;
}

export const PERIOD_OPTIONS: (Option<PeriodKey> & { shortKey: TextKey })[] = [
  { key: 'june', labelKey: 'june', shortKey: 'jun' },
  { key: 'july', labelKey: 'july', shortKey: 'jul' },
  { key: 'august', labelKey: 'august', shortKey: 'aug' },
];
export const FUNNEL_OPTIONS: Option<FunnelKey>[] = [
  { key: 'warm', labelKey: 'warm' },
  { key: 'hot', labelKey: 'hot' },
];
export const KPI_KEYS = ['contacts', 'requests', 'daily', 'perShift'] as const;
export const DECISION_KPIS = [
  { key: 'required', labelKey: 'need', detailKey: null },
  { key: 'total', labelKey: 'team', detailKey: 'reserveNote' },
] as const;
export const STAGE_KEYS = ['dialogue', 'order', 'paid'] as const;
export const STEP_KEYS = ['hire', 'compare', 'outsource'] as const;
export const STAFF_KEYS = ['perShift', 'base', 'total'] as const;
export const SLIDER = { min: 2, max: 14, step: 1, initial: CONTRACTOR_PER_SHIFT };
export const SHIFT_KEYS = ['minimum', 'extra', 'asNow'] as const;
export const SECTION_NUMBERS = {
  decision: '01',
  flow: '02',
  timing: '03',
  speed: '04',
  funnel: '05',
  scenario: '06',
};
export const DAY_HOURS = 24;
export const DAY_TICKS = [0, 6, 12, 18, DAY_HOURS];
export const CHART_MARGIN = { top: 38, bottom: 10, left: 28, right: 28 };
export const GROWTH_SERIES = [
  { key: 'contacts', labelKey: 'warm' },
  { key: 'requests', labelKey: 'hot' },
] as const;
export const SPEED_KEYS = ['median', 'fast', 'work', 'automated'] as const;
export const TEAM_KEYS = ['staff', 'managers'] as const;
export const ACTIVITY_KEYS = ['calls', 'messages', 'phone', 'activity'] as const;
export const DIAL_HOURS = 12;
export const MARKS_PER_HOUR = 12;
