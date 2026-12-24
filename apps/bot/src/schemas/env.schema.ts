import { z } from 'zod';

const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;
const MAX_SECRET_LENGTH = 256;
const required = z.string().trim().min(1);
const common = z.object({
  BOT_TOKEN: required,
  PORT: z.coerce.number().int().positive().max(MAX_PORT).default(DEFAULT_PORT),
  SPREADSHEET_ID: required,
  SHEET_NAME: required.default('Задача 2'),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: required.pipe(z.email()),
  GOOGLE_PRIVATE_KEY: required,
});

export const envSchema = z.discriminatedUnion('NODE_ENV', [
  common.extend({ NODE_ENV: z.literal('development') }),
  common.extend({
    NODE_ENV: z.literal('production'),
    PUBLIC_URL: required
      .pipe(z.url())
      .refine((value) => value.startsWith('https://'))
      .transform((value) => new URL(value).origin),
    WEBHOOK_SECRET: required.max(MAX_SECRET_LENGTH).regex(/^[A-Za-z0-9_-]+$/),
  }),
]);
