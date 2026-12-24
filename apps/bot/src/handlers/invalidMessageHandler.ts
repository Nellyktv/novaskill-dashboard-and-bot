import { TEXTS } from '../texts/ru.ts';
import type { MessageContext } from '../types/context.ts';

export const invalidMessageHandler = async (ctx: MessageContext) => {
  await ctx.reply(TEXTS.invalid);
};
