import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CLOUD_CONFIG, isCloudConfigured } from '@/config/cloud';
import { useTranslation } from '@/i18n/useTranslation';
import {
  clearAllOfflinePoses,
  downloadPosePack,
  formatBytes,
  removePoseOffline,
} from '@/services/offlineManager';
import { resolveActiveCatalog } from '@/services/remoteCatalog';
import { useOfflineStore } from '@/store/useOfflineStore';
import { colors, radius, spacing } from '@/theme/tokens';
import type { PoseItem } from '@/types/pose';

interface PackGroup {
  id: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  poses: PoseItem[];
}

export default function OfflineManagerScreen() {
  const { t, language } = useTranslation();
  const { remotePoses, downloadedPoses, lastSyncedAt } = useOfflineStore();
  const [activePackId, setActivePackId] = useState<string | null>(null);
  const [progressText, setProgressText] = useState<string>('');

  const catalog = useMemo(() => resolveActiveCatalog(remotePoses), [remotePoses]);
  const cloudReady = isCloudConfigured();

  const packs = useMemo<PackGroup[]>(() => {
    const groups: PackGroup[] = [
      {
        id: 'female',
        label: language === 'vi' ? 'Gói dáng Nữ' : 'Female Pack',
        subtitle:
          language === 'vi'
            ? 'Áo dài, café, chân dung, biển & năng động'
            : 'Ao dai, cafe, portrait, beach & dynamic',
        icon: 'sparkles',
        poses: catalog.filter((p) => p.category === 'female'),
      },
      {
        id: 'male',
        label: language === 'vi' ? 'Gói dáng Nam' : 'Male Pack',
        subtitle:
          language === 'vi'
            ? 'Đường phố, café & du lịch'
            : 'Street, cafe & travel',
        icon: 'person',
        poses: catalog.filter((p) => p.category === 'male'),
      },
      {
        id: 'couple',
        label: language === 'vi' ? 'Gói Cặp đôi' : 'Couple Pack',
        subtitle:
          language === 'vi'
            ? 'Hoàng hôn, dạo phố & ôm sau'
            : 'Sunset, walk & back hug',
        icon: 'heart',
        poses: catalog.filter((p) => p.category === 'couple'),
      },
      {
        id: 'group',
        label: language === 'vi' ? 'Gói Nhóm & Gia đình' : 'Group & Family Pack',
        subtitle:
          language === 'vi'
            ? 'Nhóm bạn & picnic gia đình'
            : 'Friends & family picnic',
        icon: 'people',
        poses: catalog.filter((p) => p.category === 'group'),
      },
    ];
    return groups.filter((g) => g.poses.length > 0);
  }, [catalog, language]);

  const totalBytes = Object.values(downloadedPoses).reduce(
    (sum, item) => sum + (item.sizeBytes || 0),
    0
  );
  const totalDownloadedCount = Object.keys(downloadedPoses).length;

  const handleDownloadPack = async (pack: PackGroup) => {
    if (activePackId) return;
    setActivePackId(pack.id);
    setProgressText(`0/${pack.poses.length}`);
    try {
      await downloadPosePack(pack.poses, (done, total) => {
        setProgressText(`${done}/${total}`);
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } finally {
      setActivePackId(null);
      setProgressText('');
    }
  };

  const handleRemovePack = (pack: PackGroup) => {
    Alert.alert(
      language === 'vi' ? `Gỡ offline "${pack.label}"?` : `Remove "${pack.label}" offline?`,
      t.offline.clearConfirmDesc,
      [
        { text: t.offline.cancel, style: 'cancel' },
        {
          text: t.offline.removePack,
          style: 'destructive',
          onPress: async () => {
            for (const p of pack.poses) {
              await removePoseOffline(p.id);
            }
            Haptics.selectionAsync().catch(() => {});
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    if (totalDownloadedCount === 0) return;
    Alert.alert(
      t.offline.clearConfirmTitle,
      `${formatBytes(totalBytes)} · ${t.offline.clearConfirmDesc}`,
      [
        { text: t.offline.cancel, style: 'cancel' },
        {
          text: t.offline.confirm,
          style: 'destructive',
          onPress: async () => {
            await clearAllOfflinePoses();
            Haptics.selectionAsync().catch(() => {});
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t.offline.title}</Text>
          <Text style={styles.subtitle}>
            {t.offline.connectedDesc(catalog.length)}
          </Text>
        </View>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Connection Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: cloudReady ? colors.success : colors.warning },
              ]}
            />
            <Text style={styles.statusTitle}>
              {cloudReady ? t.offline.connectedTitle : t.offline.localTitle}
            </Text>
          </View>
          <Text style={styles.statusDesc}>
            {cloudReady ? CLOUD_CONFIG.cdnBaseUrl : t.offline.localDesc}
          </Text>
          {lastSyncedAt && (
            <Text style={styles.syncMeta}>
              {language === 'vi' ? 'Đồng bộ lần cuối' : 'Last synced'}:{' '}
              {new Date(lastSyncedAt).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}
            </Text>
          )}
        </View>

        {/* Storage Summary */}
        <View style={styles.storageCard}>
          <View>
            <Text style={styles.storageLabel}>{t.offline.storageUsed}</Text>
            <Text style={styles.storageValue}>
              {formatBytes(totalBytes)}
              <Text style={styles.storageCount}>
                {' '}· {totalDownloadedCount} {t.offline.posesUnit}
              </Text>
            </Text>
          </View>
          <Pressable
            onPress={handleClearAll}
            disabled={totalDownloadedCount === 0}
            style={[
              styles.clearBtn,
              totalDownloadedCount === 0 && styles.clearBtnDisabled,
            ]}
          >
            <Ionicons name="trash-outline" size={15} color={colors.text} />
            <Text style={styles.clearBtnText}>{t.offline.confirm}</Text>
          </Pressable>
        </View>

        {/* Packs List */}
        <Text style={styles.sectionTitle}>{t.offline.packsTitle}</Text>

        {packs.map((pack) => {
          const downloadedInPack = pack.poses.filter((p) => Boolean(downloadedPoses[p.id])).length;
          const allDone = downloadedInPack === pack.poses.length;
          const estBytes = pack.poses.reduce(
            (sum, p) => sum + (p.sizeBytes ?? CLOUD_CONFIG.defaultPoseBytes),
            0
          );
          const isBusy = activePackId === pack.id;

          return (
            <View key={pack.id} style={styles.packCard}>
              <View style={styles.packIconWrap}>
                <Ionicons name={pack.icon} size={20} color={colors.accentSoft} />
              </View>

              <View style={styles.packInfo}>
                <Text style={styles.packTitle}>{pack.label}</Text>
                <Text style={styles.packSub} numberOfLines={1}>
                  {pack.subtitle}
                </Text>
                <Text style={styles.packMeta}>
                  {downloadedInPack}/{pack.poses.length} {t.offline.posesUnit} · ~{formatBytes(estBytes)}
                </Text>
              </View>

              {isBusy ? (
                <View style={styles.packActionBusy}>
                  <ActivityIndicator size="small" color={colors.accentSoft} />
                  <Text style={styles.progressText}>{progressText}</Text>
                </View>
              ) : allDone ? (
                <Pressable
                  onPress={() => handleRemovePack(pack)}
                  style={styles.packBtnDone}
                >
                  <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                  <Text style={styles.packBtnDoneText}>{t.offline.removePack}</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => handleDownloadPack(pack)}
                  style={styles.packBtn}
                >
                  <Ionicons name="cloud-download-outline" size={16} color={colors.bg} />
                  <Text style={styles.packBtnText}>{t.offline.downloadPack}</Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: spacing.lg,
    gap: 12,
  },
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  statusTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  statusDesc: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  syncMeta: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  storageCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  storageLabel: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  storageValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  storageCount: {
    color: colors.accentSoft,
    fontSize: 13,
    fontWeight: '600',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(244, 63, 94, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.45)',
  },
  clearBtnDisabled: {
    opacity: 0.4,
  },
  clearBtnText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 6,
  },
  packCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  packIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentBg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  packInfo: {
    flex: 1,
    gap: 2,
  },
  packTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  packSub: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  packMeta: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  packBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  packBtnText: {
    color: colors.bg,
    fontSize: 12,
    fontWeight: '800',
  },
  packBtnDone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.45)',
  },
  packBtnDoneText: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
  packActionBusy: {
    alignItems: 'center',
    gap: 2,
    minWidth: 52,
  },
  progressText: {
    color: colors.accentSoft,
    fontSize: 10,
    fontWeight: '700',
  },
});
