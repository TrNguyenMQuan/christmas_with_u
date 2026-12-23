import type { MaTrangTri } from './trang-tri';

export type HoaTiet = 'drip' | 'pipe' | 'dots' | 'strp';

interface Khung {
  ten: string;
  nen: string;
  hoaTiet: HoaTiet;
  /** Ba hình trang trí đặt ở các góc */
  trangTri: readonly [MaTrangTri, MaTrangTri, MaTrangTri];
}

export const KHUNG = {
  roll: { ten: 'Tiệm cinnamon roll', nen: '#e9b980', hoaTiet: 'drip', trangTri: ['roll', 'stick', 'star'] },
  ginger: { ten: 'Bánh gừng', nen: '#93502a', hoaTiet: 'pipe', trangTri: ['ginger', 'star', 'cane'] },
  pine: { ten: 'Rừng thông', nen: '#205c43', hoaTiet: 'dots', trangTri: ['pine', 'holly', 'ball'] },
  snow: { ten: 'Đêm tuyết', nen: '#27477a', hoaTiet: 'dots', trangTri: ['flake', 'ball', 'flake'] },
  candy: { ten: 'Kẹo gậy', nen: '#c4243b', hoaTiet: 'strp', trangTri: ['cane', 'bow', 'maca'] },
} as const satisfies Record<string, Khung>;

export type MaKhung = keyof typeof KHUNG;
