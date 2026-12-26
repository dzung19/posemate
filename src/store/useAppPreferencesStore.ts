import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface AppPreferencesState {
  hasHydrated: boolean;
  hasSeenOnboarding: boolean;
  hasSeenCameraTip: boolean;
  hasSeenPhotoboothTip: boolean;
  likedApp: boolean;
  appRating: number;
  setHasHydrated: (hydrated: boolean) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  dismissCameraTip: () => void;
  dismissPhotoboothTip: () => void;
  toggleLikedApp: () => void;
  setAppRating: (rating: number) => void;
}

export const useAppPreferencesStore = create<AppPreferencesState>()(
  persist(
    (set) => ({
      hasHydrated: false,
      hasSeenOnboarding: false,
      hasSeenCameraTip: false,
      hasSeenPhotoboothTip: false,
      likedApp: false,
      appRating: 0,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      completeOnboarding: () => set({ hasSeenOnboarding: true }),
      resetOnboarding: () => set({ hasSeenOnboarding: false }),
      dismissCameraTip: () => set({ hasSeenCameraTip: true }),
      dismissPhotoboothTip: () => set({ hasSeenPhotoboothTip: true }),
      toggleLikedApp: () => set((state) => ({ likedApp: !state.likedApp })),
      setAppRating: (rating) =>
        set({
          appRating: Math.min(5, Math.max(0, Math.round(rating))),
          likedApp: rating >= 4,
        }),
    }),
    {
      name: 'posemate-preferences-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasSeenOnboarding: state.hasSeenOnboarding,
        hasSeenCameraTip: state.hasSeenCameraTip,
        hasSeenPhotoboothTip: state.hasSeenPhotoboothTip,
        likedApp: state.likedApp,
        appRating: state.appRating,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
