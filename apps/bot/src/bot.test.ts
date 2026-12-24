import type { Message, Sticker } from 'grammy/types';
import { afterEach, expect, it, vi } from 'vitest';

import { createBot } from './bot.ts';
import { createEmailService } from './service/email-service.ts';
import { TEXTS } from './texts/ru.ts';
import type { SaveEmail } from './types/email.ts';

const EMAIL = 'test@example.com';
const START = '/start';
const LIMIT = 10;
const FILE = { file_id: 'file', file_unique_id: 'unique' };
const PHOTO = { ...FILE, width: 100, height: 100 };
const STICKER: Sticker = { ...PHOTO, type: 'regular', is_animated: false, is_video: false };
const MEDIA = [
  { name: 'стикер', content: { sticker: STICKER } },
  { name: 'фото с адресом в подписи', content: { photo: [PHOTO], caption: EMAIL } },
  { name: 'документ', content: { document: FILE } },
  { name: 'голосовое сообщение', content: { voice: { ...FILE, duration: 1 } } },
];

type MediaContent = (typeof MEDIA)[number]['content'];

const getTextMessage = (text: string): Pick<Message.TextMessage, 'text' | 'entities'> => ({
  text,
  entities: text.startsWith('/') ? [{ type: 'bot_command', offset: 0, length: text.length }] : [],
});

const setup = async () => {
  const saveEmail = vi.fn<SaveEmail>().mockResolvedValue('saved');
  const bot = createBot('offline', saveEmail);
  const api = vi
    .fn()
    .mockResolvedValueOnce({ ok: true, result: { id: 1, is_bot: true, username: 'test_bot' } })
    .mockResolvedValue({ ok: true, result: {} });
  bot.api.config.use(api);
  await bot.init();
  api.mockClear();

  let updateId = 0;
  const send = (content: string | MediaContent) =>
    bot.handleUpdate({
      update_id: ++updateId,
      message: {
        message_id: updateId,
        date: 1,
        from: { id: 42, is_bot: false, first_name: 'Тест' },
        chat: { id: 42, type: 'private', first_name: 'Тест' },
        ...(typeof content === 'string' ? getTextMessage(content) : content),
      },
    });

  const expectOnlyReply = (text: string) => {
    expect(api).toHaveBeenCalledOnce();
    expect(api.mock.calls[0].slice(1, 3)).toEqual([
      'sendMessage',
      expect.objectContaining({ text }),
    ]);
  };

  return { api, saveEmail, send, expectOnlyReply };
};

afterEach(() => {
  vi.restoreAllMocks();
});

it('через handleUpdate отвечает об ошибке таблицы и принимает следующее сообщение', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const { api, saveEmail, send } = await setup();
  const sheets = {
    findEmail: vi.fn().mockResolvedValue(false),
    appendRow: vi.fn().mockRejectedValueOnce(new Error(EMAIL)).mockResolvedValue(undefined),
  };
  saveEmail.mockImplementation(createEmailService(sheets).saveEmail);

  await send(EMAIL);
  expect(api.mock.calls[0].slice(1, 3)).toEqual([
    'sendMessage',
    expect.objectContaining({ text: TEXTS.error }),
  ]);
  expect(log).toHaveBeenCalledExactlyOnceWith(503, 'SHEETS_UNAVAILABLE', 'cause:', 'Error');
  await send(EMAIL);
  expect(api).toHaveBeenCalledTimes(2);
  expect(api.mock.calls[1][2]).toMatchObject({ text: TEXTS.saved });
});

it('отвечает на /start только приветствием', async () => {
  const { expectOnlyReply, saveEmail, send } = await setup();
  await send(START);
  expect(saveEmail).not.toHaveBeenCalled();
  expectOnlyReply(TEXTS.start);
});

it('передаёт текст в сервис имейлов', async () => {
  const { expectOnlyReply, saveEmail, send } = await setup();
  await send(EMAIL);
  expect(saveEmail).toHaveBeenCalledExactlyOnceWith(EMAIL);
  expectOnlyReply(TEXTS.saved);
});

it.each(['invalid', 'duplicate'] as const)('через handleUpdate отвечает на %s', async (result) => {
  const { expectOnlyReply, saveEmail, send } = await setup();
  saveEmail.mockResolvedValueOnce(result);
  await send(EMAIL);
  expectOnlyReply(TEXTS[result]);
});

it.each(MEDIA)('на $name просит прислать адрес без вызова сервиса', async ({ content }) => {
  const { expectOnlyReply, saveEmail, send } = await setup();
  await send(content);
  expect(saveEmail).not.toHaveBeenCalled();
  expectOnlyReply(TEXTS.invalid);
});

it('на незнакомую команду /help просит прислать адрес без вызова сервиса', async () => {
  const { expectOnlyReply, saveEmail, send } = await setup();
  await send('/help');
  expect(saveEmail).not.toHaveBeenCalled();
  expectOnlyReply(TEXTS.invalid);
});

it.each([START, EMAIL, { sticker: STICKER }])('применяет общий лимит к %j', async (content) => {
  const { api, saveEmail, send } = await setup();
  await send({ document: FILE });
  for (let i = 1; i < LIMIT; i++) await send(START);
  await send(content);
  await send(content);

  expect(saveEmail).not.toHaveBeenCalled();
  expect(api).toHaveBeenCalledTimes(LIMIT + 1);
  expect(api.mock.calls[LIMIT][2]).toMatchObject({ text: TEXTS.tooMany });
});
