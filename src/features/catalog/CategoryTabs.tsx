import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { POSE_CATEGORIES } from '@/data/categories';
import { useTranslation } from '@/i18n/useTranslation';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import type { PoseCategoryId } from '@/types/pose';

interface CategoryTabsProps {
  selected: PoseCategoryId;
  onSelect: (id: PoseCategoryId) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ selected, onSelect }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <View style={[styles.wrapper, { borderBottomColor: colors.border }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {POSE_CATEGORIES.map((cat) => {
          const active = cat.id === selected;
          return (
            <Pressable
              key={cat.id}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                onSelect(cat.id);
              }}
              style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}
            >
              <Text
                style={[
                  styles.label,
                  { color: active ? colors.text : colors.textMuted },
                  active && styles.labelActive,
                ]}
              >
                {t.categories[cat.id]}
              </Text>
              <View
                style={[
                  styles.indicator,
                  { backgroundColor: active ? colors.text : 'transparent' },
                ]}
              />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.md,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  tab: {
    paddingTop: spacing.xs,
    alignItems: 'center',
  },
  tabPressed: {
    opacity: 0.72,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    paddingBottom: spacing.sm + 2,
    letterSpacing: -0.1,
  },
  labelActive: {
    fontWeight: '700',
  },
  indicator: {
    height: 2,
    width: '100%',
    borderRadius: 1,
  },
});
