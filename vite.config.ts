/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import vercel from './vercel.json' with { type: 'json' };

// Bản preview chạy đúng header của Vercel (nhất là CSP), để lỗi lộ ra ngay trên máy
const dauTrang = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]));

// Ảnh xem trước link cần URL tuyệt đối. Vercel cấp tên miền production qua biến môi trường lúc build.
const gocTrang = (): Plugin => ({
  name: 'goc-trang',
  transformIndexHtml(html) {
    const mien = process.env.VERCEL_PROJECT_PRODUCTION_URL;
    return html.replaceAll('%GOC_TRANG%', mien ? `https://${mien}` : '');
  },
});

export default defineConfig({
  plugins: [gocTrang()],
  // 5173 dành cho prototype (npm run proto)
  server: { port: 5174 },
  preview: { headers: dauTrang },
  // CSP chặn font và ảnh nhúng dạng data: trong CSS, nên không nhúng tài nguyên
  build: { assetsInlineLimit: 0 },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
