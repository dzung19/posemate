import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { SUB_CATEGORIES } from '@/data/categories';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, radius, spacing } from '@/theme/tokens';
import type { SubCategoryId } from '@/types/pose';

interface SubCategoryChipsProps {
  selected: SubCategoryId;
  onSelect: (id: SubCategoryId) => void;
}

export const SubCategoryChips: React.FC<SubCategoryChipsProps> = ({
  selected,
  onSelect,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {SUB_CATEGORIES.map((sub) => {
          const active = sub.id === selected;
          return (
            <Pressable
              key={sub.id}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                onSelect(sub.id);
              }}
              style={({ pressed }) => [
                styles.chip,
                active && styles.chipActive,
                pressed && styles.chipPressed,
              ]}
            >
              <Text style={[styles.label, active && styles.labelActive]}>
                {t.subCategories[sub.id]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.accentBg,
    borderColor: colors.borderStrong,
  },
  chipPressed: {
    opacity: 0.78,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  labelActive: {
    color: colors.accentSoft,
    fontWeight: '600',
  },
});
