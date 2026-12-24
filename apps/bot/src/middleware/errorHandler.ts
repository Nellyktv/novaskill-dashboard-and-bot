import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { BotError } from 'grammy';

import { getStartupSecrets } from '../env.ts';
import { ApiError, ERROR_CODES } from '../errors/ApiError.ts';
import { InvalidEnvError } from '../errors/InvalidEnvError.ts';
import { TEXTS } from '../texts/ru.ts';
import { describeCause } from '../utils/describeCause.ts';

const SERVER_ERROR = 500;

const logError = (error: unknown) => {
  if (error instanceof ApiError) {
    const cause = describeCause(error.cause);
    console.error(error.status, error.message, ...(cause.length ? ['cause:', ...cause] : []));
    return;
  }
  console.error(ERROR_CODES.UNEXPECTED_ERROR, error instanceof Error ? error.name : 'Unknown');
};

export const botErrorHandler = async (err: BotError) => {
  logError(err.error);
  try {
    await err.ctx.reply(TEXTS.error);
  } catch (error) {
    logError(error);
  }
};

export const fastifyErrorHandler = (
  error: unknown,
  _request: FastifyRequest,
  reply: FastifyReply,
) => {
  logError(error);
  reply.code(error instanceof ApiError ? error.status : SERVER_ERROR).send();
};

export const registerErrorHandler = (server: FastifyInstance) => {
  server.setErrorHandler(fastifyErrorHandler);
};

const getStartupDetails = (error: unknown) => {
  if (error instanceof InvalidEnvError) return [error.message, ...error.variables];
  if (!(error instanceof Error)) return ['Unknown'];

  const secrets = getStartupSecrets();
  const redact = (text: string) =>
    secrets.reduce((result, secret) => result.replaceAll(secret, '[скрыто]'), text);
  return [redact(error.name), redact(error.message)];
};

export const startupErrorHandler = (error: unknown) => {
  console.error(ERROR_CODES.STARTUP_FAILED, ...getStartupDetails(error));
  process.exit(1);
};
