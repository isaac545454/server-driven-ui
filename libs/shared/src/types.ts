import { z } from 'zod';
import {
  screenConfigSchema,
  sectionConfigSchema,
  sectionTypeSchema,
  heroBannerPropsSchema,
  albumCarouselPropsSchema,
  playlistGridPropsSchema,
  promoCardPropsSchema,
  textBlockPropsSchema,
  themePresetSchema,
} from './sdui-schema';
import type { ThemePreset } from './themes';

export type SectionType = z.infer<typeof sectionTypeSchema>;
export type HeroBannerProps = z.infer<typeof heroBannerPropsSchema>;
export type AlbumCarouselProps = z.infer<typeof albumCarouselPropsSchema>;
export type PlaylistGridProps = z.infer<typeof playlistGridPropsSchema>;
export type PromoCardProps = z.infer<typeof promoCardPropsSchema>;
export type TextBlockProps = z.infer<typeof textBlockPropsSchema>;
export type SectionConfig = z.infer<typeof sectionConfigSchema>;
export type ScreenConfig = z.infer<typeof screenConfigSchema>;
export type ThemePresetId = z.infer<typeof themePresetSchema>;
export type { ThemePreset };

export type SectionProps =
  | HeroBannerProps
  | AlbumCarouselProps
  | PlaylistGridProps
  | PromoCardProps
  | TextBlockProps;

export interface ScreenSummary {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
}

export interface SectionRow {
  id: string;
  screenId: string;
  type: SectionType;
  sortOrder: number;
  enabled: boolean;
  props: SectionProps;
  createdAt: string;
  updatedAt: string;
}

export interface ScreenDetail extends ScreenSummary {
  themePreset: ThemePreset;
  sections: SectionRow[];
}

export interface ComponentTypeDefinition {
  type: SectionType;
  label: string;
  description: string;
  defaultProps: SectionProps;
  fields: ComponentFieldDefinition[];
}

export interface ComponentFieldDefinition {
  key: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'url' | 'array' | 'cta' | 'select';
  required?: boolean;
  options?: { value: string; label: string }[];
  arrayItemFields?: ComponentFieldDefinition[];
}
