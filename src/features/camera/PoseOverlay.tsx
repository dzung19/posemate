import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image, type ImageSource } from 'expo-image';
import { PoseOutlineSvg } from '@/components/PoseOutlineSvg';
import { OVERLAY_COLORS, type OverlayColorId } from '@/theme/tokens';
import type { OutlinePresetId } from '@/types/pose';

interface PoseOverlayProps {
  presetId: OutlinePresetId;
  customPaths?: string[];
  outlineSource?: ImageSource;
  colorId: OverlayColorId;
  opacity: number;
  flipped: boolean;
  locked?: boolean;
  visible: boolean;
  resetToken?: number;
  frameWidth?: number;
  frameHeight?: number;
}

/**
 * Fixed pose outline overlay centered inside the camera viewfinder.
 * Dragging and pinch-resizing are disabled so the frame stays locked in position.
 * Renders high-detail Alpha WebP line-art when `outlineSource` is available,
 * falling back to clean vector SVG outlines otherwise.
 */
export const PoseOverlay: React.FC<PoseOverlayProps> = ({
  presetId,
  customPaths,
  outlineSource,
  colorId,
  opacity,
  flipped,
  visible,
}) => {
  if (!visible) return null;

  const palette =
    OVERLAY_COLORS.find((c) => c.id === colorId) ?? OVERLAY_COLORS[0];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.overlayCanvas, { opacity }]}>
        {outlineSource ? (
          <View
            style={[
              styles.lineArtStack,
              flipped && styles.flipped,
            ]}
          >
            <Image
              source={outlineSource}
              style={[styles.lineArtLayer, styles.lineArtShadow]}
              tintColor={palette.shadow}
              contentFit="contain"
              cachePolicy="memory-disk"
            />
            <Image
              source={outlineSource}
              style={styles.lineArtLayer}
              tintColor={palette.stroke}
              contentFit="contain"
              cachePolicy="memory-disk"
            />
          </View>
        ) : (
          <PoseOutlineSvg
            presetId={presetId}
            customPaths={customPaths}
            colorId={colorId}
            flipped={flipped}
            showGuides={false}
            strokeScale={1.05}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlayCanvas: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  lineArtStack: {
    width: '100%',
    height: '100%',
    position: 'relative',
  },
  lineArtLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  lineArtShadow: {
    top: 1,
    left: 1,
    right: -1,
    bottom: -1,
  },
  flipped: {
    transform: [{ scaleX: -1 }],
  },
});
