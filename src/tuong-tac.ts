/** Chọn, kéo, chụm hai ngón và bàn phím trên sân khấu. */
import { CAC_BUOC } from './cac-buoc';
import { TI_LE_LON_NHAT, TI_LE_NHO_NHAT, TRANG_TRI } from './du-lieu/trang-tri';
import type { Khoi, Mon } from './state';
import type { UngDung } from './ung-dung';
import { bienDoi } from './ve/co-ban';

interface Diem {
  x: number;
  y: number;
}

/** Rê quá số px màn hình này mới tính là kéo, để một cú chạm không thành thay đổi */
const NGUONG_KEO = 4;
const LE = 8;
const BUOC_PHIM = 6;
const TEN_KHOI = { photo: 'Ảnh', bq: 'Bó hoa', text: 'Lời chúc' } as const;
const MUI_TEN: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const kep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const tenMon = (o: Mon | Khoi) => ('t' in o ? TRANG_TRI[o.t].ten : TEN_KHOI[o.k]);

export function ganTuongTac(app: UngDung, sv: SVGSVGElement, doc: (s: string) => void): void {
  const ngon = new Map<number, Diem>();
  let goc: { x: number; y: number; s: number; r: number; p: Diem[] } | null = null;
  let daKeo = false;

  const suaDuoc = () => app.buoc === 1 || app.buoc === 3;
  const khung = () => CAC_BUOC[app.buoc].khung(app.s);

  const toaDo = (e: PointerEvent): Diem => {
    const m = sv.getScreenCTM()!;
    return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d };
  };

  /** Lấy lại mốc mỗi khi số ngón tay thay đổi */
  const datMoc = () => {
    const o = app.monDangChon();
    goc = o ? { x: o.x, y: o.y, s: o.s, r: o.r, p: [...ngon.values()].map((q) => ({ ...q })) } : null;
  };

  const datViTri = (o: Mon | Khoi, x: number, y: number) => {
    const [w, h] = khung();
    o.x = kep(x, LE, w - LE);
    o.y = kep(y, LE, h - LE);
  };

  sv.addEventListener('pointerdown', (e) => {
    if (!suaDuoc()) return;
    if (!ngon.size) {
      const t = (e.target as Element).closest('[data-i]');
      app.chon = t ? Number(t.getAttribute('data-i')) : -1;
      daKeo = false;
      app.ve();
    }
    ngon.set(e.pointerId, toaDo(e));
    try {
      sv.setPointerCapture(e.pointerId);
    } catch {
      // ngón tay đã nhấc trước khi kịp giữ
    }
    datMoc();
  });

  sv.addEventListener('pointermove', (e) => {
    if (!ngon.has(e.pointerId) || !goc) return;
    ngon.set(e.pointerId, toaDo(e));
    const o = app.monDangChon();
    if (!o) return;
    const a = [...ngon.values()];
    if (!daKeo) {
      const xa = Math.hypot(a[0].x - goc.p[0].x, a[0].y - goc.p[0].y) * sv.getScreenCTM()!.a;
      if (a.length === 1 && xa < NGUONG_KEO) return;
      app.lichSu.chup(app.s);
      daKeo = true;
    }
    if (a.length > 1 && goc.p.length > 1) {
      const v = (q: Diem[]) => [q[1].x - q[0].x, q[1].y - q[0].y] as const;
      const p = v(goc.p);
      const q = v(a);
      o.s = kep((goc.s * Math.hypot(...q)) / Math.max(1, Math.hypot(...p)), TI_LE_NHO_NHAT, TI_LE_LON_NHAT);
      o.r = Math.round(goc.r + (Math.atan2(q[1], q[0]) - Math.atan2(p[1], p[0])) * (180 / Math.PI));
    } else datViTri(o, goc.x + a[0].x - goc.p[0].x, goc.y + a[0].y - goc.p[0].y);
    // Chỉ đổi transform của món đang kéo, không vẽ lại cả thiệp
    sv.querySelector(`[data-i="${app.chon}"]`)?.setAttribute('transform', bienDoi(o));
  });

  const nhac = (e: PointerEvent) => {
    if (!ngon.delete(e.pointerId)) return;
    if (ngon.size) return datMoc();
    goc = null;
    // Vẽ lại để hiện nút Hoàn tác và ghi nháp
    if (daKeo) app.ve();
    daKeo = false;
  };
  sv.addEventListener('pointerup', nhac);
  sv.addEventListener('pointercancel', nhac);
  // Phần tử con cũng phát sự kiện này khi nhường quyền giữ cho sân khấu: bỏ qua
  sv.addEventListener('lostpointercapture', (e) => e.target === sv && nhac(e));

  sv.addEventListener('keydown', (e) => {
    if (!suaDuoc()) return;
    const so = app.danhSach().length;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!so) return;
      const lui = e.shiftKey;
      app.chon = app.chon < 0 ? (lui ? so - 1 : 0) : (app.chon + (lui ? so - 1 : 1)) % so;
      app.ve();
      doc(`Đã chọn: ${tenMon(app.monDangChon()!)}, món ${app.chon + 1} trên ${so}`);
      return;
    }
    const o = app.monDangChon();
    if (!o) return;
    if (e.key === 'Escape') {
      app.chon = -1;
      app.ve();
      doc('Đã bỏ chọn');
      return;
    }
    const huong = MUI_TEN[e.key];
    if (huong) {
      e.preventDefault();
      // Giữ phím thì cả lượt di chuyển là một lần hoàn tác
      if (!e.repeat) app.lichSu.chup(app.s);
      datViTri(o, o.x + huong[0] * BUOC_PHIM, o.y + huong[1] * BUOC_PHIM);
      app.ve();
    } else if ('t' in o && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      app.lenh('del');
      doc('Đã xóa');
    }
  });
}
