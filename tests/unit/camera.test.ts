import { afterEach, describe, expect, it, vi } from 'vitest';
import { Camera, thongBaoLoiCamera } from '../../src/camera';

/** Camera giả: mỗi lần mở trả về một luồng có thể kiểm tra đã tắt chưa */
function gia() {
  const luong: { dung: boolean }[] = [];
  const choTra: (() => void)[] = [];
  const getUserMedia = vi.fn(
    () =>
      new Promise((ok) => {
        const tt = { dung: false };
        luong.push(tt);
        const track = { stop: () => (tt.dung = true), addEventListener: () => {} };
        choTra.push(() => ok({ getTracks: () => [track], getVideoTracks: () => [track] }));
      }),
  );
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
  const video = { srcObject: null, style: {}, play: async () => {} } as unknown as HTMLVideoElement;
  return { cam: new Camera(() => video, () => {}), luong, traLoi: (i: number) => choTra[i](), getUserMedia };
}

afterEach(() => vi.unstubAllGlobals());

describe('camera', () => {
  it('mở rồi đóng thì tắt track', async () => {
    const g = gia();
    const p = g.cam.mo(() => true);
    g.traLoi(0);
    expect(await p).toEqual({ loai: 'mo' });
    g.cam.dong();
    expect(g.luong[0].dung).toBe(true);
    expect(g.cam.luong).toBeNull();
  });
  it('rời bước trong lúc đang hỏi quyền: luồng trả về muộn bị tắt ngay', async () => {
    const g = gia();
    const p = g.cam.mo(() => true);
    g.cam.dong();
    g.traLoi(0);
    expect(await p).toEqual({ loai: 'bo' });
    expect(g.luong[0].dung).toBe(true);
    expect(g.cam.luong).toBeNull();
  });
  it('màn hình không còn cần camera nữa thì tắt', async () => {
    const g = gia();
    const p = g.cam.mo(() => false);
    g.traLoi(0);
    expect(await p).toEqual({ loai: 'bo' });
    expect(g.luong[0].dung).toBe(true);
  });
  it('bấm hai lần: chỉ giữ một luồng', async () => {
    const g = gia();
    const a = g.cam.mo(() => true);
    const b = g.cam.mo(() => true);
    g.traLoi(1);
    g.traLoi(0);
    expect([(await a).loai, (await b).loai]).toEqual(['bo', 'mo']);
    expect([g.luong[0].dung, g.luong[1].dung]).toEqual([true, false]);
  });
  it('trình duyệt không có camera API (HTTP thường, app chat)', async () => {
    vi.stubGlobal('navigator', {});
    const video = { srcObject: null } as unknown as HTMLVideoElement;
    expect(await new Camera(() => video, () => {}).mo(() => true)).toMatchObject({ loai: 'loi', thongBao: expect.stringContaining('HTTPS') });
  });
  it.each([
    ['NotAllowedError', 'bị chặn'],
    ['NotFoundError', 'Không tìm thấy'],
    ['NotReadableError', 'ứng dụng khác'],
    ['KhacError', 'Chưa mở được'],
  ])('%s có câu hướng dẫn riêng và luôn gợi ý chọn ảnh', (ten, mong) => {
    const loi = Object.assign(new Error(), { name: ten });
    expect(thongBaoLoiCamera(loi)).toContain(mong);
    expect(thongBaoLoiCamera(loi)).toContain('chọn ảnh');
  });
});
