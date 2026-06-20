import { z } from 'zod';
import { slugify } from './slugify';
import { THEME_PRESET_IDS } from './themes';

const slugSchema = z
  .string()
  .min(1, 'Slug é obrigatório')
  .transform(slugify)
  .pipe(
    z
      .string()
      .min(1, 'Slug inválido após normalização')
      .regex(/^[a-z0-9-]+$/, 'Use apenas letras minúsculas, números e hífens')
  );

export const sectionTypeSchema = z.enum([
  'hero_banner',
  'album_carousel',
  'playlist_grid',
  'promo_card',
  'text_block',
]);

const ctaSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const imageSourceSchema = z.union([
  z.string().url(),
  z.string().regex(/^\//, 'Caminho deve começar com /'),
]);

export const heroBannerPropsSchema = z.object({
  headline: z.string().min(1),
  subheadline: z.string().optional(),
  backgroundImage: z.string().url().optional(),
  cta: ctaSchema.optional(),
});

export const albumItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  artist: z.string().min(1),
  coverUrl: z.string().url(),
  href: z.string().optional(),
});

export const albumCarouselPropsSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string().optional(),
  items: z.array(albumItemSchema).min(1),
});

export const playlistItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  coverUrl: z.string().url(),
});

export const playlistGridPropsSchema = z.object({
  title: z.string().min(1),
  columns: z.number().int().min(1).max(6).default(4),
  items: z.array(playlistItemSchema).min(1),
});

export const promoCardPropsSchema = z.object({
  badge: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  imageUrl: imageSourceSchema.optional(),
  cta: ctaSchema.optional(),
});

export const textBlockPropsSchema = z.object({
  content: z.string().min(1),
  align: z.enum(['left', 'center', 'right']).default('left'),
});

const sectionPropsByType = {
  hero_banner: heroBannerPropsSchema,
  album_carousel: albumCarouselPropsSchema,
  playlist_grid: playlistGridPropsSchema,
  promo_card: promoCardPropsSchema,
  text_block: textBlockPropsSchema,
} as const;

export function parseSectionProps(type: string, props: unknown) {
  const schema = sectionPropsByType[type as keyof typeof sectionPropsByType];
  if (!schema) {
    return { success: false as const, error: `Unknown section type: ${type}` };
  }
  const result = schema.safeParse(props);
  if (!result.success) {
    return { success: false as const, error: result.error.flatten() };
  }
  return { success: true as const, data: result.data };
}

export const sectionConfigSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string().uuid(),
    type: z.literal('hero_banner'),
    enabled: z.boolean(),
    props: heroBannerPropsSchema,
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('album_carousel'),
    enabled: z.boolean(),
    props: albumCarouselPropsSchema,
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('playlist_grid'),
    enabled: z.boolean(),
    props: playlistGridPropsSchema,
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('promo_card'),
    enabled: z.boolean(),
    props: promoCardPropsSchema,
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('text_block'),
    enabled: z.boolean(),
    props: textBlockPropsSchema,
  }),
]);

export const themePresetSchema = z.enum(THEME_PRESET_IDS);

export const screenThemeSchema = z.object({
  preset: themePresetSchema.optional(),
  primaryColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  surfaceColor: z.string().optional(),
  surfaceElevatedColor: z.string().optional(),
  textColor: z.string().optional(),
  textMutedColor: z.string().optional(),
});

export const screenConfigSchema = z.object({
  version: z.number().int().positive(),
  slug: z.string().min(1),
  title: z.string().min(1),
  theme: screenThemeSchema.optional(),
  sections: z.array(sectionConfigSchema),
});

export const createScreenSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1, 'Título é obrigatório'),
});

export const updateScreenSchema = z.object({
  title: z.string().min(1).optional(),
  slug: slugSchema.optional(),
  themePreset: themePresetSchema.optional(),
});

export const createSectionSchema = z.object({
  type: sectionTypeSchema,
  props: z.record(z.unknown()).optional(),
  enabled: z.boolean().optional(),
});

export const updateSectionSchema = z.object({
  type: sectionTypeSchema.optional(),
  props: z.record(z.unknown()).optional(),
  enabled: z.boolean().optional(),
});

export const reorderSectionsSchema = z.object({
  orderedIds: z.array(z.string().uuid()).min(1),
});
