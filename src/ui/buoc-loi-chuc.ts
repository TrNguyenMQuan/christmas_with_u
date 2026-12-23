/** Bước 3: gửi đến, lời chúc, người gửi, kiểu chữ, màu, canh lề. */
import { CANH_LE, KIEU_CHU, MAU_CHU, TOI_DA_DONG, TOI_DA_LOI, type CanhLe, type MaFont } from '../du-lieu/tuy-chon';
import type { UngDung } from '../ung-dung';
import { nhomNut, oMau, tuBang } from './chon';
import { $, datGiaTri } from './dom';

/** Giữ tối đa n dòng; các dòng thừa nối vào dòng cuối */
export function gioiHanDong(chu: string, n: number = TOI_DA_DONG): string {
  const dong = chu.split('\n');
  if (dong.length <= n) return chu;
  return [...dong.slice(0, n - 1), dong.slice(n - 1).filter(Boolean).join(' ')].join('\n');
}

export function ganBuocLoiChuc(app: UngDung): void {
  const o = { to: $<HTMLInputElement>('to'), msg: $<HTMLTextAreaElement>('msg'), from: $<HTMLInputElement>('from') };
  const dem = $('num');
  const luuY = `Tối đa ${TOI_DA_DONG} dòng.`;
  o.msg.maxLength = TOI_DA_LOI;

  const ghiSo = (them = '') => (dem.textContent = `${app.s.msg.length}/${TOI_DA_LOI} ký tự${them ? `. ${them}` : ''}`);

  // Chặn Enter khi đã đủ dòng, nhẹ tay hơn là sửa chữ sau khi gõ
  o.msg.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing && o.msg.value.split('\n').length >= TOI_DA_DONG) {
      e.preventDefault();
      ghiSo(luuY);
    }
  });
  for (const k of ['to', 'msg', 'from'] as const) {
    o[k].addEventListener('input', () => {
      let them = '';
      if (k === 'msg' && gioiHanDong(o.msg.value) !== o.msg.value) {
        o.msg.value = gioiHanDong(o.msg.value);
        them = `${luuY} Các dòng thừa đã được nối lại.`;
      }
      app.s[k] = o[k].value;
      ghiSo(them);
      app.ve();
    });
  }

  const dongBo = [
    nhomNut(
      $('font'),
      Object.keys(KIEU_CHU).map((v) => ({ v, nhan: 'Giáng Sinh', font: v })),
      (v) => v && app.doi(() => (app.s.font = v as MaFont)),
      () => app.s.font,
    ),
    nhomNut($('ink'), oMau(MAU_CHU), (v) => v && app.doi(() => (app.s.ink = v)), () => app.s.ink),
    nhomNut($('al'), tuBang(CANH_LE), (v) => v && app.doi(() => (app.s.al = v as CanhLe)), () => app.s.al),
  ];

  app.khi('dongBo', () => {
    dongBo.forEach((f) => f());
    for (const k of ['to', 'msg', 'from'] as const) datGiaTri(o[k], app.s[k]);
    ghiSo();
  });
}
