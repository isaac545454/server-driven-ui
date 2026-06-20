import type { TextBlockProps } from '@server-drive-ui/shared';

const alignClass = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

export function TextBlock({ content, align = 'left' }: TextBlockProps) {
  return (
    <section className={`py-4 ${alignClass[align]}`}>
      <p className="text-theme-muted whitespace-pre-wrap leading-relaxed">{content}</p>
    </section>
  );
}
