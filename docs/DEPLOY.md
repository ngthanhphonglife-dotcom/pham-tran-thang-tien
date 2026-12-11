# Triển khai Phàm Trần Thăng Tiên (iOS TestFlight & Trang giới thiệu)

## 1. Kiến trúc 1 bộ code duy nhất
- Mã nguồn game: `src/` + `index.html` + `public/art/` (TypeScript + Vite + PixiJS 8).
- Đóng gói iOS: Capacitor (`ios/App/App.xcworkspace`, Bundle ID `com.phamtran.thangtien`, Team ID `Q3F37WBCVU`, iOS 15+, xoay ngang Landscape).
- App Icon: `assets/icon/app_icon_1024.png` → `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`.
- Splash Screen: `ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732*.png`.

## 2. Tự động build & đẩy lên TestFlight (App Store Connect)
Workflow `.github/workflows/ios-testflight.yml` chạy tự động trên runner `macos-latest` mỗi khi có cập nhật trong game push lên `main`:
1. `npm ci && npm run build:app`
2. `npx cap sync ios`
3. `xcodebuild archive` (`App.xcworkspace`)
4. `xcodebuild -exportArchive` ký tự động và upload thẳng lên App Store Connect / TestFlight bằng 3 secret:
   - `APPSTORE_KEY_ID`
   - `APPSTORE_ISSUER_ID`
   - `APPSTORE_API_KEY_P8`

`Info.plist` đã bật `ITSAppUsesNonExemptEncryption = false` và `UIRequiresFullScreen = true` để bản build sẵn sàng trên TestFlight ngay sau khi Apple xử lý.

## 3. Trang giới thiệu (GitHub Pages)
Thư mục `site/` tự động đồng bộ sang repo public `pham-tran-thang-tien-site` qua `.github/workflows/pages.yml` (dùng secret `SITE_DEPLOY_TOKEN`):
- Trang chủ: https://ngthanhphonglife-dotcom.github.io/pham-tran-thang-tien-site/
- Chính sách Quyền riêng tư (cho App Store Connect): https://ngthanhphonglife-dotcom.github.io/pham-tran-thang-tien-site/privacy.html
