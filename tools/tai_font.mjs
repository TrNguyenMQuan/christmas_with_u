// Tải font về public/fonts và sinh src/styles/fonts.css, để app không gọi CDN lúc chạy.
// Chạy: node tools/tai_font.mjs   (cần mạng; chỉ chạy khi thêm hoặc đổi font)
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const goc = join(dirname(fileURLToPath(import.meta.url)), '..');
const thuMucFont = join(goc, 'public', 'fonts');
const tepCss = join(goc, 'src', 'styles', 'fonts.css');

// [tên trên Google Fonts, trọng số, thư mục giấy phép trong github.com/google/fonts]
const FONT = [
  ['Baloo 2', '600;700', 'baloo2'],
  ['Be Vietnam Pro', '400;500;600', 'bevietnampro'],
  ['Dancing Script', '600', 'dancingscript'],
  ['Lora', '500', 'lora'],
  ['Pacifico', null, 'pacifico'],
  ['Patrick Hand', null, 'patrickhand'],
];
const BO_CHU = ['vietnamese', 'latin'];
// Google chỉ trả woff2 cho trình duyệt mới
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36';

async function tai(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`${r.status} khi tải ${url}`);
  return r;
}

const slug = (ten) => ten.toLowerCase().replace(/\s+/g, '-');

await mkdir(thuMucFont, { recursive: true });
await mkdir(dirname(tepCss), { recursive: true });

const q = FONT.map(([ten, w]) => `family=${ten.replace(/ /g, '+')}${w ? `:wght@${w}` : ''}`).join('&');
const css = await (await tai(`https://fonts.googleapis.com/css2?${q}&display=swap`)).text();

// Mỗi khối có dạng: /* bộ chữ */ @font-face { ... }
const khoi = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g)]
  .filter(([, bo]) => BO_CHU.includes(bo))
  .map(([, bo, than]) => ({
    bo,
    ten: than.match(/font-family:\s*'([^']+)'/)[1],
    dam: than.match(/font-weight:\s*(\d+)/)[1],
    url: than.match(/url\((https:[^)]+\.woff2)\)/)[1],
    vung: than.match(/unicode-range:\s*([^;]+);/)[1],
  }));

// Font biến thiên dùng chung một tệp cho nhiều trọng số: gộp theo URL
const theoUrl = new Map();
for (const k of khoi) {
  const cu = theoUrl.get(k.url);
  if (cu) cu.dam.push(Number(k.dam));
  else theoUrl.set(k.url, { ...k, dam: [Number(k.dam)] });
}

let ra = '/* Sinh bởi tools/tai_font.mjs, không sửa tay. Giấy phép: public/fonts/OFL-*.txt */\n';
for (const f of theoUrl.values()) {
  const dam = f.dam.length > 1 ? `${Math.min(...f.dam)} ${Math.max(...f.dam)}` : `${f.dam[0]}`;
  const tep = `${slug(f.ten)}-${f.dam.length > 1 ? 'bien-thien' : f.dam[0]}-${f.bo}.woff2`;
  const du = Buffer.from(await (await tai(f.url)).arrayBuffer());
  if (du.subarray(0, 4).toString('latin1') !== 'wOF2') throw new Error(`${tep} không phải woff2`);
  await writeFile(join(thuMucFont, tep), du);
  ra += `@font-face{font-family:'${f.ten}';font-style:normal;font-weight:${dam};font-display:swap;src:url(/fonts/${tep}) format('woff2');unicode-range:${f.vung}}\n`;
  console.log(tep, du.length);
}
await writeFile(tepCss, ra);

for (const [ten, , thuMuc] of FONT) {
  const gp = await (await tai(`https://raw.githubusercontent.com/google/fonts/main/ofl/${thuMuc}/OFL.txt`)).text();
  if (!gp.includes('SIL OPEN FONT LICENSE')) throw new Error(`Giấy phép của ${ten} không đúng dạng`);
  await writeFile(join(thuMucFont, `OFL-${slug(ten)}.txt`), gp);
  console.log(`OFL-${slug(ten)}.txt`);
}
