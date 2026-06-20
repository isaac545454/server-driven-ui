import type { PlaylistGridProps } from '@server-drive-ui/shared';

export function PlaylistGrid({ title, columns = 4, items }: PlaylistGridProps) {
  const cols = Math.min(columns, 6);
  const gridClass =
    cols <= 2
      ? 'grid-cols-2'
      : cols === 3
        ? 'grid-cols-2 md:grid-cols-3'
        : cols === 5
          ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
          : cols === 6
            ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6'
            : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4';

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      <div className={`grid ${gridClass} gap-4`}>
        {items.map((playlist) => (
          <a
            key={playlist.id}
            href="#"
            className="group bg-theme-surface-elevated/60 hover:bg-theme-surface-elevated rounded-md p-4 transition flex flex-col gap-3"
          >
            <div className="aspect-square rounded-md overflow-hidden shadow-md">
              <img
                src={playlist.coverUrl}
                alt={playlist.name}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </div>
            <div>
              <p className="font-semibold text-sm truncate">{playlist.name}</p>
              {playlist.description && (
                <p className="text-theme-muted text-xs mt-1 line-clamp-2">
                  {playlist.description}
                </p>
              )}
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
