/** Tên thành bó hoa: mỗi chữ một nhánh, vị trí chỉ phụ thuộc thứ tự gõ. */
import { CAO, GOC, TOI_DA_NHANH } from '../du-lieu/bo-hoa';
import { FONT_TEN_DUOI_HOA } from '../du-lieu/tuy-chon';
import type { State } from '../state';
import { chuMotDong, type BoVe } from './bo-ve';

/** Mọi chữ cái A-Z trong tên, sau khi bỏ dấu */
export function cacChu(ten: string): string[] {
  return [...ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').toUpperCase()].filter((c) => c >= 'A' && c <= 'Z');
}

/** Những chữ có hoa */
export const chuCoHoa = (ten: string) => cacChu(ten).slice(0, TOI_DA_NHANH);

/**
 * Chỉ các nhánh là thẻ <g> con trực tiếp (test hợp đồng đếm `#sv > g`); nơ và tên là <image>.
 * `moc`: cho nhánh cuối hiệu ứng mọc.
 */
export function veBoHoa(s: State, bo: BoVe, moc = false): string {
  const ds = chuCoHoa(s.name);
  let ra = ds
    .map((k, i) => {
      const goc = GOC[i];
      const cao = CAO[i];
      const lop = moc && i === ds.length - 1 ? ' class="moc"' : '';
      return `<g transform="rotate(${goc} 200 392) translate(200 392) scale(${i % 2 ? -cao : cao} ${cao}) translate(-200 -392)"><g${lop}><image href="${bo.anh(`hoa/${k}`)}" width="400" height="480"/></g></g>`;
    })
    .join('');
  if (s.rib && ds.length) ra += `<image href="${bo.nhuom('hoa/no', s.rib)}" width="400" height="480"/>`;
  const ten = s.name.trim();
  if (s.tag && ten) {
    const m = chuMotDong(bo, { chu: ten, font: FONT_TEN_DUOI_HOA, co: 30, mau: '#f6f0e4', rong: 380, canh: 'middle' });
    ra += `<image href="${m.u}" x="10" y="452" width="${m.w}" height="${m.h}"/>`;
  }
  return ra;
}
