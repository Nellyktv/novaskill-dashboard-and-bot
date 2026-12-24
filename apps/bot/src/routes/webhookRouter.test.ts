import Fastify from 'fastify';
import { afterEach, expect, it, vi } from 'vitest';

import { createBot } from '../bot.ts';
import { webhookRouter } from './webhookRouter.ts';

const SECRET = 'test-only';
const URL = '/telegram/' + SECRET;
const HEADER = 'x-telegram-bot-api-secret-token';
const setup = () => {
  const server = Fastify();
  const bot = createBot('offline', vi.fn());
  vi.spyOn(bot, 'init').mockResolvedValue(undefined);
  const handle = vi.spyOn(bot, 'handleUpdate').mockResolvedValue(undefined);
  webhookRouter(server, bot, SECRET);
  return { server, handle, init: bot.init };
};

afterEach(() => {
  vi.restoreAllMocks();
});

it('проверяет секрет до передачи сообщения обработчику', async () => {
  const { server, handle, init } = setup();
  for (const headers of [{}, { [HEADER]: 'wrong' }]) {
    const response = await server.inject({ method: 'POST', url: URL, headers, payload: {} });
    expect(response.statusCode).toBe(401);
  }
  expect(handle).not.toHaveBeenCalled();
  expect(init).not.toHaveBeenCalled();
  const result = await server.inject({
    method: 'POST',
    url: URL,
    headers: { [HEADER]: SECRET },
    payload: { update_id: 1 },
  });
  expect(result.statusCode).toBe(200);
  expect(handle).toHaveBeenCalledOnce();
  await server.close();
});
