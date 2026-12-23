/** Bản giả của BoVe cho test chạy trên Node: không có canvas, mỗi ký tự rộng nửa cỡ chữ. */
import type { BoVe, KichThuocChu, YeuCauChu } from '../../src/ve/bo-ve';
import { xuongDong } from '../../src/ve/xuong-dong';

export function boGia() {
  let so = 0;
  const yeuCau: YeuCauChu[] = [];
  const doChu = (y: YeuCauChu): KichThuocChu => {
    const soDong = xuongDong(y.chu, y.rong - 12, (s) => [...s].length * y.co * 0.5).length;
    return { soDong, w: y.rong, h: soDong * y.co * 1.38 + y.co * 0.3 };
  };
  const bo: BoVe = {
    anh: (k) => `blob:gia/${k}`,
    nhuom: (k, m) => `data:gia,${k}${m}`,
    chu: (y) => (yeuCau.push(y), { ...doChu(y), u: 'data:gia,chu' }),
    doChu,
    ma: () => `c${++so}`,
  };
  return { bo, yeuCau };
}

/** Kiểm tra XML tối thiểu: thẻ đóng mở khớp, thuộc tính có nháy và không lặp. Trả về mô tả lỗi */
export function loiXml(xml: string): string | null {
  const chong: string[] = [];
  const the = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/y;
  let i = 0;
  while (i < xml.length) {
    const mo = xml.indexOf('<', i);
    const chu = xml.slice(i, mo < 0 ? undefined : mo);
    if (/&(?!(amp|lt|gt|quot|apos|#\d+);)/.test(chu)) return `dấu & trần: ${chu}`;
    if (mo < 0) break;
    the.lastIndex = mo;
    const m = the.exec(xml);
    if (!m) return `thẻ hỏng: ${xml.slice(mo, mo + 80)}`;
    const [ca, dong, ten, thuocTinh, tuDong] = m;
    const tenTT = [...thuocTinh.matchAll(/([\w:-]+)=/g)].map((x) => x[1]);
    if (new Set(tenTT).size !== tenTT.length) return `thuộc tính lặp: ${ca.slice(0, 80)}`;
    if (dong) {
      if (chong.pop() !== ten) return `đóng sai thẻ ${ten}`;
    } else if (!tuDong) chong.push(ten);
    i = the.lastIndex;
  }
  return chong.length ? `chưa đóng: ${chong.join(', ')}` : null;
}
