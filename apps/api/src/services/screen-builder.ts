import { eq, asc, desc } from 'drizzle-orm';
import { db } from '../db';
import { screens, sections, screenVersions } from '../db/schema';
import {
  screenConfigSchema,
  parseSectionProps,
  resolveTheme,
  type ScreenConfig,
  type SectionConfig,
  type ThemePreset,
} from '@server-drive-ui/shared';

function themeForScreen(themePreset: ThemePreset) {
  return resolveTheme(themePreset);
}

export async function buildScreenConfig(
  screenId: string,
  version?: number
): Promise<ScreenConfig | null> {
  const screen = await db.query.screens.findFirst({
    where: eq(screens.id, screenId),
  });
  if (!screen) return null;

  if (version !== undefined) {
    const snapshot = await db.query.screenVersions.findFirst({
      where: (sv, { and, eq: eqFn }) =>
        and(eqFn(sv.screenId, screenId), eqFn(sv.version, version)),
    });
    if (!snapshot) return null;
    const parsed = screenConfigSchema.safeParse(JSON.parse(snapshot.config));
    return parsed.success ? parsed.data : null;
  }

  const sectionRows = await db.query.sections.findMany({
    where: eq(sections.screenId, screenId),
    orderBy: [asc(sections.sortOrder)],
  });

  const sectionConfigs: SectionConfig[] = [];
  for (const row of sectionRows) {
    const props = JSON.parse(row.props);
    const validated = parseSectionProps(row.type, props);
    if (!validated.success) {
      throw new Error(
        `Invalid props for section ${row.id}: ${JSON.stringify(validated.error)}`
      );
    }
    sectionConfigs.push({
      id: row.id,
      type: row.type as SectionConfig['type'],
      enabled: row.enabled,
      props: validated.data as SectionConfig['props'],
    });
  }

  const latestVersion = await db.query.screenVersions.findFirst({
    where: eq(screenVersions.screenId, screenId),
    orderBy: [desc(screenVersions.version)],
  });

  const nextVersion = (latestVersion?.version ?? 0) + 1;

  const config: ScreenConfig = {
    version: latestVersion?.version ?? nextVersion,
    slug: screen.slug,
    title: screen.title,
    theme: themeForScreen(screen.themePreset),
    sections: sectionConfigs,
  };

  return config;
}

export async function buildDraftPreview(screenId: string): Promise<ScreenConfig | null> {
  const screen = await db.query.screens.findFirst({
    where: eq(screens.id, screenId),
  });
  if (!screen) return null;

  const sectionRows = await db.query.sections.findMany({
    where: eq(sections.screenId, screenId),
    orderBy: [asc(sections.sortOrder)],
  });

  const sectionConfigs: SectionConfig[] = [];
  for (const row of sectionRows) {
    const props = JSON.parse(row.props);
    const validated = parseSectionProps(row.type, props);
    if (!validated.success) continue;
    sectionConfigs.push({
      id: row.id,
      type: row.type as SectionConfig['type'],
      enabled: row.enabled,
      props: validated.data as SectionConfig['props'],
    });
  }

  const latestVersion = await db.query.screenVersions.findFirst({
    where: eq(screenVersions.screenId, screenId),
    orderBy: [desc(screenVersions.version)],
  });

  return {
    version: latestVersion?.version ?? 0,
    slug: screen.slug,
    title: screen.title,
    theme: themeForScreen(screen.themePreset),
    sections: sectionConfigs,
  };
}

export async function getPublishedScreenConfig(
  slug: string
): Promise<ScreenConfig | null> {
  const screen = await db.query.screens.findFirst({
    where: eq(screens.slug, slug),
  });
  if (!screen || screen.status !== 'published') return null;

  const latest = await db.query.screenVersions.findFirst({
    where: eq(screenVersions.screenId, screen.id),
    orderBy: [desc(screenVersions.version)],
  });
  if (!latest) return null;

  const draft = await buildDraftPreview(screen.id);
  if (!draft) return null;

  return {
    ...draft,
    version: latest.version,
  };
}

export async function publishScreen(screenId: string): Promise<ScreenConfig> {
  const config = await buildScreenConfig(screenId);
  if (!config) throw new Error('Screen not found');

  const latestVersion = await db.query.screenVersions.findFirst({
    where: eq(screenVersions.screenId, screenId),
    orderBy: [desc(screenVersions.version)],
  });

  const newVersion = (latestVersion?.version ?? 0) + 1;
  const publishedConfig: ScreenConfig = { ...config, version: newVersion };

  const validated = screenConfigSchema.safeParse(publishedConfig);
  if (!validated.success) {
    throw new Error(`Invalid screen config: ${validated.error.message}`);
  }

  const now = new Date().toISOString();
  const { v4: uuid } = await import('uuid');

  await db.insert(screenVersions).values({
    id: uuid(),
    screenId,
    version: newVersion,
    config: JSON.stringify(validated.data),
    publishedAt: now,
  });

  await db
    .update(screens)
    .set({ status: 'published', updatedAt: now })
    .where(eq(screens.id, screenId));

  return validated.data;
}
