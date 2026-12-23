# Thiệp hoa theo tên

Gõ tên, mỗi chữ cái mọc thành một loại hoa. Chụp photobooth, viết lời chúc, tải về một tấm thiệp Giáng Sinh.

## Bắt đầu

```bash
npm install
npx playwright install chromium
npm run proto        # http://localhost:5173, bản demo đã duyệt
npm run e2e:proto    # bộ test chuẩn
```

Cần Node 22 trở lên. Camera chỉ chạy trên `localhost` hoặc HTTPS.

## Trong repo có gì

| Đường dẫn | Nội dung |
|---|---|
| `CLAUDE.md` | Quy tắc và chỉ mục, Claude Code tự đọc |
| `docs/` | Yêu cầu, kỹ thuật, thiết kế, kế hoạch, kiểm thử, câu lệnh mẫu |
| `docs/anh-tham-chieu/` | Ảnh chụp 4 bước trên laptop và điện thoại |
| `prototype/` | Demo đã duyệt, dùng để đối chiếu |
| `public/hoa/` | 26 nhánh hoa A-Z và nơ, webp nền trong suốt |
| `public/banh/` | Bánh, sticker, lá trang trí khung |
| `tools/` | Script Python vẽ lại hoa và bánh |
| `tests/e2e/` | Test luồng chính, dùng chung cho demo và app thật |
| `vercel.json` | Cấu hình build và header bảo mật |

## Làm tiếp với Claude Code

Mở thư mục này, chạy `git init`, rồi dùng lần lượt các câu trong `docs/06-cau-lenh-mau.md`.

## Cần gửi link gấp?

Prototype là web tĩnh, chạy được ngay. Cách deploy tạm và các hạn chế nằm ở mục "Đường tắt" trong `docs/05-kiem-thu-release.md`.
