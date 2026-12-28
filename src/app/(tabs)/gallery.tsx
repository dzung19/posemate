import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { FlashList } from '@shopify/flash-list';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from '@/i18n/useTranslation';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { usePhotoboothStore } from '@/store/usePhotoboothStore';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function GalleryScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const capturedPhotos = useFavoritesStore((s) => s.capturedPhotos);
  const removeCapturedPhoto = useFavoritesStore((s) => s.removeCapturedPhoto);

  const confirmDelete = (photoId: string) => {
    Haptics.selectionAsync().catch(() => {});
    Alert.alert(t.preview.deleteConfirmTitle, t.preview.deleteConfirmDesc, [
      { text: t.offline.cancel, style: 'cancel' },
      {
        text: t.preview.delete,
        style: 'destructive',
        onPress: () => {
          removeCapturedPhoto(photoId);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
            () => {}
          );
        },
      },
    ]);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: colors.text }]}>{t.gallery.title}</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t.gallery.subtitle} ({capturedPhotos.length})
          </Text>
        </View>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            usePhotoboothStore.getState().resetSlots();
            router.push('/photobooth');
          }}
          style={[
            styles.boothBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="film-outline" size={15} color={colors.amber} />
          <Text style={[styles.boothBtnText, { color: colors.text }]}>
            {t.photobooth.entryLabel}
          </Text>
        </Pressable>
      </View>

      {capturedPhotos.length === 0 ? (
        <View style={styles.empty}>
          <View
            style={[
              styles.emptyIconWrap,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Feather name="camera" size={28} color={colors.textSecondary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {t.gallery.emptyTitle}
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            {t.gallery.emptyDesc}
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
          data={capturedPhotos}
          numColumns={2}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          extraData={colors}
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/preview',
                  params: {
                    uri: item.uri,
                    poseId: item.poseId,
                    ratio: item.aspectRatio,
                    photoId: item.id,
                  },
                })
              }
              onLongPress={() => confirmDelete(item.id)}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={[styles.photoWrap, { backgroundColor: colors.surface }]}>
                <Image
                  source={{ uri: item.uri }}
                  style={styles.photo}
                  contentFit="cover"
                  transition={180}
                />
                <Pressable
                  hitSlop={8}
                  onPress={(e) => {
                    e.stopPropagation();
                    confirmDelete(item.id);
                  }}
                  style={styles.deleteBadge}
                >
                  <Feather name="trash-2" size={13} color={colors.white} />
                </Pressable>
              </View>
              <View style={styles.captionRow}>
                <Ionicons
                  name={item.savedToLibrary ? 'checkmark-circle' : 'time-outline'}
                  size={13}
                  color={item.savedToLibrary ? colors.success : colors.amber}
                />
                <Text
                  style={[styles.captionText, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {item.poseTitle}
                </Text>
              </View>
            </Pressable>
          )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  boothBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  boothBtnText: {
    fontSize: 12,
    fontWeight: '700',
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
  card: {
    flex: 1,
    marginHorizontal: spacing.xs + 2,
    marginBottom: spacing.lg,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  photoWrap: {
    aspectRatio: 3 / 4,
    borderRadius: radius.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  deleteBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(12, 12, 14, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingTop: spacing.sm,
    paddingHorizontal: 2,
  },
  captionText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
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
