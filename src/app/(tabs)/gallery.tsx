import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { FlashList } from '@shopify/flash-list';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/i18n/useTranslation';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function GalleryScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const capturedPhotos = useFavoritesStore((s) => s.capturedPhotos);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t.gallery.title}</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {t.gallery.subtitle} ({capturedPhotos.length})
        </Text>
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
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={[styles.photoWrap, { backgroundColor: colors.surface }]}>
                <Image
                  source={{ uri: item.uri }}
                  style={styles.photo}
                  contentFit="cover"
                  transition={180}
                />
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
  },
  photo: {
    width: '100%',
    height: '100%',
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
