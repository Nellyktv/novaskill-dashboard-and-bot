import Fastify from 'fastify';
import { Bot, BotError, Context } from 'grammy';
import { afterEach, expect, it, vi } from 'vitest';

import { getEnv } from '../env.ts';
import { ApiError } from '../errors/ApiError.ts';
import { TEXTS } from '../texts/ru.ts';
import { botErrorHandler, registerErrorHandler, startupErrorHandler } from './errorHandler.ts';

const PRIVATE_TEXT = 'мой адрес private@example.com';
const mockLog = () => vi.spyOn(console, 'error').mockImplementation(() => {});

const createContext = async () => {
  const bot = new Bot('offline');
  bot.api.config.use(vi.fn().mockResolvedValue({ ok: true, result: { id: 1, is_bot: true } }));
  await bot.init();
  const ctx = new Context(
    {
      update_id: 1,
      message: {
        message_id: 1,
        date: 1,
        from: { id: 1, is_bot: false, first_name: 'Тест' },
        chat: { id: 1, type: 'private', first_name: 'Тест' },
        text: PRIVATE_TEXT,
      },
    },
    bot.api,
    bot.botInfo,
  );
  const reply = vi.spyOn(ctx, 'reply');
  return { ctx, reply };
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it.each([
  {
    error: new ApiError(503, 'SHEETS_UNAVAILABLE'),
    status: 503,
    logged: [503, 'SHEETS_UNAVAILABLE'],
  },
  { error: new TypeError(PRIVATE_TEXT), status: 500, logged: ['UNEXPECTED_ERROR', 'TypeError'] },
])(
  'Fastify возвращает пустой ответ $status и скрывает детали',
  async ({ error, status, logged }) => {
    const log = mockLog();
    const server = Fastify();
    registerErrorHandler(server);
    server.get('/', async () => {
      throw error;
    });

    const response = await server.inject({ method: 'GET', url: '/' });
    await server.close();
    expect(response.statusCode).toBe(status);
    expect(response.body).toBe('');
    expect(log).toHaveBeenCalledExactlyOnceWith(...logged);
  },
);

it('отвечает пользователю и логирует только статус и код причины BotError', async () => {
  const log = mockLog();
  const { ctx, reply } = await createContext();
  await botErrorHandler(new BotError(new ApiError(503, 'SHEETS_UNAVAILABLE'), ctx));
  expect(reply).toHaveBeenCalledExactlyOnceWith(TEXTS.error);
  expect(log).toHaveBeenCalledExactlyOnceWith(503, 'SHEETS_UNAVAILABLE');
  expect(JSON.stringify(log.mock.calls)).not.toContain(PRIVATE_TEXT);
});

it('переживает сбой reply и не раскрывает текст ошибки или токен', async () => {
  const log = mockLog();
  const { ctx, reply } = await createContext();
  reply.mockRejectedValueOnce(new Error('secret-token'));
  const err = new BotError(new TypeError(PRIVATE_TEXT), ctx);
  await expect(botErrorHandler(err)).resolves.toBeUndefined();
  expect(reply).toHaveBeenCalledExactlyOnceWith(TEXTS.error);
  expect(log).toHaveBeenCalledWith('UNEXPECTED_ERROR', 'TypeError');
  expect(JSON.stringify(log.mock.calls)).not.toContain(PRIVATE_TEXT);
  expect(JSON.stringify(log.mock.calls)).not.toContain('secret-token');
});

it('логирует безопасное описание причины сбоя Google без текста ошибки', async () => {
  const log = mockLog();
  const { ctx } = await createContext();
  const cause = Object.assign(new Error(PRIVATE_TEXT), {
    name: 'GaxiosError',
    status: 403,
    response: { status: 403, data: { error: { status: 'PERMISSION_DENIED' } } },
  });
  await botErrorHandler(new BotError(ApiError.unavailable('SHEETS_UNAVAILABLE', cause), ctx));
  expect(log).toHaveBeenCalledExactlyOnceWith(
    503,
    'SHEETS_UNAVAILABLE',
    'cause:',
    'GaxiosError',
    '403',
    'PERMISSION_DENIED',
  );
  expect(JSON.stringify(log.mock.calls)).not.toContain(PRIVATE_TEXT);
});

const getStartupLog = (error: unknown) => {
  const log = mockLog();
  const exit = vi.spyOn(process, 'exit').mockImplementation(() => {
    throw new Error('exit');
  });
  expect(() => startupErrorHandler(error)).toThrow('exit');
  expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  return log;
};

it('при сбое запуска пишет код, имя и сообщение исходной ошибки', () => {
  const log = getStartupLog(new TypeError('Не удалось прочитать ключ Google'));
  expect(log).toHaveBeenCalledExactlyOnceWith(
    'STARTUP_FAILED',
    'TypeError',
    'Не удалось прочитать ключ Google',
  );
});

it('сохраняет машинный код ApiError при сбое запуска', () => {
  const log = getStartupLog(ApiError.unavailable('SHEETS_UNAVAILABLE'));
  expect(log).toHaveBeenCalledExactlyOnceWith('STARTUP_FAILED', 'ApiError', 'SHEETS_UNAVAILABLE');
});

it('скрывает все вхождения токена, ключа Google и секрета вебхука', () => {
  vi.stubEnv('BOT_TOKEN', '123:token.test');
  vi.stubEnv('GOOGLE_PRIVATE_KEY', 'first\\nsecond');
  vi.stubEnv('WEBHOOK_SECRET', 'webhook-secret');
  const error = new Error(
    '123:token.test /webhook-secret first\\nsecond first\nsecond 123:token.test',
  );
  expect(getStartupLog(error)).toHaveBeenCalledExactlyOnceWith(
    'STARTUP_FAILED',
    'Error',
    '[скрыто] /[скрыто] [скрыто] [скрыто] [скрыто]',
  );
});

it('скрывает многострочный ключ и после экранирования переносов строк', () => {
  vi.stubEnv('GOOGLE_PRIVATE_KEY', 'first\nsecond\n');
  const error = new Error('Ключ first\\nsecond\\n отклонён');
  expect(getStartupLog(error)).toHaveBeenCalledExactlyOnceWith(
    'STARTUP_FAILED',
    'Error',
    'Ключ [скрыто] отклонён',
  );
});

it('пропускает пустые секреты и скрывает токен после удаления пробелов', () => {
  vi.stubEnv('BOT_TOKEN', '  test-token  ');
  vi.stubEnv('GOOGLE_PRIVATE_KEY', '');
  vi.stubEnv('WEBHOOK_SECRET', undefined);
  const error = new Error('Сбой test-token');
  error.name = 'Ошибка test-token';
  expect(getStartupLog(error)).toHaveBeenCalledExactlyOnceWith(
    'STARTUP_FAILED',
    'Ошибка [скрыто]',
    'Сбой [скрыто]',
  );
});

it('при ошибке схемы пишет только имена неверных переменных без значений и повторов', () => {
  try {
    getEnv({
      NODE_ENV: 'production',
      BOT_TOKEN: 'offline',
      GOOGLE_PRIVATE_KEY: 'test-key',
      GOOGLE_SERVICE_ACCOUNT_EMAIL: 'test@example.com',
      SPREADSHEET_ID: 'test-sheet',
      PORT: 'invalid-port',
      PUBLIC_URL: 'private-url',
      WEBHOOK_SECRET: 'invalid secret',
    });
  } catch (error) {
    const log = getStartupLog(error);
    expect(log).toHaveBeenCalledExactlyOnceWith(
      'STARTUP_FAILED',
      'INVALID_ENV',
      'PORT',
      'PUBLIC_URL',
      'WEBHOOK_SECRET',
    );
    return;
  }
  expect.fail('Некорректные настройки должны прервать запуск');
});

it('не раскрывает произвольное значение, брошенное вместо ошибки', () => {
  expect(getStartupLog(PRIVATE_TEXT)).toHaveBeenCalledExactlyOnceWith('STARTUP_FAILED', 'Unknown');
});
