import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { OfflinePoseEntry, PoseItem } from '@/types/pose';

export type DownloadStatus = 'idle' | 'downloading' | 'error';

interface OfflineState {
  /** Downloaded pose assets keyed by poseId */
  downloadedPoses: Record<string, OfflinePoseEntry>;
  /** Transient download progress state (not persisted) */
  downloadStatus: Record<string, DownloadStatus>;
  /** Cached remote catalog poses fetched from Cloudflare R2 */
  remotePoses: PoseItem[];
  catalogVersion: number | null;
  lastSyncedAt: number | null;
  isSyncingCatalog: boolean;
  syncError: string | null;

  setDownloadStatus: (poseId: string, status: DownloadStatus) => void;
  markPoseDownloaded: (entry: OfflinePoseEntry) => void;
  removeDownloadedPose: (poseId: string) => void;
  removeDownloadedPoses: (poseIds: string[]) => void;
  clearAllDownloadedPoses: () => void;

  setCatalogSyncStart: () => void;
  setCatalogSyncSuccess: (poses: PoseItem[], version: number) => void;
  setCatalogSyncError: (message: string | null) => void;

  getTotalOfflineBytes: () => number;
  isPoseDownloaded: (poseId: string) => boolean;
}

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set, get) => ({
      downloadedPoses: {},
      downloadStatus: {},
      remotePoses: [],
      catalogVersion: null,
      lastSyncedAt: null,
      isSyncingCatalog: false,
      syncError: null,

      setDownloadStatus: (poseId, status) =>
        set((state) => ({
          downloadStatus: {
            ...state.downloadStatus,
            [poseId]: status,
          },
        })),

      markPoseDownloaded: (entry) =>
        set((state) => ({
          downloadedPoses: {
            ...state.downloadedPoses,
            [entry.poseId]: entry,
          },
          downloadStatus: {
            ...state.downloadStatus,
            [entry.poseId]: 'idle',
          },
        })),

      removeDownloadedPose: (poseId) =>
        set((state) => {
          const next = { ...state.downloadedPoses };
          delete next[poseId];
          const nextStatus = { ...state.downloadStatus };
          delete nextStatus[poseId];
          return { downloadedPoses: next, downloadStatus: nextStatus };
        }),

      removeDownloadedPoses: (poseIds) =>
        set((state) => {
          if (poseIds.length === 0) return state;
          const next = { ...state.downloadedPoses };
          const nextStatus = { ...state.downloadStatus };
          for (const id of poseIds) {
            delete next[id];
            delete nextStatus[id];
          }
          return { downloadedPoses: next, downloadStatus: nextStatus };
        }),

      clearAllDownloadedPoses: () =>
        set({ downloadedPoses: {}, downloadStatus: {} }),

      setCatalogSyncStart: () => set({ isSyncingCatalog: true, syncError: null }),

      setCatalogSyncSuccess: (remotePoses, catalogVersion) =>
        set({
          remotePoses,
          catalogVersion,
          lastSyncedAt: Date.now(),
          isSyncingCatalog: false,
          syncError: null,
        }),

      setCatalogSyncError: (syncError) =>
        set({ isSyncingCatalog: false, syncError }),

      getTotalOfflineBytes: () =>
        Object.values(get().downloadedPoses).reduce(
          (sum, entry) => sum + (entry.sizeBytes || 0),
          0
        ),

      isPoseDownloaded: (poseId) => Boolean(get().downloadedPoses[poseId]),
    }),
    {
      name: 'posemate-offline-v1',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist durable metadata, never transient spinner states
      partialize: (state) => ({
        downloadedPoses: state.downloadedPoses,
        remotePoses: state.remotePoses,
        catalogVersion: state.catalogVersion,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);
