import { InvalidEnvError } from './errors/InvalidEnvError.ts';
import { envSchema } from './schemas/env.schema.ts';
import type { Env } from './types/env.ts';

export const getEnv = (variables: NodeJS.ProcessEnv = process.env): Env => {
  const parsed = envSchema.safeParse(variables);
  if (!parsed.success) {
    const names = parsed.error.issues.map(({ path }) => String(path[0]));
    throw new InvalidEnvError([...new Set(names)]);
  }
  return parsed.data;
};

export const getStartupSecrets = () => {
  const { BOT_TOKEN, GOOGLE_PRIVATE_KEY, WEBHOOK_SECRET } = process.env;
  // Google и сериализованные ошибки могут по-разному передавать переносы строк.
  const key = GOOGLE_PRIVATE_KEY?.replaceAll('\\n', '\n');
  const values = [
    BOT_TOKEN,
    WEBHOOK_SECRET,
    GOOGLE_PRIVATE_KEY,
    key,
    key?.replaceAll('\n', '\\n'),
    key?.trim().replaceAll('\n', '\\n'),
  ];
  const secrets = new Set<string>();
  for (const value of values) {
    if (!value?.trim()) continue;
    secrets.add(value);
    secrets.add(value.trim());
  }
  return [...secrets].sort((a, b) => b.length - a.length);
};
