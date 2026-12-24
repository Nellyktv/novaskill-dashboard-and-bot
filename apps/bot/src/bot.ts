import { Bot } from 'grammy';

import { createEmailHandler } from './handlers/emailHandler.ts';
import { invalidMessageHandler } from './handlers/invalidMessageHandler.ts';
import { startHandler } from './handlers/startHandler.ts';
import { botErrorHandler } from './middleware/errorHandler.ts';
import { createRateLimit } from './middleware/rateLimit.ts';
import type { SaveEmail } from './types/email.ts';

export const createBot = (token: string, saveEmail: SaveEmail) => {
  const bot = new Bot(token);
  // В отличие от bot.catch, эта граница работает и при вызове handleUpdate из вебхука.
  const handlers = bot.errorBoundary(botErrorHandler);
  handlers.use(createRateLimit());
  handlers.command('start', startHandler);
  handlers
    .on('message:text')
    .filter((ctx) => !ctx.message.text.startsWith('/'), createEmailHandler(saveEmail));
  handlers.on('message', invalidMessageHandler);
  return bot;
};
