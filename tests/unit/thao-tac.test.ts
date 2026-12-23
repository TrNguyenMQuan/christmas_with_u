import { describe, expect, it } from 'vitest';
import { monMoi, trangThaiMoi } from '../../src/state';
import { apDungLenh, lenhCho } from '../../src/thao-tac';

const ds = () => [monMoi('hat', 0, 0), monMoi('nose', 0, 0), monMoi('star', 0, 0)];

describe('lệnh trên món đang chọn', () => {
  it('phóng to, thu nhỏ trong giới hạn', () => {
    const d = ds();
    for (let i = 0; i < 40; i++) apDungLenh(d, 0, 'big');
    expect(d[0].s).toBe(2.2);
    for (let i = 0; i < 40; i++) apDungLenh(d, 0, 'small');
    expect(d[0].s).toBe(0.3);
  });
  it('đổi lớp trả về vị trí mới', () => {
    const d = ds();
    expect(apDungLenh(d, 0, 'up')).toBe(1);
    expect(d.map((m) => m.t)).toEqual(['nose', 'hat', 'star']);
    expect(apDungLenh(d, 0, 'dn')).toBe(0);
  });
  it('nhân đôi, xóa, và không quá 40 món', () => {
    const d = ds();
    expect(apDungLenh(d, 1, 'dup')).toBe(3);
    expect(d[3]).toMatchObject({ t: 'nose', x: 18, y: 18 });
    expect(apDungLenh(d, 3, 'del')).toBe(-1);
    expect(d).toHaveLength(3);
    for (let i = 0; i < 100; i++) apDungLenh(d, 0, 'dup');
    expect(d).toHaveLength(40);
  });
  it('khối trên thiệp không xóa được, khối chữ đổi được bề rộng', () => {
    const bl = trangThaiMoi().bl;
    expect(lenhCho(bl[0])).not.toContain('del');
    expect(lenhCho(bl[2])).toContain('wide');
    apDungLenh(bl, 2, 'nar');
    expect(bl[2].w).toBe(410);
  });
});
