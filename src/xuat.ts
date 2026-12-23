/** Thiệp SVG thành PNG, rồi tải về hoặc chia sẻ. */
import { boCanvas, napAnh } from './anh';
import { ANH_XUAT, THIEP } from './du-lieu/bo-cuc';

export const TEN_TEP = 'thiep-giang-sinh.png';

export const bocSvg = (noiDung: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${THIEP.w} ${THIEP.h}" width="${ANH_XUAT.w}" height="${ANH_XUAT.h}">${noiDung}</svg>`;

const cho = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** `svg` phải là XML hợp lệ và đã nhúng mọi ảnh dưới dạng data: */
export async function taoPng(svg: string): Promise<Blob> {
  const u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const m = await napAnh(u);
    const c = document.createElement('canvas');
    c.width = ANH_XUAT.w;
    c.height = ANH_XUAT.h;
    const g = c.getContext('2d')!;
    // Safari iOS có thể vẽ thiếu ảnh nhúng ở lần đầu: vẽ, đợi, rồi vẽ lại
    g.drawImage(m, 0, 0, c.width, c.height);
    await cho(400);
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(m, 0, 0, c.width, c.height);
    const png = await new Promise<Blob>((ok, loi) => c.toBlob((b) => (b ? ok(b) : loi(new Error('Không tạo được PNG'))), 'image/png'));
    boCanvas(c);
    return png;
  } finally {
    URL.revokeObjectURL(u);
  }
}

export function taiXuong(url: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = TEN_TEP;
  a.click();
}

const tepPng = (b: Blob) => new File([b], TEN_TEP, { type: 'image/png' });

/** Điện thoại: bảng chia sẻ có mục "Lưu ảnh" vào thư viện */
export function chiaSeDuoc(b: Blob): boolean {
  return matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [tepPng(b)] });
}

export async function chiaSe(b: Blob): Promise<void> {
  try {
    await navigator.share({ files: [tepPng(b)] });
  } catch (loi) {
    // Người dùng đóng bảng chia sẻ thì không phải lỗi
    if (!(loi instanceof DOMException && loi.name === 'AbortError')) throw loi;
  }
}
