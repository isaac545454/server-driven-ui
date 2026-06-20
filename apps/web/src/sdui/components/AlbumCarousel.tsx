import type { AlbumCarouselProps } from '@server-drive-ui/shared';

export function AlbumCarousel({ title, subtitle, items }: AlbumCarouselProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        {subtitle && <p className="text-theme-muted text-sm mt-1">{subtitle}</p>}
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
        {items.map((album) => (
          <a
            key={album.id}
            href={album.href ?? '#'}
            className="group flex-shrink-0 w-40 md:w-44"
          >
            <div className="aspect-square rounded-md overflow-hidden bg-theme-surface-elevated mb-3 shadow-lg group-hover:shadow-xl transition">
              <img
                src={album.coverUrl}
                alt={album.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </div>
            <p className="font-semibold text-sm truncate">{album.title}</p>
            <p className="text-theme-muted text-xs truncate">{album.artist}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
