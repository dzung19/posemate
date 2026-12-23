/**
 * Cloudflare R2 Public CDN configuration.
 *
 * Security note:
 * - Mobile apps ONLY read public assets from the R2 public URL (or custom domain).
 * - NEVER put R2 Access Keys / Secret Keys inside the React Native app.
 * - Upload credentials belong strictly in the CLI uploader script
 *   (`scripts/pose-pipeline/upload_to_r2.py`) via environment variables.
 */
export const CLOUD_CONFIG = {
  /**
   * Public Cloudflare R2 URL, e.g.:
   * - https://pub-xxxxxxxxxxxxxxxx.r2.dev
   * - https://cdn.posemate.app
   * Leave empty to run in local starter mode with bundled seed poses.
   */
  cdnBaseUrl: (process.env.EXPO_PUBLIC_POSE_CDN_URL ?? '').replace(/\/+$/, ''),
  catalogPath: 'catalog.json',
  fetchTimeoutMs: 8000,
  offlineDirName: 'posemate-offline',
  /** Estimated size per pose when remote manifest doesn't provide exact byte size */
  defaultPoseBytes: 68 * 1024,
} as const;

export function isCloudConfigured(): boolean {
  return /^https?:\/\/.+/.test(CLOUD_CONFIG.cdnBaseUrl);
}

export function resolveCdnUrl(relativeOrAbsoluteUrl: string): string {
  if (/^https?:\/\//i.test(relativeOrAbsoluteUrl)) {
    return relativeOrAbsoluteUrl;
  }
  const clean = relativeOrAbsoluteUrl.replace(/^\/+/, '');
  return `${CLOUD_CONFIG.cdnBaseUrl}/${clean}`;
}
