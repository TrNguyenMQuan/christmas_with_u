/** Kho ảnh hoa và bánh: tải một lần rồi dùng bằng blob URL, nên mất mạng vẫn làm và lưu được thiệp. */
import { CHU_CAI } from './du-lieu/bo-hoa';
import { CAC_MA, TRANG_TRI } from './du-lieu/trang-tri';

export const KHOA_HOA: readonly string[] = [...CHU_CAI, 'no'].map((k) => `hoa/${k}`);

export const KHOA_TRANG_TRI: readonly string[] = CAC_MA.flatMap((k) => {
  const loai = TRANG_TRI[k];
  if (loai.kieu === 'vecto') return [];
  return loai.bienThe ? Object.keys(loai.bienThe).map((v) => `banh/${k}-${v}`) : [`banh/${k}`];
});

/** Ảnh trắng cần nhuộm màu trên canvas */
const CAN_NHUOM = ['hoa/no', 'banh/bow'];

const duongDan = (khoa: string) => `/${khoa}.webp`;

function docDataUrl(b: Blob): Promise<string> {
  // Không dùng fetch(blob:) được: CSP connect-src chỉ cho 'self'
  return new Promise((ok, loi) => {
    const r = new FileReader();
    r.onload = () => ok(r.result as string);
    r.onerror = () => loi(r.error);
    r.readAsDataURL(b);
  });
}

export class KhoAnh {
  private url = new Map<string, string>();
  private blobTheoUrl = new Map<string, Blob>();
  private goc = new Map<string, HTMLImageElement>();
  private daNhuom = new Map<string, string>();

  /** Blob URL nếu đã tải, nếu chưa thì đường dẫn tĩnh để trang vẫn hiện được */
  anh(khoa: string): string {
    return this.url.get(khoa) ?? duongDan(khoa);
  }

  private async taiMot(khoa: string): Promise<void> {
    if (this.url.has(khoa)) return;
    const r = await fetch(duongDan(khoa));
    if (!r.ok) throw new Error(`Không tải được ${khoa}: ${r.status}`);
    const blob = await r.blob();
    const u = URL.createObjectURL(blob);
    if (CAN_NHUOM.includes(khoa)) {
      const m = new Image();
      m.src = u;
      await m.decode();
      this.goc.set(khoa, m);
    }
    this.url.set(khoa, u);
    this.blobTheoUrl.set(u, blob);
  }

  /** Tải nhiều ảnh; mỗi ảnh được thử lại một lần. Ném lỗi nếu còn ảnh thiếu */
  async tai(ds: readonly string[]): Promise<void> {
    await Promise.all(ds.map((k) => this.taiMot(k).catch(() => this.taiMot(k))));
  }

  /** Nhân màu vào ảnh trắng rồi giữ lại vùng trong suốt */
  nhuom(khoa: string, mau: string): string {
    const id = khoa + mau;
    const co = this.daNhuom.get(id);
    if (co) return co;
    const m = this.goc.get(khoa);
    if (!m) return this.anh(khoa);
    const c = document.createElement('canvas');
    c.width = m.width;
    c.height = m.height;
    const g = c.getContext('2d')!;
    g.drawImage(m, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = mau;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(m, 0, 0);
    const u = c.toDataURL('image/png');
    this.daNhuom.set(id, u);
    return u;
  }

  /** SVG nạp dưới dạng ảnh không đọc được tài nguyên ngoài: đổi mọi blob URL thành data URL */
  async nhung(svg: string): Promise<string> {
    const thay = new Map<string, string>();
    for (const u of new Set(svg.match(/blob:[^"]+/g) ?? [])) {
      const blob = this.blobTheoUrl.get(u);
      if (!blob) throw new Error('Thiếu ảnh để nhúng');
      thay.set(u, await docDataUrl(blob));
    }
    if (/href="\//.test(svg)) throw new Error('Còn ảnh chưa tải xong');
    return svg.replace(/blob:[^"]+/g, (u) => thay.get(u)!);
  }
}
