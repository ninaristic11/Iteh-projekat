import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// /api zahtevi idu na backend, pa frontend i API dele isti origin (kolačić radi bez CORS problema).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
