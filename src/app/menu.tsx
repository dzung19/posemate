import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from '@/i18n/useTranslation';
import { openAppStoreListing, sharePoseMateApp } from '@/services/appFeedback';
import { useAppPreferencesStore } from '@/store/useAppPreferencesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const STARS = [1, 2, 3, 4, 5];

export default function MenuScreen() {
  const { t, language } = useTranslation();
  const { colors } = useTheme();
  const downloadedCount = Object.keys(
    useOfflineStore((s) => s.downloadedPoses)
  ).length;
  const { likedApp, appRating, toggleLikedApp, setAppRating } =
    useAppPreferencesStore();
  const [showRatePanel, setShowRatePanel] = useState(false);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const handleShare = async () => {
    Haptics.selectionAsync().catch(() => {});
    try {
      await sharePoseMateApp(language);
    } catch {
      Alert.alert(t.menu.shareTitle, t.menu.shareError);
    }
  };

  const handleSelectStar = async (star: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    setAppRating(star);
    if (star >= 4) {
      await openAppStoreListing();
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, { color: colors.text }]}>
            {t.menu.title}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t.menu.subtitle}
          </Text>
        </View>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.closeBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Feather name="x" size={18} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Features & Help */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          {t.menu.sectionFeatures}
        </Text>
        <View
          style={[
            styles.groupCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              router.replace('/offline');
            }}
            style={styles.row}
          >
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Feather name="download" size={17} color={colors.text} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                {t.menu.offlineTitle}
              </Text>
              <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
                {t.menu.offlineDesc(downloadedCount)}
              </Text>
            </View>
            <Feather name="chevron-right" size={17} color={colors.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              router.push({ pathname: '/onboarding', params: { replay: '1' } });
            }}
            style={styles.row}
          >
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="book-outline" size={18} color={colors.text} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                {t.menu.guideTitle}
              </Text>
              <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
                {t.menu.guideDesc}
              </Text>
            </View>
            <Feather name="chevron-right" size={17} color={colors.textMuted} />
          </Pressable>
        </View>

        {/* Community & Support */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          {t.menu.sectionCommunity}
        </Text>
        <View
          style={[
            styles.groupCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setShowRatePanel((v) => !v);
            }}
            style={styles.row}
          >
            <View
              style={[
                styles.iconWrap,
                {
                  backgroundColor: likedApp ? colors.amberBg : colors.surfaceElevated,
                  borderColor: likedApp ? colors.borderStrong : colors.border,
                },
              ]}
            >
              <Ionicons
                name={likedApp ? 'heart' : 'heart-outline'}
                size={18}
                color={likedApp ? colors.heart : colors.text}
              />
            </View>
            <View style={styles.rowCopy}>
              <View style={styles.titleWithBadge}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>
                  {t.menu.likeTitle}
                </Text>
                {likedApp && (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: colors.amberBg, borderColor: colors.borderStrong },
                    ]}
                  >
                    <Text style={[styles.badgeText, { color: colors.amber }]}>
                      {t.menu.likedBadge}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
                {appRating > 0 ? t.menu.rateThanks(appRating) : t.menu.likeDesc}
              </Text>
            </View>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                toggleLikedApp();
              }}
              hitSlop={10}
              style={styles.quickLikeBtn}
            >
              <Ionicons
                name={likedApp ? 'heart' : 'heart-outline'}
                size={20}
                color={likedApp ? colors.heart : colors.textMuted}
              />
            </Pressable>
          </Pressable>

          {showRatePanel && (
            <View
              style={[
                styles.ratePanel,
                {
                  borderTopColor: colors.border,
                  backgroundColor: colors.surfaceElevated,
                },
              ]}
            >
              <Text style={[styles.ratePrompt, { color: colors.textSecondary }]}>
                {appRating > 0 ? t.menu.rateThanks(appRating) : t.menu.ratePrompt}
              </Text>
              <View style={styles.starsRow}>
                {STARS.map((star) => {
                  const active = star <= appRating;
                  return (
                    <Pressable
                      key={star}
                      onPress={() => handleSelectStar(star)}
                      hitSlop={6}
                      style={styles.starBtn}
                    >
                      <Ionicons
                        name={active ? 'star' : 'star-outline'}
                        size={28}
                        color={active ? colors.amber : colors.textMuted}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Pressable onPress={handleShare} style={styles.row}>
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Feather name="share-2" size={17} color={colors.text} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                {t.menu.shareTitle}
              </Text>
              <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>
                {t.menu.shareDesc}
              </Text>
            </View>
            <Feather name="chevron-right" size={17} color={colors.textMuted} />
          </Pressable>
        </View>

        <Text style={[styles.versionText, { color: colors.textMuted }]}>
          {t.menu.versionLabel(version)}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    marginLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  groupCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCopy: {
    flex: 1,
    gap: 2,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  rowDesc: {
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  quickLikeBtn: {
    padding: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 66,
  },
  ratePanel: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    gap: 10,
  },
  ratePrompt: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  starBtn: {
    padding: 4,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    marginTop: spacing.xxl,
  },
});
