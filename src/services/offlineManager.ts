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
 * Resolves the best transparent Alpha WebP/PNG line-art outline ImageSource:
 * 1. Local file downloaded into `Paths.document/posemate-offline/`
 * 2. Remote CDN URL (excluding legacy `.json` vector path manifests)
 */
export function getPoseOutlineSource(
  pose: PoseItem,
  downloadedEntry?: OfflinePoseEntry
): ImageSource | undefined {
  if (downloadedEntry?.localOutlineUri) {
    return { uri: downloadedEntry.localOutlineUri };
  }
  if (pose.outlineUrl && !pose.outlineUrl.toLowerCase().endsWith('.json')) {
    return { uri: pose.outlineUrl };
  }
  return undefined;
}

/**
 * Downloads a single pose's reference image (and optional remote outline asset)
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
    let localOutlineUri: string | undefined;
    let totalBytes = downloaded.size ?? pose.sizeBytes ?? CLOUD_CONFIG.defaultPoseBytes;

    // Optionally download remote SVG contour path JSON or Alpha WebP/PNG line-art outline
    if (pose.outlineUrl) {
      const lowerOutline = pose.outlineUrl.toLowerCase();
      if (lowerOutline.endsWith('.json')) {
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
      } else {
        try {
          const outlineExt = lowerOutline.includes('.png') ? 'png' : 'webp';
          const outlineDest = new File(dir, safeFileName(`outline_${pose.id}`, outlineExt));
          const outlineFile = await File.downloadFileAsync(pose.outlineUrl, outlineDest, {
            idempotent: true,
          });
          localOutlineUri = outlineFile.uri;
          totalBytes += outlineFile.size ?? 0;
        } catch {
          // Outline fallback remains usable via remote CDN or outlinePreset
        }
      }
    }

    const entry: OfflinePoseEntry = {
      poseId: pose.id,
      localImageUri: downloaded.uri,
      localOutlineUri,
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
 * Deletes a single pose's downloaded files from disk and removes its metadata.
 */
export async function removePoseOffline(poseId: string): Promise<void> {
  const store = useOfflineStore.getState();
  const entry = store.downloadedPoses[poseId];
  for (const uri of [entry?.localImageUri, entry?.localOutlineUri]) {
    if (!uri) continue;
    try {
      const file = new File(uri);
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
