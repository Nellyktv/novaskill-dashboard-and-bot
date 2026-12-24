import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '../errors/ApiError.ts';
import type { GoogleSheets } from '../types/googleSheets.ts';
import { createEmailService, parseEmail } from './email-service.ts';

const ADDRESS = 'name@example.com';
const MAX_EMAIL_LENGTH = 254;
const LONG_MESSAGE_LENGTHS = [MAX_EMAIL_LENGTH + 1, 300, 4096];
const DOMAIN_LABEL = 'a'.repeat(62);
const LONG_DOMAIN = `@${DOMAIN_LABEL}.${DOMAIN_LABEL}.${DOMAIN_LABEL}.com`;
const getAddress = (length: number) => 'a'.repeat(length - LONG_DOMAIN.length) + LONG_DOMAIN;
const googleSheets = {
  findEmail: vi.fn<GoogleSheets['findEmail']>(),
  appendRow: vi.fn<GoogleSheets['appendRow']>(),
};

beforeEach(() => {
  vi.resetAllMocks();
  googleSheets.findEmail.mockResolvedValue(false);
  googleSheets.appendRow.mockResolvedValue(undefined);
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-06-30T22:25:48Z'));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Обработка имейла', () => {
  it('нормализует регистр и пробелы, сохраняет плюс', () => {
    expect(parseEmail('  Name+Test@EXAMPLE.com ')).toBe('name+test@example.com');
  });

  it('принимает адрес длиной 254 символа после удаления внешних пробелов', async () => {
    const address = getAddress(MAX_EMAIL_LENGTH);
    const { saveEmail } = createEmailService(googleSheets);
    expect(await saveEmail(` ${address} `)).toBe('saved');
    expect(googleSheets.findEmail).toHaveBeenCalledWith(address);
  });

  it.each(LONG_MESSAGE_LENGTHS)('отклоняет адрес длиной %i до запроса в Google', async (length) => {
    const { saveEmail } = createEmailService(googleSheets);
    expect(await saveEmail(getAddress(length))).toBe('invalid');
    expect(googleSheets.findEmail).not.toHaveBeenCalled();
    expect(googleSheets.appendRow).not.toHaveBeenCalled();
  });

  it('пишет только московское время и адрес', async () => {
    const { saveEmail } = createEmailService(googleSheets);
    expect(await saveEmail(' Name@EXAMPLE.COM ')).toBe('saved');
    expect(googleSheets.findEmail).toHaveBeenCalledWith(ADDRESS);
    expect(googleSheets.appendRow).toHaveBeenCalledExactlyOnceWith([
      '01.07.2026, 01:25:48',
      ADDRESS,
    ]);
  });

  it('пропускает дубли', async () => {
    googleSheets.findEmail.mockResolvedValue(true);
    const { saveEmail } = createEmailService(googleSheets);
    expect(await saveEmail(ADDRESS)).toBe('duplicate');
    expect(googleSheets.appendRow).not.toHaveBeenCalled();
  });

  it.each(['', 'привет', 'вот name@example.com', 'name@', 'name@ex.com\nother@ex.com'])(
    'не отправляет в Google некорректный ввод %s',
    async (text) => {
      const { saveEmail } = createEmailService(googleSheets);
      expect(await saveEmail(text)).toBe('invalid');
      expect(googleSheets.findEmail).not.toHaveBeenCalled();
      expect(googleSheets.appendRow).not.toHaveBeenCalled();
    },
  );

  it.each(['findEmail', 'appendRow'] as const)(
    'при сбое %s отклоняет запись и обрабатывает следующую в очереди',
    async (method) => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      googleSheets[method].mockRejectedValueOnce(new Error(ADDRESS));
      const { saveEmail } = createEmailService(googleSheets);
      const failed = saveEmail(ADDRESS);
      const next = saveEmail('next@example.com');

      await expect(failed).rejects.toBeInstanceOf(ApiError);
      await expect(failed).rejects.toMatchObject({ status: 503, message: 'SHEETS_UNAVAILABLE' });
      await expect(failed).rejects.toHaveProperty(
        'cause',
        expect.objectContaining({ message: ADDRESS }),
      );
      await expect(next).resolves.toBe('saved');
      expect(googleSheets.appendRow).toHaveBeenLastCalledWith([
        expect.any(String),
        'next@example.com',
      ]);
      expect(log).not.toHaveBeenCalled();
    },
  );

  it('преобразует и синхронный сбой таблицы в ApiError', async () => {
    googleSheets.findEmail.mockImplementationOnce(() => {
      throw new Error(ADDRESS);
    });
    const { saveEmail } = createEmailService(googleSheets);
    await expect(saveEmail(ADDRESS)).rejects.toMatchObject({
      status: 503,
      message: 'SHEETS_UNAVAILABLE',
      cause: expect.any(Error),
    });
    expect(googleSheets.appendRow).not.toHaveBeenCalled();
  });

  it('при одновременной отправке одного адреса пишет только одну строку', async () => {
    const rows = new Set<string>();
    googleSheets.findEmail.mockImplementation(async (email) => rows.has(email));
    googleSheets.appendRow.mockImplementation(async ([, email]) => {
      rows.add(email);
    });
    const { saveEmail } = createEmailService(googleSheets);
    const results = await Promise.all([saveEmail(ADDRESS), saveEmail(ADDRESS.toUpperCase())]);
    expect(results).toEqual(['saved', 'duplicate']);
    expect(googleSheets.appendRow).toHaveBeenCalledOnce();
  });
});
