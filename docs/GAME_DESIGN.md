# Phàm Trần Thăng Tiên (Mortal Ascension) — Tài liệu Thiết kế & Quy chuẩn Nguyên tác

Tài liệu này chốt định hướng thiết kế game và quy tắc **100% nguyên tác gốc** (an toàn bản quyền khi phát hành trên Apple App Store).

## 1. Quy tắc Bản quyền & Nguyên tác
Game lấy cảm hứng từ tinh thần dòng tiên hiệp "phàm nhân đi lên bằng kiên nhẫn và cẩn trọng", nhưng **tuyệt đối không sử dụng** tên riêng, tạo hình, vật phẩm đặc trưng, địa danh hay tình tiết sao chép từ bất kỳ tác phẩm có bản quyền nào.

| Hạng mục | Được áp dụng (Mô-típ tiên hiệp chung) | Tránh tuyệt đối | Nguyên tác của game |
|---|---|---|---|
| **Cảnh giới** | Phàm Nhân, Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh, Hóa Thần, Đại Thừa, Phi Thăng | Tên công pháp/combo độc quyền của tác phẩm khác | Thanh Phong Dẫn Khí Quyết, Mộc Linh Tâm Kinh, Tụ Linh Trận Bàn |
| **Nhân vật** | Thiếu niên làng quê, tư chất bình thường, điềm tĩnh, cẩn trọng | Tên riêng, tạo hình 3D, quan hệ sư đồ đoạt xá từ truyện khác | **Diệp Vân Sinh** (16 tuổi, áo trắng ngà nhiều miếng vá, quạt lá cọ, chibi ấm áp) |
| **Kỳ ngộ / Bảo bối** | Vật phẩm kỳ bí giúp nuôi linh thảo / tăng tốc tu luyện; lò đan, phù lục, quạt | Bình nhỏ xanh hứng ánh trăng tạo dịch xanh, 72 thanh kiếm xanh, trùng ăn kim loại | **Hạt Giống Kỳ Lạ** trồng trong chậu đất nhỏ, tưới linh khí & sương sớm để mọc Linh Thảo / Đan Quả |
| **Bối cảnh** | Sơn thôn, rừng trúc, suối đá, phường thị, sơn môn, động phủ, bí cảnh | Tên địa danh riêng của truyện khác | **Thanh Khê Thôn**, **Sương Lam Phường Thị**, **Vân Mộc Tông**, **Cổ Mộc Bí Cảnh** |
| **App Store** | Từ khóa mô tả thể loại: idle cultivation, chibi, tu tiên nhàn rỗi | Nhắc tên tác phẩm/nhân vật có bản quyền trong tên app, mô tả, từ khóa | Toàn bộ text, hình ảnh và cốt truyện tự sáng tác |

## 2. Vòng lặp cốt lõi (Core Loop — v0.2)
1. **Thiền định & Tích linh khí:** Bấm tay để dẫn khí hoặc để game tự tích mỗi giây (hỗ trợ tích offline tối đa 8 giờ).
2. **Nuôi Hạt Giống Kỳ Lạ:** Tưới linh khí hoặc chờ sương sớm để hạt giống lớn lên thành **Thanh Lộ Thảo** (Linh Thảo) rồi thu hoạch.
3. **Luyện đan & Phường thị:**
   - Dùng Linh Thảo luyện **Ngưng Khí Đan** (tăng linh khí tức thì) hoặc **Hộ Mạch Đan** (tăng tỷ lệ đột phá).
   - Bán Linh Thảo dư tại **Sương Lam Phường Thị** lấy **Linh Thạch** để mua công pháp và nâng cấp chậu đất / lò đan.
4. **Đột phá cảnh giới:** Khi đủ linh khí, kích hoạt Đột phá để lên cảnh giới mới và tăng mạnh tốc độ thu nạp linh khí. Từ Trúc Cơ trở đi có tỷ lệ thành công (có thể dùng Hộ Mạch Đan để đạt 100%).
5. **Kỳ ngộ (Chọn hướng cẩn trọng / mạo hiểm):** Sự kiện chữ ngắn xoay quanh Thanh Khê Thôn với 2 lựa chọn mang lại trải nghiệm đúng chất "cẩn trọng mới đi đường dài".

## 3. Lộ trình cảnh giới (v0.2)
| # | Cảnh giới | Linh khí cần | Tốc độ gốc | Tỷ lệ đột phá mặc định |
|---|---|---|---|---|
| 0 | Phàm Nhân | 20 | +1 /s | 100% |
| 1 | Luyện Khí Tầng 1 | 80 | +2 /s | 100% |
| 2 | Luyện Khí Tầng 2 | 260 | +4 /s | 100% |
| 3 | Luyện Khí Tầng 3 | 750 | +8 /s | 95% |
| 4 | Luyện Khí Viên Mãn | 2.000 | +15 /s | 85% |
| 5 | Trúc Cơ Sơ Kỳ | 5.500 | +30 /s | 75% |
| 6 | Trúc Cơ Trung Kỳ | 14.000 | +60 /s | 65% |
| 7 | Kim Đan Sơ Kỳ | Đỉnh v0.2 | +120 /s | — |

## 4. Kiến trúc phát hành song song
- **Bản chơi ngay trên điện thoại (Web Mobile):** thư mục `site/play/` — chạy thẳng trên trình duyệt iOS/Android, lưu tiến trình trên máy (`localStorage`), dùng để kiểm thử cảm giác chơi nhanh mỗi ngày.
- **Bản Godot 4 (iOS App Store / TestFlight):** thư mục `game/` — đồng bộ cùng số liệu cảnh giới, công pháp, hạt giống để build lên TestFlight khi hoàn tất tài khoản Apple Developer.
