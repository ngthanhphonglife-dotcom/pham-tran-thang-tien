# Phàm Trần Thăng Tiên (Mortal Ascension) — Tài liệu Thiết kế & Lộ trình

Tài liệu này chốt định hướng thiết kế **Nhập vai Tu Tiên & Đời Sống Giang Hồ 2D Chibi** (Màn hình Ngang 16:9 · Góc nhìn Top-down 2.5D · iOS) và quy tắc **100% nguyên tác gốc** an toàn bản quyền App Store.

## 1. Quy tắc Bản quyền & Nguyên tác
Game lấy cảm hứng từ tinh thần "phàm nhân đi lên bằng kiên nhẫn, cẩn trọng" và các hoạt động đời sống cổ phong, nhưng **tuyệt đối không dùng** tên riêng, tạo hình, vật phẩm đặc trưng, địa danh hay tình tiết sao chép từ bất kỳ tác phẩm có bản quyền nào.

| Hạng mục | Mô-típ tiên hiệp chung (An toàn) | Tránh tuyệt đối | Nguyên tác của game |
|---|---|---|---|
| **Cảnh giới** | Phàm Nhân, Luyện Khí, Trúc Cơ, Kim Đan, Nguyên Anh, Hóa Thần, Đại Thừa, Phi Thăng | Tên công pháp độc quyền của truyện khác | Thanh Phong Dẫn Khí Quyết, Mộc Linh Tâm Kinh, Tụ Linh Trận Bàn |
| **4 Nhân vật (2 Nam · 2 Nữ)** | Thiếu niên làng quê, thư sinh cầm sư, nữ dược đồng, nữ kiếm hiệp | Tên riêng, tạo hình 3D, quan hệ sư đồ đoạt xá từ truyện khác | **Diệp Vân Sinh** (Nam), **Tô Miên** (Nam), **Lâm Thanh Dao** (Nữ), **Thẩm Thanh Y** (Nữ) |
| **Kỳ ngộ / Bảo bối** | Vật phẩm nuôi linh thảo, quạt, cổ cầm, lò đan, kiếm gỗ, phù lục | Bình xanh hứng ánh trăng, 72 thanh kiếm xanh, trùng ăn kim loại | **Hạt Giống Kỳ Lạ** trồng trong chậu đất nhỏ bên hiên nhà |
| **Bối cảnh** | Sơn thôn, bờ suối, rừng trúc, y quán, trà quán, phường thị, lôi đài | Địa danh riêng của tác phẩm khác | **Thanh Khê Thôn**, **Sương Lam Phường Thị**, **Vân Mộc Tông**, **Cổ Mộc Bí Cảnh** |

## 2. Góc nhìn & Điều khiển
- **Màn hình:** Ngang (Landscape 16:9, khóa xoay ngang trên iOS).
- **Góc nhìn:** **Top-down 2.5D** (nghiêng 3/4 từ trên xuống, mượt 60fps trên PixiJS 8).
- **Điều khiển:** Joystick ảo bên trái để chạy 360° quanh bản đồ; cụm nút bên phải (Tương tác, Thiền định, Khinh công / Chiêu thức).

## 3. Lộ trình từng Phase
- **Phase 0 — Nền tảng & App Icon:** App Icon 1024×1024 (Mẫu D), Splash Screen iOS, khung `Vite + TypeScript + PixiJS 8 + Capacitor` (iOS 15+), CI/CD tự đẩy lên TestFlight.
- **Phase 1 — Mở đầu & Chọn 4 Nhân vật (2 Nam · 2 Nữ):** Title Screen + màn hình chọn nhân vật nằm ngang, chỉ số, thiên phú và nhập Đạo hiệu.
- **Phase 2 — Bản đồ Thanh Khê Thôn Top-down 2.5D & Joystick:** Di chuyển tự do qua 6 khu vực (*Sân nhà, Bờ suối, Y quán, Trà quán, Phường thị, Rừng trúc*), Minimap, nút Tương tác & Khinh công.
- **Phase 3 — Tu luyện, Hạt Giống Kỳ Lạ & Luyện Đan:** Thiền định (hỗ trợ offline 8 giờ), trồng & thu hoạch Thanh Lộ Thảo, luyện đan, đột phá cảnh giới.
- **Phase 4 — Mini-game Đời Sống:** Câu cá ven suối, Chẩn bệnh tại Y quán, Đàn cầm / Đố thơ tại Trà quán.
- **Phase 5 — Tỷ Thí Luận Võ, Kỳ Ngộ & Khu vực mới:** Đấu chiêu Công–Thủ–Phá, kỳ ngộ Cẩn trọng/Mạo hiểm, mở *Vân Mộc Tông*.
- **Phase 6 — Hoàn thiện phát hành App Store & Trang giới thiệu.**
