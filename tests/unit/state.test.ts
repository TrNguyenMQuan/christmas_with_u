import { describe, expect, it } from 'vitest';
import { datGoiY, khoiPhuc, LichSu, monMoi, phanCanLuu, trangThaiMoi } from '../../src/state';

describe('hoàn tác', () => {
  it('trả lại cả bố cục, màu chữ, màu giấy và vị trí', () => {
    const s = trangThaiMoi();
    const ls = new LichSu();
    const truoc = structuredClone(phanCanLuu(s));
    ls.chup(s);
    s.lay = 'four';
    s.ink = '#000000';
    s.cp = '#ffffff';
    s.fil = 'bw';
    datGoiY(s, 'b');
    expect(ls.lui(s)).toBe(true);
    expect(phanCanLuu(s)).toEqual(truoc);
    expect(ls.lui(s)).toBe(false);
  });
  it('không đụng tới ảnh gốc và chữ đang gõ', () => {
    const s = trangThaiMoi();
    const ls = new LichSu();
    ls.chup(s);
    s.raw = [{} as HTMLCanvasElement];
    s.msg = 'mới';
    ls.lui(s);
    expect(s.raw).toHaveLength(1);
    expect(s.msg).toBe('mới');
  });
  it('nhớ tối đa 60 bước', () => {
    const s = trangThaiMoi();
    const ls = new LichSu();
    for (let i = 0; i < 100; i++) ls.chup(s);
    let n = 0;
    while (ls.lui(s)) n++;
    expect(n).toBe(60);
  });
});

describe('khôi phục nháp', () => {
  const vong = (s: ReturnType<typeof trangThaiMoi>) => khoiPhuc(JSON.parse(JSON.stringify(phanCanLuu(s))));

  it('đọc lại đúng những gì đã lưu', () => {
    const s = trangThaiMoi('Thảo');
    s.lay = 'strip';
    datGoiY(s, 'c');
    s.bl[2].w = 300;
    s.cs = [monMoi('maca', 1, 2, 1, 0, 'green'), monMoi('heart', 3, 4)];
    s.rib = null;
    s.tag = null;
    s.cth = 'snow';
    expect(phanCanLuu(vong(s))).toEqual(phanCanLuu(s));
  });
  it.each([null, 3, 'abc', [], {}])('dữ liệu hỏng %j thì dùng mặc định', (du) => expect(khoiPhuc(du).th).toBe('roll'));
  it('bỏ lựa chọn không còn tồn tại và giá trị lạ', () => {
    const s = khoiPhuc({
      th: 'khung-da-xoa',
      lay: 'toString',
      ink: 'red" onload="x',
      cth: '__proto__',
      ps: [{ t: 'sticker-da-xoa', x: 1, y: 1, s: 1, r: 0 }, { t: 'heart', x: 1, y: 1, s: 99, r: 0, c: '"><x' }],
      bl: [{ k: 'text' }],
      name: 'a'.repeat(500),
    });
    expect([s.th, s.lay, s.ink, s.cth]).toEqual(['roll', 'one', '#fff3dc', null]);
    expect(s.ps).toEqual([{ t: 'heart', x: 1, y: 1, s: 2.2, r: 0, c: '#e0506f', f: 1 }]);
    expect(s.bl.map((b) => b.k)).toEqual(['photo', 'bq', 'text']);
    expect(s.name).toHaveLength(30);
  });
  it('không lưu ảnh vào phần trạng thái', () => {
    expect(Object.keys(phanCanLuu(trangThaiMoi()))).not.toEqual(expect.arrayContaining(['raw']));
    expect(Object.keys(phanCanLuu(trangThaiMoi()))).not.toEqual(expect.arrayContaining(['ph']));
  });
});
