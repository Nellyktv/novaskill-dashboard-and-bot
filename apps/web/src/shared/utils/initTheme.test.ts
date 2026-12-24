// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';

import { initTheme } from './initTheme.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

it.each([
  ['dark', false, 'dark'],
  ['light', true, 'light'],
  ['unknown', true, 'dark'],
  [null, false, 'light'],
] as const)('до запуска React учитывает сохранённую тему %s', (saved, dark, expected) => {
  if (saved) localStorage.setItem('novaskill.theme', saved);
  vi.stubGlobal('matchMedia', () => ({ matches: dark }));
  initTheme();
  expect(document.documentElement.dataset.theme).toBe(expected);
});

it('берёт системную тему при запрете хранилища', () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('SecurityError');
  });
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  initTheme();
  expect(document.documentElement.dataset.theme).toBe('dark');
});
