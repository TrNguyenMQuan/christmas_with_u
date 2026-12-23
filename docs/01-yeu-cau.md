# 1. Yêu cầu

## Mục tiêu
Hai người cùng ngồi chơi, mỗi người tự làm một tấm thiệp mang phong cách của mình rồi tải về máy. Dùng tại quán cà phê trên laptop, hoặc qua link trên điện thoại.

## Trong phạm vi

| Mã | Yêu cầu | Nghiệm thu |
|---|---|---|
| R1 | Gõ tên thành bó hoa, mỗi chữ A-Z một loài | "Thảo" ra 4 nhánh T-H-A-O; "Đỗ" ra D-O; khoảng trắng, số, ký hiệu không ra hoa |
| R2 | Ba cách gõ: bàn phím hoa, bàn phím máy, ô nhập | Cả ba cập nhật cùng một tên; chạy với Telex/VNI |
| R3 | Hoa cố định | Cùng tên luôn cùng bó; thêm chữ mới không làm nhánh cũ đổi chỗ; tối đa 20 nhánh |
| R4 | Nhánh mới có hiệu ứng mọc | Tắt khi máy bật giảm chuyển động |
| R5 | Nơ 6 màu và dòng tên dưới bó hoa, đều tắt được | Hiện đúng ở bước 1, bước 4 và ảnh xuất |
| R6 | Photobooth: 1 ảnh, 4 ảnh, dải 3 ảnh | Đếm 3-2-1, chụp liên tiếp đến đủ, camera tự tắt |
| R7 | Chọn ảnh có sẵn thay cho camera | Từ chối camera vẫn đi hết luồng được |
| R8 | 5 khung, màu khung, 5 màu ảnh, sticker, dòng chữ | Đổi được cả trước và sau khi chụp |
| R9 | Lời chúc: gửi đến, nội dung tối đa 220 ký tự, người gửi | 4 kiểu chữ có đủ dấu tiếng Việt, màu, canh lề |
| R10 | Khung thiệp mặc định theo khung ảnh | Đổi khung ảnh thì khung thiệp đổi theo, trừ khi đã chọn riêng |
| R11 | Kéo, phóng, xoay ảnh, bó hoa, lời chúc, sticker trên thiệp | Chuột, một ngón, hai ngón, bàn phím; 3 bố cục gợi ý; hoàn tác |
| R12 | Lưu PNG 1500x2100 | Ảnh xuất khớp bản xem trước |
| R13 | "Xem như người nhận": chạm phong bì để mở | Chạy được ở cả hai cỡ màn hình |
| R14 | "Làm thiệp cho người tiếp theo" | Xác nhận hai lần chạm, rồi xóa sạch dữ liệu người trước |
| R15 | Chạy tốt trên laptop và điện thoại | Rộng từ 360px, không cuộn ngang |

## Ngoài phạm vi
Tài khoản, lưu trữ trên server, link xem thiệp, mạng xã hội, kéo thả từng bông hoa, giấy gói 3D của bản cũ.

## Phi chức năng

| Mã | Yêu cầu |
|---|---|
| N1 | Không có request nào mang ảnh, tên hay lời chúc ra ngoài |
| N2 | Dữ liệu tải lần đầu dưới 1,5 MB nén; màn đầu dùng được trong 3 giây trên 4G |
| N3 | Sau khi tải xong, mất mạng vẫn làm và lưu được thiệp |
| N4 | Dùng được bằng bàn phím, có nhãn cho trình đọc màn hình, độ tương phản chữ AA |
| N5 | Safari iOS và Chrome Android bản hiện hành, Chrome, Edge, Safari máy tính |
