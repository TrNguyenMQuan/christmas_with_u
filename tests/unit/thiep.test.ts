import { describe, expect, it } from 'vitest';
import { BO_CUC_ANH, GOI_Y, type MaBoCuc, type MaGoiY } from '../../src/du-lieu/bo-cuc';
import { KHUNG, type MaKhung } from '../../src/du-lieu/khung';
import { CAC_MA } from '../../src/du-lieu/trang-tri';
import { datGoiY, monMoi, trangThaiMoi } from '../../src/state';
import { vePhotobooth } from '../../src/ve/photobooth';
import { veLoiChuc, veThiep } from '../../src/ve/thiep';
import { bocSvg } from '../../src/xuat';
import { boGia, loiXml } from './bo-gia';

describe('SVG xuất là XML hợp lệ', () => {
  it('bộ kiểm tra bắt được XML hỏng', () => {
    expect(loiXml('<svg><g></svg>')).not.toBeNull();
    expect(loiXml('<svg><rect width=1/></svg>')).not.toBeNull();
    expect(loiXml('<svg hidden></svg>')).not.toBeNull();
  });

  for (const th of Object.keys(KHUNG) as MaKhung[])
    for (const lay of Object.keys(BO_CUC_ANH) as MaBoCuc[])
      it(`khung ${th}, bố cục ${lay}`, () => {
        const s = trangThaiMoi('Ngọc Hân');
        s.th = th;
        s.lay = lay;
        s.cp = '#ffffff';
        s.ph = ['data:image/jpeg;base64,AA'];
        s.ps = CAC_MA.map((t) => monMoi(t, 100, 100));
        s.cs = CAC_MA.map((t) => monMoi(t, 300, 300));
        for (const g of Object.keys(GOI_Y) as MaGoiY[]) {
          datGoiY(s, g);
          expect(loiXml(bocSvg(veThiep(s, boGia().bo, 2)))).toBeNull();
        }
      });
});

describe('chữ người dùng nhập', () => {
  it('không bao giờ nằm trong chuỗi SVG', () => {
    const s = trangThaiMoi('<script>ten</script>');
    s.to = '<script>to</script>';
    s.msg = '"/><image href="http://vi.du/x"/>';
    s.from = '</svg>';
    s.cap = '<a>&';
    const { bo, yeuCau } = boGia();
    const svg = veThiep(s, bo);
    for (const xau of [s.name, s.to, s.msg, s.from, s.cap]) {
      expect(svg).not.toContain(xau);
      expect(yeuCau.map((y) => y.chu)).toContain(xau);
    }
    expect(loiXml(bocSvg(svg))).toBeNull();
  });
});

describe('cột lời chúc', () => {
  const khoi = () => trangThaiMoi().bl[2];

  it('vừa chiều cao thì giữ nguyên cỡ chữ', () => {
    const { bo, yeuCau } = boGia();
    veLoiChuc(trangThaiMoi(), bo, khoi());
    expect(yeuCau.map((y) => y.co)).toEqual([27, 25, 27]);
  });
  it('hơi dài thì giảm cỡ chữ, giữ bề rộng', () => {
    const s = trangThaiMoi();
    s.msg = 'chúc mừng '.repeat(22);
    const { bo, yeuCau } = boGia();
    s.bl[2].w = 240;
    const r = veLoiChuc(s, bo, s.bl[2]);
    expect(yeuCau[1].co).toBeLessThan(25);
    expect(r.h).toBeLessThanOrEqual(s.bl[2].caoToiDa!);
    expect(r.w).toBe(240);
  });
  it('quá dài thì thu cả cột, không bao giờ vượt chiều cao', () => {
    const s = trangThaiMoi();
    s.msg = 'x\n'.repeat(100);
    const r = veLoiChuc(s, boGia().bo, s.bl[2]);
    expect(r.h).toBeLessThanOrEqual(s.bl[2].caoToiDa!);
    expect(r.svg).toContain('scale(');
  });
  it('để trống cả ba ô vẫn còn vùng chạm được', () => {
    const s = trangThaiMoi();
    s.to = s.msg = s.from = '  ';
    expect(veLoiChuc(s, boGia().bo, khoi()).h).toBe(40);
  });
});

describe('ảnh photobooth', () => {
  it('ảnh và dòng chữ là <image>, ô trống có người mẫu, đang quay thì để trống', () => {
    const s = trangThaiMoi();
    s.lay = 'four';
    s.ph = ['data:a', 'data:b'];
    const svg = vePhotobooth(s, boGia().bo);
    expect(svg.match(/preserveAspectRatio/g)).toHaveLength(2);
    expect(svg.match(/fill="#f4dfe0"/g)).toHaveLength(2);
    expect(vePhotobooth(s, boGia().bo, { trucTiep: true })).not.toContain('#f4dfe0');
  });
  it('sticker trong ảnh ghép vào thiệp không chọn riêng được', () => {
    expect(vePhotobooth(trangThaiMoi(), boGia().bo, { chamDuoc: false })).not.toContain('data-i');
  });
});
