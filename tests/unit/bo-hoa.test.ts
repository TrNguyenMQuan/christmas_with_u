import { describe, expect, it } from 'vitest';
import { trangThaiMoi } from '../../src/state';
import { cacChu, chuCoHoa, veBoHoa } from '../../src/ve/bo-hoa';
import { boGia } from './bo-gia';

const nhanh = (svg: string) => svg.match(/<g transform="rotate\([^>]*><g[^>]*><image [^>]*><\/g><\/g>/g) ?? [];
const ve = (ten: string) => veBoHoa(trangThaiMoi(ten), boGia().bo);

describe('tên thành chữ cái', () => {
  it.each([
    ['Thảo', 'THAO'],
    ['Đỗ', 'DO'],
    ['đặng', 'DANG'],
    ['Ngọc Hân', 'NGOCHAN'],
    ['An 🎄 2026 !!!', 'AN'],
    ['', ''],
  ])('%s -> %s', (ten, mong) => expect(cacChu(ten).join('')).toBe(mong));

  it('chữ dạng tổ hợp (NFD) cho cùng kết quả', () => expect(cacChu('Thảo'.normalize('NFD'))).toEqual(cacChu('Thảo'.normalize('NFC'))));
  it('chỉ 20 chữ đầu có hoa', () => expect(chuCoHoa('abcdefghijklmnopqrstuvwxyz').join('')).toBe('ABCDEFGHIJKLMNOPQRST'));
});

describe('bó hoa', () => {
  it('mỗi chữ một nhánh', () => {
    expect(nhanh(ve('Thảo'))).toHaveLength(4);
    expect(nhanh(ve('Đỗ'))).toHaveLength(2);
    expect(nhanh(ve('abcdefghijklmnopqrstuvwxyz'))).toHaveLength(20);
    expect(ve('')).toBe('');
  });
  it('cùng tên thì cùng bó', () => expect(ve('Ngọc Hân')).toBe(ve('Ngọc Hân')));
  it('thêm chữ không làm nhánh cũ đổi chỗ', () => {
    const truoc = nhanh(ve('Ngọc'));
    expect(nhanh(ve('Ngọc Hân')).slice(0, truoc.length)).toEqual(truoc);
  });
  it('tên hiển thị được vẽ thành ảnh, không nối vào SVG', () => {
    const { bo, yeuCau } = boGia();
    const svg = veBoHoa(trangThaiMoi('<b>Lan</b>'), bo);
    expect(svg).not.toContain('<b>');
    expect(yeuCau.map((y) => y.chu)).toContain('<b>Lan</b>');
  });
  it('tên dài được thu nhỏ cho vừa một dòng', () => {
    const { bo, yeuCau } = boGia();
    veBoHoa(trangThaiMoi('Nguyễn Hoàng Bảo Ngọc An Nhiên'), bo);
    expect(yeuCau.at(-1)!.co).toBeLessThan(30);
  });
  it('tắt nơ và tắt tên', () => {
    const s = trangThaiMoi('Lan');
    s.rib = null;
    s.tag = null;
    const svg = veBoHoa(s, boGia().bo);
    expect(svg).not.toContain('hoa/no');
    expect(svg).not.toContain('y="452"');
  });
});
