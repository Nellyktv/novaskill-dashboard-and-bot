import { expect, it } from 'vitest';

import { describeCause } from './describeCause.ts';

const PRIVATE_TEXT = 'мой адрес private@example.com';

const googleError = (status: number, reason: string) =>
  Object.assign(new Error(PRIVATE_TEXT), {
    name: 'GaxiosError',
    status,
    code: String(status),
    response: { status, data: { error: { status: reason, message: PRIVATE_TEXT } } },
  });

it.each([
  [googleError(403, 'PERMISSION_DENIED'), ['GaxiosError', '403', 'PERMISSION_DENIED']],
  [googleError(400, 'INVALID_ARGUMENT'), ['GaxiosError', '400', 'INVALID_ARGUMENT']],
  [Object.assign(new Error(PRIVATE_TEXT), { code: 'ECONNRESET' }), ['Error', 'ECONNRESET']],
  [new TypeError(PRIVATE_TEXT), ['TypeError']],
])('описывает причину без текста сообщения: %#', (cause, expected) => {
  expect(describeCause(cause)).toEqual(expected);
});

it('пропускает коды со свободным текстом', () => {
  const cause = Object.assign(new Error('x'), {
    code: PRIVATE_TEXT,
    response: { data: { error: { status: PRIVATE_TEXT } } },
  });
  expect(describeCause(cause)).toEqual(['Error']);
});

it.each([undefined, null, 'строка', 42])('возвращает пустой список для %s', (cause) => {
  expect(describeCause(cause)).toEqual([]);
});
