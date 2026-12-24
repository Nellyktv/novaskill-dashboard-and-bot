import { expect, it } from 'vitest';

import { ApiError } from './ApiError.ts';

it.each([
  ['badRequest', 400],
  ['unauthorized', 401],
  ['internal', 500],
  ['unavailable', 503],
] as const)('%s создаёт ApiError со статусом %i и переданным кодом', (method, status) => {
  const error = ApiError[method]('TEST_CODE');
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toBeInstanceOf(Error);
  expect(error).toMatchObject({ name: 'ApiError', status, message: 'TEST_CODE' });
});

it('сохраняет исходную ошибку в cause', () => {
  const cause = new Error('original');
  expect(ApiError.unavailable('TEST_CODE', cause).cause).toBe(cause);
  expect(ApiError.unavailable('TEST_CODE').cause).toBeUndefined();
});
