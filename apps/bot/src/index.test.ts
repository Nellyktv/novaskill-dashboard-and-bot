import { afterEach, expect, it, vi } from 'vitest';

const bot = {
  start: vi.fn(),
  init: vi.fn(),
  isRunning: () => false,
  api: { deleteWebhook: vi.fn(), setWebhook: vi.fn() },
};
const server = {
  get: vi.fn(),
  post: vi.fn(),
  listen: vi.fn(),
  setErrorHandler: vi.fn(),
};
const getEnv = vi.fn();

vi.mock('fastify', () => ({ default: () => server }));
vi.mock('./env.ts', () => ({ getEnv }));
vi.mock('./bot.ts', () => ({ createBot: () => ({ ...bot }) }));
vi.mock('./integrations/googleSheets.ts', () => ({ createGoogleSheets: vi.fn() }));

afterEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
});

it('в разработке снимает вебхук перед опросом Telegram', async () => {
  getEnv.mockReturnValue({ NODE_ENV: 'development' });
  await import('./index.ts');
  expect(bot.api.deleteWebhook).toHaveBeenCalledBefore(bot.start);
  expect(bot.start).toHaveBeenCalledOnce();
  expect(server.listen).not.toHaveBeenCalled();
});

it('в production регистрирует вебхук только после запуска сервера', async () => {
  getEnv.mockReturnValue({
    NODE_ENV: 'production',
    PUBLIC_URL: 'https://example.com',
    WEBHOOK_SECRET: 'test-only',
    PORT: 8080,
  });
  await import('./index.ts');
  expect(bot.api.deleteWebhook).not.toHaveBeenCalled();
  expect(bot.init).toHaveBeenCalledBefore(server.listen);
  expect(server.listen).toHaveBeenCalledExactlyOnceWith({ host: '0.0.0.0', port: 8080 });
  expect(server.listen).toHaveBeenCalledBefore(bot.api.setWebhook);
  expect(bot.api.setWebhook).toHaveBeenCalledExactlyOnceWith(
    'https://example.com/telegram/test-only',
    {
      secret_token: 'test-only',
    },
  );
});
