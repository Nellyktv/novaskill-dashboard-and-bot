import { expect, it, vi } from 'vitest';

import { TEXTS } from '../texts/ru.ts';
import type { SaveEmailResult } from '../types/email.ts';
import { createEmailHandler } from './emailHandler.ts';

const CASES: SaveEmailResult[] = ['saved', 'duplicate', 'invalid'];

it.each(CASES)('отвечает на результат %s', async (result) => {
  const saveEmail = vi.fn().mockResolvedValue(result);
  const reply = vi.fn();
  const text = ' Test@Example.com ';
  await createEmailHandler(saveEmail)({ message: { text, chat: { id: 1 } }, reply });
  expect(saveEmail).toHaveBeenCalledExactlyOnceWith(text);
  expect(reply).toHaveBeenCalledExactlyOnceWith(TEXTS[result]);
});
