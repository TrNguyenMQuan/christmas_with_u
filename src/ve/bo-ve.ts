/**
 * Những gì hàm dựng SVG cần từ bên ngoài. Trên trình duyệt: ảnh từ kho ảnh, chữ vẽ qua canvas.
 * Trong unit test: bản giả.
 */
import type { CanhLe, MaFont } from '../du-lieu/tuy-chon';

export interface YeuCauChu {
  chu: string;
  font: MaFont;
  co: number;
  mau: string;
  rong: number;
  canh: CanhLe;
}

export interface KichThuocChu {
  soDong: number;
  w: number;
  h: number;
}

/** Ảnh chữ: u là data URL */
export interface AnhChu extends KichThuocChu {
  u: string;
}

export interface BoVe {
  anh(khoa: string): string;
  nhuom(khoa: string, mau: string): string;
  chu(y: YeuCauChu): AnhChu;
  doChu(y: YeuCauChu): KichThuocChu;
  /** id mới cho clipPath, không trùng khi SVG xuất hiện nhiều lần */
  ma(): string;
}

/** Vẽ chữ một dòng: thu nhỏ dần cho đến khi vừa, chỉ khi bị tràn */
export function chuMotDong(bo: BoVe, y: YeuCauChu, nhoNhat = 0.6): AnhChu {
  let co = y.co;
  while (bo.doChu({ ...y, co }).soDong > 1 && co - 1 >= y.co * nhoNhat) co -= 1;
  return bo.chu({ ...y, co });
}
