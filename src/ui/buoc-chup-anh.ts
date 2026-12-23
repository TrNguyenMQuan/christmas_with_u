/** Bước 2: camera, chọn ảnh có sẵn, bố cục, khung, màu, sticker, dòng chữ. */
import { BUOC } from '../cac-buoc';
import { docTepAnh, oTrong, thuNho, catLaiAnh } from '../anh';
import { BO_CUC_ANH, type MaBoCuc } from '../du-lieu/bo-cuc';
import { KHUNG, type MaKhung } from '../du-lieu/khung';
import { BO_LOC, MAU_NEN_KHUNG, type MaBoLoc } from '../du-lieu/tuy-chon';
import { datGoiY, monMoi } from '../state';
import type { UngDung } from '../ung-dung';
import { nhomNut, oMau, tuBang } from './chon';
import { $, datGiaTri } from './dom';
import { luoiMon, ngauNhien } from './luoi-mon';

const cho = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function ganBuocChupAnh(app: UngDung): void {
  const nutCam = $<HTMLButtonElement>('cam');
  const nutChup = $<HTMLButtonElement>('shot');
  const nutDoi = $<HTMLButtonElement>('flip');
  const tep = $<HTMLInputElement>('file');
  const vid = $<HTMLVideoElement>('vid');
  const dem = $('cnt');
  const loi = $('err');
  const chu = $<HTMLInputElement>('cap');
  /** Số của lượt chụp đang đếm, 0 nếu không đếm. Đổi số là hủy lượt cũ */
  let luot = 0;

  function nutCamera(): void {
    const mo = !!app.camera.luong;
    nutCam.hidden = mo;
    nutChup.hidden = nutDoi.hidden = !mo;
    nutChup.disabled = nutDoi.disabled = luot !== 0;
  }

  const xoaAnh = () => {
    if (!app.s.raw.length) return;
    app.s.raw = [];
    app.anhDaDoi();
  };

  async function moCamera(): Promise<void> {
    loi.textContent = '';
    nutCam.disabled = true;
    const kq = await app.camera.mo(() => app.buoc === BUOC.chupAnh && !document.hidden);
    nutCam.disabled = false;
    if (kq.loai === 'loi') loi.textContent = kq.thongBao;
    // Đã đủ ảnh mà bật lại camera nghĩa là chụp mới
    if (kq.loai === 'mo' && oTrong(app.s) < 0) xoaAnh();
    nutCamera();
    app.ve();
  }

  /** Đếm 3-2-1 rồi chụp, lặp đến khi đủ ô */
  async function chupLienTiep(): Promise<void> {
    if (luot) return;
    const cuaToi = (luot = Date.now());
    nutCamera();
    const conChup = () => luot === cuaToi && !!app.camera.luong && app.buoc === BUOC.chupAnh && oTrong(app.s) >= 0;
    while (conChup()) {
      for (const n of [3, 2, 1]) {
        dem.textContent = String(n);
        await cho(800);
        if (!conChup()) break;
      }
      dem.textContent = '';
      if (!conChup()) break;
      if (vid.videoWidth) {
        app.s.raw[oTrong(app.s)] = thuNho(vid, vid.videoWidth, vid.videoHeight, app.camera.huong === 'user');
        app.anhDaDoi();
        if (oTrong(app.s) < 0) app.camera.dong();
        app.ve();
      }
      await cho(500);
    }
    if (luot === cuaToi) luot = 0;
    nutCamera();
  }

  async function chonTep(): Promise<void> {
    const ds = [...(tep.files ?? [])];
    tep.value = '';
    if (!ds.length) return;
    loi.textContent = '';
    if (oTrong(app.s) < 0) xoaAnh();
    const s = app.s;
    for (const f of ds) {
      try {
        const anh = await docTepAnh(f);
        // Đã sang thiệp của người khác trong lúc đang đọc: bỏ
        if (s !== app.s) return;
        const i = oTrong(s);
        if (i < 0) break;
        s.raw[i] = anh;
        app.anhDaDoi();
      } catch {
        loi.textContent = 'Không đọc được ảnh này, hãy thử ảnh JPG hoặc PNG.';
      }
    }
    if (oTrong(app.s) < 0) app.camera.dong();
    nutCamera();
    app.ve();
  }

  nutCam.addEventListener('click', moCamera);
  nutDoi.addEventListener('click', () => {
    app.camera.huong = app.camera.huong === 'user' ? 'environment' : 'user';
    moCamera();
  });
  nutChup.addEventListener('click', chupLienTiep);
  $('up').addEventListener('click', () => tep.click());
  tep.addEventListener('change', chonTep);
  $('re').addEventListener('click', () => {
    xoaAnh();
    app.ve();
  });

  // Ẩn tab hoặc rời trang thì tắt camera ngay
  const tatCamera = () => {
    if (!app.camera.luong && !luot) return;
    luot = 0;
    dem.textContent = '';
    app.camera.dong();
    nutCamera();
    app.ve();
  };
  document.addEventListener('visibilitychange', () => document.hidden && tatCamera());
  addEventListener('pagehide', tatCamera);

  chu.addEventListener('input', () => {
    app.s.cap = chu.value;
    app.ve();
  });

  const dongBo = [
    nhomNut(
      $('lay'),
      tuBang(BO_CUC_ANH),
      (v) => {
        if (!v || v === app.s.lay) return;
        app.doi(() => {
          app.s.lay = v as MaBoCuc;
          const w = BO_CUC_ANH[app.s.lay].w;
          app.s.ps.forEach((o) => (o.x = Math.min(o.x, w - 20)));
          catLaiAnh(app.s);
          datGoiY(app.s, app.s.pr);
        });
      },
      () => app.s.lay,
    ),
    nhomNut(
      $('th'),
      tuBang(KHUNG),
      (v) =>
        v &&
        app.doi(() => {
          app.s.th = v as MaKhung;
          app.s.bg = null;
        }),
      () => app.s.th,
    ),
    nhomNut($('bg'), [{ v: null, nhan: 'Theo khung' }, ...oMau(MAU_NEN_KHUNG)], (v) => app.doi(() => (app.s.bg = v)), () => app.s.bg),
    nhomNut(
      $('fil'),
      tuBang(BO_LOC),
      (v) =>
        v &&
        v !== app.s.fil &&
        app.doi(() => {
          app.s.fil = v as MaBoLoc;
          catLaiAnh(app.s);
        }),
      () => app.s.fil,
    ),
  ];

  luoiMon(app, $('gS'), (k) => {
    const to = k === 'hat' || k === 'antl' ? 1.3 : 0.7;
    app.themMon(monMoi(k, BO_CUC_ANH[app.s.lay].w / 2 + ngauNhien(-60, 60), ngauNhien(90, 200), to));
  });

  app.khi('dongBo', () => {
    dongBo.forEach((f) => f());
    datGiaTri(chu, app.s.cap);
  });
  app.khi('doiBuoc', () => {
    if (app.buoc !== BUOC.chupAnh) {
      luot = 0;
      dem.textContent = '';
    }
    nutCamera();
  });
  app.khi('lamMoi', () => {
    luot = 0;
    dem.textContent = '';
    loi.textContent = '';
    tep.value = '';
  });
  // Camera tự ngắt (main.ts chuyển sự kiện này thành một lần vẽ)
  app.khi('ve', () => {
    if (!app.camera.luong && nutCam.hidden) nutCamera();
  });
}
