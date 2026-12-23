/** Sân khấu bên trái: SVG xem trước và video camera nằm dưới lỗ của khung. */
import { CAC_BUOC, BUOC } from '../cac-buoc';
import { BO_CUC_ANH } from '../du-lieu/bo-cuc';
import { oTrong } from '../anh';
import { ganTuongTac } from '../tuong-tac';
import type { UngDung } from '../ung-dung';
import { $ } from './dom';

export function ganSanKhau(app: UngDung): void {
  const sv = $<SVGSVGElement>('sv');
  const stage = $('stage');
  const vid = $<HTMLVideoElement>('vid');

  ganTuongTac(app, sv, (s) => ($('noi').textContent = s));

  app.khi('ve', () => {
    const buoc = CAC_BUOC[app.buoc];
    const [w, h] = buoc.khung(app.s);
    sv.setAttribute('viewBox', `0 0 ${w} ${h}`);
    stage.style.setProperty('--ar', `${w}/${h}`);
    stage.style.setProperty('--mw', `min(520px,${(((innerWidth < 760 ? 42 : 78) * w) / h).toFixed(0)}vh)`);
    // Chỉ chặn cuộn trang bằng một ngón ở những bước kéo được
    sv.style.touchAction = app.buoc === BUOC.chupAnh || app.buoc === BUOC.tamThiep ? 'none' : 'auto';

    if (app.chon >= app.danhSach().length) app.chon = -1;
    const trucTiep = !!app.camera.luong;
    sv.innerHTML = buoc.ve(app.s, app.bo, { chon: app.chon, trucTiep, moc: app.moc });
    app.moc = false;

    vid.hidden = !(app.buoc === BUOC.chupAnh && trucTiep);
    if (!vid.hidden) {
      const l = BO_CUC_ANH[app.s.lay];
      const [x, y, a, b] = l.o[Math.max(0, oTrong(app.s))];
      Object.assign(vid.style, { left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%`, width: `${(a / w) * 100}%`, height: `${(b / h) * 100}%` });
    }
  });

  // Chiều cao đổi liên tục khi thanh địa chỉ trên điện thoại co giãn, CSS tự lo phần đó
  let rongCu = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === rongCu) return;
    rongCu = innerWidth;
    app.ve();
  });
}
