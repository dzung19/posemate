import { create } from 'zustand';
import {
  swapPhotoboothSlots,
  type PhotoboothFrameId,
  type PhotoboothLayout,
  type PhotoboothPackId,
  type PhotoboothSlot,
} from '@/features/photobooth/photoboothTypes';

interface PhotoboothState {
  layout: PhotoboothLayout;
  frameId: PhotoboothFrameId;
  timerSeconds: 0 | 3 | 5;
  packId: PhotoboothPackId;
  slots: (PhotoboothSlot | null)[];
  showDate: boolean;
  caption: string;
  setLayout: (layout: PhotoboothLayout) => void;
  setFrameId: (frameId: PhotoboothFrameId) => void;
  setTimerSeconds: (seconds: 0 | 3 | 5) => void;
  setPackId: (packId: PhotoboothPackId) => void;
  setSlot: (index: number, slot: PhotoboothSlot | null) => void;
  swapSlots: (indexA: number, indexB: number) => void;
  setShowDate: (show: boolean) => void;
  setCaption: (caption: string) => void;
  resetSlots: () => void;
}

const EMPTY_SLOTS: (PhotoboothSlot | null)[] = [null, null, null, null];

export const usePhotoboothStore = create<PhotoboothState>((set) => ({
  layout: 'strip_1x4',
  frameId: 'classic_white',
  timerSeconds: 3,
  packId: 'trending',
  slots: [...EMPTY_SLOTS],
  showDate: true,
  caption: 'POSEMATE',
  setLayout: (layout) => set({ layout }),
  setFrameId: (frameId) => set({ frameId }),
  setTimerSeconds: (timerSeconds) => set({ timerSeconds }),
  setPackId: (packId) => set({ packId }),
  setSlot: (index, slot) =>
    set((state) => {
      if (index < 0 || index >= 4) return state;
      const next = [...state.slots];
      next[index] = slot;
      return { slots: next };
    }),
  swapSlots: (indexA, indexB) =>
    set((state) => ({
      slots: swapPhotoboothSlots(state.slots, indexA, indexB),
    })),
  setShowDate: (showDate) => set({ showDate }),
  setCaption: (caption) => set({ caption }),
  resetSlots: () => set({ slots: [...EMPTY_SLOTS] }),
}));
