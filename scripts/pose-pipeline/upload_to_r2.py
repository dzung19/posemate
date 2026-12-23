#!/usr/bin/env python3
"""
Upload PoseMate generated assets (`catalog.json`, `references/*.webp`, `outlines/*`)
directly to a Cloudflare R2 bucket via S3-compatible API.

Required environment variables (NEVER hardcode or commit these!):
  R2_ACCOUNT_ID          Cloudflare Account ID
  R2_ACCESS_KEY_ID       R2 API Token Access Key ID (Object Read & Write)
  R2_SECRET_ACCESS_KEY   R2 API Token Secret Access Key
  R2_BUCKET_NAME         Target R2 bucket name (e.g. posemate-assets)

Usage:
  pip install boto3
  python3 scripts/pose-pipeline/upload_to_r2.py --dir ./dist-r2
"""

from __future__ import annotations

import argparse
import mimetypes
import os
import sys
from pathlib import Path

REQUIRED_ENVS = [
    "R2_ACCOUNT_ID",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY",
    "R2_BUCKET_NAME",
]


def get_content_type(path: Path) -> str:
    ext = path.suffix.lower()
    if ext == ".webp":
        return "image/webp"
    if ext == ".json":
        return "application/json; charset=utf-8"
    if ext == ".svg":
        return "image/svg+xml"
    guessed, _ = mimetypes.guess_type(str(path))
    return guessed or "application/octet-stream"


def main() -> None:
    parser = argparse.ArgumentParser(description="Upload PoseMate catalog & images to Cloudflare R2")
    parser.add_argument("--dir", required=True, type=Path, help="Local directory containing catalog.json and references/")
    parser.add_argument("--prefix", default="", help="Optional key prefix inside the R2 bucket")
    args = parser.parse_args()

    missing = [name for name in REQUIRED_ENVS if not os.environ.get(name)]
    if missing:
        print(f"Thiếu biến môi trường bắt buộc: {', '.join(missing)}", file=sys.stderr)
        sys.exit(1)

    try:
        import boto3  # type: ignore
    except ImportError:
        print("Cần cài đặt boto3: pip install boto3", file=sys.stderr)
        sys.exit(1)

    account_id = os.environ["R2_ACCOUNT_ID"].strip()
    bucket = os.environ["R2_BUCKET_NAME"].strip()
    endpoint_url = f"https://{account_id}.r2.cloudflarestorage.com"

    s3 = boto3.client(
        "s3",
        endpoint_url=endpoint_url,
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"].strip(),
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"].strip(),
        region_name="auto",
    )

    root = args.dir.resolve()
    if not root.is_dir():
        print(f"Thư mục không tồn tại: {root}", file=sys.stderr)
        sys.exit(1)

    files = sorted(p for p in root.rglob("*") if p.is_file())
    if not files:
        print(f"Không có file nào trong {root}")
        return

    prefix = args.prefix.strip("/")
    uploaded = 0
    for fpath in files:
        rel = fpath.relative_to(root).as_posix()
        key = f"{prefix}/{rel}" if prefix else rel
        content_type = get_content_type(fpath)
        # Manifest refreshes frequently; images/outlines are cached aggressively on CDN
        cache_control = (
            "public, max-age=300"
            if fpath.name == "catalog.json"
            else "public, max-age=31536000, immutable"
        )
        s3.upload_file(
            str(fpath),
            bucket,
            key,
            ExtraArgs={
                "ContentType": content_type,
                "CacheControl": cache_control,
            },
        )
        uploaded += 1
        print(f"✓ Uploaded {key} ({content_type})")

    print(f"\nHoàn tất upload {uploaded} file lên R2 bucket '{bucket}'!")


if __name__ == "__main__":
    main()
