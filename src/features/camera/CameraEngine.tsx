import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, StyleSheet, type AppStateStatus } from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  Camera,
  useCameraDevice,
  usePhotoOutput,
  type CameraRef,
  type FlashMode,
} from 'react-native-vision-camera';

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

/**
 * CameraEngine Adapter powered by `react-native-vision-camera` v5 (Nitro).
 * Requires an Expo Development Build / EAS Build (does not run in standard Expo Go).
 *
 * Automatically pauses the hardware camera session whenever the screen loses
 * navigation focus or the app moves to background/inactive to prevent Android
 * CameraX `CAMERA_IN_USE` crashes.
 */
export const CameraEngine = forwardRef<CameraEngineHandle, CameraEngineProps>(
  ({ facing, flashMode, zoom, active = true }, ref) => {
    const cameraRef = useRef<CameraRef>(null);
    const [isFocused, setIsFocused] = useState(true);
    const [isAppActive, setIsAppActive] = useState(
      AppState.currentState === 'active'
    );

    useFocusEffect(
      useCallback(() => {
        setIsFocused(true);
        return () => setIsFocused(false);
      }, [])
    );

    useEffect(() => {
      const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
        setIsAppActive(nextState === 'active');
      });
      return () => sub.remove();
    }, []);

    const isCameraActive = active && isFocused && isAppActive;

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
        if (!isCameraActive || !device) return undefined;
        const photoFile = await photoOutput.capturePhotoToFile(
          {
            flashMode: device.hasFlash ? flashMode : 'off',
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
        if (!isCameraActive || !cameraRef.current || !device?.supportsFocusMetering) {
          return;
        }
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
        isActive={isCameraActive}
        zoom={mappedZoom}
        mirrorMode={facing === 'front' ? 'on' : 'off'}
        enableNativeTapToFocusGesture
      />
    );
  }
);
CameraEngine.displayName = 'CameraEngine';
