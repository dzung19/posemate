import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { colors, radius, spacing } from '@/theme/tokens';

interface CoachTipBannerProps {
  message: string;
  onDismiss: () => void;
}

/**
 * Lightweight 1-time contextual coach banner displayed on camera screens.
 * Uses pure dark glass styling to stay readable over live viewfinder feeds.
 */
export const CoachTipBanner: React.FC<CoachTipBannerProps> = ({
  message,
  onDismiss,
}) => {
  return (
    <View style={styles.banner}>
      <Ionicons
        name="information-circle-outline"
        size={15}
        color={colors.amber}
        style={styles.icon}
      />
      <Text style={styles.text} numberOfLines={2}>
        {message}
      </Text>
      <Pressable
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          onDismiss();
        }}
        hitSlop={10}
        style={styles.closeBtn}
      >
        <Feather name="x" size={14} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: spacing.md,
    marginBottom: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: 'rgba(20, 20, 23, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(229, 169, 60, 0.28)',
  },
  icon: {
    marginTop: 1,
  },
  text: {
    flex: 1,
    color: colors.text,
    fontSize: 11.5,
    lineHeight: 16,
    fontWeight: '500',
  },
  closeBtn: {
    padding: 2,
  },
});
