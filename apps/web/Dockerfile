# Сборка из корня репозитория: docker build -f apps/web/Dockerfile .
FROM node:22-alpine AS build
RUN corepack enable && corepack prepare pnpm@10.4.1 --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json render.yaml ./
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter @lenivins/novaskill-report...
COPY apps/web apps/web
RUN pnpm --filter @lenivins/novaskill-report build
# Заголовки безопасности берутся из render.yaml, чтобы Docker и Render отдавали одно и то же
RUN cd apps/web && node -e " \
  const { parse } = require('yaml'); \
  const { services } = parse(require('fs').readFileSync('../../render.yaml', 'utf8')); \
  const site = services.find((s) => s.runtime === 'static'); \
  const lines = site.headers.filter((h) => h.path === '/*') \
    .map((h) => 'add_header ' + h.name + ' \"' + h.value.replace(/\s+/g, ' ').trim() + '\" always;'); \
  require('fs').writeFileSync('/app/security-headers.conf', lines.join('\n') + '\n');"

FROM nginx:1.27-alpine
COPY apps/web/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
