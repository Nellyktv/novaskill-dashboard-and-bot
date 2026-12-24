import { describe, expect, it } from 'vitest';

import {
  calcBaseStaff,
  calcDailyHours,
  calcLoad,
  calcPerShift,
  calcStaffWithReserve,
  getLoadStatus,
  getShiftPresets,
} from './staffing.ts';

describe('Потребность по месяцам', () => {
  it.each([
    ['june', 25.1, 4, 6, 8],
    ['july', 34.6, 5, 7, 9],
    ['august', 48, 7, 10, 12],
  ] as const)('%s', (period, hours, shift, base, total) => {
    const daily = calcDailyHours(period);
    expect(daily).toBeCloseTo(hours, 1);
    expect(calcPerShift(daily)).toBe(shift);
    expect(calcBaseStaff(shift)).toBe(base);
    expect(calcStaffWithReserve(base)).toBe(total);
  });
  it('учитывает альтернативный график', () => {
    expect(calcBaseStaff(7, 6)).toBe(9);
  });
});

describe('Быстрые сценарии по месяцам', () => {
  it.each([
    ['june', 'minimum', 4, 6.3, 'balance'],
    ['june', 'extra', 5, 5.0, 'reserve'],
    ['june', 'asNow', 9, 2.8, 'reserve'],
    ['july', 'minimum', 5, 6.9, 'balance'],
    ['july', 'extra', 6, 5.8, 'reserve'],
    ['july', 'asNow', 9, 3.8, 'reserve'],
    ['august', 'minimum', 7, 6.9, 'balance'],
    ['august', 'extra', 8, 6.0, 'reserve'],
    ['august', 'asNow', 9, 5.3, 'reserve'],
  ] as const)('%s, %s', (period, preset, managers, hours, status) => {
    const daily = calcDailyHours(period);
    const selected = getShiftPresets(daily)[preset];
    const load = calcLoad(daily, selected);
    expect(selected).toBe(managers);
    expect(load).toBeCloseTo(hours, 1);
    expect(getLoadStatus(load)).toBe(status);
  });
});

describe('Нагрузка в смене', () => {
  it.each([
    ['august', 6, 8, 'deficit'],
    ['june', 3, 8.4, 'deficit'],
  ] as const)('%s, %i чел.', (period, managers, hours, status) => {
    const load = calcLoad(calcDailyHours(period), managers);
    expect(load).toBeCloseTo(hours, 1);
    expect(getLoadStatus(load)).toBe(status);
  });
  it.each([
    [5.999, 'reserve'],
    [6, 'reserve'],
    [6.001, 'balance'],
    [7, 'balance'],
    [7.001, 'deficit'],
  ])('определяет статус до округления для %f', (hours, status) => {
    expect(getLoadStatus(hours)).toBe(status);
  });
});
