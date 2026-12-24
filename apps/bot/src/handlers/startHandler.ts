import { TEXTS } from '../texts/ru.ts';
import type { MessageContext } from '../types/context.ts';

export const startHandler = async (ctx: MessageContext) => {
  await ctx.reply(TEXTS.start);
};
