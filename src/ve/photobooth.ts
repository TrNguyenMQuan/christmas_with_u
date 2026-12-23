/** Ảnh photobooth: ảnh chụp + khung + dòng chữ + sticker. */
import { BO_CUC_ANH, type O } from '../du-lieu/bo-cuc';
import { KHUNG } from '../du-lieu/khung';
import type { State } from '../state';
import { chuMotDong, type BoVe } from './bo-ve';
import { lum } from './co-ban';
import { veKhung } from './khung';
import { veMon } from './sticker';

/** Người mẫu vẽ sẵn trong ô chưa có ảnh */
function nguoiMau([x, y, w, h]: O): string {
  const u = w / 328;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f4dfe0"/><g transform="translate(${x + w / 2} ${y + h}) scale(${u})"><path d="M-105 0Q-105-105 0-105T105 0Z" fill="#d98a98"/><path d="M-62-110Q-78-250 0-250T62-110Z" fill="#6d3b2e"/><circle cy="-165" r="52" fill="#f3c6ab"/><path d="M-53-172Q-45-232 0-232T53-172Q0-205-53-172Z" fill="#6d3b2e"/><path d="M-16-146q16 15 32 0" fill="none" stroke="#8a3d3d" stroke-width="5" stroke-linecap="round"/><circle cx="-19" cy="-168" r="5" fill="#3a2420"/><circle cx="19" cy="-168" r="5" fill="#3a2420"/></g>`;
}

export interface TuyChonAnh {
  /** Sticker đang chọn */
  chon?: number;
  /** Camera đang mở: để trống các ô chưa chụp cho video lộ ra phía sau */
  trucTiep?: boolean;
  /** false khi ảnh nằm trong thiệp: sticker không chọn riêng được */
  chamDuoc?: boolean;
}

/** Ảnh và dòng chữ là <image> con trực tiếp (test hợp đồng đếm `#sv > image`) */
export function vePhotobooth(s: State, bo: BoVe, { chon = -1, trucTiep = false, chamDuoc = true }: TuyChonAnh = {}): string {
  const l = BO_CUC_ANH[s.lay];
  const khung = veKhung(bo, l.w, l.h, s.th, s.bg, l.o);
  let anh = '';
  l.o.forEach((o, i) => {
    const [x, y, w, h] = o;
    if (s.ph[i]) anh += `<image href="${s.ph[i]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
    else if (!trucTiep) anh += nguoiMau(o);
  });

  let chu = '';
  if (s.cap.trim()) {
    // Khung sọc: đặt chữ lên nhãn trắng cho dễ đọc
    const coNhan = KHUNG[s.th].hoaTiet === 'strp';
    const mau = coNhan ? '#8f1f31' : lum(khung.mau) > 150 ? '#5c2d10' : '#ffffff';
    const cuoi = l.o[l.o.length - 1];
    const day = cuoi[1] + cuoi[3];
    const m = chuMotDong(bo, { chu: s.cap, font: s.font, co: l.coChu, mau, rong: l.w - 60, canh: 'middle' });
    const y = (day + l.h) / 2 - m.h / 2;
    const nhan = coNhan ? `<rect x="55" y="${y}" width="${l.w - 110}" height="${m.h}" rx="${m.h / 2}" fill="#fff"/>` : '';
    chu = `${nhan}<image href="${m.u}" x="30" y="${y}" width="${m.w}" height="${m.h}"/>`;
  }

  const sticker = s.ps.map((o, i) => veMon(bo, o, chamDuoc ? i : null, chamDuoc && i === chon)).join('');
  return anh + khung.nen + chu + khung.trangTri + sticker;
}
