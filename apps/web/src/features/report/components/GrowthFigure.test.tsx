// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { ReportPage } from '../ReportPage.tsx';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('заменяет скелетоны обоих графиков линиями и значениями после загрузки Recharts', async () => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 320, 144),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  render(<ReportPage />);
  const charts = screen.getAllByRole('figure', { name: /с июня по август/ });
  expect(charts).toHaveLength(2);
  for (const chart of charts) {
    expect(chart.querySelector('[aria-busy="true"] [aria-hidden="true"] svg')).toBeTruthy();
  }

  await within(charts[0]).findByText('176');
  await within(charts[1]).findByText('18');
  for (const chart of charts) {
    expect(chart.querySelector('[aria-busy="true"]')).toBeNull();
    expect(chart.querySelector('svg path')).toBeTruthy();
  }
});
