import { ImageManipulator, SaveFormat, type ImageRef } from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';
import type { AspectRatioKey } from '@/types/pose';
import { computeCenterCrop } from '@/utils/poseHelpers';

const ALBUM_NAME = 'PoseMate';

/**
 * Crops a raw captured photo to match the exact aspect ratio selected in the
 * viewfinder and caps the long edge to prevent native Bitmap OOM on high-MP
 * Android sensors. Always releases native ImageRef handles in `finally`.
 */
export async function cropPhotoToRatio(
  uri: string,
  _width: number,
  _height: number,
  targetRatio: AspectRatioKey,
  maxLongEdge: number = 2160
): Promise<string> {
  let base: ImageRef | null = null;
  let processed: ImageRef | null = null;
  try {
    // Render once to obtain post-EXIF orientation dimensions (Android CameraX
    // often stores sensor-landscape dimensions with EXIF rotation tags).
    base = await ImageManipulator.manipulate(uri).renderAsync();
    const actualW = base.width;
    const actualH = base.height;
    if (!actualW || !actualH) return uri;

    const crop = computeCenterCrop(actualW, actualH, targetRatio);
    const originX = Math.max(0, Math.min(Math.floor(crop.originX), actualW - 1));
    const originY = Math.max(0, Math.min(Math.floor(crop.originY), actualH - 1));
    const width = Math.max(1, Math.min(Math.floor(crop.width), actualW - originX));
    const height = Math.max(1, Math.min(Math.floor(crop.height), actualH - originY));

    const needsCrop =
      originX > 0 || originY > 0 || width !== actualW || height !== actualH;
    const longEdge = Math.max(width, height);
    const needsResize = maxLongEdge > 0 && longEdge > maxLongEdge;

    if (!needsCrop && !needsResize) return uri;

    let ctx = ImageManipulator.manipulate(uri);
    if (needsCrop) {
      ctx = ctx.crop({ originX, originY, width, height });
    }
    if (needsResize) {
      ctx =
        width >= height
          ? ctx.resize({ width: maxLongEdge })
          : ctx.resize({ height: maxLongEdge });
    }

    processed = await ctx.renderAsync();
    const saved = await processed.saveAsync({
      compress: 0.92,
      format: SaveFormat.JPEG,
    });
    return saved.uri;
  } catch (err) {
    console.warn('cropPhotoToRatio failed, falling back to original photo:', err);
    return uri;
  } finally {
    try {
      base?.release();
    } catch {
      // Ignore native release errors
    }
    try {
      processed?.release();
    } catch {
      // Ignore native release errors
    }
  }
}

/**
 * Saves a photo to the user's device gallery under the "PoseMate" album
 * using Expo SDK 58 MediaLibrary next API (Asset / Album), safe with
 * Android 13/14 write-only permissions (no READ_MEDIA_IMAGES required).
 */
export async function savePhotoToLibrary(uri: string): Promise<{
  saved: boolean;
  permissionDenied?: boolean;
}> {
  const perm = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
  if (!perm.granted) {
    return { saved: false, permissionDenied: true };
  }

  let existingAlbum: MediaLibrary.Album | null = null;
  try {
    existingAlbum = await MediaLibrary.Album.get(ALBUM_NAME);
  } catch {
    existingAlbum = null;
  }

  if (existingAlbum) {
    try {
      await MediaLibrary.Asset.create(uri, existingAlbum);
      return { saved: true };
    } catch {
      // Fall through to creating in default gallery if album write fails
    }
  }

  try {
    await MediaLibrary.Album.create(ALBUM_NAME, [uri]);
    return { saved: true };
  } catch {
    // Fallback to saving directly into main camera roll
    await MediaLibrary.Asset.create(uri);
    return { saved: true };
  }
}
