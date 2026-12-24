import { TRANSLATIONS } from '@/i18n/translations';
import { useLanguageStore } from '@/store/useLanguageStore';

export function useTranslation() {
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const toggleLanguage = useLanguageStore((s) => s.toggleLanguage);

  return {
    t: TRANSLATIONS[language],
    language,
    setLanguage,
    toggleLanguage,
  };
}
