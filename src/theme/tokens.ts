/**
 * Design tokens: the single source of truth for colours, spacing,
 * radii and typography. Components never hard-code these values.
 */

export type ColorScheme = 'light' | 'dark';

export interface Palette {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  accent: string;
  danger: string;
  success: string;
  overlay: string;
}

const light: Palette = {
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceMuted: '#EAEFF5',
  border: '#D5DCE5',
  text: '#13202E',
  textMuted: '#5B6B7C',
  primary: '#0B6E99',
  primaryText: '#FFFFFF',
  accent: '#E0475B',
  danger: '#C62828',
  success: '#2E7D32',
  overlay: 'rgba(19, 32, 46, 0.06)',
};

const dark: Palette = {
  background: '#0E1620',
  surface: '#17222F',
  surfaceMuted: '#22303F',
  border: '#2E3E50',
  text: '#EEF3F8',
  textMuted: '#9AABBD',
  primary: '#4FB3E0',
  primaryText: '#0E1620',
  accent: '#FF6B7D',
  danger: '#EF6C6C',
  success: '#6BCB77',
  overlay: 'rgba(255, 255, 255, 0.06)',
};

export const palettes: Record<ColorScheme, Palette> = { light, dark };

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 26, fontWeight: '700' as const, lineHeight: 32 },
  heading: { fontSize: 20, fontWeight: '700' as const, lineHeight: 26 },
  subheading: { fontSize: 16, fontWeight: '600' as const, lineHeight: 22 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 21 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  label: { fontSize: 13, fontWeight: '600' as const, lineHeight: 18 },
} as const;

/** Minimum touch target (44 pt iOS / 48 dp Android). */
export const TOUCH_TARGET = 48;

export const iconSize = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 48,
} as const;

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  iconSize: typeof iconSize;
}

export const buildTheme = (scheme: ColorScheme): Theme => ({
  scheme,
  colors: palettes[scheme],
  spacing,
  radius,
  typography,
  iconSize,
});
