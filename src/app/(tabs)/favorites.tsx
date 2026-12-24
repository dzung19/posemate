import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { PoseCard } from '@/features/catalog/PoseCard';
import { useTranslation } from '@/i18n/useTranslation';
import { getPoseImageSource } from '@/services/offlineManager';
import { resolveActiveCatalog } from '@/services/remoteCatalog';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { colors, radius, spacing } from '@/theme/tokens';
import type { PoseItem } from '@/types/pose';

export default function FavoritesScreen() {
  const { t } = useTranslation();
  const { favoriteIds, recentPoseIds, toggleFavorite } = useFavoritesStore();
  const { remotePoses, downloadedPoses } = useOfflineStore();

  const catalog = useMemo(() => resolveActiveCatalog(remotePoses), [remotePoses]);

  const favoritePoses = useMemo(
    () =>
      favoriteIds
        .map((id) => catalog.find((p) => p.id === id))
        .filter((p): p is PoseItem => Boolean(p)),
    [favoriteIds, catalog]
  );

  const recentCount = recentPoseIds.length;

  const handleOpenPose = useCallback((pose: PoseItem) => {
    router.push({ pathname: '/camera/[poseId]', params: { poseId: pose.id } });
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.favorites.title}</Text>
        <Text style={styles.subtitle}>
          {t.favorites.countLabel(favoritePoses.length)}
          {recentCount > 0 ? ` · ${recentCount}` : ''}
        </Text>
      </View>

      {favoritePoses.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="heart-outline" size={34} color={colors.accentSoft} />
          </View>
          <Text style={styles.emptyTitle}>{t.favorites.emptyTitle}</Text>
          <Text style={styles.emptySub}>
            {t.favorites.emptyDesc}
          </Text>
          <Pressable
            onPress={() => router.navigate('/')}
            style={styles.ctaBtn}
          >
            <Text style={styles.ctaText}>{t.favorites.exploreBtn}</Text>
          </Pressable>
        </View>
      ) : (
        <FlashList
          data={favoritePoses}
          numColumns={2}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PoseCard
              pose={item}
              imageSource={getPoseImageSource(item, downloadedPoses[item.id])}
              isFavorite
              isDownloaded={Boolean(downloadedPoses[item.id])}
              onPress={handleOpenPose}
              onToggleFavorite={toggleFavorite}
              showOutlinePreview={false}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          extraData={{ favoriteIds, downloadedPoses }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
    gap: 10,
  },
  emptyIconWrap: {
    width: 68,
    height: 68,
    borderRadius: radius.pill,
    backgroundColor: colors.accentBg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  emptySub: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  ctaBtn: {
    marginTop: 10,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  ctaText: {
    color: colors.bg,
    fontSize: 13,
    fontWeight: '700',
  },
});
