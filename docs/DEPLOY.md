# Triển khai Phàm Trần Thăng Tiên (Vite + PixiJS + Capacitor)

## 1. Kiến trúc 1 bộ code duy nhất
- Mã nguồn game: `src/` + `index.html` + `public/art/` (TypeScript + Vite + PixiJS 8).
- Đóng gói iOS: Capacitor (`ios/App/App.xcodeproj`, bundle ID `com.phamtran.thangtien`, Team ID `Q3F37WBCVU`).
- Lệnh build local: `npm run build` (xuất ra `dist/`).

## 2. Đẩy lên TestFlight (App Store Connect)
Workflow `.github/workflows/ios-testflight.yml` dùng đúng cơ chế `xcodebuild` + App Store Connect API Key (giống `goc-pho-viet`, không cần Fastlane Match).

Cần thêm 3 secret trong **Settings > Secrets and variables > Actions** của repo `pham-tran-thang-tien`:
- `APPSTORE_KEY_ID`
- `APPSTORE_ISSUER_ID`
- `APPSTORE_API_KEY_P8`

Và tạo app trên App Store Connect với Bundle ID `com.phamtran.thangtien`. Sau đó vào tab **Actions → iOS TestFlight → Run workflow**.

## 3. Chơi thử trực tiếp trên điện thoại (Web)
Bản build `dist/` được đồng bộ sang `site/play/` và đẩy lên repo public `pham-tran-thang-tien-site`:
- Chơi ngay: https://ngthanhphonglife-dotcom.github.io/pham-tran-thang-tien-site/play/
