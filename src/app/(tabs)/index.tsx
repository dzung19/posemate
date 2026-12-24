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
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { isCloudConfigured } from '@/config/cloud';
import { SEED_POSES } from '@/data/seedPoses';
import { CategoryTabs } from '@/features/catalog/CategoryTabs';
import { PoseCard } from '@/features/catalog/PoseCard';
import { SubCategoryChips } from '@/features/catalog/SubCategoryChips';
import { useTranslation } from '@/i18n/useTranslation';
import { downloadPoseOffline, getPoseImageSource } from '@/services/offlineManager';
import { fetchRemoteCatalog, resolveActiveCatalog } from '@/services/remoteCatalog';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { colors, radius, spacing } from '@/theme/tokens';
import type { PoseItem } from '@/types/pose';
import { filterPoses } from '@/utils/poseHelpers';

export default function ExploreScreen() {
  const { t, language, toggleLanguage } = useTranslation();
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
    downloadStatus,
    isSyncingCatalog,
    setCatalogSyncStart,
    setCatalogSyncSuccess,
    setCatalogSyncError,
  } = useOfflineStore();
  const [showOutlineMode, setShowOutlineMode] = useState(false);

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

  const handleDownloadPose = useCallback(async (pose: PoseItem) => {
    await downloadPoseOffline(pose);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: PoseItem }) => {
      const downloaded = downloadedPoses[item.id];
      return (
        <PoseCard
          pose={item}
          imageSource={getPoseImageSource(item, downloaded)}
          isFavorite={favoriteIds.includes(item.id)}
          isDownloaded={Boolean(downloaded)}
          isDownloading={downloadStatus[item.id] === 'downloading'}
          onPress={handleOpenPose}
          onToggleFavorite={toggleFavorite}
          onDownload={handleDownloadPose}
          showOutlinePreview={showOutlineMode}
        />
      );
    },
    [
      downloadedPoses,
      downloadStatus,
      favoriteIds,
      handleOpenPose,
      handleDownloadPose,
      toggleFavorite,
      showOutlineMode,
    ]
  );

  const downloadedCount = Object.keys(downloadedPoses).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <View style={styles.brandRow}>
            <Text style={styles.brand}>PoseMate</Text>
            <View style={styles.betaBadge}>
              <Text style={styles.betaText}>
                {isCloudConfigured() ? 'CLOUD' : 'LOCAL'}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                toggleLanguage();
              }}
              hitSlop={6}
              style={styles.betaBadge}
            >
              <Text style={styles.betaText}>{language.toUpperCase()}</Text>
            </Pressable>
          </View>
          <Text style={styles.subtitle}>
            {isSyncingCatalog
              ? t.explore.syncing
              : t.explore.subtitle}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              router.push('/offline');
            }}
            style={[
              styles.iconBtn,
              downloadedCount > 0 && styles.iconBtnActive,
            ]}
          >
            <Ionicons
              name={downloadedCount > 0 ? 'cloud-done-outline' : 'cloud-download-outline'}
              size={18}
              color={downloadedCount > 0 ? colors.success : colors.textSecondary}
            />
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setShowOutlineMode((v) => !v);
            }}
            style={[
              styles.iconBtn,
              showOutlineMode && styles.iconBtnActive,
            ]}
          >
            <Ionicons
              name="body-outline"
              size={18}
              color={showOutlineMode ? colors.accentSoft : colors.textSecondary}
            />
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
            style={styles.quickCamBtn}
          >
            <Ionicons name="camera" size={16} color={colors.bg} />
            <Text style={styles.quickCamText}>{language === 'vi' ? 'Chụp' : 'Shoot'}</Text>
          </Pressable>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={16} color={colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t.explore.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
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

      {/* Result count */}
      <View style={styles.metaBar}>
        <Text style={styles.metaCount}>
          {filteredPoses.length} {t.offline.posesUnit}
        </Text>
        {(selectedCategory !== 'all' ||
          selectedSubCategory !== 'all' ||
          searchQuery.length > 0) && (
          <Pressable onPress={resetFilters} hitSlop={8}>
            <Text style={styles.clearLink}>{t.explore.resetFilters}</Text>
          </Pressable>
        )}
      </View>

      {/* High-performance 2-column FlashList */}
      {filteredPoses.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="sparkles-outline" size={38} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>{t.explore.emptyTitle}</Text>
          <Text style={styles.emptySub}>
            {t.explore.emptyDesc}
          </Text>
          <Pressable onPress={resetFilters} style={styles.resetBtn}>
            <Text style={styles.resetBtnText}>{t.explore.resetFilters}</Text>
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
          extraData={{ favoriteIds, showOutlineMode, downloadedPoses, downloadStatus }}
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
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brand: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.accentSoft,
    letterSpacing: -0.4,
  },
  betaBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.accentBg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  betaText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.accentSoft,
    letterSpacing: 0.6,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBtnActive: {
    backgroundColor: colors.accentBg,
    borderColor: colors.borderStrong,
  },
  quickCamBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  quickCamText: {
    color: colors.bg,
    fontSize: 12,
    fontWeight: '700',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    padding: 0,
  },
  metaBar: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  clearLink: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accentSoft,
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
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  resetBtn: {
    marginTop: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  resetBtnText: {
    color: colors.bg,
    fontSize: 13,
    fontWeight: '700',
  },
});
