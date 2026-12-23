/** Trạng thái của một tấm thiệp. Tên trường giữ như prototype để dễ đối chiếu. */
import { TEN_MAU, TOI_DA_TEN } from './du-lieu/bo-hoa';
import { BO_CUC_ANH, DAI_DOC, GOI_Y, type MaBoCuc, type MaGoiY } from './du-lieu/bo-cuc';
import { KHUNG, type MaKhung } from './du-lieu/khung';
import { TI_LE_LON_NHAT, TI_LE_NHO_NHAT, TOI_DA_MON, TRANG_TRI, type MaTrangTri } from './du-lieu/trang-tri';
import { BO_LOC, CANH_LE, CHU_DUOI_ANH_MAU, KIEU_CHU, LOI_MAU, MAU_NO, TOI_DA_LOI, type CanhLe, type MaBoLoc, type MaFont } from './du-lieu/tuy-chon';

/** Một món trang trí kéo được */
export interface Mon {
  t: MaTrangTri;
  x: number;
  y: number;
  s: number;
  r: number;
  /** Mã màu, hoặc mã biến thể với bánh; '' nếu không đổi màu được */
  c: string;
  f: 1 | -1;
}

/** Một trong ba khối trên thiệp: ảnh, bó hoa, lời chúc */
export interface Khoi {
  k: 'photo' | 'bq' | 'text';
  x: number;
  y: number;
  s: number;
  r: number;
  f: 1 | -1;
  /** Chỉ khối lời chúc: bề rộng cột chữ và chiều cao tối đa */
  w?: number;
  caoToiDa?: number;
}

export interface State {
  name: string;
  rib: string | null;
  tag: 'co' | null;
  lay: MaBoCuc;
  /** Ảnh gốc đã thu nhỏ. Không bao giờ bị cắt bớt khi đổi bố cục */
  raw: HTMLCanvasElement[];
  /** Suy ra từ raw + lay + fil (xem anh.ts), không lưu và không hoàn tác trực tiếp */
  ph: string[];
  fil: MaBoLoc;
  th: MaKhung;
  bg: string | null;
  ps: Mon[];
  cap: string;
  to: string;
  msg: string;
  from: string;
  font: MaFont;
  ink: string;
  al: CanhLe;
  cth: MaKhung | null;
  cp: string;
  bl: Khoi[];
  pr: MaGoiY;
  cs: Mon[];
}

export function monMoi(t: MaTrangTri, x: number, y: number, s = 1, r = 0, c?: string): Mon {
  return { t, x, y, s, r, c: c ?? TRANG_TRI[t].mau ?? '', f: 1 };
}

/** Đặt lại ba khối trên thiệp theo một bố cục gợi ý */
export function datGoiY(s: State, ma: MaGoiY): void {
  const g = GOI_Y[ma];
  const dai = s.lay === 'strip';
  s.pr = ma;
  s.bl = [
    { k: 'photo', x: g.anh.x, y: g.anh.y + (dai ? DAI_DOC.dichY : 0), s: g.anh.s * (dai ? DAI_DOC.tiLe : 1), r: g.anh.r, f: 1 },
    { k: 'bq', x: g.hoa.x, y: g.hoa.y, s: g.hoa.s, r: g.hoa.r, f: 1 },
    { k: 'text', x: g.loi.x, y: g.loi.y, s: g.loi.s, r: g.loi.r, w: g.loi.w, caoToiDa: g.loi.caoToiDa, f: 1 },
  ];
}

export function trangThaiMoi(ten: string = TEN_MAU): State {
  const s: State = {
    name: ten,
    rib: MAU_NO[0][0],
    tag: 'co',
    lay: 'one',
    raw: [],
    ph: [],
    fil: 'goc',
    th: 'roll',
    bg: null,
    ps: [monMoi('hat', 200, 132, 1.35, -4)],
    cap: CHU_DUOI_ANH_MAU,
    ...LOI_MAU,
    font: 'Dancing Script',
    ink: '#fff3dc',
    al: 'middle',
    cth: null,
    cp: '#141017',
    bl: [],
    pr: 'a',
    cs: [],
  };
  datGoiY(s, 'a');
  return s;
}

/* ---------- Hoàn tác ---------- */

const KHOA_HOAN_TAC = ['rib', 'tag', 'lay', 'fil', 'th', 'bg', 'ps', 'font', 'ink', 'al', 'cth', 'cp', 'bl', 'pr', 'cs'] as const satisfies readonly (keyof State)[];
const SO_BUOC_NHO = 60;

export class LichSu {
  private ds: string[] = [];

  get coGi(): boolean {
    return this.ds.length > 0;
  }

  /** Gọi trước khi thay đổi */
  chup(s: State): void {
    this.ds.push(JSON.stringify(Object.fromEntries(KHOA_HOAN_TAC.map((k) => [k, s[k]]))));
    if (this.ds.length > SO_BUOC_NHO) this.ds.shift();
  }

  /** Bỏ lần chụp vừa rồi khi hóa ra không có gì đổi */
  boCuoi(): void {
    this.ds.pop();
  }

  /** Trả state về lần chụp gần nhất. Người gọi phải tính lại s.ph từ s.raw */
  lui(s: State): boolean {
    const cu = this.ds.pop();
    if (cu === undefined) return false;
    Object.assign(s, JSON.parse(cu));
    return true;
  }

  xoa(): void {
    this.ds = [];
  }
}

/* ---------- Lưu và khôi phục ---------- */

/** Phần trạng thái ghi vào nháp; ảnh được lưu riêng */
export function phanCanLuu(s: State): Omit<State, 'raw' | 'ph'> {
  const { raw: _raw, ph: _ph, ...con } = s;
  return con;
}

type Obj = Record<string, unknown>;
const laObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const chuoi = (v: unknown, toiDa: number, macDinh: string) => (typeof v === 'string' ? v.slice(0, toiDa) : macDinh);
const motTrong = <T extends object>(v: unknown, bang: T, macDinh: keyof T): keyof T =>
  typeof v === 'string' && Object.hasOwn(bang, v) ? (v as keyof T) : macDinh;
const laMau = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const laSo = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const kep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function docMon(v: unknown): Mon | null {
  if (!laObj(v) || typeof v.t !== 'string' || !Object.hasOwn(TRANG_TRI, v.t)) return null;
  if (!laSo(v.x) || !laSo(v.y) || !laSo(v.s) || !laSo(v.r)) return null;
  const t = v.t as MaTrangTri;
  const loai = TRANG_TRI[t];
  let c = loai.mau ?? '';
  if (loai.bienThe) {
    if (typeof v.c === 'string' && Object.hasOwn(loai.bienThe, v.c)) c = v.c;
  } else if (loai.mau && laMau(v.c)) c = v.c;
  return { t, x: v.x, y: v.y, s: kep(v.s, TI_LE_NHO_NHAT, TI_LE_LON_NHAT), r: v.r, c, f: v.f === -1 ? -1 : 1 };
}

function docDsMon(v: unknown, macDinh: Mon[]): Mon[] {
  if (!Array.isArray(v)) return macDinh;
  return v.map(docMon).filter((m): m is Mon => m !== null).slice(0, TOI_DA_MON);
}

function docKhoi(v: unknown, mau: Khoi[]): Khoi[] {
  if (!Array.isArray(v) || v.length !== mau.length) return mau;
  const ra: Khoi[] = [];
  for (const [i, m] of mau.entries()) {
    const o: unknown = v[i];
    if (!laObj(o) || o.k !== m.k || !laSo(o.x) || !laSo(o.y) || !laSo(o.s) || !laSo(o.r)) return mau;
    ra.push({
      ...m,
      x: o.x,
      y: o.y,
      s: kep(o.s, TI_LE_NHO_NHAT, TI_LE_LON_NHAT),
      r: o.r,
      f: o.f === -1 ? -1 : 1,
      ...(m.k === 'text' && laSo(o.w) ? { w: o.w } : {}),
    });
  }
  return ra;
}

/** Dựng State từ dữ liệu nháp. Trường hỏng hoặc lựa chọn không còn tồn tại thì lấy mặc định */
export function khoiPhuc(du: unknown): State {
  const s = trangThaiMoi('');
  if (!laObj(du)) return s;
  s.name = chuoi(du.name, TOI_DA_TEN, '');
  s.rib = du.rib === null ? null : laMau(du.rib) ? du.rib : s.rib;
  s.tag = du.tag === null ? null : 'co';
  s.lay = motTrong(du.lay, BO_CUC_ANH, s.lay);
  s.fil = motTrong(du.fil, BO_LOC, s.fil);
  s.th = motTrong(du.th, KHUNG, s.th);
  s.bg = laMau(du.bg) ? du.bg : null;
  s.ps = docDsMon(du.ps, s.ps);
  s.cap = chuoi(du.cap, 28, s.cap);
  s.to = chuoi(du.to, 30, s.to);
  s.msg = chuoi(du.msg, TOI_DA_LOI, s.msg);
  s.from = chuoi(du.from, 30, s.from);
  s.font = motTrong(du.font, KIEU_CHU, s.font);
  s.ink = laMau(du.ink) ? du.ink : s.ink;
  s.al = motTrong(du.al, CANH_LE, s.al);
  s.cth = typeof du.cth === 'string' && Object.hasOwn(KHUNG, du.cth) ? (du.cth as MaKhung) : null;
  s.cp = laMau(du.cp) ? du.cp : s.cp;
  datGoiY(s, motTrong(du.pr, GOI_Y, 'a'));
  s.bl = docKhoi(du.bl, s.bl);
  s.cs = docDsMon(du.cs, s.cs);
  return s;
}
