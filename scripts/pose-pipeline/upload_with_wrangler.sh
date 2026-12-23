#!/usr/bin/env bash
set -euo pipefail

# Upload PoseMate `dist-r2/` assets directly to Cloudflare R2 using Wrangler.
# Usage:
#   ./scripts/pose-pipeline/upload_with_wrangler.sh <BUCKET_NAME> [DIST_DIR]
# Example:
#   ./scripts/pose-pipeline/upload_with_wrangler.sh posemate-assets ./dist-r2

BUCKET="${1:-posemate-assets}"
DIST_DIR="${2:-./dist-r2}"

if ! command -v wrangler >/dev/null 2>&1; then
  echo "Không tìm thấy wrangler. Chạy: npm install -g wrangler" >&2
  exit 1
fi

if [[ ! -d "$DIST_DIR" ]]; then
  echo "Không tìm thấy thư mục: $DIST_DIR (chạy 'npm run r2:export' trước)." >&2
  exit 1
fi

# Upload catalog.json with short cache so new poses show up quickly
if [[ -f "$DIST_DIR/catalog.json" ]]; then
  echo "Uploading catalog.json..."
  wrangler r2 object put "$BUCKET/catalog.json" \
    --file "$DIST_DIR/catalog.json" \
    --content-type "application/json; charset=utf-8" \
    --cache-control "public, max-age=300" \
    --remote
fi

# Upload all WebP reference images with long immutable CDN cache
if [[ -d "$DIST_DIR/references" ]]; then
  for img in "$DIST_DIR/references"/*.webp; do
    [[ -f "$img" ]] || continue
    name="$(basename "$img")"
    echo "Uploading references/$name..."
    wrangler r2 object put "$BUCKET/references/$name" \
      --file "$img" \
      --content-type "image/webp" \
      --cache-control "public, max-age=31536000, immutable" \
      --remote
  done
fi

echo ""
echo "✓ Hoàn tất upload lên R2 bucket '$BUCKET'!"
echo "Nhớ bật Public access (r2.dev subdomain) trong Cloudflare Dashboard -> R2 -> $BUCKET -> Settings"
echo "rồi điền URL vào file .env:"
echo "  EXPO_PUBLIC_POSE_CDN_URL=https://pub-xxxxxxxxxxxxxxxx.r2.dev"
