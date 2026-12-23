/** Màn chờ lúc tải hoa, nút thử lại khi mất mạng, và lời nhắc khi mở trong app chat. */
import { appChat } from '../trinh-duyet';
import { $ } from './dom';

/** Chạy `tai`; lỗi thì hiện nút thử lại và chờ người dùng bấm. Màn chờ vẫn che cho đến khi gọi anManCho */
export async function choTai(tai: () => Promise<void>): Promise<void> {
  const chu = $('cho-chu');
  const nut = $<HTMLButtonElement>('cho-lai');
  for (;;) {
    try {
      await tai();
      return;
    } catch (e) {
      console.error(e);
      chu.textContent = 'Không tải được hoa. Kiểm tra mạng rồi thử lại.';
      nut.hidden = false;
      await new Promise((ok) => nut.addEventListener('click', ok, { once: true }));
      nut.hidden = true;
      chu.textContent = 'Đang hái hoa…';
    }
  }
}

/** Gọi khi mọi nút và ô nhập đã sẵn sàng, để không có gì người dùng gõ bị ghi đè */
export const anManCho = () => ($('cho').hidden = true);

export function nhacAppChat(): void {
  const ten = appChat(navigator.userAgent);
  if (!ten) return;
  const khung = $('nhac');
  $('nhac-chu').textContent = `Bạn đang mở trong ${ten}, camera và lưu ảnh có thể không chạy. Hãy bấm nút ⋯ rồi chọn "Mở bằng trình duyệt" (Safari hoặc Chrome), hoặc sao chép link và dán vào trình duyệt.`;
  khung.hidden = false;

  const nut = $<HTMLButtonElement>('nhac-chep');
  nut.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      nut.textContent = 'Đã sao chép';
    } catch {
      // Không được phép dùng clipboard: hiện link để người dùng tự chép
      nut.textContent = location.href;
    }
  });
  $('nhac-dong').addEventListener('click', () => (khung.hidden = true));
}
