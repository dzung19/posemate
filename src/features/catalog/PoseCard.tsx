import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { PoseOutlineSvg } from '@/components/PoseOutlineSvg';
import { useTranslation } from '@/i18n/useTranslation';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import type { PoseItem } from '@/types/pose';

interface PoseCardProps {
  pose: PoseItem;
  imageSource?: ImageSource;
  outlineSource?: ImageSource;
  isFavorite: boolean;
  isDownloaded?: boolean;
  isDownloading?: boolean;
  onPress: (pose: PoseItem) => void;
  onToggleFavorite: (poseId: string) => void;
  onDownload?: (pose: PoseItem) => void;
  showOutlinePreview?: boolean;
}

export const PoseCard: React.FC<PoseCardProps> = React.memo(
  ({
    pose,
    imageSource,
    outlineSource,
    isFavorite,
    onPress,
    onToggleFavorite,
    showOutlinePreview = false,
  }) => {
    const { colors } = useTheme();
    const { t } = useTranslation();
    const difficultyLabel =
      pose.difficulty === 'Vừa' ? t.difficulty.medium : t.difficulty.easy;
    const resolvedSource =
      imageSource ??
      pose.referenceImage ??
      (pose.remoteUrl ? { uri: pose.remoteUrl } : undefined);

    return (
      <Pressable
        onPress={() => onPress(pose)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={[styles.imageContainer, { backgroundColor: colors.surface }]}>
          <Image
            source={resolvedSource}
            style={styles.image}
            contentFit="cover"
            transition={200}
            cachePolicy="memory-disk"
          />

          {showOutlinePreview && (
            <View style={styles.outlinePreviewTint} pointerEvents="none">
              {outlineSource ? (
                <Image
                  source={outlineSource}
                  style={styles.image}
                  tintColor="rgba(255,255,255,0.96)"
                  contentFit="contain"
                  cachePolicy="memory-disk"
                />
              ) : (
                <PoseOutlineSvg
                  presetId={pose.outlinePreset}
                  customPaths={pose.customOutlinePaths}
                  colorId="white"
                  strokeScale={1.1}
                  showGuides={false}
                />
              )}
            </View>
          )}

          <Pressable
            hitSlop={10}
            onPress={(e) => {
              e.stopPropagation();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onToggleFavorite(pose.id);
            }}
            style={styles.heartBtn}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={16}
              color={isFavorite ? colors.heart : colors.white}
            />
          </Pressable>
        </View>

        <View style={styles.caption}>
          <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
            {pose.title}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="person-outline" size={11} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                {pose.peopleCount}
              </Text>
            </View>
            <Text style={[styles.metaText, { color: colors.textMuted }]}>
              {pose.aspectRatio}
            </Text>
            <Text numberOfLines={1} style={[styles.metaText, { color: colors.textMuted }]}>
              {difficultyLabel}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }
);
PoseCard.displayName = 'PoseCard';

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: spacing.xs + 2,
    marginBottom: spacing.lg,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: radius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  outlinePreviewTint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(9, 9, 11, 0.36)',
    padding: spacing.sm,
  },
  heartBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(12, 12, 14, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  caption: {
    paddingTop: spacing.sm,
    paddingHorizontal: 2,
    gap: 3,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
});
