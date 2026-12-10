# Phong cách đồ họa: chibi ấm áp (Phàm Trần Thăng Tiên: Mortal Ascension)

Phong cách rút ra từ bộ ảnh tham chiếu của người dùng (xem `reference/`).

## Đặc trưng nhận diện
- **Tỉ lệ chibi vừa**: đầu to, thân khoảng 2,5 đầu, tay chân ngắn, bàn tay đơn giản.
- **Nét viền** nâu sẫm đậm và đều (không dùng đen tuyền), góc bo tròn.
- **Tô màu cel-shading mềm**: một lớp đổ bóng nhẹ, một chút highlight, không gradient phức tạp.
- **Màu ấm, hơi bão hòa nhẹ**: da ấm, má hồng, tông đất và tông tự nhiên, tránh màu neon.
- **Khuôn mặt dễ thương**: mắt tròn nâu lớn có điểm sáng, mũi nhỏ, miệng đơn giản, má hồng.
- **Nền trắng trơn**, nhân vật tách rời để cắt sprite.
- **Bố cục sprite sheet**: lưới 4 cột x 3 hàng, cùng một nhân vật, cùng kích thước, đổi **biểu cảm** (mỉm cười, nhắm mắt, cười tươi, nháy mắt) và **động tác** (đứng, chỉ tay, vẫy tay, cầm đồ vật).

## Prompt phong cách chuẩn (dán vào đầu mọi prompt)
```
Chibi game character sprite sheet, warm cozy mobile-game art style.
Slightly-large head, about 2.5 heads tall, short limbs, simple hands.
Clean even dark-brown outlines with rounded corners, soft cel shading with one gentle shadow tone and a small highlight, warm natural color palette, rosy cheeks, large round dark-brown eyes with a small catchlight, tiny nose, simple mouth.
Plain pure white background, no shadows on the ground, no text, no watermark.
Layout: a clean grid of 4 columns x 3 rows, the SAME character in every cell, identical size and proportions, centered with equal spacing.
```

## Nhân vật chính: Diệp Vân Sinh

Thiết kế gốc. Không dùng tên, kiểu tóc, trang phục đặc trưng hay vật phẩm của bất kỳ nhân vật nào trong tác phẩm có bản quyền.

| Thuộc tính | Mô tả |
|---|---|
| Tuổi | Thiếu niên khoảng 16, dáng gầy, khuôn mặt hiền |
| Tóc | Đen, buộc cao một búi nhỏ lệch về phía sau bằng dây vải màu xanh ngọc nhạt, vài sợi mái rủ xuống trán |
| Trang phục | Áo dài tay màu trắng ngà đã **vá nhiều miếng vá màu nâu, xanh**, thắt lưng vải nâu, quần xám nhạt, giày vải mòn |
| Phụ kiện | Cây **quạt lá cọ** nhỏ cầm tay hoặc cài sau lưng |
| Thần thái | Điềm tĩnh, ít nói, cẩn trọng |
| Điểm nhận dạng | Búi tóc buộc dây xanh ngọc, áo trắng ngà vá chằng vá đụp, quạt lá |

### Prompt: bảng nhân vật Diệp Vân Sinh (4x3)
```
[Prompt phong cách chuẩn]

Character: Diệp Vân Sinh, a calm shy 16-year-old village boy cultivator in training. Black hair tied in a small high topknot with a pale jade-green cloth band, a few bangs on the forehead. Long-sleeved ivory-white robe patched with several brown and blue patches, brown cloth belt, light gray trousers, worn cloth shoes, a small palm-leaf fan.
Grid cells (4 columns x 3 rows):
Row 1: neutral standing; standing smiling softly; eyes closed meditating pose standing; looking to the side.
Row 2: talking with open mouth, one hand gesturing; standing relaxed; laughing with eyes squeezed shut; surprised.
Row 3: holding the fan in front; fan tucked behind back, hands behind; waving hello; bowing politely with hands together.
```

## Vật phẩm kỳ ngộ: hạt giống kỳ lạ

Một hạt giống nhỏ phát sáng nhẹ, vỏ có đường vân xoắn như mây. Mỗi giai đoạn lớn lên thể hiện một tầng tu vi.

### Prompt: chuỗi sinh trưởng của hạt giống (4x3)
```
[Prompt phong cách chuẩn, nhưng đây là vật phẩm/cây chứ không phải nhân vật]

Subject: a mysterious spirit seed growth sequence for a cultivation game, same style and outline weight. The seed is small, dark teal with swirling cloud-like patterns on the shell, a faint soft pale-green glow.
Grid cells (4 columns x 3 rows), left to right, top to bottom, 12 growth stages:
1 plain seed on a tiny mound of soil; 2 seed cracking with a glowing line; 3 first tiny sprout with two leaves; 4 small seedling;
5 taller seedling with four leaves; 6 young plant with a tiny bud; 7 plant with a closed glowing bud; 8 bud half open;
9 full bloom of a pale jade flower with faint spirit-light motes; 10 flower with fruit forming; 11 a small spirit tree with glowing fruit; 12 mature spirit tree with golden-green glow and floating light motes.
```

## Quy tắc thống nhất khi tạo thêm asset
1. Luôn dán **prompt phong cách chuẩn** ở đầu.
2. Giữ cùng độ dày nét viền và bảng màu cho mọi nhân vật mới.
3. Mỗi nhân vật có một bảng 4x3 biểu cảm/động tác.
4. Kiểm tra lại: không giống ngoại hình, tên hay vật phẩm của tác phẩm có bản quyền khác.
