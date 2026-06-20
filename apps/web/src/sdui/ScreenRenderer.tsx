import type { ScreenConfig } from '@server-drive-ui/shared';
import { themeStyle } from '../lib/useThemeVariables';
import { SectionRenderer } from './SectionRenderer';

interface ScreenRendererProps {
  config: ScreenConfig;
}

export function ScreenRenderer({ config }: ScreenRendererProps) {
  const style = themeStyle(config.theme);

  const visibleSections = config.sections.filter((s) => s.enabled);

  return (
    <div style={style} className="space-y-8 text-[var(--color-text)]">
      {visibleSections.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </div>
  );
}
