import Fastify from 'fastify';

import { createBot } from './bot.ts';
import { getEnv } from './env.ts';
import { createGoogleSheets } from './integrations/googleSheets.ts';
import { registerErrorHandler, startupErrorHandler } from './middleware/errorHandler.ts';
import { registerRoutes } from './routes/index.ts';
import { createEmailService } from './service/email-service.ts';

const start = async () => {
  const env = getEnv();
  const sheets = createGoogleSheets(env);
  const { saveEmail } = createEmailService(sheets);
  const bot = createBot(env.BOT_TOKEN, saveEmail);

  if (env.NODE_ENV === 'development') {
    await bot.api.deleteWebhook();
    await bot.start();
    return;
  }

  const server = Fastify({ logger: false });
  registerErrorHandler(server);
  const path = registerRoutes(server, bot, env.WEBHOOK_SECRET);
  await bot.init();
  await server.listen({ host: '0.0.0.0', port: env.PORT });
  await bot.api.setWebhook(env.PUBLIC_URL + path, { secret_token: env.WEBHOOK_SECRET });
};

start().catch(startupErrorHandler);
