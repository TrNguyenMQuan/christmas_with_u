# 3. Thiết kế

## Màu giao diện

| Tên | Mã | Dùng cho |
|---|---|---|
| Xanh thông | `#1c4b3b` | Nền trang, viền chọn |
| Thông đậm | `#12362a` | Nút bước chưa chọn |
| Trắng | `#ffffff` | Bảng điều khiển |
| Mực | `#22302a` | Chữ chính |
| Đỏ | `#c4243b` | Nút chính |
| Đen hoa | `#0e0a10` | Nền bước 1 và bàn phím hoa |
| Giấy đen | `#141017` | Giấy thiệp mặc định |
| Kem | `#fff3dc` | Chữ thiệp mặc định |

Giấy sáng: bó hoa tự có tấm nền đen bo góc, vì hoa trắng sẽ chìm. Đổi giấy làm chữ khó đọc thì tự đổi màu chữ.

## Chữ
Giao diện: Baloo 2 (tiêu đề), Be Vietnam Pro (nội dung). Trên thiệp: Dancing Script, Patrick Hand, Lora, Pacifico. Cả sáu lấy từ Google Fonts; khi tự chứa, tải bản có bộ ký tự `vietnamese` và kèm file giấy phép của từng font.

Font nằm ở `public/fonts` (woff2, hai bộ chữ `latin` và `vietnamese`), kèm `OFL-*.txt`; cả sáu dùng giấy phép SIL Open Font License 1.1. Tải lại hoặc đổi font: `node tools/tai_font.mjs`.

**Lưu ý:** ảnh trong `anh-tham-chieu/` chụp ở môi trường chặn Google Fonts nên chữ hiện bằng font dự phòng. So bố cục và màu theo ảnh, so kiểu chữ bằng cách mở prototype.

## 26 loài hoa

Phong cách: nét sáp màu, mép hơi sần, màu tươi, trên nền đen. Mỗi chữ là một nhánh 2-3 bông.

| Chữ | Hoa | Chữ | Hoa |
|---|---|---|---|
| A | Cành nụ hồng phấn | N | Hoa vàng nhụy nâu |
| B | Hoa nhỏ xanh dương | O | Chùm nhỏ vàng |
| C | Hoa ba cánh tím | P | Hoa chén hồng đào |
| D | Tulip hồng | Q | Cúc trắng |
| E | Cành nụ vàng cam | R | Cúc xanh dương |
| F | Hoa năm cánh xanh nhạt | S | Tulip đỏ cam |
| G | Hoa dẹt tím nhạt | T | Hoa năm cánh tím |
| H | Cúc hồng san hô | U | Cúc hồng tím |
| I | Oải hương | V | Hoa sao màu đào |
| J | Chùm nhỏ xanh ngọc | W | Hoa cam bốn cánh |
| K | Tulip xanh | X | Tulip tím nhỏ |
| L | Hoa vòm hồng, đỉnh kem | Y | Hoa năm cánh hồng đậm |
| M | Cành nụ xanh nhạt | Z | Hoa dẹt trắng vàng |

Sửa một loài: chỉnh nhánh của chữ đó trong `make()` ở `tools/ve_hoa_sap.py`, chạy `python tools/ve_hoa_sap.py K`. Kết quả ghi vào `public/hoa/K.webp`.

## 5 khung

| Mã | Tên | Nền | Họa tiết | Trang trí góc |
|---|---|---|---|---|
| `roll` | Tiệm cinnamon roll | `#e9b980` | Kem chảy | Cinnamon roll, quế, bánh sao |
| `ginger` | Bánh gừng | `#93502a` | Chấm kem | Bánh gừng, bánh sao, kẹo gậy |
| `pine` | Rừng thông | `#205c43` | Tuyết rơi | Thông, ô rô, quả châu |
| `snow` | Đêm tuyết | `#27477a` | Tuyết rơi | Bông tuyết, quả châu |
| `candy` | Kẹo gậy | `#c4243b` | Sọc chéo | Kẹo gậy, nơ, macaron |

## Quy cách ảnh

| Loại | Kích thước | Ghi chú |
|---|---|---|
| Nhánh hoa | 640x768 webp, nền trong | Tọa độ 400x480, điểm buộc (200, 392), gốc ở y = 448 |
| Nơ `no.webp` | 640x768 webp, trắng | Nhuộm màu bằng phép nhân trên canvas |
| Bánh, sticker | 420x420 webp, nền trong | Bóng đổ đã gắn sẵn: lệch (4, 9), mờ 9px, đậm 34% |

Tên biến thể bánh: `maca-pink`, `donut-choco`, `ball-red`... Danh sách màu nằm trong object `D` của prototype.

## Nguồn tài nguyên
- Hoa sáp màu: tự vẽ bằng `tools/ve_hoa_sap.py`. Ý tưởng "mỗi chữ một loài hoa" và phong cách tham khảo từ một filter TikTok, không dùng hình của filter.
- Bánh, sticker 3D: tự dựng bằng `tools/dung_banh_3d.py`.
- Ảnh xem trước link `og.png`, `favicon.svg`, `apple-touch-icon.png`: tự vẽ từ tài nguyên trên (`tools/tao_anh_xem_truoc.mjs`), không có người thật.
- Font: Baloo 2, Be Vietnam Pro, Dancing Script, Lora, Pacifico, Patrick Hand từ Google Fonts, giấy phép OFL trong `public/fonts`.
- Không dùng tên filter, logo hay hình của bên khác trong sản phẩm.
