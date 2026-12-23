# Thiệp hoa theo tên

Web tĩnh làm thiệp Giáng Sinh, 4 bước: gõ tên thành bó hoa, chụp photobooth, viết lời chúc, ghép thiệp và tải PNG. Chạy hoàn toàn trong trình duyệt, không có backend. Giao diện tiếng Việt. Deploy Vercel.

## Trạng thái
- `prototype/` là bản demo đã được duyệt, là **chuẩn về hành vi và hình ảnh**. Không sửa thư mục này.
- App thật ở `index.html` và `src/`: M1, M2 xong; M3, M4 xong phần code. Chưa thử máy thật, chưa deploy. Xem `docs/04-ke-hoach.md`.

## Lệnh
- `npm install`
- `npm run dev` (cổng 5174), `npm run build`, `npm run preview` (cổng 4173)
- `npm test`: unit test
- `npm run e2e`: test trình duyệt trên app. Máy không có Chromium của Playwright thì đặt `CHROMIUM_PATH` trỏ tới Chrome
- `npm run proto`, `npm run e2e:proto`: prototype (cổng 5173)

## Tài liệu, đọc khi cần
- `docs/01-yeu-cau.md`: phạm vi, tiêu chí nghiệm thu (mã R)
- `docs/02-ky-thuat.md`: kiến trúc, dữ liệu, thuật toán, các bẫy
- `docs/03-thiet-ke.md`: màu, chữ, bảng 26 loài hoa, quy cách ảnh
- `docs/04-ke-hoach.md`: mốc việc, lỗi đã biết, việc chờ quyết định
- `docs/05-kiem-thu-release.md`: ma trận kiểm thử, deploy, checklist

## Quy tắc bắt buộc
1. Ảnh chụp và lời chúc không rời khỏi máy người dùng: không gửi mạng, không analytics, không CDN lúc chạy.
2. Xem trước và ảnh xuất dùng **cùng một** hàm dựng SVG. Không viết đường vẽ thứ hai.
3. Chữ người dùng nhập luôn vẽ qua canvas thành ảnh, không nối thẳng vào chuỗi SVG hoặc HTML.
4. Hoa cố định theo tên: cùng tên thì cùng bó. Không thêm random, không thêm kéo thả từng bông.
5. Giữ các `id` mà `tests/e2e` dùng.
6. Tắt camera ngay khi chụp đủ, rời bước hoặc ẩn tab.
7. Không chép hình từ filter TikTok, DigiBouquet hay Flority. Tài nguyên mới phải tự vẽ hoặc có giấy phép ghi trong `docs/03-thiet-ke.md`.
8. Không commit ảnh thật, tên thật hay lời nhắn riêng vào repo.

## Cách làm việc
- Làm từng mốc, mỗi mốc một nhánh và commit nhỏ. Xong mốc thì chạy `npm run build`, `npm test`, `npm run e2e` rồi báo kết quả thật.
- Thay đổi hình ảnh: chụp màn hình 390x844 và 1200x900, so với `docs/anh-tham-chieu/`.
- Mục "Chờ quyết định" trong `docs/04-ke-hoach.md`: hỏi chủ dự án, không tự chọn.
- Hỏi trước khi thêm dependency lúc chạy, deploy production hoặc đổi quy tắc ở trên.
