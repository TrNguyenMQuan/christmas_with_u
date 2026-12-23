# 4. Kế hoạch

Làm theo thứ tự. **M1 đến M4 là bản release đầu.** M5 là phần làm đẹp, bỏ qua vẫn release được.

## M1. Dựng app ngang bằng prototype
- [x] `index.html`, `tsconfig.json` (strict), cấu trúc `src/` theo `02-ky-thuat.md`
- [x] Chuyển từng phần từ prototype, giữ hành vi, hình ảnh và id
- [x] Tải webp từ `public/`, font tự chứa, bỏ `window.claude`
- [x] Unit test: tên có dấu, đ/Đ, emoji, 20 chữ, cùng tên cùng kết quả; xuống dòng chữ; SVG xuất là XML hợp lệ

**Xong khi:** `npm run build` và `npm test` xanh, 5 test luồng chính xanh ở cả hai cỡ màn hình với `npm run e2e`, 4 bước khớp ảnh tham chiếu. Ba test L1-L3 được phép đỏ đến hết M2.

## M2. Sửa lỗi đã biết

| Mã | Lỗi | Tái hiện trên prototype | Hướng sửa |
|---|---|---|---|
| L1 | Hoàn tác đổi bố cục làm mất ảnh | Chụp 4 ảnh, chọn "1 ảnh", bấm Hoàn tác: chỉ còn 1 ảnh | Tính lại `ph` từ `raw` sau khi hoàn tác |
| L2 | Tải lại trang mất hết | Gõ tên, tải lại: về "NOEL" | Lưu nháp IndexedDB |
| L3 | Lời chúc nhiều dòng tràn khỏi thiệp | Nhập 100 dòng ngắn | Tự giảm cỡ chữ theo chiều cao, giới hạn số dòng |

Tái hiện nhanh: `LOI=1 npx playwright test -g "L[123]" --project=laptop`

- [x] Dấu cách và ký hiệu tính vào giới hạn 30 ký tự của ô tên, trong khi hoa giới hạn 20 chữ: báo rõ cho người dùng khi vượt

**Xong khi:** toàn bộ `npm run e2e` xanh, gồm L1-L3.

## M3. Chạy tốt trên máy thật
- [x] Nhận biết trình duyệt trong app chat, hướng dẫn mở ngoài
- [x] Thông báo riêng cho từng lỗi camera
- [x] Tắt camera khi ẩn tab
- [ ] iOS: chia sẻ/lưu ảnh bằng Web Share, kiểm tra ảnh xuất đủ lớp (đã làm nút chia sẻ và vẽ hai lần; chưa thử trên iPhone thật)
- [x] Màn chờ ngắn khi tải hoa, báo lỗi và nút thử lại khi mất mạng
- [ ] Chạy hết ma trận trong `05-kiem-thu-release.md`

**Xong khi:** có ít nhất một iPhone và một máy Android đi hết luồng, ảnh lưu được vào máy.

## M4. Release
- [x] Favicon, tiêu đề, ảnh xem trước link (không chứa người thật)
- [ ] Header trong `vercel.json` hoạt động, không lỗi CSP (đã đúng ở `npm run preview`, chưa thử trên Vercel)
- [ ] Lighthouse mobile: Accessibility và Best Practices từ 95, Performance từ 85
- [ ] Deploy preview, kiểm tra, chủ dự án duyệt, rồi production

**Xong khi:** đi hết checklist release.

## M5. Làm đẹp
- [ ] Vẽ lại bánh và sticker theo nét sáp màu (nếu Q1 chọn vẽ lại)
- [ ] Tuyết rơi nhẹ, âm thanh chụp ảnh có nút tắt
- [ ] Lời nhắn bất ngờ sau khi lưu thiệp (nếu Q2 có)
- [ ] Tên dài trên 12 chữ: tinh chỉnh `GOC`, `CAO` cho đỡ che nhau

## Chờ quyết định
Hỏi chủ dự án trước khi làm. Ngày 23/12/2026 chủ dự án chọn làm M1–M4 trước: giữ bánh 3D, tên mẫu "NOEL", chưa có lời nhắn bất ngờ; Q3–Q5 dùng mặc định.

| Mã | Câu hỏi | Mặc định nếu chưa trả lời |
|---|---|---|
| Q1 | Bánh và sticker giữ 3D hay vẽ lại nét sáp màu? | Giữ 3D cho bản đầu; người thiết kế đề xuất vẽ lại |
| Q2 | Có lời nhắn bất ngờ sau khi lưu không, nội dung gì? | Không có |
| Q3 | Ngày dùng thật là 24 hay 25/12/2026? | Coi như 24/12 |
| Q4 | Tên miền: `*.vercel.app` hay tên riêng? | `*.vercel.app` |
| Q5 | Chữ cái nào cần sửa dáng hoa? | Giữ nguyên |
| Q6 | Tên mẫu ban đầu: "NOEL" hay để trống? | "NOEL" |

## Nếu sát ngày
Ưu tiên theo thứ tự: M1, L1-L3, thử trên đúng laptop và điện thoại sẽ dùng, deploy. Nếu M1 chưa kịp, dùng "Đường tắt" trong `05-kiem-thu-release.md`.
