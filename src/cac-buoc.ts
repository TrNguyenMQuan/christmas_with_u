/** Mỗi bước hiện gì trên sân khấu. Thêm bước: thêm một mục ở đây và một <section id="sN"> trong index.html. */
import { BO_CUC_ANH, KHUNG_HOA, THIEP } from './du-lieu/bo-cuc';
import type { Khoi, Mon, State } from './state';
import { veBoHoa } from './ve/bo-hoa';
import type { BoVe } from './ve/bo-ve';
import { vePhotobooth } from './ve/photobooth';
import { veThiep } from './ve/thiep';

export interface BoiCanhVe {
  chon: number;
  trucTiep: boolean;
  /** Cho nhánh hoa mới hiệu ứng mọc */
  moc: boolean;
}

export interface Buoc {
  ten: string;
  meo: string;
  khung(s: State): readonly [w: number, h: number];
  ve(s: State, bo: BoVe, bc: BoiCanhVe): string;
  /** Những món chạm chọn được, theo đúng thứ tự data-i */
  danhSach(s: State): readonly (Mon | Khoi)[];
}

const khungThiep = () => [THIEP.w, THIEP.h] as const;

export const CAC_BUOC: readonly Buoc[] = [
  {
    ten: 'Bó hoa',
    meo: 'Gõ trên bàn phím hoa, hoặc bàn phím máy tính.',
    khung: () => [KHUNG_HOA.w, KHUNG_HOA.h],
    ve: (s, bo, { moc }) => veBoHoa(s, bo, moc),
    danhSach: () => [],
  },
  {
    ten: 'Chụp ảnh',
    meo: 'Chọn khung trước hay sau khi chụp đều được.',
    khung: (s) => [BO_CUC_ANH[s.lay].w, BO_CUC_ANH[s.lay].h],
    ve: (s, bo, { chon, trucTiep }) => vePhotobooth(s, bo, { chon, trucTiep }),
    danhSach: (s) => s.ps,
  },
  {
    ten: 'Lời chúc',
    meo: 'Xem trước lời chúc trên thiệp.',
    khung: khungThiep,
    ve: (s, bo) => veThiep(s, bo),
    danhSach: () => [],
  },
  {
    ten: 'Tấm thiệp',
    meo: 'Chạm vào từng phần để kéo, phóng to hoặc xoay.',
    khung: khungThiep,
    ve: (s, bo, { chon }) => veThiep(s, bo, chon),
    danhSach: (s) => [...s.bl, ...s.cs],
  },
];

export const BUOC = { boHoa: 0, chupAnh: 1, loiChuc: 2, tamThiep: 3 } as const;
