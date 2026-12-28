import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import { Feather, Ionicons } from '@expo/vector-icons';
import { savePhotoToLibrary } from '@/features/camera/photoSaver';
import { PhotoboothStrip } from '@/features/photobooth/PhotoboothStrip';
import { PHOTOBOOTH_FRAMES } from '@/features/photobooth/photoboothTypes';
import { useTranslation } from '@/i18n/useTranslation';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { usePhotoboothStore } from '@/store/usePhotoboothStore';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function PhotoboothEditorScreen() {
  const { t, language } = useTranslation();
  const { colors } = useTheme();
  const { width: screenW } = useWindowDimensions();

  const exportViewRef = useRef<React.ComponentRef<typeof View>>(null);

  const {
    layout,
    frameId,
    slots,
    showDate,
    caption,
    setLayout,
    setFrameId,
    swapSlots,
    setShowDate,
    setCaption,
    resetSlots,
  } = usePhotoboothStore();

  const { addCapturedPhoto, markPhotoSaved } = useFavoritesStore();

  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedUri, setSavedUri] = useState<string | null>(null);

  const stripWidth =
    layout === 'strip_1x4'
      ? Math.min(200, Math.round(screenW * 0.5))
      : Math.min(310, screenW - spacing.lg * 2);

  const handlePressSlot = (index: number) => {
    Haptics.selectionAsync().catch(() => {});
    if (selectedSlot === null) {
      setSelectedSlot(index);
      return;
    }
    if (selectedSlot !== index) {
      swapSlots(selectedSlot, index);
      setSavedUri(null);
    }
    setSelectedSlot(null);
  };

  const exportComposite = async (): Promise<string> => {
    setSelectedSlot(null);
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
    const uri = await captureRef(exportViewRef, {
      format: 'jpg',
      quality: 0.94,
      result: 'tmpfile',
    });
    return uri;
  };

  const handleSave = async () => {
    if (saving || savedUri) return;
    setSaving(true);
    try {
      const exportedUri = await exportComposite();
      const result = await savePhotoToLibrary(exportedUri);
      if (result.permissionDenied) {
        Alert.alert(t.preview.saveErrorTitle, t.preview.saveErrorDesc);
        return;
      }

      const photoId = `pb-${Date.now()}`;
      addCapturedPhoto({
        id: photoId,
        uri: exportedUri,
        poseId: 'photobooth',
        poseTitle: caption.trim() || t.photobooth.title,
        aspectRatio: layout === 'strip_1x4' ? '9:16' : '3:4',
        createdAt: Date.now(),
        savedToLibrary: result.saved,
      });
      if (result.saved) {
        markPhotoSaved(photoId);
      }

      setSavedUri(exportedUri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      Alert.alert(t.photobooth.exportErrorTitle, t.photobooth.exportErrorDesc);
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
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
      const targetUri = savedUri ?? (await exportComposite());
      await Sharing.shareAsync(targetUri, {
        dialogTitle: t.photobooth.title,
      });
    } catch {
      Alert.alert(t.photobooth.exportErrorTitle, t.photobooth.exportErrorDesc);
    }
  };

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {t.photobooth.editorTitle}
          </Text>
          <Text style={[styles.headerSub, { color: colors.textMuted }]}>
            {t.photobooth.swapHint}
          </Text>
        </View>

        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setLayout(layout === 'strip_1x4' ? 'grid_2x2' : 'strip_1x4');
            setSavedUri(null);
          }}
          style={[
            styles.layoutBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.layoutBtnText, { color: colors.text }]}>
            {layout === 'strip_1x4' ? '1×4' : '2×2'}
          </Text>
        </Pressable>
      </View>

      {/* Main Scrollable Preview + Studio Controls */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.previewStage}>
          <View ref={exportViewRef} collapsable={false}>
            <PhotoboothStrip
              layout={layout}
              frameId={frameId}
              slots={slots}
              caption={caption}
              showDate={showDate}
              width={stripWidth}
              selectedSlotIndex={selectedSlot}
              onPressSlot={handlePressSlot}
            />
          </View>
        </View>

        {/* Frame Themes */}
        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          {t.photobooth.framesTitle}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.framesRow}
        >
          {PHOTOBOOTH_FRAMES.map((frame) => {
            const active = frame.id === frameId;
            return (
              <Pressable
                key={frame.id}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setFrameId(frame.id);
                  setSavedUri(null);
                }}
                style={[
                  styles.frameChip,
                  {
                    backgroundColor: colors.surface,
                    borderColor: active ? colors.amber : colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.frameSwatch,
                    { backgroundColor: frame.bg, borderColor: frame.border },
                  ]}
                />
                <Text
                  style={[
                    styles.frameLabel,
                    { color: active ? colors.amber : colors.text },
                  ]}
                >
                  {t.photobooth.frames[frame.id]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Caption & Date Stamp */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <TextInput
            value={caption}
            onChangeText={(txt) => {
              setCaption(txt);
              setSavedUri(null);
            }}
            placeholder={t.photobooth.captionPlaceholder}
            placeholderTextColor={colors.textMuted}
            maxLength={28}
            style={[
              styles.captionInput,
              { color: colors.text, borderBottomColor: colors.border },
            ]}
          />
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.text }]}>
              {t.photobooth.showDate}
            </Text>
            <Switch
              value={showDate}
              onValueChange={(val) => {
                setShowDate(val);
                setSavedUri(null);
              }}
              trackColor={{ false: colors.border, true: colors.amber }}
            />
          </View>
        </View>
      </ScrollView>

      {/* Footer Actions */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View style={styles.secondaryRow}>
          <Pressable
            onPress={() => {
              resetSlots();
              router.replace('/photobooth');
            }}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Feather name="camera" size={16} color={colors.text} />
            <Text style={[styles.secondaryText, { color: colors.text }]}>
              {t.photobooth.retakeAll}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleShare}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Feather name="share" size={16} color={colors.text} />
            <Text style={[styles.secondaryText, { color: colors.text }]}>
              {t.photobooth.share}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={handleSave}
          disabled={saving || Boolean(savedUri)}
          style={[
            styles.saveBtn,
            { backgroundColor: savedUri ? colors.success : colors.accent },
          ]}
        >
          {saving ? (
            <ActivityIndicator color={colors.accentText} />
          ) : (
            <>
              <Ionicons
                name={savedUri ? 'checkmark-circle' : 'download-outline'}
                size={20}
                color={savedUri ? colors.white : colors.accentText}
              />
              <Text
                style={[
                  styles.saveText,
                  { color: savedUri ? colors.white : colors.accentText },
                ]}
              >
                {savedUri ? t.photobooth.savedPhotobooth : t.photobooth.savePhotobooth}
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
    paddingVertical: spacing.sm,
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
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 11,
    marginTop: 2,
  },
  layoutBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  layoutBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  previewStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  framesRow: {
    paddingHorizontal: spacing.lg,
    gap: 8,
    marginBottom: spacing.md,
  },
  frameChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  frameSwatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  frameLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    marginHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  captionInput: {
    fontSize: 13.5,
    fontWeight: '600',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  secondaryText: {
    fontSize: 13,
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
    fontWeight: '800',
  },
});
