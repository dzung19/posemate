import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { SUB_CATEGORIES } from '@/data/categories';
import { useTranslation } from '@/i18n/useTranslation';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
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
  const { colors } = useTheme();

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
                {
                  backgroundColor: active ? colors.amberBg : colors.surface,
                  borderColor: active ? colors.borderStrong : colors.border,
                },
                pressed && styles.chipPressed,
              ]}
            >
              <Text
                style={[
                  styles.label,
                  { color: active ? colors.amber : colors.textSecondary },
                  active && styles.labelActive,
                ]}
              >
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
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipPressed: {
    opacity: 0.78,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  labelActive: {
    fontWeight: '600',
  },
});
