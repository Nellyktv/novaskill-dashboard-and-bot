import { TEXTS } from '../texts/ru.ts';
import type { MessageContext } from '../types/context.ts';
import type { SaveEmail } from '../types/email.ts';

export const createEmailHandler = (saveEmail: SaveEmail) => async (ctx: MessageContext) => {
  const text = ctx.message?.text;
  if (text === undefined) return;
  const result = await saveEmail(text);
  await ctx.reply(TEXTS[result]);
};
