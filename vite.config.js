import { globSync, rmSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';

// Shared pieces carry a hash, because Shopify only versions the files the theme names itself.
globSync('assets/chunk-*').forEach((file) => rmSync(file));

export default defineConfig({
  base: './',
  plugins: [vue(), react()],
  publicDir: false,
  build: {
    outDir: 'assets',
    emptyOutDir: false,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: { shop: 'src/shop/main.js', stage: 'src/stage/main.jsx' },
      output: { entryFileNames: '[name].js', chunkFileNames: 'chunk-[name]-[hash].js', manualChunks: (id) => (id.includes('preload-helper') ? 'preload' : null) },
    },
  },
});
