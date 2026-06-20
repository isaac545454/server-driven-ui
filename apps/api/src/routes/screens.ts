import { FastifyInstance } from 'fastify';
import { getPublishedScreenConfig } from '../services/screen-builder';

export async function publicScreenRoutes(app: FastifyInstance) {
  app.get('/screens/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const config = await getPublishedScreenConfig(slug);
    if (!config) {
      return reply.status(404).send({ error: 'Screen not found or not published' });
    }
    return config;
  });
}
