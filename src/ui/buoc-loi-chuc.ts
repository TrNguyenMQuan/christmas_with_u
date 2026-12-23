/** Bước 3: gửi đến, lời chúc, người gửi, kiểu chữ, màu, canh lề. */
import { CANH_LE, KIEU_CHU, MAU_CHU, TOI_DA_LOI, type CanhLe, type MaFont } from '../du-lieu/tuy-chon';
import type { UngDung } from '../ung-dung';
import { nhomNut, oMau, tuBang } from './chon';
import { $, datGiaTri } from './dom';

export function ganBuocLoiChuc(app: UngDung): void {
  const o = { to: $<HTMLInputElement>('to'), msg: $<HTMLTextAreaElement>('msg'), from: $<HTMLInputElement>('from') };
  const dem = $('num');
  o.msg.maxLength = TOI_DA_LOI;

  const ghiSo = () => (dem.textContent = `${app.s.msg.length}/${TOI_DA_LOI} ký tự`);

  for (const k of ['to', 'msg', 'from'] as const) {
    o[k].addEventListener('input', () => {
      app.s[k] = o[k].value;
      ghiSo();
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
