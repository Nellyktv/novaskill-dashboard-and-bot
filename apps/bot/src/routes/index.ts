import type { FastifyInstance } from 'fastify';
import type { Bot } from 'grammy';

import { healthRouter } from './healthRouter.ts';
import { webhookRouter } from './webhookRouter.ts';

export const registerRoutes = (server: FastifyInstance, bot: Bot, secret: string) => {
  healthRouter(server);
  return webhookRouter(server, bot, secret);
};
