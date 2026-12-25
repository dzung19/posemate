import { useMemo } from 'react';
import { NativeModules, Platform } from 'react-native';
import { TRANSLATIONS, type AppLanguage } from '@/i18n/translations';

/**
 * Resolves the device's system language without requiring an extra native module.
 * Uses `Intl.DateTimeFormat().resolvedOptions().locale` (supported in Hermes)
 * with platform fallbacks for older JS runtimes.
 */
function detectDeviceLanguage(): AppLanguage {
  let locale = '';

  try {
    locale = Intl.DateTimeFormat().resolvedOptions().locale ?? '';
  } catch {
    // Fallback below
  }

  if (!locale) {
    if (Platform.OS === 'ios') {
      const settings = NativeModules.SettingsManager?.settings;
      locale = settings?.AppleLocale || settings?.AppleLanguages?.[0] || '';
    } else {
      locale = NativeModules.I18nManager?.localeIdentifier || '';
    }
  }

  return locale.toLowerCase().startsWith('vi') ? 'vi' : 'en';
}

export function useTranslation() {
  const language = useMemo(() => detectDeviceLanguage(), []);

  return {
    t: TRANSLATIONS[language],
    language,
  };
}
