/** Bước 4: bố cục gợi ý, khung và giấy thiệp, trang trí, xem như người nhận, lưu, làm thiệp mới. */
import { GOI_Y, THIEP, type MaGoiY } from '../du-lieu/bo-cuc';
import { KHUNG, type MaKhung } from '../du-lieu/khung';
import { CHU_TREN_GIAY_SANG, CHU_TREN_GIAY_TOI, MAU_GIAY } from '../du-lieu/tuy-chon';
import { datGoiY, monMoi, phanCanLuu } from '../state';
import type { UngDung } from '../ung-dung';
import { lum } from '../ve/co-ban';
import { veHinh } from '../ve/sticker';
import { veThiep } from '../ve/thiep';
import { bocSvg, chiaSe, chiaSeDuoc, taiXuong, taoPng } from '../xuat';
import { nhomNut, oMau, tuBang } from './chon';
import { $ } from './dom';
import { luoiMon, ngauNhien } from './luoi-mon';

const LAM_MOI = 'Làm thiệp cho người tiếp theo';

/** `sanSang`: chờ tải xong mọi ảnh và font trước khi xuất */
export function ganBuocTamThiep(app: UngDung, sanSang: () => Promise<unknown>): void {
  const nutLuu = $<HTMLButtonElement>('save');
  const nutChiaSe = $<HTMLButtonElement>('share');
  const nutMoi = $<HTMLButtonElement>('again');
  const ra = $<HTMLImageElement>('out');
  const noi = $('say');
  const bi = $<HTMLButtonElement>('env');

  /** Ảnh đã tạo và dấu vết của thiệp lúc tạo, để bỏ ảnh cũ khi thiệp đổi */
  let daTao: { png: Blob; url: string; dau: string } | null = null;
  const dauVet = () => `${app.phienBanAnh}|${JSON.stringify(phanCanLuu(app.s))}`;

  function boAnhCu(): void {
    if (daTao) URL.revokeObjectURL(daTao.url);
    daTao = null;
    ra.hidden = true;
    ra.removeAttribute('src');
    nutChiaSe.hidden = true;
    noi.textContent = '';
  }

  async function luu(): Promise<void> {
    nutLuu.disabled = true;
    boAnhCu();
    noi.textContent = 'Đang tạo ảnh…';
    try {
      await sanSang();
      const dau = dauVet();
      const png = await taoPng(bocSvg(await app.kho.nhung(veThiep(app.s, app.bo))));
      // Người dùng đã sửa hoặc xóa thiệp trong lúc tạo ảnh
      if (dau !== dauVet()) {
        noi.textContent = '';
        return;
      }
      daTao = { png, url: URL.createObjectURL(png), dau };
      ra.src = daTao.url;
      ra.hidden = false;
      noi.textContent = 'Ảnh thiệp ở bên dưới. Trên điện thoại, nhấn giữ ảnh để lưu.';
      nutChiaSe.hidden = !chiaSeDuoc(png);
      taiXuong(daTao.url);
    } catch (e) {
      console.error(e);
      noi.textContent = 'Chưa tạo được ảnh, hãy thử lại.';
    } finally {
      nutLuu.disabled = false;
    }
  }

  nutLuu.addEventListener('click', luu);
  nutChiaSe.addEventListener('click', () => {
    if (daTao) chiaSe(daTao.png).catch(() => (noi.textContent = 'Không mở được bảng chia sẻ, hãy nhấn giữ ảnh để lưu.'));
  });

  $('view').addEventListener('click', () => {
    app.chon = -1;
    app.ve();
    const { w, h } = THIEP;
    bi.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" aria-hidden="true"><rect width="600" height="840" fill="#8f1f31"/><path d="M0 840L300 430L600 840Z" fill="#a9283d"/><path d="M0 0L300 480L600 0Z" fill="#b93249"/><g transform="translate(300 470) scale(1.5)">${veHinh(app.bo, 'roll')}</g><g transform="translate(300 640)"><rect x="-130" y="-30" width="260" height="60" rx="30" fill="#fff"/><text text-anchor="middle" y="9" font-size="26" font-weight="600" fill="#8f1f31">Chạm để mở thiệp</text></g></svg>`;
    bi.className = '';
    bi.hidden = false;
    bi.focus({ preventScroll: true });
    $('stage').scrollIntoView({ block: 'nearest' });
  });
  bi.addEventListener('click', () => {
    bi.className = 'go';
    setTimeout(() => (bi.hidden = true), 950);
  });

  let chac: ReturnType<typeof setTimeout> | undefined;
  const thoiChac = () => {
    clearTimeout(chac);
    chac = undefined;
    nutMoi.textContent = LAM_MOI;
  };
  nutMoi.addEventListener('click', () => {
    if (chac === undefined) {
      nutMoi.textContent = 'Chạm lần nữa để làm mới, thiệp này sẽ mất';
      chac = setTimeout(thoiChac, 4000);
      return;
    }
    thoiChac();
    app.lamMoi();
  });

  const dongBo = [
    nhomNut($('cth'), [{ v: null, nhan: 'Theo khung ảnh' }, ...tuBang(KHUNG)], (v) => app.doi(() => (app.s.cth = v as MaKhung | null)), () => app.s.cth),
    nhomNut(
      $('cp'),
      oMau(MAU_GIAY),
      (v) =>
        v &&
        app.doi(() => {
          app.s.cp = v;
          // Giấy mới làm chữ khó đọc thì tự đổi màu chữ
          if (Math.abs(lum(v) - lum(app.s.ink)) < 100) app.s.ink = lum(v) > 90 ? CHU_TREN_GIAY_SANG : CHU_TREN_GIAY_TOI;
        }),
      () => app.s.cp,
    ),
  ];
  nhomNut($('pre'), tuBang(GOI_Y), (v) => {
    if (!v) return;
    app.chon = -1;
    app.doi(() => datGoiY(app.s, v as MaGoiY));
  });

  luoiMon(app, $('gC'), (k) => app.themMon(monMoi(k, ngauNhien(120, 480), ngauNhien(120, 720), 0.8)));

  app.khi('dongBo', () => dongBo.forEach((f) => f()));
  app.khi('ve', () => {
    if (daTao && daTao.dau !== dauVet()) boAnhCu();
  });
  app.khi('lamMoi', () => {
    boAnhCu();
    thoiChac();
  });
}
