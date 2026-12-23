export const colors = {
  bg: '#0B0B10',
  surface: '#14141C',
  surfaceElevated: '#1C1C27',
  surfaceGlass: 'rgba(18, 18, 26, 0.78)',
  border: 'rgba(255, 255, 255, 0.09)',
  borderStrong: 'rgba(192, 132, 252, 0.45)',

  text: '#F5F5FA',
  textSecondary: '#A1A1B5',
  textMuted: '#6E6E85',

  accent: '#A855F7',
  accentSoft: '#C084FC',
  accentBg: 'rgba(168, 85, 247, 0.18)',
  accentGlow: 'rgba(192, 132, 252, 0.35)',

  heart: '#F43F5E',
  success: '#34D399',
  warning: '#FBBF24',
  white: '#FFFFFF',
  black: '#000000',
  scrim: 'rgba(0, 0, 0, 0.6)',
} as const;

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
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const OVERLAY_COLORS = [
  { id: 'white', label: 'Trắng', stroke: 'rgba(255,255,255,0.96)', shadow: 'rgba(0,0,0,0.55)' },
  { id: 'purple', label: 'Tím', stroke: 'rgba(216,180,254,0.98)', shadow: 'rgba(46,16,101,0.65)' },
  { id: 'amber', label: 'Vàng', stroke: 'rgba(253,224,71,0.96)', shadow: 'rgba(0,0,0,0.6)' },
  { id: 'cyan', label: 'Xanh', stroke: 'rgba(103,232,249,0.96)', shadow: 'rgba(0,0,0,0.6)' },
] as const;

export type OverlayColorId = (typeof OVERLAY_COLORS)[number]['id'];
