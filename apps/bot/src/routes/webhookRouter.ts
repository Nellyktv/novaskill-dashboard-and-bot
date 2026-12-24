import type { FastifyInstance } from 'fastify';
import { webhookCallback, type Bot } from 'grammy';

import { verifyWebhookSecret } from '../middleware/verifyWebhookSecret.ts';

export const webhookRouter = (server: FastifyInstance, bot: Bot, secret: string) => {
  const path = `/telegram/${secret}`;
  server.post(path, { preHandler: verifyWebhookSecret(secret) }, webhookCallback(bot, 'fastify'));
  return path;
};
