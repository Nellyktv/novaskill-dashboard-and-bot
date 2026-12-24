import { expect, it } from 'vitest';

import { getEnv } from './env.ts';

const DEVELOPMENT = {
  NODE_ENV: 'development',
  BOT_TOKEN: 'offline',
  SPREADSHEET_ID: 'sheet',
  GOOGLE_SERVICE_ACCOUNT_EMAIL: 'test@example.com',
  GOOGLE_PRIVATE_KEY: 'test-key',
  PORT: '8080',
};

const PRODUCTION = {
  ...DEVELOPMENT,
  NODE_ENV: 'production',
  PUBLIC_URL: 'https://example.com/path',
  WEBHOOK_SECRET: 'test-secret',
  SHEET_NAME: 'Адреса',
};

const invalidEnv = (name: string) =>
  expect.objectContaining({ status: 500, message: 'INVALID_ENV', variables: [name] });

it('приводит порт к числу и подставляет лист по умолчанию', () => {
  expect(getEnv(DEVELOPMENT)).toEqual({ ...DEVELOPMENT, PORT: 8080, SHEET_NAME: 'Задача 2' });
});

it('сохраняет имя листа и берёт только origin для вебхука', () => {
  expect(getEnv(PRODUCTION)).toEqual({
    ...PRODUCTION,
    PORT: 8080,
    PUBLIC_URL: 'https://example.com',
  });
});

it('обрезает пробелы перед проверкой email и URL', () => {
  expect(
    getEnv({
      ...PRODUCTION,
      GOOGLE_SERVICE_ACCOUNT_EMAIL: ' test@example.com ',
      PUBLIC_URL: ' https://example.com/path ',
    }),
  ).toMatchObject({
    GOOGLE_SERVICE_ACCOUNT_EMAIL: 'test@example.com',
    PUBLIC_URL: 'https://example.com',
  });
});

it.each([
  ['PUBLIC_URL', 'http://example.com'],
  ['PUBLIC_URL', 'https://'],
  ['GOOGLE_SERVICE_ACCOUNT_EMAIL', 'invalid@'],
  ['NODE_ENV', 'unknown'],
])('отклоняет %s со значением %s', (name, value) => {
  expect(() => getEnv({ ...PRODUCTION, [name]: value })).toThrow(invalidEnv(name));
});

it.each(['BOT_TOKEN', 'SPREADSHEET_ID', 'GOOGLE_PRIVATE_KEY', 'GOOGLE_SERVICE_ACCOUNT_EMAIL'])(
  'отклоняет настройки без %s',
  (name) => {
    expect(() => getEnv({ ...DEVELOPMENT, [name]: undefined })).toThrow(invalidEnv(name));
  },
);

it.each(['PUBLIC_URL', 'WEBHOOK_SECRET'])('требует %s в production', (name) => {
  expect(() => getEnv({ ...PRODUCTION, [name]: undefined })).toThrow(invalidEnv(name));
});
