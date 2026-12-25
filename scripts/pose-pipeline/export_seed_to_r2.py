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
OUT_OUTLINES = OUT_DIR / "outlines"

SEED_META = [
    ("p-female-cafe-1", "Nhìn xa bên ly cà phê", "Tự nhiên, ấm áp tại quán café nắng chiều", "female", ["cafe", "portrait"], True, "3:4", "female_cafe", "female_cafe", 1, "Dễ", "Đặt máy ngang tầm mắt mẫu, hơi chếch 15°", "1.2–1.5m", "1x hoặc 2x"),
    ("p-female-aodai-1", "Áo dài ôm hoa cúc", "Nghiêng vai nhẹ trước tường vàng cổ kính", "female", ["ao-dai", "portrait"], True, "3:4", "female_aodai", "female_aodai", 1, "Dễ", "Giữ máy ngang vai, canh mắt ở đường 1/3 trên", "1.8–2.2m", "2x"),
    ("p-female-dynamic-1", "Che nắng bước nhẹ", "Năng động ngoài công viên, lấy trọn dáng", "female", ["dynamic", "travel"], True, "3:4", "female_dynamic", "female_dynamic", 1, "Vừa", "Hạ máy ngang bụng hướng nhẹ lên để chân dài hơn", "2.8–3.5m", "1x"),
    ("p-couple-sunset-1", "Chạm trán hoàng hôn", "Khoảnh khắc cười tự nhiên cực tình cảm", "couple", ["portrait", "travel"], True, "3:4", "couple_sunset", "couple_sunset", 2, "Dễ", "Ngang tầm vai của bạn nữ", "1.6–2m", "2x"),
    ("p-male-street-1", "Tựa tường tối giản", "Phong thái phóng khoáng góc phố bê tông", "male", ["street", "portrait"], True, "3:4", "male_street", "male_street", 1, "Dễ", "Đặt máy ngang ngực, hơi nghiêng nhẹ dọc bờ tường", "2–2.4m", "1x hoặc 1.5x"),
    ("p-group-friends-1", "Nhóm 4 khoác vai cười", "Bố cục cân bằng, biểu cảm rạng rỡ tự nhiên", "group", ["dynamic", "travel"], True, "3:4", "group_friends", "group_friends", 4, "Dễ", "Ngang ngực, đứng chính diện tránh méo rìa", "3–3.8m", "1x"),
    ("p-female-beach-1", "Giữ nón cói đón gió biển", "Nghiêng người nhẹ trước đường chân trời", "female", ["beach", "travel"], True, "3:4", "female_beach", "female_beach", 1, "Dễ", "Hạ máy ngang eo, giữ đường chân trời ngang", "2.8–3.2m", "1x"),
    ("p-female-portrait-1", "Chống cằm bên cửa sổ", "Cận cảnh mềm mại với rèm trắng xuyên sáng", "female", ["portrait", "cafe"], False, "3:4", "female_portrait", "female_portrait", 1, "Dễ", "Ngang mắt, khóa nét vào mắt gần nhất", "0.9–1.2m", "2x hoặc 3x"),
    ("p-male-cafe-1", "Cầm tách café nhìn cam", "Góc bàn gỗ tối giản, ánh sáng cửa sổ", "male", ["cafe", "portrait"], False, "3:4", "male_cafe", "male_cafe", 1, "Dễ", "Ngang mắt khi mẫu ngồi thẳng lưng", "1.2–1.6m", "1x hoặc 2x"),
    ("p-male-travel-1", "Đứng lan can ngắm núi", "Góc chụp 3/4 sau lưng đậm chất du lịch", "male", ["travel", "dynamic"], True, "3:4", "male_travel", "male_travel", 1, "Dễ", "Ngang vai mẫu, đặt đầu ngay đường 1/3 dưới", "2–2.6m", "1x"),
    ("p-couple-walk-1", "Nắm tay quay lại cười", "Bước đi giữa hàng cây chiều nắng đẹp", "couple", ["street", "travel", "dynamic"], True, "3:4", "couple_walk", "couple_walk", 2, "Vừa", "Hạ máy ngang bụng, đứng chính giữa lối đi", "3.5–4.5m", "1x"),
    ("p-family-park-1", "Picnic gia đình bên bé", "Bố mẹ cúi nhẹ hướng vào nụ cười của con", "group", ["family", "travel"], True, "3:4", "family_park", "family_park", 3, "Dễ", "Ngồi thấp ngang tầm mắt của bé", "2–2.5m", "1x hoặc 2x"),
    # 8 existing variations synced from seedPoses.ts
    ("p-female-aodai-2", "Nghiêng đầu vén tóc", "Biến tấu thanh lịch cho áo dài & chân dung", "female", ["ao-dai", "portrait"], False, "2:3", "female_hair_tuck", "female_hair_tuck", 1, "Dễ", "Ngang cằm mẫu, hơi xoay máy 5° cho tự nhiên", "1.6–2m", "2x"),
    ("p-female-cafe-2", "Ngoái nhìn qua vai", "Góc nghiêng dịu dàng bên bàn cửa sổ", "female", ["cafe", "street"], False, "3:4", "female_over_shoulder", "female_over_shoulder", 1, "Vừa", "Chếch sau vai 45°, nhắc mẫu giữ vai thả lỏng", "1.8–2.2m", "2x"),
    ("p-female-beach-2", "Ngồi bậc thềm biển/phố", "Bắt trọn đường chéo chân giúp dáng cao ráo", "female", ["beach", "street"], False, "9:16", "female_sit_steps", "female_sit_steps", 1, "Dễ", "Hạ máy thấp gần bậc thềm dưới cùng", "2.4–3m", "1x"),
    ("p-female-portrait-2", "Ôm hoa trước ngực", "Nhẹ nhàng, ngọt ngào cho ảnh kỷ niệm", "female", ["portrait", "ao-dai"], False, "1:1", "female_flower_hold", "female_flower_hold", 1, "Dễ", "Chính diện ngang ngực, khung vuông hợp avatar", "1.2–1.5m", "2x"),
    ("p-male-street-2", "Khoanh tay tự tin", "Dáng đứng thẳng góc phố năng động", "male", ["street", "dynamic"], False, "3:4", "male_cross_arms", "male_cross_arms", 1, "Dễ", "Đặt máy ngang ngực hướng nhẹ lên", "2–2.5m", "1x hoặc 2x"),
    ("p-male-cafe-2", "Góc nghiêng trầm tư", "Nhìn sang phải tạo cảm giác candid", "male", ["cafe", "portrait"], False, "2:3", "male_look_away", "male_look_away", 1, "Dễ", "Ngang mắt, đặt mẫu lệch trái 1/3 để hướng nhìn mở rộng", "1.5–1.8m", "2x"),
    ("p-couple-sunset-2", "Ôm nhẹ từ phía sau", "Ấm áp, gần gũi khi chụp ngoài trời", "couple", ["travel", "beach"], False, "3:4", "couple_back_hug", "couple_back_hug", 2, "Dễ", "Ngang ngực hai người, hơi nghiêng góc 30°", "2–2.5m", "1x hoặc 2x"),
    ("p-group-friends-2", "Đội hình chữ V nổi bật", "Sắp xếp cao thấp so le cho ảnh nhóm 3–5 người", "group", ["family", "street"], False, "3:4", "group_v_line", "group_v_line", 3, "Dễ", "Ngang ngực, người thấp hơn hoặc nhân vật chính đứng giữa tiến lên nửa bước", "2.8–3.5m", "1x"),
    # 10 brand-new poses added in v2
    ("p-female-cafe-3", "Chống tay nghiêng bên cửa kính", "Tự nhiên, thư giãn dưới ánh sáng ban mai", "female", ["cafe", "portrait"], True, "3:4", "female_coffee_table", "female_coffee_table", 1, "Dễ", "Ngang tầm mắt mẫu, đặt cốc nước lệch góc dưới phải", "1.2–1.6m", "2x"),
    ("p-female-aodai-3", "Áo dài cầm quạt giấy", "Dịu dàng, cổ điển cho bộ ảnh Tết & phố cổ", "female", ["ao-dai", "portrait"], True, "3:4", "female_aodai_fan", "female_aodai_fan", 1, "Dễ", "Ngang ngực mẫu, giữ quạt ngang xương quai xanh", "1.8–2.4m", "2x"),
    ("p-female-dynamic-3", "Nhảy tung nhẹ đầy năng lượng", "Bắt khoảnh khắc giữa không trung ngoài bãi biển/công viên", "female", ["dynamic", "beach"], True, "3:4", "female_jump_joy", "female_jump_joy", 1, "Vừa", "Hạ máy sát gối hướng lên, giữ nút chụp liên thanh", "3–4m", "1x"),
    ("p-female-portrait-3", "Chụp gương nửa người tinh tế", "Khung dọc 9:16 chuẩn story & outfit check", "female", ["portrait", "street"], False, "9:16", "female_mirror_selfie", "female_mirror_selfie", 1, "Dễ", "Giữ máy ngang ngực, hơi nghiêng vai 15°", "0.8–1.2m", "1x"),
    ("p-male-street-3", "Đút túi quần bước sang ngang", "Khoảnh khắc street style nam tính tự nhiên", "male", ["street", "dynamic"], True, "3:4", "male_pocket_walk", "male_pocket_walk", 1, "Dễ", "Ngang bụng hướng nhẹ lên để dáng cao hơn", "2.8–3.5m", "1x"),
    ("p-male-cafe-3", "Nâng ly café cạnh cửa sổ", "Ánh sáng xiên tạo khối rõ nét cho chân dung nam", "male", ["cafe", "portrait"], False, "2:3", "male_cafe", "male_window_sip", 1, "Dễ", "Chếch góc 30° từ phía cửa sổ", "1.4–1.8m", "2x"),
    ("p-male-travel-3", "Đeo balo ngoái lại góc núi", "Gợi cảm giác phiêu lưu trên mọi cung đường", "male", ["travel", "street"], True, "3:4", "male_travel", "male_backpack_view", 1, "Dễ", "Ngang vai mẫu, giữ đường chân trời thẳng ở 1/2 khung", "2.5–3.2m", "1x"),
    ("p-couple-sunset-3", "Áp má cười rạng rỡ cận cảnh", "Khung vuông 1:1 ngọt ngào cho ảnh đại diện đôi", "couple", ["portrait", "cafe"], True, "1:1", "couple_sunset", "couple_cheek_smile", 2, "Dễ", "Ngang mắt hai người, giữ hai đầu nghiêng nhẹ vào nhau", "1.2–1.6m", "2x"),
    ("p-couple-walk-3", "Chụm tay tạo hình trái tim", "Đáng yêu, dễ làm khi đi biển hoặc du lịch", "couple", ["travel", "beach"], False, "3:4", "couple_walk", "couple_frame_heart", 2, "Dễ", "Chính diện ngang ngực, canh hình trái tim ở trung tâm", "2.4–3m", "1x"),
    ("p-family-park-3", "Nâng bé cười vui giữa công viên", "Khoảnh khắc gia đình ấm áp tràn đầy năng lượng", "group", ["family", "dynamic"], True, "3:4", "family_park", "family_lift_kid", 3, "Vừa", "Ngang thắt lưng bố mẹ để tôn độ cao khi nâng bé", "2.8–3.5m", "1x"),
    # 10 Tết / Áo dài poses added in v3 (custom WebP photos added in v4)
    ("p-tet-female-1", "Đứng cạnh cành mai vàng", "Dịu dàng chạm nhẹ cành mai/đào khoe sắc Xuân", "female", ["ao-dai", "portrait"], True, "3:4", "tet_female_mai", "tet_female_mai", 1, "Dễ", "Ngang ngực mẫu, đặt cành mai/đào chéo góc trên trái", "1.8–2.4m", "2x"),
    ("p-tet-female-2", "Cầm bao lì xì cười tươi", "Chân dung Tết rạng rỡ, hợp ảnh avatar đầu năm", "female", ["ao-dai", "portrait"], True, "3:4", "tet_female_red_envelope", "tet_female_red_envelope", 1, "Dễ", "Ngang tầm mắt, giơ bao lì xì ngang cằm/má", "1.1–1.5m", "2x"),
    ("p-tet-female-3", "Nón lá nghiêng vai áo dài", "Nét truyền thống thanh thoát trước cổng đình/phố cổ", "female", ["ao-dai", "travel"], False, "3:4", "tet_female_conical_hat", "tet_female_conical_hat", 1, "Dễ", "Ngang vai mẫu, chừa khoảng trống trên chóp nón", "2–2.6m", "2x"),
    ("p-tet-female-4", "Nâng lồng đèn đỏ phố cổ", "Ấm áp, lung linh khi chụp chiều tối phố đèn lồng", "female", ["ao-dai", "street"], True, "3:4", "tet_female_lantern", "tet_female_lantern", 1, "Vừa", "Chếch ngang ngực, đưa lồng đèn hơi cao hơn vai", "2–2.5m", "1x hoặc 2x"),
    ("p-tet-male-1", "Áo dài nam khoanh tay lịch lãm", "Dáng đứng thẳng chỉnh tề cho bộ ảnh Tết nam", "male", ["ao-dai", "portrait"], True, "3:4", "tet_male_aodai", "tet_male_aodai", 1, "Dễ", "Ngang ngực hướng nhẹ lên giúp dáng cao và vững", "2–2.5m", "1x hoặc 2x"),
    ("p-tet-male-2", "Thưởng trà sáng mùng Một", "Trầm ấm, thư thái bên bộ ấm chén ngày Xuân", "male", ["ao-dai", "cafe"], False, "2:3", "tet_male_tea", "tet_male_tea", 1, "Dễ", "Ngang mắt khi mẫu ngồi thẳng lưng bên bàn trà", "1.3–1.7m", "2x"),
    ("p-tet-couple-1", "Chắp tay chúc Tết rạng rỡ", "Đôi lứa áo dài chúc Xuân an khang, may mắn", "couple", ["ao-dai", "portrait"], True, "3:4", "tet_couple_greeting", "tet_couple_greeting", 2, "Dễ", "Chính diện ngang ngực hai người", "1.8–2.4m", "2x"),
    ("p-tet-couple-2", "Dạo đường hoa ngày Xuân", "Nắm tay sải bước tự nhiên giữa phố hoa Tết", "couple", ["ao-dai", "street"], True, "3:4", "tet_couple_stroll", "tet_couple_stroll", 2, "Dễ", "Hạ máy ngang bụng để bắt trọn cả tà áo dài & hoa", "3–4m", "1x"),
    ("p-tet-family-1", "Sum vầy gia đình ngày Tết", "Bố mẹ và bé xếp tam giác ấm áp đầu năm", "group", ["ao-dai", "family"], True, "3:4", "tet_family_portrait", "tet_family_portrait", 3, "Dễ", "Ngồi thấp ngang ngực bố mẹ, đặt bé ở trung tâm trước", "2.2–2.8m", "1x hoặc 2x"),
    ("p-tet-group-2", "Hội bạn khoe bao lì xì đỏ", "Không khí vui nhộn, rực rỡ cho nhóm 3–5 người", "group", ["ao-dai", "dynamic"], True, "3:4", "tet_group_lixi", "tet_group_lixi", 3, "Dễ", "Chính diện ngang ngực, cả nhóm cùng giơ bao lì xì về phía cam", "2.5–3.2m", "1x"),
]


def main() -> None:
    OUT_REFS.mkdir(parents=True, exist_ok=True)
    OUT_OUTLINES.mkdir(parents=True, exist_ok=True)
    poses_out = []
    exported_sizes: dict[str, int] = {}
    outline_sizes: dict[str, int] = {}

    for row in SEED_META:
        (pid, title, sub, cat, subs, trending, ratio, stem, outline_preset, count, diff, angle, dist, lens) = row
        src_jpg = SRC_POSES / f"{stem}.jpg"
        out_webp = OUT_REFS / f"{stem}.webp"

        if stem not in exported_sizes:
            if not out_webp.exists():
                img = Image.open(src_jpg).convert("RGB")
                img.thumbnail((720, 960), Image.Resampling.LANCZOS)
                img.save(out_webp, "WEBP", quality=78, method=6)
            exported_sizes[stem] = out_webp.stat().st_size
            print(f"✓ {stem}.webp ({exported_sizes[stem] / 1024:.1f} KB)")

        outline_webp = OUT_OUTLINES / f"{outline_preset}.webp"
        outline_url = None
        total_size = exported_sizes[stem]
        if outline_webp.exists():
            outline_url = f"outlines/{outline_preset}.webp"
            if outline_preset not in outline_sizes:
                outline_sizes[outline_preset] = outline_webp.stat().st_size
                print(f"✓ outlines/{outline_preset}.webp ({outline_sizes[outline_preset] / 1024:.1f} KB)")
            total_size += outline_sizes[outline_preset]

        item = {
            "id": pid,
            "title": title,
            "subtitle": sub,
            "category": cat,
            "subCategories": subs,
            "isTrending": trending,
            "aspectRatio": ratio,
            "referenceUrl": f"references/{stem}.webp",
            "outlinePreset": outline_preset,
            "sizeBytes": total_size,
            "packId": cat,
            "peopleCount": count,
            "difficulty": diff,
            "cameraTips": {"angle": angle, "distance": dist, "lens": lens},
        }
        if outline_url:
            item["outlineUrl"] = outline_url

        poses_out.append(item)

    manifest = {
        "version": 7 if outline_sizes else 6,
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "poses": poses_out,
    }
    manifest_path = OUT_DIR / "catalog.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    total_kb = sum(exported_sizes.values()) / 1024
    outline_kb = sum(outline_sizes.values()) / 1024
    print(
        f"\nExported {len(poses_out)} poses "
        f"({len(exported_sizes)} unique refs {total_kb:.1f} KB, "
        f"{len(outline_sizes)} line-art outlines {outline_kb:.1f} KB, "
        f"v{manifest['version']}) -> {OUT_DIR}"
    )


if __name__ == "__main__":
    main()
