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
import { Feather, Ionicons } from '@expo/vector-icons';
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
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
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
  const { colors } = useTheme();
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
        icon: 'sparkles-outline',
        poses: catalog.filter((p) => p.category === 'female'),
      },
      {
        id: 'male',
        label: language === 'vi' ? 'Gói dáng Nam' : 'Male Pack',
        subtitle:
          language === 'vi'
            ? 'Đường phố, café & du lịch'
            : 'Street, cafe & travel',
        icon: 'person-outline',
        poses: catalog.filter((p) => p.category === 'male'),
      },
      {
        id: 'couple',
        label: language === 'vi' ? 'Gói Cặp đôi' : 'Couple Pack',
        subtitle:
          language === 'vi'
            ? 'Hoàng hôn, dạo phố & ôm sau'
            : 'Sunset, walk & back hug',
        icon: 'heart-outline',
        poses: catalog.filter((p) => p.category === 'couple'),
      },
      {
        id: 'group',
        label: language === 'vi' ? 'Gói Nhóm & Gia đình' : 'Group & Family Pack',
        subtitle:
          language === 'vi'
            ? 'Nhóm bạn & picnic gia đình'
            : 'Friends & family picnic',
        icon: 'people-outline',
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
      `${formatBytes(totalBytes)} - ${t.offline.clearConfirmDesc}`,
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
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, { color: colors.text }]}>{t.offline.title}</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t.offline.connectedDesc(catalog.length)}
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
        {/* Connection Status Card */}
        <View
          style={[
            styles.statusCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: cloudReady ? colors.success : colors.warning },
              ]}
            />
            <Text style={[styles.statusTitle, { color: colors.text }]}>
              {cloudReady ? t.offline.connectedTitle : t.offline.localTitle}
            </Text>
          </View>
          <Text style={[styles.statusDesc, { color: colors.textSecondary }]} numberOfLines={1}>
            {cloudReady ? CLOUD_CONFIG.cdnBaseUrl : t.offline.localDesc}
          </Text>
          {lastSyncedAt && (
            <Text style={[styles.syncMeta, { color: colors.textMuted }]}>
              {language === 'vi' ? 'Đồng bộ lần cuối' : 'Last synced'}:{' '}
              {new Date(lastSyncedAt).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}
            </Text>
          )}
        </View>

        {/* Storage Summary */}
        <View
          style={[
            styles.storageCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View>
            <Text style={[styles.storageLabel, { color: colors.textMuted }]}>
              {t.offline.storageUsed}
            </Text>
            <View style={styles.storageValueRow}>
              <Text style={[styles.storageValue, { color: colors.text }]}>
                {formatBytes(totalBytes)}
              </Text>
              <Text style={[styles.storageCount, { color: colors.textSecondary }]}>
                {totalDownloadedCount} {t.offline.posesUnit}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={handleClearAll}
            disabled={totalDownloadedCount === 0}
            style={[
              styles.clearBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
              },
              totalDownloadedCount === 0 && styles.clearBtnDisabled,
            ]}
          >
            <Feather name="trash-2" size={14} color={colors.text} />
            <Text style={[styles.clearBtnText, { color: colors.text }]}>
              {t.offline.confirm}
            </Text>
          </Pressable>
        </View>

        {/* Packs List */}
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          {t.offline.packsTitle}
        </Text>

        {packs.map((pack) => {
          const downloadedInPack = pack.poses.filter((p) => Boolean(downloadedPoses[p.id])).length;
          const allDone = downloadedInPack === pack.poses.length;
          const estBytes = pack.poses.reduce(
            (sum, p) => sum + (p.sizeBytes ?? CLOUD_CONFIG.defaultPoseBytes),
            0
          );
          const isBusy = activePackId === pack.id;

          return (
            <View
              key={pack.id}
              style={[
                styles.packCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.packIconWrap,
                  { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                ]}
              >
                <Ionicons name={pack.icon} size={19} color={colors.text} />
              </View>

              <View style={styles.packInfo}>
                <Text style={[styles.packTitle, { color: colors.text }]}>{pack.label}</Text>
                <Text style={[styles.packSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  {pack.subtitle}
                </Text>
                <View style={styles.packMetaRow}>
                  <Text style={[styles.packMeta, { color: colors.textMuted }]}>
                    {downloadedInPack}/{pack.poses.length} {t.offline.posesUnit}
                  </Text>
                  <Text style={[styles.packMeta, { color: colors.textMuted }]}>
                    ~{formatBytes(estBytes)}
                  </Text>
                </View>
              </View>

              {isBusy ? (
                <View style={styles.packActionBusy}>
                  <ActivityIndicator size="small" color={colors.amber} />
                  <Text style={[styles.progressText, { color: colors.amber }]}>
                    {progressText}
                  </Text>
                </View>
              ) : allDone ? (
                <Pressable
                  onPress={() => handleRemovePack(pack)}
                  style={[
                    styles.packBtnDone,
                    { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                  ]}
                >
                  <Feather name="check" size={14} color={colors.success} />
                  <Text style={[styles.packBtnDoneText, { color: colors.text }]}>
                    {t.offline.removePack}
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => handleDownloadPack(pack)}
                  style={[styles.packBtn, { backgroundColor: colors.accent }]}
                >
                  <Feather name="download" size={14} color={colors.accentText} />
                  <Text style={[styles.packBtnText, { color: colors.accentText }]}>
                    {t.offline.downloadPack}
                  </Text>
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
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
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
    marginTop: 3,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  statusCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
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
    fontSize: 14,
    fontWeight: '700',
  },
  statusDesc: {
    fontSize: 12,
    lineHeight: 18,
  },
  syncMeta: {
    fontSize: 11,
  },
  storageCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  storageLabel: {
    fontSize: 12,
  },
  storageValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    marginTop: 4,
  },
  storageValue: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  storageCount: {
    fontSize: 13,
    fontWeight: '500',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  clearBtnDisabled: {
    opacity: 0.4,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 6,
  },
  packCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  packIconWrap: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  packInfo: {
    flex: 1,
    gap: 2,
  },
  packTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  packSub: {
    fontSize: 12,
  },
  packMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  packMeta: {
    fontSize: 11,
    fontWeight: '600',
  },
  packBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  packBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  packBtnDone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  packBtnDoneText: {
    fontSize: 12,
    fontWeight: '600',
  },
  packActionBusy: {
    alignItems: 'center',
    minWidth: 54,
    gap: 3,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
