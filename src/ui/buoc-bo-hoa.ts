/** Bước 1: ô tên, bàn phím hoa, nơ, tên dưới bó hoa. */
import { HANG_BAN_PHIM, TOI_DA_NHANH, TOI_DA_TEN } from '../du-lieu/bo-hoa';
import { MAU_NO } from '../du-lieu/tuy-chon';
import { BUOC } from '../cac-buoc';
import type { UngDung } from '../ung-dung';
import { cacChu, chuCoHoa } from '../ve/bo-hoa';
import { nhomNut, oMau } from './chon';
import { $, datGiaTri, nutBam } from './dom';

export function luuYTen(ten: string): string {
  const thua = cacChu(ten).length - TOI_DA_NHANH;
  if (thua > 0) return `Bó hoa tối đa ${TOI_DA_NHANH} nhánh: ${thua} chữ cuối không có hoa (tên dưới bó hoa vẫn đủ).`;
  if (ten.length >= TOI_DA_TEN) return `Ô tên tối đa ${TOI_DA_TEN} ký tự, tính cả dấu cách và ký hiệu.`;
  return '';
}

export function ganBuocBoHoa(app: UngDung): void {
  const o = $<HTMLInputElement>('ten');
  const luuY = $('ten-luu-y');
  const kb = $('kb');
  o.maxLength = TOI_DA_TEN;

  function datTen(t: string): void {
    const ten = t.slice(0, TOI_DA_TEN);
    app.moc = chuCoHoa(ten).length > chuCoHoa(app.s.name).length;
    app.s.name = ten;
    datGiaTri(o, ten);
    luuY.textContent = luuYTen(ten);
    app.ve();
  }

  /** Một phím trên bàn phím hoa hoặc bàn phím máy */
  function go(k: string): void {
    if (k === 'ok') return app.chuyenBuoc(BUOC.chupAnh);
    if (k === 'del') return datTen([...app.s.name].slice(0, -1).join(''));
    const laChu = cacChu(k).length > 0;
    if (laChu && cacChu(app.s.name).length >= TOI_DA_NHANH) {
      luuY.textContent = `Bó hoa đã đủ ${TOI_DA_NHANH} nhánh.`;
      return;
    }
    datTen(app.s.name + (/\p{L}$/u.test(app.s.name) ? k.toLowerCase() : k));
  }

  kb.addEventListener('click', (e) => {
    const b = nutBam(e);
    if (b?.dataset.k) go(b.dataset.k);
  });
  o.addEventListener('input', () => datTen(o.value));

  // Gõ thẳng bằng bàn phím máy khi không đứng trong ô nhập nào
  addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (app.buoc !== BUOC.boHoa || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(t.tagName)) return;
    if (e.key === 'Backspace') {
      e.preventDefault();
      go('del');
    } else if (e.key.length === 1 && (cacChu(e.key).length || (e.key === ' ' && t.tagName !== 'BUTTON'))) {
      e.preventDefault();
      datTen(app.s.name + e.key);
      const phim = kb.querySelector(`[data-k="${cacChu(e.key)[0]}"]`);
      if (phim) {
        phim.classList.add('on');
        setTimeout(() => phim.classList.remove('on'), 160);
      }
    }
  });

  $('clr').addEventListener('click', () => {
    datTen('');
    o.focus();
  });

  const dongBo = [
    nhomNut($('rib'), [{ v: null, nhan: 'Không nơ' }, ...oMau(MAU_NO)], (v) => app.doi(() => (app.s.rib = v)), () => app.s.rib),
    nhomNut(
      $('tag'),
      [{ v: null, nhan: 'Không hiện' }, { v: 'co', nhan: 'Hiện tên dưới bó hoa' }],
      (v) => app.doi(() => (app.s.tag = v ? 'co' : null)),
      () => app.s.tag,
    ),
  ];

  app.khi('dongBo', () => {
    dongBo.forEach((f) => f());
    datGiaTri(o, app.s.name);
    luuY.textContent = luuYTen(app.s.name);
  });

  kb.innerHTML = HANG_BAN_PHIM.map((hang, i) => {
    const phim = [...hang]
      .map(
        (c) =>
          `<button type="button" data-k="${c}" aria-label="Chữ ${c}"><svg viewBox="70 40 260 380" aria-hidden="true"><image href="${app.bo.anh(`hoa/${c}`)}" width="400" height="480"/></svg><b>${c}</b></button>`,
      )
      .join('');
    const cuoi =
      i === HANG_BAN_PHIM.length - 1
        ? '<button type="button" data-k="del" class="wide" aria-label="Xóa chữ cuối">Xóa</button><button type="button" data-k="ok" class="wide ok">OK</button>'
        : '';
    return `<div>${phim}${cuoi}</div>`;
  }).join('');
}
