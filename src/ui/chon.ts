/** Nhóm nút chọn một (chữ hoặc ô màu). Dựng một lần, sau đó chỉ đổi aria-pressed nên không mất tiêu điểm. */
import type { MauCoTen } from '../du-lieu/tuy-chon';
import { nutBam } from './dom';

export interface LuaChon {
  /** null: lựa chọn "không" / "theo mặc định" */
  v: string | null;
  nhan?: string;
  mau?: string;
  tenMau?: string;
  font?: string;
}

export const oMau = (ds: readonly MauCoTen[]): LuaChon[] => ds.map(([mau, tenMau]) => ({ v: mau, mau, tenMau }));
export const tuBang = (bang: Record<string, string | { ten: string }>): LuaChon[] =>
  Object.entries(bang).map(([v, n]) => ({ v, nhan: typeof n === 'string' ? n : n.ten }));

/** Trả về hàm đồng bộ trạng thái đang chọn. Nội dung ds lấy từ du-lieu/, không lấy từ người dùng */
export function nhomNut(khung: HTMLElement, ds: readonly LuaChon[], khiChon: (v: string | null) => void, dangChon?: () => string | null): () => void {
  khung.innerHTML = ds
    .map((o) => {
      if (o.mau) return `<button type="button" class="sw" data-v="${o.v ?? ''}" style="background:${o.mau}" aria-label="Màu ${o.tenMau}"></button>`;
      const kieu = o.font ? ` style="font-family:'${o.font}';font-size:19px"` : '';
      return `<button type="button" data-v="${o.v ?? ''}"${kieu}>${o.nhan}</button>`;
    })
    .join('');
  khung.addEventListener('click', (e) => {
    const b = nutBam(e);
    if (b) khiChon(b.dataset.v || null);
  });
  return () => {
    if (!dangChon) return;
    const hien = dangChon();
    for (const b of khung.querySelectorAll('button')) b.setAttribute('aria-pressed', String((b.dataset.v || null) === hien));
  };
}
