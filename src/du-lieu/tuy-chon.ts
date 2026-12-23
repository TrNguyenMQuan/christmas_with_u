/** Các lựa chọn hiện trên bảng điều khiển: màu, kiểu chữ, bộ lọc, lời mẫu. */

/** [mã màu, tên đọc cho trình đọc màn hình] */
export type MauCoTen = readonly [ma: string, ten: string];

export const MAU_NO: readonly MauCoTen[] = [
  ['#e0384f', 'đỏ'], ['#f7a3b9', 'hồng'], ['#ffd45e', 'vàng'], ['#5fae7c', 'xanh lá'], ['#7db7f0', 'xanh dương'], ['#ffffff', 'trắng'],
];

export const MAU_NEN_KHUNG: readonly MauCoTen[] = [
  ['#e9b980', 'nâu sữa'], ['#93502a', 'nâu gừng'], ['#205c43', 'xanh thông'], ['#27477a', 'xanh đêm'], ['#c4243b', 'đỏ'], ['#f3c9cf', 'hồng phấn'], ['#fff4e2', 'kem'],
];

export const MAU_CHU: readonly MauCoTen[] = [
  ['#fff3dc', 'kem'], ['#ffb9cf', 'hồng'], ['#ffd45e', 'vàng'], ['#a9dcff', 'xanh nhạt'], ['#7a1c2c', 'đỏ rượu'], ['#1c4b3b', 'xanh thông'], ['#2b2b2b', 'đen'],
];

export const MAU_GIAY: readonly MauCoTen[] = [
  ['#141017', 'đen'], ['#12362a', 'xanh thẫm'], ['#4a1220', 'đỏ rượu'], ['#fffaf2', 'kem'], ['#ffffff', 'trắng'], ['#fbe6e8', 'hồng nhạt'], ['#e5f0e8', 'xanh nhạt'], ['#e3ebf6', 'xanh trời'],
];

/** Màu đổi được của sticker vẽ bằng vector và nơ */
export const MAU_STICKER: readonly MauCoTen[] = [
  ['#c4182f', 'đỏ'], ['#e0506f', 'hồng đậm'], ['#f2a3b7', 'hồng'], ['#ffffff', 'trắng'], ['#f7dfb0', 'kem'], ['#f08a4b', 'cam'], ['#b9a5e2', 'tím'], ['#7fa9dc', 'xanh dương'],
];

/** Chữ tự đổi sang một trong hai màu này khi giấy làm chữ đang chọn khó đọc */
export const CHU_TREN_GIAY_SANG = '#7a1c2c';
export const CHU_TREN_GIAY_TOI = '#fff3dc';

export const BO_LOC = { goc: 'Gốc', am: 'Ấm', phim: 'Phim cũ', bw: 'Đen trắng', hong: 'Hồng' } as const;
export type MaBoLoc = keyof typeof BO_LOC;

/** Tên font và trọng số. Thêm font mới: thêm vào đây và vào tools/tai_font.mjs */
export const KIEU_CHU = { 'Dancing Script': '600', 'Patrick Hand': '400', Lora: '500', Pacifico: '400' } as const;
export type MaFont = keyof typeof KIEU_CHU;
export const FONT_TEN_DUOI_HOA: MaFont = 'Patrick Hand';
export const FONT_GIAO_DIEN = ['600 20px "Baloo 2"', '700 20px "Baloo 2"', '400 16px "Be Vietnam Pro"', '500 16px "Be Vietnam Pro"', '600 16px "Be Vietnam Pro"'] as const;

export const CANH_LE = { start: 'Trái', middle: 'Giữa', end: 'Phải' } as const;
export type CanhLe = keyof typeof CANH_LE;

export const LOI_MAU = {
  to: 'Gửi bạn,',
  msg: 'Chúc bạn một mùa Giáng Sinh ấm như bánh vừa ra lò, có người ngồi cùng và luôn còn chỗ cho món tráng miệng.',
  from: 'Từ mình',
} as const;
export const CHU_DUOI_ANH_MAU = 'Giáng Sinh 2026';

export const TOI_DA_LOI = 220;
/** Số dòng tối đa (tự xuống dòng bằng Enter) trong lời chúc */
export const TOI_DA_DONG = 10;
