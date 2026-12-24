import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/i18n/useTranslation';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { colors, radius, spacing } from '@/theme/tokens';

export default function GalleryScreen() {
  const { t } = useTranslation();
  const capturedPhotos = useFavoritesStore((s) => s.capturedPhotos);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.gallery.title}</Text>
        <Text style={styles.subtitle}>
          {t.gallery.subtitle} ({capturedPhotos.length})
        </Text>
      </View>

      {capturedPhotos.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="camera-outline" size={34} color={colors.accentSoft} />
          </View>
          <Text style={styles.emptyTitle}>{t.gallery.emptyTitle}</Text>
          <Text style={styles.emptySub}>
            {t.gallery.emptyDesc}
          </Text>
          <Pressable
            onPress={() => router.navigate('/')}
            style={styles.ctaBtn}
          >
            <Text style={styles.ctaText}>{t.favorites.exploreBtn}</Text>
          </Pressable>
        </View>
      ) : (
        <FlashList
          data={capturedPhotos}
          numColumns={2}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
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
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <Image
                source={{ uri: item.uri }}
                style={styles.photo}
                contentFit="cover"
                transition={180}
              />
              <View style={styles.badge}>
                <Ionicons
                  name={item.savedToLibrary ? 'checkmark-circle' : 'time-outline'}
                  size={13}
                  color={item.savedToLibrary ? colors.success : colors.warning}
                />
                <Text style={styles.badgeText} numberOfLines={1}>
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
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
  },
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
    opacity: 0.85,
  },
  photo: {
    width: '100%',
    aspectRatio: 3 / 4,
  },
  badge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(11,11,16,0.72)',
  },
  badgeText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
    gap: 10,
  },
  emptyIconWrap: {
    width: 68,
    height: 68,
    borderRadius: radius.pill,
    backgroundColor: colors.accentBg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  emptySub: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  ctaBtn: {
    marginTop: 10,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  ctaText: {
    color: colors.bg,
    fontSize: 13,
    fontWeight: '700',
  },
});
