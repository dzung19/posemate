import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as MediaLibrary from 'expo-media-library';
import type { AspectRatioKey } from '@/types/pose';
import { computeCenterCrop } from '@/utils/poseHelpers';

const ALBUM_NAME = 'PoseMate';

/**
 * Crops a raw captured photo to match the exact aspect ratio selected in the
 * viewfinder. Because the pose outline is rendered as a sibling view outside
 * CameraView, the resulting file is always completely clean (no overlay lines).
 */
export async function cropPhotoToRatio(
  uri: string,
  _width: number,
  _height: number,
  targetRatio: AspectRatioKey
): Promise<string> {
  try {
    // Render once to obtain post-EXIF orientation dimensions (Android CameraX
    // often stores sensor-landscape dimensions with EXIF rotation tags).
    const base = await ImageManipulator.manipulate(uri).renderAsync();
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
    if (!needsCrop) return uri;

    const cropped = await ImageManipulator.manipulate(uri)
      .crop({ originX, originY, width, height })
      .renderAsync();
    const saved = await cropped.saveAsync({
      compress: 0.92,
      format: SaveFormat.JPEG,
    });
    return saved.uri;
  } catch (err) {
    console.warn('cropPhotoToRatio failed, falling back to original photo:', err);
    return uri;
  }
}

/**
 * Saves a photo to the user's device gallery under the "PoseMate" album
 * using Expo SDK 58 MediaLibrary next API (Asset / Album).
 */
export async function savePhotoToLibrary(uri: string): Promise<{
  saved: boolean;
  permissionDenied?: boolean;
}> {
  const perm = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
  if (!perm.granted) {
    return { saved: false, permissionDenied: true };
  }

  const existingAlbum = await MediaLibrary.Album.get(ALBUM_NAME);
  if (existingAlbum) {
    await MediaLibrary.Asset.create(uri, existingAlbum);
  } else {
    const asset = await MediaLibrary.Asset.create(uri);
    try {
      await MediaLibrary.Album.create(ALBUM_NAME, [asset], false);
    } catch {
      // Asset is already saved in main camera roll even if album creation is restricted.
    }
  }

  return { saved: true };
}
