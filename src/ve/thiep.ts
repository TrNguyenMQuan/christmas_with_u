/** Ghép thiệp: giấy, khung, ba khối (ảnh, bó hoa, lời chúc) và sticker. Xem trước và ảnh xuất cùng dùng hàm này. */
import { BO_CUC_ANH, KHUNG_HOA, THIEP } from '../du-lieu/bo-cuc';
import type { Khoi, State } from '../state';
import { veBoHoa } from './bo-hoa';
import type { BoVe, YeuCauChu } from './bo-ve';
import { bienDoi, lum } from './co-ban';
import { veKhung } from './khung';
import { vePhotobooth } from './photobooth';
import { veMon } from './sticker';

/** Các mức thu cỡ chữ thử lần lượt khi lời chúc quá cao */
const MUC_THU = [1, 0.92, 0.84, 0.76, 0.68, 0.6];
const KHE = 3;

interface NoiDung {
  svg: string;
  w: number;
  h: number;
}

/**
 * Cột chữ: gửi đến, lời chúc, người gửi. Vừa chiều cao thì giữ nguyên cỡ chữ;
 * tràn thì giảm cỡ; vẫn tràn ở cỡ nhỏ nhất thì thu cả cột, nên không bao giờ lòi khỏi thiệp.
 */
export function veLoiChuc(s: State, bo: BoVe, o: Khoi): NoiDung {
  const w = o.w ?? 440;
  const caoToiDa = o.caoToiDa ?? 256;
  const phan = ([[s.to, 27], [s.msg, 25], [s.from, 27]] as const).filter(([chu]) => chu.trim());
  if (!phan.length) return { svg: `<rect width="${w}" height="40" fill="transparent"/>`, w, h: 40 };

  const yeuCau = (muc: number): YeuCauChu[] => phan.map(([chu, co]) => ({ chu, font: s.font, co: co * muc, mau: s.ink, rong: w, canh: s.al }));
  const tongCao = (muc: number) => yeuCau(muc).reduce((a, y) => a + bo.doChu(y).h + KHE, 0);
  const muc = MUC_THU.find((m) => tongCao(m) <= caoToiDa) ?? MUC_THU[MUC_THU.length - 1];

  let y = 0;
  const anh = yeuCau(muc)
    .map((yc) => {
      const q = bo.chu(yc);
      const r = `<image href="${q.u}" y="${y}" width="${q.w}" height="${q.h}"/>`;
      y += q.h + KHE;
      return r;
    })
    .join('');
  const nen = `<rect width="${w}" height="${y}" fill="transparent"/>`;
  if (y <= caoToiDa) return { svg: nen + anh, w, h: y };
  const t = caoToiDa / y;
  return { svg: `<g transform="translate(${(w * (1 - t)) / 2} 0) scale(${t})">${nen}${anh}</g>`, w, h: caoToiDa };
}

function noiDungKhoi(s: State, bo: BoVe, o: Khoi): NoiDung {
  if (o.k === 'photo') {
    const l = BO_CUC_ANH[s.lay];
    return { svg: vePhotobooth(s, bo, { chamDuoc: false }), w: l.w, h: l.h };
  }
  if (o.k === 'bq') {
    // Giấy sáng: thêm tấm nền đen, nếu không hoa trắng sẽ chìm
    const nen = lum(s.cp) > 90 ? `<rect width="${KHUNG_HOA.w}" height="${KHUNG_HOA.h}" rx="18" fill="#141017"/>` : '';
    return { svg: nen + veBoHoa(s, bo), w: KHUNG_HOA.w, h: KHUNG_HOA.h };
  }
  return veLoiChuc(s, bo, o);
}

function veKhoi(s: State, bo: BoVe, o: Khoi, i: number, chon: boolean): string {
  const { svg, w, h } = noiDungKhoi(s, bo, o);
  const bong = o.k === 'photo' ? `<rect x="6" y="8" width="${w}" height="${h}" fill="#3a2420" opacity=".22"/>` : '';
  const vien = chon ? `<rect x="-6" y="-6" width="${w + 12}" height="${h + 12}" fill="none" stroke="#1c4b3b" stroke-width="3" stroke-dasharray="8 6"/>` : '';
  return `<g data-i="${i}" transform="${bienDoi(o)}"><g transform="translate(${-w / 2} ${-h / 2})">${bong}${svg}${vien}</g></g>`;
}

/** `chon`: 0-2 là ba khối, từ 3 trở đi là sticker trên thiệp */
export function veThiep(s: State, bo: BoVe, chon = -1): string {
  const { w, h } = THIEP;
  const ma = s.cth || s.th;
  const khung = veKhung(bo, w, h, ma, s.cth ? null : s.bg, [[38, 38, w - 76, h - 76]], 1.45);
  return (
    `<rect x="38" y="38" width="${w - 76}" height="${h - 76}" fill="${s.cp}"/>` +
    khung.nen +
    `<rect x="46" y="46" width="${w - 92}" height="${h - 92}" fill="none" stroke="${khung.mau}" stroke-width="1.5"/>` +
    khung.trangTri +
    s.bl.map((o, i) => veKhoi(s, bo, o, i, i === chon)).join('') +
    s.cs.map((o, i) => veMon(bo, o, i + s.bl.length, i + s.bl.length === chon)).join('')
  );
}
