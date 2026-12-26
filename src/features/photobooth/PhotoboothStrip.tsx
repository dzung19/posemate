import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import {
  formatPhotoboothDate,
  PHOTOBOOTH_FRAMES,
  type PhotoboothFrameId,
  type PhotoboothLayout,
  type PhotoboothSlot,
} from '@/features/photobooth/photoboothTypes';

interface PhotoboothStripProps {
  layout: PhotoboothLayout;
  frameId: PhotoboothFrameId;
  slots: (PhotoboothSlot | null)[];
  caption: string;
  showDate: boolean;
  width: number;
  selectedSlotIndex?: number | null;
  onPressSlot?: (index: number) => void;
}

const SPROCKET_COUNT_STRIP = 18;
const SPROCKET_COUNT_GRID = 9;

export const PhotoboothStrip: React.FC<PhotoboothStripProps> = ({
  layout,
  frameId,
  slots,
  caption,
  showDate,
  width,
  selectedSlotIndex = null,
  onPressSlot,
}) => {
  const theme =
    PHOTOBOOTH_FRAMES.find((f) => f.id === frameId) ?? PHOTOBOOTH_FRAMES[0];

  const isStrip = layout === 'strip_1x4';
  const padX = theme.isFilmStrip ? Math.round(width * 0.085) : Math.round(width * 0.065);
  const padTop = Math.round(width * 0.065);
  const padBottom = Math.round(width * 0.075);
  const gap = Math.round(width * 0.032);
  const dateText = formatPhotoboothDate();
  const displayCaption = caption.trim() || 'POSEMATE';

  const renderSlot = (slot: PhotoboothSlot | null, index: number) => {
    const isSelected = selectedSlotIndex === index;
    const inner = (
      <View
        style={[
          styles.photoCell,
          {
            backgroundColor: theme.photoBg,
            borderColor: isSelected ? theme.accent : theme.border,
            borderWidth: isSelected ? 2.5 : StyleSheet.hairlineWidth,
          },
        ]}
      >
        {slot?.uri ? (
          <Image
            source={{ uri: slot.uri }}
            style={styles.photoImg}
            contentFit="cover"
          />
        ) : null}
      </View>
    );

    if (!onPressSlot) {
      return (
        <View key={index} style={isStrip ? styles.stripCellWrap : styles.gridCellWrap}>
          {inner}
        </View>
      );
    }

    return (
      <Pressable
        key={index}
        onPress={() => onPressSlot(index)}
        style={isStrip ? styles.stripCellWrap : styles.gridCellWrap}
      >
        {inner}
      </Pressable>
    );
  };

  const renderSprockets = (count: number) => {
    if (!theme.isFilmStrip) return null;
    return (
      <View style={styles.sprocketCol} pointerEvents="none">
        {Array.from({ length: count }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.sprocketHole,
              { backgroundColor: theme.sprocketColor ?? '#27272A' },
            ]}
          />
        ))}
      </View>
    );
  };

  const sprocketCount = isStrip ? SPROCKET_COUNT_STRIP : SPROCKET_COUNT_GRID;

  return (
    <View
      style={[
        styles.sheet,
        {
          width,
          backgroundColor: theme.bg,
          borderColor: theme.border,
          paddingTop: padTop,
          paddingBottom: padBottom,
          paddingHorizontal: padX,
        },
      ]}
    >
      {theme.isFilmStrip && (
        <View style={[styles.sprocketSide, styles.sprocketLeft]}>
          {renderSprockets(sprocketCount)}
        </View>
      )}
      {theme.isFilmStrip && (
        <View style={[styles.sprocketSide, styles.sprocketRight]}>
          {renderSprockets(sprocketCount)}
        </View>
      )}

      {isStrip ? (
        <View style={[styles.stripStack, { gap }]}>
          {[0, 1, 2, 3].map((idx) => renderSlot(slots[idx] ?? null, idx))}
        </View>
      ) : (
        <View style={[styles.gridWrap, { gap }]}>
          <View style={[styles.gridRow, { gap }]}>
            {renderSlot(slots[0] ?? null, 0)}
            {renderSlot(slots[1] ?? null, 1)}
          </View>
          <View style={[styles.gridRow, { gap }]}>
            {renderSlot(slots[2] ?? null, 2)}
            {renderSlot(slots[3] ?? null, 3)}
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <Text
          numberOfLines={1}
          style={[
            styles.caption,
            { color: theme.text, fontSize: isStrip ? 13 : 14 },
          ]}
        >
          {displayCaption}
        </Text>
        {showDate && (
          <Text style={[styles.dateText, { color: theme.mutedText }]}>
            {dateText}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    borderRadius: 4,
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  sprocketSide: {
    position: 'absolute',
    top: 10,
    bottom: 10,
    justifyContent: 'space-between',
  },
  sprocketLeft: {
    left: 5,
  },
  sprocketRight: {
    right: 5,
  },
  sprocketCol: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sprocketHole: {
    width: 6,
    height: 9,
    borderRadius: 1.5,
  },
  stripStack: {
    width: '100%',
  },
  stripCellWrap: {
    width: '100%',
    aspectRatio: 3 / 4,
  },
  gridWrap: {
    width: '100%',
  },
  gridRow: {
    flexDirection: 'row',
    width: '100%',
  },
  gridCellWrap: {
    flex: 1,
    aspectRatio: 3 / 4,
  },
  photoCell: {
    width: '100%',
    height: '100%',
    borderRadius: 3,
    overflow: 'hidden',
  },
  photoImg: {
    width: '100%',
    height: '100%',
  },
  footer: {
    paddingTop: 12,
    alignItems: 'center',
    gap: 2,
  },
  caption: {
    fontWeight: '800',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  dateText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
});
