import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CapturedPhoto } from '@/types/pose';

interface FavoritesState {
  favoriteIds: string[];
  recentPoseIds: string[];
  capturedPhotos: CapturedPhoto[];
  toggleFavorite: (poseId: string) => void;
  isFavorite: (poseId: string) => boolean;
  recordRecentPose: (poseId: string) => void;
  addCapturedPhoto: (photo: CapturedPhoto) => void;
  markPhotoSaved: (photoId: string) => void;
  removeCapturedPhoto: (photoId: string) => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteIds: ['p-female-cafe-1', 'p-couple-sunset-1'],
      recentPoseIds: [],
      capturedPhotos: [],
      toggleFavorite: (poseId) =>
        set((state) => {
          const exists = state.favoriteIds.includes(poseId);
          return {
            favoriteIds: exists
              ? state.favoriteIds.filter((id) => id !== poseId)
              : [poseId, ...state.favoriteIds],
          };
        }),
      isFavorite: (poseId) => get().favoriteIds.includes(poseId),
      recordRecentPose: (poseId) =>
        set((state) => ({
          recentPoseIds: [
            poseId,
            ...state.recentPoseIds.filter((id) => id !== poseId),
          ].slice(0, 12),
        })),
      addCapturedPhoto: (photo) =>
        set((state) => ({
          capturedPhotos: [photo, ...state.capturedPhotos].slice(0, 40),
        })),
      markPhotoSaved: (photoId) =>
        set((state) => ({
          capturedPhotos: state.capturedPhotos.map((p) =>
            p.id === photoId ? { ...p, savedToLibrary: true } : p
          ),
        })),
      removeCapturedPhoto: (photoId) =>
        set((state) => ({
          capturedPhotos: state.capturedPhotos.filter((p) => p.id !== photoId),
        })),
    }),
    {
      name: 'posemate-favorites-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
