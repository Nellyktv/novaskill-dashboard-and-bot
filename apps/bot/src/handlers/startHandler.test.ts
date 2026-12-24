import { expect, it, vi } from 'vitest';

import { TEXTS } from '../texts/ru.ts';
import { startHandler } from './startHandler.ts';

it('приветствует и предупреждает, кому виден адрес в открытой таблице', async () => {
  const reply = vi.fn();
  await startHandler({ reply });
  expect(reply).toHaveBeenCalledExactlyOnceWith(TEXTS.start);
  expect(TEXTS.start).toMatch(/Привет.*имейл.*Адрес будет виден всем.*по ссылке/);
});
