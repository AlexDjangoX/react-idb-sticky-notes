import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const demoDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: demoDir,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      'react-idb-sticky-notes': path.resolve(demoDir, '../src/index.ts'),
    },
  },
  css: {
    postcss: {},
  },
});
