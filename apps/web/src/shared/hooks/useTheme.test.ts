// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useTheme } from './useTheme.ts';

const THEME_KEY = 'novaskill.theme';

const mockSystemTheme = (dark: boolean) => {
  const scheme = Object.assign(new EventTarget(), { matches: dark });
  vi.stubGlobal('matchMedia', (query: string) => {
    expect(query).toBe('(prefers-color-scheme: dark)');
    return scheme;
  });
  return (matches: boolean) => {
    scheme.matches = matches;
    act(() => {
      scheme.dispatchEvent(new Event('change'));
    });
  };
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.removeItem(THEME_KEY);
  delete document.documentElement.dataset.theme;
});

it('следит за системной темой и не записывает её в хранилище', () => {
  const setDark = mockSystemTheme(true);
  const { result } = renderHook(useTheme);
  expect(result.current.theme).toBe('dark');
  setDark(false);
  expect(result.current.theme).toBe('light');
  expect(localStorage.getItem(THEME_KEY)).toBeNull();
});

it('сохраняет выбор и восстанавливает его вместо системной темы', () => {
  const setDark = mockSystemTheme(false);
  const { result, unmount } = renderHook(useTheme);
  act(() => result.current.toggleTheme());
  expect(result.current.theme).toBe('dark');
  expect(localStorage.getItem(THEME_KEY)).toBe('dark');
  setDark(true);
  setDark(false);
  expect(result.current.theme).toBe('dark');
  unmount();

  const restored = renderHook(useTheme);
  expect(restored.result.current.theme).toBe('dark');
  act(() => restored.result.current.toggleTheme());
  expect(localStorage.getItem(THEME_KEY)).toBe('light');
});

it('игнорирует неизвестное значение ключа', () => {
  mockSystemTheme(true);
  localStorage.setItem(THEME_KEY, 'invalid');
  const { result } = renderHook(useTheme);
  expect(result.current.theme).toBe('dark');
});

it('позволяет переключать тему при запрете доступа к хранилищу', () => {
  mockSystemTheme(false);
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('SecurityError');
  });
  const { result } = renderHook(useTheme);
  act(() => result.current.toggleTheme());
  expect(result.current.theme).toBe('dark');
});
