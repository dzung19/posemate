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
  width: number,
  height: number,
  targetRatio: AspectRatioKey
): Promise<string> {
  if (!width || !height) return uri;

  const crop = computeCenterCrop(width, height, targetRatio);
  const needsCrop =
    crop.originX > 0 ||
    crop.originY > 0 ||
    crop.width !== width ||
    crop.height !== height;

  if (!needsCrop) return uri;

  const context = ImageManipulator.manipulate(uri);
  context.crop(crop);
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({
    compress: 0.92,
    format: SaveFormat.JPEG,
  });
  return saved.uri;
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
