import { createHash, timingSafeEqual } from 'node:crypto';
import type { preHandlerAsyncHookHandler } from 'fastify';

const SECRET_HEADER = 'x-telegram-bot-api-secret-token';
const UNAUTHORIZED = 401;

// Дайджесты одинаковой длины даже для заголовка произвольного размера.
const digest = (value: string) => createHash('sha256').update(value).digest();

export const verifyWebhookSecret = (secret: string): preHandlerAsyncHookHandler => {
  const expected = digest(secret);
  return async (request, reply) => {
    const token = request.headers[SECRET_HEADER];
    if (typeof token !== 'string' || !timingSafeEqual(expected, digest(token))) {
      return reply.code(UNAUTHORIZED).send();
    }
  };
};
