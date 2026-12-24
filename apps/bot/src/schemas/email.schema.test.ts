import { expect, it } from 'vitest';

import { emailSchema } from './email.schema.ts';

const LONG_MESSAGE_LENGTH = 4096;

it('для слишком длинного сообщения возвращает только ошибку длины', () => {
  const result = emailSchema.safeParse('!'.repeat(LONG_MESSAGE_LENGTH));
  expect(result.error?.issues.map(({ code }) => code)).toEqual(['too_big']);
});

it('валидирует весь адрес после нормализации', () => {
  expect(emailSchema.parse(' Name+Tag@EXAMPLE.com ')).toBe('name+tag@example.com');
  expect(emailSchema.safeParse('Имейл: name@example.com').success).toBe(false);
});
