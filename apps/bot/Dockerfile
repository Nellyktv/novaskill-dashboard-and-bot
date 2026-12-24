# Сборка из корня репозитория: docker build -f apps/bot/Dockerfile .
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.4.1 --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/bot/package.json apps/bot/

FROM base AS build
RUN pnpm install --frozen-lockfile --filter @lenivins/iloyou-bot...
COPY apps/bot apps/bot
RUN pnpm --filter @lenivins/iloyou-bot build

FROM base AS runtime
ENV NODE_ENV=production
RUN pnpm install --frozen-lockfile --prod --filter @lenivins/iloyou-bot... \
  && pnpm store prune
COPY --from=build /app/apps/bot/dist apps/bot/dist
WORKDIR /app/apps/bot
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
