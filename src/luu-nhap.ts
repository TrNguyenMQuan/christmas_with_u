/** Nháp lưu trong IndexedDB, chỉ nằm trên máy. Lỗi lưu trữ thì bỏ qua: app vẫn dùng được. */
import { phanCanLuu, type State } from './state';

const TEN_DB = 'thiep-nhap';
const KHO = 'nhap';
/** Đổi số này khi cấu trúc nháp không còn đọc được như cũ */
const PHIEN_BAN = 1;
const TRE = 500;

export interface Nhap {
  buoc: number;
  s: unknown;
  /** Ảnh gốc dạng data URL JPEG */
  anh: string[];
}

let db: Promise<IDBDatabase> | null = null;

function moDb(): Promise<IDBDatabase> {
  db ??= new Promise((ok, loi) => {
    const y = indexedDB.open(TEN_DB, 1);
    y.onupgradeneeded = () => y.result.createObjectStore(KHO);
    y.onsuccess = () => ok(y.result);
    y.onerror = () => loi(y.error);
  });
  return db;
}

async function giaoDich<T>(che: IDBTransactionMode, lam: (k: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await moDb();
  return new Promise((ok, loi) => {
    const t = d.transaction(KHO, che);
    const y = lam(t.objectStore(KHO));
    t.oncomplete = () => ok(y.result);
    t.onerror = () => loi(t.error);
    t.onabort = () => loi(t.error);
  });
}

async function doc(): Promise<Nhap | null> {
  const tt = await giaoDich('readonly', (k) => k.get('trang-thai'));
  if (tt?.v !== PHIEN_BAN) return null;
  const anh = await giaoDich('readonly', (k) => k.get('anh'));
  return { buoc: Number(tt.buoc) || 0, s: tt.s, anh: anh?.v === PHIEN_BAN ? anh.ds : [] };
}

/** null nếu không có nháp, không đọc được, hoặc trình duyệt trả lời quá chậm */
export function docNhap(): Promise<Nhap | null> {
  return Promise.race([
    doc().catch(() => null),
    new Promise<null>((ok) => setTimeout(() => ok(null), 3000)),
  ]);
}

export class NguoiLuu {
  private hen: ReturnType<typeof setTimeout> | undefined;
  /** Tăng khi xóa nháp, để các lần ghi đã hẹn trước đó bị bỏ */
  private doi = 0;
  private anhDaLuu = 0;
  private anhDaHen = 0;
  /** Các thao tác ghi chạy lần lượt, nên xóa không bị một lần ghi cũ đè lại */
  private hang: Promise<unknown> = Promise.resolve();

  constructor(private lay: () => { s: State; buoc: number; phienBanAnh: number }) {}

  /** Chữ và vị trí thì gộp lại ghi sau; ảnh vừa đổi thì ghi ngay, kẻo tải lại là mất */
  henLuu(): void {
    clearTimeout(this.hen);
    const anh = this.lay().phienBanAnh;
    // So với lần đã hẹn (không phải lần ghi được), để trình duyệt chặn lưu cũng không nén ảnh liên tục
    if (anh !== this.anhDaHen) {
      this.anhDaHen = anh;
      this.luuNgay();
    } else this.hen = setTimeout(() => this.luuNgay(), TRE);
  }

  luuNgay(): void {
    clearTimeout(this.hen);
    const doi = this.doi;
    this.hang = this.hang
      .then(async () => {
        if (doi !== this.doi) return;
        const { s, buoc, phienBanAnh } = this.lay();
        const tt = { v: PHIEN_BAN, buoc, s: phanCanLuu(s) };
        await giaoDich('readwrite', (k) => k.put(tt, 'trang-thai'));
        // Ảnh chỉ ghi lại khi thay đổi, để gõ chữ không phải nén JPEG mỗi lần
        if (phienBanAnh === this.anhDaLuu) return;
        // toDataURL chạy ngay, còn toBlob đợi trình duyệt rảnh, có khi vài giây.
        // Lưu chuỗi cũng tránh lỗi Safari không ghi được Blob vào IndexedDB.
        const ds = s.raw.map((c) => c.toDataURL('image/jpeg', 0.92));
        if (doi !== this.doi) return;
        await giaoDich('readwrite', (k) => k.put({ v: PHIEN_BAN, ds }, 'anh'));
        this.anhDaLuu = phienBanAnh;
      })
      .catch(() => {});
  }

  xoa(): void {
    clearTimeout(this.hen);
    this.doi++;
    this.hang = this.hang.then(() => giaoDich('readwrite', (k) => k.clear())).catch(() => {});
  }
}
