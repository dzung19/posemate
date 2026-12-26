import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { isCloudConfigured } from '@/config/cloud';
import { SEED_POSES } from '@/data/seedPoses';
import { CategoryTabs } from '@/features/catalog/CategoryTabs';
import { PoseCard } from '@/features/catalog/PoseCard';
import { SubCategoryChips } from '@/features/catalog/SubCategoryChips';
import { useTranslation } from '@/i18n/useTranslation';
import { getPoseImageSource, getPoseOutlineSource } from '@/services/offlineManager';
import { fetchRemoteCatalog, resolveActiveCatalog } from '@/services/remoteCatalog';
import { useAppPreferencesStore } from '@/store/useAppPreferencesStore';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { usePhotoboothStore } from '@/store/usePhotoboothStore';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import type { PoseItem } from '@/types/pose';
import { filterPoses } from '@/utils/poseHelpers';

export default function ExploreScreen() {
  const { t, language } = useTranslation();
  const { colors } = useTheme();
  const {
    selectedCategory,
    selectedSubCategory,
    searchQuery,
    setCategory,
    setSubCategory,
    setSearchQuery,
    resetFilters,
  } = useCatalogStore();
  const { favoriteIds, toggleFavorite } = useFavoritesStore();
  const {
    remotePoses,
    downloadedPoses,
    isSyncingCatalog,
    setCatalogSyncStart,
    setCatalogSyncSuccess,
    setCatalogSyncError,
  } = useOfflineStore();
  const hasHydrated = useAppPreferencesStore((s) => s.hasHydrated);
  const hasSeenOnboarding = useAppPreferencesStore((s) => s.hasSeenOnboarding);
  const [showOutlineMode, setShowOutlineMode] = useState(false);

  useEffect(() => {
    if (hasHydrated && !hasSeenOnboarding) {
      router.replace('/onboarding');
    }
  }, [hasHydrated, hasSeenOnboarding]);

  const syncCatalog = useCallback(async () => {
    if (!isCloudConfigured()) return;
    setCatalogSyncStart();
    try {
      const result = await fetchRemoteCatalog();
      if (result.source === 'cloud') {
        setCatalogSyncSuccess(result.poses, result.version);
      } else {
        setCatalogSyncError(null);
      }
    } catch (err) {
      setCatalogSyncError(err instanceof Error ? err.message : 'Sync failed');
    }
  }, [setCatalogSyncStart, setCatalogSyncSuccess, setCatalogSyncError]);

  useEffect(() => {
    syncCatalog();
  }, [syncCatalog]);

  const activeCatalog = useMemo(
    () => resolveActiveCatalog(remotePoses),
    [remotePoses]
  );

  const filteredPoses = useMemo(
    () =>
      filterPoses(activeCatalog, selectedCategory, selectedSubCategory, searchQuery),
    [activeCatalog, selectedCategory, selectedSubCategory, searchQuery]
  );

  const handleOpenPose = useCallback((pose: PoseItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push({ pathname: '/camera/[poseId]', params: { poseId: pose.id } });
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: PoseItem }) => {
      const downloaded = downloadedPoses[item.id];
      return (
        <PoseCard
          pose={item}
          imageSource={getPoseImageSource(item, downloaded)}
          outlineSource={getPoseOutlineSource(item, downloaded)}
          isFavorite={favoriteIds.includes(item.id)}
          onPress={handleOpenPose}
          onToggleFavorite={toggleFavorite}
          showOutlinePreview={showOutlineMode}
        />
      );
    },
    [downloadedPoses, favoriteIds, handleOpenPose, toggleFavorite, showOutlineMode]
  );

  const downloadedCount = Object.keys(downloadedPoses).length;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
      edges={['top']}
    >
      {/* Clean Editorial Header */}
      <View style={styles.header}>
        <Text style={[styles.brand, { color: colors.text }]}>PoseMate</Text>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              router.push('/menu');
            }}
            style={[
              styles.iconBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name="ellipsis-horizontal"
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setShowOutlineMode((v) => !v);
            }}
            style={[
              styles.iconBtn,
              {
                backgroundColor: showOutlineMode ? colors.amberBg : colors.surface,
                borderColor: showOutlineMode ? colors.borderStrong : colors.border,
              },
            ]}
          >
            <Ionicons
              name="body-outline"
              size={17}
              color={showOutlineMode ? colors.amber : colors.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              usePhotoboothStore.getState().resetSlots();
              router.push('/photobooth');
            }}
            style={[
              styles.iconBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons name="film-outline" size={17} color={colors.textSecondary} />
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              const target = filteredPoses[0] ?? activeCatalog[0] ?? SEED_POSES[0];
              router.push({
                pathname: '/camera/[poseId]',
                params: { poseId: target.id },
              });
            }}
            style={[styles.quickCamBtn, { backgroundColor: colors.accent }]}
          >
            <Feather name="camera" size={14} color={colors.accentText} />
            <Text style={[styles.quickCamText, { color: colors.accentText }]}>
              {language === 'vi' ? 'Chụp' : 'Shoot'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Minimal Search Bar */}
      <View
        style={[
          styles.searchWrap,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Feather name="search" size={15} color={colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t.explore.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={16} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {/* Two-tier Category & Sub-category Filters */}
      <CategoryTabs selected={selectedCategory} onSelect={setCategory} />
      <SubCategoryChips
        selected={selectedSubCategory}
        onSelect={setSubCategory}
      />

      {/* High-performance 2-column FlashList */}
      {filteredPoses.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="search" size={30} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {t.explore.emptyTitle}
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            {t.explore.emptyDesc}
          </Text>
          <Pressable
            onPress={resetFilters}
            style={[styles.resetBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.resetBtnText, { color: colors.accentText }]}>
              {t.explore.resetFilters}
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlashList
          data={filteredPoses}
          numColumns={2}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          extraData={{ favoriteIds, showOutlineMode, downloadedPoses, colors }}
          refreshing={isSyncingCatalog}
          onRefresh={syncCatalog}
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
    paddingBottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickCamBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: radius.pill,
  },
  quickCamText: {
    fontSize: 13,
    fontWeight: '700',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: 13,
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    padding: 0,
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
    gap: 10,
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
  resetBtn: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  resetBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
