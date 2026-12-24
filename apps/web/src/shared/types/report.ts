export type PeriodKey = 'june' | 'july' | 'august';
export type FunnelKey = 'warm' | 'hot';
export type LoadStatus = 'deficit' | 'balance' | 'reserve';
export interface Flow {
  contacts: number;
  requests: number;
}
export interface Funnel {
  dialogue: number;
  order: number;
  paid: number;
}
