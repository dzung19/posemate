#!/usr/bin/env python3
"""
PoseMate Asset Pipeline
-----------------------
Converts a folder of raw reference photos (JPG/PNG/WebP) into:
  1. Optimized reference thumbnails (WebP/JPEG, max 720x960)
  2. High-contrast transparent pose outline PNGs (white stroke + dark halo)
     or smooth SVG paths when OpenCV/rembg are installed.
  3. A `catalog.generated.json` manifest ready for PoseMate.

Basic usage (works with only Pillow installed):
    python3 scripts/pose-pipeline/generate_outline.py \
        --input ./raw_photos --output ./generated_poses

Pro mode (optional, cleaner human silhouettes):
    pip install rembg opencv-python-headless numpy pillow
    python3 scripts/pose-pipeline/generate_outline.py \
        --input ./raw_photos --output ./generated_poses --use-rembg
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

from PIL import Image, ImageFilter, ImageOps

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def make_thumbnail(src_img: Image.Image, out_path: Path, max_size=(720, 960)) -> tuple[int, int]:
    thumb = src_img.convert("RGB")
    thumb.thumbnail(max_size, Image.Resampling.LANCZOS)
    thumb.save(out_path, "WEBP", quality=82, method=4)
    return thumb.size


def extract_outline_pillow(src_img: Image.Image, out_path: Path, threshold: int = 38) -> None:
    """Zero-dependency edge outline generator with dark halo for bright outdoor visibility."""
    gray = ImageOps.grayscale(src_img.convert("RGB"))
    gray = gray.filter(ImageFilter.GaussianBlur(radius=1.4))
    edges = gray.filter(ImageFilter.FIND_EDGES)

    # Enhance edge strength
    w, h = edges.size
    mask = edges.point(lambda p: 255 if p >= threshold else 0)
    # Slightly thicken lines
    mask = mask.filter(ImageFilter.MaxFilter(3))
    halo_mask = mask.filter(ImageFilter.MaxFilter(5))

    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dark_layer = Image.new("RGBA", (w, h), (0, 0, 0, 140))
    white_layer = Image.new("RGBA", (w, h), (255, 255, 255, 235))

    canvas.paste(dark_layer, (0, 0), halo_mask)
    canvas.paste(white_layer, (0, 0), mask)
    canvas.save(out_path, "PNG")


def extract_outline_rembg_svg(src_path: Path, out_svg: Path, out_png: Path) -> list[str]:
    """High-accuracy human silhouette contour extractor using rembg + OpenCV."""
    import cv2  # type: ignore
    import numpy as np  # type: ignore
    from rembg import remove  # type: ignore

    raw = src_path.read_bytes()
    cutout_bytes = remove(raw)
    arr = np.frombuffer(cutout_bytes, dtype=np.uint8)
    rgba = cv2.imdecode(arr, cv2.IMREAD_UNCHANGED)
    if rgba is None or rgba.shape[2] < 4:
        raise RuntimeError(f"Failed to decode alpha mask for {src_path}")

    alpha = rgba[:, :, 3]
    h, w = alpha.shape
    _, binary = cv2.threshold(alpha, 127, 255, cv2.THRESH_BINARY)
    contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)

    # Keep only significant contours (>1% of image perimeter)
    min_len = (w + h) * 0.08
    scale_x = 300.0 / w
    scale_y = 400.0 / h

    svg_paths: list[str] = []
    for cnt in contours:
        if cv2.arcLength(cnt, True) < min_len:
            continue
        epsilon = 0.004 * cv2.arcLength(cnt, True)
        approx = cv2.approxPolyDP(cnt, epsilon, True)
        pts = approx.reshape(-1, 2)
        if len(pts) < 3:
            continue
        cmds = [f"M{pts[0][0] * scale_x:.1f} {pts[0][1] * scale_y:.1f}"]
        for x, y in pts[1:]:
            cmds.append(f"L{x * scale_x:.1f} {y * scale_y:.1f}")
        cmds.append("Z")
        svg_paths.append(" ".join(cmds))

    # Write standalone SVG file
    path_tags = "\n".join(
        f'  <path d="{d}" stroke="rgba(0,0,0,0.55)" stroke-width="5" fill="none" stroke-linejoin="round" />\n'
        f'  <path d="{d}" stroke="rgba(255,255,255,0.96)" stroke-width="2.4" fill="none" stroke-linejoin="round" />'
        for d in svg_paths
    )
    svg_content = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">\n{path_tags}\n</svg>\n'
    out_svg.write_text(svg_content, encoding="utf-8")

    # Also save PNG fallback
    outline_png = np.zeros((h, w, 4), dtype=np.uint8)
    cv2.drawContours(outline_png, contours, -1, (0, 0, 0, 145), 7)
    cv2.drawContours(outline_png, contours, -1, (255, 255, 255, 240), 3)
    cv2.imwrite(str(out_png), outline_png)

    return svg_paths


def process_folder(input_dir: Path, output_dir: Path, use_rembg: bool, threshold: int) -> None:
    thumbs_dir = output_dir / "references"
    outlines_dir = output_dir / "outlines"
    thumbs_dir.mkdir(parents=True, exist_ok=True)
    outlines_dir.mkdir(parents=True, exist_ok=True)

    manifest: list[dict[str, Any]] = []
    files = sorted(p for p in input_dir.iterdir() if p.suffix.lower() in SUPPORTED_EXTS)

    if not files:
        print(f"Không tìm thấy ảnh hợp lệ ({', '.join(SUPPORTED_EXTS)}) trong: {input_dir}")
        return

    for img_path in files:
        stem = img_path.stem.lower().replace(" ", "_")
        src_img = Image.open(img_path)

        thumb_path = thumbs_dir / f"{stem}.webp"
        tw, th = make_thumbnail(src_img, thumb_path)

        outline_png = outlines_dir / f"{stem}.png"
        outline_svg = outlines_dir / f"{stem}.svg"
        svg_paths: list[str] = []

        if use_rembg:
            try:
                svg_paths = extract_outline_rembg_svg(img_path, outline_svg, outline_png)
                mode = "rembg+svg"
            except ImportError as exc:
                print(f"[Cảnh báo] Thiếu thư viện ({exc}), chuyển sang chế độ Pillow cơ bản.")
                extract_outline_pillow(src_img.resize((tw, th)), outline_png, threshold)
                mode = "pillow-edge"
        else:
            extract_outline_pillow(src_img.resize((tw, th)), outline_png, threshold)
            mode = "pillow-edge"

        manifest.append(
            {
                "id": f"custom-{stem}",
                "title": stem.replace("_", " ").title(),
                "category": "female",
                "subCategories": ["portrait"],
                "aspectRatio": "3:4",
                "referenceFile": f"references/{stem}.webp",
                "outlinePng": f"outlines/{stem}.png",
                "outlineSvg": f"outlines/{stem}.svg" if svg_paths else None,
                "customOutlinePaths": svg_paths or None,
                "width": tw,
                "height": th,
                "mode": mode,
            }
        )
        print(f"✓ {img_path.name} -> {thumb_path.name} + {outline_png.name} ({mode})")

    manifest_path = output_dir / "catalog.generated.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nHoàn tất {len(manifest)} mẫu! Manifest: {manifest_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="PoseMate automated pose outline & thumbnail pipeline")
    parser.add_argument("--input", required=True, type=Path, help="Folder containing raw JPG/PNG/WebP photos")
    parser.add_argument("--output", required=True, type=Path, help="Output folder for thumbnails, outlines & manifest")
    parser.add_argument("--use-rembg", action="store_true", help="Use rembg + OpenCV for clean human silhouette SVGs")
    parser.add_argument("--threshold", type=int, default=38, help="Edge threshold (Pillow mode, default 38)")
    args = parser.parse_args()

    process_folder(args.input, args.output, args.use_rembg, args.threshold)


if __name__ == "__main__":
    main()
