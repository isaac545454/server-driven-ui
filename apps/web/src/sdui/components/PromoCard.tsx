import type { PromoCardProps } from '@server-drive-ui/shared';

export function PromoCard({ badge, title, description, imageUrl, cta }: PromoCardProps) {
  return (
    <section
      className="rounded-lg overflow-hidden flex flex-col md:flex-row items-stretch"
      style={{
        backgroundImage:
          'linear-gradient(to right, var(--color-primary), var(--color-surface-elevated))',
      }}
    >
      <div className="flex-1 p-6 md:p-8 flex flex-col justify-center">
        {badge && (
          <span className="text-xs font-bold uppercase tracking-wider mb-2 opacity-90">
            {badge}
          </span>
        )}
        <h2 className="text-2xl md:text-3xl font-bold mb-2">{title}</h2>
        {description && (
          <p className="text-theme-muted text-sm mb-4">{description}</p>
        )}
        {cta && (
          <a
            href={cta.href}
            className="inline-flex w-fit items-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:scale-105"
          >
            {cta.label}
          </a>
        )}
      </div>
      {imageUrl && (
        <div className="w-full md:w-48 lg:w-56 flex-shrink-0">
          <img
            src={imageUrl}
            alt=""
            className="w-full h-full object-cover min-h-[120px] md:min-h-0"
          />
        </div>
      )}
    </section>
  );
}
