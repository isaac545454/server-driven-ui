import type { SectionConfig } from '@server-drive-ui/shared';
import { registry } from './registry';
import { UnknownFallback } from './components/UnknownFallback';

interface SectionRendererProps {
  section: SectionConfig;
}

export function SectionRenderer({ section }: SectionRendererProps) {
  const Component = registry[section.type as keyof typeof registry];

  if (!Component) {
    return <UnknownFallback type={section.type} sectionId={section.id} />;
  }

  return <Component {...section.props} />;
}
