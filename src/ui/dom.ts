export const $ = <T extends Element = HTMLElement>(id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Thiếu phần tử #${id} trong index.html`);
  return el as unknown as T;
};

/** Nút được bấm trong một nhóm nút */
export const nutBam = (e: Event) => (e.target as Element).closest('button');

/** Gán giá trị ô nhập chỉ khi khác, để không phá bộ gõ tiếng Việt đang gõ dở */
export function datGiaTri(o: HTMLInputElement | HTMLTextAreaElement, v: string): void {
  if (o.value !== v) o.value = v;
}
