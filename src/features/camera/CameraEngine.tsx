import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { CameraView, type CameraCapturedPicture, type FlashMode } from 'expo-camera';

export interface CameraEngineHandle {
  takePhoto: () => Promise<CameraCapturedPicture | undefined>;
}

export interface CameraEngineProps {
  facing: 'back' | 'front';
  flashMode: FlashMode;
  zoom: number;
  active?: boolean;
}

/**
 * CameraEngine Adapter (Option A: expo-camera for instant Expo Go testing).
 * When migrating to Option B (production Dev Build), only this adapter needs
 * to switch to `react-native-vision-camera` while all overlay/UI/catalog code
 * remains 100% unchanged.
 */
export const CameraEngine = forwardRef<CameraEngineHandle, CameraEngineProps>(
  ({ facing, flashMode, zoom, active = true }, ref) => {
    const cameraRef = useRef<CameraView>(null);

    useImperativeHandle(ref, () => ({
      takePhoto: async () => {
        if (!cameraRef.current) return undefined;
        return cameraRef.current.takePictureAsync({
          quality: 0.92,
          skipProcessing: false,
          shutterSound: true,
        });
      },
    }));

    return (
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flashMode}
        zoom={zoom}
        active={active}
        mirror={facing === 'front'}
        animateShutter
      />
    );
  }
);
CameraEngine.displayName = 'CameraEngine';
