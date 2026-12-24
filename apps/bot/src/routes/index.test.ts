import Fastify from 'fastify';
import { expect, it, vi } from 'vitest';

import { createBot } from '../bot.ts';
import { registerRoutes } from './index.ts';

const SECRET = 'test-only';

it('подключает health и возвращает адрес зарегистрированного вебхука', async () => {
  const server = Fastify();
  const bot = createBot('offline', vi.fn());
  const path = registerRoutes(server, bot, SECRET);
  expect(path).toBe('/telegram/' + SECRET);

  const health = await server.inject({ method: 'GET', url: '/health' });
  const webhook = await server.inject({ method: 'POST', url: path, payload: {} });
  await server.close();
  expect(health.statusCode).toBe(200);
  expect(health.json()).toEqual({ ok: true });
  expect(webhook.statusCode).toBe(401);
});
