import { ASPECT_RATIOS } from '@/data/categories';
import type { AspectRatioKey, PoseCategoryId, PoseItem, SubCategoryId } from '@/types/pose';

export function filterPoses(
  poses: PoseItem[],
  category: PoseCategoryId,
  subCategory: SubCategoryId,
  searchQuery: string
): PoseItem[] {
  const q = searchQuery.trim().toLowerCase();

  return poses.filter((pose) => {
    if (category === 'trending' && !pose.isTrending) return false;
    if (category !== 'all' && category !== 'trending' && pose.category !== category) {
      return false;
    }

    if (subCategory !== 'all' && !pose.subCategories.includes(subCategory)) {
      return false;
    }

    if (q.length > 0) {
      const hay = [
        pose.title,
        pose.subtitle,
        pose.cameraTips.angle,
        ...pose.subCategories,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export function getAspectRatioValue(ratio: AspectRatioKey): number {
  return ASPECT_RATIOS.find((r) => r.key === ratio)?.value ?? 3 / 4;
}

export interface CropRect {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

/**
 * Computes a centered crop rectangle so saved photos strictly match
 * the viewfinder ratio chosen by the user (without stretching).
 */
export function computeCenterCrop(
  imageWidth: number,
  imageHeight: number,
  targetRatio: AspectRatioKey
): CropRect {
  if (imageWidth <= 0 || imageHeight <= 0) {
    return { originX: 0, originY: 0, width: 0, height: 0 };
  }

  const desired = getAspectRatioValue(targetRatio);
  const current = imageWidth / imageHeight;

  if (Math.abs(current - desired) < 0.01) {
    return { originX: 0, originY: 0, width: imageWidth, height: imageHeight };
  }

  if (current > desired) {
    // Source is wider than target -> crop left & right
    const width = Math.round(imageHeight * desired);
    const originX = Math.max(0, Math.round((imageWidth - width) / 2));
    return { originX, originY: 0, width, height: imageHeight };
  }

  // Source is taller than target -> crop top & bottom
  const height = Math.round(imageWidth / desired);
  const originY = Math.max(0, Math.round((imageHeight - height) / 2));
  return { originX: 0, originY, width: imageWidth, height };
}

export function clampOverlayScale(scale: number): number {
  return Math.min(2.2, Math.max(0.55, scale));
}

export function clampOverlayTranslation(value: number, limit: number): number {
  return Math.min(limit, Math.max(-limit, value));
}
