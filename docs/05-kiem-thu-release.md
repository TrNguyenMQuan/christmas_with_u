# 5. Kiểm thử và release

## Tự động
`npm run build && npm test && npm run e2e`. Máy không tải được trình duyệt của Playwright thì đặt `CHROMIUM_PATH` trỏ tới Chromium có sẵn.

## Tình trạng ngày 23/12/2026

| Đã kiểm tra (Chrome trên macOS, camera giả lập) | Chưa kiểm tra |
|---|---|
| `npm run build`, unit test, test trình duyệt ở cỡ laptop và Pixel 7 giả lập | iPhone, Android, laptop sẽ dùng với camera thật |
| SVG cả 4 bước khớp prototype | Safari, Edge, Firefox |
| Ảnh xuất 1500x2100, đủ lớp, 4 font đúng dấu tiếng Việt | Lưu ảnh và chia sẻ trên iOS |
| Không request ra ngoài, không lỗi CSP với header của `vercel.json` ở bản preview trên máy | `vercel.json` trên Vercel thật |
| Mất mạng sau khi tải xong vẫn lưu được | Gõ Telex/VNI bằng bộ gõ thật |
| Lần tải đầu khoảng 950 KB | Lighthouse |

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
1. Repo: github.com/TrNguyenMQuan/christmas_with_u, đang công khai (chủ dự án chọn ngày 23/12/2026). Vì vậy tuyệt đối không commit ảnh, tên hay lời nhắn thật.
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
