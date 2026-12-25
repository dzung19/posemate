export interface ThemeColors {
  bg: string;
  bgPure: string;
  surface: string;
  surfaceElevated: string;
  surfaceGlass: string;
  tabBar: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentText: string;
  accentSoft: string;
  amber: string;
  amberBg: string;
  accentBg: string;
  heart: string;
  success: string;
  warning: string;
  white: string;
  black: string;
  scrim: string;
}

export const DARK_COLORS: ThemeColors = {
  bg: '#09090B',
  bgPure: '#000000',
  surface: '#141417',
  surfaceElevated: '#1C1C20',
  surfaceGlass: 'rgba(18, 18, 20, 0.74)',
  tabBar: '#0C0C0E',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(229, 169, 60, 0.42)',

  text: '#FAFAFA',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',

  accent: '#FAFAFA',
  accentText: '#09090B',
  accentSoft: '#FAFAFA',
  amber: '#E5A93C',
  amberBg: 'rgba(229, 169, 60, 0.14)',
  accentBg: 'rgba(255, 255, 255, 0.08)',

  heart: '#EF4444',
  success: '#22C55E',
  warning: '#E5A93C',
  white: '#FFFFFF',
  black: '#000000',
  scrim: 'rgba(0, 0, 0, 0.56)',
};

export const LIGHT_COLORS: ThemeColors = {
  bg: '#FAF9F7',
  bgPure: '#000000',
  surface: '#F1EFEA',
  surfaceElevated: '#FFFFFF',
  surfaceGlass: 'rgba(250, 249, 247, 0.84)',
  tabBar: '#FFFFFF',
  border: 'rgba(17, 17, 19, 0.09)',
  borderStrong: 'rgba(184, 121, 20, 0.36)',

  text: '#111113',
  textSecondary: '#52525B',
  textMuted: '#71717A',

  accent: '#111113',
  accentText: '#FAF9F7',
  accentSoft: '#111113',
  amber: '#B87914',
  amberBg: 'rgba(184, 121, 20, 0.12)',
  accentBg: 'rgba(17, 17, 19, 0.06)',

  heart: '#E11D48',
  success: '#16A34A',
  warning: '#B87914',
  white: '#FFFFFF',
  black: '#000000',
  scrim: 'rgba(0, 0, 0, 0.42)',
};

/** Default dark studio palette (used directly by pure-black Camera viewfinder) */
export const colors: ThemeColors = DARK_COLORS;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 20,
  pill: 999,
} as const;

export const OVERLAY_COLORS = [
  { id: 'white', label: 'White', stroke: 'rgba(255,255,255,0.96)', shadow: 'rgba(0,0,0,0.6)' },
  { id: 'amber', label: 'Amber', stroke: 'rgba(229,169,60,0.98)', shadow: 'rgba(0,0,0,0.65)' },
  { id: 'cyan', label: 'Cyan', stroke: 'rgba(103,232,249,0.96)', shadow: 'rgba(0,0,0,0.6)' },
  { id: 'coral', label: 'Coral', stroke: 'rgba(251,113,133,0.96)', shadow: 'rgba(0,0,0,0.65)' },
] as const;

export type OverlayColorId = (typeof OVERLAY_COLORS)[number]['id'];
