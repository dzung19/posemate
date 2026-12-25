import { useColorScheme } from 'react-native';
import { DARK_COLORS, LIGHT_COLORS, type ThemeColors } from '@/theme/tokens';

/**
 * Automatically follows the device's system Light / Dark mode setting.
 */
export function useTheme(): { colors: ThemeColors; isDark: boolean } {
  const scheme = useColorScheme();
  const isDark = scheme !== 'light';

  return {
    colors: isDark ? DARK_COLORS : LIGHT_COLORS,
    isDark,
  };
}
