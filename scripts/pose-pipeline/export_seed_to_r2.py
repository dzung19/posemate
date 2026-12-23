#!/usr/bin/env python3
"""
Exports PoseMate's starter photos (assets/poses/*.jpg) to compressed WebP
references plus a Cloudflare-ready `catalog.json` manifest under `./dist-r2/`.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC_POSES = ROOT / "assets" / "poses"
OUT_DIR = ROOT / "dist-r2"
OUT_REFS = OUT_DIR / "references"

SEED_META = [
    ("p-female-cafe-1", "Nhìn xa bên ly cà phê", "Tự nhiên, ấm áp tại quán café nắng chiều", "female", ["cafe", "portrait"], True, "3:4", "female_cafe", 1, "Dễ", "Đặt máy ngang tầm mắt mẫu, hơi chếch 15°", "1.2–1.5m", "1x hoặc 2x"),
    ("p-female-aodai-1", "Áo dài ôm hoa cúc", "Nghiêng vai nhẹ trước tường vàng cổ kính", "female", ["ao-dai", "portrait"], True, "3:4", "female_aodai", 1, "Dễ", "Giữ máy ngang vai, canh mắt ở đường 1/3 trên", "1.8–2.2m", "2x"),
    ("p-female-dynamic-1", "Che nắng bước nhẹ", "Năng động ngoài công viên, lấy trọn dáng", "female", ["dynamic", "travel"], True, "3:4", "female_dynamic", 1, "Vừa", "Hạ máy ngang bụng hướng nhẹ lên để chân dài hơn", "2.8–3.5m", "1x"),
    ("p-couple-sunset-1", "Chạm trán hoàng hôn", "Khoảnh khắc cười tự nhiên cực tình cảm", "couple", ["portrait", "travel"], True, "3:4", "couple_sunset", 2, "Dễ", "Ngang tầm vai của bạn nữ", "1.6–2m", "2x"),
    ("p-male-street-1", "Tựa tường tối giản", "Phong thái phóng khoáng góc phố bê tông", "male", ["street", "portrait"], True, "3:4", "male_street", 1, "Dễ", "Đặt máy ngang ngực, hơi nghiêng nhẹ dọc bờ tường", "2–2.4m", "1x hoặc 1.5x"),
    ("p-group-friends-1", "Nhóm 4 khoác vai cười", "Bố cục cân bằng, biểu cảm rạng rỡ tự nhiên", "group", ["dynamic", "travel"], True, "3:4", "group_friends", 4, "Dễ", "Ngang ngực, đứng chính diện tránh méo rìa", "3–3.8m", "1x"),
    ("p-female-beach-1", "Giữ nón cói đón gió biển", "Nghiêng người nhẹ trước đường chân trời", "female", ["beach", "travel"], True, "3:4", "female_beach", 1, "Dễ", "Hạ máy ngang eo, giữ đường chân trời ngang", "2.8–3.2m", "1x"),
    ("p-female-portrait-1", "Chống cằm bên cửa sổ", "Cận cảnh mềm mại với rèm trắng xuyên sáng", "female", ["portrait", "cafe"], False, "3:4", "female_portrait", 1, "Dễ", "Ngang mắt, khóa nét vào mắt gần nhất", "0.9–1.2m", "2x hoặc 3x"),
    ("p-male-cafe-1", "Cầm tách café nhìn cam", "Góc bàn gỗ tối giản, ánh sáng cửa sổ", "male", ["cafe", "portrait"], False, "3:4", "male_cafe", 1, "Dễ", "Ngang mắt khi mẫu ngồi thẳng lưng", "1.2–1.6m", "1x hoặc 2x"),
    ("p-male-travel-1", "Đứng lan can ngắm núi", "Góc chụp 3/4 sau lưng đậm chất du lịch", "male", ["travel", "dynamic"], True, "3:4", "male_travel", 1, "Dễ", "Ngang vai mẫu, đặt đầu ngay đường 1/3 dưới", "2–2.6m", "1x"),
    ("p-couple-walk-1", "Nắm tay quay lại cười", "Bước đi giữa hàng cây chiều nắng đẹp", "couple", ["street", "travel", "dynamic"], True, "3:4", "couple_walk", 2, "Vừa", "Hạ máy ngang bụng, đứng chính giữa lối đi", "3.5–4.5m", "1x"),
    ("p-family-park-1", "Picnic gia đình bên bé", "Bố mẹ cúi nhẹ hướng vào nụ cười của con", "group", ["family", "travel"], True, "3:4", "family_park", 3, "Dễ", "Ngồi thấp ngang tầm mắt của bé", "2–2.5m", "1x hoặc 2x"),
]


def main() -> None:
    OUT_REFS.mkdir(parents=True, exist_ok=True)
    poses_out = []

    for row in SEED_META:
        (pid, title, sub, cat, subs, trending, ratio, stem, count, diff, angle, dist, lens) = row
        src_jpg = SRC_POSES / f"{stem}.jpg"
        out_webp = OUT_REFS / f"{stem}.webp"

        img = Image.open(src_jpg).convert("RGB")
        img.thumbnail((720, 960), Image.Resampling.LANCZOS)
        img.save(out_webp, "WEBP", quality=78, method=6)
        size_bytes = out_webp.stat().st_size

        poses_out.append(
            {
                "id": pid,
                "title": title,
                "subtitle": sub,
                "category": cat,
                "subCategories": subs,
                "isTrending": trending,
                "aspectRatio": ratio,
                "referenceUrl": f"references/{stem}.webp",
                "outlinePreset": stem,
                "sizeBytes": size_bytes,
                "packId": cat,
                "peopleCount": count,
                "difficulty": diff,
                "cameraTips": {"angle": angle, "distance": dist, "lens": lens},
            }
        )
        print(f"✓ {stem}.webp ({size_bytes / 1024:.1f} KB)")

    manifest = {
        "version": 1,
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "poses": poses_out,
    }
    manifest_path = OUT_DIR / "catalog.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    total_kb = sum(p["sizeBytes"] for p in poses_out) / 1024
    print(f"\nExported {len(poses_out)} poses ({total_kb:.1f} KB total WebP) -> {OUT_DIR}")


if __name__ == "__main__":
    main()
