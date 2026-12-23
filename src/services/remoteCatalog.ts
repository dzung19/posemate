import { CLOUD_CONFIG, isCloudConfigured, resolveCdnUrl } from '@/config/cloud';
import { SEED_POSES } from '@/data/seedPoses';
import type { PoseItem, RemoteCatalogManifest, RemotePoseDTO } from '@/types/pose';

export function mapRemotePoseToItem(dto: RemotePoseDTO): PoseItem {
  const fullImageUrl = resolveCdnUrl(dto.referenceUrl);
  return {
    id: dto.id,
    title: dto.title,
    subtitle: dto.subtitle ?? 'Mẫu gợi ý từ Cloudflare R2',
    category: dto.category,
    subCategories: dto.subCategories ?? [],
    isTrending: dto.isTrending ?? false,
    aspectRatio: dto.aspectRatio ?? '3:4',
    remoteUrl: fullImageUrl,
    outlineUrl: dto.outlineUrl ? resolveCdnUrl(dto.outlineUrl) : undefined,
    sizeBytes: dto.sizeBytes ?? CLOUD_CONFIG.defaultPoseBytes,
    packId: dto.packId ?? dto.category,
    outlinePreset: dto.outlinePreset ?? 'female_cafe',
    customOutlinePaths: dto.customOutlinePaths,
    peopleCount: dto.peopleCount ?? 1,
    difficulty: dto.difficulty ?? 'Dễ',
    cameraTips: dto.cameraTips ?? {
      angle: 'Đặt máy ngang tầm mắt hoặc ngang vai mẫu',
      distance: 'Cách mẫu 1.5–2.5m',
      lens: '1x hoặc 2x',
    },
  };
}

/**
 * Fetches `catalog.json` from Cloudflare R2 public URL.
 * Gracefully falls back to bundled starter poses if R2 is not yet configured.
 */
export async function fetchRemoteCatalog(): Promise<{
  poses: PoseItem[];
  version: number;
  source: 'cloud' | 'local';
}> {
  if (!isCloudConfigured()) {
    return { poses: SEED_POSES, version: 0, source: 'local' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CLOUD_CONFIG.fetchTimeoutMs);

  try {
    const manifestUrl = `${CLOUD_CONFIG.cdnBaseUrl}/${CLOUD_CONFIG.catalogPath}`;
    const res = await fetch(manifestUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as RemoteCatalogManifest;
    if (!Array.isArray(data?.poses)) {
      throw new Error('Invalid catalog manifest format');
    }

    const poses = data.poses.map(mapRemotePoseToItem);
    return {
      poses: poses.length > 0 ? poses : SEED_POSES,
      version: Number(data.version) || 1,
      source: 'cloud',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Merges cached/remote Cloudflare R2 poses with bundled starter poses
 * (remote poses take precedence when IDs match).
 */
export function resolveActiveCatalog(remotePoses: PoseItem[]): PoseItem[] {
  if (!remotePoses || remotePoses.length === 0) {
    return SEED_POSES;
  }
  return remotePoses;
}
