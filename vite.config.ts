import { defineConfig } from 'vite';

// Dùng base "./" để chạy mượt cả trên Capacitor iOS lẫn thư mục con web (/play/).
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
  server: {
    host: true,
  },
});
