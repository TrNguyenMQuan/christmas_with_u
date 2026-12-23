# 6. Câu lệnh mẫu cho Claude Code

Dùng lần lượt, mỗi mốc một phiên mới để ngữ cảnh gọn.

**Mở đầu**
> Đọc CLAUDE.md và docs/. Chạy prototype và `npm run e2e:proto`. Tóm tắt bạn hiểu gì, có điểm nào trong tài liệu mâu thuẫn với prototype không, rồi hỏi tôi các mục Q1-Q6. Chưa viết code.

**M1**
> Làm M1 trong docs/04-ke-hoach.md. Lên kế hoạch chuyển từng module trước, chờ tôi duyệt. Giữ nguyên hành vi và hình ảnh của prototype. Xong thì chạy build, unit test, e2e và gửi ảnh chụp 4 bước ở hai cỡ màn hình để so với docs/anh-tham-chieu.

**M2**
> Sửa L1, L2, L3. Với mỗi lỗi, cho tôi thấy test đỏ trước, sửa nguyên nhân gốc, rồi test xanh.

**M3**
> Làm M3. Cho tôi cách mở bản dev trên điện thoại qua HTTPS để thử camera, và danh sách việc tôi cần thử tay.

**Sửa một loài hoa**
> Chữ K: cánh to hơn và nhạt màu hơn một chút. Sửa trong tools/ve_hoa_sap.py, chỉ vẽ lại chữ K, cho tôi xem trước và sau trên nền đen.

**Rà trước release**
> Rà toàn bộ thay đổi như người review khó tính: riêng tư, lỗi camera, rò bộ nhớ, SVG không hợp lệ, trợ năng. Liệt kê theo mức nghiêm trọng, sửa mục nghiêm trọng, rồi đi từng dòng checklist trong docs/05-kiem-thu-release.md và ghi rõ mục nào chưa kiểm tra được.

**Deploy**
> Deploy bản preview và gửi tôi link. Chỉ đưa lên production sau khi tôi trả lời "duyệt release".
