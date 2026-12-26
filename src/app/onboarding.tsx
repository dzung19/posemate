import React, { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTranslation } from '@/i18n/useTranslation';
import { useAppPreferencesStore } from '@/store/useAppPreferencesStore';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

interface SlideMeta {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentBadge: keyof typeof Feather.glyphMap;
  chips: string[];
}

const SLIDE_META: SlideMeta[] = [
  {
    key: 'explore',
    icon: 'compass-outline',
    accentBadge: 'layers',
    chips: ['Trending', 'Ao Dai', 'Cafe'],
  },
  {
    key: 'camera',
    icon: 'body-outline',
    accentBadge: 'camera',
    chips: ['Line-Art', 'Flip', 'Clean Shot'],
  },
  {
    key: 'photobooth',
    icon: 'film-outline',
    accentBadge: 'grid',
    chips: ['1×4 Strip', '2×2 Grid', '5 Frames'],
  },
  {
    key: 'offline',
    icon: 'cloud-download-outline',
    accentBadge: 'check-circle',
    chips: ['Offline Pack', 'HD Album'],
  },
];

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width: screenW } = useWindowDimensions();
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const isReplay = replay === '1';

  const completeOnboarding = useAppPreferencesStore((s) => s.completeOnboarding);
  const listRef = useRef<React.ComponentRef<typeof FlatList<SlideMeta>>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLast = activeIndex === SLIDE_META.length - 1;

  const finish = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    completeOnboarding();
    if (isReplay) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleNext = () => {
    Haptics.selectionAsync().catch(() => {});
    if (isLast) {
      finish();
      return;
    }
    const nextIdx = activeIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIdx, animated: true });
    setActiveIndex(nextIdx);
  };

  const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / screenW);
    if (idx >= 0 && idx < SLIDE_META.length) {
      setActiveIndex(idx);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.bg }]}
      edges={['top', 'bottom']}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={[styles.brand, { color: colors.text }]}>PoseMate</Text>
        <Pressable onPress={finish} hitSlop={10} style={styles.skipBtn}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>
            {t.onboarding.skip}
          </Text>
        </Pressable>
      </View>

      {/* Slides */}
      <FlatList
        ref={listRef}
        data={SLIDE_META}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        getItemLayout={(_, index) => ({
          length: screenW,
          offset: screenW * index,
          index,
        })}
        renderItem={({ item, index }) => {
          const slide = t.onboarding.slides[index] ?? t.onboarding.slides[0];
          return (
            <View style={[styles.slide, { width: screenW }]}>
              <View
                style={[
                  styles.illustrationCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.outerRing,
                    { borderColor: colors.borderStrong },
                  ]}
                >
                  <View
                    style={[
                      styles.innerCircle,
                      {
                        backgroundColor: colors.surfaceElevated,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons name={item.icon} size={56} color={colors.text} />
                  </View>
                </View>

                <View
                  style={[
                    styles.floatingBadge,
                    {
                      backgroundColor: colors.amberBg,
                      borderColor: colors.borderStrong,
                    },
                  ]}
                >
                  <Feather name={item.accentBadge} size={16} color={colors.amber} />
                </View>

                <View style={styles.chipRow}>
                  {item.chips.map((chip) => (
                    <View
                      key={chip}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: colors.surfaceElevated,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.textSecondary }]}>
                        {chip}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.copyWrap}>
                <Text style={[styles.stepTag, { color: colors.amber }]}>
                  {`0${index + 1} / 0${SLIDE_META.length}`}
                </Text>
                <Text style={[styles.title, { color: colors.text }]}>
                  {slide.title}
                </Text>
                <Text style={[styles.desc, { color: colors.textSecondary }]}>
                  {slide.desc}
                </Text>
              </View>
            </View>
          );
        }}
      />

      {/* Footer Pagination & CTA */}
      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {SLIDE_META.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <View
                key={item.key}
                style={[
                  styles.dot,
                  {
                    backgroundColor: active ? colors.amber : colors.border,
                    width: active ? 24 : 7,
                  },
                ]}
              />
            );
          })}
        </View>

        <Pressable
          onPress={handleNext}
          style={({ pressed }) => [
            styles.primaryBtn,
            { backgroundColor: colors.accent },
            pressed && styles.primaryBtnPressed,
          ]}
        >
          <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
            {isLast
              ? isReplay
                ? t.onboarding.done
                : t.onboarding.start
              : t.onboarding.next}
          </Text>
          <Feather
            name={isLast ? 'check' : 'arrow-right'}
            size={17}
            color={colors.accentText}
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  brand: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  slide: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'center',
    gap: spacing.xxl,
  },
  illustrationCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingVertical: 44,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    gap: 24,
  },
  outerRing: {
    width: 148,
    height: 148,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 118,
    height: 118,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingBadge: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  copyWrap: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.xs,
  },
  stepTag: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  desc: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: radius.pill,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: radius.pill,
  },
  primaryBtnPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
  },
});
