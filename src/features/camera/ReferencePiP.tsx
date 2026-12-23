import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '@/theme/tokens';
import type { PoseItem } from '@/types/pose';

interface ReferencePiPProps {
  pose: PoseItem;
  imageSource?: ImageSource;
  visible: boolean;
}

/**
 * Corner reference photo card inside camera viewfinder.
 * Tap to enlarge so the photographer can quickly show the pose to the subject.
 */
export const ReferencePiP: React.FC<ReferencePiPProps> = ({
  pose,
  imageSource,
  visible,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!visible) return null;

  const resolvedSource =
    imageSource ?? pose.referenceImage ?? (pose.remoteUrl ? { uri: pose.remoteUrl } : undefined);

  return (
    <Pressable
      onPress={() => setExpanded((v) => !v)}
      style={[styles.card, expanded ? styles.cardExpanded : styles.cardCompact]}
    >
      <Image
        source={resolvedSource}
        style={styles.image}
        contentFit="cover"
        cachePolicy="memory-disk"
      />
      <View style={styles.cornerBadge}>
        <Ionicons
          name={expanded ? 'contract' : 'expand'}
          size={11}
          color={colors.white}
        />
      </View>
      {expanded && (
        <View style={styles.captionBar}>
          <Text numberOfLines={1} style={styles.captionText}>
            {pose.title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    top: 12,
    left: 12,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.42)',
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
    zIndex: 20,
  },
  cardCompact: {
    width: 66,
    height: 88,
  },
  cardExpanded: {
    width: 158,
    height: 210,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  cornerBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.58)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(11,11,16,0.78)',
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  captionText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '600',
  },
});
