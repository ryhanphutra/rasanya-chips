import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  base: '/rasanyachips/',
  plugins: [react()],
  server: {
    proxy: {
      '/rasanyachips/api': {
        target: 'http://localhost',
        changeOrigin: true,
      },
      '/rasanyachips/uploads': {
        target: 'http://localhost',
        changeOrigin: true,
      },
    },
  },
});
