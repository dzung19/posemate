import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import {
  Camera,
  useCameraDevice,
  usePhotoOutput,
  type CameraRef,
  type FlashMode as VisionFlashMode,
} from 'react-native-vision-camera';
import type { FlashMode } from 'expo-camera';

export interface CapturedPhotoResult {
  uri: string;
  width: number;
  height: number;
}

export interface CameraEngineHandle {
  takePhoto: () => Promise<CapturedPhotoResult | undefined>;
  focus?: (point: { x: number; y: number }) => Promise<void>;
}

export interface CameraEngineProps {
  facing: 'back' | 'front';
  flashMode: FlashMode;
  zoom: number;
  active?: boolean;
}

function toVisionFlashMode(mode: FlashMode): VisionFlashMode {
  if (mode === 'on') return 'on';
  if (mode === 'auto') return 'auto';
  return 'off';
}

/**
 * CameraEngine Adapter powered by `react-native-vision-camera` v5 (Nitro).
 * Requires an Expo Development Build / EAS Build (does not run in standard Expo Go).
 *
 * Supports:
 * - Multi-lens physical device selection (`ultra-wide-angle`, `wide-angle`, `telephoto`)
 * - Hardware zoom mapping + native tap-to-focus gesture
 * - Zero-copy photo file capture via `usePhotoOutput().capturePhotoToFile(...)`
 */
export const CameraEngine = forwardRef<CameraEngineHandle, CameraEngineProps>(
  ({ facing, flashMode, zoom, active = true }, ref) => {
    const cameraRef = useRef<CameraRef>(null);
    const device = useCameraDevice(facing, {
      physicalDevices:
        facing === 'back'
          ? ['ultra-wide-angle', 'wide-angle', 'telephoto']
          : ['wide-angle'],
    });
    const photoOutput = usePhotoOutput({
      quality: 0.92,
      qualityPrioritization: 'balanced',
    });

    const mappedZoom = useMemo(() => {
      if (!device) return 1;
      // Map PoseMate normalized zoom presets (0 -> 1x, 0.14 -> ~1.5x, 0.28 -> ~2x)
      const factor = 1 + Math.max(0, zoom) * 3.57;
      return Math.min(Math.max(factor, device.minZoom), device.maxZoom);
    }, [device, zoom]);

    useImperativeHandle(ref, () => ({
      takePhoto: async () => {
        const photoFile = await photoOutput.capturePhotoToFile(
          {
            flashMode: device?.hasFlash ? toVisionFlashMode(flashMode) : 'off',
            enableShutterSound: false,
          },
          {}
        );
        const uri = photoFile.filePath.startsWith('file://')
          ? photoFile.filePath
          : `file://${photoFile.filePath}`;
        return {
          uri,
          width: photoFile.width,
          height: photoFile.height,
        };
      },
      focus: async (point) => {
        if (!cameraRef.current || !device?.supportsFocusMetering) return;
        await cameraRef.current.focusTo(point);
      },
    }));

    if (!device) return null;

    return (
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        outputs={[photoOutput]}
        isActive={active}
        zoom={mappedZoom}
        mirrorMode={facing === 'front' ? 'on' : 'off'}
        enableNativeTapToFocusGesture
      />
    );
  }
);
CameraEngine.displayName = 'CameraEngine';
