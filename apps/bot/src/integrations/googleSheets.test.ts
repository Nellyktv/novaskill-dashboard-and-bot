import { expect, it, vi } from 'vitest';

import { createGoogleSheets } from './googleSheets.ts';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  append: vi.fn(),
  credentials: vi.fn(),
}));

vi.mock('googleapis/build/src/apis/sheets/index.js', () => ({
  auth: { JWT: mocks.credentials },
  sheets: () => ({ spreadsheets: { values: mocks } }),
}));

it('ищет в колонке B и дописывает две ячейки без интерпретации формул', async () => {
  const sheets = createGoogleSheets({
    SHEET_NAME: 'Задача 2',
    SPREADSHEET_ID: 'test',
    GOOGLE_SERVICE_ACCOUNT_EMAIL: 'test@example.com',
    GOOGLE_PRIVATE_KEY: 'line1\\nline2',
  });
  expect(mocks.credentials).toHaveBeenCalledWith({
    email: 'test@example.com',
    key: 'line1\nline2',
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  mocks.get.mockResolvedValueOnce({ data: { values: [[], [' Name@EXAMPLE.COM ']] } });
  expect(await sheets.findEmail('name@example.com')).toBe(true);
  expect(mocks.get).toHaveBeenCalledWith({ spreadsheetId: 'test', range: "'Задача 2'!B2:B" });
  mocks.get.mockResolvedValueOnce({ data: {} });
  expect(await sheets.findEmail('name@example.com')).toBe(false);
  await sheets.appendRow(['01.07.2026, 00:15:00', 'name@example.com']);
  expect(mocks.append).toHaveBeenCalledExactlyOnceWith({
    spreadsheetId: 'test',
    range: "'Задача 2'!A:B",
    valueInputOption: 'RAW',
    requestBody: { values: [['01.07.2026, 00:15:00', 'name@example.com']] },
  });
});
