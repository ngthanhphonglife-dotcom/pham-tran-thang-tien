# Triển khai

- **Trang giới thiệu**: thư mục `site/`, đồng bộ sang repo public riêng (xem cuối file).
- **iOS**: workflow `ios-testflight.yml` build Godot -> Xcode -> TestFlight bằng fastlane trên runner macOS.

## Việc cần chủ dự án làm một lần
1. Tài khoản Apple Developer; tạo app với bundle id `com.phamtran.thangtien` trên App Store Connect.
2. Tạo App Store Connect API key (.p8). Lưu vào GitHub Secrets: `APP_STORE_KEY_ID`, `APP_STORE_ISSUER_ID`, `APP_STORE_KEY_P8`.
3. Chuẩn bị repo certificates riêng cho fastlane match; lưu `MATCH_GIT_URL`, `MATCH_PASSWORD`, `MATCH_GIT_BASIC_AUTHORIZATION`.
4. Trong Godot, tạo `game/export_presets.cfg` cho iOS (Team ID, bundle id) rồi commit.

Lưu ý: pipeline iOS chưa được chạy thử, cần chỉnh lại khi có tài khoản Apple.

## Trang giới thiệu (repo public riêng)
Trang chạy tại https://ngthanhphonglife-dotcom.github.io/pham-tran-thang-tien-site/ (repo `pham-tran-thang-tien-site`).
Workflow `pages.yml` đồng bộ `site/` sang repo đó. Cần secret `SITE_DEPLOY_TOKEN` trong repo private: fine-grained PAT, chỉ cấp cho repo `pham-tran-thang-tien-site`, quyền Contents: Read and write.
