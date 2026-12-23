# 5. Kiểm thử và release

## Tự động
`npm run build && npm test && npm run e2e`. Máy không tải được trình duyệt của Playwright thì đặt `CHROMIUM_PATH` trỏ tới Chromium có sẵn.

## Tình trạng khi bàn giao

| Đã kiểm tra | Chưa kiểm tra |
|---|---|
| Prototype: 5 test luồng chính, mỗi test ở 2 cỡ màn hình, trên Chromium với camera giả lập | iPhone, Android, laptop thật |
| Ảnh xuất đúng 1500x2100 | Safari, Edge |
| Ba lỗi L1-L3 tái hiện được | Font thật trên ảnh xuất (môi trường dựng demo chặn Google Fonts) |
| | `vercel.json` trên Vercel thật |

## Thử tay trên máy thật

| Việc | iPhone Safari | Android Chrome | Laptop sẽ dùng |
|---|---|---|---|
| Gõ tên bằng Telex/VNI | | | |
| Cho phép camera, chụp dải 3 ảnh | | | |
| Từ chối camera, dùng ảnh có sẵn (có HEIC trên iPhone) | | | |
| Kéo, chụm hai ngón, cuộn trang không bị kẹt | | | |
| Lưu PNG vào máy, chữ có dấu đúng font | | | |
| Mở link từ Zalo và Messenger | | | |
| Tắt mạng sau khi tải trang, vẫn lưu được | | | |
| Chỗ ánh sáng yếu như quán buổi tối | | | |
| Làm thiệp thứ hai, không còn dữ liệu người trước | | | |

## Deploy lên Vercel
1. Tạo repo GitHub **riêng tư**, đẩy code lên.
2. Trên Vercel, import repo. `vercel.json` đã khai báo framework, lệnh build và thư mục `dist`.
3. Mỗi nhánh có link preview, nhánh chính là production.
4. Hoặc dùng CLI: `npx vercel` cho preview, `npx vercel --prod` cho production.

Không cần biến môi trường. Preview có thể đòi đăng nhập Vercel; link gửi người khác nên là link production, mở thử ở cửa sổ ẩn danh.

## Checklist release
- [ ] Test tự động xanh trên đúng commit sẽ release
- [ ] Bảng thử tay đã điền
- [ ] Tab Network: không request nào ra ngoài tên miền của web
- [ ] Console không lỗi, không cảnh báo CSP
- [ ] Repo và bản build không chứa ảnh, tên hay lời nhắn riêng
- [ ] Mở link production ở cửa sổ ẩn danh, làm trọn một thiệp
- [ ] Đánh dấu phiên bản: `git tag v1.0.0`

**Quay lại bản trước:** trong Vercel, chọn deployment cũ đã chạy tốt rồi đưa lại lên production.

## Trước giờ chơi
- Sạc laptop, có 4G dự phòng, mở sẵn trang và cho phép camera từ trước.
- Chọn chỗ có đèn chiếu vào mặt.
- Mở sẵn bản chạy trên máy (`npm run preview`) phòng khi mạng quán yếu.

## Đường tắt
Prototype là web tĩnh nên deploy tạm được:

```bash
cd prototype && npx vercel --prod
```

Hạn chế: còn lỗi L1-L3, font lấy từ Google Fonts nên cần mạng, thiếu header bảo mật và chưa có hướng dẫn cho trình duyệt trong app chat.
