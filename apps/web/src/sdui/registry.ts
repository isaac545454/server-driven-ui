import type { ComponentType } from 'react';
import type { SectionType } from '@server-drive-ui/shared';
import { HeroBanner } from './components/HeroBanner';
import { AlbumCarousel } from './components/AlbumCarousel';
import { PlaylistGrid } from './components/PlaylistGrid';
import { PromoCard } from './components/PromoCard';
import { TextBlock } from './components/TextBlock';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const registry: Record<SectionType, ComponentType<any>> = {
  hero_banner: HeroBanner,
  album_carousel: AlbumCarousel,
  playlist_grid: PlaylistGrid,
  promo_card: PromoCard,
  text_block: TextBlock,
};
