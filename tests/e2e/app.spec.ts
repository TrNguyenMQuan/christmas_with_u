import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// Test riêng của app thật (prototype không có những tính năng này). Chạy bằng `npm run e2e`.
test.skip(!process.env.APP, 'chỉ dành cho app thật');

const buoc = (n: number) => `#tabs button:nth-child(${n})`;
const HOA = '#sv > g';
/** Ảnh chụp hoặc chọn vào, nằm trực tiếp trong khung ảnh */
const ANH = '#sv > image[preserveAspectRatio]';
const ANH_TREN_THIEP = '#sv [data-i="0"] image[preserveAspectRatio]';

async function moTrang(page: Page) {
  await page.goto('/');
  await expect(page.locator('#kb button').first()).toBeVisible();
}

/** Một ảnh PNG một màu để thử nút chọn ảnh */
async function anhThu(page: Page, mau: string, ten = 'a.png') {
  const b64 = await page.evaluate((m) => {
    const c = document.createElement('canvas');
    c.width = 600;
    c.height = 800;
    const g = c.getContext('2d')!;
    g.fillStyle = m;
    g.fillRect(0, 0, 600, 800);
    return c.toDataURL('image/png').split(',')[1];
  }, mau);
  return { name: ten, mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') };
}

async function luuThiep(page: Page): Promise<Buffer> {
  const [tep] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
  return readFile(await tep.path());
}

/** Đọc vài điểm ảnh của PNG đã xuất, tọa độ theo thiệp 600x840 */
function diemAnh(page: Page, png: Buffer, diem: [number, number][]) {
  return page.evaluate(
    async ({ b64, diem }) => {
      const m = new Image();
      m.src = 'data:image/png;base64,' + b64;
      await m.decode();
      const c = document.createElement('canvas');
      c.width = m.width;
      c.height = m.height;
      const g = c.getContext('2d')!;
      g.drawImage(m, 0, 0);
      return diem.map(([x, y]) => [...g.getImageData(x * 2.5, y * 2.5, 1, 1).data].slice(0, 3));
    },
    { b64: png.toString('base64'), diem },
  );
}

/** Ghi lại mọi luồng camera để kiểm tra đã tắt hết chưa */
const theoDoiCamera = (page: Page) =>
  page.addInitScript(() => {
    const goc = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    const luong: MediaStream[] = [];
    Object.assign(window, { __luong: luong });
    navigator.mediaDevices.getUserMedia = async (c) => {
      const s = await goc(c);
      luong.push(s);
      return s;
    };
  });
const cameraConChay = (page: Page) =>
  page.evaluate(() => (window as any).__luong.flatMap((s: MediaStream) => s.getTracks()).filter((t: MediaStreamTrack) => t.readyState === 'live').length);

test('riêng tư: cả luồng không gọi ra ngoài, không lỗi console hay CSP', async ({ page, baseURL }) => {
  const loi: string[] = [];
  const request: { url: string; method: string }[] = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && loi.push(m.text()));
  page.on('pageerror', (e) => loi.push(e.message));
  page.on('request', (r) => request.push({ url: r.url(), method: r.method() }));

  await moTrang(page);
  await page.fill('#ten', 'Bí Mật');
  await page.click(buoc(2));
  await page.click('#cam');
  await page.click('#shot');
  await expect(page.locator('#cam')).toBeVisible({ timeout: 15_000 });
  await page.click(buoc(3));
  await page.fill('#msg', 'lời nhắn riêng');
  await page.click(buoc(4));
  await luuThiep(page);

  const ngoai = request.filter((r) => !r.url.startsWith(baseURL!) && !/^(blob|data):/.test(r.url));
  expect(ngoai).toEqual([]);
  expect(request.filter((r) => r.method !== 'GET')).toEqual([]);
  expect(request.filter((r) => r.url.startsWith(baseURL!) && r.url.includes('?'))).toEqual([]);
  expect(loi).toEqual([]);
});

test('SVG xuất là XML hợp lệ và không chứa chữ người dùng dưới dạng mã', async ({ page }) => {
  await page.addInitScript(() => {
    const goc = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (b) => {
      if (b instanceof Blob && b.type === 'image/svg+xml') b.text().then((t) => Object.assign(window, { __svg: t }));
      return goc(b);
    };
  });
  let hopThoai = 0;
  page.on('dialog', (d) => (hopThoai++, d.dismiss()));
  await moTrang(page);
  await page.fill('#ten', '<img src=x>"&');
  await page.click(buoc(3));
  await page.fill('#to', '"><script>alert(1)</script>');
  await page.fill('#msg', '</svg> & <image href="http://vi.du/x.png"/> 🎄');
  await page.click(buoc(4));
  await luuThiep(page);

  const svg = await page.evaluate(() => (window as any).__svg as string);
  expect(svg.startsWith('<svg xmlns=')).toBe(true);
  expect(svg).not.toContain('blob:');
  expect(svg).not.toContain('<script');
  expect(svg).not.toContain('vi.du');
  const loiXml = await page.evaluate((s) => new DOMParser().parseFromString(s, 'image/svg+xml').querySelector('parsererror')?.textContent ?? null, svg);
  expect(loiXml).toBeNull();
  expect(hopThoai).toBe(0);
});

test('ảnh xuất có đủ lớp: giấy, khung, ảnh chọn vào, hoa và chữ', async ({ page }) => {
  await moTrang(page);
  await page.fill('#ten', 'N');
  await page.click(buoc(2));
  await page.setInputFiles('#file', await anhThu(page, '#0000ff'));
  await expect(page.locator(ANH)).toHaveCount(1);
  await page.click(buoc(4));
  const png = await luuThiep(page);

  const [giay, khung, anh] = await diemAnh(page, png, [[300, 505], [20, 420], [170, 310]]);
  expect(giay).toEqual([0x14, 0x10, 0x17]); // giấy đen
  expect(khung).toEqual([0xe9, 0xb9, 0x80]); // khung cinnamon roll
  expect(anh[2]).toBeGreaterThan(240); // ảnh xanh dương đã chọn
  expect(anh[0]).toBeLessThan(20);

  // Vùng lời chúc phải có điểm chữ màu kem, vùng bó hoa phải có điểm khác màu giấy
  const coChu = await diemAnh(page, png, Array.from({ length: 400 }, (_, i) => [100 + i, 694] as [number, number]));
  expect(coChu.filter(([r, g]) => r > 200 && g > 190).length).toBeGreaterThan(10);
  const coHoa = await diemAnh(page, png, Array.from({ length: 120 }, (_, i) => [380 + i, 385] as [number, number]));
  expect(coHoa.filter(([r, g, b]) => r + g + b > 150).length).toBeGreaterThan(3);
});

test('tên quá 20 chữ hoặc 30 ký tự được báo rõ', async ({ page }) => {
  await moTrang(page);
  await page.fill('#ten', 'abcdefghijklmnopqrstuvwxy');
  await expect(page.locator(HOA)).toHaveCount(20);
  await expect(page.locator('#ten-luu-y')).toContainText('5 chữ cuối không có hoa');
  await page.fill('#ten', '');
  await page.locator('#ten').pressSequentially('A B C D E F G H I J K L M N O P Q');
  await expect(page.locator('#ten')).toHaveValue('A B C D E F G H I J K L M N O ');
  await expect(page.locator('#ten-luu-y')).toContainText('30 ký tự');
  await page.fill('#ten', 'Lan');
  await expect(page.locator('#ten-luu-y')).toBeEmpty();
});

test('bàn phím hoa dừng ở 20 nhánh', async ({ page }) => {
  await moTrang(page);
  await page.fill('#ten', 'abcdefghijklmnopqrst');
  await page.click('#kb [data-k=A]');
  await expect(page.locator('#ten')).toHaveValue('abcdefghijklmnopqrst');
  await expect(page.locator('#ten-luu-y')).toContainText('đủ 20 nhánh');
});

test('tải lại trang giữ nguyên ảnh, lời chúc và bước đang làm', async ({ page }) => {
  await moTrang(page);
  await page.click(buoc(2));
  await page.click('#lay button:nth-child(2)');
  const mau = ['#ff0000', '#00ff00', '#0000ff', '#ffff00'];
  await page.setInputFiles('#file', await Promise.all(mau.map((m, i) => anhThu(page, m, `${i}.png`))));
  await expect(page.locator(ANH)).toHaveCount(4);
  await page.click(buoc(3));
  await page.fill('#msg', 'còn nguyên nhé');
  await page.click(buoc(4));
  await page.waitForTimeout(1000);
  await page.reload();

  await expect(page.locator(buoc(4))).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(ANH_TREN_THIEP)).toHaveCount(4);
  await expect(page.locator('#msg')).toHaveValue('còn nguyên nhé');
  // Ảnh gốc được giữ: đổi bố cục vẫn đủ
  await page.click(buoc(2));
  await page.click('#lay button:nth-child(3)');
  await expect(page.locator(ANH)).toHaveCount(3);
});

test('làm thiệp cho người tiếp theo xóa sạch, kể cả sau khi tải lại', async ({ page }) => {
  await moTrang(page);
  await page.fill('#ten', 'Người Trước');
  await page.click(buoc(2));
  await page.setInputFiles('#file', await anhThu(page, '#ff0000'));
  await expect(page.locator(ANH)).toHaveCount(1);
  await page.click(buoc(3));
  await page.fill('#msg', 'bí mật');
  await page.click(buoc(4));
  await luuThiep(page);
  await expect(page.locator('#out')).toBeVisible();

  await page.click('#again');
  await expect(page.locator('#again')).toContainText('Chạm lần nữa');
  await page.click('#again');

  const kiemTra = async () => {
    await expect(page.locator(buoc(1))).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#ten')).toHaveValue('');
    await expect(page.locator('#msg')).not.toHaveValue('bí mật');
    await expect(page.locator('#out')).not.toHaveAttribute('src', /./);
    await page.click(buoc(2));
    await expect(page.locator(ANH)).toHaveCount(0);
    await page.click(buoc(1));
  };
  await kiemTra();
  await page.waitForTimeout(1000);
  await page.reload();
  await expect(page.locator('#kb button').first()).toBeVisible();
  await kiemTra();

  const trongKho = await page.evaluate(
    () =>
      new Promise<string>((ok) => {
        const mo = indexedDB.open('thiep-nhap');
        mo.onsuccess = () => {
          const y = mo.result.transaction('nhap').objectStore('nhap').getAll();
          y.onsuccess = () => ok(JSON.stringify(y.result));
        };
      }),
  );
  expect(trongKho).not.toContain('bí mật');
  expect(trongKho).not.toContain('Người Trước');
  expect(trongKho).not.toContain('data:image');
});

test('chạm không tạo bước hoàn tác; kéo thì hoàn tác được', async ({ page }) => {
  await moTrang(page);
  await page.click(buoc(4));
  const khoi = page.locator('#sv [data-i="2"]');
  const truoc = await khoi.getAttribute('transform');
  await khoi.click();
  await expect(page.locator('[data-a=big]')).toBeVisible();
  await expect(page.locator('[data-a=undo]')).toHaveCount(0);

  const o = (await khoi.boundingBox())!;
  await page.mouse.move(o.x + o.width / 2, o.y + o.height / 2);
  await page.mouse.down();
  await page.mouse.move(o.x + o.width / 2 + 40, o.y + o.height / 2 - 60, { steps: 5 });
  await page.mouse.up();
  await expect(khoi).not.toHaveAttribute('transform', truoc!);
  await page.click('[data-a=undo]');
  await expect(khoi).toHaveAttribute('transform', truoc!);
});

test('bàn phím: chọn, di chuyển, xóa và hoàn tác sticker', async ({ page }) => {
  await moTrang(page);
  await page.click(buoc(2));
  const mon = page.locator('#sv [data-i]');
  await expect(mon).toHaveCount(1);
  await page.focus('#sv');
  await page.keyboard.press('Enter');
  await expect(page.locator('#noi')).toContainText('Mũ Noel');
  const truoc = await mon.getAttribute('transform');
  await page.keyboard.press('ArrowRight');
  await expect(mon).not.toHaveAttribute('transform', truoc!);
  await page.keyboard.press('Delete');
  await expect(mon).toHaveCount(0);
  await page.click('[data-a=undo]');
  await expect(mon).toHaveCount(1);
});

test('nút công cụ giữ tiêu điểm sau khi bấm bằng bàn phím', async ({ page }) => {
  await moTrang(page);
  await page.click(buoc(4));
  await page.focus('#sv');
  await page.keyboard.press('Enter');
  await page.focus('[data-a=big]');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-a=big]')).toBeFocused();
});

test('giấy sáng làm chữ tự đổi màu; hoàn tác trả lại cả hai', async ({ page }) => {
  await moTrang(page);
  await page.click(buoc(4));
  await page.click('#cp [data-v="#ffffff"]');
  await expect(page.locator('#ink [data-v="#7a1c2c"]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('[data-a=undo]');
  await expect(page.locator('#ink [data-v="#fff3dc"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cp [data-v="#141017"]')).toHaveAttribute('aria-pressed', 'true');
});

test('lời chúc dài: tối đa 10 dòng và nằm trong viền trong của thiệp', async ({ page }) => {
  await moTrang(page);
  await page.click(buoc(3));
  await page.fill('#msg', '');
  await page.locator('#msg').focus();
  for (let i = 0; i < 15; i++) await page.keyboard.press('Enter');
  expect((await page.inputValue('#msg')).split('\n')).toHaveLength(10);
  await page.fill('#msg', 'Chúc mừng Giáng Sinh\n'.repeat(12));
  expect((await page.inputValue('#msg')).split('\n').length).toBeLessThanOrEqual(10);

  const kiemTra = async () => {
    await page.click(buoc(4));
    for (const n of [1, 2, 3]) {
      await page.click(`#pre button:nth-child(${n})`);
      const chu = (await page.locator('#sv [data-i="2"]').boundingBox())!;
      const thiep = (await page.locator('#sv').boundingBox())!;
      expect(chu.y).toBeGreaterThanOrEqual(thiep.y);
      // Viền vàng bên trong ở y = 794 trên thiệp cao 840
      expect(chu.y + chu.height).toBeLessThanOrEqual(thiep.y + (thiep.height * 794) / 840);
    }
  };
  await kiemTra();
  await page.click(buoc(3));
  await page.fill('#msg', 'Chúc bạn một mùa Giáng Sinh thật ấm áp, bình yên và ngập tràn tiếng cười. '.repeat(3));
  for (const font of ['Dancing Script', 'Patrick Hand', 'Lora', 'Pacifico']) {
    await page.click(buoc(3));
    await page.click(`#font [data-v="${font}"]`);
    await kiemTra();
  }
});

test('chụp dải 3 ảnh rồi camera tự tắt', async ({ page }) => {
  await theoDoiCamera(page);
  await moTrang(page);
  await page.click(buoc(2));
  await page.click('#lay button:nth-child(3)');
  await page.click('#cam');
  await page.click('#shot');
  await expect(page.locator(ANH)).toHaveCount(3, { timeout: 20_000 });
  await expect(page.locator('#cam')).toBeVisible();
  expect(await cameraConChay(page)).toBe(0);
});

test('camera tắt khi ẩn tab, khi rời bước, và khi đang đếm', async ({ page }) => {
  await theoDoiCamera(page);
  await moTrang(page);
  await page.click(buoc(2));

  await page.click('#cam');
  await expect(page.locator('#shot')).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
  });
  await expect(page.locator('#cam')).toBeVisible();
  expect(await cameraConChay(page)).toBe(0);

  await page.click('#cam');
  await page.click('#shot');
  await page.click(buoc(3));
  expect(await cameraConChay(page)).toBe(0);
  await page.waitForTimeout(3500);
  await page.click(buoc(2));
  await expect(page.locator(ANH)).toHaveCount(0);
});

test('camera bị chặn: báo đúng lý do và vẫn chọn được ảnh', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('', 'NotAllowedError'));
  });
  await moTrang(page);
  await page.click(buoc(2));
  await page.click('#cam');
  await expect(page.locator('#err')).toContainText('bị chặn');
  await expect(page.locator('#cam')).toBeEnabled();
  await page.setInputFiles('#file', await anhThu(page, '#ff0000'));
  await expect(page.locator(ANH)).toHaveCount(1);
});

test('tệp không phải ảnh thì báo, không hỏng gì', async ({ page }) => {
  await moTrang(page);
  await page.click(buoc(2));
  await page.setInputFiles('#file', { name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('không phải ảnh') });
  await expect(page.locator('#err')).toContainText('Không đọc được ảnh');
  await expect(page.locator(ANH)).toHaveCount(0);
});

test('mất mạng sau khi tải xong vẫn làm và lưu được thiệp', async ({ page, context }) => {
  await moTrang(page);
  await page.click(buoc(2));
  await expect(page.locator('#gS button').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await context.setOffline(true);
  await page.setInputFiles('#file', await anhThu(page, '#ff0000'));
  await page.click('#th button:nth-child(5)');
  await page.click(buoc(4));
  const png = await luuThiep(page);
  expect(png.subarray(1, 4).toString()).toBe('PNG');
});

test('không tải được hoa thì có nút thử lại', async ({ page }) => {
  await page.route('**/hoa/**', (r) => r.abort());
  await page.goto('/');
  await expect(page.locator('#cho-lai')).toBeVisible();
  await page.unroute('**/hoa/**');
  await page.click('#cho-lai');
  await expect(page.locator('#kb button').first()).toBeVisible();
  await expect(page.locator('#cho')).toBeHidden();
});

test('không tải được bánh thì báo và thử lại được', async ({ page }) => {
  await page.route('**/banh/**', (r) => r.abort());
  await moTrang(page);
  await expect(page.locator('#thieu')).toBeVisible();
  await page.unroute('**/banh/**');
  await page.click('#thieu-lai');
  await expect(page.locator('#thieu')).toBeHidden();
  await page.click(buoc(2));
  await expect(page.locator('#gS button')).toHaveCount(14);
});

test('mở trong app chat thì có hướng dẫn mở ngoài', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, userAgent: 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 Zalo iOS/1' });
  const page = await ctx.newPage();
  await moTrang(page);
  await expect(page.locator('#nhac')).toContainText('Zalo');
  await page.click('#nhac-dong');
  await expect(page.locator('#nhac')).toBeHidden();
  await ctx.close();
});

test('trình duyệt thường không hiện lời nhắc', async ({ page }) => {
  await moTrang(page);
  await expect(page.locator('#nhac')).toBeHidden();
});

test('xem như người nhận: phong bì mở ra', async ({ page }) => {
  await moTrang(page);
  await page.click(buoc(4));
  await page.click('#view');
  await expect(page.locator('#env')).toBeVisible();
  await page.click('#env');
  await expect(page.locator('#env')).toBeHidden();
});

test('chụm hai ngón phóng to ảnh trên thiệp', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'cần màn hình cảm ứng');
  await moTrang(page);
  await page.click(buoc(4));
  const khoi = page.locator('#sv [data-i="0"]');
  const tiLe = async () => Number((await khoi.getAttribute('transform'))!.match(/scale\(([\d.]+)/)![1]);
  const truoc = await tiLe();
  const o = (await khoi.boundingBox())!;
  const x = o.x + o.width / 2;
  const y = o.y + o.height / 2;
  const cdp = await page.context().newCDPSession(page);
  const cham = (type: string, d: number) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints: type === 'touchEnd' ? [] : [{ x: x - d, y, id: 1 }, { x: x + d, y, id: 2 }],
    });
  await cham('touchStart', 20);
  for (const d of [24, 28, 32]) await cham('touchMove', d);
  await cham('touchEnd', 0);
  expect(await tiLe()).toBeGreaterThan(truoc * 1.3);
  await expect(page.locator('[data-a=undo]')).toBeVisible();
});

test('kéo bằng một ngón trên màn hình cảm ứng, hết kéo thì món đứng yên', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'cần màn hình cảm ứng');
  await moTrang(page);
  await page.click(buoc(4));
  const khoi = page.locator('#sv [data-i="2"]');
  const truoc = (await khoi.boundingBox())!;
  const x = truoc.x + truoc.width / 2;
  const y = truoc.y + truoc.height / 2;
  const cdp = await page.context().newCDPSession(page);
  const cham = (type: 'touchStart' | 'touchMove' | 'touchEnd', dy: number) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: y - dy, id: 1 }] });
  const cuon = await page.evaluate(() => scrollY);
  await cham('touchStart', 0);
  for (const dy of [15, 30, 45, 60]) await cham('touchMove', dy);
  await cham('touchEnd', 0);
  const sau = (await khoi.boundingBox())!;
  expect(truoc.y - sau.y).toBeGreaterThan(40);
  expect(await page.evaluate(() => scrollY)).toBe(cuon);
  await expect(page.locator('[data-a=undo]')).toBeVisible();
});

test('rộng 360px không cuộn ngang ở cả 4 bước, kể cả khi đang chọn món', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await moTrang(page);
  for (const n of [1, 2, 3, 4]) {
    await page.click(buoc(n));
    if (n === 4) {
      await page.focus('#sv');
      await page.keyboard.press('Enter');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('nháp có số bước hỏng vẫn mở được trang', async ({ page }) => {
  await moTrang(page);
  await page.fill('#ten', 'Lan');
  await page.waitForTimeout(800);
  await page.evaluate(
    () =>
      new Promise<void>((ok) => {
        const mo = indexedDB.open('thiep-nhap');
        mo.onsuccess = () => {
          const t = mo.result.transaction('nhap', 'readwrite');
          t.objectStore('nhap').put({ v: 1, buoc: 99, s: { name: 'Lan' } }, 'trang-thai');
          t.oncomplete = () => ok();
        };
      }),
  );
  await page.reload();
  await expect(page.locator(buoc(1))).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(HOA)).toHaveCount(3);
});

test('đổi bố cục hoặc hoàn tác làm đủ ô thì camera tắt', async ({ page }) => {
  await theoDoiCamera(page);
  await moTrang(page);
  await page.click(buoc(2));
  await page.setInputFiles('#file', await anhThu(page, '#ff0000'));
  await expect(page.locator(ANH)).toHaveCount(1);

  await page.click('#lay button:nth-child(2)');
  await page.click('#cam');
  await expect(page.locator('#shot')).toBeVisible();
  await page.click('#lay button:nth-child(1)');
  await expect(page.locator('#cam')).toBeVisible();
  expect(await cameraConChay(page)).toBe(0);

  await page.click('#lay button:nth-child(2)');
  await page.click('#cam');
  await expect(page.locator('#shot')).toBeVisible();
  await page.click('[data-a=undo]');
  await expect(page.locator('#cam')).toBeVisible();
  expect(await cameraConChay(page)).toBe(0);
});

test('màn chờ chỉ ẩn khi giao diện đã bấm và gõ được', async ({ page }) => {
  await page.route('**/fonts/**', async (r) => {
    await new Promise((ok) => setTimeout(ok, 4000));
    await r.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForTimeout(1200);
  await expect(page.locator('#cho')).toBeVisible();
  await expect(page.locator('#cho')).toBeHidden({ timeout: 10_000 });
  expect(await page.locator('#kb button').count()).toBe(28);
});
