export const THEME_PRESET_IDS = ['spotify', 'netflix', 'disney'] as const;

export type ThemePreset = (typeof THEME_PRESET_IDS)[number];

export interface ThemeColors {
  primaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  surfaceElevatedColor: string;
  textColor: string;
  textMutedColor: string;
}

export interface ThemePresetDefinition extends ThemeColors {
  label: string;
}

export const THEME_PRESETS: Record<ThemePreset, ThemePresetDefinition> = {
  spotify: {
    label: 'Spotify',
    primaryColor: '#1DB954',
    backgroundColor: '#121212',
    surfaceColor: '#181818',
    surfaceElevatedColor: '#282828',
    textColor: '#FFFFFF',
    textMutedColor: '#B3B3B3',
  },
  netflix: {
    label: 'Netflix',
    primaryColor: '#E50914',
    backgroundColor: '#141414',
    surfaceColor: '#181818',
    surfaceElevatedColor: '#2F2F2F',
    textColor: '#FFFFFF',
    textMutedColor: '#B3B3B3',
  },
  disney: {
    label: 'Disney+',
    primaryColor: '#0063E5',
    backgroundColor: '#040714',
    surfaceColor: '#0E1B4D',
    surfaceElevatedColor: '#1A1D29',
    textColor: '#F9F9F9',
    textMutedColor: '#A0A0A0',
  },
};

export interface ScreenTheme extends ThemeColors {
  preset?: ThemePreset;
}

export function resolveTheme(preset: ThemePreset = 'spotify'): ScreenTheme {
  return {
    preset,
    ...THEME_PRESETS[preset],
  };
}

export function resolveThemeFromConfig(theme?: Partial<ScreenTheme>): ScreenTheme {
  if (theme?.preset) {
    const base = resolveTheme(theme.preset);
    return {
      ...base,
      ...theme,
      preset: theme.preset,
    };
  }

  if (theme?.primaryColor || theme?.backgroundColor) {
    const base = resolveTheme('spotify');
    return {
      preset: theme.preset ?? 'spotify',
      primaryColor: theme.primaryColor ?? base.primaryColor,
      backgroundColor: theme.backgroundColor ?? base.backgroundColor,
      surfaceColor: theme.surfaceColor ?? base.surfaceColor,
      surfaceElevatedColor: theme.surfaceElevatedColor ?? base.surfaceElevatedColor,
      textColor: theme.textColor ?? base.textColor,
      textMutedColor: theme.textMutedColor ?? base.textMutedColor,
    };
  }

  return resolveTheme('spotify');
}

export function themeToCssVariables(
  theme: ScreenTheme
): Record<`--${string}`, string> {
  return {
    '--color-primary': theme.primaryColor,
    '--color-background': theme.backgroundColor,
    '--color-surface': theme.surfaceColor,
    '--color-surface-elevated': theme.surfaceElevatedColor,
    '--color-text': theme.textColor,
    '--color-text-muted': theme.textMutedColor,
  };
}
