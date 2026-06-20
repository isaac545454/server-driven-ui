import type { ComponentTypeDefinition } from './types';

export const COMPONENT_TYPES: ComponentTypeDefinition[] = [
  {
    type: 'hero_banner',
    label: 'Hero Banner',
    description: 'Large banner with headline and optional CTA',
    defaultProps: {
      headline: 'Bem-vindo de volta',
      subheadline: 'Ouça suas playlists favoritas',
      backgroundImage:
        'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=1200&q=80',
      cta: { label: 'Explorar', href: '/browse' },
    },
    fields: [
      { key: 'headline', label: 'Headline', type: 'string', required: true },
      { key: 'subheadline', label: 'Subheadline', type: 'string' },
      { key: 'backgroundImage', label: 'Background Image', type: 'url' },
      { key: 'cta', label: 'Call to Action', type: 'cta' },
    ],
  },
  {
    type: 'album_carousel',
    label: 'Album Carousel',
    description: 'Horizontal scroll of album cards',
    defaultProps: {
      title: 'Álbuns em destaque',
      subtitle: 'Lançamentos da semana',
      items: [
        {
          id: 'alb-1',
          title: 'Midnights',
          artist: 'Taylor Swift',
          coverUrl:
            'https://images.unsplash.com/photo-1619983081563-430f63602796?w=300&q=80',
          href: '/album/midnights',
        },
      ],
    },
    fields: [
      { key: 'title', label: 'Title', type: 'string', required: true },
      { key: 'subtitle', label: 'Subtitle', type: 'string' },
      {
        key: 'items',
        label: 'Albums',
        type: 'array',
        arrayItemFields: [
          { key: 'title', label: 'Title', type: 'string', required: true },
          { key: 'artist', label: 'Artist', type: 'string', required: true },
          { key: 'coverUrl', label: 'Cover URL', type: 'url', required: true },
          { key: 'href', label: 'Link', type: 'string' },
        ],
      },
    ],
  },
  {
    type: 'playlist_grid',
    label: 'Playlist Grid',
    description: 'Grid of playlist cards',
    defaultProps: {
      title: 'Feito para você',
      columns: 4,
      items: [
        {
          id: 'pl-1',
          name: 'Daily Mix 1',
          description: 'The Weeknd, Dua Lipa e mais',
          coverUrl:
            'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&q=80',
        },
      ],
    },
    fields: [
      { key: 'title', label: 'Title', type: 'string', required: true },
      { key: 'columns', label: 'Columns', type: 'number' },
      {
        key: 'items',
        label: 'Playlists',
        type: 'array',
        arrayItemFields: [
          { key: 'name', label: 'Name', type: 'string', required: true },
          { key: 'description', label: 'Description', type: 'string' },
          { key: 'coverUrl', label: 'Cover URL', type: 'url', required: true },
        ],
      },
    ],
  },
  {
    type: 'promo_card',
    label: 'Promo Card',
    description: 'Promotional announcement card',
    defaultProps: {
      badge: 'Premium',
      title: '3 meses de Premium por R$ 0',
      description: 'Cancele quando quiser.',
      imageUrl: '/images/promocao-02.png',
      cta: { label: 'Assinar', href: '/premium' },
    },
    fields: [
      { key: 'badge', label: 'Badge', type: 'string' },
      { key: 'title', label: 'Title', type: 'string', required: true },
      { key: 'description', label: 'Description', type: 'string' },
      { key: 'imageUrl', label: 'Image URL', type: 'url' },
      { key: 'cta', label: 'Call to Action', type: 'cta' },
    ],
  },
  {
    type: 'text_block',
    label: 'Text Block',
    description: 'Simple text content block',
    defaultProps: {
      content: 'Texto livre em markdown leve',
      align: 'left',
    },
    fields: [
      { key: 'content', label: 'Content', type: 'string', required: true },
      {
        key: 'align',
        label: 'Alignment',
        type: 'select',
        options: [
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' },
        ],
      },
    ],
  },
];

export function getDefaultPropsForType(type: string) {
  return COMPONENT_TYPES.find((c) => c.type === type)?.defaultProps ?? {};
}
