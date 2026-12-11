# Phàm Trần Thăng Tiên (Mortal Ascension)

Game **Nhập vai Tu Tiên & Đời Sống Giang Hồ 2D Chibi** (Màn hình Ngang · Góc nhìn Top-down 2.5D · iOS).

Nguyên tác gốc 100%, không dùng tên/nhân vật/chi tiết của tác phẩm có bản quyền khác.

## Kiến trúc kỹ thuật
- **Game:** TypeScript + Vite + PixiJS 8 (`src/`, `public/art/`, `index.html`).
- **Đóng gói iOS:** Capacitor (`ios/App/App.xcworkspace`, Bundle ID `com.phamtran.thangtien`, iOS 15+, Landscape).
- **CI/CD:** GitHub Actions tự build Xcode và đẩy lên **App Store Connect / TestFlight** mỗi lần push lên `main` (`.github/workflows/ios-testflight.yml`).
- **Trang giới thiệu:** thư mục `site/`, tự đồng bộ sang `pham-tran-thang-tien-site` (GitHub Pages).

## Tài liệu
- Thiết kế game & quy chuẩn bản quyền: [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md)
- Phong cách mỹ thuật chibi: [docs/art/STYLE_GUIDE.md](docs/art/STYLE_GUIDE.md)
- Triển khai iOS & trang giới thiệu: [docs/DEPLOY.md](docs/DEPLOY.md)

## Trạng thái hiện tại
- **Phase 0 (Hoàn tất):** App Icon 1024×1024 (Mẫu D), Splash Screen iOS, kiến trúc Vite + PixiJS + Capacitor, GitHub Actions TestFlight xanh.
- **Phase 1 (Hoàn tất khung):** Màn hình Mở đầu + Chọn 4 nhân vật (2 Nam · 2 Nữ) nằm ngang 16:9.
- **Phase 2 (Tiếp theo):** Bản đồ Thanh Khê Thôn Top-down 2.5D + Joystick ảo điều khiển nhân vật.