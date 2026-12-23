import { Directory, File, Paths } from 'expo-file-system';
import type { ImageSource } from 'expo-image';
import { CLOUD_CONFIG } from '@/config/cloud';
import { useOfflineStore } from '@/store/useOfflineStore';
import type { OfflinePoseEntry, PoseItem } from '@/types/pose';

function getOfflineDir(): Directory {
  return new Directory(Paths.document, CLOUD_CONFIG.offlineDirName);
}

function ensureOfflineDir(): Directory {
  const dir = getOfflineDir();
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

function safeFileName(poseId: string, ext: string): string {
  return `${poseId.replace(/[^a-zA-Z0-9_-]/g, '_')}.${ext}`;
}

/**
 * Resolves the best ImageSource for a pose in strict offline-first order:
 * 1. Local file downloaded into `Paths.document/posemate-offline/`
 * 2. Bundled starter asset (`require(...)`) if present
 * 3. Cloudflare R2 public CDN URL (lazy streamed & disk-cached by expo-image)
 */
export function getPoseImageSource(
  pose: PoseItem,
  downloadedEntry?: OfflinePoseEntry
): ImageSource | undefined {
  if (downloadedEntry?.localImageUri) {
    return { uri: downloadedEntry.localImageUri };
  }
  if (pose.referenceImage) {
    return pose.referenceImage;
  }
  if (pose.remoteUrl) {
    return { uri: pose.remoteUrl };
  }
  return undefined;
}

/**
 * Downloads a single pose's reference image (and optional remote outline JSON)
 * into persistent app document storage so it works 100% offline.
 */
export async function downloadPoseOffline(pose: PoseItem): Promise<OfflinePoseEntry | null> {
  const store = useOfflineStore.getState();
  if (store.downloadedPoses[pose.id]) {
    return store.downloadedPoses[pose.id];
  }

  // Bundled starter pose (already local)
  if (!pose.remoteUrl) {
    const entry: OfflinePoseEntry = {
      poseId: pose.id,
      localImageUri: '',
      customOutlinePaths: pose.customOutlinePaths,
      sizeBytes: pose.sizeBytes ?? CLOUD_CONFIG.defaultPoseBytes,
      downloadedAt: Date.now(),
    };
    store.markPoseDownloaded(entry);
    return entry;
  }

  store.setDownloadStatus(pose.id, 'downloading');

  try {
    const dir = ensureOfflineDir();
    const ext = pose.remoteUrl.toLowerCase().includes('.png')
      ? 'png'
      : pose.remoteUrl.toLowerCase().includes('.jpg') || pose.remoteUrl.toLowerCase().includes('.jpeg')
        ? 'jpg'
        : 'webp';

    const destFile = new File(dir, safeFileName(pose.id, ext));
    const downloaded = await File.downloadFileAsync(pose.remoteUrl, destFile, {
      idempotent: true,
    });

    let customOutlinePaths = pose.customOutlinePaths;
    let totalBytes = downloaded.size ?? pose.sizeBytes ?? CLOUD_CONFIG.defaultPoseBytes;

    // Optionally download remote SVG contour path JSON
    if (pose.outlineUrl && pose.outlineUrl.toLowerCase().endsWith('.json')) {
      try {
        const res = await fetch(pose.outlineUrl);
        if (res.ok) {
          const json = (await res.json()) as { paths?: string[] };
          if (Array.isArray(json.paths)) {
            customOutlinePaths = json.paths;
            totalBytes += JSON.stringify(json.paths).length;
          }
        }
      } catch {
        // Outline fallback remains usable via outlinePreset
      }
    }

    const entry: OfflinePoseEntry = {
      poseId: pose.id,
      localImageUri: downloaded.uri,
      customOutlinePaths,
      sizeBytes: totalBytes,
      downloadedAt: Date.now(),
    };

    store.markPoseDownloaded(entry);
    return entry;
  } catch {
    store.setDownloadStatus(pose.id, 'error');
    return null;
  }
}

/**
 * Downloads an entire batch/pack of poses sequentially to avoid flooding
 * mobile networks on weak 4G connections.
 */
export async function downloadPosePack(
  poses: PoseItem[],
  onProgress?: (done: number, total: number) => void
): Promise<number> {
  let completed = 0;
  for (const pose of poses) {
    await downloadPoseOffline(pose);
    completed += 1;
    onProgress?.(completed, poses.length);
  }
  return completed;
}

/**
 * Deletes a single pose's downloaded file from disk and removes its metadata.
 */
export async function removePoseOffline(poseId: string): Promise<void> {
  const store = useOfflineStore.getState();
  const entry = store.downloadedPoses[poseId];
  if (entry?.localImageUri) {
    try {
      const file = new File(entry.localImageUri);
      if (file.exists) {
        file.delete();
      }
    } catch {
      // Ignore cleanup errors if OS already purged file
    }
  }
  store.removeDownloadedPose(poseId);
}

/**
 * Clears the entire offline pose directory to reclaim phone storage.
 */
export async function clearAllOfflinePoses(): Promise<void> {
  try {
    const dir = getOfflineDir();
    if (dir.exists) {
      dir.delete();
    }
  } catch {
    // Ignore cleanup errors
  }
  useOfflineStore.getState().clearAllDownloadedPoses();
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
