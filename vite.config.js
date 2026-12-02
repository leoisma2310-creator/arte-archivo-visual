import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // open: abre el navegador solo al arrancar `npm run dev`
  server: { port: 5173, host: true, open: true },
  build: { outDir: 'dist', assetsInlineLimit: 0 }
});
