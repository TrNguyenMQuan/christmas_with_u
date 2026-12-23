/** Khung có lỗ: nền màu + họa tiết, và hình trang trí ở góc. */
import { KHUNG, type HoaTiet, type MaKhung } from '../du-lieu/khung';
import type { O } from '../du-lieu/bo-cuc';
import type { BoVe } from './bo-ve';
import { duong } from './co-ban';
import { veHinh } from './sticker';

const HOA_TIET: Record<HoaTiet, (w: number, h: number, z: number) => string> = {
  // kem chảy
  drip: (w, _h, z) => {
    const zz = z > 1 ? 0.42 : z;
    let d = `M0 0H${w}V${22 * zz}`;
    const n = Math.round(w / (34 * z));
    const q = w / n;
    for (let i = 0; i < n; i++) d += `q${-q / 2} ${((i % 3) + 1) * 13 * zz} ${-q} 0`;
    return duong(d + 'Z', '#fffaf0');
  },
  // chấm kem viền
  pipe: (w, h, z) =>
    `<rect x="${9 * z}" y="${9 * z}" width="${w - 18 * z}" height="${h - 18 * z}" rx="${10 * z}" fill="none" stroke="#fff" stroke-width="${5 * z}" stroke-dasharray="${0.1} ${11 * z}" stroke-linecap="round"/>`,
  // tuyết rơi
  dots: (w, h, z) => {
    let p = '';
    for (let y = 8 * z, j = 0; y < h; y += 22 * z, j++)
      for (let x = (j % 2 ? 6 : 18) * z; x < w; x += 25 * z)
        p += `<circle cx="${x}" cy="${y}" r="${(1.4 + ((x * 7 + y * 3) % 3) * 0.6) * z}" fill="#fff" opacity=".75"/>`;
    return p;
  },
  // sọc chéo
  strp: (w, h, z) => {
    let d = '';
    for (let x = -h; x < w; x += 38 * z) d += `M${x} ${h}L${x + h} 0h${17 * z}L${x + 17 * z} ${h}Z`;
    return duong(d, '#fff');
  },
};

export interface KhungVe {
  nen: string;
  trangTri: string;
  mau: string;
}

export function veKhung(bo: BoVe, w: number, h: number, ma: MaKhung, mauNen: string | null, lo: readonly O[], z = 1): KhungVe {
  const t = KHUNG[ma];
  const mau = mauNen || t.nen;
  const id = bo.ma();
  const duongLo = lo.map(([x, y, a, b]) => `M${x} ${y}h${a}v${b}h${-a}Z`).join('');
  const nen = `<clipPath id="${id}"><path d="M0 0H${w}V${h}H0Z${duongLo}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="${mau}"/>${HOA_TIET[t.hoaTiet](w, h, z)}</g>`;

  const [a0, a1, a2] = t.trangTri;
  const m = 20 * z;
  const k = 0.62 * z;
  const q = [
    [a0, m, h - m * 1.2, k, -14],
    [a0, w - m, m * 1.3, k, 14],
    [a1, m * 0.9, m * 1.3, k * 0.8, -20],
    [a2, w - m * 0.9, h - m * 1.2, k * 0.8, 16],
  ] as [typeof a0 | typeof a1 | typeof a2, number, number, number, number][];
  if (h / w > 1.3 || z > 1) q.push([a1, w - m * 0.6, h * 0.5, k * 0.6, 12], [a2, m * 0.6, h * 0.55, k * 0.6, -12]);
  const trangTri = q.map(([t, x, y, s, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${veHinh(bo, t)}</g>`).join('');

  return { nen, trangTri, mau };
}
