import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE || '/dervis-kartvizit/',
  server: { port: 5123, strictPort: true },
  preview: { port: 5123 },
  plugins: [react(), tailwindcss()],
});
