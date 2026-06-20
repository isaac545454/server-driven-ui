import { FastifyInstance } from 'fastify';
import { eq, asc } from 'drizzle-orm';
import { v4 as uuid } from 'uuid';
import { db } from '../db';
import { screens, sections } from '../db/schema';
import {
  createScreenSchema,
  updateScreenSchema,
  createSectionSchema,
  updateSectionSchema,
  reorderSectionsSchema,
  parseSectionProps,
  COMPONENT_TYPES,
  getDefaultPropsForType,
} from '@server-drive-ui/shared';
import {
  buildDraftPreview,
  publishScreen,
} from '../services/screen-builder';
import type { ScreenDetail, ScreenSummary, SectionRow } from '@server-drive-ui/shared';

function now() {
  return new Date().toISOString();
}

function mapSection(row: typeof sections.$inferSelect): SectionRow {
  return {
    id: row.id,
    screenId: row.screenId,
    type: row.type as SectionRow['type'],
    sortOrder: row.sortOrder,
    enabled: row.enabled,
    props: JSON.parse(row.props),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function getScreenDetail(id: string): Promise<ScreenDetail | null> {
  const screen = await db.query.screens.findFirst({ where: eq(screens.id, id) });
  if (!screen) return null;

  const sectionRows = await db.query.sections.findMany({
    where: eq(sections.screenId, id),
    orderBy: [asc(sections.sortOrder)],
  });

  return {
    id: screen.id,
    slug: screen.slug,
    title: screen.title,
    status: screen.status,
    themePreset: screen.themePreset,
    createdAt: screen.createdAt,
    updatedAt: screen.updatedAt,
    sections: sectionRows.map(mapSection),
  };
}

export async function adminRoutes(app: FastifyInstance) {
  app.get('/admin/screens', async () => {
    const rows = await db.query.screens.findMany();
    const summaries: ScreenSummary[] = rows.map((s) => ({
      id: s.id,
      slug: s.slug,
      title: s.title,
      status: s.status,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    }));
    return summaries;
  });

  app.post('/admin/screens', async (request, reply) => {
    const parsed = createScreenSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: parsed.error.flatten() });
    }

    const existing = await db.query.screens.findFirst({
      where: eq(screens.slug, parsed.data.slug),
    });
    if (existing) {
      return reply.status(409).send({ error: 'Slug already exists' });
    }

    const ts = now();
    const id = uuid();
    await db.insert(screens).values({
      id,
      slug: parsed.data.slug,
      title: parsed.data.title,
      status: 'draft',
      createdAt: ts,
      updatedAt: ts,
    });

    const detail = await getScreenDetail(id);
    return reply.status(201).send(detail);
  });

  app.get('/admin/screens/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const detail = await getScreenDetail(id);
    if (!detail) return reply.status(404).send({ error: 'Screen not found' });
    return detail;
  });

  app.patch('/admin/screens/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateScreenSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: parsed.error.flatten() });
    }

    const screen = await db.query.screens.findFirst({ where: eq(screens.id, id) });
    if (!screen) return reply.status(404).send({ error: 'Screen not found' });

    if (parsed.data.slug && parsed.data.slug !== screen.slug) {
      const existing = await db.query.screens.findFirst({
        where: eq(screens.slug, parsed.data.slug),
      });
      if (existing) {
        return reply.status(409).send({ error: 'Slug already exists' });
      }
    }

    await db
      .update(screens)
      .set({ ...parsed.data, updatedAt: now() })
      .where(eq(screens.id, id));

    const detail = await getScreenDetail(id);
    return detail;
  });

  app.post('/admin/screens/:id/sections', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = createSectionSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: parsed.error.flatten() });
    }

    const screen = await db.query.screens.findFirst({ where: eq(screens.id, id) });
    if (!screen) return reply.status(404).send({ error: 'Screen not found' });

    const existingSections = await db.query.sections.findMany({
      where: eq(sections.screenId, id),
      orderBy: [asc(sections.sortOrder)],
    });

    const props = parsed.data.props ?? getDefaultPropsForType(parsed.data.type);
    const validated = parseSectionProps(parsed.data.type, props);
    if (!validated.success) {
      return reply.status(422).send({ error: validated.error });
    }

    const ts = now();
    const sectionId = uuid();
    const sortOrder =
      existingSections.length > 0
        ? existingSections[existingSections.length - 1].sortOrder + 1
        : 0;

    await db.insert(sections).values({
      id: sectionId,
      screenId: id,
      type: parsed.data.type,
      sortOrder,
      enabled: parsed.data.enabled ?? true,
      props: JSON.stringify(validated.data),
      createdAt: ts,
      updatedAt: ts,
    });

    const detail = await getScreenDetail(id);
    return reply.status(201).send(detail);
  });

  app.patch('/admin/sections/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateSectionSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: parsed.error.flatten() });
    }

    const section = await db.query.sections.findFirst({
      where: eq(sections.id, id),
    });
    if (!section) return reply.status(404).send({ error: 'Section not found' });

    const type = parsed.data.type ?? section.type;
    const currentProps = JSON.parse(section.props);
    const props = parsed.data.props
      ? { ...currentProps, ...parsed.data.props }
      : currentProps;

    const validated = parseSectionProps(type, props);
    if (!validated.success) {
      return reply.status(422).send({ error: validated.error });
    }

    await db
      .update(sections)
      .set({
        type,
        props: JSON.stringify(validated.data),
        enabled: parsed.data.enabled ?? section.enabled,
        updatedAt: now(),
      })
      .where(eq(sections.id, id));

    const detail = await getScreenDetail(section.screenId);
    return detail;
  });

  app.delete('/admin/sections/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const section = await db.query.sections.findFirst({
      where: eq(sections.id, id),
    });
    if (!section) return reply.status(404).send({ error: 'Section not found' });

    await db.delete(sections).where(eq(sections.id, id));
    const detail = await getScreenDetail(section.screenId);
    return detail;
  });

  app.put('/admin/screens/:id/sections/reorder', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = reorderSectionsSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(422).send({ error: parsed.error.flatten() });
    }

    const screen = await db.query.screens.findFirst({ where: eq(screens.id, id) });
    if (!screen) return reply.status(404).send({ error: 'Screen not found' });

    const ts = now();
    for (let i = 0; i < parsed.data.orderedIds.length; i++) {
      await db
        .update(sections)
        .set({ sortOrder: i, updatedAt: ts })
        .where(eq(sections.id, parsed.data.orderedIds[i]));
    }

    const detail = await getScreenDetail(id);
    return detail;
  });

  app.post('/admin/screens/:id/publish', async (request, reply) => {
    const { id } = request.params as { id: string };
    const screen = await db.query.screens.findFirst({ where: eq(screens.id, id) });
    if (!screen) return reply.status(404).send({ error: 'Screen not found' });

    try {
      const config = await publishScreen(id);
      return config;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Publish failed';
      return reply.status(422).send({ error: message });
    }
  });

  app.get('/admin/screens/:id/preview', async (request, reply) => {
    const { id } = request.params as { id: string };
    const config = await buildDraftPreview(id);
    if (!config) return reply.status(404).send({ error: 'Screen not found' });
    return config;
  });

  app.get('/admin/component-types', async () => {
    return COMPONENT_TYPES;
  });
}
