/**
 * Danh mục bánh, lá và sticker.
 * - kieu 'anh': public/banh/{mã}.webp, hoặc {mã}-{biến thể}.webp nếu có bienThe
 * - kieu 'nhuom': ảnh trắng public/banh/{mã}.webp, nhuộm theo màu chọn
 * - kieu 'vecto': vẽ bằng SVG trong src/ve/sticker.ts
 * nhom: 'la' chỉ dùng trang trí khung; 'banh' và 'sticker' hiện trong bảng chọn.
 */
export interface LoaiTrangTri {
  ten: string;
  nhom: 'la' | 'banh' | 'sticker';
  kieu: 'anh' | 'nhuom' | 'vecto';
  /** Biến thể màu có sẵn ảnh: mã biến thể -> [màu ô chọn, tên màu] */
  bienThe?: Record<string, readonly [mau: string, ten: string]>;
  /** Màu mặc định; có trường này là đổi màu được */
  mau?: string;
}

const danhMuc = {
  pine: { ten: 'Cành thông', nhom: 'la', kieu: 'anh' },
  holly: { ten: 'Ô rô', nhom: 'la', kieu: 'anh' },
  roll: { ten: 'Cinnamon roll', nhom: 'banh', kieu: 'anh' },
  ginger: { ten: 'Bánh gừng', nhom: 'banh', kieu: 'anh' },
  cane: { ten: 'Kẹo gậy', nhom: 'banh', kieu: 'anh' },
  stick: { ten: 'Thanh quế', nhom: 'banh', kieu: 'anh' },
  star: { ten: 'Bánh sao', nhom: 'banh', kieu: 'anh' },
  maca: {
    ten: 'Macaron', nhom: 'banh', kieu: 'anh', mau: 'pink',
    bienThe: { pink: ['#f0a3b8', 'hồng'], green: ['#b5cf9c', 'xanh lá'], choco: ['#8a5136', 'sô-cô-la'], lilac: ['#c3a8dd', 'tím'] },
  },
  donut: {
    ten: 'Donut', nhom: 'banh', kieu: 'anh', mau: 'choco',
    bienThe: { choco: ['#4a2412', 'sô-cô-la'], pink: ['#f08fae', 'hồng'], white: ['#fbf3e4', 'trắng'] },
  },
  ball: {
    ten: 'Quả châu', nhom: 'banh', kieu: 'anh', mau: 'red',
    bienThe: { red: ['#b80f22', 'đỏ'], green: ['#13603a', 'xanh lá'], gold: ['#d9a032', 'vàng'], blue: ['#2c5aa0', 'xanh dương'] },
  },
  hat: { ten: 'Mũ Noel', nhom: 'sticker', kieu: 'anh' },
  antl: { ten: 'Sừng tuần lộc', nhom: 'sticker', kieu: 'anh' },
  nose: { ten: 'Mũi đỏ', nhom: 'sticker', kieu: 'anh' },
  bow: { ten: 'Nơ', nhom: 'sticker', kieu: 'nhuom', mau: '#c4182f' },
  flake: { ten: 'Bông tuyết', nhom: 'sticker', kieu: 'vecto', mau: '#ffffff' },
  heart: { ten: 'Tim', nhom: 'sticker', kieu: 'vecto', mau: '#e0506f' },
} satisfies Record<string, LoaiTrangTri>;

export type MaTrangTri = keyof typeof danhMuc;
export const TRANG_TRI: Record<MaTrangTri, LoaiTrangTri> = danhMuc;
export const CAC_MA = Object.keys(danhMuc) as MaTrangTri[];
/** Những món hiện trong bảng chọn sticker */
export const MA_CHON_DUOC = CAC_MA.filter((k) => TRANG_TRI[k].nhom !== 'la');

export const TOI_DA_MON = 40;
export const TI_LE_NHO_NHAT = 0.3;
export const TI_LE_LON_NHAT = 2.2;
