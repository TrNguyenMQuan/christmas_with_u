/** Khởi động: tải hoa, đọc nháp, gắn giao diện. Bánh và sticker tải sau để màn đầu hiện nhanh. */
import './styles/fonts.css';
import './styles/main.css';
import { catLaiAnh, docAnh } from './anh';
import { KHOA_HOA, KHOA_TRANG_TRI, KhoAnh } from './assets';
import { CAC_BUOC } from './cac-buoc';
import { Camera } from './camera';
import { FONT_GIAO_DIEN, KIEU_CHU } from './du-lieu/tuy-chon';
import { docNhap, NguoiLuu, type Nhap } from './luu-nhap';
import { khoiPhuc, trangThaiMoi } from './state';
import { ganBuocBoHoa } from './ui/buoc-bo-hoa';
import { ganBuocChupAnh } from './ui/buoc-chup-anh';
import { ganBuocLoiChuc } from './ui/buoc-loi-chuc';
import { ganBuocTamThiep } from './ui/buoc-tam-thiep';
import { ganDieuHuong } from './ui/dieu-huong';
import { $ } from './ui/dom';
import { anManCho, choTai, nhacAppChat } from './ui/man-cho';
import { ganSanKhau } from './ui/san-khau';
import { ganThanhCongCu } from './ui/thanh-cong-cu';
import { UngDung } from './ung-dung';
import type { BoVe } from './ve/bo-ve';
import { taoVeChu } from './ve/ve-chu';

/** Nạp mọi font ngay từ đầu (cả bộ chữ latin và tiếng Việt) để mất mạng vẫn đúng chữ */
function taiFont(): Promise<unknown> {
  const mau = 'Giáng Sinh ấm ợ Đđ abc';
  const ds = [...FONT_GIAO_DIEN, ...Object.entries(KIEU_CHU).map(([ten, dam]) => `${dam} 20px "${ten}"`)];
  return Promise.all(ds.map((f) => document.fonts.load(f, mau).catch(() => [])));
}

async function khoiDong(): Promise<void> {
  nhacAppChat();

  const kho = new KhoAnh();
  const veChu = taoVeChu();
  let soMa = 0;
  const bo: BoVe = {
    anh: (k) => kho.anh(k),
    nhuom: (k, m) => kho.nhuom(k, m),
    chu: (y) => veChu.ve(y),
    doChu: (y) => veChu.do(y),
    ma: () => `c${++soMa}`,
  };

  const nhapDoc = docNhap();
  const font = taiFont();
  await choTai(() => kho.tai(KHOA_HOA));
  // Font chậm thì vẽ trước bằng font dự phòng, có font sẽ vẽ lại
  await Promise.race([font, new Promise((ok) => setTimeout(ok, 2500))]);

  const nhap: Nhap | null = await nhapDoc;
  const s = nhap ? khoiPhuc(nhap.s) : trangThaiMoi();
  if (nhap?.anh.length) {
    try {
      s.raw = await Promise.all(nhap.anh.map(docAnh));
      catLaiAnh(s);
    } catch {
      s.raw = [];
      s.ph = [];
    }
  }

  const vid = $<HTMLVideoElement>('vid');
  const camera: Camera = new Camera(
    () => vid,
    () => {
      $('err').textContent = 'Camera vừa bị ngắt. Bấm Bật camera để chụp tiếp.';
      app.ve();
    },
  );
  const app: UngDung = new UngDung(bo, kho, camera, s);

  // Tải tiếp bánh và sticker; bấm Lưu trước khi xong thì chờ ở đây
  let tatCa: Promise<void> | null = null;
  const taiTrangTri = () =>
    (tatCa ??= kho
      .tai(KHOA_TRANG_TRI)
      .then(() => {
        $('thieu').hidden = true;
        app.phat('coHinh');
        app.ve();
      })
      .catch((e) => {
        tatCa = null;
        $('thieu').hidden = false;
        throw e;
      }));

  ganDieuHuong(app);
  ganSanKhau(app);
  ganThanhCongCu(app);
  ganBuocBoHoa(app);
  ganBuocChupAnh(app);
  ganBuocLoiChuc(app);
  ganBuocTamThiep(app, () => Promise.all([taiTrangTri(), font]));

  const luu = new NguoiLuu(() => ({ s: app.s, buoc: app.buoc, phienBanAnh: app.phienBanAnh }));
  app.phat('dongBo');
  app.chuyenBuoc(nhap && CAC_BUOC[nhap.buoc] ? nhap.buoc : 0);
  anManCho();

  // Đăng ký sau lần vẽ đầu, để mở trang không tự ghi đè gì
  app.khi('ve', () => luu.henLuu());
  app.khi('lamMoi', () => {
    luu.xoa();
    veChu.xoaNho();
  });
  addEventListener('pagehide', () => luu.luuNgay());

  font.then(() => {
    veChu.xoaNho();
    app.ve();
  });

  $('thieu-lai').addEventListener('click', () => taiTrangTri().catch(() => {}));
  taiTrangTri().catch((e) => console.error(e));
}

khoiDong().catch((e) => {
  console.error(e);
  $('cho').hidden = false;
  $('cho-chu').textContent = 'Có lỗi khi mở trang. Hãy tải lại, hoặc dùng Chrome hay Safari bản mới.';
  const nut = $('cho-lai');
  nut.textContent = 'Tải lại';
  nut.hidden = false;
  nut.addEventListener('click', () => location.reload());
});
