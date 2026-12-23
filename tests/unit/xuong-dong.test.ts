import { describe, expect, it } from 'vitest';
import { xuongDong } from '../../src/ve/xuong-dong';

const xd = (chu: string, rong: number) => xuongDong(chu, rong, (s) => [...s].length);

describe('xuống dòng', () => {
  it('theo từ', () => expect(xd('một hai ba bốn', 7)).toEqual(['một hai', 'ba bốn']));
  it('giữ dòng trống do người dùng xuống dòng', () => expect(xd('a\n\nb', 10)).toEqual(['a', '', 'b']));
  it('cắt từ dài hơn cả dòng', () => expect(xd('ab cdefghij k', 4)).toEqual(['ab', 'cdef', 'ghij', 'k']));
  it('không làm vỡ emoji', () => expect(xd('🎄🎄🎄🎄🎄', 2)).toEqual(['🎄🎄', '🎄🎄', '🎄']));
  it('không lặp vô hạn khi một ký tự rộng hơn cả dòng', () => expect(xd('ab', 0)).toEqual(['a', 'b']));
});
