import { create } from 'zustand';
import type { FlashMode } from 'react-native-vision-camera';
import type { OverlayColorId } from '@/theme/tokens';
import type { AspectRatioKey } from '@/types/pose';

export type TimerSeconds = 0 | 3 | 5 | 10;

interface CameraConfigState {
  aspectRatio: AspectRatioKey;
  flashMode: FlashMode;
  facing: 'back' | 'front';
  timerSeconds: TimerSeconds;
  showGrid: boolean;
  showTips: boolean;
  showReferencePiP: boolean;
  showOutline: boolean;
  overlayOpacity: number;
  overlayColorId: OverlayColorId;
  overlayFlipped: boolean;
  overlayLocked: boolean;
  zoom: number;
  setAspectRatio: (ratio: AspectRatioKey) => void;
  cycleFlashMode: () => void;
  toggleFacing: () => void;
  cycleTimer: () => void;
  toggleGrid: () => void;
  toggleTips: () => void;
  toggleReferencePiP: () => void;
  toggleOutline: () => void;
  setOverlayOpacity: (opacity: number) => void;
  setOverlayColorId: (colorId: OverlayColorId) => void;
  toggleOverlayFlip: () => void;
  toggleOverlayLock: () => void;
  setZoom: (zoom: number) => void;
  resetOverlayState: () => void;
}

const FLASH_ORDER: FlashMode[] = ['off', 'on', 'auto'];
const TIMER_ORDER: TimerSeconds[] = [0, 3, 5, 10];

export const useCameraStore = create<CameraConfigState>((set) => ({
  aspectRatio: '3:4',
  flashMode: 'off',
  facing: 'back',
  timerSeconds: 0,
  showGrid: true,
  showTips: true,
  showReferencePiP: true,
  showOutline: true,
  overlayOpacity: 0.85,
  overlayColorId: 'white',
  overlayFlipped: false,
  overlayLocked: false,
  zoom: 0,
  setAspectRatio: (aspectRatio) => set({ aspectRatio }),
  cycleFlashMode: () =>
    set((state) => {
      const nextIdx = (FLASH_ORDER.indexOf(state.flashMode) + 1) % FLASH_ORDER.length;
      return { flashMode: FLASH_ORDER[nextIdx] };
    }),
  toggleFacing: () =>
    set((state) => ({ facing: state.facing === 'back' ? 'front' : 'back' })),
  cycleTimer: () =>
    set((state) => {
      const nextIdx = (TIMER_ORDER.indexOf(state.timerSeconds) + 1) % TIMER_ORDER.length;
      return { timerSeconds: TIMER_ORDER[nextIdx] };
    }),
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  toggleTips: () => set((state) => ({ showTips: !state.showTips })),
  toggleReferencePiP: () => set((state) => ({ showReferencePiP: !state.showReferencePiP })),
  toggleOutline: () => set((state) => ({ showOutline: !state.showOutline })),
  setOverlayOpacity: (value) =>
    set({ overlayOpacity: Math.min(1, Math.max(0.15, value)) }),
  setOverlayColorId: (overlayColorId) => set({ overlayColorId }),
  toggleOverlayFlip: () => set((state) => ({ overlayFlipped: !state.overlayFlipped })),
  toggleOverlayLock: () => set((state) => ({ overlayLocked: !state.overlayLocked })),
  setZoom: (zoom) => set({ zoom: Math.min(0.6, Math.max(0, zoom)) }),
  resetOverlayState: () =>
    set({
      overlayFlipped: false,
      overlayOpacity: 0.85,
      overlayLocked: false,
      showOutline: true,
    }),
}));
