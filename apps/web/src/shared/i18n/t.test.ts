import { expect, it } from 'vitest';

import { t } from './t.ts';

it('подставляет параметр, в том числе ноль', () => {
  expect(t('hours', { value: 0 })).toBe('0 ч');
});

it('подставляет несколько параметров по имени', () => {
  expect(t('preset', { value: 7, label: 'Минимум' })).toBe('Минимум — 7');
});

it('возвращает текст без параметров', () => {
  expect(t('june')).toBe('Июнь');
});

it('оставляет на месте фигурные скобки с именем пропущенного параметра', () => {
  expect(t('time', { hours: 8 })).toBe('8 ч {minutes} мин');
});
