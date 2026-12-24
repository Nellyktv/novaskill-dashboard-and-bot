import type { FastifyInstance } from 'fastify';

export const healthRouter = (server: FastifyInstance) => {
  server.get('/health', async () => ({ ok: true }));
};
