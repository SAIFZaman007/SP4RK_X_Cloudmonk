import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: false,
    // The boot-screen logo must be in the first paint, so it is inlined into index.html as a data:
    // URI (img-src allows data:). Every other asset keeps Vite's default size-based behaviour.
    assetsInlineLimit: (file: string) => (file.endsWith('preloader-mark.webp') ? true : undefined),
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return;
          if (
            id.includes('framer-motion') ||
            id.includes('motion-dom') ||
            id.includes('motion-utils')
          )
            return 'motion';
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('scheduler'))
            return 'react';
          if (id.includes('/node_modules/three/')) return 'three';
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});