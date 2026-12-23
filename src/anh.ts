/** Xử lý ảnh chụp: thu nhỏ, cắt theo ô, chỉnh màu. Mọi thứ diễn ra trên máy. */
import { BO_CUC_ANH, type O } from './du-lieu/bo-cuc';
import type { MaBoLoc } from './du-lieu/tuy-chon';
import type { State } from './state';

export const CANH_DAI_TOI_DA = 1280;
const RONG_CAT = 720;

/** Chờ ảnh tải xong. Safari đôi khi từ chối decode() dù ảnh vẫn vẽ được, nên lấy onload làm chuẩn */
export async function napAnh(url: string): Promise<HTMLImageElement> {
  const m = new Image();
  await new Promise((ok, loi) => {
    m.onload = ok;
    m.onerror = () => loi(new Error('Không đọc được ảnh'));
    m.src = url;
  });
  await m.decode().catch(() => {});
  return m;
}

/** iOS giới hạn tổng bộ nhớ canvas và thu hồi chậm: trả ngay khi dùng xong */
export function boCanvas(c: HTMLCanvasElement): void {
  c.width = c.height = 0;
}

/** Thu nhỏ ngay khi nhận ảnh để điện thoại không hết bộ nhớ. `lat`: lật gương (camera trước) */
export function thuNho(nguon: CanvasImageSource, w: number, h: number, lat: boolean): HTMLCanvasElement {
  const k = Math.min(1, CANH_DAI_TOI_DA / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext('2d')!;
  if (lat) {
    g.translate(c.width, 0);
    g.scale(-1, 1);
  }
  g.drawImage(nguon, 0, 0, c.width, c.height);
  return c;
}

/** Chỉnh từng điểm ảnh (ctx.filter không đồng đều giữa trình duyệt) */
export function chinhMau(a: Uint8ClampedArray, m: MaBoLoc): void {
  if (m === 'goc') return;
  for (let i = 0; i < a.length; i += 4) {
    let r = a[i];
    let g = a[i + 1];
    let b = a[i + 2];
    const y = 0.3 * r + 0.59 * g + 0.11 * b;
    if (m === 'bw') r = g = b = y;
    else if (m === 'am') {
      r = r * 1.08 + 8;
      g = g * 1.02 + 4;
      b *= 0.88;
    } else if (m === 'hong') {
      r = r * 1.05 + 12;
      g *= 0.97;
      b = b * 1.02 + 8;
    } else if (m === 'phim') {
      r = r * 0.6 + y * 0.45 + 18;
      g = g * 0.6 + y * 0.38 + 10;
      b = b * 0.55 + y * 0.3 + 8;
    }
    a[i] = r;
    a[i + 1] = g;
    a[i + 2] = b;
  }
}

/** Cắt giữa theo tỉ lệ của ô (giống object-fit: cover của video), rồi chỉnh màu */
function cat(anh: HTMLCanvasElement, [, , a, b]: O, m: MaBoLoc): string {
  const c = document.createElement('canvas');
  c.width = RONG_CAT;
  c.height = Math.round((RONG_CAT * b) / a);
  const k = Math.max(c.width / anh.width, c.height / anh.height);
  const g = c.getContext('2d')!;
  g.drawImage(anh, (c.width - anh.width * k) / 2, (c.height - anh.height * k) / 2, anh.width * k, anh.height * k);
  if (m !== 'goc') {
    const d = g.getImageData(0, 0, c.width, c.height);
    chinhMau(d.data, m);
    g.putImageData(d, 0, 0);
  }
  const u = c.toDataURL('image/jpeg', 0.9);
  boCanvas(c);
  return u;
}

/** Tính lại s.ph từ s.raw theo bố cục và màu ảnh đang chọn */
export function catLaiAnh(s: State): void {
  const o = BO_CUC_ANH[s.lay].o;
  s.ph = s.raw.slice(0, o.length).map((r, i) => cat(r, o[i], s.fil));
}

/** Ô trống đầu tiên, -1 nếu đã đủ ảnh */
export function oTrong(s: State): number {
  return BO_CUC_ANH[s.lay].o.findIndex((_, i) => !s.ph[i]);
}

/** Image áp đúng chiều xoay EXIF và đọc được HEIC trên Safari */
export async function docAnh(url: string): Promise<HTMLCanvasElement> {
  const m = await napAnh(url);
  return thuNho(m, m.naturalWidth, m.naturalHeight, false);
}

/** Đọc tệp ảnh người dùng chọn */
export async function docTepAnh(tep: Blob): Promise<HTMLCanvasElement> {
  const u = URL.createObjectURL(tep);
  try {
    return await docAnh(u);
  } finally {
    URL.revokeObjectURL(u);
  }
}
