import { readFileSync } from 'node:fs';
import { build } from 'vite';
import { expect, it } from 'vitest';

import config from './vite.config.ts';

const expectExternalScripts = (html: string) => {
  const scripts = html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi) ?? [];
  expect(scripts.length).toBeGreaterThan(0);
  for (const script of scripts) {
    expect(script).toMatch(/\ssrc="\/[^/"][^"]*"[^>]*>\s*<\/script>/);
  }
};

it('применяет заголовки безопасности при локальном просмотре', () => {
  expect(config.preview?.headers).toMatchObject({
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self'",
      "img-src 'self' data:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'none'",
    ].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });
});

it('подключает только внешние скрипты в исходном и собранном HTML', async () => {
  expectExternalScripts(readFileSync(new URL('./index.html', import.meta.url), 'utf8'));
  const result = await build({ build: { write: false }, logLevel: 'silent' });
  const files = [result].flat().flatMap((chunk) => ('output' in chunk ? chunk.output : []));
  const html = files.find((file) => file.fileName === 'index.html');
  if (html?.type !== 'asset') throw new Error('Нет index.html в сборке');
  expectExternalScripts(String(html.source));
});
