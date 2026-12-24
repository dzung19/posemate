import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { POSE_CATEGORIES } from '@/data/categories';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, radius, spacing } from '@/theme/tokens';
import type { PoseCategoryId } from '@/types/pose';

interface CategoryTabsProps {
  selected: PoseCategoryId;
  onSelect: (id: PoseCategoryId) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ selected, onSelect }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.wrapper}>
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
              style={({ pressed }) => [
                styles.tab,
                active && styles.tabActive,
                pressed && styles.tabPressed,
              ]}
            >
              <Ionicons
                name={cat.icon as keyof typeof Ionicons.glyphMap}
                size={15}
                color={active ? colors.bg : cat.id === 'trending' ? '#FB923C' : colors.textSecondary}
              />
              <Text style={[styles.label, active && styles.labelActive]}>
                {t.categories[cat.id]}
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
    marginBottom: spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentSoft,
  },
  tabPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.bg,
    fontWeight: '700',
  },
});
