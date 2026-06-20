import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from 'dotenv';
import path from 'path';
import { runMigrations } from './db';
import { publicScreenRoutes } from './routes/screens';
import { adminRoutes } from './routes/admin';

config({ path: path.resolve(process.cwd(), 'apps/api/.env') });

const PORT = Number(process.env.PORT ?? 3333);

async function bootstrap() {
  runMigrations();

  const app = Fastify({ logger: true });

  await app.register(cors, { origin: true });

  app.get('/api/health', async () => ({ status: 'ok' }));

  await app.register(
    async (api) => {
      await publicScreenRoutes(api);
      await adminRoutes(api);
    },
    { prefix: '/api' }
  );

  await app.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`API running at http://localhost:${PORT}/api`);
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
