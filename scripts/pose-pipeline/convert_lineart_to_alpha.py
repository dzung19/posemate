#!/usr/bin/env python3
"""
Convert black-background white line-art (or white-background with --invert)
into crisp RGBA Transparent Alpha WebP files optimized for expo-image tintColor.

Usage:
    python3 scripts/pose-pipeline/convert_lineart_to_alpha.py \
        --input ./raw_lineart --output ./dist-r2/outlines
    # Single file:
    python3 scripts/pose-pipeline/convert_lineart_to_alpha.py \
        --input ./tet_female_mai_lineart.jpg --output ./dist-r2/outlines/tet_female_mai.webp
"""

from __future__ import annotations

import argparse
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def convert_image_to_alpha_webp(
    src_path: Path,
    dst_path: Path,
    *,
    max_size: tuple[int, int] = (720, 960),
    black_point: int = 28,
    white_point: int = 215,
    invert: bool = False,
    thicken: bool = False,
) -> tuple[int, int, int]:
    """Convert line-art image into pure white RGB + normalized Alpha WebP."""
    img = Image.open(src_path).convert("L")
    if invert:
        img = ImageOps.invert(img)

    # Gently suppress JPEG ringing speckles in dark background
    img = img.filter(ImageFilter.MedianFilter(size=3))

    span = max(1, white_point - black_point)

    def map_alpha(p: int) -> int:
        if p <= black_point:
            return 0
        if p >= white_point:
            return 255
        return int(round(((p - black_point) / span) * 255))

    alpha = img.point(map_alpha)
    if thicken:
        alpha = alpha.filter(ImageFilter.MaxFilter(size=3))

    alpha.thumbnail(max_size, Image.Resampling.LANCZOS)

    white = Image.new("L", alpha.size, 255)
    rgba = Image.merge("RGBA", (white, white, white, alpha))

    dst_path.parent.mkdir(parents=True, exist_ok=True)
    rgba.save(dst_path, "WEBP", quality=88, alpha_quality=90, method=6)
    return alpha.size[0], alpha.size[1], dst_path.stat().st_size


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Convert line-art images to Transparent Alpha WebP for PoseMate"
    )
    parser.add_argument("--input", required=True, type=Path, help="Input image or folder")
    parser.add_argument("--output", required=True, type=Path, help="Output WebP file or folder")
    parser.add_argument("--invert", action="store_true", help="Use when input has dark lines on white background")
    parser.add_argument("--black-point", type=int, default=28, help="Noise floor cut-off (0-255)")
    parser.add_argument("--white-point", type=int, default=215, help="Full-opacity white threshold (0-255)")
    parser.add_argument("--thicken", action="store_true", help="Slightly thicken thin lines with MaxFilter")
    args = parser.parse_args()

    if args.input.is_file():
        out_file = args.output if args.output.suffix.lower() == ".webp" else args.output / f"{args.input.stem}.webp"
        w, h, size = convert_image_to_alpha_webp(
            args.input,
            out_file,
            black_point=args.black_point,
            white_point=args.white_point,
            invert=args.invert,
            thicken=args.thicken,
        )
        print(f"OK {args.input.name} -> {out_file} ({w}x{h}, {size / 1024:.1f} KB)")
        return

    files = sorted(p for p in args.input.iterdir() if p.suffix.lower() in SUPPORTED_EXTS)
    if not files:
        print(f"No supported images found in {args.input}")
        return

    total_kb = 0.0
    for src in files:
        dst = args.output / f"{src.stem}.webp"
        w, h, size = convert_image_to_alpha_webp(
            src,
            dst,
            black_point=args.black_point,
            white_point=args.white_point,
            invert=args.invert,
            thicken=args.thicken,
        )
        kb = size / 1024
        total_kb += kb
        print(f"OK {src.name} -> {dst.name} ({w}x{h}, {kb:.1f} KB)")
    print(f"Converted {len(files)} line-art WebPs ({total_kb:.1f} KB total) -> {args.output}")


if __name__ == "__main__":
    main()
