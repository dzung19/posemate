/**
 * Centralized app store links & share copy configuration.
 * Store URLs are intentionally left empty until the app is published;
 * fill these in (or set EXPO_PUBLIC_* env vars) when releasing to stores.
 */
export const APP_LINKS = {
  playStoreUrl: process.env.EXPO_PUBLIC_PLAY_STORE_URL ?? '',
  appStoreUrl: process.env.EXPO_PUBLIC_APP_STORE_URL ?? '',
} as const;

export function getShareMessage(language: 'vi' | 'en'): string {
  const storeUrl = APP_LINKS.playStoreUrl || APP_LINKS.appStoreUrl;

  if (language === 'vi') {
    const base =
      'Thử PoseMate — app gợi ý dáng pose chụp ảnh với khung nét trực tiếp trên camera & chế độ Photobooth 4 kiểu cực tiện!';
    return storeUrl ? `${base}\n${storeUrl}` : base;
  }

  const base =
    'Try PoseMate — a pose guide camera app with live outline overlays and a 4-shot Photobooth mode!';
  return storeUrl ? `${base}\n${storeUrl}` : base;
}
