import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

export const screens = sqliteTable('screens', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  themePreset: text('theme_preset', { enum: ['spotify', 'netflix', 'disney'] })
    .notNull()
    .default('spotify'),
  status: text('status', { enum: ['draft', 'published'] })
    .notNull()
    .default('draft'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const sections = sqliteTable(
  'sections',
  {
    id: text('id').primaryKey(),
    screenId: text('screen_id')
      .notNull()
      .references(() => screens.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
    props: text('props').notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [index('idx_sections_screen').on(table.screenId, table.sortOrder)]
);

export const screenVersions = sqliteTable(
  'screen_versions',
  {
    id: text('id').primaryKey(),
    screenId: text('screen_id')
      .notNull()
      .references(() => screens.id, { onDelete: 'cascade' }),
    version: integer('version').notNull(),
    config: text('config').notNull(),
    publishedAt: text('published_at').notNull(),
  },
  (table) => [
    index('idx_versions_screen').on(table.screenId, table.version),
  ]
);
