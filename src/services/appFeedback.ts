import { Linking, Platform, Share } from 'react-native';
import { APP_LINKS, getShareMessage } from '@/config/appLinks';

export async function sharePoseMateApp(language: 'vi' | 'en'): Promise<void> {
  const message = getShareMessage(language);
  const url =
    Platform.OS === 'ios'
      ? APP_LINKS.appStoreUrl || undefined
      : APP_LINKS.playStoreUrl || undefined;

  await Share.share({
    title: 'PoseMate',
    message,
    ...(url ? { url } : {}),
  });
}

/**
 * Opens the store listing URL when configured (UI-only mode returns 'ui-only'
 * until real Play Store / App Store URLs are added in `src/config/appLinks.ts`).
 */
export async function openAppStoreListing(): Promise<'opened' | 'ui-only'> {
  const url =
    Platform.OS === 'ios' ? APP_LINKS.appStoreUrl : APP_LINKS.playStoreUrl;
  if (!url) return 'ui-only';

  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
    return 'opened';
  }
  return 'ui-only';
}
