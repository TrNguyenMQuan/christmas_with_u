/**
 * Chữ người dùng nhập luôn được vẽ lên canvas rồi nhúng vào SVG dưới dạng ảnh:
 * ảnh xuất dùng đúng font, và lời chúc không thể chèn mã vào SVG.
 */
import { KIEU_CHU } from '../du-lieu/tuy-chon';
import type { AnhChu, KichThuocChu, YeuCauChu } from './bo-ve';
import { xuongDong } from './xuong-dong';

const DO_NET = 3;
const LE = 6;
const GIAN_DONG = 1.38;
const NHO_TOI_DA = 80;

export function taoVeChu() {
  const nhoAnh = new Map<string, AnhChu>();
  let canvasDo: CanvasRenderingContext2D | null = null;

  const phong = (y: YeuCauChu) => `${KIEU_CHU[y.font]} ${y.co}px "${y.font}",sans-serif`;

  function dan(y: YeuCauChu): KichThuocChu & { dong: string[] } {
    canvasDo ??= document.createElement('canvas').getContext('2d')!;
    canvasDo.font = phong(y);
    const g = canvasDo;
    const dong = xuongDong(y.chu, y.rong - 2 * LE, (s) => g.measureText(s).width);
    return { dong, soDong: dong.length, w: y.rong, h: dong.length * y.co * GIAN_DONG + y.co * 0.3 };
  }

  return {
    do: (y: YeuCauChu): KichThuocChu => dan(y),

    ve(y: YeuCauChu): AnhChu {
      // Font nạp xong thì khóa đổi, ảnh cũ vẽ bằng font dự phòng không bị dùng lại
      const khoa = JSON.stringify([y.chu, y.font, y.co, y.mau, y.rong, y.canh, document.fonts.check(`${KIEU_CHU[y.font]} 20px "${y.font}"`)]);
      const co = nhoAnh.get(khoa);
      if (co) return co;

      const { dong, soDong, w, h } = dan(y);
      const c = document.createElement('canvas');
      c.width = w * DO_NET;
      c.height = h * DO_NET;
      const g = c.getContext('2d')!;
      g.scale(DO_NET, DO_NET);
      g.font = phong(y);
      g.fillStyle = y.mau;
      g.textBaseline = 'middle';
      g.textAlign = y.canh === 'middle' ? 'center' : y.canh === 'end' ? 'right' : 'left';
      const x = y.canh === 'middle' ? w / 2 : y.canh === 'end' ? w - LE : LE;
      dong.forEach((l, i) => g.fillText(l, x, y.co * GIAN_DONG * (i + 0.6)));

      const anh: AnhChu = { u: c.toDataURL(), soDong, w, h };
      c.width = c.height = 0; // trả bộ nhớ canvas ngay (iOS có giới hạn)
      if (nhoAnh.size > NHO_TOI_DA) nhoAnh.clear();
      nhoAnh.set(khoa, anh);
      return anh;
    },

    xoaNho(): void {
      nhoAnh.clear();
    },
  };
}
