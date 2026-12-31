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
import { Feather, Ionicons } from '@expo/vector-icons';
import { SEED_POSES } from '@/data/seedPoses';
import { savePhotoToLibrary } from '@/features/camera/photoSaver';
import { useTranslation } from '@/i18n/useTranslation';
import { getPoseImageSource } from '@/services/offlineManager';
import { resolveActiveCatalog } from '@/services/remoteCatalog';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import type { AspectRatioKey } from '@/types/pose';
import { getAspectRatioValue } from '@/utils/poseHelpers';

export default function PreviewScreen() {
  const { t, language } = useTranslation();
  const { colors } = useTheme();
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

  const {
    addCapturedPhoto,
    markPhotoSaved,
    removeCapturedPhoto,
    capturedPhotos,
  } = useFavoritesStore();
  const [localPhotoId] = useState(() => params.photoId ?? `cap-${Date.now()}`);
  const [compareMode, setCompareMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const existingPhoto = capturedPhotos.find((p) => p.id === localPhotoId);
  const isSaved = existingPhoto?.savedToLibrary ?? false;
  const isPhotobooth =
    params.poseId === 'photobooth' || existingPhoto?.poseId === 'photobooth';
  const displayTitle = isPhotobooth
    ? existingPhoto?.poseTitle || t.photobooth.title
    : pose.title;

  useEffect(() => {
    if (!params.photoId && uri) {
      addCapturedPhoto({
        id: localPhotoId,
        uri,
        poseId: isPhotobooth ? 'photobooth' : pose.id,
        poseTitle: displayTitle,
        aspectRatio: ratio,
        createdAt: Date.now(),
        savedToLibrary: false,
      });
    }
  }, [
    params.photoId,
    uri,
    localPhotoId,
    isPhotobooth,
    pose.id,
    displayTitle,
    ratio,
    addCapturedPhoto,
  ]);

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
    try {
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
        dialogTitle: `${t.preview.share} (${displayTitle})`,
      });
    } catch {
      Alert.alert(
        language === 'vi'
          ? 'Không thể chia sẻ ảnh này. Tệp ảnh tạm có thể đã bị xóa khỏi bộ nhớ đệm.'
          : 'Could not share this photo. The cached file may have been cleared.'
      );
    }
  };

  const handleRetake = () => {
    Haptics.selectionAsync().catch(() => {});
    if (params.photoId) {
      if (isPhotobooth) {
        router.replace('/photobooth');
      } else {
        router.replace({
          pathname: '/camera/[poseId]',
          params: { poseId: pose.id },
        });
      }
      return;
    }
    router.back();
  };

  const handleDelete = () => {
    Haptics.selectionAsync().catch(() => {});
    Alert.alert(t.preview.deleteConfirmTitle, t.preview.deleteConfirmDesc, [
      { text: t.offline.cancel, style: 'cancel' },
      {
        text: t.preview.delete,
        style: 'destructive',
        onPress: () => {
          removeCapturedPhoto(localPhotoId);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
            () => {}
          );
          router.back();
        },
      },
    ]);
  };

  const ratioVal = getAspectRatioValue(ratio);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.iconBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Feather name="arrow-left" size={18} color={colors.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text numberOfLines={1} style={[styles.headerTitle, { color: colors.text }]}>
            {displayTitle}
          </Text>
          <View style={styles.headerSubRow}>
            <Text style={[styles.headerSub, { color: colors.textMuted }]}>{ratio}</Text>
            <Text style={[styles.headerSub, { color: colors.textMuted }]}>
              {t.preview.title}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleDelete}
          style={[
            styles.iconBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Feather name="trash-2" size={17} color={colors.heart} />
        </Pressable>
      </View>

      {/* Main Preview / Compare Stage */}
      <View style={styles.stage}>
        {!isPhotobooth && compareMode ? (
          <View style={styles.compareRow}>
            <View style={styles.comparePane}>
              <Text style={[styles.paneLabel, { color: colors.textMuted }]}>
                {t.preview.referenceLabel}
              </Text>
              <Image
                source={referenceSource}
                style={[styles.compareImg, { backgroundColor: colors.surface }]}
                contentFit="cover"
              />
            </View>
            <View style={styles.comparePane}>
              <Text style={[styles.paneLabel, { color: colors.amber }]}>
                {t.preview.yourShotLabel}
              </Text>
              <Image
                source={{ uri }}
                style={[styles.compareImg, { backgroundColor: colors.surface }]}
                contentFit="cover"
              />
            </View>
          </View>
        ) : (
          <View
            style={[
              styles.singleWrap,
              { aspectRatio: ratioVal, backgroundColor: colors.surface },
            ]}
          >
            <Image source={{ uri }} style={styles.fullImg} contentFit="cover" />
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.footer}>
        <View style={styles.secondaryRow}>
          {!isPhotobooth && (
            <Pressable
              onPress={() => setCompareMode((v) => !v)}
              style={[
                styles.secondaryBtn,
                {
                  backgroundColor: compareMode ? colors.amberBg : colors.surface,
                  borderColor: compareMode ? colors.borderStrong : colors.border,
                },
              ]}
            >
              <Ionicons
                name={compareMode ? 'image-outline' : 'git-compare-outline'}
                size={17}
                color={compareMode ? colors.amber : colors.text}
              />
              <Text
                style={[
                  styles.secondaryText,
                  { color: compareMode ? colors.amber : colors.text },
                ]}
              >
                {compareMode ? t.preview.comparing : t.preview.compare}
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={handleShare}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Feather name="share" size={16} color={colors.text} />
            <Text style={[styles.secondaryText, { color: colors.text }]}>
              {t.preview.share}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleRetake}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Feather name="camera" size={16} color={colors.text} />
            <Text style={[styles.secondaryText, { color: colors.text }]}>
              {t.preview.retake}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={handleSave}
          disabled={saving || isSaved}
          style={[
            styles.saveBtn,
            { backgroundColor: isSaved ? colors.success : colors.accent },
          ]}
        >
          {saving ? (
            <ActivityIndicator color={colors.accentText} />
          ) : (
            <>
              <Feather
                name={isSaved ? 'check' : 'download'}
                size={18}
                color={isSaved ? colors.white : colors.accentText}
              />
              <Text
                style={[
                  styles.saveText,
                  { color: isSaved ? colors.white : colors.accentText },
                ]}
              >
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
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  headerSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  headerSub: {
    fontSize: 11.5,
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
  },
  fullImg: {
    width: '100%',
    height: '100%',
  },
  compareRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
    height: '82%',
  },
  comparePane: {
    flex: 1,
    gap: 6,
  },
  paneLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  compareImg: {
    flex: 1,
    borderRadius: radius.md,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm + 2,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  secondaryText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.pill,
  },
  saveText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
