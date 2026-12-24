import Fastify from 'fastify';
import { expect, it, vi } from 'vitest';

import { verifyWebhookSecret } from './verifyWebhookSecret.ts';

const SECRET = 'test-only';
const HEADER = 'X-Telegram-Bot-Api-Secret-Token';

it.each([undefined, '', 'short', 'test-onlY', 'test-only-extra', SECRET])(
  'проверяет заголовок %s до вызова обработчика',
  async (token) => {
    const server = Fastify();
    const handler = vi.fn(async () => ({ ok: true }));
    server.post('/', { preHandler: verifyWebhookSecret(SECRET) }, handler);

    const headers = token === undefined ? {} : { [HEADER]: token };
    const response = await server.inject({ method: 'POST', url: '/', headers });
    expect(response.statusCode).toBe(token === SECRET ? 200 : 401);
    expect(handler).toHaveBeenCalledTimes(token === SECRET ? 1 : 0);
    await server.close();
  },
);
