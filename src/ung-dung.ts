/**
 * Trạng thái đang chạy của ứng dụng và các sự kiện. Giao diện không gọi lẫn nhau:
 * mỗi phần nghe sự kiện rồi tự cập nhật.
 */
import { catLaiAnh, oTrong } from './anh';
import { CAC_BUOC } from './cac-buoc';
import type { KhoAnh } from './assets';
import type { Camera } from './camera';
import { LichSu, phanCanLuu, trangThaiMoi, type Khoi, type Mon, type State } from './state';
import { apDungLenh, type Lenh } from './thao-tac';
import type { BoVe } from './ve/bo-ve';
import { TOI_DA_MON } from './du-lieu/trang-tri';

type SuKien =
  /** Vẽ lại sân khấu */
  | 've'
  /** Đổ giá trị state vào các ô điều khiển */
  | 'dongBo'
  | 'doiBuoc'
  /** Xóa sạch dữ liệu người trước */
  | 'lamMoi'
  /** Ảnh bánh và sticker vừa tải xong */
  | 'coHinh';

export class UngDung {
  buoc = 0;
  chon = -1;
  /** Tăng mỗi khi ảnh chụp thay đổi, để biết lúc nào cần ghi lại nháp ảnh */
  phienBanAnh = 0;
  /** Cho nhánh hoa mới hiệu ứng mọc ở lần vẽ kế tiếp */
  moc = false;
  readonly lichSu = new LichSu();
  private nghe = new Map<SuKien, (() => void)[]>();

  constructor(
    readonly bo: BoVe,
    readonly kho: KhoAnh,
    readonly camera: Camera,
    public s: State,
  ) {}

  khi(su: SuKien, fn: () => void): void {
    this.nghe.set(su, [...(this.nghe.get(su) ?? []), fn]);
  }

  phat(su: SuKien): void {
    this.nghe.get(su)?.forEach((fn) => fn());
  }

  ve(): void {
    this.phat('ve');
  }

  chuyenBuoc(n: number): void {
    if (n < 0 || n >= CAC_BUOC.length) return;
    if (n !== 1) this.camera.dong();
    this.buoc = n;
    this.chon = -1;
    this.lichSu.xoa();
    this.phat('doiBuoc');
    this.ve();
  }

  /** Một thay đổi hoàn tác được */
  doi(fn: () => void): void {
    const truoc = JSON.stringify(phanCanLuu(this.s));
    this.lichSu.chup(this.s);
    fn();
    if (JSON.stringify(phanCanLuu(this.s)) === truoc) this.lichSu.boCuoi();
    this.tatCameraKhiDu();
    this.phat('dongBo');
    this.ve();
  }

  hoanTac(): void {
    if (!this.lichSu.lui(this.s)) return;
    this.chon = -1;
    // Ảnh đã cắt không nằm trong lịch sử: tính lại từ ảnh gốc theo bố cục vừa khôi phục
    catLaiAnh(this.s);
    this.tatCameraKhiDu();
    this.phat('dongBo');
    this.ve();
  }

  /** Đổi bố cục làm đủ ô thì camera không còn việc gì: tắt */
  private tatCameraKhiDu(): void {
    if (this.camera.luong && oTrong(this.s) < 0) this.camera.dong();
  }

  /** Gọi sau khi thêm hoặc bớt ảnh gốc */
  anhDaDoi(): void {
    this.phienBanAnh++;
    catLaiAnh(this.s);
  }

  lamMoi(): void {
    this.camera.dong();
    this.s = trangThaiMoi('');
    this.phienBanAnh++;
    this.phat('lamMoi');
    this.phat('dongBo');
    this.chuyenBuoc(0);
  }

  /* ---------- Món đang chọn ---------- */

  danhSach(): readonly (Mon | Khoi)[] {
    return CAC_BUOC[this.buoc].danhSach(this.s);
  }

  monDangChon(): Mon | Khoi | undefined {
    return this.danhSach()[this.chon];
  }

  /** Mảng thật chứa món đang chọn, và vị trí của món trong mảng đó */
  private nguon(): [(Mon | Khoi)[], number] {
    if (this.buoc === 1) return [this.s.ps, this.chon];
    const soKhoi = this.s.bl.length;
    return this.chon < soKhoi ? [this.s.bl, this.chon] : [this.s.cs, this.chon - soKhoi];
  }

  lenh(l: Lenh): void {
    if (!this.monDangChon()) return;
    this.doi(() => {
      const [ds, i] = this.nguon();
      const j = apDungLenh(ds, i, l);
      this.chon = j < 0 ? -1 : this.chon - i + j;
    });
  }

  doiMau(mau: string): void {
    const o = this.monDangChon();
    if (o && 't' in o) this.doi(() => (o.c = mau));
  }

  /** Thêm sticker vào ảnh (bước 1) hoặc lên thiệp (bước 3) và chọn nó luôn */
  themMon(m: Mon): void {
    const ds = this.buoc === 1 ? this.s.ps : this.s.cs;
    if (ds.length >= TOI_DA_MON) return;
    this.doi(() => {
      ds.push(m);
      this.chon = ds.length - 1 + (this.buoc === 1 ? 0 : this.s.bl.length);
    });
  }
}
