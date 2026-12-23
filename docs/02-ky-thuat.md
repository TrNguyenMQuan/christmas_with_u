# 2. Thiết kế kỹ thuật

## Lựa chọn
**Vite + TypeScript, không framework.** Phần lõi là các hàm dựng chuỗi SVG, trạng thái là một object. Chuyển sang React lúc này tăng rủi ro mà không thêm giá trị cho người dùng. Không có dependency lúc chạy.

## Cấu trúc đề xuất

```
index.html
src/
  main.ts              khởi động, tải tài nguyên
  state.ts             kiểu State, mặc định, hoàn tác, lưu nháp
  assets.ts            tải webp, blob URL, base64 cho lúc xuất, nhuộm màu
  ve/chu.ts            vẽ chữ qua canvas
  ve/bo-hoa.ts         tên -> nhánh hoa
  ve/khung.ts          5 khung
  ve/photobooth.ts     ảnh + khung + sticker
  ve/thiep.ts          ghép thiệp
  tuong-tac.ts         kéo, chụm hai ngón, bàn phím
  camera.ts            mở, chụp, cắt, màu ảnh, tắt
  xuat.ts              SVG -> PNG, tải hoặc chia sẻ
  ui/                  4 bước, bàn phím hoa, thanh công cụ
  styles.css
tests/unit/
```

Các file trong `src/ve/` là hàm thuần: nhận state, trả chuỗi SVG, không đụng DOM của trang.

## Trạng thái
Tên trường giữ như prototype để dễ đối chiếu.

| Trường | Ý nghĩa |
|---|---|
| `name`, `rib`, `tag` | Tên gốc có dấu, màu nơ hoặc null, có hiện tên không |
| `lay` | `one`, `four`, `strip` |
| `raw[]` | Canvas ảnh gốc, cạnh dài tối đa 1280, đã lật gương nếu camera trước |
| `ph[]` | Ảnh đã cắt và chỉnh màu, **suy ra từ `raw` + `lay` + `fil`** |
| `fil`, `th`, `bg`, `cap`, `ps[]` | Màu ảnh, khung, màu khung, dòng chữ, sticker trên ảnh |
| `to`, `msg`, `from`, `font`, `ink`, `al` | Lời chúc và kiểu chữ |
| `cth`, `cp` | Khung thiệp riêng (null = theo ảnh), màu giấy |
| `bl[3]`, `pr` | Vị trí ảnh, bó hoa, lời chúc; bố cục gợi ý đang dùng |
| `cs[]` | Sticker trên thiệp |

Một món kéo được: `{t, x, y, s, r, c, f}` = loại, tâm, tỉ lệ (0,3 đến 2,2), góc độ, màu, lật (1 hoặc -1). Tối đa 40 món mỗi danh sách.

Hệ tọa độ: bó hoa 400x500, ảnh đơn và 4 ảnh 400x480, dải 270x720, thiệp 600x840.

## Tên thành bó hoa
1. `normalize('NFD')`, bỏ dấu U+0300-036F, đổi đ/Đ thành D, viết hoa, giữ A-Z, lấy 20 chữ đầu.
2. Nhánh thứ `i` dùng `public/hoa/{chữ}.webp`, xoay `GOC[i]` độ và phóng `CAO[i]` quanh điểm buộc (200, 392). `i` lẻ thì lật ngang.
3. Vẽ theo thứ tự gõ, nơ vẽ sau cùng, tên ở y = 452.

```ts
const GOC = [0,-15,15,-25,25,-7,8,-20,20,-11,12,-28,28,-3,4,-17,18,-23,23,0];
const CAO = [1.1,.9,.98,.8,.86,1.02,.78,.92,1.08,.84,.74,.8,.76,.94,.72,1.04,.82,.9,.78,.7];
```

Hai bảng này quyết định dáng bó hoa đã duyệt. Vị trí chỉ phụ thuộc thứ tự chữ, nên thêm chữ không làm xô nhánh cũ.

## Vẽ chữ
Chữ được vẽ lên canvas ở 3x, thành PNG rồi nhúng vào SVG bằng `<image>`. Lý do: SVG nạp dưới dạng ảnh không dùng được webfont của trang. Cách này cũng chặn chèn mã từ lời chúc. Phải chờ `document.fonts.load(font, mẫu có dấu)` rồi vẽ lại và xóa cache.

## Xuất ảnh
1. Dựng thiệp ở trạng thái không chọn món nào.
2. Đổi mọi `blob:` URL thành `data:`, vì ảnh SVG không tải được tài nguyên ngoài.
3. Tạo Blob SVG, nạp vào `Image`, `decode()`, vẽ lên canvas 1500x2100, `toBlob('image/png')`.
4. Tải bằng `<a download>`. Trên điện thoại ưu tiên `navigator.share({files})` nếu `canShare` cho phép. Luôn hiện ảnh trên trang để nhấn giữ lưu.

SVG phải là XML hợp lệ: thuộc tính luôn có giá trị, thẻ luôn đóng. Trình duyệt hiển thị trên trang vẫn bỏ qua lỗi này nhưng bước xuất sẽ hỏng.

## Camera
- Chỉ gọi `getUserMedia` từ thao tác chạm, `facingMode` là `user` hoặc `environment`.
- `<video>` cần `playsinline muted`. Camera trước hiển thị và lưu đều lật gương.
- Phân biệt lỗi: `NotAllowedError` (bị chặn), `NotFoundError` (không có camera), `NotReadableError` (app khác đang dùng). Mỗi lỗi một câu hướng dẫn, luôn kèm nút chọn ảnh.
- Tắt track khi đủ ảnh, đổi bước, `visibilitychange` sang ẩn.

## Lưu nháp
IndexedDB, lưu trễ 500ms: state và `raw` dạng JPEG blob. Chỉ nằm trên máy. "Làm thiệp cho người tiếp theo" phải xóa nháp. Có số phiên bản; nháp không đọc được thì bỏ qua.

## Bẫy cần nhớ

| Bẫy | Cách xử lý |
|---|---|
| Trình duyệt trong Zalo, Messenger, TikTok có thể chặn camera và tải file | Phát hiện, hiện hướng dẫn mở bằng Safari/Chrome và nút sao chép link |
| Safari iOS có thể vẽ thiếu ảnh nhúng ở lần nạp SVG đầu | Kiểm tra trên máy thật; nếu gặp, nạp và vẽ lại lần hai, hoặc ghép từng lớp trực tiếp trên canvas |
| `ctx.filter` không đồng đều giữa trình duyệt | Chỉnh màu từng điểm ảnh như prototype |
| `clipPath` trùng id khi SVG xuất hiện nhiều lần | Dùng bộ đếm sinh id |
| Bộ gõ tiếng Việt gửi Backspace và ký tự ghép | Ô nhập là nguồn chính; test Telex và VNI thật |
| Ảnh lớn làm điện thoại hết bộ nhớ | Thu nhỏ ngay khi nhận, giải phóng object URL |

## Khác prototype
Prototype nhúng ảnh bằng base64 trong `chu.js`, `banh.js` và có đoạn `window.claude` cho môi trường demo. App thật tải file webp từ `public/`, tự chứa font và bỏ toàn bộ phần `window.claude`.
