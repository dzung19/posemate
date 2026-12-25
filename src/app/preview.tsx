import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { SEED_POSES } from '@/data/seedPoses';
import { savePhotoToLibrary } from '@/features/camera/photoSaver';
import { useTranslation } from '@/i18n/useTranslation';
import { getPoseImageSource } from '@/services/offlineManager';
import { resolveActiveCatalog } from '@/services/remoteCatalog';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { colors, radius, spacing } from '@/theme/tokens';
import type { AspectRatioKey } from '@/types/pose';
import { getAspectRatioValue } from '@/utils/poseHelpers';

export default function PreviewScreen() {
  const { t, language } = useTranslation();
  const params = useLocalSearchParams<{
    uri: string;
    poseId: string;
    ratio: AspectRatioKey;
    photoId?: string;
  }>();

  const uri = params.uri;
  const ratio: AspectRatioKey = params.ratio || '3:4';
  const { remotePoses, downloadedPoses } = useOfflineStore();
  const catalog = useMemo(() => resolveActiveCatalog(remotePoses), [remotePoses]);
  const pose = useMemo(
    () => catalog.find((p) => p.id === params.poseId) ?? catalog[0] ?? SEED_POSES[0],
    [catalog, params.poseId]
  );
  const referenceSource = getPoseImageSource(pose, downloadedPoses[pose.id]);

  const { addCapturedPhoto, markPhotoSaved, capturedPhotos } = useFavoritesStore();
  const [localPhotoId] = useState(
    () => params.photoId ?? `cap-${Date.now()}`
  );
  const [compareMode, setCompareMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const existingPhoto = capturedPhotos.find((p) => p.id === localPhotoId);
  const isSaved = existingPhoto?.savedToLibrary ?? false;

  useEffect(() => {
    if (!params.photoId && uri) {
      addCapturedPhoto({
        id: localPhotoId,
        uri,
        poseId: pose.id,
        poseTitle: pose.title,
        aspectRatio: ratio,
        createdAt: Date.now(),
        savedToLibrary: false,
      });
    }
  }, [params.photoId, uri, localPhotoId, pose.id, pose.title, ratio, addCapturedPhoto]);

  const handleSave = async () => {
    if (!uri || saving || isSaved) return;
    setSaving(true);
    try {
      const result = await savePhotoToLibrary(uri);
      if (result.permissionDenied) {
        Alert.alert(t.preview.saveErrorTitle, t.preview.saveErrorDesc);
      } else if (result.saved) {
        markPhotoSaved(localPhotoId);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } catch {
      Alert.alert(t.preview.saveErrorTitle, t.preview.saveErrorDesc);
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (!uri) return;
    const available = await Sharing.isAvailableAsync();
    if (!available) {
      Alert.alert(
        language === 'vi'
          ? 'Thiết bị không hỗ trợ chia sẻ trực tiếp.'
          : 'Direct sharing is not supported on this device.'
      );
      return;
    }
    await Sharing.shareAsync(uri, {
      dialogTitle: `${t.preview.share} (${pose.title})`,
    });
  };

  const ratioVal = getAspectRatioValue(ratio);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text numberOfLines={1} style={styles.headerTitle}>
            {pose.title}
          </Text>
          <Text style={styles.headerSub}>
            {ratio} · {t.preview.title}
          </Text>
        </View>

        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setCompareMode((v) => !v);
          }}
          style={[styles.iconBtn, compareMode && styles.iconBtnActive]}
        >
          <Ionicons
            name="git-compare-outline"
            size={19}
            color={compareMode ? colors.accentSoft : colors.text}
          />
        </Pressable>
      </View>

      {/* Main Preview / Compare Stage */}
      <View style={styles.stage}>
        {compareMode ? (
          <View style={styles.compareRow}>
            <View style={styles.comparePane}>
              <Text style={styles.paneLabel}>{t.preview.referenceLabel}</Text>
              <Image
                source={referenceSource}
                style={styles.compareImg}
                contentFit="cover"
              />
            </View>
            <View style={styles.comparePane}>
              <Text style={styles.paneLabelAccent}>{t.preview.yourShotLabel}</Text>
              <Image
                source={{ uri }}
                style={styles.compareImg}
                contentFit="cover"
              />
            </View>
          </View>
        ) : (
          <View style={[styles.singleWrap, { aspectRatio: ratioVal }]}>
            <Image source={{ uri }} style={styles.fullImg} contentFit="cover" />
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.footer}>
        <View style={styles.secondaryRow}>
          <Pressable
            onPress={() => setCompareMode((v) => !v)}
            style={styles.secondaryBtn}
          >
            <Ionicons
              name={compareMode ? 'image-outline' : 'git-compare-outline'}
              size={18}
              color={colors.text}
            />
            <Text style={styles.secondaryText}>
              {compareMode ? t.preview.comparing : t.preview.compare}
            </Text>
          </Pressable>

          <Pressable onPress={handleShare} style={styles.secondaryBtn}>
            <Ionicons name="share-outline" size={18} color={colors.text} />
            <Text style={styles.secondaryText}>{t.preview.share}</Text>
          </Pressable>

          <Pressable onPress={() => router.back()} style={styles.secondaryBtn}>
            <Ionicons name="camera-outline" size={18} color={colors.text} />
            <Text style={styles.secondaryText}>{t.preview.retake}</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={handleSave}
          disabled={saving || isSaved}
          style={[styles.saveBtn, isSaved && styles.saveBtnDone]}
        >
          {saving ? (
            <ActivityIndicator color={colors.bg} />
          ) : (
            <>
              <Ionicons
                name={isSaved ? 'checkmark-circle' : 'download-outline'}
                size={20}
                color={colors.bg}
              />
              <Text style={styles.saveText}>
                {isSaved ? t.preview.saved : t.preview.save}
              </Text>
            </>
          )}
        </Pressable>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: 10,
  },
  iconBtn: {
    width: 38,
    height: 38,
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  headerSub: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  singleWrap: {
    width: '100%',
    maxHeight: '100%',
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fullImg: {
    width: '100%',
    height: '100%',
  },
  compareRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    height: '86%',
  },
  comparePane: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
  },
  compareImg: {
    width: '100%',
    height: '100%',
  },
  paneLabel: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 10,
    backgroundColor: 'rgba(11,11,16,0.72)',
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  paneLabelAccent: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 10,
    backgroundColor: colors.accentSoft,
    color: colors.bg,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: 12,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  saveBtnDone: {
    backgroundColor: colors.success,
  },
  saveText: {
    color: colors.bg,
    fontSize: 14,
    fontWeight: '800',
  },
});
