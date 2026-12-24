import Fastify from 'fastify';
import { expect, it } from 'vitest';

import { healthRouter } from './healthRouter.ts';

it('отвечает на GET /health без подключения бота', async () => {
  const server = Fastify();
  healthRouter(server);
  const response = await server.inject({ method: 'GET', url: '/health' });
  expect(response.statusCode).toBe(200);
  expect(response.json()).toEqual({ ok: true });
  await server.close();
});
