import { eq } from 'drizzle-orm';
import { v4 as uuid } from 'uuid';
import { db, runMigrations } from './index';
import { screens, sections } from './schema';
import { publishScreen } from '../services/screen-builder';

async function seed() {
  runMigrations();

  const existing = await db.query.screens.findFirst({
    where: eq(screens.slug, 'home'),
  });
  if (existing) {
    console.log('Seed already applied (home screen exists). Skipping.');
    return;
  }

  const ts = new Date().toISOString();
  const screenId = uuid();

  await db.insert(screens).values({
    id: screenId,
    slug: 'home',
    title: 'Home',
    themePreset: 'spotify',
    status: 'draft',
    createdAt: ts,
    updatedAt: ts,
  });

  const sectionData = [
    {
      type: 'hero_banner' as const,
      props: {
        headline: 'Bem-vindo de volta',
        subheadline: 'Ouça suas playlists favoritas',
        backgroundImage:
          'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=1200&q=80',
        cta: { label: 'Explorar', href: '/browse' },
      },
    },
    {
      type: 'album_carousel' as const,
      props: {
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
          {
            id: 'alb-2',
            title: 'Random Access Memories',
            artist: 'Daft Punk',
            coverUrl:
              'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&q=80',
            href: '/album/ram',
          },
          {
            id: 'alb-3',
            title: 'Blonde',
            artist: 'Frank Ocean',
            coverUrl:
              'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80',
            href: '/album/blonde',
          },
          {
            id: 'alb-4',
            title: 'Future Nostalgia',
            artist: 'Dua Lipa',
            coverUrl:
              'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
            href: '/album/future-nostalgia',
          },
          {
            id: 'alb-5',
            title: 'After Hours',
            artist: 'The Weeknd',
            coverUrl:
              'https://images.unsplash.com/photo-1459749411175-04bf52929825?w=300&q=80',
            href: '/album/after-hours',
          },
          {
            id: 'alb-6',
            title: 'Lemonade',
            artist: 'Beyoncé',
            coverUrl:
              'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80',
            href: '/album/lemonade',
          },
        ],
      },
    },
    {
      type: 'promo_card' as const,
      props: {
        badge: 'Premium',
        title: '3 meses de Premium por R$ 0',
        description: 'Cancele quando quiser.',
        imageUrl: '/images/promocao-02.png',
        cta: { label: 'Assinar', href: '/premium' },
      },
    },
    {
      type: 'playlist_grid' as const,
      props: {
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
          {
            id: 'pl-2',
            name: 'Daily Mix 2',
            description: 'Drake, Post Malone e mais',
            coverUrl:
              'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
          },
          {
            id: 'pl-3',
            name: 'Daily Mix 3',
            description: 'Arctic Monkeys, Tame Impala e mais',
            coverUrl:
              'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80',
          },
          {
            id: 'pl-4',
            name: 'Daily Mix 4',
            description: 'Bad Bunny, J Balvin e mais',
            coverUrl:
              'https://images.unsplash.com/photo-1459749411175-04bf52929825?w=300&q=80',
          },
          {
            id: 'pl-5',
            name: 'Daily Mix 5',
            description: 'Taylor Swift, Olivia Rodrigo e mais',
            coverUrl:
              'https://images.unsplash.com/photo-1619983081563-430f63602796?w=300&q=80',
          },
          {
            id: 'pl-6',
            name: 'Daily Mix 6',
            description: 'Kendrick Lamar, J. Cole e mais',
            coverUrl:
              'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80',
          },
          {
            id: 'pl-7',
            name: 'Chill Vibes',
            description: 'Lo-fi e ambiente relaxante',
            coverUrl:
              'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&q=80',
          },
          {
            id: 'pl-8',
            name: 'Workout',
            description: 'Energia para treinar',
            coverUrl:
              'https://images.unsplash.com/photo-1571019614242-c5c5dee67f53?w=300&q=80',
          },
        ],
      },
    },
  ];

  for (let i = 0; i < sectionData.length; i++) {
    const s = sectionData[i];
    await db.insert(sections).values({
      id: uuid(),
      screenId,
      type: s.type,
      sortOrder: i,
      enabled: true,
      props: JSON.stringify(s.props),
      createdAt: ts,
      updatedAt: ts,
    });
  }

  const config = await publishScreen(screenId);
  console.log(`Seeded home screen (version ${config.version}) with theme:`, config.theme?.preset);
  console.log('Done! Run `nx run-many -t serve -p api,web` to start.');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
