import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => ({
  base: process.env.VITE_BASE || (command === 'build' ? '/dervis-fatura/' : '/'),
  plugins: [react(), tailwindcss()],
}));
