import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { PoseOutlineSvg } from '@/components/PoseOutlineSvg';
import { colors, radius, spacing } from '@/theme/tokens';
import type { PoseItem } from '@/types/pose';

interface PoseCardProps {
  pose: PoseItem;
  imageSource?: ImageSource;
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
    isFavorite,
    isDownloaded = false,
    isDownloading = false,
    onPress,
    onToggleFavorite,
    onDownload,
    showOutlinePreview = false,
  }) => {
    const resolvedSource = imageSource ?? pose.referenceImage ?? (pose.remoteUrl ? { uri: pose.remoteUrl } : undefined);

    return (
      <Pressable
        onPress={() => onPress(pose)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={styles.imageContainer}>
          <Image
            source={resolvedSource}
            style={styles.image}
            contentFit="cover"
            transition={220}
            cachePolicy="memory-disk"
          />

          {/* Subtle outline preview badge mode for variation poses */}
          {showOutlinePreview && (
            <View style={styles.outlinePreviewTint} pointerEvents="none">
              <PoseOutlineSvg
                presetId={pose.outlinePreset}
                customPaths={pose.customOutlinePaths}
                colorId="white"
                strokeScale={1.1}
                showGuides={false}
              />
            </View>
          )}

          {/* Top badges row */}
          <View style={styles.topRow}>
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
                size={18}
                color={isFavorite ? colors.heart : colors.white}
              />
            </Pressable>

            <View style={styles.rightBadges}>
              {onDownload && pose.remoteUrl && (
                <Pressable
                  hitSlop={8}
                  onPress={(e) => {
                    e.stopPropagation();
                    if (!isDownloaded && !isDownloading) {
                      Haptics.selectionAsync().catch(() => {});
                      onDownload(pose);
                    }
                  }}
                  style={[
                    styles.cloudBtn,
                    isDownloaded && styles.cloudBtnDone,
                  ]}
                >
                  {isDownloading ? (
                    <ActivityIndicator size="small" color={colors.accentSoft} />
                  ) : (
                    <Ionicons
                      name={isDownloaded ? 'cloud-done' : 'cloud-download-outline'}
                      size={13}
                      color={isDownloaded ? colors.success : colors.text}
                    />
                  )}
                </Pressable>
              )}

              <View style={styles.ratioBadge}>
                <Text style={styles.ratioText}>{pose.aspectRatio}</Text>
              </View>
            </View>
          </View>

          {/* Bottom title gradient overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(11,11,16,0.62)', 'rgba(11,11,16,0.94)']}
            style={styles.bottomGradient}
          >
            <Text numberOfLines={1} style={styles.title}>
              {pose.title}
            </Text>
            <View style={styles.metaRow}>
              <Ionicons name="people-outline" size={12} color={colors.accentSoft} />
              <Text style={styles.metaText}>{pose.peopleCount}</Text>
              <Text style={styles.dot}>·</Text>
              <Text style={styles.metaText}>{pose.difficulty}</Text>
              <View style={styles.ctaPill}>
                <Ionicons name="camera" size={11} color={colors.bg} />
              </View>
            </View>
          </LinearGradient>
        </View>
      </Pressable>
    );
  }
);
PoseCard.displayName = 'PoseCard';

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: spacing.xs,
    marginBottom: spacing.sm + 2,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    transform: [{ scale: 0.975 }],
    opacity: 0.92,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 3 / 4,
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
    backgroundColor: 'rgba(11, 11, 16, 0.36)',
    padding: spacing.sm,
  },
  topRow: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heartBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(11, 11, 16, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cloudBtn: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(11, 11, 16, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cloudBtnDone: {
    borderColor: 'rgba(52, 211, 153, 0.5)',
    backgroundColor: 'rgba(6, 78, 59, 0.65)',
  },
  ratioBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(11, 11, 16, 0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  ratioText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  bottomGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.sm + 2,
    paddingTop: 32,
    paddingBottom: spacing.sm + 2,
  },
  title: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '500',
  },
  dot: {
    color: colors.textMuted,
    fontSize: 11,
  },
  ctaPill: {
    marginLeft: 'auto',
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
