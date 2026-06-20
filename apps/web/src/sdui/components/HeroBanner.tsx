import type { HeroBannerProps } from '@server-drive-ui/shared';

export function HeroBanner({ headline, subheadline, backgroundImage, cta }: HeroBannerProps) {
  return (
    <section
      className="relative overflow-hidden rounded-lg p-8 md:p-12 min-h-[220px] flex flex-col justify-end"
      style={{
        backgroundImage: backgroundImage
          ? `linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.3)), url(${backgroundImage})`
          : 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-background) 60%)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <h1 className="text-4xl md:text-5xl font-bold mb-2">{headline}</h1>
      {subheadline && (
        <p className="text-theme-muted text-lg mb-4">{subheadline}</p>
      )}
      {cta && (
        <a
          href={cta.href}
          className="inline-flex w-fit items-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:scale-105"
        >
          {cta.label}
        </a>
      )}
    </section>
  );
}
