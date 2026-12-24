import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { parse } from 'yaml';

import { initTheme } from './src/shared/utils/initTheme.ts';

interface RenderService {
  runtime: string;
  headers?: { path: string; name: string; value: string }[];
}

const RENDER_FILE = new URL('../../render.yaml', import.meta.url);
const { services }: { services: RenderService[] } = parse(readFileSync(RENDER_FILE, 'utf8'));
const site = services.find(({ runtime }) => runtime === 'static');
const SECURITY_HEADERS = Object.fromEntries(
  (site?.headers ?? []).filter(({ path }) => path === '/*').map(({ name, value }) => [name, value]),
);
const THEME_FILE = 'init-theme.js';
const THEME_SCRIPT = `(${initTheme.toString()})();`;

const config = defineConfig({
  resolve: { alias: { '@shared': fileURLToPath(new URL('./src/shared', import.meta.url)) } },
  preview: { headers: SECURITY_HEADERS },
  plugins: [
    {
      name: 'init-theme',
      configureServer(server) {
        server.middlewares.use(`/${THEME_FILE}`, (_request, response) => {
          response.setHeader('Content-Type', 'text/javascript');
          response.end(THEME_SCRIPT);
        });
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: THEME_FILE, source: THEME_SCRIPT });
      },
      transformIndexHtml: () => [
        { tag: 'script', attrs: { src: `/${THEME_FILE}` }, injectTo: 'head-prepend' },
      ],
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});

export { config as default };
