import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// Bộ test này là hợp đồng hành vi: phải xanh trên prototype lẫn app thật.
// App thật giữ nguyên các id dùng ở đây (#ten, #kb, #tabs, #sv, #save...).
const buoc = (n: number) => `#tabs button:nth-child(${n})`;
const HOA = '#sv > g';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#kb button').first()).toBeVisible();
});

test('tên có dấu thành đúng số nhánh hoa', async ({ page }) => {
  for (const [ten, so] of [['Thảo', 4], ['Đỗ', 2], ['Ngọc Hân', 7], ['', 0]] as const) {
    await page.fill('#ten', ten);
    await expect(page.locator(HOA)).toHaveCount(so);
  }
});

test('tối đa 20 nhánh hoa', async ({ page }) => {
  await page.fill('#ten', 'abcdefghijklmnopqrstuvwxyz');
  await expect(page.locator(HOA)).toHaveCount(20);
});

test('bàn phím hoa gõ, xóa và OK', async ({ page }) => {
  await page.fill('#ten', '');
  for (const c of 'LAN') await page.click(`#kb [data-k=${c}]`);
  await expect(page.locator('#ten')).toHaveValue('Lan');
  await page.click('#kb [data-k=del]');
  await expect(page.locator('#ten')).toHaveValue('La');
  await page.click('#kb [data-k=ok]');
  await expect(page.locator('#cam')).toBeVisible();
});

test('chụp ảnh rồi lưu thiệp PNG 1500x2100', async ({ page }) => {
  await page.click(buoc(2));
  await page.click('#cam');
  await page.click('#shot');
  await expect(page.locator('#cam')).toBeVisible({ timeout: 15_000 }); // chụp đủ thì camera tự tắt
  await page.click(buoc(4));
  const [tep] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
  const png = await readFile(await tep.path());
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1500, 2100]);
});

test('không tràn ngang', async ({ page }) => {
  for (const n of [1, 2, 3, 4]) {
    await page.click(buoc(n));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

// Lỗi đã biết của prototype (docs/04-ke-hoach.md, mục Lỗi). Sửa xong ở app thì phải xanh.
test.describe('lỗi đã biết', () => {
  test.skip(!process.env.APP && !process.env.LOI, 'prototype chưa sửa; LOI=1 để tái hiện');

  test('L1: hoàn tác đổi bố cục trả lại đủ ảnh', async ({ page }) => {
    await page.click(buoc(2));
    await page.click('#lay button:nth-child(2)');
    await page.click('#cam');
    await page.click('#shot');
    await expect(page.locator('#cam')).toBeVisible({ timeout: 25_000 });
    const anh = page.locator('#sv > image');
    const truoc = await anh.count();
    await page.click('#lay button:nth-child(1)');
    await page.click('[data-a=undo]');
    await expect(anh).toHaveCount(truoc);
  });

  test('L2: tải lại trang không mất tên', async ({ page }) => {
    await page.fill('#ten', 'Thảo');
    await page.waitForTimeout(800);
    await page.reload();
    await expect(page.locator('#ten')).toHaveValue('Thảo');
  });

  test('L3: lời chúc nhiều dòng không tràn khỏi thiệp', async ({ page }) => {
    await page.click(buoc(3));
    await page.fill('#msg', 'x\n'.repeat(100));
    await page.click(buoc(4));
    const chu = (await page.locator('#sv [data-i="2"]').boundingBox())!;
    const thiep = (await page.locator('#sv').boundingBox())!;
    expect(chu.y).toBeGreaterThanOrEqual(thiep.y);
    expect(chu.y + chu.height).toBeLessThanOrEqual(thiep.y + thiep.height);
  });
});
