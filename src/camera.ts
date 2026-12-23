/** Mở và đóng camera. Camera phải tắt ngay khi chụp đủ, rời bước hoặc ẩn tab. */

export type HuongCamera = 'user' | 'environment';

export type KetQuaMo = { loai: 'mo' } | { loai: 'bo' } | { loai: 'loi'; thongBao: string };

const KHONG_HO_TRO = 'Trình duyệt này không cho mở camera (cần HTTPS, hoặc mở bằng Safari/Chrome). Hãy chọn ảnh có sẵn.';

export function thongBaoLoiCamera(loi: unknown): string {
  const ten = loi instanceof Error || loi instanceof DOMException ? loi.name : '';
  switch (ten) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Camera đang bị chặn. Hãy cho phép camera cho trang này (biểu tượng ổ khóa cạnh địa chỉ, hoặc Cài đặt của trình duyệt) rồi bấm lại, hoặc chọn ảnh có sẵn.';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'Không tìm thấy camera trên máy này. Hãy chọn ảnh có sẵn.';
    case 'NotReadableError':
    case 'AbortError':
      return 'Camera đang được ứng dụng khác dùng. Tắt ứng dụng đó rồi thử lại, hoặc chọn ảnh có sẵn.';
    default:
      return 'Chưa mở được camera ở đây. Hãy thử lại, hoặc chọn ảnh có sẵn.';
  }
}

export class Camera {
  luong: MediaStream | null = null;
  huong: HuongCamera = 'user';
  /** Tăng mỗi lần mở hoặc đóng, để bỏ kết quả của yêu cầu cũ trả về muộn */
  private lan = 0;

  /** `khiMat` được gọi nếu camera tự ngắt (rút dây, bị app khác giành) */
  constructor(private video: () => HTMLVideoElement, private khiMat: () => void) {}

  dong(): void {
    this.lan++;
    this.dungLuong();
  }

  private dungLuong(): void {
    this.luong?.getTracks().forEach((t) => t.stop());
    this.luong = null;
    this.video().srcObject = null;
  }

  /** `conCan`: sau khi người dùng trả lời hỏi quyền, màn hình này còn cần camera không */
  async mo(conCan: () => boolean): Promise<KetQuaMo> {
    // Đóng trước khi mở: nhiều điện thoại không mở được hai camera cùng lúc
    this.dong();
    const lan = this.lan;
    if (!navigator.mediaDevices?.getUserMedia) return { loai: 'loi', thongBao: KHONG_HO_TRO };
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: this.huong, width: { ideal: 1280 } }, audio: false });
      if (lan !== this.lan || !conCan()) {
        s.getTracks().forEach((t) => t.stop());
        return { loai: 'bo' };
      }
      this.luong = s;
      s.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (this.luong !== s) return;
        this.dong();
        this.khiMat();
      });
      const v = this.video();
      v.srcObject = s;
      v.style.transform = this.huong === 'user' ? 'scaleX(-1)' : 'none';
      await v.play();
      return lan === this.lan ? { loai: 'mo' } : { loai: 'bo' };
    } catch (loi) {
      if (lan !== this.lan) return { loai: 'bo' };
      this.dong();
      return { loai: 'loi', thongBao: thongBaoLoiCamera(loi) };
    }
  }
}
