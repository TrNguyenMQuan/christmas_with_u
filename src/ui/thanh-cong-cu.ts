/** Thanh công cụ cho món đang chọn (bước 2 và 4). */
import { BUOC } from '../cac-buoc';
import { TRANG_TRI } from '../du-lieu/trang-tri';
import { MAU_STICKER } from '../du-lieu/tuy-chon';
import { lenhCho, TEN_LENH, type Lenh } from '../thao-tac';
import type { UngDung } from '../ung-dung';
import { $, nutBam } from './dom';

const nut = (a: string, ten: string) => `<button type="button" data-a="${a}">${ten}</button>`;

export function ganThanhCongCu(app: UngDung): void {
  const khung = $('tools');
  let dangHien = '';

  function noiDung(): string {
    if (app.buoc !== BUOC.chupAnh && app.buoc !== BUOC.tamThiep) return '';
    const o = app.monDangChon();
    let ra = o ? lenhCho(o).map((l) => nut(l, TEN_LENH[l])).join('') : '';
    if (app.lichSu.coGi) ra += nut('undo', 'Hoàn tác');
    if (o && 't' in o && TRANG_TRI[o.t].mau) {
      const bienThe = TRANG_TRI[o.t].bienThe;
      const ds = bienThe ? Object.entries(bienThe).map(([k, [mau, ten]]) => [k, mau, ten]) : MAU_STICKER.map(([mau, ten]) => [mau, mau, ten]);
      ra += ds
        .map(([k, mau, ten]) => `<button type="button" class="sw" data-c="${k}" style="background:${mau}" aria-label="Màu ${ten}" aria-pressed="${o.c === k}"></button>`)
        .join('');
    }
    return ra;
  }

  app.khi('ve', () => {
    const moi = noiDung();
    if (moi === dangHien) return;
    // Dựng lại thì giữ tiêu điểm bàn phím ở đúng nút cũ
    const cu = khung.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset : null;
    khung.innerHTML = dangHien = moi;
    if (!cu) return;
    const lai = khung.querySelector<HTMLElement>(cu.a ? `[data-a="${cu.a}"]` : `[data-c="${cu.c}"]`);
    // Nút không còn (vừa xóa món): đưa tiêu điểm về sân khấu
    (lai ?? document.getElementById('sv'))?.focus({ preventScroll: true });
  });

  khung.addEventListener('click', (e) => {
    const b = nutBam(e);
    if (!b) return;
    const { a, c } = b.dataset;
    if (a === 'undo') app.hoanTac();
    else if (a) app.lenh(a as Lenh);
    else if (c) app.doiMau(c);
  });
}
