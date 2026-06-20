import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';
import path from 'path';

export default defineConfig({
  root: path.resolve(__dirname),
  cacheDir: '../../node_modules/.vite/web',
  css: {
    postcss: path.resolve(__dirname, 'postcss.config.js'),
  },
  plugins: [react(), nxViteTsPaths()],
  server: {
    port: 4200,
    proxy: {
      '/api': {
        target: 'http://localhost:3333',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: '../../dist/apps/web',
    emptyOutDir: true,
  },
});
