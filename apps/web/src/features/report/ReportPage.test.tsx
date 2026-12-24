// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ReportPage } from './ReportPage.tsx';

vi.mock('./components/GrowthFigure.tsx', () => ({ GrowthFigure: () => null }));

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();
  render(<ReportPage />);
});

afterEach(() => {
  cleanup();
  localStorage.removeItem('novaskill.theme');
  delete document.documentElement.dataset.theme;
  vi.restoreAllMocks();
});

const getButton = (name: string) => screen.getAllByRole('button', { name })[0];
const getSection = (heading: string) =>
  within(screen.getByRole('heading', { name: heading }).closest('section')!);
const getValues = (heading: string) =>
  getSection(heading)
    .getAllByRole('definition')
    .map((element) => element.textContent);

it('меняет тему страницы, подпись и состояние кнопки в шапке', () => {
  const header = within(screen.getByRole('banner'));
  const button = header.getByRole('button', { name: 'Тёмная тема', pressed: false });
  expect(document.documentElement.dataset.theme).toBe('light');
  fireEvent.click(button);
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(header.getByRole('button', { name: 'Светлая тема', pressed: true })).toBe(button);
  fireEvent.click(button);
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(button.getAttribute('aria-pressed')).toBe('false');
});

it('синхронизирует период и расчёт, сохраняя решение по августу', () => {
  expect(getValues('Поток и динамика')).toEqual(['176', '18', '48,0', '7']);
  fireEvent.click(getButton('Июнь'));
  expect(getValues('Поток и динамика')).toEqual(['92', '9', '25,1', '4']);
  expect(getValues('Расчёт штата')).toEqual(['4', '6', '8']);
  expect(screen.getByText(/В смене 9,2 менеджера при потребности 7/)).toBeTruthy();
  fireEvent.click(getButton('Июль'));
  expect(getValues('Расчёт штата')).toEqual(['5', '7', '9']);
  fireEvent.click(getButton('Август'));
  expect(getValues('Расчёт штата')).toEqual(['7', '10', '12']);
});

it('переключает месяц из расчёта штата и обновляет выбор над графиками', () => {
  const staffing = getSection('Расчёт штата');
  const flow = getSection('Поток и динамика');
  for (const name of ['Июнь', 'Июль', 'Август']) {
    fireEvent.click(staffing.getByRole('button', { name, pressed: false }));
    expect(staffing.getByRole('button', { name, pressed: true })).toBeTruthy();
    expect(flow.getByRole('button', { name, pressed: true })).toBeTruthy();
  }
});

it('в Timing сохраняет общий вечерний пик при смене месяца расчёта', () => {
  const checkTiming = () => {
    const timing = getSection('Когда приходят контакты');
    expect(timing.getByText('64 %')).toBeTruthy();
    expect(timing.getByText('контактов приходят с 18:30 до 22:30')).toBeTruthy();
    const timeline = within(timing.getByRole('figure', { name: 'Распределение по времени суток' }));
    for (const time of ['00:00', '18:30', '22:30', '24:00']) {
      expect(timeline.getByText(time)).toBeTruthy();
    }
  };
  checkTiming();
  fireEvent.click(getButton('Июнь'));
  expect(getValues('Поток и динамика')).toEqual(['92', '9', '25,1', '4']);
  checkTiming();
});

it('меняет три этапа воронки', () => {
  expect(getValues('Воронка продаж')).toEqual(['64', '18', '7']);
  fireEvent.click(getButton('Горячие заявки'));
  expect(getValues('Воронка продаж')).toEqual(['82', '61', '43']);
  fireEvent.click(getButton('Тёплые контакты'));
  expect(getValues('Воронка продаж')).toEqual(['64', '18', '7']);
});

it('связывает слайдер с кнопками, не изменяя расчётный штат', () => {
  const slider = screen.getByRole<HTMLInputElement>('slider');
  expect(slider.value).toBe('9');
  expect(screen.getByText('Резерв')).toBeTruthy();
  fireEvent.click(getButton('Минимум — 7'));
  expect(slider.value).toBe('7');
  expect(slider.getAttribute('aria-valuetext')).toBe('В смене — 7');
  expect(screen.getByText('Баланс')).toBeTruthy();
  fireEvent.click(getButton('С запасом — 8'));
  expect(slider.value).toBe('8');
  expect(screen.getByText('Резерв')).toBeTruthy();
  expect(screen.getByText('6,0 ч')).toBeTruthy();
  fireEvent.change(slider, { target: { value: '6' } });
  expect(screen.getByText('Дефицит')).toBeTruthy();
  expect(getValues('Расчёт штата')).toEqual(['7', '10', '12']);
});

it('обновляет кнопки при смене месяца, сохраняя число на слайдере', () => {
  const slider = screen.getByRole<HTMLInputElement>('slider');
  fireEvent.click(getButton('Июнь'));
  fireEvent.click(getButton('С запасом — 5'));
  expect(slider.value).toBe('5');
  expect(screen.getByText('Резерв')).toBeTruthy();

  fireEvent.click(getButton('Июль'));
  expect(slider.value).toBe('5');
  expect(getButton('Минимум — 5').getAttribute('aria-pressed')).toBe('true');
  expect(getButton('С запасом — 6').getAttribute('aria-pressed')).toBe('false');
  expect(screen.getByText('Баланс')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: /Как у подрядчика \(≈\s9,2\) — 9/ }));
  expect(slider.value).toBe('9');
});

it('показывает план и возвращает фокус после закрытия', () => {
  const peaks = 'пики запусков (до 690 контактов в день, почти в 4 раза выше обычного)';
  expect(screen.getByText(/Управленческое допущение/i).textContent).toContain(
    `${peaks} по нашей рекомендации покрывает подрядчик`,
  );
  const trigger = getButton('Показать рекомендацию');
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole('dialog', { hidden: true });
  expect(dialog.textContent).toContain('Нужен свой отдел из 12 человек');
  expect(dialog.textContent).toContain(`${peaks} оставить подрядчику`);
  expect(within(dialog).getAllByRole('listitem', { hidden: true })).toHaveLength(3);
  fireEvent.click(within(dialog).getByRole('button', { hidden: true }));
  expect(screen.queryByRole('dialog', { hidden: true })).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it('закрывает рекомендацию по событию отмены диалога (Esc)', () => {
  fireEvent.click(getButton('Показать рекомендацию'));
  const dialog = screen.getByRole('dialog', { hidden: true });
  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(screen.queryByRole('dialog', { hidden: true })).toBeNull();
});

it('закрывает рекомендацию по клику на фон и оставляет открытой по клику внутри', () => {
  fireEvent.click(getButton('Показать рекомендацию'));
  const dialog = screen.getByRole('dialog', { hidden: true });
  fireEvent.click(within(dialog).getByText('План перехода'));
  expect(screen.getByRole('dialog', { hidden: true })).toBe(dialog);
  fireEvent.click(dialog);
  expect(screen.queryByRole('dialog', { hidden: true })).toBeNull();
});
