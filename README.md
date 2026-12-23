# PoseMate — App Gợi Ý Dáng Pose Chụp Ảnh (React Native / Expo)

MVP Phase 1 xây dựng bằng **React Native + Expo SDK 58 + TypeScript + Expo Router**, ưu tiên **test nhanh trên điện thoại thật qua Expo Go** (Option A) và thiết kế tách riêng tầng `CameraEngine` để nâng cấp lên `react-native-vision-camera` dễ dàng ở giai đoạn tối ưu hiệu năng.

## Tính năng chính đã hoàn thiện
- **Danh mục gợi ý 2 tầng** (Dark-first UI, cuộn mượt bằng `@shopify/flash-list` + `expo-image`):
  - Tab chính: `Trending`, `Nữ`, `Nam`, `Cặp đôi`, `Nhóm / GĐ`, `Tất cả`.
  - Chip bối cảnh: `Quán café`, `Tết / Áo dài`, `Chân dung`, `Năng động`, `Biển`, `Đường phố`, `Du lịch`, `Gia đình`.
  - Tìm kiếm tức thì + nút xem trước chế độ khung nét ngay trên thẻ.
- **20 dáng pose mẫu kèm 12 ảnh tham khảo thực tế** + khung nét SVG **2 lớp viền** (viền đen mờ + nét trắng/tím/vàng/xanh) rõ ràng cả ngoài trời nắng lẫn trong nhà.
- **Màn hình Camera Overlay trực tiếp**:
  - Kéo di chuyển (1 ngón), phóng to/thu nhỏ (2 ngón), chạm đúp đặt lại — chạy trên **Native UI Thread** với `react-native-gesture-handler` v3 & `react-native-reanimated` v4.
  - Thanh chỉnh độ mờ (`15%–100%`), đổi 4 màu viền, **Lật ngang (Flip)**, **Khóa khung (Lock)**, Ẩn/Hiện khung nét.
  - Tỉ lệ khung ngắm chuẩn (`3:4`, `1:1`, `2:3`, `9:16`), lưới bố cục 1/3, Flash, Hẹn giờ (`0/3/5/10s`), Zoom (`1x/1.5x/2x`), đảo cam trước/sau.
  - Ảnh mẫu thu nhỏ **Reference PiP** (chạm để phóng to cho người mẫu xem) + **Gợi ý góc chụp ngắn** + **Carousel đổi nhanh dáng pose** ngay trong camera.
- **Màn hình Xem lại & So sánh**:
  - Ảnh chụp sạch hoàn toàn (không dính khung nét), tự động crop đúng tỉ lệ đã chọn.
  - Chế độ **So sánh ảnh mẫu song song**, chia sẻ nhanh, lưu vào album **`PoseMate`** trong thư viện ảnh.
- **Yêu thích & Đã chụp**: Lưu trữ không giới hạn bền vững trên máy bằng `AsyncStorage`.
- **Script Pipeline tự động tách khung nét** (`scripts/pose-pipeline/generate_outline.py`).

## Cách chạy thử trên điện thoại thật (Expo Go)
```bash
cd pose-guide-app
npm install
npx expo start
```
Quét mã QR bằng ứng dụng **Expo Go** trên iOS (Camera) hoặc Android (Expo Go) để trải nghiệm đầy đủ camera và gesture trên máy thật.

## Tự động tạo thêm kho dữ liệu dáng pose
```bash
# Chế độ cơ bản (chỉ cần Pillow):
python3 scripts/pose-pipeline/generate_outline.py \
  --input ./raw_photos --output ./generated_poses

# Chế độ Pro (tách nền người bằng AI + xuất SVG nét mảnh):
pip install rembg opencv-python-headless numpy pillow
python3 scripts/pose-pipeline/generate_outline.py \
  --input ./raw_photos --output ./generated_poses --use-rembg
```

## Lộ trình nâng cấp hiệu năng (Phase 2)
- Đổi nội dung file `src/features/camera/CameraEngine.tsx` sang `react-native-vision-camera` (Expo Dev Build) để hỗ trợ chuyển ống kính vật lý `0.5x / 1x / 2x`, khóa sáng/lấy nét chạm mượt và Frame Processor.
- Đồng bộ kho ảnh pose từ Cloudflare R2 / Firebase Storage để cập nhật dáng theo mùa không cần cập nhật app.
- Thêm tính năng người dùng tự import ảnh để tạo khung dáng ngay trên thiết bị.
