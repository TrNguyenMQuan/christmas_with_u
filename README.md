# Thiệp hoa theo tên

Gõ tên, mỗi chữ cái mọc thành một loại hoa. Chụp photobooth, viết lời chúc, tải về một tấm thiệp Giáng Sinh.

Web tĩnh (Vite + TypeScript, không framework, không backend). Ảnh và lời chúc không rời khỏi máy người dùng.

## Chạy trên máy

Cần Node 22.12 trở lên.

```bash
npm install
npm run dev          # http://localhost:5174, sửa code là trang tự cập nhật
```

Bản giống hệt lúc deploy (đã build, có header bảo mật như trên Vercel):

```bash
npm run build && npm run preview     # http://localhost:4173
```

Camera chỉ chạy trên `localhost` hoặc HTTPS.

## Thử trên điện thoại

| Cách | Được gì | Không được |
|---|---|---|
| `npm run dev -- --host`, mở địa chỉ "Network" trên điện thoại cùng Wi-Fi | Giao diện, gõ tên, chọn ảnh, kéo thả, lưu thiệp | Camera (vì là HTTP) |
| Bản preview trên Vercel (HTTPS) | Mọi thứ, gồm camera | |

Tường lửa macOS đang bật thì lần đầu chạy `--host` phải bấm cho phép `node` nhận kết nối đến (System Settings → Network → Firewall).

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy app, cổng 5174 |
| `npm run build` | Kiểm tra kiểu và build vào `dist/` |
| `npm run preview` | Chạy bản đã build, cổng 4173 |
| `npm test` | Unit test |
| `npm run e2e` | Test trình duyệt trên app thật |
| `npm run proto`, `npm run e2e:proto` | Bản demo đã duyệt (cổng 5173) và test của nó |

Test trình duyệt cần Chromium: chạy `npx playwright install chromium` một lần, hoặc dùng Chrome có sẵn:

```bash
CHROMIUM_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run e2e
```

Nếu đang mở `npm run preview` thì tắt trước khi chạy `npm run e2e`, để test không dùng bản build cũ.

## Muốn sửa gì thì sửa ở đâu

| Muốn đổi | Sửa ở |
|---|---|
| Lời chúc mẫu, chữ dưới ảnh, màu, bộ lọc, số dòng tối đa | `src/du-lieu/tuy-chon.ts` |
| Tên mẫu, dáng bó hoa (góc, độ phóng từng nhánh) | `src/du-lieu/bo-hoa.ts` |
| Thêm, đổi khung | `src/du-lieu/khung.ts` |
| Thêm sticker, bánh | Ảnh vào `public/banh/`, khai trong `src/du-lieu/trang-tri.ts` |
| Bố cục ảnh, 3 bố cục gợi ý của thiệp | `src/du-lieu/bo-cuc.ts` |
| Dáng một loài hoa | `tools/ve_hoa_sap.py`, chạy cho riêng chữ đó |
| Câu chữ trên giao diện | `index.html`; tên bước và mẹo ở `src/cac-buoc.ts` |
| Màu sắc, khoảng cách, giao diện điện thoại | `src/styles/main.css` |
| Font | `tools/tai_font.mjs` và `src/du-lieu/tuy-chon.ts` |
| Ảnh xem trước link, biểu tượng | `tools/tao_anh_xem_truoc.mjs`, `public/favicon.svg` |
| Hành vi một bước | `src/ui/buoc-*.ts` |

Cấu trúc đầy đủ: `docs/02-ky-thuat.md`.

Trang tự lưu nháp trên máy, nên **sau khi sửa lời mẫu hay giá trị mặc định, bạn sẽ chưa thấy thay đổi**: bấm "Làm thiệp cho người tiếp theo" (hai lần) ở bước 4, hoặc xóa dữ liệu trang web trong trình duyệt.

## Deploy lên Vercel

Import repo này trên vercel.com, không cần biến môi trường; `vercel.json` đã khai báo đủ.

**Lưu ý:** nhánh `main` là production, chỉ import sau khi app đã được gộp vào `main`. Vừa import là bản trên `main` lên production ngay, nên hãy đi hết checklist trong `docs/05-kiem-thu-release.md` trên link đó trước khi gửi cho người khác. Muốn chỉ có bản preview thì đẩy một nhánh khác `main`.

## Tài liệu

| Đường dẫn | Nội dung |
|---|---|
| `CLAUDE.md` | Quy tắc và chỉ mục, Claude Code tự đọc |
| `docs/` | Yêu cầu, kỹ thuật, thiết kế, kế hoạch, kiểm thử |
| `docs/anh-tham-chieu/` | Ảnh chụp 4 bước của bản demo |
| `prototype/` | Demo đã duyệt, chuẩn để đối chiếu, không sửa |
