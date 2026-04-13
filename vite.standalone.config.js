import { defineConfig } from 'vite';

export default defineConfig({
  root: 'client',
  base: './',
  publicDir: 'public',
  build: {
    outDir: '../dist-standalone',
    emptyOutDir: true,
    assetsInlineLimit: 0
  },
  server: {
    port: 5174
  }
});
