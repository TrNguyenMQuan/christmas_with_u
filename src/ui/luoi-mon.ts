/** Lưới chọn bánh và sticker, dùng cho cả ảnh (bước 2) và thiệp (bước 4). */
import { MA_CHON_DUOC, TRANG_TRI, type MaTrangTri } from '../du-lieu/trang-tri';
import type { UngDung } from '../ung-dung';
import { veHinh } from '../ve/sticker';
import { nutBam } from './dom';

export function luoiMon(app: UngDung, khung: HTMLElement, khiChon: (k: MaTrangTri) => void): void {
  const ve = () => {
    khung.innerHTML = MA_CHON_DUOC.map(
      (k) => `<button type="button" data-k="${k}"><svg viewBox="-54 -54 108 108" aria-hidden="true">${veHinh(app.bo, k)}</svg>${TRANG_TRI[k].ten}</button>`,
    ).join('');
  };
  app.khi('coHinh', ve);
  khung.addEventListener('click', (e) => {
    const b = nutBam(e);
    if (b?.dataset.k) khiChon(b.dataset.k as MaTrangTri);
  });
}

export const ngauNhien = (a: number, b: number) => a + Math.random() * (b - a);
