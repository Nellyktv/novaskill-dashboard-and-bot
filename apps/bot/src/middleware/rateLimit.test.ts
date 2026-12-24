import { afterEach, expect, it, vi } from 'vitest';

import { TEXTS } from '../texts/ru.ts';
import { createRateLimit } from './rateLimit.ts';

const LIMIT = 10;
const WINDOW_MS = 60_000;

afterEach(() => {
  vi.useRealTimers();
});

it('пропускает 10 сообщений в минуту на чат и предупреждает один раз за окно', async () => {
  vi.useFakeTimers();
  const limit = createRateLimit();
  const reply = vi.fn();
  const next = vi.fn(async () => {});
  const send = (id: number) => limit({ message: { chat: { id } }, reply }, next);

  for (let i = 0; i < LIMIT; i++) await send(1);
  expect(next).toHaveBeenCalledTimes(LIMIT);
  expect(reply).not.toHaveBeenCalled();

  await send(1);
  expect(next).toHaveBeenCalledTimes(LIMIT);
  expect(reply).toHaveBeenCalledExactlyOnceWith(TEXTS.tooMany);
  await send(2);
  expect(next).toHaveBeenCalledTimes(LIMIT + 1);

  vi.advanceTimersByTime(WINDOW_MS - 1);
  await send(1);
  expect(next).toHaveBeenCalledTimes(LIMIT + 1);
  expect(reply).toHaveBeenCalledOnce();

  vi.advanceTimersByTime(1);
  for (let i = 0; i < LIMIT; i++) await send(1);
  expect(next).toHaveBeenCalledTimes(2 * LIMIT + 1);
  await send(1);
  expect(reply).toHaveBeenCalledTimes(2);
});

it('не ограничивает обновления без сообщения', async () => {
  const limit = createRateLimit();
  const next = vi.fn(async () => {});
  const reply = vi.fn();
  for (let i = 0; i <= LIMIT; i++) await limit({ reply }, next);
  expect(next).toHaveBeenCalledTimes(LIMIT + 1);
  expect(reply).not.toHaveBeenCalled();
});
