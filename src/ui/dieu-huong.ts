/** Thanh 4 bước và nút Quay lại / Tiếp tục. */
import { CAC_BUOC } from '../cac-buoc';
import type { UngDung } from '../ung-dung';
import { $, nutBam } from './dom';

export function ganDieuHuong(app: UngDung): void {
  const tabs = $('tabs');
  const back = $('back');
  const next = $('next');

  tabs.innerHTML = CAC_BUOC.map((b, i) => `<button type="button" data-n="${i}">${b.ten}</button>`).join('');
  tabs.addEventListener('click', (e) => {
    const b = nutBam(e);
    if (b) app.chuyenBuoc(Number(b.dataset.n));
  });
  back.addEventListener('click', () => app.chuyenBuoc(app.buoc - 1));
  next.addEventListener('click', () => app.chuyenBuoc(app.buoc + 1));

  app.khi('doiBuoc', () => {
    const n = app.buoc;
    CAC_BUOC.forEach((_, i) => {
      $('s' + i).hidden = i !== n;
      tabs.children[i].setAttribute('aria-pressed', String(i === n));
    });
    $('tip').textContent = CAC_BUOC[n].meo;
    back.style.visibility = n ? 'visible' : 'hidden';
    next.hidden = n === CAC_BUOC.length - 1;
    $('env').hidden = true;
    $('stage').classList.toggle('dem', n === 0);
    if (innerWidth < 760) scrollTo(0, 0);
  });
}
