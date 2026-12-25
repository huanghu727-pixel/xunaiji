import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base keeps the built site portable under a sub-path as well as a root domain.
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
});
