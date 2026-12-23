/** Các lệnh trên thanh công cụ, áp lên một món trong danh sách của nó. */
import { TI_LE_LON_NHAT, TI_LE_NHO_NHAT, TOI_DA_MON } from './du-lieu/trang-tri';
import type { Khoi, Mon } from './state';

export type Lenh = 'big' | 'small' | 'rl' | 'rr' | 'fl' | 'wide' | 'nar' | 'up' | 'dn' | 'dup' | 'del';

export const TEN_LENH: Record<Lenh, string> = {
  big: 'Lớn hơn',
  small: 'Nhỏ hơn',
  rl: 'Xoay trái',
  rr: 'Xoay phải',
  fl: 'Lật',
  up: 'Lên trên',
  dn: 'Xuống dưới',
  dup: 'Nhân đôi',
  del: 'Xóa',
  wide: 'Rộng chữ',
  nar: 'Hẹp chữ',
};

/** Lệnh dùng được cho một món: khối trên thiệp không xóa, lật hay đổi lớp được */
export function lenhCho(o: Mon | Khoi): Lenh[] {
  const ds: Lenh[] = ['big', 'small', 'rl', 'rr'];
  if ('t' in o) ds.push('fl', 'up', 'dn', 'dup', 'del');
  else if (o.k === 'text') ds.push('wide', 'nar');
  return ds;
}

/** Sửa tại chỗ. Trả về chỉ số mới của món đang chọn, -1 nếu đã xóa */
export function apDungLenh<T extends Mon | Khoi>(ds: T[], i: number, lenh: Lenh): number {
  const o = ds[i];
  if (!o) return -1;
  switch (lenh) {
    case 'big':
      o.s = Math.min(TI_LE_LON_NHAT, o.s * 1.12);
      return i;
    case 'small':
      o.s = Math.max(TI_LE_NHO_NHAT, o.s / 1.12);
      return i;
    case 'rl':
      o.r -= 10;
      return i;
    case 'rr':
      o.r += 10;
      return i;
    case 'fl':
      o.f = o.f === 1 ? -1 : 1;
      return i;
    case 'wide':
      if ('w' in o && o.w) o.w = Math.min(500, o.w + 30);
      return i;
    case 'nar':
      if ('w' in o && o.w) o.w = Math.max(160, o.w - 30);
      return i;
    case 'up':
      if (i >= ds.length - 1) return i;
      [ds[i], ds[i + 1]] = [ds[i + 1], ds[i]];
      return i + 1;
    case 'dn':
      if (i <= 0) return i;
      [ds[i], ds[i - 1]] = [ds[i - 1], ds[i]];
      return i - 1;
    case 'dup':
      if (ds.length >= TOI_DA_MON) return i;
      ds.push({ ...o, x: o.x + 18, y: o.y + 18 });
      return ds.length - 1;
    case 'del':
      ds.splice(i, 1);
      return -1;
  }
}
