import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';
import {
  Camera,
  useCameraDevice,
  type PhotoFile,
} from 'react-native-vision-camera';
import type { CameraCapturedPicture, FlashMode } from 'expo-camera';

export interface CameraEngineHandle {
  takePhoto: () => Promise<CameraCapturedPicture | undefined>;
  focus?: (point: { x: number; y: number }) => Promise<void>;
}

export interface CameraEngineProps {
  facing: 'back' | 'front';
  flashMode: FlashMode;
  zoom: number;
  active?: boolean;
}

/**
 * VisionCamera Engine Adapter (Phase 2 — Expo Dev Build / EAS Build).
 *
 * Activation steps when moving off Expo Go:
 * 1. npx expo install react-native-vision-camera
 * 2. Add "react-native-vision-camera" to `plugins` in `app.json`
 * 3. Replace `src/features/camera/CameraEngine.tsx` with this file
 * 4. Build Dev Client / APK: `npx eas-cli@latest build --platform android --profile development`
 */
export const CameraEngine = forwardRef<CameraEngineHandle, CameraEngineProps>(
  ({ facing, flashMode, zoom, active = true }, ref) => {
    const cameraRef = useRef<Camera>(null);
    const device = useCameraDevice(facing, {
      physicalDevices:
        facing === 'back'
          ? ['ultra-wide-angle-camera', 'wide-angle-camera', 'telephoto-camera']
          : ['wide-angle-camera'],
    });

    const mappedZoom = useMemo(() => {
      if (!device) return 1;
      const clamped = Math.min(Math.max(zoom, 0), 1);
      return device.neutralZoom + (Math.min(device.maxZoom, 4) - device.neutralZoom) * clamped;
    }, [device, zoom]);

    useImperativeHandle(ref, () => ({
      takePhoto: async () => {
        if (!cameraRef.current) return undefined;
        const photo: PhotoFile = await cameraRef.current.takePhoto({
          flash: flashMode === 'on' ? 'on' : flashMode === 'auto' ? 'auto' : 'off',
          enableShutterSound: true,
        });
        const uri = photo.path.startsWith('file://') ? photo.path : `file://${photo.path}`;
        return {
          uri,
          width: photo.width,
          height: photo.height,
        };
      },
      focus: async (point) => {
        if (!cameraRef.current || !device?.supportsFocus) return;
        await cameraRef.current.focus(point);
      },
    }));

    if (!device) return null;

    return (
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={active}
        photo
        zoom={mappedZoom}
        enableZoomGesture
      />
    );
  }
);
CameraEngine.displayName = 'CameraEngine';
