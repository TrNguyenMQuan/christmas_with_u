/** Nhận biết trình duyệt nằm trong app chat, nơi camera và tải tệp hay bị chặn. */
const DAU_HIEU: readonly [RegExp, string][] = [
  [/\bZalo/i, 'Zalo'],
  [/Messenger|FB_IAB\/MESSENGER|FBAN\/Messenger/i, 'Messenger'],
  [/FBAN|FBAV|FB_IAB|FBIOS/, 'Facebook'],
  [/Instagram/, 'Instagram'],
  [/musical_ly|BytedanceWebview|TikTok|trill_/i, 'TikTok'],
  [/\bLine\//, 'LINE'],
  [/MicroMessenger/, 'WeChat'],
  [/; wv\)/, 'một ứng dụng'],
];

/** Tên app nếu đang mở trong trình duyệt nhúng, null nếu là trình duyệt thường */
export function appChat(ua: string): string | null {
  return DAU_HIEU.find(([mau]) => mau.test(ua))?.[1] ?? null;
}
