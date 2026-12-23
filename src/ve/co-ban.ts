/** Mảnh ghép SVG dùng chung. Chỉ nhận số và mã màu, không bao giờ nhận chữ người dùng nhập. */

/** Pha màu với trắng (a > 0) hoặc đen (a < 0) */
export function mix(h: string, a: number): string {
  const t = a < 0 ? 0 : 255;
  const k = Math.abs(a);
  return '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.substring(i, i + 2), 16) * (1 - k) + t * k).toString(16).padStart(2, '0')).join('');
}

/** Độ sáng 0..255 của mã màu #rrggbb */
export function lum(h: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.substring(i, i + 2), 16));
  return r * 0.3 + g * 0.59 + b * 0.11;
}

/** Lặp một mảnh n lần quanh tâm */
export const lapTron = (n: number, f: string, o = 0) =>
  Array.from({ length: n }, (_, i) => `<g transform="rotate(${((i * 360) / n + o).toFixed(1)})">${f}</g>`).join('');

export const elip = (x: number, y: number, a: number, b: number, f: string) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;

export const duong = (d: string, f: string, s?: string, w = 1.3) =>
  `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;

/** Ảnh vuông cạnh 2r, tâm ở gốc tọa độ */
export const anhGiua = (u: string, r: number) => `<image href="${u}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}"/>`;

export const bienDoi = (o: { x: number; y: number; s: number; r: number; f: number }) =>
  `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) rotate(${o.r}) scale(${(o.s * o.f).toFixed(3)} ${o.s.toFixed(3)})`;
