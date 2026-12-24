import type { NextFunction } from 'grammy';

import { TEXTS } from '../texts/ru.ts';
import type { MessageContext } from '../types/context.ts';

const RATE_LIMIT_MESSAGES = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;

interface ChatWindow {
  expiresAt: number;
  count: number;
}

export const createRateLimit = () => {
  const windows = new Map<number, ChatWindow>();

  return async (ctx: MessageContext, next: NextFunction) => {
    if (!ctx.message) return next();

    const now = Date.now();
    // Окна одной длины истекают в порядке добавления в Map.
    for (const [id, window] of windows) {
      if (window.expiresAt > now) break;
      windows.delete(id);
    }

    const chatId = ctx.message.chat.id;
    let window = windows.get(chatId);
    if (!window) {
      window = { expiresAt: now + RATE_LIMIT_WINDOW_MS, count: 0 };
      windows.set(chatId, window);
    }

    window.count++;
    if (window.count <= RATE_LIMIT_MESSAGES) return next();
    if (window.count === RATE_LIMIT_MESSAGES + 1) await ctx.reply(TEXTS.tooMany);
  };
};
