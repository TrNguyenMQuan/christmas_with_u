// Vẽ public/og.png (ảnh xem trước link) và public/apple-touch-icon.png từ tài nguyên của chính dự án.
// Chạy: node tools/tao_anh_xem_truoc.mjs   (đặt CHROMIUM_PATH nếu không có Chromium của Playwright)
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const b64 = async (p) => (await readFile(join(goc, 'public', p))).toString('base64');
const webp = async (khoa) => `data:image/webp;base64,${await b64(`${khoa}.webp`)}`;

// Dùng đúng hàm vẽ bó hoa của app, chỉ thay nguồn ảnh bằng data URL
const vite = await createServer({ root: goc, logLevel: 'error', server: { middlewareMode: true } });
const { veBoHoa, chuCoHoa } = await vite.ssrLoadModule('/src/ve/bo-hoa.ts');
const { trangThaiMoi } = await vite.ssrLoadModule('/src/state.ts');

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

const s = trangThaiMoi('NOEL');
s.tag = null;
// Nhuộm nơ giống KhoAnh.nhuom: nhân màu rồi giữ vùng trong suốt
const no = await page.evaluate(
  async ([src, mau]) => {
    const m = new Image();
    m.src = src;
    await m.decode();
    const c = Object.assign(document.createElement('canvas'), { width: m.width, height: m.height });
    const g = c.getContext('2d');
    g.drawImage(m, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = mau;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(m, 0, 0);
    return c.toDataURL();
  },
  [await webp('hoa/no'), s.rib],
);
const anh = Object.fromEntries(await Promise.all([...new Set(chuCoHoa(s.name))].map(async (k) => [`hoa/${k}`, await webp(`hoa/${k}`)])));
const hoa = veBoHoa(s, { anh: (k) => anh[k], nhuom: () => no });
await vite.close();

const font = async (ten, dam, tep) =>
  (await Promise.all(['latin', 'vietnamese'].map(async (bo) => `@font-face{font-family:'${ten}';font-weight:${dam};src:url(data:font/woff2;base64,${await b64(`fonts/${tep}-${bo}.woff2`)})}`))).join('');
const css =
  (await font('Baloo 2', '600 700', 'baloo-2-bien-thien')) +
  (await font('Be Vietnam Pro', 500, 'be-vietnam-pro-500')) +
  'body{margin:0;background:#1c4b3b;color:#fff;font-family:"Be Vietnam Pro"}';

const trangTri = async (khoa, x, y, r, co) =>
  `<img src="${await webp(`banh/${khoa}`)}" style="position:absolute;left:${x}px;top:${y}px;width:${co}px;transform:rotate(${r}deg)">`;

const og = `<style>${css}</style>
<div style="width:1200px;height:630px;position:relative;overflow:hidden">
  <div style="position:absolute;left:60px;top:45px;width:440px;height:540px;background:#0e0a10;border-radius:28px">
    <svg viewBox="0 0 400 480" width="440" height="528">${hoa}</svg>
  </div>
  <div style="position:absolute;left:560px;top:185px;width:600px">
    <div style="font:700 68px/1.15 'Baloo 2'">Tiệm thiệp<br>Giáng Sinh</div>
    <div style="font-size:30px;margin-top:18px;color:#e4f1ea">Gõ tên, hoa mọc thành bó</div>
  </div>
  ${await trangTri('roll', 1040, 30, 12, 130)}${await trangTri('star', 560, 450, -14, 110)}${await trangTri('cane', 1050, 440, 18, 150)}${await trangTri('ball-red', 920, 60, 0, 90)}
</div>`;

await page.setContent(og);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(goc, 'public', 'og.png') });

// iOS tự bo góc, nên nền phủ kín hình vuông
await page.setViewportSize({ width: 180, height: 180 });
const icon = (await readFile(join(goc, 'public', 'favicon.svg'), 'utf8')).replace('rx="14"', '').replace('<svg ', '<svg width="180" height="180" ');
await page.setContent(`<body style="margin:0">${icon}</body>`);
await page.screenshot({ path: join(goc, 'public', 'apple-touch-icon.png') });
await browser.close();
console.log('Đã ghi public/og.png và public/apple-touch-icon.png');
