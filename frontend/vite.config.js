import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setupTests.js'],
    testTimeout: 15000,
    maxWorkers: 2,
    env: {
      VITE_DEV_AUTH_BYPASS: 'false',
    },
  },
});
