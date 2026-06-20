import { useEffect, useMemo, type CSSProperties } from 'react';
import type { ScreenConfig } from '@server-drive-ui/shared';
import { resolveThemeFromConfig, themeToCssVariables } from '@server-drive-ui/shared';

interface UseThemeVariablesOptions {
  applyToDocument?: boolean;
}

export function useThemeVariables(
  theme?: ScreenConfig['theme'],
  options: UseThemeVariablesOptions = {}
) {
  const { applyToDocument = false } = options;
  const resolved = useMemo(() => resolveThemeFromConfig(theme), [theme]);
  const cssVariables = useMemo(() => themeToCssVariables(resolved), [resolved]);
  const style = cssVariables as CSSProperties;

  useEffect(() => {
    if (!applyToDocument) return;

    const root = document.documentElement;
    for (const [key, value] of Object.entries(cssVariables)) {
      root.style.setProperty(key, value);
    }

    return () => {
      for (const key of Object.keys(cssVariables)) {
        root.style.removeProperty(key);
      }
    };
  }, [applyToDocument, cssVariables]);

  return { resolved, style };
}

export function themeStyle(theme?: ScreenConfig['theme']): CSSProperties {
  return themeToCssVariables(resolveThemeFromConfig(theme)) as CSSProperties;
}
