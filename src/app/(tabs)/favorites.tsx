import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { PoseCard } from '@/features/catalog/PoseCard';
import { useTranslation } from '@/i18n/useTranslation';
import { getPoseImageSource, getPoseOutlineSource } from '@/services/offlineManager';
import { resolveActiveCatalog } from '@/services/remoteCatalog';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import type { PoseItem } from '@/types/pose';

export default function FavoritesScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { favoriteIds, toggleFavorite } = useFavoritesStore();
  const { remotePoses, downloadedPoses } = useOfflineStore();

  const catalog = useMemo(() => resolveActiveCatalog(remotePoses), [remotePoses]);

  const favoritePoses = useMemo(
    () =>
      favoriteIds
        .map((id) => catalog.find((p) => p.id === id))
        .filter((p): p is PoseItem => Boolean(p)),
    [favoriteIds, catalog]
  );

  const handleOpenPose = useCallback((pose: PoseItem) => {
    router.push({ pathname: '/camera/[poseId]', params: { poseId: pose.id } });
  }, []);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t.favorites.title}</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {t.favorites.countLabel(favoritePoses.length)}
        </Text>
      </View>

      {favoritePoses.length === 0 ? (
        <View style={styles.empty}>
          <View
            style={[
              styles.emptyIconWrap,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Ionicons name="heart-outline" size={30} color={colors.textSecondary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {t.favorites.emptyTitle}
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            {t.favorites.emptyDesc}
          </Text>
          <Pressable
            onPress={() => router.navigate('/')}
            style={[styles.ctaBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.ctaText, { color: colors.accentText }]}>
              {t.favorites.exploreBtn}
            </Text>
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
              outlineSource={getPoseOutlineSource(item, downloadedPoses[item.id])}
              isFavorite
              onPress={handleOpenPose}
              onToggleFavorite={toggleFavorite}
              showOutlinePreview={false}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          extraData={{ favoriteIds, downloadedPoses, colors }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: spacing.md - 2,
    paddingBottom: spacing.xxl,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
    gap: 12,
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  ctaBtn: {
    marginTop: 6,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: radius.pill,
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
