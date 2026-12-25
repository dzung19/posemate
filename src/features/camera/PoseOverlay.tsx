import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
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
  locked: boolean;
  visible: boolean;
  resetToken: number;
  frameWidth: number;
  frameHeight: number;
}

/**
 * Interactive 60–120 FPS pose outline overlay running on the native UI thread:
 * - 1-finger drag to reposition
 * - 2-finger pinch to scale
 * - Double-tap to smoothly re-center and reset scale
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
  locked,
  visible,
  resetToken,
  frameWidth,
  frameHeight,
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  useEffect(() => {
    translateX.value = withSpring(0, { damping: 18, stiffness: 160 });
    translateY.value = withSpring(0, { damping: 18, stiffness: 160 });
    savedX.value = 0;
    savedY.value = 0;
    scale.value = withSpring(1, { damping: 18, stiffness: 160 });
    savedScale.value = 1;
  }, [resetToken, presetId, translateX, translateY, savedX, savedY, scale, savedScale]);

  const maxOffsetX = frameWidth * 0.55;
  const maxOffsetY = frameHeight * 0.55;

  const pan = usePanGesture({
    enabled: !locked && visible,
    maxPointers: 1,
    onBegin: () => {
      'worklet';
      savedX.value = translateX.value;
      savedY.value = translateY.value;
    },
    onUpdate: (e) => {
      'worklet';
      const nx = savedX.value + e.translationX;
      const ny = savedY.value + e.translationY;
      translateX.value = Math.min(maxOffsetX, Math.max(-maxOffsetX, nx));
      translateY.value = Math.min(maxOffsetY, Math.max(-maxOffsetY, ny));
    },
  });

  const pinch = usePinchGesture({
    enabled: !locked && visible,
    onBegin: () => {
      'worklet';
      savedScale.value = scale.value;
    },
    onUpdate: (e) => {
      'worklet';
      const next = savedScale.value * e.scale;
      scale.value = Math.min(2.2, Math.max(0.55, next));
    },
  });

  const doubleTap = useTapGesture({
    enabled: !locked && visible,
    numberOfTaps: 2,
    onDeactivate: () => {
      'worklet';
      translateX.value = withSpring(0, { damping: 18, stiffness: 160 });
      translateY.value = withSpring(0, { damping: 18, stiffness: 160 });
      scale.value = withSpring(1, { damping: 18, stiffness: 160 });
      savedX.value = 0;
      savedY.value = 0;
      savedScale.value = 1;
    },
  });

  const composed = useSimultaneousGestures(pan, pinch, doubleTap);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  if (!visible) return null;

  const palette =
    OVERLAY_COLORS.find((c) => c.id === colorId) ?? OVERLAY_COLORS[0];

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={locked ? 'none' : 'box-none'}
    >
      <GestureDetector gesture={composed}>
        <Animated.View style={[styles.overlayCanvas, animatedStyle]}>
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
        </Animated.View>
      </GestureDetector>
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
