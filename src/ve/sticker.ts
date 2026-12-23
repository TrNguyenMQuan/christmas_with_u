/** Hình của từng món trang trí và cách đặt nó lên ảnh hoặc thiệp. */
import { TRANG_TRI, type MaTrangTri } from '../du-lieu/trang-tri';
import type { Mon } from '../state';
import type { BoVe } from './bo-ve';
import { anhGiua, bienDoi, duong, elip, lapTron, mix } from './co-ban';

const BAN_KINH = 60;

const VEC_TO: Partial<Record<MaTrangTri, (c: string) => string>> = {
  flake: (c) => {
    const d = 'M0 0V-42M0-28L-10-38M0-28L10-38M0-15L-8-23M0-15L8-23';
    return lapTron(6, duong(d, 'none', mix(c, -0.16), 7) + duong(d, 'none', c, 4.5));
  },
  heart: (c) =>
    duong('M0 38C-58-2-38-42-14-36Q-4-34 0-22Q4-34 14-36C38-42 58-2 0 38Z', c, mix(c, -0.25), 2) + elip(-20, -16, 6, 9, mix(c, 0.5)),
};

/** Hình vẽ quanh (0,0), bán kính khoảng 48-60 */
export function veHinh(bo: BoVe, t: MaTrangTri, c?: string): string {
  const loai = TRANG_TRI[t];
  const mau = c || loai.mau || '';
  if (loai.kieu === 'vecto') return VEC_TO[t]!(mau);
  if (loai.kieu === 'nhuom') return anhGiua(bo.nhuom(`banh/${t}`, mau), BAN_KINH);
  const duoi = loai.bienThe ? `-${Object.hasOwn(loai.bienThe, mau) ? mau : loai.mau}` : '';
  return anhGiua(bo.anh(`banh/${t}${duoi}`), BAN_KINH);
}

/** `i`: chỉ số để chạm chọn; bỏ trống khi món nằm trong ảnh ghép vào thiệp */
export function veMon(bo: BoVe, o: Mon, i: number | null, chon: boolean): string {
  const nhan = i === null ? '' : ` data-i="${i}"`;
  const vien = chon ? '<circle r="54" fill="none" stroke="#1c4b3b" stroke-width="2.5" stroke-dasharray="6 5"/>' : '';
  return `<g${nhan} transform="${bienDoi(o)}"><circle r="40" fill="transparent"/>${veHinh(bo, o.t, o.c)}${vien}</g>`;
}
