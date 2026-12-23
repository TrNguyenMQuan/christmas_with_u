/** Kích thước và bố cục. Đơn vị là tọa độ SVG. */

export const KHUNG_HOA = { w: 400, h: 500 } as const;
export const THIEP = { w: 600, h: 840 } as const;
export const ANH_XUAT = { w: 1500, h: 2100 } as const;

/** Một ô ảnh: x, y, rộng, cao */
export type O = readonly [x: number, y: number, w: number, h: number];

interface BoCucAnh {
  ten: string;
  w: number;
  h: number;
  o: readonly O[];
  coChu: number;
}

export const BO_CUC_ANH = {
  one: { ten: '1 ảnh', w: 400, h: 480, o: [[36, 40, 328, 350]], coChu: 32 },
  four: { ten: '4 ảnh', w: 400, h: 480, o: [[34, 38, 161, 176], [205, 38, 161, 176], [34, 224, 161, 176], [205, 224, 161, 176]], coChu: 32 },
  strip: { ten: 'Dải 3 ảnh', w: 270, h: 720, o: [[30, 36, 210, 190], [30, 238, 210, 190], [30, 440, 210, 190]], coChu: 25 },
} as const satisfies Record<string, BoCucAnh>;

export type MaBoCuc = keyof typeof BO_CUC_ANH;

interface ViTri {
  x: number;
  y: number;
  s: number;
  r: number;
}

interface GoiY {
  ten: string;
  anh: ViTri;
  hoa: ViTri;
  /** w: bề rộng cột chữ; caoToiDa: cao hơn mức này thì chữ tự thu nhỏ. Giữ y + caoToiDa / 2 <= 790, nằm trong viền trong (794) */
  loi: ViTri & { w: number; caoToiDa: number };
}

export const GOI_Y = {
  a: { ten: 'Ảnh lớn', anh: { x: 208, y: 262, s: 0.84, r: -3 }, hoa: { x: 438, y: 400, s: 0.63, r: 4 }, loi: { x: 300, y: 662, s: 1, r: 0, w: 440, caoToiDa: 256 } },
  b: { ten: 'Hoa ở giữa', anh: { x: 180, y: 620, s: 0.68, r: -4 }, hoa: { x: 300, y: 255, s: 0.88, r: 0 }, loi: { x: 430, y: 620, s: 1, r: 0, w: 240, caoToiDa: 340 } },
  c: { ten: 'Cân đôi', anh: { x: 182, y: 268, s: 0.66, r: -2 }, hoa: { x: 432, y: 268, s: 0.63, r: 2 }, loi: { x: 300, y: 630, s: 1, r: 0, w: 440, caoToiDa: 320 } },
} as const satisfies Record<string, GoiY>;

export type MaGoiY = keyof typeof GOI_Y;

/** Ảnh dải dọc cao hơn nên đặt thấp hơn và thu nhỏ hơn trên thiệp */
export const DAI_DOC = { dichY: 20, tiLe: 0.7 } as const;
