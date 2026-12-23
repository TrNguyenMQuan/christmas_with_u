import { describe, expect, it } from 'vitest';
import { chinhMau } from '../../src/anh';
import { KHOA_HOA, KHOA_TRANG_TRI } from '../../src/assets';
import { GOI_Y } from '../../src/du-lieu/bo-cuc';
import { KHUNG } from '../../src/du-lieu/khung';
import { TRANG_TRI } from '../../src/du-lieu/trang-tri';
import { appChat } from '../../src/trinh-duyet';

describe('chỉnh màu ảnh', () => {
  const diem = () => new Uint8ClampedArray([200, 100, 50, 255]);
  it('gốc giữ nguyên', () => {
    const a = diem();
    chinhMau(a, 'goc');
    expect([...a]).toEqual([200, 100, 50, 255]);
  });
  it('đen trắng cho ba kênh bằng nhau, giữ độ trong', () => {
    const a = diem();
    chinhMau(a, 'bw');
    expect(a[0]).toBe(a[1]);
    expect(a[1]).toBe(a[2]);
    expect(a[3]).toBe(255);
  });
});

describe('nhận biết app chat', () => {
  it.each([
    ['Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36 Zalo android/1', 'Zalo'],
    ['Mozilla/5.0 (iPhone) Mobile/15E148 [FBAN/MessengerForiOS;FBAV/1]', 'Messenger'],
    ['Mozilla/5.0 (Linux; Android 14; wv) Mobile [FB_IAB/FB4A;FBAV/1]', 'Facebook'],
    ['Mozilla/5.0 (iPhone) Mobile/15E148 Instagram 300', 'Instagram'],
    ['Mozilla/5.0 (Linux; Android 14) musical_ly_2023 BytedanceWebview', 'TikTok'],
    ['Mozilla/5.0 (Linux; Android 14; wv) Version/4.0 Chrome/130 Mobile', 'một ứng dụng'],
  ])('%s', (ua, ten) => expect(appChat(ua)).toBe(ten));

  it.each([
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/150.0.0.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/150.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0) Chrome/150.0.0.0 Safari/537.36 Edg/150',
  ])('trình duyệt thường: %s', (ua) => expect(appChat(ua)).toBeNull());
});

describe('dữ liệu khớp với tài nguyên trong public/', () => {
  const co = Object.keys(import.meta.glob('../../public/{hoa,banh}/*.webp')).map((p) => p.replace('../../public/', '').replace('.webp', ''));
  it('mọi ảnh được khai đều có tệp, và không có tệp thừa', () => expect([...KHOA_HOA, ...KHOA_TRANG_TRI].sort()).toEqual(co.sort()));
  it('khung chỉ dùng hình trang trí có trong danh mục', () => {
    for (const k of Object.values(KHUNG)) for (const t of k.trangTri) expect(TRANG_TRI).toHaveProperty(t);
  });
});

describe('bố cục gợi ý', () => {
  it.each(Object.entries(GOI_Y))('cột chữ của bố cục %s cao tối đa vẫn nằm trong viền trong (y = 794)', (_, g) => {
    expect(g.loi.y + (g.loi.caoToiDa * g.loi.s) / 2).toBeLessThanOrEqual(794);
  });
});
